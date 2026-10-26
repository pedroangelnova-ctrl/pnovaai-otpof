import fs from 'fs';
import path from 'path';

export interface ResendDomain {
  id: string;
  name: string;
  status: string; // 'verified' | 'pending' | 'not_started' | 'temporary_failure'
  region?: string;
  created_at?: string;
}

export interface ResendConfig {
  apiKey: string;
  defaultSenderName: string;
  defaultSenderPrefix: string;
  defaultFromDomain: string;
  verifiedDomains: ResendDomain[];
  lastChecked?: string;
}

export interface ResendEmailLog {
  id: string;
  timestamp: string;
  from: string;
  to: string[];
  subject: string;
  status: 'sent' | 'delivered' | 'failed';
  error?: string;
  htmlSnippet?: string;
}

export interface SendEmailPayload {
  from?: string;
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  cc?: string | string[];
  bcc?: string | string[];
  reply_to?: string;
}

const DATA_DIR = process.env.RENDER && fs.existsSync('/data')
  ? '/data'
  : path.resolve(process.cwd(), 'data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const CONFIG_FILE = path.join(DATA_DIR, 'resend_config.json');
const LOGS_FILE = path.join(DATA_DIR, 'resend_logs.json');

const defaultConfig: ResendConfig = {
  apiKey: process.env.RESEND_API_KEY || '',
  defaultSenderName: 'PNova AI🚀',
  defaultSenderPrefix: 'auth',
  defaultFromDomain: 'resend.dev',
  verifiedDomains: [
    {
      id: 'default-resend-dev',
      name: 'resend.dev',
      status: 'verified',
      region: 'us-east-1',
      created_at: new Date().toISOString(),
    },
  ],
};

let currentConfig: ResendConfig = { ...defaultConfig };
let emailLogs: ResendEmailLog[] = [];

// Initialize config and logs from disk
export function loadResendState(): void {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const data = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
      currentConfig = {
        ...defaultConfig,
        ...data,
        // Prioritize env var if present
        apiKey: process.env.RESEND_API_KEY || data.apiKey || '',
      };
    } else if (process.env.RESEND_API_KEY) {
      currentConfig.apiKey = process.env.RESEND_API_KEY;
    }
  } catch (err) {
    console.error('Error cargando resend_config.json:', err);
  }

  try {
    if (fs.existsSync(LOGS_FILE)) {
      emailLogs = JSON.parse(fs.readFileSync(LOGS_FILE, 'utf8'));
    }
  } catch (err) {
    console.error('Error cargando resend_logs.json:', err);
    emailLogs = [];
  }
}

// Load initially
loadResendState();

export function saveResendConfig(updates: Partial<ResendConfig>): ResendConfig {
  currentConfig = {
    ...currentConfig,
    ...updates,
  };

  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(currentConfig, null, 2), 'utf8');
  } catch (err) {
    console.error('Error guardando resend_config.json:', err);
  }

  return currentConfig;
}

export function getResendConfig(): ResendConfig & { isConfigured: boolean; maskedApiKey: string } {
  const key = currentConfig.apiKey || process.env.RESEND_API_KEY || '';
  const maskedApiKey = key
    ? key.length > 8
      ? `${key.slice(0, 4)}••••••••${key.slice(-4)}`
      : '••••••••'
    : '';

  return {
    ...currentConfig,
    apiKey: key,
    isConfigured: !!key,
    maskedApiKey,
  };
}

export async function fetchVerifiedDomains(customApiKey?: string): Promise<{ domains: ResendDomain[]; error?: string }> {
  const key = customApiKey || currentConfig.apiKey || process.env.RESEND_API_KEY;

  if (!key) {
    return {
      domains: currentConfig.verifiedDomains,
      error: 'No hay ninguna API Key de Resend configurada.',
    };
  }

  try {
    const response = await fetch('https://api.resend.com/domains', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${key.trim()}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errJson = await response.json().catch(() => null);
      const msg = errJson?.message || `HTTP ${response.status}: ${response.statusText}`;
      return {
        domains: currentConfig.verifiedDomains,
        error: `Error de Resend: ${msg}`,
      };
    }

    const data = await response.json();
    const domainList: ResendDomain[] = (data.data || []).map((d: any) => ({
      id: d.id,
      name: d.name,
      status: d.status || 'not_started',
      region: d.region,
      created_at: d.created_at,
    }));

    // Always include resend.dev test domain if list is empty or for fallback
    if (!domainList.some((d) => d.name === 'resend.dev')) {
      domainList.push({
        id: 'resend-dev-sandbox',
        name: 'resend.dev',
        status: 'verified',
        region: 'us-east-1',
      });
    }

    currentConfig.verifiedDomains = domainList;
    currentConfig.lastChecked = new Date().toISOString();
    saveResendConfig({ verifiedDomains: domainList, lastChecked: currentConfig.lastChecked });

    return { domains: domainList };
  } catch (err: any) {
    console.error('Error al conectar con la API de Resend:', err);
    return {
      domains: currentConfig.verifiedDomains,
      error: `Error de red al consultar Resend: ${err.message}`,
    };
  }
}

export async function sendResendEmail(payload: SendEmailPayload): Promise<{
  success: boolean;
  id?: string;
  error?: string;
  details?: any;
}> {
  const key = currentConfig.apiKey || process.env.RESEND_API_KEY;
  if (!key) {
    throw new Error('Debes configurar tu API Key de Resend antes de enviar correos.');
  }

  // Normalize recipients array
  const rawToList = Array.isArray(payload.to) ? payload.to : [payload.to];
  const toList = rawToList
    .map((e) => e.trim())
    .filter((e) => e.length > 0 && e.includes('@'));

  if (toList.length === 0) {
    throw new Error('Debes especificar al menos un correo destinatario válido.');
  }

  if (!payload.subject?.trim()) {
    throw new Error('El asunto (subject) del correo no puede estar vacío.');
  }

  if (!payload.html?.trim()) {
    throw new Error('El cuerpo del correo en código HTML no puede estar vacío.');
  }

  // Format "from" address
  let fromAddress = payload.from?.trim();
  if (!fromAddress) {
    const senderName = currentConfig.defaultSenderName || 'PNova AI🚀';
    const prefix = currentConfig.defaultSenderPrefix || 'auth';
    const domain = currentConfig.defaultFromDomain || 'resend.dev';

    if (domain === 'resend.dev') {
      fromAddress = `${senderName} <onboarding@resend.dev>`;
    } else {
      fromAddress = `${senderName} <${prefix}@${domain}>`;
    }
  }

  const bodyData: any = {
    from: fromAddress,
    to: toList,
    subject: payload.subject.trim(),
    html: payload.html,
  };

  if (payload.text?.trim()) {
    bodyData.text = payload.text.trim();
  }

  if (payload.reply_to?.trim()) {
    bodyData.reply_to = payload.reply_to.trim();
  }

  if (payload.cc) {
    const ccList = (Array.isArray(payload.cc) ? payload.cc : [payload.cc])
      .map((e) => e.trim())
      .filter((e) => e.includes('@'));
    if (ccList.length > 0) bodyData.cc = ccList;
  }

  if (payload.bcc) {
    const bccList = (Array.isArray(payload.bcc) ? payload.bcc : [payload.bcc])
      .map((e) => e.trim())
      .filter((e) => e.includes('@'));
    if (bccList.length > 0) bodyData.bcc = bccList;
  }

  console.log(`✉️ [Resend Hub] Enviando correo desde '${fromAddress}' hacia ${toList.join(', ')}...`);

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bodyData),
    });

    const resJson = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errMsg = resJson?.message || `HTTP ${response.status}: Error al enviar correo`;
      console.warn('⚠️ [Resend Hub] Error devuelto por Resend:', errMsg);

      // Log failure
      const logEntry: ResendEmailLog = {
        id: `fail_${Date.now()}`,
        timestamp: new Date().toISOString(),
        from: fromAddress,
        to: toList,
        subject: payload.subject.trim(),
        status: 'failed',
        error: errMsg,
        htmlSnippet: payload.html.slice(0, 200),
      };
      emailLogs.unshift(logEntry);
      saveLogs();

      return {
        success: false,
        error: errMsg,
        details: resJson,
      };
    }

    const emailId = resJson.id || `re_${Date.now()}`;
    console.log(`✅ [Resend Hub] Correo despachado con éxito. ID de Resend: ${emailId}`);

    // Log success
    const logEntry: ResendEmailLog = {
      id: emailId,
      timestamp: new Date().toISOString(),
      from: fromAddress,
      to: toList,
      subject: payload.subject.trim(),
      status: 'sent',
      htmlSnippet: payload.html.slice(0, 200),
    };
    emailLogs.unshift(logEntry);
    saveLogs();

    return {
      success: true,
      id: emailId,
      details: resJson,
    };
  } catch (err: any) {
    console.error('Error de conexión con Resend:', err);
    return {
      success: false,
      error: `Error de red: ${err.message}`,
    };
  }
}

export function getResendLogs(): ResendEmailLog[] {
  return emailLogs.slice(0, 50);
}

export function clearResendLogs(): void {
  emailLogs = [];
  saveLogs();
}

function saveLogs(): void {
  try {
    fs.writeFileSync(LOGS_FILE, JSON.stringify(emailLogs.slice(0, 50), null, 2), 'utf8');
  } catch (err) {
    console.error('Error guardando resend_logs.json:', err);
  }
}
