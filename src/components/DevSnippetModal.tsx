import React, { useState } from 'react';
import { X, Code2, Copy, Check, Terminal, Sparkles } from 'lucide-react';

interface DevSnippetModalProps {
  isOpen: boolean;
  onClose: () => void;
  webName: string;
  code: string;
}

export const DevSnippetModal: React.FC<DevSnippetModalProps> = ({
  isOpen,
  onClose,
  webName,
  code,
}) => {
  const [activeTab, setActiveTab] = useState<'prompt' | 'baileys' | 'node' | 'python' | 'meta'>('baileys');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const cleanWeb = webName.trim() || 'TuWeb.com';
  const sampleCode = code || '482910';

  const systemPrompt = `Eres el asistente virtual oficial de seguridad de ${cleanWeb}. Tu única tarea es recibir un código de verificación de inicio de sesión (OTP) junto con el número de teléfono del usuario, y redactar un mensaje de WhatsApp corto, amigable, claro y profesional para entregárselo.

REGLAS CRÍTICAS DE SEGURIDAD QUE NO PUEDES ROMPER:
1. El código de verificación consta exactamente de 6 dígitos numéricos. NUNCA inventes, modifiques, aproximes ni alteres este número bajo ninguna circunstancia. Debes transcribirlo EXACTAMENTE como viene en la entrada.
2. Nunca digas de dónde proviene el código internamente (no menciones a Supabase, bases de datos ni tokens).
3. No saludes de forma genérica si tienes el nombre o el contexto, sé directo y ve al grano para optimizar la velocidad de lectura del usuario.
4. Incluye siempre una advertencia de seguridad sutil (ej. "No compartas este código con nadie").
5. El mensaje final debe ser conciso, ideal para leerse desde la notificación flotante de WhatsApp. Usa formato markdown para resaltar el código en negrita utilizando asteriscos (*CÓDIGO*).

TONO DE VOZ:
Profesional, seguro, moderno y tecnológico. Puedes usar un emoji tecnológico (como 🤖 o 🔑) al inicio si el mensaje se siente demasiado plano, pero prioriza la legibilidad del código.`;

  const nodeSnippet = `// Node.js / Express - Envío Seguro de OTP por WhatsApp
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateWhatsAppOtpMessage(webName: string, otpCode: string, userName?: string): Promise<string> {
  // 1. Validación matemática estricta
  if (!/^\\d{6}$/.test(otpCode)) {
    throw new Error('El código OTP debe tener exactamente 6 dígitos numéricos.');
  }

  // 2. Fallback determinista garantizado contra fallos
  const fallback = userName
    ? \`🔑 Hola \${userName}, tu código de acceso para \${webName} es *\${otpCode}*. No compartas este código con nadie por tu seguridad.\`
    : \`🔑 Tu código de verificación para \${webName} es *\${otpCode}*. Por tu seguridad, no compartas este código con nadie.\`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [{
            text: \`Asistente de seguridad de \${webName}. Redacta el mensaje WhatsApp para el código *\${otpCode}*. Destinatario: \${userName || 'usuario'}. Sigue las 5 reglas críticas.\`
          }]
        }
      ],
      config: { temperature: 0.1 }
    });

    const msg = response.text?.trim() || fallback;
    // Auditoría de reglas críticas:
    if (!msg.includes(\`*\${otpCode}*\`) || /supabase|database|token/i.test(msg)) {
      return fallback;
    }
    return msg;
  } catch (err) {
    return fallback;
  }
}`;

  const pythonSnippet = `# Python / FastAPI - Generador Seguro de OTP para WhatsApp
import re
from google import genai
from google.genai import types

client = genai.Client()

def get_whatsapp_otp_message(web_name: str, otp_code: str, user_name: str = None) -> str:
    # 1. Validación estricta de 6 dígitos
    if not re.match(r"^\\d{6}$", otp_code):
        raise ValueError("El código OTP debe tener exactamente 6 dígitos numéricos.")

    fallback = (
        f"🔑 Hola {user_name}, tu código para {web_name} es *{otp_code}*. No lo compartas con nadie por seguridad."
        if user_name else
        f"🔑 Tu código de acceso para {web_name} es *{otp_code}*. Por tu seguridad, no compartas este código con nadie."
    )

    try:
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=f"Asistente de seguridad de {web_name}. Código OTP: *{otp_code}*. Usuario: {user_name or 'Directo'}. Cumple las 5 reglas críticas.",
            config=types.GenerateContentConfig(temperature=0.1)
        )
        msg = response.text.strip()
        # Verificar que el código exacto no fue alterado
        if f"*{otp_code}*" in msg and not any(w in msg.lower() for w in ['supabase', 'database', 'token']):
            return msg
        return fallback
    except Exception:
        return fallback`;

  const metaCloudApiSnippet = `// Payload oficial para WhatsApp Cloud API (Meta Graph API)
POST https://graph.facebook.com/v19.0/{PHONE_NUMBER_ID}/messages
Authorization: Bearer {WHATSAPP_TOKEN}
Content-Type: application/json

{
  "messaging_product": "whatsapp",
  "recipient_type": "individual",
  "to": "+34600123456",
  "type": "text",
  "text": {
    "preview_url": false,
    "body": "🔑 Tu código de verificación para ${cleanWeb} es *${sampleCode}*. Por tu seguridad, no compartas este código con nadie."
  }
}`;

  const baileysSnippet = `/**
 * Bot Oficial Baileys para WhatsApp Business con Blindaje Anti-Ban
 *
 * 1. Instalar dependencias:
 *    npm install @whiskeysockets/baileys qrcode-terminal pino
 *
 * 2. Ejecutar con tarjeta SIM exclusiva:
 *    node whatsapp-antiban-bot.js
 */

const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, delay } = require('@whiskeysockets/baileys');
const pino = require('pino');

// 🛡️ REGLAS DE CAMUFLAJE ANTI-BAN (PROYECTO REAL)
const ANTI_BAN = {
  MIN_DELAY_MS: 3000,      // 3 segundos mínimo
  MAX_DELAY_MS: 8000,      // 8 segundos máximo
  TYPING_DURATION_MS: 2500 // 2.5 segundos de "Escribiendo..."
};

async function initSecurityBot() {
  const { state, saveCreds } = await useMultiFileAuthState('auth_session_business');

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: true, // Escanea este QR desde WhatsApp Business > Dispositivos Vinculados
    browser: ['Ubuntu', 'Chrome', '124.0.0.0'],
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;
    if (qr) {
      console.log('📌 Código QR listo para escanear en tu terminal.');
    }
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      if (shouldReconnect) initSecurityBot();
    } else if (connection === 'open') {
      console.log('✅ Conectado a WhatsApp Business con éxito.');
    }
  });

  /**
   * Envía un código OTP cumpliendo las 5 reglas críticas y el blindaje Anti-Ban
   */
  async function dispatchOtp(targetPhone, otpCode, userName) {
    // Regla 1: Validar que sean exactamente 6 dígitos
    if (!/^\\d{6}$/.test(otpCode)) {
      throw new Error('El código debe tener exactamente 6 dígitos numéricos.');
    }

    const jid = \`\${targetPhone.replace(/\\D/g, '')}@s.whatsapp.net\`;

    // 1. Humanización de tiempos (Retraso aleatorio de 3 a 8 segundos)
    const randomJitter = Math.floor(
      Math.random() * (ANTI_BAN.MAX_DELAY_MS - ANTI_BAN.MIN_DELAY_MS + 1) + ANTI_BAN.MIN_DELAY_MS
    );
    console.log(\`⏳ Humanizando tiempo de espera: \${randomJitter / 1000}s...\`);
    await delay(randomJitter);

    // 2. Simulación de escritura ("Escribiendo...")
    console.log('✍️ Simulando presencia "composing"...');
    await sock.sendPresenceUpdate('composing', jid);
    await delay(ANTI_BAN.TYPING_DURATION_MS);
    await sock.sendPresenceUpdate('paused', jid);

    // 3. Redactar mensaje con reglas críticas (negrita *CÓDIGO*, advertencia, sin fugas internas)
    const text = userName
      ? \`🔑 Hola \${userName}, tu código de acceso para ${cleanWeb} es *\${otpCode}*. Por tu seguridad, no compartas este código con nadie.\`
      : \`🔑 Tu código de verificación para ${cleanWeb} es *\${otpCode}*. Por seguridad, nunca compartas esta clave con nadie.\`;

    // 4. Disparo final
    await sock.sendMessage(jid, { text });
    console.log(\`🚀 OTP *\${otpCode}* entregado con éxito a \${targetPhone}\`);
  }

  return { dispatchOtp };
}

initSecurityBot();`;

  const getActiveCode = () => {
    switch (activeTab) {
      case 'baileys':
        return baileysSnippet;
      case 'prompt':
        return systemPrompt;
      case 'node':
        return nodeSnippet;
      case 'python':
        return pythonSnippet;
      case 'meta':
        return metaCloudApiSnippet;
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getActiveCode());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                Integración Backend & Bot WhatsApp QR (Anti-Ban)
              </h2>
              <p className="text-xs text-slate-400">
                Script con Baileys, retraso aleatorio (3-8s) y simulación de escritura listo para ejecutar
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab selection */}
        <div className="px-5 pt-4 flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('baileys')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                activeTab === 'baileys'
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'bg-slate-800/80 text-slate-300 hover:text-white'
              }`}
            >
              Bot Baileys QR (Anti-Ban)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('prompt')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                activeTab === 'prompt'
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'bg-slate-800/80 text-slate-300 hover:text-white'
              }`}
            >
              System Prompt
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('node')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                activeTab === 'node'
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'bg-slate-800/80 text-slate-300 hover:text-white'
              }`}
            >
              Node.js
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('python')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                activeTab === 'python'
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'bg-slate-800/80 text-slate-300 hover:text-white'
              }`}
            >
              Python
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('meta')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                activeTab === 'meta'
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'bg-slate-800/80 text-slate-300 hover:text-white'
              }`}
            >
              Meta API
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copiado' : 'Copiar código'}</span>
          </button>
        </div>

        {/* Code Content Area */}
        <div className="p-5 overflow-y-auto flex-1 font-mono text-xs">
          <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-slate-300 overflow-x-auto whitespace-pre-wrap leading-relaxed select-all">
            {getActiveCode()}
          </pre>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
