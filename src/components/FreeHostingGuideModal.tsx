import React, { useState, useEffect } from 'react';
import { 
  X, 
  Server, 
  Zap, 
  ShieldCheck, 
  Copy, 
  Check, 
  ExternalLink, 
  Smartphone, 
  Terminal, 
  Clock, 
  RefreshCw, 
  Key, 
  Download, 
  CheckCircle2,
  AlertCircle,
  Cpu,
  Layers,
  Database,
  GitBranch,
  FolderArchive,
  FileCode,
  FileText
} from 'lucide-react';
import { WhatsAppSession } from '../types';

interface FreeHostingGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: WhatsAppSession;
  initialTab?: 'render-uptimerobot' | 'github-files' | 'huggingface' | 'oracle' | 'termux' | 'session-export';
}

export const FreeHostingGuideModal: React.FC<FreeHostingGuideModalProps> = ({
  isOpen,
  onClose,
  session,
  initialTab = 'render-uptimerobot',
}) => {
  const [activeTab, setActiveTab] = useState<'render-uptimerobot' | 'github-files' | 'huggingface' | 'oracle' | 'termux' | 'session-export'>(initialTab);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [exportedAuth, setExportedAuth] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [importText, setImportText] = useState<string>('');
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (isOpen && activeTab === 'session-export') {
      loadExportedSession();
    }
  }, [isOpen, activeTab]);

  if (!isOpen) return null;

  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://tu-app.onrender.com';
  const keepAlivePingUrl = `${currentOrigin}/api/whatsapp/ping`;

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2200);
  };

  const loadExportedSession = async () => {
    setIsExporting(true);
    setExportError(null);
    try {
      const res = await fetch('/api/whatsapp/export-auth');
      const data = await res.json();
      if (data.success && data.base64) {
        setExportedAuth(data.base64);
      } else {
        setExportError(data.error || 'Aún no has vinculado WhatsApp con el código QR.');
      }
    } catch (e: any) {
      setExportError(e.message || 'Error al exportar sesión.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportSession = async () => {
    if (!importText.trim()) return;
    setIsImporting(true);
    setImportStatus(null);
    try {
      const res = await fetch('/api/whatsapp/import-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ base64: importText.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setImportStatus(`¡Éxito! Se restauraron ${data.fileCount} archivos de autenticación. Reconectando WhatsApp...`);
        setImportText('');
      } else {
        setImportStatus(`Error: ${data.error}`);
      }
    } catch (e: any) {
      setImportStatus(`Error de red: ${e.message}`);
    } finally {
      setIsImporting(false);
    }
  };

  const oracleCommands = `# 1. Conéctate a tu máquina virtual gratuita Ubuntu (Oracle Cloud Always Free):
ssh ubuntu@tu-ip-publica

# 2. Instala Node.js 20 LTS y Git:
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs git

# 3. Clona tu repositorio de GitHub:
git clone https://github.com/tu-usuario/pnova-ai-whatsapp.git
cd pnova-ai-whatsapp

# 4. Instala las dependencias y compila:
npm install
npm run build

# 5. Instala PM2 para que el bot corra 24/7/365 en segundo plano:
sudo npm install -g pm2
pm2 start "npm run start" --name "pnova-ai-bot"

# 6. Activa el inicio automático si el servidor se reinicia:
pm2 startup
pm2 save

# 7. ¡Listo! Revisa los logs en vivo:
pm2 logs pnova-ai-bot`;

  const termuxCommands = `# En cualquier móvil Android viejo conectado al Wi-Fi de tu casa:
# 1. Abre Termux y actualiza paquetes:
pkg update && pkg upgrade -y

# 2. Instala Node.js, Git y OpenSSL:
pkg install nodejs git openssl -y

# 3. Clona tu bot PNova AI🚀:
git clone https://github.com/tu-usuario/pnova-ai-whatsapp.git
cd pnova-ai-whatsapp
npm install
npm run build

# 4. Instala PM2 para que corra 24/7 con la pantalla apagada:
npm install -g pm2
termux-wake-lock
pm2 start "npm run start" --name "pnova-ai"
pm2 save

# ¡Tu móvil viejo ahora es un servidor 24/7 con consumo eléctrico de 0.02€ al mes!`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-emerald-500/20 to-teal-500/20 text-emerald-400 border border-emerald-500/30">
              <Zap className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-100 flex items-center gap-2">
                  <span>Cómo tener el Bot Activo 24/7 Totalmente GRATIS (0€)</span>
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  100% Sin Coste
                </span>
              </div>
              <p className="text-xs text-slate-400">
                4 soluciones comprobadas para mantener Baileys conectado día y noche sin pagar mensualidades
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

        {/* Tab Selector */}
        <div className="px-4 sm:px-5 pt-3 pb-2 flex flex-wrap items-center gap-1.5 border-b border-slate-800 bg-slate-950/20">
          <button
            type="button"
            onClick={() => setActiveTab('render-uptimerobot')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'render-uptimerobot'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'bg-slate-800/70 text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Server className="w-3.5 h-3.5" />
            <span>1. Render Free + UptimeRobot (El más fácil)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('github-files')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'github-files'
                ? 'bg-amber-400 text-slate-950 shadow-md font-bold'
                : 'bg-amber-950/40 text-amber-300 border border-amber-500/40 hover:bg-amber-900/40'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>📦 Archivos para Subir a GitHub</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('huggingface')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'huggingface'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'bg-slate-800/70 text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>2. Hugging Face Spaces (Docker 0€)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('oracle')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'oracle'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'bg-slate-800/70 text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>3. Oracle Cloud Always Free (VPS Gratis de por vida)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('termux')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'termux'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'bg-slate-800/70 text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>4. Termux (Móvil Viejo en Casa)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('session-export')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'session-export'
                ? 'bg-teal-500 text-slate-950 shadow-md'
                : 'bg-teal-950/40 text-teal-300 border border-teal-500/30 hover:bg-teal-900/40'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>🔑 Copia / Restaurar Sesión WhatsApp</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1 text-xs">
          
          {/* TAB 1: RENDER FREE + UPTIMEROBOT */}
          {activeTab === 'render-uptimerobot' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>El truco legal para que Render Free NUNCA se duerma (750 horas gratis/mes)</span>
                </div>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  El plan gratuito de Render te da <strong>750 horas de cómputo al mes</strong> (justo las 744 horas de un mes completo de 31 días). El único inconveniente es que si nadie hace peticiones en 15 minutos, el servidor entra en reposo (Sleep).
                </p>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  <strong>La solución de 0€:</strong> Usar un monitor gratuito como <a href="https://uptimerobot.com" target="_blank" rel="noreferrer" className="text-emerald-400 underline font-semibold">UptimeRobot.com</a> o <a href="https://cron-job.org" target="_blank" rel="noreferrer" className="text-emerald-400 underline font-semibold">cron-job.org</a> que envíe un ping HTTP a tu bot cada 5 a 10 minutos. De esa manera, <strong>Render NUNCA entra en reposo y el bot de WhatsApp se mantiene despierto las 24 horas del día sin pagar ni 1 euro</strong>.
                </p>
              </div>

              {/* Keep Alive Endpoint Card */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200 flex items-center gap-1.5">
                    <Server className="w-4 h-4 text-emerald-400" />
                    <span>Tu URL de Keep-Alive para UptimeRobot:</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(keepAlivePingUrl, 'pingUrl')}
                    className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer font-semibold"
                  >
                    {copiedKey === 'pingUrl' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'pingUrl' ? 'Copiado' : 'Copiar URL'}</span>
                  </button>
                </div>
                <div className="p-2.5 bg-slate-900 rounded-xl font-mono text-emerald-300 text-xs break-all select-all border border-slate-800">
                  {keepAlivePingUrl}
                </div>
                <p className="text-[11px] text-slate-400">
                  Responde con un código HTTP 200 ultrarrápido (&lt;5ms) con el estado de WhatsApp y el tiempo activo en segundos, consumiendo cero memoria.
                </p>
              </div>

              {/* Step by step to set up UptimeRobot */}
              <div className="space-y-2.5">
                <h4 className="font-bold text-slate-200 text-xs">Pasos de configuración (2 minutos):</h4>
                
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold shrink-0 text-xs">1</span>
                  <div className="space-y-1">
                    <p className="text-slate-200 font-semibold">Crea una cuenta gratuita en UptimeRobot.com o Cron-Job.org</p>
                    <p className="text-slate-400 text-[11px]">Ambos son 100% gratuitos y permiten monitorear hasta 50 URLs sin pedir tarjeta.</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold shrink-0 text-xs">2</span>
                  <div className="space-y-1">
                    <p className="text-slate-200 font-semibold">Crea un "New Monitor" de tipo HTTP(s)</p>
                    <p className="text-slate-400 text-[11px]">Pega la URL de arriba (<code className="text-emerald-400">/api/whatsapp/ping</code>) y establece el intervalo de monitoreo en <strong className="text-slate-200">5 minutos</strong>.</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold shrink-0 text-xs">3</span>
                  <div className="space-y-1">
                    <p className="text-slate-200 font-semibold">Evitar perder la sesión en Render Free (Sin disco de pago)</p>
                    <p className="text-slate-400 text-[11px]">
                      Render cobra 7$/mes por disco persistente en su plan free. Para no pagar nada: una vez escanees tu QR, ve a la pestaña <strong className="text-teal-300">"🔑 Copia / Restaurar Sesión WhatsApp"</strong>, copia el código de tu sesión y agrégalo en las variables de entorno de Render como <code className="text-emerald-400 font-mono">WHATSAPP_CREDS_BASE64</code>. ¡Así nunca se pierde la sesión aunque el contenedor se reinicie!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: ARCHIVOS PARA SUBIR A GITHUB */}
          {activeTab === 'github-files' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/30 space-y-2">
                <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
                  <GitBranch className="w-4 h-4 text-amber-400" />
                  <span>Archivos del Proyecto Agrupados para tu Repositorio de GitHub</span>
                </div>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  Para subir este bot a tu cuenta de GitHub y desplegarlo en <strong>Render (24/7 gratis)</strong>, estos son los archivos exactos organizados por carpetas. El archivo <code className="text-amber-300 font-mono">.gitignore</code> ya está configurado para que <strong>NO</strong> se suban <code className="text-slate-400">node_modules</code> ni archivos temporales.
                </p>
              </div>

              {/* Terminal Git Commands */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200 flex items-center gap-2 text-xs">
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    <span>Comandos de Git para subir todo en 30 segundos:</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(`git init\ngit add .\ngit commit -m "feat: PNova AI WhatsApp 24/7 Gateway"\ngit branch -M main\ngit remote add origin https://github.com/TU_USUARIO/TU_REPO.git\ngit push -u origin main`, 'git-commands')}
                    className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    {copiedKey === 'git-commands' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'git-commands' ? 'Copiado' : 'Copiar Comandos Git'}</span>
                  </button>
                </div>
                <pre className="p-3 bg-slate-900 rounded-xl font-mono text-emerald-300 text-[11px] leading-relaxed overflow-x-auto select-all border border-slate-800">
{`# 1. Inicializar git en la carpeta
git init

# 2. Agregar todos los archivos (el .gitignore excluye node_modules)
git add .

# 3. Guardar cambios
git commit -m "feat: PNova AI WhatsApp 24/7 Gateway"

# 4. Cambiar a rama principal
git branch -M main

# 5. Conectar tu repositorio de GitHub (cambia TU_USUARIO y TU_REPO)
git remote add origin https://github.com/TU_USUARIO/TU_REPO.git

# 6. Subir a GitHub
git push -u origin main`}
                </pre>
              </div>

              {/* Grouped Files Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Grupo 1: Raíz */}
                <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800/90 space-y-2">
                  <div className="flex items-center gap-2 text-slate-100 font-bold text-xs border-b border-slate-800/70 pb-2">
                    <FolderArchive className="w-4 h-4 text-amber-400" />
                    <span>1. Raíz del Proyecto (Configuración & Render)</span>
                  </div>
                  <ul className="space-y-1.5 text-[11px] text-slate-300">
                    <li className="flex items-start gap-1.5">
                      <FileCode className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span><code className="text-emerald-300 font-mono">package.json</code>: Dependencias (Baileys, Express, Vite, etc.)</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <FileCode className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                      <span><code className="text-indigo-300 font-mono">render.yaml</code>: Configuración automática de Render Free</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <FileCode className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
                      <span><code className="text-teal-300 font-mono">.npmrc</code>: Resuelve dependencias automáticamente en Render</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <FileCode className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                      <span><code className="text-blue-300 font-mono">Dockerfile</code>: Contenedor para Render / Hugging Face</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <FileCode className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span><code className="text-slate-300 font-mono">.gitignore</code>: Excluye node_modules y credenciales temporales</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <FileCode className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span><code className="text-slate-300 font-mono">tsconfig.json</code> & <code className="text-slate-300 font-mono">vite.config.ts</code></span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span><code className="text-amber-300 font-mono">README.md</code>: Documentación completa con instrucciones</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <FileCode className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span><code className="text-slate-300 font-mono">index.html</code>: Interfaz visual en navegador</span>
                    </li>
                  </ul>
                </div>

                {/* Grupo 2: Backend */}
                <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800/90 space-y-2">
                  <div className="flex items-center gap-2 text-slate-100 font-bold text-xs border-b border-slate-800/70 pb-2">
                    <Server className="w-4 h-4 text-emerald-400" />
                    <span>2. Servidor Backend & WhatsApp 24/7</span>
                  </div>
                  <ul className="space-y-1.5 text-[11px] text-slate-300">
                    <li className="flex items-start gap-1.5">
                      <FileCode className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <code className="text-emerald-300 font-mono font-bold">server.ts</code>
                        <p className="text-[10px] text-slate-400">Servidor Express con Webhook de Supabase (<code className="text-slate-300">/api/webhook/supabase-otp</code>) y Ping (<code className="text-slate-300">/api/whatsapp/ping</code>).</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <FileCode className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
                      <div>
                        <code className="text-teal-300 font-mono font-bold">src/server/baileysManager.ts</code>
                        <p className="text-[10px] text-slate-400">Motor de conexión con WhatsApp (QR oficial, código de vinculación de 8 dígitos y auto-reconexión).</p>
                      </div>
                    </li>
                  </ul>

                  <div className="pt-2 border-t border-slate-800/70">
                    <div className="flex items-center gap-1.5 text-slate-200 font-bold text-[11px]">
                      <Layers className="w-3.5 h-3.5 text-indigo-400" />
                      <span>3. Frontend React (Carpeta src/):</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">
                      <code className="text-slate-300 font-mono">src/App.tsx</code>, <code className="text-slate-300 font-mono">src/main.tsx</code>, <code className="text-slate-300 font-mono">src/index.css</code> y todos los componentes en <code className="text-slate-300 font-mono">src/components/</code>.
                    </p>
                  </div>
                </div>
              </div>

              {/* What NOT to upload */}
              <div className="p-3 rounded-xl bg-red-950/20 border border-red-500/20 text-red-300 text-[11px] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-red-200 font-semibold">¿Qué archivos NO debes subir a GitHub?</strong>
                  <p className="text-red-300/90 text-[10px] mt-0.5">
                    No subas la carpeta <code className="font-mono bg-red-950/60 px-1 rounded">node_modules/</code> (Render la descarga solo con <code className="font-mono">npm install</code>) ni la carpeta <code className="font-mono bg-red-950/60 px-1 rounded">data/</code>. Tu archivo <code className="font-mono text-white">.gitignore</code> ya las bloquea automáticamente.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: HUGGING FACE SPACES */}
          {activeTab === 'huggingface' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/30 space-y-2">
                <div className="flex items-center gap-2 text-indigo-300 font-bold text-sm">
                  <Layers className="w-4 h-4 text-indigo-400" />
                  <span>Hugging Face Spaces (Docker): 16 GB RAM, 2 vCPU, 100% Gratis y NO se apaga</span>
                </div>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  Hugging Face permite alojar contenedores <strong>Docker</strong> completos de forma gratuita en su nube. A diferencia de Render, <strong>los Spaces públicos NO entran en modo reposo</strong> y tienen una potencia gigantesca (16GB de RAM y 50GB de espacio).
                </p>
              </div>

              <div className="space-y-2.5">
                <h4 className="font-bold text-slate-200 text-xs">Cómo desplegarlo en Hugging Face en 3 pasos:</h4>

                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200">1. Crea un Space en Hugging Face</span>
                    <a href="https://huggingface.co/new-space" target="_blank" rel="noreferrer" className="text-emerald-400 hover:underline flex items-center gap-1 font-semibold text-[11px]">
                      Abrir Hugging Face <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Elige como SDK: <strong className="text-slate-200">Docker &gt; Blank</strong> (Gratis).
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200">2. Tu Dockerfile ya está listo en el proyecto</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(`FROM node:20-slim\nWORKDIR /app\nRUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*\nCOPY package*.json ./\nRUN npm install\nCOPY . .\nRUN npm run build\nRUN mkdir -p /app/data\nENV NODE_ENV=production\nENV PORT=7860\nEXPOSE 7860\nCMD ["npm", "run", "start"]`, 'hf-docker')}
                      className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      {copiedKey === 'hf-docker' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedKey === 'hf-docker' ? 'Copiado' : 'Copiar Dockerfile'}</span>
                    </button>
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Hugging Face utiliza el puerto <code className="text-indigo-300 font-mono">7860</code> o <code className="text-indigo-300 font-mono">3000</code>. El archivo <code className="text-slate-200">Dockerfile</code> ya está generado en la raíz de tu proyecto.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                  <span className="font-bold text-slate-200">3. Conecta tu repositorio</span>
                  <p className="text-slate-400 text-[11px]">
                    Sube este código a GitHub y sincronízalo con tu Space de Hugging Face. El bot compilará y permanecerá conectado 24/7 de por vida sin coste.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ORACLE CLOUD ALWAYS FREE */}
          {activeTab === 'oracle' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/30 space-y-2">
                <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
                  <Cpu className="w-4 h-4 text-amber-400" />
                  <span>Oracle Cloud "Always Free": El servidor Linux VPS gratuito de por vida</span>
                </div>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  Oracle Cloud ofrece el nivel gratuito más generoso de la industria de la computación en la nube: hasta <strong>2 instancias AMD x86</strong> o hasta <strong>4 núcleos ARM con 24 GB de RAM</strong> con IP pública fija y disco persistente <strong>GRATIS PARA SIEMPRE (0€)</strong>.
                </p>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  Al tener un sistema operativo Ubuntu real, la carpeta <code className="text-amber-300 font-mono">data/baileys_auth</code> nunca se borra, y el bot corre con <strong className="text-slate-100">PM2</strong> como un servicio del sistema 24/7/365.
                </p>
              </div>

              {/* Commands */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-amber-400" />
                    <span>Comandos de terminal para tu VPS Ubuntu:</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(oracleCommands, 'oracle')}
                    className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    {copiedKey === 'oracle' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'oracle' ? 'Copiado' : 'Copiar Comandos'}</span>
                  </button>
                </div>
                <pre className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-300 leading-relaxed overflow-x-auto select-all">
                  {oracleCommands}
                </pre>
              </div>
            </div>
          )}

          {/* TAB 4: TERMUX EN UN SMARTPHONE VIEJO */}
          {activeTab === 'termux' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-teal-950/20 border border-teal-500/30 space-y-2">
                <div className="flex items-center gap-2 text-teal-300 font-bold text-sm">
                  <Smartphone className="w-4 h-4 text-teal-400" />
                  <span>Un móvil Android viejo en casa: Cero servidores, Cero nubes, Coste 0.00€</span>
                </div>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  Si tienes cualquier teléfono móvil Android antiguo que ya no uses (incluso con la pantalla rota), puedes conectarlo al cargador y al Wi-Fi de tu casa.
                </p>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  Instalas la app libre <strong>Termux</strong> (descárgala desde F-Droid) y ejecutas Node.js. Al estar en hardware físico local, <strong>la sesión nunca se desconecta, no hay límites de CPU, ni cuotas de pago de ninguna empresa de nube</strong>.
                </p>
              </div>

              {/* Termux Commands */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-teal-400" />
                    <span>Comandos para Termux (Copiar y pegar en la app):</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(termuxCommands, 'termux')}
                    className="text-xs text-teal-400 hover:text-teal-300 flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    {copiedKey === 'termux' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'termux' ? 'Copiado' : 'Copiar Comandos'}</span>
                  </button>
                </div>
                <pre className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-300 leading-relaxed overflow-x-auto select-all">
                  {termuxCommands}
                </pre>
              </div>
            </div>
          )}

          {/* TAB 5: COPIA / RESTAURAR SESIÓN */}
          {activeTab === 'session-export' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-teal-950/20 border border-teal-500/30 space-y-2">
                <div className="flex items-center gap-2 text-teal-300 font-bold text-sm">
                  <Key className="w-4 h-4 text-teal-400" />
                  <span>Respaldo y Auto-Restauración de Sesión (Anti-Reescaneo de QR)</span>
                </div>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  En hostings gratuitos con discos efímeros (como Render Free o Railway), cada vez que el servidor se reinicia o se despliega una nueva versión, los archivos temporales se borran.
                </p>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  <strong>PNova AI🚀 incluye la solución definitiva:</strong> Puedes exportar tus credenciales de WhatsApp en una cadena Base64 segura y agregarla como variable de entorno <code className="text-teal-300 font-mono font-bold">WHATSAPP_CREDS_BASE64</code> en tu panel de control. Al arrancar, el bot detectará la variable y <strong>restaurará tu sesión al instante sin pedir volver a escanear el QR</strong>.
                </p>
              </div>

              {/* Export Session Block */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200 flex items-center gap-2">
                    <Download className="w-4 h-4 text-teal-400" />
                    <span>Tu Cadena de Sesión de WhatsApp (Base64):</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={loadExportedSession}
                      disabled={isExporting}
                      className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition-colors cursor-pointer"
                      title="Refrescar"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isExporting ? 'animate-spin' : ''}`} />
                    </button>
                    {exportedAuth && (
                      <button
                        type="button"
                        onClick={() => copyToClipboard(exportedAuth, 'exported')}
                        className="text-xs text-teal-400 hover:text-teal-300 flex items-center gap-1 font-semibold cursor-pointer"
                      >
                        {copiedKey === 'exported' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === 'exported' ? 'Copiado' : 'Copiar Credenciales'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {isExporting ? (
                  <div className="py-6 text-center text-slate-400 flex items-center justify-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-teal-400" />
                    <span>Empaquetando credenciales desde disco...</span>
                  </div>
                ) : exportError ? (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{exportError} (Escanea el código QR en la app primero para generar credenciales).</span>
                  </div>
                ) : exportedAuth ? (
                  <div className="space-y-2">
                    <textarea
                      readOnly
                      rows={3}
                      value={exportedAuth}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 font-mono text-[10px] text-teal-300 select-all outline-none resize-none"
                    />
                    <p className="text-[11px] text-slate-400">
                      💡 En Render.com &gt; Environment &gt; Añade: Key: <code className="text-slate-200">WHATSAPP_CREDS_BASE64</code> y Value: <code className="text-slate-200">el texto de arriba</code>.
                    </p>
                  </div>
                ) : null}
              </div>

              {/* Import Session Block */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <span className="font-bold text-slate-200 flex items-center gap-2">
                  <Key className="w-4 h-4 text-emerald-400" />
                  <span>Restaurar Sesión Manualmente aquí:</span>
                </span>
                <p className="text-slate-400 text-[11px]">
                  Si ya tienes una cadena exportada de otro bot o de una sesión previa, pégala aquí para conectar WhatsApp de inmediato sin QR:
                </p>
                <div className="space-y-2">
                  <textarea
                    rows={2}
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                    placeholder="Pega aquí la cadena Base64 de la sesión..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 font-mono text-[10px] text-slate-200 outline-none focus:border-teal-500 resize-none"
                  />
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={handleImportSession}
                      disabled={isImporting || !importText.trim()}
                      className="px-3.5 py-1.5 rounded-xl bg-teal-500 hover:bg-teal-600 disabled:opacity-40 text-slate-950 font-bold text-xs transition-all cursor-pointer shadow-sm"
                    >
                      {isImporting ? 'Restaurando...' : 'Restaurar y Conectar WhatsApp'}
                    </button>
                    {importStatus && (
                      <span className="text-[11px] text-teal-300 font-medium">
                        {importStatus}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-400 text-[11px]">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>El bot aplica Anti-Ban (retraso 3-8s y presencia humana) en cualquiera de estos hostings.</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold transition-colors cursor-pointer text-center"
          >
            Entendido, Cerrar
          </button>
        </div>

      </div>
    </div>
  );
};
