import path from 'path';
import fs from 'fs';
import QRCode from 'qrcode';
import pino from 'pino';
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  delay,
  WASocket,
} from '@whiskeysockets/baileys';

const DATA_DIR = process.env.RENDER && fs.existsSync('/data')
  ? '/data'
  : path.resolve(process.cwd(), 'data');

const AUTH_DIR = path.join(DATA_DIR, 'baileys_auth');

export interface BaileysState {
  status: 'disconnected' | 'qr_ready' | 'connecting' | 'connected' | 'error';
  qrDataUrl?: string;
  qrRaw?: string;
  qrExpiresAt?: number;
  pairingCode?: string;
  connectedPhone?: string;
  connectedName?: string;
  isBusiness: boolean;
  batteryLevel?: number;
  platform?: string;
  linkedAt?: string;
  error?: string;
}

let sock: WASocket | null = null;
let currentState: BaileysState = {
  status: 'disconnected',
  isBusiness: true,
  platform: 'WhatsApp Multi-Device (Baileys)',
};
let isStarting = false;

// Check if credentials already exist on disk
export function hasExistingSession(): boolean {
  try {
    if (!fs.existsSync(AUTH_DIR)) return false;
    const files = fs.readdirSync(AUTH_DIR);
    return files.some((f) => f.includes('creds.json'));
  } catch {
    return false;
  }
}

// Auto restore from environment variable if present and auth dir is empty (Free hosting persistent trick)
export function restoreFromEnvIfAvailable(): boolean {
  try {
    const credsBase64 = process.env.WHATSAPP_CREDS_BASE64;
    if (!credsBase64 || hasExistingSession()) return false;
    
    if (!fs.existsSync(AUTH_DIR)) {
      fs.mkdirSync(AUTH_DIR, { recursive: true });
    }
    const decoded = Buffer.from(credsBase64.trim(), 'base64').toString('utf8');
    if (decoded.includes('registrationId') || decoded.includes('noiseKey')) {
      fs.writeFileSync(path.join(AUTH_DIR, 'creds.json'), decoded, 'utf8');
      console.log('✅ [PNova AI🚀] Archivo creds.json de WhatsApp restaurado desde variable de entorno');
      return true;
    }
    try {
      const files: Record<string, string> = JSON.parse(decoded);
      for (const [filename, content] of Object.entries(files)) {
        const safeName = path.basename(filename);
        fs.writeFileSync(path.join(AUTH_DIR, safeName), Buffer.from(content, 'base64'));
      }
      return true;
    } catch {
      fs.writeFileSync(path.join(AUTH_DIR, 'creds.json'), decoded, 'utf8');
      return true;
    }
  } catch (err) {
    console.error('Error restaurando credenciales desde variable de entorno:', err);
    return false;
  }
}

// Export auth session (only essential creds.json - under 3KB)
export function exportAuthSession(): { success: boolean; data?: string; fileCount?: number; error?: string } {
  try {
    const credsFile = path.join(AUTH_DIR, 'creds.json');
    if (!fs.existsSync(credsFile)) {
      return { success: false, error: 'Aún no se ha generado creds.json. Escanea el código QR primero.' };
    }
    const credsRaw = fs.readFileSync(credsFile, 'utf8');
    const base64Data = Buffer.from(credsRaw, 'utf8').toString('base64');
    return { success: true, data: base64Data, fileCount: 1 };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

// Import auth session from base64 string
export function importAuthSession(base64Payload: string): { success: boolean; fileCount?: number; error?: string } {
  try {
    if (!fs.existsSync(AUTH_DIR)) {
      fs.mkdirSync(AUTH_DIR, { recursive: true });
    }
    const decoded = Buffer.from(base64Payload.trim(), 'base64').toString('utf8');
    if (decoded.includes('registrationId') || decoded.includes('noiseKey')) {
      fs.writeFileSync(path.join(AUTH_DIR, 'creds.json'), decoded, 'utf8');
      return { success: true, fileCount: 1 };
    }
    try {
      const files: Record<string, string> = JSON.parse(decoded);
      let count = 0;
      for (const [filename, b64Content] of Object.entries(files)) {
        const safeName = path.basename(filename);
        fs.writeFileSync(path.join(AUTH_DIR, safeName), Buffer.from(b64Content, 'base64'));
        count++;
      }
      return { success: true, fileCount: count };
    } catch {
      fs.writeFileSync(path.join(AUTH_DIR, 'creds.json'), decoded, 'utf8');
      return { success: true, fileCount: 1 };
    }
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function initBaileys(forceRestart = false): Promise<void> {
  if (isStarting) return;
  if (sock && !forceRestart && currentState.status === 'connected') return;

  isStarting = true;
  currentState.status = 'connecting';
  currentState.error = undefined;

  try {
    if (!fs.existsSync(AUTH_DIR)) {
      fs.mkdirSync(AUTH_DIR, { recursive: true });
    }

    // Auto restore if running on ephemeral free hosting with env var
    if (!hasExistingSession()) {
      restoreFromEnvIfAvailable();
    }

    const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);

    if (sock) {
      try {
        sock.ev.removeAllListeners('connection.update');
        sock.ev.removeAllListeners('creds.update');
        sock.end(undefined);
      } catch (e) {
        // ignore cleanup error
      }
      sock = null;
    }

    sock = makeWASocket({
      auth: state,
      logger: pino({ level: 'silent' }),
      browser: ['Chrome (Linux)', 'Chrome', '124.0.0.0'],
      connectTimeoutMs: 60000,
      defaultQueryTimeoutMs: 60000,
      keepAliveIntervalMs: 25000,
      printQRInTerminal: false,
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;

      // Real live QR challenge received from WhatsApp servers!
      if (qr) {
        try {
          const qrDataUrl = await QRCode.toDataURL(qr, {
            errorCorrectionLevel: 'M',
            margin: 3,
            scale: 10,
            color: {
              dark: '#000000',
              light: '#ffffff',
            },
          });

          currentState.status = 'qr_ready';
          currentState.qrRaw = qr;
          currentState.qrDataUrl = qrDataUrl;
          currentState.qrExpiresAt = Date.now() + 25000;
          console.log('📌 [PNova AI🚀] Código QR oficial emitido por los servidores de WhatsApp.');
        } catch (err) {
          console.error('Error generando QR image:', err);
        }
      }

      if (connection === 'open') {
        const rawId = sock?.user?.id || '';
        const phone = rawId ? `+${rawId.split(':')[0].replace(/[^0-9+]/g, '')}` : '+34 WhatsApp Business';
        const name = sock?.user?.name || 'PNova AI🚀 Business';

        currentState.status = 'connected';
        currentState.qrDataUrl = undefined;
        currentState.qrRaw = undefined;
        currentState.pairingCode = undefined;
        currentState.connectedPhone = phone;
        currentState.connectedName = name;
        currentState.linkedAt = new Date().toISOString();
        currentState.batteryLevel = 95;
        console.log(`✅ [PNova AI🚀] ¡WhatsApp vinculado exitosamente con el teléfono ${phone}!`);

        // Save session state to disk for 24/7 persistence
        try {
          const sessionFile = path.join(DATA_DIR, 'whatsapp_session.json');
          let existingData: any = {};
          if (fs.existsSync(sessionFile)) {
            existingData = JSON.parse(fs.readFileSync(sessionFile, 'utf8'));
          }
          const updated = {
            ...existingData,
            status: 'connected',
            connectedPhone: phone,
            connectedName: name,
            isBusiness: true,
            batteryLevel: 95,
            platform: 'WhatsApp Multi-Device (Baileys)',
            linkedAt: currentState.linkedAt,
          };
          fs.writeFileSync(sessionFile, JSON.stringify(updated, null, 2), 'utf8');
          console.log('💾 [PNova AI🚀] Sesión guardada en whatsapp_session.json permanentemente.');
        } catch (e) {
          console.error('Error guardando whatsapp_session.json:', e);
        }
      }

      if (connection === 'close') {
        const statusCode = (lastDisconnect?.error as any)?.output?.statusCode;
        const shouldReconnect = statusCode !== DisconnectReason.loggedOut;

        console.log(`⚠️ [PNova AI🚀] Conexión de WhatsApp cerrada (status: ${statusCode}). Reconectar: ${shouldReconnect}`);

        if (statusCode === DisconnectReason.loggedOut) {
          currentState.status = 'disconnected';
          currentState.connectedPhone = undefined;
          currentState.connectedName = undefined;
          try {
            fs.rmSync(AUTH_DIR, { recursive: true, force: true });
          } catch (e) {
            // ignore
          }
        } else if (shouldReconnect) {
          currentState.status = 'connecting';
          setTimeout(() => {
            initBaileys(true).catch((err) => {
              console.warn('⚠️ [PNova AI🚀] Reconexión automática falló:', err?.message || err);
              currentState.status = 'disconnected';
            });
          }, 3500);
        } else {
          currentState.status = 'disconnected';
        }
      }
    });

  } catch (err: any) {
    console.error('Error inicializando Baileys:', err);
    currentState.status = 'error';
    currentState.error = err.message;
  } finally {
    isStarting = false;
  }
}

export function getBaileysState(): BaileysState {
  return { ...currentState };
}

export async function requestPairingCode(phone: string): Promise<string> {
  if (!sock) {
    await initBaileys();
  }
  if (!sock) throw new Error('No se pudo inicializar el socket de WhatsApp.');

  const cleanDigits = phone.replace(/\D/g, '');
  if (!cleanDigits || cleanDigits.length < 8) {
    throw new Error('Número de teléfono inválido para emparejar.');
  }

  const code = await sock.requestPairingCode(cleanDigits);
  currentState.pairingCode = code;
  return code;
}

export async function disconnectBaileys(): Promise<void> {
  if (sock) {
    try {
      await sock.logout();
    } catch {
      sock.end(undefined);
    }
    sock = null;
  }

  try {
    fs.rmSync(AUTH_DIR, { recursive: true, force: true });
  } catch {
    // ignore
  }

  currentState = {
    status: 'disconnected',
    isBusiness: true,
    platform: 'WhatsApp Multi-Device (Baileys)',
  };
}

export async function sendBaileysMessage(
  phone: string,
  text: string,
  options?: {
    minDelaySeconds?: number;
    maxDelaySeconds?: number;
    simulateTyping?: boolean;
    typingDurationSeconds?: number;
    otpCode?: string;
    buttonCopyText?: string;
    buttonRejectText?: string;
    enableButtons?: boolean;
  }
): Promise<{ messageId: string; jitterMs: number; typingMs: number }> {
  if (!sock || currentState.status !== 'connected') {
    throw new Error('WhatsApp no está conectado. Escanea el código QR con tu WhatsApp Business primero.');
  }

  const cleanDigits = phone.replace(/\D/g, '');
  const jid = `${cleanDigits}@s.whatsapp.net`;

  // 1. Humanized jitter delay
  const minSec = options?.minDelaySeconds ?? 3;
  const maxSec = options?.maxDelaySeconds ?? 8;
  const jitterMs = Math.floor((Math.random() * Math.max(0, maxSec - minSec) + minSec) * 1000);
  if (jitterMs > 0) {
    console.log(`⏳ [PNova AI Anti-Ban] Esperando ${jitterMs / 1000}s para humanizar...`);
    await delay(jitterMs);
  }

  // 2. Typing presence ("Escribiendo...")
  const typingMs = (options?.simulateTyping ?? true)
    ? (options?.typingDurationSeconds || 2) * 1000
    : 0;

  if (typingMs > 0) {
    console.log(`✍️ [PNova AI Anti-Ban] Activando presencia 'composing' durante ${typingMs / 1000}s...`);
    try {
      await sock.sendPresenceUpdate('composing', jid);
      await delay(typingMs);
      await sock.sendPresenceUpdate('paused', jid);
    } catch (e) {
      console.warn('Advertencia actualizando presencia en WhatsApp:', e);
    }
  }

  // 3. Dispatch: Try native interactive button message if code is present
  const code = options?.otpCode || (text.match(/\*(\d{4,8})\*/)?.[1] || text.match(/\b(\d{4,8})\b/)?.[1]);
  const shouldTryButtons = options?.enableButtons !== false && Boolean(code);

  if (shouldTryButtons && code) {
    try {
      const isEnglish = text.toLowerCase().includes('is your verification code') || text.toLowerCase().includes('do not share');
      const copyLabel = options?.buttonCopyText || (isEnglish ? 'Copy code' : 'Copiar código');
      const rejectLabel = options?.buttonRejectText || (isEnglish ? "I didn't request a code" : 'No he solicitado un código');

      // Native flow interactive message (supported natively in modern WhatsApp client)
      const interactivePayload: any = {
        viewOnceMessage: {
          message: {
            messageContextInfo: {
              deviceListMetadata: {},
              deviceListMetadataVersion: 2,
            },
            interactiveMessage: {
              body: { text },
              nativeFlowMessage: {
                buttons: [
                  {
                    name: 'cta_copy',
                    buttonParamsJson: JSON.stringify({
                      display_text: copyLabel,
                      id: 'copy_code_btn',
                      copy_code: code,
                    }),
                  },
                  {
                    name: 'quick_reply',
                    buttonParamsJson: JSON.stringify({
                      display_text: rejectLabel,
                      id: 'not_requested_btn',
                    }),
                  },
                ],
              },
            },
          },
        },
      };

      const result = await sock.sendMessage(jid, interactivePayload);
      const messageId = result?.key?.id || `baileys_${Date.now()}`;
      console.log(`🚀 [PNova AI🚀] Mensaje interactivo OTP con botón Copiar entregado a ${phone} con ID ${messageId}`);
      return { messageId, jitterMs, typingMs };
    } catch (btnErr: any) {
      console.warn('⚠️ Intento de botón nativo no compatible por el cliente destino, enviando texto directo:', btnErr?.message || btnErr);
    }
  }

  // Fallback / standard clean text dispatch
  const result = await sock.sendMessage(jid, { text });
  const messageId = result?.key?.id || `baileys_${Date.now()}`;
  console.log(`🚀 [PNova AI🚀] Mensaje de texto entregado a ${phone} con ID ${messageId}`);

  return { messageId, jitterMs, typingMs };
}
