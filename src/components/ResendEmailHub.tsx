import React, { useState, useEffect } from 'react';
import {
  Mail,
  Send,
  Globe,
  Key,
  ShieldCheck,
  Check,
  Copy,
  Code2,
  Eye,
  RefreshCw,
  AlertCircle,
  Trash2,
  ExternalLink,
  Sparkles,
  Plus,
  X,
  CheckCircle2,
  Clock,
  Terminal,
  Settings2,
  Layers,
  Inbox,
} from 'lucide-react';

interface ResendDomain {
  id: string;
  name: string;
  status: string;
  region?: string;
  created_at?: string;
}

interface ResendConfig {
  apiKey: string;
  defaultSenderName: string;
  defaultSenderPrefix: string;
  defaultFromDomain: string;
  verifiedDomains: ResendDomain[];
  isConfigured: boolean;
  maskedApiKey: string;
  lastChecked?: string;
}

interface ResendEmailLog {
  id: string;
  timestamp: string;
  from: string;
  to: string[];
  subject: string;
  status: 'sent' | 'delivered' | 'failed';
  error?: string;
  htmlSnippet?: string;
}

interface ResendEmailHubProps {
  webName: string;
  currentOtpCode: string;
  onShowToast: (msg: string) => void;
}

const EMAIL_TEMPLATES = [
  {
    id: 'otp-verification',
    name: '🔐 Código OTP / 2FA',
    category: 'Seguridad',
    subject: (web: string, code: string) => `Tu código de verificación de ${web}: ${code}`,
    buildHtml: (web: string, code: string) => `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Código de Verificación</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0b1120; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #f8fafc;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #0b1120; min-height: 100vh; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 540px; background: #0f172a; border-radius: 20px; border: 1px solid #1e293b; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);">
          <!-- Header -->
          <tr>
            <td style="padding: 32px 36px; background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%); border-bottom: 1px solid #1e293b; text-align: center;">
              <div style="display: inline-block; width: 48px; height: 48px; line-height: 48px; border-radius: 14px; background: #10b981; color: #022c22; font-size: 22px; font-weight: 900; margin-bottom: 12px; box-shadow: 0 10px 15px -3px rgba(16, 185, 129, 0.3);">
                PN
              </div>
              <h1 style="margin: 0; font-size: 20px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px;">
                ${web}
              </h1>
              <p style="margin: 6px 0 0; font-size: 13px; color: #94a3b8;">
                Verificación de identidad en dos pasos (2FA)
              </p>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding: 36px;">
              <p style="margin: 0 0 18px; font-size: 15px; line-height: 24px; color: #cbd5e1;">
                Hola, hemos recibido una solicitud de acceso a tu cuenta en <strong>${web}</strong>. Utiliza el siguiente código único de seguridad para completar tu autenticación:
              </p>
              
              <!-- Code Box -->
              <div style="margin: 28px 0; padding: 24px; background: #020617; border-radius: 16px; border: 1px solid #10b981; text-align: center;">
                <span style="display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #10b981; font-weight: 700; margin-bottom: 8px;">
                  Tu Código de Acceso
                </span>
                <span style="font-family: 'SF Mono', Consolas, Menlo, Monaco, monospace; font-size: 38px; font-weight: 800; letter-spacing: 8px; color: #ffffff; display: block; text-shadow: 0 0 20px rgba(16, 185, 129, 0.4);">
                  ${code}
                </span>
                <span style="display: block; font-size: 12px; color: #64748b; margin-top: 8px;">
                  ⏱️ Válido durante los próximos 10 minutos
                </span>
              </div>

              <!-- Security Notice -->
              <div style="padding: 14px 18px; background: rgba(239, 68, 68, 0.08); border-left: 3px solid #ef4444; border-radius: 6px; margin: 24px 0 0;">
                <p style="margin: 0; font-size: 12px; line-height: 18px; color: #fca5a5;">
                  <strong>Importante:</strong> El equipo de ${web} nunca te solicitará este código por teléfono ni mensaje. Si no has sido tú, cambia tu contraseña inmediatamente.
                </p>
              </div>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding: 24px 36px; background: #090d16; border-top: 1px solid #1e293b; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #64748b;">
                Mensaje generado automáticamente con entrega segura vía <strong>Resend</strong>.
              </p>
              <p style="margin: 6px 0 0; font-size: 11px; color: #475569;">
                © ${new Date().getFullYear()} ${web} · Todos los derechos reservados.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
  },
  {
    id: 'welcome-onboarding',
    name: '👋 Bienvenida / Onboarding',
    category: 'Cuentas',
    subject: (web: string) => `¡Te damos la bienvenida a ${web}! Tu cuenta está lista`,
    buildHtml: (web: string) => `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Bienvenido</title>
</head>
<body style="margin: 0; padding: 0; background-color: #090d16; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #e2e8f0;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #090d16; min-height: 100vh; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 560px; background: #0f172a; border-radius: 20px; border: 1px solid #1e293b; overflow: hidden;">
          <tr>
            <td style="padding: 40px 36px; text-align: center; background: radial-gradient(circle at top, #1e1b4b 0%, #0f172a 70%);">
              <h1 style="margin: 0 0 12px; font-size: 26px; font-weight: 800; color: #ffffff;">
                ¡Bienvenido a ${web}! 🚀
              </h1>
              <p style="margin: 0; font-size: 15px; color: #94a3b8; line-height: 24px;">
                Nos alegra tenerte a bordo. Tu espacio de trabajo y credenciales de autenticación han sido configurados correctamente.
              </p>
              <div style="margin: 32px 0 16px;">
                <a href="https://ejemplo.com" style="display: inline-block; background: #10b981; color: #022c22; text-decoration: none; font-weight: 700; font-size: 14px; padding: 14px 32px; border-radius: 12px; box-shadow: 0 10px 20px -5px rgba(16, 185, 129, 0.4);">
                  Comenzar en el Panel →
                </a>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding: 24px 36px; background: #020617; border-top: 1px solid #1e293b; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #64748b;">
                Despachado de forma oficial desde el servidor de correos transaccionales de ${web}.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
  },
  {
    id: 'security-alert',
    name: '🚨 Alerta de Inicio de Sesión',
    category: 'Seguridad',
    subject: (web: string) => `Alerta de Seguridad: Nuevo inicio de sesión detectado en ${web}`,
    buildHtml: (web: string) => `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Alerta de Seguridad</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0b0f19; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #f1f5f9;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding: 40px 20px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 520px; background: #111827; border-radius: 16px; border: 1px solid #374151; padding: 32px;">
          <tr>
            <td>
              <div style="display: inline-block; padding: 6px 12px; background: #f59e0b20; border: 1px solid #f59e0b50; border-radius: 8px; color: #fbbf24; font-size: 12px; font-weight: 700; margin-bottom: 16px;">
                ⚠️ Actividad de Cuenta
              </div>
              <h2 style="margin: 0 0 12px; font-size: 20px; font-weight: 700; color: #ffffff;">
                Nuevo inicio de sesión en ${web}
              </h2>
              <p style="margin: 0 0 20px; font-size: 14px; line-height: 22px; color: #9ca3af;">
                Se ha detectado un inicio de sesión reciente con tus credenciales:
              </p>
              <div style="background: #1f2937; border-radius: 10px; padding: 16px; font-size: 13px; line-height: 22px; color: #d1d5db; margin-bottom: 24px;">
                <div>📍 <strong>Ubicación:</strong> Madrid, España (Aprox.)</div>
                <div>💻 <strong>Dispositivo:</strong> Chrome en macOS / iOS</div>
                <div>🕒 <strong>Hora:</strong> ${new Date().toLocaleString('es-ES')}</div>
              </div>
              <p style="margin: 0 0 24px; font-size: 13px; color: #9ca3af;">
                Si fuiste tú, puedes ignorar este mensaje. Si no reconoces esta acción, asegura tu cuenta de inmediato.
              </p>
              <a href="#" style="display: block; text-align: center; background: #ef4444; color: #ffffff; text-decoration: none; padding: 12px; border-radius: 8px; font-weight: 600; font-size: 13px;">
                Bloquear Acceso y Cambiar Clave
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
  },
  {
    id: 'password-reset',
    name: '🔄 Restablecimiento de Clave',
    category: 'Seguridad',
    subject: (web: string) => `Enlace para restablecer tu contraseña en ${web}`,
    buildHtml: (web: string) => `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Restablecer Contraseña</title></head>
<body style="background-color: #090d16; font-family: sans-serif; color: #e2e8f0; padding: 40px 20px;">
  <div style="max-width: 500px; margin: 0 auto; background: #0f172a; padding: 32px; border-radius: 16px; border: 1px solid #1e293b;">
    <h2 style="color: #ffffff; margin-top: 0;">Restablecer tu contraseña</h2>
    <p style="font-size: 14px; line-height: 22px; color: #94a3b8;">
      Recibimos una solicitud para restablecer la contraseña asociada a tu cuenta en <strong>${web}</strong>. Haz clic en el siguiente botón para continuar:
    </p>
    <div style="text-align: center; margin: 28px 0;">
      <a href="https://ejemplo.com/reset-password?token=sample123" style="background: #3b82f6; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 10px; font-weight: 700; font-size: 14px; display: inline-block;">
        Restablecer Contraseña
      </a>
    </div>
    <p style="font-size: 12px; color: #64748b;">
      Este enlace es válido durante 1 hora. Si no solicitaste este cambio, puedes descartar este correo con total tranquilidad.
    </p>
  </div>
</body>
</html>`,
  },
];

export const ResendEmailHub: React.FC<ResendEmailHubProps> = ({
  webName,
  currentOtpCode,
  onShowToast,
}) => {
  // Resend Config State
  const [config, setConfig] = useState<ResendConfig>({
    apiKey: '',
    defaultSenderName: webName || 'PNova AI🚀',
    defaultSenderPrefix: 'auth',
    defaultFromDomain: 'resend.dev',
    verifiedDomains: [
      { id: 'default', name: 'resend.dev', status: 'verified', region: 'us-east-1' },
    ],
    isConfigured: false,
    maskedApiKey: '',
  });

  const [inputApiKey, setInputApiKey] = useState<string>('');
  const [isEditingKey, setIsEditingKey] = useState<boolean>(false);
  const [isSavingKey, setIsSavingKey] = useState<boolean>(false);
  const [isFetchingDomains, setIsFetchingDomains] = useState<boolean>(false);

  // Email Composer State
  const [senderName, setSenderName] = useState<string>(webName || 'PNova AI🚀');
  const [senderPrefix, setSenderPrefix] = useState<string>('auth');
  const [selectedDomain, setSelectedDomain] = useState<string>('resend.dev');
  const [recipientInput, setRecipientInput] = useState<string>('');
  const [recipients, setRecipients] = useState<string[]>(['pedroangelnova@gmail.com']);
  const [subject, setSubject] = useState<string>(
    `Tu código de verificación de ${webName || 'PNova AI🚀'}: ${currentOtpCode || '123456'}`
  );
  const [activeTemplateId, setActiveTemplateId] = useState<string>('otp-verification');
  const [htmlCode, setHtmlCode] = useState<string>(() =>
    EMAIL_TEMPLATES[0].buildHtml(webName || 'PNova AI🚀', currentOtpCode || '123456')
  );
  const [bodyMode, setBodyMode] = useState<'code' | 'preview'>('code');

  // Advanced toggles
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [replyTo, setReplyTo] = useState<string>('');
  const [ccInput, setCcInput] = useState<string>('');

  // Dispatch state & history
  const [isSending, setIsSending] = useState<boolean>(false);
  const [lastSentResult, setLastSentResult] = useState<{
    success: boolean;
    id?: string;
    error?: string;
    timestamp?: string;
  } | null>(null);
  const [emailLogs, setEmailLogs] = useState<ResendEmailLog[]>([]);

  // Load config and logs on mount
  useEffect(() => {
    fetchConfig();
    fetchLogs();
  }, []);

  // Update subject/HTML when webName or OTP changes if using default template
  useEffect(() => {
    if (activeTemplateId === 'otp-verification') {
      const tmpl = EMAIL_TEMPLATES[0];
      setSubject(tmpl.subject(webName, currentOtpCode || '123456'));
      setHtmlCode(tmpl.buildHtml(webName, currentOtpCode || '123456'));
    }
  }, [webName, currentOtpCode]);

  const fetchConfig = async () => {
    try {
      const res = await fetch('/api/resend/config');
      if (res.ok) {
        const data = await res.json();
        setConfig(data);
        if (data.defaultSenderName) setSenderName(data.defaultSenderName);
        if (data.defaultSenderPrefix) setSenderPrefix(data.defaultSenderPrefix);
        if (data.defaultFromDomain) setSelectedDomain(data.defaultFromDomain);
      }
    } catch (e) {
      console.warn('Error fetching Resend config:', e);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/resend/logs');
      if (res.ok) {
        const data = await res.json();
        setEmailLogs(data.logs || []);
      }
    } catch (e) {
      console.warn('Error fetching Resend logs:', e);
    }
  };

  const handleSaveApiKey = async () => {
    if (!inputApiKey.trim() && !config.apiKey) return;
    setIsSavingKey(true);
    try {
      const res = await fetch('/api/resend/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: inputApiKey.trim() || undefined,
          defaultSenderName: senderName.trim(),
          defaultSenderPrefix: senderPrefix.trim(),
          defaultFromDomain: selectedDomain,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setConfig(data.config);
        setIsEditingKey(false);
        setInputApiKey('');
        onShowToast('🔑 API Key de Resend guardada correctamente en el servidor');
        // Auto refresh domains with newly saved key
        await handleRefreshDomains(inputApiKey.trim());
      } else {
        const err = await res.json();
        alert(err.error || 'Error al guardar configuración');
      }
    } catch (e: any) {
      alert('Error de conexión: ' + e.message);
    } finally {
      setIsSavingKey(false);
    }
  };

  const handleRefreshDomains = async (keyOverride?: string) => {
    setIsFetchingDomains(true);
    try {
      const url = keyOverride
        ? `/api/resend/domains?apiKey=${encodeURIComponent(keyOverride)}`
        : '/api/resend/domains';
      const res = await fetch(url);
      const data = await res.json();

      if (data.domains && data.domains.length > 0) {
        setConfig((prev) => ({
          ...prev,
          verifiedDomains: data.domains,
        }));

        // If current selected domain is not in list, pick the first verified or first available
        const verified = data.domains.find((d: ResendDomain) => d.status === 'verified');
        if (verified) {
          setSelectedDomain(verified.name);
        } else if (data.domains[0]) {
          setSelectedDomain(data.domains[0].name);
        }
        onShowToast(`🌐 ${data.domains.length} dominio(s) detectados desde Resend`);
      } else if (data.error) {
        onShowToast(`⚠️ ${data.error}`);
      }
    } catch (e: any) {
      console.warn('Error refreshing domains:', e);
    } finally {
      setIsFetchingDomains(false);
    }
  };

  // Add recipient chip
  const handleAddRecipient = () => {
    const clean = recipientInput.trim().toLowerCase();
    if (!clean) return;
    if (!clean.includes('@') || !clean.includes('.')) {
      alert('Introduce un correo electrónico válido (ej: usuario@dominio.com)');
      return;
    }
    if (!recipients.includes(clean)) {
      setRecipients([...recipients, clean]);
    }
    setRecipientInput('');
  };

  const handleRemoveRecipient = (email: string) => {
    setRecipients(recipients.filter((r) => r !== email));
  };

  const handleApplyTemplate = (tmplId: string) => {
    setActiveTemplateId(tmplId);
    const tmpl = EMAIL_TEMPLATES.find((t) => t.id === tmplId);
    if (tmpl) {
      setSubject(tmpl.subject(webName, currentOtpCode || '123456'));
      setHtmlCode(tmpl.buildHtml(webName, currentOtpCode || '123456'));
      onShowToast(`Plantilla "${tmpl.name}" cargada en el editor de código`);
    }
  };

  const computedFrom =
    selectedDomain === 'resend.dev'
      ? `${senderName} <onboarding@resend.dev>`
      : `${senderName} <${senderPrefix}@${selectedDomain}>`;

  // Dispatch email
  const handleSendEmail = async () => {
    if (recipients.length === 0) {
      alert('Por favor agrega al menos un correo destinatario.');
      return;
    }

    if (!subject.trim()) {
      alert('El asunto del correo no puede estar vacío.');
      return;
    }

    if (!htmlCode.trim()) {
      alert('El cuerpo del correo en código HTML no puede estar vacío.');
      return;
    }

    if (!config.isConfigured && !inputApiKey.trim()) {
      setIsEditingKey(true);
      alert('Por favor ingresa tu API Key de Resend (empieza por re_...) para despachar correos.');
      return;
    }

    setIsSending(true);
    setLastSentResult(null);

    try {
      const res = await fetch('/api/resend/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: computedFrom,
          to: recipients,
          subject: subject.trim(),
          html: htmlCode,
          reply_to: replyTo.trim() || undefined,
          cc: ccInput.trim() ? ccInput.split(',').map((e) => e.trim()) : undefined,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setLastSentResult({
          success: true,
          id: data.id,
          timestamp: new Date().toLocaleTimeString(),
        });
        onShowToast(`✉️ ¡Correo entregado con éxito! ID de Resend: ${data.id}`);
        fetchLogs();
      } else {
        setLastSentResult({
          success: false,
          error: data.error || 'No se pudo enviar el correo',
          timestamp: new Date().toLocaleTimeString(),
        });
        onShowToast(`❌ Error: ${data.error || 'Fallo de entrega'}`);
      }
    } catch (e: any) {
      setLastSentResult({
        success: false,
        error: e.message || 'Error de red',
        timestamp: new Date().toLocaleTimeString(),
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: Resend Configuration Bar */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/30 p-4 sm:p-5 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 shrink-0">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-100 flex items-center gap-2">
                  <span>Resend Email Hub</span>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                    Transactional API
                  </span>
                </h2>
              </div>
              <p className="text-xs text-slate-400">
                Envía correos transaccionales (OTP, bienvenidas, alertas) desde tus dominios verificados en Resend
              </p>
            </div>
          </div>

          {/* API Key Status & Actions */}
          <div className="flex items-center gap-2">
            {config.isConfigured && !isEditingKey ? (
              <div className="flex items-center gap-2 bg-slate-950/70 border border-emerald-500/30 px-3 py-1.5 rounded-xl text-xs">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400">API Key Activa</span>
                  <span className="font-mono text-emerald-300 text-xs font-semibold">
                    {config.maskedApiKey}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditingKey(true)}
                  className="ml-2 text-[11px] text-slate-400 hover:text-slate-200 underline cursor-pointer"
                >
                  Cambiar
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Key className="w-3.5 h-3.5 text-indigo-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={inputApiKey}
                    onChange={(e) => setInputApiKey(e.target.value)}
                    placeholder="re_1234567890..."
                    className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-indigo-500/50 rounded-xl text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleSaveApiKey}
                  disabled={isSavingKey}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isSavingKey ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Guardar Clave</span>
                </button>
                {isEditingKey && (
                  <button
                    type="button"
                    onClick={() => setIsEditingKey(false)}
                    className="px-2 py-1.5 text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => handleRefreshDomains()}
              disabled={isFetchingDomains || !config.isConfigured}
              title="Sincronizar dominios desde Resend"
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border border-slate-700 text-xs transition-colors cursor-pointer disabled:opacity-40"
            >
              <RefreshCw className={`w-4 h-4 ${isFetchingDomains ? 'animate-spin text-indigo-400' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Composer (Left) & Live Code / Preview (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Dispatch Controls & Domain Selection */}
        <div className="lg:col-span-5 space-y-5">
          
          {/* Card: Sender & Verified Domain Selector */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-lg">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-indigo-400" />
                <span>Servidor de Envío y Dominio</span>
              </span>
              <a
                href="https://resend.com/domains"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                <span>Panel Resend</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* Verified Domain Selector */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="text-slate-300 font-medium">Dominio de Resend:</label>
                <span className="text-[10px] text-slate-500">
                  {config.verifiedDomains.length} disponible(s)
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2">
                {config.verifiedDomains.map((dom) => {
                  const isVerified = dom.status === 'verified';
                  const isSelected = selectedDomain === dom.name;
                  return (
                    <button
                      key={dom.id || dom.name}
                      type="button"
                      onClick={() => setSelectedDomain(dom.name)}
                      className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-950/60 border-indigo-500 text-slate-100 ring-1 ring-indigo-500/50'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800/40 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-2 h-2 rounded-full ${
                            isVerified ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                          }`}
                        />
                        <div>
                          <span className="font-mono text-xs font-bold block">{dom.name}</span>
                          <span className="text-[10px] text-slate-400">
                            {dom.name === 'resend.dev'
                              ? 'Sandbox de prueba de Resend (envíos a tu propio email)'
                              : `Servidor verificado en ${dom.region || 'us-east-1'}`}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase ${
                          isVerified
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                            : 'bg-amber-950 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        {isVerified ? '✓ Verificado' : dom.status}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sender Name and Prefix Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">Nombre del Remitente:</label>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="PNova AI🚀"
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300">Usuario / Prefijo:</label>
                <div className="flex items-center">
                  <input
                    type="text"
                    value={senderPrefix}
                    disabled={selectedDomain === 'resend.dev'}
                    onChange={(e) => setSenderPrefix(e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, ''))}
                    placeholder="auth"
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-mono focus:outline-none focus:ring-1 focus:ring-indigo-400 disabled:opacity-50"
                  />
                  <span className="text-slate-500 text-xs px-2">@</span>
                </div>
              </div>
            </div>

            {/* Sender Preview Output */}
            <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] font-mono text-slate-300 flex items-center justify-between">
              <span className="text-slate-500">Cabecera From:</span>
              <span className="text-indigo-300 font-semibold truncate max-w-[240px]">
                {computedFrom}
              </span>
            </div>
          </div>

          {/* Card: Recipients & Subject */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-lg">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <Inbox className="w-3.5 h-3.5 text-indigo-400" />
                <span>Destinatarios del Correo</span>
              </span>
              <span className="text-[11px] text-slate-400">
                {recipients.length} seleccionado(s)
              </span>
            </div>

            {/* Add recipient form */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="email"
                  value={recipientInput}
                  onChange={(e) => setRecipientInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddRecipient();
                    }
                  }}
                  placeholder="ejemplo@correo.com..."
                  className="flex-1 px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                />
                <button
                  type="button"
                  onClick={handleAddRecipient}
                  className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Añadir</span>
                </button>
              </div>

              {/* Chips list of recipients */}
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pt-1">
                {recipients.map((email) => (
                  <span
                    key={email}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-xs text-indigo-300 font-mono"
                  >
                    <span>{email}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveRecipient(email)}
                      className="text-slate-500 hover:text-rose-400 cursor-pointer ml-1"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                {recipients.length === 0 && (
                  <span className="text-xs text-amber-400/80 italic">
                    Sin destinatarios agregados. Escribe un correo y pulsa Añadir.
                  </span>
                )}
              </div>
            </div>

            {/* Subject Line */}
            <div className="space-y-1.5 pt-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                Asunto del Correo:
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Tu código de seguridad..."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-400"
              />
            </div>

            {/* Advanced toggle (CC, Reply-To) */}
            <div>
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="text-[11px] text-slate-400 hover:text-slate-200 flex items-center gap-1 cursor-pointer"
              >
                <Settings2 className="w-3 h-3" />
                <span>{showAdvanced ? 'Ocultar opciones avanzadas' : 'Opciones avanzadas (CC, Reply-To)'}</span>
              </button>

              {showAdvanced && (
                <div className="space-y-2.5 mt-2.5 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Reply-To (Responder a):</label>
                    <input
                      type="email"
                      value={replyTo}
                      onChange={(e) => setReplyTo(e.target.value)}
                      placeholder="soporte@tudominio.com"
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Con Copia (CC - separados por coma):</label>
                    <input
                      type="text"
                      value={ccInput}
                      onChange={(e) => setCcInput(e.target.value)}
                      placeholder="auditoria@tudominio.com"
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Send Dispatch Action Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleSendEmail}
                disabled={isSending || recipients.length === 0}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white font-bold text-sm shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
              >
                {isSending ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Despachando vía Resend API...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Enviar Correo Oficial ({recipients.length})</span>
                  </>
                )}
              </button>
            </div>

            {/* Last Sent Result Feedback */}
            {lastSentResult && (
              <div
                className={`p-3 rounded-xl text-xs flex items-start gap-2.5 ${
                  lastSentResult.success
                    ? 'bg-emerald-950/70 border border-emerald-500/40 text-emerald-300'
                    : 'bg-rose-950/70 border border-rose-500/40 text-rose-300'
                }`}
              >
                {lastSentResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <div className="font-bold">
                    {lastSentResult.success ? '¡Despacho completado!' : 'Fallo de entrega'}
                  </div>
                  {lastSentResult.id && (
                    <div className="font-mono text-[11px] text-emerald-400">
                      ID Resend: {lastSentResult.id}
                    </div>
                  )}
                  {lastSentResult.error && (
                    <div className="text-[11px] mt-0.5 opacity-90">{lastSentResult.error}</div>
                  )}
                  <span className="text-[10px] text-slate-500 block mt-1">
                    {lastSentResult.timestamp}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Code Editor & Live Preview */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Templates Selector */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Plantillas de Código HTML Listas</span>
              </span>
              <span className="text-[11px] text-slate-400">
                Selecciona una plantilla para cargarla
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {EMAIL_TEMPLATES.map((tmpl) => (
                <button
                  key={tmpl.id}
                  type="button"
                  onClick={() => handleApplyTemplate(tmpl.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    activeTemplateId === tmpl.id
                      ? 'bg-indigo-950/80 border-indigo-400 text-white shadow-md'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-850 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold truncate">{tmpl.name}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{tmpl.category}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Code vs Live Preview Switcher & Editor Area */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl flex flex-col h-[580px]">
            {/* Header Tabs */}
            <div className="bg-slate-950 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setBodyMode('code')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    bodyMode === 'code'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Código HTML</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBodyMode('preview')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    bodyMode === 'preview'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Vista Previa en Vivo</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(htmlCode);
                    onShowToast('📋 Código HTML copiado al portapapeles');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Copy className="w-3 h-3" />
                  <span>Copiar HTML</span>
                </button>
              </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 relative overflow-hidden bg-slate-950">
              {bodyMode === 'code' ? (
                <div className="w-full h-full flex flex-col">
                  <div className="bg-slate-900/60 px-3 py-1 border-b border-slate-800/80 text-[11px] font-mono text-slate-400 flex items-center justify-between">
                    <span>index.html (Plantilla de correo transaccional responsive)</span>
                    <span>{htmlCode.length} caracteres</span>
                  </div>
                  <textarea
                    value={htmlCode}
                    onChange={(e) => setHtmlCode(e.target.value)}
                    spellCheck={false}
                    className="flex-1 w-full p-4 bg-slate-950 font-mono text-xs text-indigo-200 leading-relaxed resize-none focus:outline-none focus:ring-0 selection:bg-indigo-600 selection:text-white"
                  />
                </div>
              ) : (
                /* Live Preview Sandbox Iframe */
                <div className="w-full h-full bg-slate-950 flex flex-col">
                  <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      Asunto: <strong className="text-slate-200">{subject}</strong>
                    </span>
                    <span className="text-[11px] text-emerald-400 font-mono">
                      Render HTML 100% fiel
                    </span>
                  </div>
                  <iframe
                    title="Live Email Preview"
                    srcDoc={htmlCode}
                    className="w-full flex-1 border-0 bg-white"
                    sandbox="allow-same-origin"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Delivery Activity History & Logs */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-lg space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-bold text-slate-100">
              Registro de Envíos Realizados por Resend ({emailLogs.length})
            </h3>
          </div>
          {emailLogs.length > 0 && (
            <button
              type="button"
              onClick={async () => {
                await fetch('/api/resend/logs', { method: 'DELETE' });
                setEmailLogs([]);
                onShowToast('Historial de correos vaciado');
              }}
              className="text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Limpiar historial</span>
            </button>
          )}
        </div>

        {emailLogs.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            Aún no se han enviado correos en esta sesión. Cuando realices un envío, aparecerá aquí el estado de entrega y el ID emitido por Resend.
          </div>
        ) : (
          <div className="divide-y divide-slate-800 max-h-60 overflow-y-auto">
            {emailLogs.map((log) => (
              <div key={log.id} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-3">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      log.status === 'sent'
                        ? 'bg-emerald-400'
                        : log.status === 'delivered'
                        ? 'bg-blue-400'
                        : 'bg-rose-400'
                    }`}
                  />
                  <div>
                    <div className="font-semibold text-slate-200">{log.subject}</div>
                    <div className="text-[11px] text-slate-400">
                      Hacia: <span className="font-mono text-indigo-300">{log.to.join(', ')}</span> · Desde: <span className="text-slate-300">{log.from}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-mono text-[10px] text-slate-400 block">{log.id}</span>
                  <span className="text-[10px] text-slate-500">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
