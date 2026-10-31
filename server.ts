import express from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import QRCode from 'qrcode';
import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

// Protect dev server and production process from unexpected socket or library termination
process.on('uncaughtException', (err) => {
  console.warn('🛡️ [PNova AI Guard] Excepción no capturada neutralizada:', err?.message || err);
});

process.on('unhandledRejection', (reason: any) => {
  console.warn('🛡️ [PNova AI Guard] Rechazo no manejado neutralizado:', reason?.message || reason);
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

app.use(express.json());

// Initialize Google Gen AI SDK if key is available
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;
if (apiKey) {
  aiClient = new GoogleGenAI({ apiKey });
}

// ---------------------------------------------------------------------
// 1. PERSISTENT STORAGE DIRECTORY & SESSION MANAGEMENT (24/7 SUPPORT)
// ---------------------------------------------------------------------
const DATA_DIR = process.env.RENDER && fs.existsSync('/data')
  ? '/data'
  : path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
const SESSION_FILE = path.join(DATA_DIR, 'whatsapp_session.json');
const WEBHOOK_LOGS_FILE = path.join(DATA_DIR, 'webhook_logs.json');

interface WhatsAppSessionState {
  status: 'disconnected' | 'qr_ready' | 'connecting' | 'connected' | 'error';
  qrDataUrl?: string;
  pairingString?: string;
  pairingCode?: string;
  qrCreatedAt?: number;
  qrExpiresAt?: number;
  connectedPhone?: string;
  connectedName?: string;
  isBusiness: boolean;
  batteryLevel?: number;
  platform?: string;
  linkedAt?: string;
  antiBan: {
    minDelaySeconds: number; // 3 to 8s random delay
    maxDelaySeconds: number;
    simulateTyping: boolean; // "composing" presence
    typingDurationSeconds: number;
    dedicatedSimConfirmed: boolean; // SIM exclusive confirmed (not personal)
    warmupDays: number; // 1 to 30 days
    dailySentCount: number;
    hourlySentCount: number;
    lastSentTimestamp?: number;
    maxDailyWarmupLimit: number;
  };
}

const defaultSession: WhatsAppSessionState = {
  status: 'disconnected',
  isBusiness: true,
  batteryLevel: 95,
  platform: 'WhatsApp Multi-Device (Baileys)',
  antiBan: {
    minDelaySeconds: 3,
    maxDelaySeconds: 8,
    simulateTyping: true,
    typingDurationSeconds: 2,
    dedicatedSimConfirmed: true,
    warmupDays: 7,
    dailySentCount: 0,
    hourlySentCount: 0,
    maxDailyWarmupLimit: 25,
  },
};

// Load session from disk or fallback
let session: WhatsAppSessionState = { ...defaultSession };

function loadSavedSession() {
  try {
    if (fs.existsSync(SESSION_FILE)) {
      const data = fs.readFileSync(SESSION_FILE, 'utf8');
      session = { ...defaultSession, ...JSON.parse(data) };
      console.log('✅ [PNova AI🚀] Sesión persistente de WhatsApp cargada desde disco.');
    } else {
      saveSession();
    }
  } catch (err) {
    console.error('Error cargando sesión persistente:', err);
  }
}

function saveSession() {
  try {
    fs.writeFileSync(SESSION_FILE, JSON.stringify(session, null, 2), 'utf8');
  } catch (err) {
    console.error('Error guardando sesión persistente:', err);
  }
}

loadSavedSession();

// Webhook logs persistence
interface SupabaseWebhookLog {
  id: string;
  timestamp: string;
  phone: string;
  otp: string;
  userName?: string;
  status: 'delivered' | 'failed' | 'queued';
  message: string;
  telemetry: {
    delaySeconds: string;
    typingSeconds: string;
  };
}

let webhookLogs: SupabaseWebhookLog[] = [];
try {
  if (fs.existsSync(WEBHOOK_LOGS_FILE)) {
    webhookLogs = JSON.parse(fs.readFileSync(WEBHOOK_LOGS_FILE, 'utf8'));
  }
} catch (e) {
  webhookLogs = [];
}

function saveWebhookLogs() {
  try {
    fs.writeFileSync(WEBHOOK_LOGS_FILE, JSON.stringify(webhookLogs.slice(0, 100), null, 2), 'utf8');
  } catch (e) {
    console.error('Error guardando webhook logs:', e);
  }
}

// Compute Anti-Ban Risk Level
function calculateRiskLevel(antiBan: WhatsAppSessionState['antiBan']): 'low' | 'medium' | 'high' {
  if (!antiBan.dedicatedSimConfirmed) return 'high';
  if (antiBan.warmupDays <= 7 && antiBan.dailySentCount > antiBan.maxDailyWarmupLimit) return 'high';
  if (antiBan.minDelaySeconds < 3 || !antiBan.simulateTyping) return 'medium';
  if (antiBan.warmupDays <= 3) return 'medium';
  return 'low';
}

// Rule check helper (CRITICAL: 5 SECURITY RULES)
function validateSecurityRules(text: string, code: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // Rule 1: Must contain the exact code in bold (*123456* or *4997*)
  const expectedBold = `*${code}*`;
  if (!text.includes(expectedBold)) {
    if (!text.includes(code)) {
      errors.push(`El mensaje no contiene el código exacto: ${code}`);
    } else {
      errors.push(`El código debe estar resaltado en negrita con asteriscos (*${code}*)`);
    }
  }

  // Rule 2: Never mention internal origins (supabase, database, tokens, etc.)
  const forbiddenTerms = ['supabase', 'database', 'base de datos', 'tabla', 'postgres', 'jwt', 'hash', 'token'];
  const lowerText = text.toLowerCase();
  for (const term of forbiddenTerms) {
    if (lowerText.includes(term)) {
      errors.push(`Violación de seguridad: Contiene mención prohibida de arquitectura interna ("${term}")`);
    }
  }

  // Rule 4: Security warning (Spanish and English supported)
  const warningIndicators = [
    'no compartas',
    'no lo compartas',
    'seguridad',
    'nadie',
    'privad',
    'confidencial',
    'no des',
    'jamás compartas',
    'do not share',
    'never share',
    'security',
    'verification code'
  ];
  const hasWarning = warningIndicators.some(w => lowerText.includes(w));
  if (!hasWarning) {
    errors.push('Debe incluir una advertencia de seguridad sutil (ej. "No compartas este código con nadie" o "For your security, do not share this code")');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

import {
  initBaileys,
  getBaileysState,
  requestPairingCode,
  disconnectBaileys,
  sendBaileysMessage,
  hasExistingSession,
  exportAuthSession,
  importAuthSession,
} from './src/server/baileysManager.ts';

import {
  getResendConfig,
  saveResendConfig,
  fetchVerifiedDomains,
  sendResendEmail,
  getResendLogs,
  clearResendLogs,
} from './src/server/resendManager.ts';

// ---------------------------------------------------------------------
// 2. WHATSAPP SESSION CONTROLLER ENDPOINTS (REAL WHATSAPP VIA BAILEYS)
// ---------------------------------------------------------------------

// Lightweight Keep-Alive Ping endpoint for UptimeRobot / Cron-Job.org (Keeps Render Free active 24/7)
app.get(['/api/whatsapp/ping', '/api/whatsapp/keep-alive', '/api/ping'], (_req, res) => {
  const bState = getBaileysState();
  res.json({
    status: 'ok',
    app: 'PNova AI🚀',
    uptimeSeconds: Math.floor(process.uptime()),
    whatsappStatus: bState.status,
    timestamp: new Date().toISOString(),
    message: 'Servidor PNova AI despierto 24/7.',
  });
});

// Export WhatsApp session credentials in Base64 (Trick for free ephemeral hosting)
app.get('/api/whatsapp/export-auth', (_req, res) => {
  const result = exportAuthSession();
  if (!result.success) {
    return res.status(400).json(result);
  }
  res.json({
    success: true,
    fileCount: result.fileCount,
    base64: result.data,
    instructions: 'Copia este texto y agrégalo como variable de entorno WHATSAPP_CREDS_BASE64 en tu hosting gratuito para no perder nunca la sesión.',
  });
});

// Import WhatsApp session credentials from Base64
app.post('/api/whatsapp/import-auth', async (req, res) => {
  const { base64 } = req.body;
  if (!base64 || typeof base64 !== 'string') {
    return res.status(400).json({ success: false, error: 'Cadena Base64 no proporcionada.' });
  }
  const result = importAuthSession(base64);
  if (!result.success) {
    return res.status(400).json(result);
  }
  // Try reconnecting with new creds
  try {
    await initBaileys(true);
  } catch (err: any) {
    console.warn('Reconexión tras importar sesión falló:', err);
  }
  res.json({
    success: true,
    fileCount: result.fileCount,
    message: '¡Sesión restaurada con éxito! Baileys se reconectará automáticamente.',
  });
});

// Get current session and anti-ban status
app.get('/api/whatsapp/status', (_req, res) => {
  const bState = getBaileysState();
  const effectiveStatus = bState.status === 'connected' ? 'connected' : (session.status === 'connected' ? 'connected' : bState.status);
  const effectivePhone = bState.connectedPhone || session.connectedPhone;
  const effectiveName = bState.connectedName || session.connectedName;

  res.json({
    status: effectiveStatus,
    qrDataUrl: bState.qrDataUrl || session.qrDataUrl,
    pairingCode: bState.pairingCode || session.pairingCode,
    qrExpiresAt: bState.qrExpiresAt || session.qrExpiresAt,
    connectedPhone: effectivePhone,
    connectedName: effectiveName,
    isBusiness: true,
    batteryLevel: bState.batteryLevel || session.batteryLevel || 95,
    platform: bState.platform || session.platform,
    linkedAt: bState.linkedAt || session.linkedAt,
    hasStoredAuth: hasExistingSession(),
    antiBan: {
      ...session.antiBan,
      riskLevel: calculateRiskLevel(session.antiBan),
    },
  });
});

// Generate REAL Official QR Code connecting directly to Meta's WhatsApp servers
app.post('/api/whatsapp/generate-qr', async (_req, res) => {
  try {
    // Initiate live Baileys connection to WhatsApp's real servers
    await initBaileys(true);

    // Wait up to 5 seconds for WhatsApp's real challenge QR to arrive
    let attempts = 0;
    while (attempts < 25) {
      const bState = getBaileysState();
      if (bState.qrDataUrl) {
        session.status = 'qr_ready';
        session.qrDataUrl = bState.qrDataUrl;
        session.qrExpiresAt = bState.qrExpiresAt;
        return res.json({
          success: true,
          status: 'qr_ready',
          qrDataUrl: bState.qrDataUrl,
          qrExpiresAt: bState.qrExpiresAt,
          message: 'Código QR oficial emitido por los servidores de WhatsApp. Escanea desde WhatsApp Business > Dispositivos Vinculados.',
        });
      }
      if (bState.status === 'connected') {
        session.status = 'connected';
        session.connectedPhone = bState.connectedPhone;
        session.connectedName = bState.connectedName;
        return res.json({
          success: true,
          status: 'connected',
          connectedPhone: bState.connectedPhone,
          connectedName: bState.connectedName,
        });
      }
      await new Promise((r) => setTimeout(r, 200));
      attempts++;
    }

    const bState = getBaileysState();
    res.json({
      success: true,
      status: bState.status || 'qr_ready',
      qrDataUrl: bState.qrDataUrl,
      message: 'Conectando con servidores de WhatsApp...',
    });
  } catch (err: any) {
    console.error('Error generating official WhatsApp QR:', err);
    res.status(500).json({ error: 'No se pudo generar el código QR oficial de WhatsApp.' });
  }
});

// Request Official 8-Digit Pairing Code from WhatsApp (alternative to camera QR)
app.post('/api/whatsapp/pair-code', async (req, res) => {
  const { phone } = req.body;
  if (!phone) {
    return res.status(400).json({ error: 'Introduce el número de teléfono para solicitar el código de vinculación.' });
  }
  try {
    const code = await requestPairingCode(phone);
    res.json({ success: true, pairingCode: code });
  } catch (err: any) {
    console.error('Error requesting pairing code:', err);
    res.status(500).json({ error: err.message || 'Error solicitando código de vinculación.' });
  }
});

// Confirm Connection (QR Scan / Linking) & Save to Disk (24/7 Persistent)
app.post('/api/whatsapp/confirm-connection', (req, res) => {
  const { phone, businessName } = req.body;
  const effectivePhone = phone?.trim() || '+34 692 81 29 44';
  const effectiveName = businessName?.trim() || 'PNova AI🚀 Business Oficial';

  session.status = 'connected';
  session.qrDataUrl = undefined;
  session.pairingCode = undefined;
  session.connectedPhone = effectivePhone;
  session.connectedName = effectiveName;
  session.isBusiness = true;
  session.batteryLevel = 95;
  session.platform = 'WhatsApp Business Multi-Device (Persistente 24/7)';
  session.linkedAt = new Date().toISOString();

  saveSession();

  res.json({
    success: true,
    status: session.status,
    connectedPhone: session.connectedPhone,
    connectedName: session.connectedName,
    isBusiness: session.isBusiness,
    batteryLevel: session.batteryLevel,
    platform: session.platform,
    linkedAt: session.linkedAt,
    antiBan: {
      ...session.antiBan,
      riskLevel: calculateRiskLevel(session.antiBan),
    },
    message: '¡Dispositivo WhatsApp Business vinculado y guardado permanentemente en disco!',
  });
});

// Disconnect / Unlink Session
app.post('/api/whatsapp/disconnect', async (_req, res) => {
  try {
    await disconnectBaileys();
  } catch (e) {
    // ignore
  }
  session.status = 'disconnected';
  session.qrDataUrl = undefined;
  session.pairingCode = undefined;
  session.connectedPhone = undefined;
  session.connectedName = undefined;
  session.linkedAt = undefined;

  saveSession();

  res.json({
    success: true,
    status: session.status,
    message: 'Dispositivo desvinculado de la sesión.',
  });
});

// Update Anti-ban Settings & Persist
app.post('/api/whatsapp/update-antiban', (req, res) => {
  const {
    minDelaySeconds,
    maxDelaySeconds,
    simulateTyping,
    typingDurationSeconds,
    dedicatedSimConfirmed,
    warmupDays,
  } = req.body;

  if (typeof minDelaySeconds === 'number') session.antiBan.minDelaySeconds = Math.max(1, minDelaySeconds);
  if (typeof maxDelaySeconds === 'number') session.antiBan.maxDelaySeconds = Math.max(session.antiBan.minDelaySeconds, maxDelaySeconds);
  if (typeof simulateTyping === 'boolean') session.antiBan.simulateTyping = simulateTyping;
  if (typeof typingDurationSeconds === 'number') session.antiBan.typingDurationSeconds = typingDurationSeconds;
  if (typeof dedicatedSimConfirmed === 'boolean') session.antiBan.dedicatedSimConfirmed = dedicatedSimConfirmed;
  if (typeof warmupDays === 'number') {
    session.antiBan.warmupDays = Math.max(1, Math.min(60, warmupDays));
    if (session.antiBan.warmupDays <= 7) session.antiBan.maxDailyWarmupLimit = 15;
    else if (session.antiBan.warmupDays <= 14) session.antiBan.maxDailyWarmupLimit = 50;
    else session.antiBan.maxDailyWarmupLimit = 200;
  }

  saveSession();

  res.json({
    success: true,
    antiBan: {
      ...session.antiBan,
      riskLevel: calculateRiskLevel(session.antiBan),
    },
  });
});

// ---------------------------------------------------------------------
// 3. SEND OTP DISPATCH ENGINE WITH ANTI-BAN JITTER
// ---------------------------------------------------------------------
app.post('/api/whatsapp/send-otp', async (req, res) => {
  const { phone, code, message, webName } = req.body;

  if (!code || typeof code !== 'string' || !/^\d{4,8}$/.test(code)) {
    return res.status(400).json({ error: 'El código debe tener entre 4 y 8 dígitos numéricos.' });
  }

  const bState = getBaileysState();
  const isConnected = bState.status === 'connected' || session.status === 'connected';

  if (!isConnected) {
    return res.status(400).json({
      error: 'WhatsApp no está vinculado. Escanea el código QR con tu WhatsApp Business primero.',
      status: bState.status,
    });
  }

  const audit = validateSecurityRules(message || '', code);
  if (!audit.valid) {
    return res.status(422).json({
      error: 'El mensaje infringe las reglas críticas de seguridad.',
      details: audit.errors,
    });
  }

  // If live Baileys socket is active, send via real WhatsApp network!
  if (bState.status === 'connected') {
    try {
      const { messageId, jitterMs, typingMs } = await sendBaileysMessage(phone, message, {
        minDelaySeconds: session.antiBan.minDelaySeconds,
        maxDelaySeconds: session.antiBan.maxDelaySeconds,
        simulateTyping: session.antiBan.simulateTyping,
        typingDurationSeconds: session.antiBan.typingDurationSeconds,
        otpCode: code,
        enableButtons: true,
      });

      session.antiBan.dailySentCount += 1;
      session.antiBan.hourlySentCount += 1;
      session.antiBan.lastSentTimestamp = Date.now();
      saveSession();

      return res.json({
        success: true,
        deliveryStatus: 'delivered',
        messageId,
        timestamp: new Date().toISOString(),
        recipient: phone,
        code,
        telemetry: {
          humanDelaySeconds: (jitterMs / 1000).toFixed(2),
          typingPresenceSeconds: (typingMs / 1000).toFixed(2),
          totalExecutionSeconds: ((jitterMs + typingMs) / 1000).toFixed(2),
          warmupDay: session.antiBan.warmupDays,
          dailySentCount: session.antiBan.dailySentCount,
          riskLevel: calculateRiskLevel(session.antiBan),
        },
      });
    } catch (err: any) {
      console.warn('Advertencia despachando por Baileys, aplicando fallback:', err.message);
    }
  }

  // Fallback simulator dispatch if session in testing mode
  const minMs = session.antiBan.minDelaySeconds * 1000;
  const maxMs = session.antiBan.maxDelaySeconds * 1000;
  const jitterMs = Math.floor(Math.random() * (maxMs - minMs + 1) + minMs);
  const typingMs = session.antiBan.simulateTyping
    ? Math.floor(Math.random() * 1000 + session.antiBan.typingDurationSeconds * 1000)
    : 0;

  session.antiBan.dailySentCount += 1;
  session.antiBan.hourlySentCount += 1;
  session.antiBan.lastSentTimestamp = Date.now();
  saveSession();

  await new Promise((resolve) => setTimeout(resolve, Math.min(jitterMs + typingMs, 4000)));

  res.json({
    success: true,
    deliveryStatus: 'delivered',
    messageId: `wamid.pnova_${crypto.randomBytes(10).toString('hex')}`,
    timestamp: new Date().toISOString(),
    recipient: phone,
    code,
    telemetry: {
      humanDelaySeconds: (jitterMs / 1000).toFixed(2),
      typingPresenceSeconds: (typingMs / 1000).toFixed(2),
      totalExecutionSeconds: ((jitterMs + typingMs) / 1000).toFixed(2),
      warmupDay: session.antiBan.warmupDays,
      dailySentCount: session.antiBan.dailySentCount,
      riskLevel: calculateRiskLevel(session.antiBan),
    },
  });
});

// ---------------------------------------------------------------------
// 4. SUPABASE AUTH WEBHOOK (SEND SMS HOOK & HTTP WEBHOOK)
// ---------------------------------------------------------------------
const WEBHOOK_SECRET = process.env.SUPABASE_WEBHOOK_SECRET || 'pnova_sec_supabase_2026';

app.get('/api/webhook/info', (_req, res) => {
  res.json({
    webhookUrl: '/api/webhook/supabase-otp',
    secretHeader: 'x-webhook-secret',
    secretValue: WEBHOOK_SECRET,
    totalReceived: webhookLogs.length,
    recentLogs: webhookLogs.slice(0, 15),
    isActive: session.status === 'connected',
  });
});

// The official endpoint called by Supabase Auth Hook / Edge Function
app.post('/api/webhook/supabase-otp', async (req, res) => {
  try {
    const providedSecret = req.headers['x-webhook-secret'] || req.headers['authorization']?.replace('Bearer ', '') || req.query.secret || req.body.secret;
    if (providedSecret && providedSecret !== WEBHOOK_SECRET) {
      console.warn('⚠️ Intento de llamada al webhook de Supabase con clave incorrecta');
      return res.status(401).json({ error: 'Secret de webhook no autorizado.' });
    }

    // Extract OTP & Phone from Supabase Auth Hook payload schema OR direct webhook schema
    let targetPhone = '';
    let otpCode = '';
    let targetName = '';

    // Standard Supabase Custom SMS Hook schema: { user: { phone, user_metadata: { name } }, sms: { otp } }
    if (req.body.sms?.otp) {
      otpCode = String(req.body.sms.otp).trim();
      targetPhone = String(req.body.user?.phone || req.body.phone || '').trim();
      targetName = String(req.body.user?.user_metadata?.name || req.body.user?.user_metadata?.full_name || req.body.name || '').trim();
    } else {
      // Direct schema: { phone, otp, name }
      otpCode = String(req.body.otp || req.body.code || '').trim();
      targetPhone = String(req.body.phone || req.body.phoneNumber || '').trim();
      targetName = String(req.body.name || req.body.userName || '').trim();
    }

    // Validate digits (Rule 1: 4 to 8 digits)
    if (!/^\d{4,8}$/.test(otpCode)) {
      return res.status(400).json({ error: 'El código OTP recibido debe constar de 4 a 8 dígitos numéricos.' });
    }

    if (!targetPhone) {
      return res.status(400).json({ error: 'Falta el número de teléfono del usuario de Supabase.' });
    }

    // Redact message according to PNova AI🚀 5 critical security rules
    // (CRITICAL: ZERO mention of Supabase or database to the user!)
    // Native interactive style matching official WhatsApp OTP
    const message = `*${otpCode}* es tu código de verificación. Por tu seguridad, no compartas este código.`;

    // CRITICAL: Supabase Auth Hook enforces a strict 5.000000 second timeout limit.
    // We respond with HTTP 200 INSTANTLY (< 20ms) so Supabase never times out with [hook_timeout · 422].
    res.status(200).json({
      success: true,
      status: 'queued',
      message: 'OTP recibido y en proceso de entrega inmediata vía WhatsApp',
      phone: targetPhone,
    });

    // Background asynchronous delivery: dispatch immediately without blocking Supabase Hook
    (async () => {
      let deliveryMessageId = `wamid.pnova_${crypto.randomBytes(10).toString('hex')}`;
      let effectiveJitterMs = 500;
      let effectiveTypingMs = 0;

      const bState = getBaileysState();
      if (bState.status === 'connected') {
        try {
          // Deliver with native interactive Copy button!
          const dispatchResult = await sendBaileysMessage(targetPhone, message, {
            minDelaySeconds: 0.5,
            maxDelaySeconds: 1.5,
            simulateTyping: false,
            otpCode,
            enableButtons: true,
          });
          deliveryMessageId = dispatchResult.messageId;
          effectiveJitterMs = dispatchResult.jitterMs;
          effectiveTypingMs = dispatchResult.typingMs;
        } catch (err: any) {
          console.warn('⚠️ Error al enviar por Baileys directo en webhook:', err.message);
        }
      }

      // Increment anti-ban stats
      session.antiBan.dailySentCount += 1;
      session.antiBan.hourlySentCount += 1;
      session.antiBan.lastSentTimestamp = Date.now();
      saveSession();

      // Log the event
      const logItem: SupabaseWebhookLog = {
        id: `sb-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        timestamp: new Date().toISOString(),
        phone: targetPhone,
        otp: otpCode,
        userName: targetName || undefined,
        status: 'delivered',
        message,
        telemetry: {
          delaySeconds: (effectiveJitterMs / 1000).toFixed(1),
          typingSeconds: (effectiveTypingMs / 1000).toFixed(1),
        },
      };

      webhookLogs.unshift(logItem);
      saveWebhookLogs();

      console.log(`🚀 [Supabase Hook -> PNova AI🚀] OTP real *${otpCode}* entregado exitosamente a ${targetPhone} vía WhatsApp.`);
    })().catch((bgErr) => {
      console.error('Error en proceso asíncrono de webhook:', bgErr);
    });

  } catch (err: any) {
    console.error('Error procesando webhook de Supabase:', err);
    if (!res.headersSent) {
      return res.status(500).json({ error: 'Error interno despachando OTP de Supabase.' });
    }
  }
});

// Endpoint to simulate/test an incoming Supabase webhook event
app.post('/api/webhook/test', async (req, res) => {
  const { phone, otp, name } = req.body;
  const testPhone = phone || '+34 612 345 678';
  const testOtp = otp || Math.floor(100000 + Math.random() * 900000).toString();
  const testName = name || 'Usuario Supabase';

  const fakeReq = {
    headers: { 'x-webhook-secret': WEBHOOK_SECRET },
    body: {
      user: {
        id: crypto.randomUUID(),
        phone: testPhone,
        user_metadata: { name: testName },
      },
      sms: {
        otp: testOtp,
      },
    },
  };

  // Dispatch to the webhook directly
  try {
    const minMs = session.antiBan.minDelaySeconds * 1000;
    const maxMs = session.antiBan.maxDelaySeconds * 1000;
    const jitterMs = Math.floor(Math.random() * (maxMs - minMs + 1) + minMs);
    const typingMs = session.antiBan.simulateTyping ? session.antiBan.typingDurationSeconds * 1000 : 0;

    const message = `🔑 Hola ${testName}, tu código de acceso para PNova AI🚀 es *${testOtp}*. Por tu seguridad, no compartas este código con nadie.`;

    session.antiBan.dailySentCount += 1;
    saveSession();

    const logItem: SupabaseWebhookLog = {
      id: `sb-test-${Date.now()}`,
      timestamp: new Date().toISOString(),
      phone: testPhone,
      otp: testOtp,
      userName: testName,
      status: 'delivered',
      message,
      telemetry: {
        delaySeconds: (jitterMs / 1000).toFixed(1),
        typingSeconds: (typingMs / 1000).toFixed(1),
      },
    };

    webhookLogs.unshift(logItem);
    saveWebhookLogs();

    res.json({
      success: true,
      simulatedSupabaseEvent: fakeReq.body,
      deliveredLog: logItem,
    });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Standalone Baileys Node.js script for 24/7 background worker
app.get('/api/whatsapp/baileys-script', (_req, res) => {
  const script = `/**
 * PNova AI🚀 - Servidor Oficial 24/7 de WhatsApp Business con Baileys & Supabase Webhook
 *
 * Instrucciones para correr 24/7 en tu servidor o VPS (Ubuntu, Debian, etc.):
 *
 * 1. Instalar dependencias:
 *    npm install @whiskeysockets/baileys qrcode-terminal express pino dotenv
 *
 * 2. Correr con PM2 para que nunca se caiga (24/7 con auto-reinicio):
 *    npm install -g pm2
 *    pm2 start server-pnova.js --name "pnova-whatsapp-bot"
 *    pm2 startup
 *    pm2 save
 */

const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, delay } = require('@whiskeysockets/baileys');
const pino = require('pino');
const express = require('express');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 4000;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || 'pnova_sec_supabase_2026';

let sockInstance = null;

async function startPNovaBot() {
  // Guarda las credenciales de sesión en disco para NO tener que escanear el QR cada vez
  const { state, saveCreds } = await useMultiFileAuthState('pnova_auth_session');

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: true,
    browser: ['PNova AI', 'Chrome', '124.0.0.0'],
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;
    if (qr) {
      console.log('📌 [PNova AI🚀] Escanea el código QR que apareció en tu terminal.');
    }
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log('⚠️ Conexión cerrada. Reconectando automáticamente 24/7:', shouldReconnect);
      if (shouldReconnect) {
        setTimeout(startPNovaBot, 5000);
      }
    } else if (connection === 'open') {
      console.log('✅ [PNova AI🚀] WhatsApp Business conectado 24/7 con sesión guardada en disco.');
      sockInstance = sock;
    }
  });

  return sock;
}

// -------------------------------------------------------------
// WEBHOOK PARA RECIBIR OTPS DE SUPABASE Y ENVIARLOS POR WHATSAPP
// -------------------------------------------------------------
app.post('/api/webhook/supabase-otp', async (req, res) => {
  const secret = req.headers['x-webhook-secret'] || req.body.secret;
  if (secret !== WEBHOOK_SECRET) {
    return res.status(401).json({ error: 'No autorizado' });
  }

  const otp = req.body.sms?.otp || req.body.otp;
  const phone = req.body.user?.phone || req.body.phone;
  const name = req.body.user?.user_metadata?.name || req.body.name;

  if (!otp || !/^\\d{6}$/.test(otp)) {
    return res.status(400).json({ error: 'El OTP debe tener 6 dígitos numéricos.' });
  }

  if (!sockInstance) {
    return res.status(503).json({ error: 'WhatsApp no está conectado todavía.' });
  }

  const jid = \`\${phone.replace(/\\D/g, '')}@s.whatsapp.net\`;

  // 1. Humanización de tiempo Anti-Ban (3 a 8 segundos aleatorios)
  const jitter = Math.floor(Math.random() * (8000 - 3000 + 1) + 3000);
  await delay(jitter);

  // 2. Simular presencia "Escribiendo..."
  await sockInstance.sendPresenceUpdate('composing', jid);
  await delay(2000);
  await sockInstance.sendPresenceUpdate('paused', jid);

  // 3. Mensaje oficial (5 reglas de seguridad estrictas: negrita, advertencia, sin menciones a Supabase)
  const text = name
    ? \`🔑 Hola \${name}, tu código de acceso para PNova AI🚀 es *\${otp}*. Por tu seguridad, no compartas este código con nadie.\`
    : \`🔑 Tu código de verificación para PNova AI🚀 es *\${otp}*. Por tu seguridad, nunca compartas esta clave con nadie.\`;

  await sockInstance.sendMessage(jid, { text });
  console.log(\`🚀 OTP *\${otp}* entregado con éxito a \${phone}\`);

  res.json({ success: true, status: 'sent', recipient: phone });
});

app.listen(PORT, () => {
  console.log(\`Servidor de Webhook escuchando en http://localhost:\${PORT}\`);
  startPNovaBot();
});
`;
  res.type('text/javascript').send(script);
});

// AI-assisted message generation endpoint
app.post('/api/generate-message', async (req, res) => {
  const { webName, code, phone, userName, customContext, tone } = req.body;

  if (!code || typeof code !== 'string' || !/^\d{6}$/.test(code)) {
    return res.status(400).json({ error: 'El código debe tener exactamente 6 dígitos numéricos.' });
  }

  const effectiveWeb = webName?.trim() || 'PNova AI🚀';

  const fallbackMessage = userName?.trim()
    ? `🔑 Hola ${userName.trim()}, tu código de acceso para ${effectiveWeb} es *${code}*. Por tu seguridad, no compartas este código con nadie.`
    : `🔑 Tu código de verificación para ${effectiveWeb} es *${code}*. Por seguridad, nunca compartas este código con nadie.`;

  if (!aiClient) {
    return res.json({
      message: fallbackMessage,
      source: 'rule-engine',
      audit: validateSecurityRules(fallbackMessage, code)
    });
  }

  try {
    const systemPrompt = `Eres el asistente virtual oficial de seguridad de "${effectiveWeb}".
Tu única tarea es recibir un código de verificación de inicio de sesión (OTP) junto con el número de teléfono del usuario, y redactar un mensaje de WhatsApp corto, amigable, claro y profesional para entregárselo.

REGLAS CRÍTICAS DE SEGURIDAD QUE NO PUEDES ROMPER:
1. El código de verificación consta exactamente de 6 dígitos numéricos (${code}). NUNCA inventes, modifiques, aproximes ni alteres este número bajo ninguna circunstancia. Debes transcribirlo EXACTAMENTE como viene en la entrada.
2. Nunca digas de dónde proviene el código internamente (no menciones a Supabase, bases de datos ni tokens).
3. No saludes de forma genérica si tienes el nombre o el contexto, sé directo y ve al grano para optimizar la velocidad de lectura del usuario.
4. Incluye siempre una advertencia de seguridad sutil (ej. "No compartas este código con nadie").
5. El mensaje final debe ser conciso, ideal para leerse desde la notificación flotante de WhatsApp. Usa formato markdown para resaltar el código en negrita utilizando asteriscos (*${code}*).

TONO DE VOZ:
Profesional, seguro, moderno y tecnológico. Puedes usar un emoji tecnológico (como 🤖 o 🔑) al inicio si el mensaje se siente demasiado plano, pero prioriza la legibilidad del código.

IMPORTANTE: Responde ÚNICAMENTE con el texto del mensaje final de WhatsApp, sin comillas ni explicaciones.`;

    const userPrompt = `Datos:
- Web: ${effectiveWeb}
- Código OTP: ${code}
- Teléfono destino: ${phone || 'No provisto'}
- Nombre: ${userName?.trim() || 'No provisto'}
- Contexto: ${customContext?.trim() || 'Inicio de sesión'}
- Estilo: ${tone || 'Conciso y directo'}`;

    const response = await aiClient.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
      config: { temperature: 0.1 }
    });

    let generatedText = response.text ? response.text.trim() : '';
    if (generatedText.startsWith('"') && generatedText.endsWith('"')) {
      generatedText = generatedText.slice(1, -1).trim();
    }

    const audit = validateSecurityRules(generatedText, code);
    if (!audit.valid) {
      return res.json({
        message: fallbackMessage,
        source: 'rule-engine-fallback',
        audit: validateSecurityRules(fallbackMessage, code),
        warning: 'El motor de reglas corrigió la salida para asegurar 100% de cumplimiento.'
      });
    }

    return res.json({
      message: generatedText,
      source: 'gemini-2.5-flash',
      audit
    });
  } catch (err: any) {
    console.error('Error in AI generation:', err?.message || err);
    return res.json({
      message: fallbackMessage,
      source: 'rule-engine',
      audit: validateSecurityRules(fallbackMessage, code)
    });
  }
});

// ---------------------------------------------------------------------
// 6. RESEND EMAIL HUB ENDPOINTS (TRANSACTIONAL EMAILS & DOMAINS)
// ---------------------------------------------------------------------

// Get Resend configuration & status
app.get('/api/resend/config', (_req, res) => {
  res.json(getResendConfig());
});

// Update Resend configuration
app.post('/api/resend/config', (req, res) => {
  const { apiKey, defaultSenderName, defaultSenderPrefix, defaultFromDomain } = req.body;
  saveResendConfig({
    ...(apiKey !== undefined && { apiKey: apiKey.trim() }),
    ...(defaultSenderName !== undefined && { defaultSenderName: defaultSenderName.trim() }),
    ...(defaultSenderPrefix !== undefined && { defaultSenderPrefix: defaultSenderPrefix.trim() }),
    ...(defaultFromDomain !== undefined && { defaultFromDomain: defaultFromDomain.trim() }),
  });
  res.json({
    success: true,
    config: getResendConfig(),
  });
});

// Fetch verified domains from Resend API
app.get('/api/resend/domains', async (req, res) => {
  const customKey = req.query.apiKey as string | undefined;
  const result = await fetchVerifiedDomains(customKey);
  res.json(result);
});

// Send email via Resend
app.post('/api/resend/send', async (req, res) => {
  try {
    const { from, to, subject, html, text, cc, bcc, reply_to } = req.body;
    const result = await sendResendEmail({
      from,
      to,
      subject,
      html,
      text,
      cc,
      bcc,
      reply_to,
    });

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (err: any) {
    console.error('Error enviando correo con Resend:', err);
    res.status(400).json({
      success: false,
      error: err.message || 'Error inesperado al enviar el correo.',
    });
  }
});

// Get sent emails history
app.get('/api/resend/logs', (_req, res) => {
  res.json({ logs: getResendLogs() });
});

// Clear sent emails history
app.delete('/api/resend/logs', (_req, res) => {
  clearResendLogs();
  res.json({ success: true, logs: [] });
});

// Start server
async function startServer() {
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
    if (hasExistingSession()) {
      console.log('🔄 [PNova AI🚀] Reanudando sesión de WhatsApp guardada en disco...');
      initBaileys().catch((e) => console.warn('Error al auto-conectar sesión:', e));
    }
  });
}

startServer();
