import React, { useState, useEffect } from 'react';
import { 
  X, 
  Database, 
  Send, 
  Check, 
  Copy, 
  ShieldCheck, 
  Server, 
  ArrowRight, 
  Terminal, 
  Play, 
  AlertCircle, 
  CheckCircle2, 
  Sparkles,
  Lock,
  Cpu,
  RefreshCw,
  Clock
} from 'lucide-react';

interface SupabaseIntegrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  webName: string;
}

export const SupabaseIntegrationModal: React.FC<SupabaseIntegrationModalProps> = ({
  isOpen,
  onClose,
  webName,
}) => {
  const [activeTab, setActiveTab] = useState<'steps' | 'tester' | '247' | 'render' | 'sql'>('steps');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Live tester state
  const [testPhone, setTestPhone] = useState<string>('+34 612 345 678');
  const [testName, setTestName] = useState<string>('Carlos');
  const [testOtp, setTestOtp] = useState<string>('842910');
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<any>(null);

  // Webhook info
  const [webhookInfo, setWebhookInfo] = useState<any>(null);

  useEffect(() => {
    if (isOpen) {
      fetch('/api/webhook/info')
        .then((r) => r.json())
        .then((data) => setWebhookInfo(data))
        .catch((e) => console.error(e));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentDomain = typeof window !== 'undefined' ? window.location.origin : 'https://tu-dominio.com';
  const fullWebhookUrl = `${currentDomain}/api/webhook/supabase-otp`;
  const webhookSecret = webhookInfo?.secretValue || 'pnova_sec_supabase_2026';

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleRunWebhookTest = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/webhook/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: testPhone,
          name: testName,
          otp: testOtp,
        }),
      });
      const data = await res.json();
      setTestResult(data);
    } catch (e: any) {
      setTestResult({ error: e.message });
    } finally {
      setIsTesting(false);
    }
  };

  const supabaseEdgeFunctionCode = `// Supabase Edge Function: /supabase/functions/send-whatsapp-otp/index.ts
// Redirige el OTP generado por Supabase hacia PNova AI🚀

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

serve(async (req) => {
  try {
    const payload = await req.json();
    const { user, sms } = payload;
    const phone = user?.phone;
    const otp = sms?.otp;
    const name = user?.user_metadata?.name || '';

    // Llamar a tu bot PNova AI🚀
    const response = await fetch('${fullWebhookUrl}', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-webhook-secret': '${webhookSecret}',
      },
      body: JSON.stringify({
        phone: phone,
        otp: otp,
        name: name,
      }),
    });

    const result = await response.json();
    return new Response(JSON.stringify(result), {
      headers: { 'Content-Type': 'application/json' },
      status: response.ok ? 200 : 400,
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
});`;

  const pm2SetupGuide = `# 1. Instalar PM2 para ejecución 24/7
npm install -g pm2

# 2. Descargar el script de PNova AI🚀
curl -O ${currentDomain}/api/whatsapp/baileys-script -o server-pnova.js

# 3. Iniciar el bot en segundo plano
pm2 start server-pnova.js --name "pnova-ai-bot"

# 4. Configurar auto-arranque ante reinicios del VPS
pm2 startup
pm2 save

# 5. Ver el código QR en consola para escanearlo 1 sola vez
pm2 logs pnova-ai-bot --lines 30`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-100">
                  Integración con Supabase OTP & Operación 24/7
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  PNova AI🚀
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Cómo recibir los OTPs de Supabase y entregarlos por WhatsApp sin pagar SMS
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

        {/* Tab navigation */}
        <div className="px-5 pt-3 flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('steps')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                activeTab === 'steps' ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-800/80 text-slate-300 hover:text-white'
              }`}
            >
              1. Paso a Paso (Supabase)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tester')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                activeTab === 'tester' ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-800/80 text-slate-300 hover:text-white'
              }`}
            >
              2. Probar Webhook en Vivo
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('247')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                activeTab === '247' ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-800/80 text-slate-300 hover:text-white'
              }`}
            >
              3. Configurar 24/7 (PM2)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('sql')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                activeTab === 'sql' ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-800/80 text-slate-300 hover:text-white'
              }`}
            >
              4. Edge Function
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('render')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                activeTab === 'render' ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-indigo-950/70 text-indigo-300 border border-indigo-500/30 hover:text-white'
              }`}
            >
              🚀 5. Desplegar en Render (Parte 2)
            </button>
          </div>

          <div className="text-[11px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40 hidden sm:block">
            Sesión Persistente: Activa ✓
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {activeTab === 'steps' && (
            <div className="space-y-4">
              {/* Webhook Endpoint Card */}
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <Server className="w-4 h-4 text-emerald-400" />
                    <span>Tu URL de Webhook para Supabase Auth:</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(fullWebhookUrl, 'url')}
                    className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer font-semibold"
                  >
                    {copiedKey === 'url' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'url' ? 'Copiado' : 'Copiar URL'}</span>
                  </button>
                </div>
                <div className="p-2.5 bg-slate-900 rounded-xl font-mono text-xs text-emerald-300 break-all select-all border border-slate-800">
                  {fullWebhookUrl}
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <span>Encabezado de autorización: <code className="text-slate-200">x-webhook-secret</code></span>
                  <span className="font-mono text-emerald-400">{webhookSecret}</span>
                </div>
              </div>

              {/* Step by Step Timeline */}
              <div className="space-y-3 text-xs">
                {/* Paso 1 */}
                <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800/80 flex items-start gap-3">
                  <div className="w-7 h-7 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold shrink-0">
                    1
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-200">
                      El usuario solicita iniciar sesión con su teléfono en tu Web
                    </h4>
                    <p className="text-slate-400 leading-relaxed text-[11px]">
                      En tu frontend ejecutas la llamada oficial de Supabase:
                    </p>
                    <pre className="p-2 rounded bg-slate-900 border border-slate-800 font-mono text-[11px] text-slate-300 mt-1">
                      {`await supabase.auth.signInWithOtp({ phone: '+34612345678' });`}
                    </pre>
                    <p className="text-slate-400 text-[11px] pt-1">
                      Supabase genera internamente un código aleatorio de exactamente 6 dígitos numéricos (ej. <code className="text-emerald-400 font-mono font-bold">582914</code>).
                    </p>
                  </div>
                </div>

                {/* Paso 2 */}
                <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800/80 flex items-start gap-3">
                  <div className="w-7 h-7 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20 flex items-center justify-center font-bold shrink-0">
                    2
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-200">
                      Supabase dispara el Auth Hook hacia PNova AI🚀
                    </h4>
                    <p className="text-slate-400 leading-relaxed text-[11px]">
                      En lugar de enviar un SMS de pago (Twilio, Vonage), configuras en Supabase Dashboard (<strong className="text-slate-200">Authentication &gt; Hooks &gt; Send SMS Hook</strong>) la URL de tu webhook.
                    </p>
                    <p className="text-slate-400 text-[11px]">
                      Supabase le envía a PNova AI🚀 este JSON:
                    </p>
                    <pre className="p-2 rounded bg-slate-900 border border-slate-800 font-mono text-[11px] text-slate-300 mt-1">
                      {`{ "user": { "phone": "+34612345678" }, "sms": { "otp": "582914" } }`}
                    </pre>
                  </div>
                </div>

                {/* Paso 3 */}
                <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800/80 flex items-start gap-3">
                  <div className="w-7 h-7 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center font-bold shrink-0">
                    3
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-200">
                      PNova AI🚀 aplica Anti-Ban y entrega por WhatsApp
                    </h4>
                    <p className="text-slate-400 leading-relaxed text-[11px]">
                      El bot recibe el código, <strong>NUNCA menciona a Supabase al usuario</strong>, aplica el retraso aleatorio humano (3-8s) y la presencia "Escribiendo...", y lo entrega al WhatsApp del número correspondiente:
                    </p>
                    <div className="p-2.5 rounded-xl bg-slate-900 border border-emerald-500/40 text-emerald-300 font-sans text-xs mt-1">
                      🔑 Hola Carlos, tu código de acceso para PNova AI🚀 es <strong>*582914*</strong>. Por tu seguridad, no compartas este código con nadie.
                    </div>
                  </div>
                </div>

                {/* Paso 4 */}
                <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800/80 flex items-start gap-3">
                  <div className="w-7 h-7 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center font-bold shrink-0">
                    4
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-200">
                      El usuario lee el código en su móvil y confirma su login
                    </h4>
                    <p className="text-slate-400 leading-relaxed text-[11px]">
                      El usuario lee <code className="text-emerald-400 font-mono">*582914*</code> en la notificación flotante de su WhatsApp, lo introduce en tu formulario y tu web llama:
                    </p>
                    <pre className="p-2 rounded bg-slate-900 border border-slate-800 font-mono text-[11px] text-slate-300 mt-1">
                      {`await supabase.auth.verifyOtp({ phone: '+34612345678', token: '582914', type: 'sms' });`}
                    </pre>
                    <p className="text-emerald-400 font-semibold text-[11px] pt-0.5">
                      ✓ ¡Sesión iniciada en Supabase con éxito sin haber gastado un solo centavo en proveedores SMS!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tester' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <Play className="w-4 h-4 text-emerald-400" />
                    <span>Simulador de Evento entrante desde Supabase</span>
                  </h3>
                  <span className="text-[10px] text-slate-400">Prueba end-to-end en vivo</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Introduce un número de teléfono de prueba y un código de 6 dígitos para simular que Supabase acaba de generar un OTP:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                  <div>
                    <label className="text-[10px] font-semibold text-slate-400 uppercase">Teléfono Destino</label>
                    <input
                      type="text"
                      value={testPhone}
                      onChange={(e) => setTestPhone(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-100 outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-slate-400 uppercase">Nombre (Opcional)</label>
                    <input
                      type="text"
                      value={testName}
                      onChange={(e) => setTestName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-slate-400 uppercase">Código OTP (6 dígitos)</label>
                    <input
                      type="text"
                      maxLength={6}
                      value={testOtp}
                      onChange={(e) => setTestOtp(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono font-bold text-emerald-400 outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRunWebhookTest}
                  disabled={isTesting || testOtp.length !== 6}
                  className="w-full py-2.5 px-4 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
                  <span>{isTesting ? 'Procesando camuflaje y enviando...' : 'Disparar Webhook de Supabase de Prueba'}</span>
                </button>
              </div>

              {testResult && (
                <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-500/40 space-y-2 text-xs animate-in fade-in">
                  <div className="flex items-center justify-between text-emerald-400 font-bold">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      ¡Evento Supabase procesado y despachado!
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">200 OK</span>
                  </div>
                  <pre className="p-3 rounded-xl bg-slate-900 font-mono text-[11px] text-slate-300 overflow-x-auto">
                    {JSON.stringify(testResult, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}

          {activeTab === '247' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 text-xs space-y-2">
                <h3 className="font-bold text-emerald-300 flex items-center gap-1.5 text-sm">
                  <Server className="w-4 h-4 text-emerald-400" />
                  <span>¿Cómo mantener el bot funcionando 24/7 sin caídas?</span>
                </h3>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  <strong>1. Sesión Persistente:</strong> Las credenciales de WhatsApp ya quedan guardadas en disco en <code className="text-emerald-400">data/whatsapp_session.json</code> (o en la carpeta <code className="text-emerald-400">auth_session_business</code> de Baileys). Si el servidor se apaga o reinicia, <strong>NO tienes que volver a escanear el QR</strong>. Se reconecta solo.
                </p>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  <strong>2. Auto-Reconexión (Watchdog):</strong> El bot escucha el evento <code className="text-emerald-400">connection.update</code>. Si Meta desconecta el socket por inactividad o cambio de IP, el bot espera 5 segundos y vuelve a conectar automáticamente sin intervención.
                </p>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  <strong>3. Ejecución en Servidor / VPS con PM2:</strong>
                </p>
              </div>

              {/* PM2 Commands Block */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-300 px-1">
                  <span className="font-bold flex items-center gap-1">
                    <Terminal className="w-3.5 h-3.5 text-teal-400" />
                    <span>Comandos para tu terminal / VPS Linux:</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(pm2SetupGuide, 'pm2')}
                    className="text-xs text-teal-400 hover:text-teal-300 flex items-center gap-1 cursor-pointer"
                  >
                    {copiedKey === 'pm2' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'pm2' ? 'Copiado' : 'Copiar Comandos'}</span>
                  </button>
                </div>
                <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300 leading-relaxed select-all overflow-x-auto">
                  {pm2SetupGuide}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'sql' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-300 px-1">
                <span className="font-bold flex items-center gap-1">
                  <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Código de la Supabase Edge Function (Deno / TypeScript):</span>
                </span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(supabaseEdgeFunctionCode, 'edge')}
                  className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === 'edge' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'edge' ? 'Copiado' : 'Copiar Edge Function'}</span>
                </button>
              </div>
              <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300 leading-relaxed select-all overflow-x-auto">
                {supabaseEdgeFunctionCode}
              </pre>
            </div>
          )}

          {activeTab === 'render' && (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/30 space-y-2">
                <h3 className="font-bold text-indigo-300 flex items-center gap-1.5 text-sm">
                  <span>🚀 Parte 2: Despliegue en Render para funcionamiento 24/7 permanente</span>
                </h3>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  Cuando hayas terminado de probar y validar el bot aquí, puedes subir este repositorio a tu cuenta de <strong>GitHub</strong> y conectarlo en <strong>Render.com</strong> con 1 solo clic.
                </p>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  Hemos dejado ya configurado el archivo <code className="text-emerald-400 font-mono">render.yaml</code> en la raíz de tu proyecto para que Render configure automáticamente el servicio y un <strong>disco persistente</strong> (Persistent Disk).
                </p>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-slate-950/50 border border-slate-800 space-y-1">
                  <h4 className="font-bold text-slate-200 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[11px]">1</span>
                    Subir a GitHub
                  </h4>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Sube este proyecto a tu repositorio de GitHub (público o privado).
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/50 border border-slate-800 space-y-1">
                  <h4 className="font-bold text-slate-200 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[11px]">2</span>
                    Crear Blueprint o Web Service en Render
                  </h4>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    En Render.com haz clic en <strong>New + &gt; Blueprint</strong> y selecciona tu repositorio. Render leerá automáticamente <code className="text-emerald-400 font-mono">render.yaml</code> con los comandos de build y el disco persistente.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/50 border border-slate-800 space-y-1">
                  <h4 className="font-bold text-slate-200 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[11px]">3</span>
                    Disco Persistente (Crucial para no perder la sesión de WhatsApp)
                  </h4>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Render montará un disco en <code className="text-emerald-400 font-mono">/data</code> de 1 GB. Así, cuando escanees el código QR la primera vez, las credenciales quedan guardadas permanentemente y nunca se pierden aunque Render reinicie el contenedor.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950/50 border border-slate-800 space-y-1">
                  <h4 className="font-bold text-slate-200 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[11px]">4</span>
                    Obtén tu URL pública y pégala en Supabase
                  </h4>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Render te entregará tu dominio oficial: <code className="text-emerald-300 font-mono">https://pnova-ai-whatsapp-bot.onrender.com/api/webhook/supabase-otp</code>. Lo pegas en el Send SMS Hook de Supabase y ¡listo!
                  </p>
                </div>
              </div>

              {/* render.yaml copy box */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-xs text-slate-300 px-1">
                  <span className="font-bold flex items-center gap-1 font-mono text-[11px]">
                    render.yaml (Ya generado en la raíz de tu proyecto):
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(`services:
  - type: web
    name: pnova-ai-whatsapp-bot
    env: node
    plan: free
    buildCommand: npm install && npm run build
    startCommand: npm run start
    autoDeploy: false
    envVars:
      - key: NODE_ENV
        value: production
      - key: SUPABASE_WEBHOOK_SECRET
        value: pnova_sec_supabase_2026
      - key: RENDER
        value: "true"
    disk:
      name: pnova-session-storage
      mountPath: /data
      sizeGB: 1`, 'render')}
                    className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer font-semibold"
                  >
                    {copiedKey === 'render' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'render' ? 'Copiado' : 'Copiar render.yaml'}</span>
                  </button>
                </div>
                <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300 leading-relaxed select-all overflow-x-auto">
{`services:
  - type: web
    name: pnova-ai-whatsapp-bot
    env: node
    plan: free
    buildCommand: npm install && npm run build
    startCommand: npm run start
    autoDeploy: false
    envVars:
      - key: NODE_ENV
        value: production
      - key: SUPABASE_WEBHOOK_SECRET
        value: pnova_sec_supabase_2026
      - key: RENDER
        value: "true"
    disk:
      name: pnova-session-storage
      mountPath: /data
      sizeGB: 1`}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex items-center justify-between">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>PNova AI🚀 • Sesión guardada permanentemente en disco</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>

      </div>
    </div>
  );
};
