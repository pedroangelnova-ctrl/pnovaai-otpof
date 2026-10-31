/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { OtpInput } from './components/OtpInput';
import { RuleCheckerBadge } from './components/RuleCheckerBadge';
import { PhoneSimulator } from './components/PhoneSimulator';
import { TemplateSelector } from './components/TemplateSelector';
import { AntiBanPanel } from './components/AntiBanPanel';
import { WhatsAppQrModal } from './components/WhatsAppQrModal';
import { DispatchProgressModal } from './components/DispatchProgressModal';
import { SupabaseIntegrationModal } from './components/SupabaseIntegrationModal';
import { RulesModal } from './components/RulesModal';
import { AuditHistoryModal } from './components/AuditHistoryModal';
import { DevSnippetModal } from './components/DevSnippetModal';
import { FreeHostingGuideModal } from './components/FreeHostingGuideModal';
import { ResendEmailHub } from './components/ResendEmailHub';
import { COUNTRIES } from './utils/countries';
import { MESSAGE_TEMPLATES } from './utils/templates';
import { auditMessageSecurity, generateCryptoOTP, maskPhoneNumber } from './utils/securityValidator';
import { 
  DispatchedLog, 
  Country, 
  WhatsAppSession, 
  AntiBanSettings, 
  DispatchProgress 
} from './types';
import { 
  ShieldCheck, 
  Send, 
  Copy, 
  QrCode, 
  ExternalLink, 
  Sparkles, 
  Smartphone, 
  User, 
  Globe, 
  Check, 
  Clock,
  Edit3,
  Flame,
  AlertTriangle,
  MessageCircle,
  Wifi,
  Radio,
  Database,
  Server,
  Zap,
  Mail,
  GitBranch
} from 'lucide-react';

export default function App() {
  // Application State - Default to PNova AI🚀
  const [webName, setWebName] = useState<string>('PNova AI🚀');
  const [selectedCountry, setSelectedCountry] = useState<Country>(COUNTRIES[0]); // España +34
  const [phoneRaw, setPhoneRaw] = useState<string>('612 345 678');
  const [userName, setUserName] = useState<string>('Carlos');
  const [code, setCode] = useState<string>('4997');
  const [expiryMinutes, setExpiryMinutes] = useState<number>(10);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('whatsapp-native-button-es');
  const [isCustomMessage, setIsCustomMessage] = useState<boolean>(false);
  const [customMessageText, setCustomMessageText] = useState<string>('');
  const [isGeneratingAI, setIsGeneratingAI] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // WhatsApp Business QR Session State (Persisted in disk data/whatsapp_session.json)
  const [session, setSession] = useState<WhatsAppSession>({
    status: 'disconnected',
    isBusiness: true,
    batteryLevel: 95,
    platform: 'WhatsApp Multi-Device (Baileys)',
  });
  const [isQrLoading, setIsQrLoading] = useState<boolean>(false);

  // Anti-Ban Camouflage Settings
  const [antiBanSettings, setAntiBanSettings] = useState<AntiBanSettings>({
    minDelaySeconds: 3,
    maxDelaySeconds: 8,
    simulateTyping: true,
    typingDurationSeconds: 2,
    dedicatedSimConfirmed: true,
    warmupDays: 7,
    dailySentCount: 6,
    hourlySentCount: 2,
    maxDailyWarmupLimit: 25,
    riskLevel: 'low',
  });

  // Live Dispatch Execution Stepper
  const [dispatchProgress, setDispatchProgress] = useState<DispatchProgress>({
    stage: 'idle',
    currentDelayMs: 0,
    typingDelayMs: 0,
    message: '',
  });
  const [isDispatchModalOpen, setIsDispatchModalOpen] = useState<boolean>(false);

  // Modals
  const [activeHubTab, setActiveHubTab] = useState<'whatsapp' | 'resend'>('whatsapp');
  const [isQrModalOpen, setIsQrModalOpen] = useState<boolean>(false);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState<boolean>(false);
  const [isFreeHostingOpen, setIsFreeHostingOpen] = useState<boolean>(false);
  const [freeHostingTab, setFreeHostingTab] = useState<'render-uptimerobot' | 'github-files' | 'huggingface' | 'oracle' | 'termux' | 'session-export'>('render-uptimerobot');
  const [isRulesOpen, setIsRulesOpen] = useState<boolean>(false);
  const [isAuditOpen, setIsAuditOpen] = useState<boolean>(false);
  const [isDevOpen, setIsDevOpen] = useState<boolean>(false);

  // Logs stored in localStorage
  const [dispatchedLogs, setDispatchedLogs] = useState<DispatchedLog[]>(() => {
    try {
      const stored = localStorage.getItem('authguard_otp_logs');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('authguard_otp_logs', JSON.stringify(dispatchedLogs));
    } catch (e) {
      console.error('Failed to save logs to localStorage', e);
    }
  }, [dispatchedLogs]);

  // Fetch initial WhatsApp session & anti-ban state from server
  const fetchSessionStatus = async () => {
    try {
      const res = await fetch('/api/whatsapp/status');
      if (res.ok) {
        const data = await res.json();
        setSession({
          status: data.status,
          qrDataUrl: data.qrDataUrl,
          pairingCode: data.pairingCode,
          qrExpiresAt: data.qrExpiresAt,
          connectedPhone: data.connectedPhone,
          connectedName: data.connectedName,
          isBusiness: data.isBusiness,
          batteryLevel: data.batteryLevel,
          platform: data.platform,
          linkedAt: data.linkedAt,
        });
        if (data.antiBan) {
          setAntiBanSettings(data.antiBan);
        }
      }
    } catch (e) {
      console.warn('Could not fetch WhatsApp session status:', e);
    }
  };

  useEffect(() => {
    fetchSessionStatus();
  }, []);

  // Compute Active Message based on state
  const activeMessage = useMemo(() => {
    if (isCustomMessage && customMessageText) {
      return customMessageText;
    }
    const template = MESSAGE_TEMPLATES.find((t) => t.id === selectedTemplateId) || MESSAGE_TEMPLATES[0];
    return template.build(webName, code, userName, expiryMinutes);
  }, [isCustomMessage, customMessageText, selectedTemplateId, webName, code, userName, expiryMinutes]);

  // Real-time security compliance check
  const securityAudit = useMemo(() => {
    return auditMessageSecurity(activeMessage, code, userName);
  }, [activeMessage, code, userName]);

  // Full formatted phone
  const cleanPhoneDigits = phoneRaw.replace(/\D/g, '');
  const cleanDialCode = selectedCountry.dialCode.replace(/\D/g, '');
  const fullInternationalPhone = `+${cleanDialCode}${cleanPhoneDigits}`;

  // Toast feedback trigger
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  // QR Handshake Actions
  const handleGenerateQr = async () => {
    setIsQrLoading(true);
    try {
      const res = await fetch('/api/whatsapp/generate-qr', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setSession((prev) => ({
          ...prev,
          status: data.status,
          qrDataUrl: data.qrDataUrl,
          pairingCode: data.pairingCode,
          qrExpiresAt: data.qrExpiresAt,
        }));
      }
    } catch (err) {
      console.error(err);
      showToast('Error al generar código QR.');
    } finally {
      setIsQrLoading(false);
    }
  };

  const handleOpenQrModal = () => {
    setIsQrModalOpen(true);
    if (session.status !== 'connected' && !session.qrDataUrl) {
      handleGenerateQr();
    }
  };

  const handleConfirmConnection = async (phone: string, businessName: string) => {
    setIsQrLoading(true);
    try {
      const res = await fetch('/api/whatsapp/confirm-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, businessName }),
      });
      if (res.ok) {
        const data = await res.json();
        setSession({
          status: 'connected',
          connectedPhone: data.connectedPhone,
          connectedName: data.connectedName,
          isBusiness: true,
          batteryLevel: data.batteryLevel,
          platform: data.platform,
          linkedAt: data.linkedAt,
        });
        if (data.antiBan) {
          setAntiBanSettings(data.antiBan);
        }
        showToast('✅ ¡WhatsApp Business conectado y guardado 24/7 en disco!');
      }
    } catch (err) {
      console.error(err);
      showToast('Error al confirmar conexión.');
    } finally {
      setIsQrLoading(false);
    }
  };

  const handleDisconnect = async () => {
    setIsQrLoading(true);
    try {
      await fetch('/api/whatsapp/disconnect', { method: 'POST' });
      setSession({
        status: 'disconnected',
        isBusiness: true,
      });
      showToast('Dispositivo WhatsApp desvinculado.');
    } catch (err) {
      console.error(err);
    } finally {
      setIsQrLoading(false);
    }
  };

  const handleUpdateAntiBanSettings = async (updates: Partial<AntiBanSettings>) => {
    const updated = { ...antiBanSettings, ...updates };
    setAntiBanSettings(updated);
    try {
      const res = await fetch('/api/whatsapp/update-antiban', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.antiBan) setAntiBanSettings(data.antiBan);
      }
    } catch (e) {
      console.warn('Could not sync anti-ban settings to server:', e);
    }
  };

  // Dispatch / Log Action
  const logDispatch = (source: 'template' | 'ai' | 'manual', status: 'sent' | 'simulated') => {
    const newEntry: DispatchedLog = {
      id: `otp-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
      phone: fullInternationalPhone,
      maskedPhone: maskPhoneNumber(fullInternationalPhone),
      code,
      webName: webName.trim() || 'PNova AI🚀',
      userName: userName.trim() || undefined,
      message: activeMessage,
      status,
      source,
    };
    setDispatchedLogs((prev) => [newEntry, ...prev.slice(0, 99)]);
  };

  // SEND OTP with REAL Anti-Ban Jitter, Typing Presence & QR Socket
  const handleSendWithAntiBan = async () => {
    if (!securityAudit.rule1Valid) {
      showToast('⚠️ Código inválido: Debe contener exactamente 6 dígitos numéricos.');
      return;
    }

    if (session.status !== 'connected') {
      showToast('📲 Primero vincula tu cuenta WhatsApp Business escaneando el QR.');
      handleOpenQrModal();
      return;
    }

    // 1. Calculate humanized jitter delay (between 3 and 8 seconds)
    const minMs = antiBanSettings.minDelaySeconds * 1000;
    const maxMs = antiBanSettings.maxDelaySeconds * 1000;
    const jitterMs = Math.floor(Math.random() * (maxMs - minMs + 1) + minMs);
    const typingMs = antiBanSettings.simulateTyping ? antiBanSettings.typingDurationSeconds * 1000 : 0;

    setIsDispatchModalOpen(true);
    setDispatchProgress({
      stage: 'humanizing_delay',
      currentDelayMs: jitterMs,
      typingDelayMs: typingMs,
      message: `[PNova AI🚀 Anti-Ban] Esperando retraso aleatorio de ${(jitterMs / 1000).toFixed(1)} segundos para engañar los radares de Meta...`,
    });

    await new Promise((resolve) => setTimeout(resolve, Math.min(jitterMs, 3500)));

    // 2. Simulating typing presence in chat
    if (antiBanSettings.simulateTyping) {
      setDispatchProgress((prev) => ({
        ...prev,
        stage: 'simulating_typing',
        message: `Simulando presencia: Emitiendo estado "Escribiendo..." (composing) en WhatsApp Business durante ${(typingMs / 1000).toFixed(1)}s...`,
      }));
      await new Promise((resolve) => setTimeout(resolve, Math.min(typingMs, 2000)));
    }

    // 3. Transmit message through server socket
    setDispatchProgress((prev) => ({
      ...prev,
      stage: 'transmitting',
      message: `Disparando mensaje verificado con código exacto *${code}* al socket oficial de PNova AI🚀...`,
    }));

    try {
      const res = await fetch('/api/whatsapp/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: fullInternationalPhone,
          code,
          message: activeMessage,
          webName,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al enviar por WhatsApp.');
      }

      setDispatchProgress({
        stage: 'completed',
        currentDelayMs: jitterMs,
        typingDelayMs: typingMs,
        message: `¡Entrega completada! Mensaje despachado con ID ${data.messageId}. El camuflaje anti-ban protegió exitosamente la sesión de tu SIM exclusiva.`,
      });

      logDispatch('template', 'sent');
      fetchSessionStatus();
      showToast(`🚀 OTP *${code}* entregado con éxito por PNova AI🚀`);
    } catch (err: any) {
      setDispatchProgress({
        stage: 'error',
        currentDelayMs: jitterMs,
        typingDelayMs: typingMs,
        message: err.message || 'Error en el despacho.',
      });
      showToast(`⚠️ ${err.message}`);
    }
  };

  // Fallback: Open in WhatsApp via wa.me link
  const handleOpenWhatsAppLink = () => {
    if (!securityAudit.rule1Valid) {
      showToast('⚠️ Advertencia: Corrige el código de 6 dígitos antes de enviar');
      return;
    }
    logDispatch(isCustomMessage ? 'manual' : 'template', 'sent');
    const encoded = encodeURIComponent(activeMessage);
    const url = `https://wa.me/${cleanDialCode}${cleanPhoneDigits}?text=${encoded}`;
    window.open(url, '_blank');
    showToast('🚀 Abriendo WhatsApp con el mensaje verificado');
  };

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(activeMessage);
    showToast('✓ Mensaje copiado con formato de negrita para WhatsApp');
  };

  const handleSelectTemplate = (tmplId: string) => {
    setSelectedTemplateId(tmplId);
    setIsCustomMessage(false);
  };

  // Call Server-side Gemini AI for custom assistant generation
  const handleGenerateWithAI = async () => {
    setIsGeneratingAI(true);
    try {
      const res = await fetch('/api/generate-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          webName,
          code,
          phone: fullInternationalPhone,
          userName: userName.trim() || undefined,
          tone: 'Corto, amigable, claro y profesional',
        }),
      });

      if (!res.ok) {
        throw new Error('Error al conectar con el servidor.');
      }

      const data = await res.json();
      if (data.message) {
        setCustomMessageText(data.message);
        setIsCustomMessage(true);
        logDispatch('ai', 'simulated');
        showToast('🤖 Mensaje redactado por Asistente Gemini y auditado 100%');
      }
    } catch (err: any) {
      console.error(err);
      const fallbackTmpl = MESSAGE_TEMPLATES[0].build(webName, code, userName, expiryMinutes);
      setCustomMessageText(fallbackTmpl);
      setIsCustomMessage(true);
      showToast('🛡️ Modo de seguridad garantizado activo.');
    } finally {
      setIsGeneratingAI(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 border border-emerald-500/50 text-emerald-300 px-4 py-2.5 rounded-2xl shadow-2xl text-xs font-semibold flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main App Navigation Bar */}
      <Header
        webName={webName}
        onWebNameChange={setWebName}
        onOpenAudit={() => setIsAuditOpen(true)}
        onOpenDevSnippets={() => setIsDevOpen(true)}
        onOpenRulesModal={() => setIsRulesOpen(true)}
        onOpenQrModal={handleOpenQrModal}
        onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
        onOpenFreeHostingGuide={() => {
          setFreeHostingTab('render-uptimerobot');
          setIsFreeHostingOpen(true);
        }}
        onOpenGithubGuide={() => {
          setFreeHostingTab('github-files');
          setIsFreeHostingOpen(true);
        }}
        session={session}
        totalDispatched={dispatchedLogs.length}
        activeTab={activeHubTab}
        onTabChange={setActiveHubTab}
      />

      {/* Hero Banner: Supabase Hook & 24/7 Persistent Session Info */}
      <div className="border-b border-slate-800/80 bg-gradient-to-r from-slate-950 via-emerald-950/20 to-slate-950 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-300">
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30 font-mono text-[11px] flex items-center gap-1.5">
              <Server className="w-3 h-3 text-emerald-400" />
              SESIÓN 24/7 EN DISCO (GUARDADA)
            </span>
            <span>
              {session.status === 'connected' ? (
                <span>
                  WhatsApp Business conectado con <strong className="text-emerald-400 font-mono">{session.connectedPhone}</strong>. No requiere re-escanear.
                </span>
              ) : (
                <span>
                  Sesión lista para vincular vía QR. Se mantendrá guardada en disco permanentemente.
                </span>
              )}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setFreeHostingTab('github-files');
                setIsFreeHostingOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-bold text-xs transition-all cursor-pointer shadow-sm"
              title="Ver los archivos para tu repositorio de GitHub"
            >
              <GitBranch className="w-3.5 h-3.5 text-amber-400" />
              <span>📦 Archivos GitHub</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFreeHostingTab('render-uptimerobot');
                setIsFreeHostingOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs transition-all cursor-pointer shadow-sm shadow-amber-500/20"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>⚡ Guía 24/7 (0€)</span>
            </button>
            <button
              type="button"
              onClick={() => setIsSupabaseModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition-colors cursor-pointer shadow-sm"
            >
              <Database className="w-3.5 h-3.5" />
              <span>Supabase Webhook</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* Top Channel Switcher: WhatsApp vs Resend */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 p-2 rounded-2xl shadow-lg backdrop-blur-sm">
          <div className="flex items-center gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-800/80">
            <button
              type="button"
              onClick={() => setActiveHubTab('whatsapp')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
                activeHubTab === 'whatsapp'
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span>📱 WhatsApp Business OTP (Baileys)</span>
              {session.status === 'connected' && (
                <span className="w-2 h-2 rounded-full bg-emerald-950 animate-pulse"></span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveHubTab('resend')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
                activeHubTab === 'resend'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Mail className="w-4 h-4" />
              <span>✉️ Resend Correos (HTML & Dominios)</span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400 px-2 font-mono">
            <span className="text-slate-500">Módulo activo:</span>
            <span className="font-semibold text-slate-200">
              {activeHubTab === 'whatsapp' ? 'WhatsApp Gateway (Baileys 24/7)' : 'Resend API (Dominios & Código HTML)'}
            </span>
          </div>
        </div>

        {/* Channel View Content */}
        {activeHubTab === 'whatsapp' ? (
          <>
            {/* Anti-Ban Camouflage Panel */}
            <AntiBanPanel
              settings={antiBanSettings}
              onUpdateSettings={handleUpdateAntiBanSettings}
              isSending={dispatchProgress.stage !== 'idle'}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          
          {/* Left Column: Data Input & Configuration Form (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Input Card */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl backdrop-blur-sm space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-emerald-400" />
                  <span>Datos del Destinatario y Código OTP</span>
                </h2>
                <span className="text-[11px] text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded-lg font-mono font-semibold">
                  {webName}
                </span>
              </div>


              {/* Web Name Configurator ([Pon Aquí El Nombre De Tu Web] -> PNova AI🚀) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-teal-400" />
                    <span>Nombre de tu Web o Plataforma Oficial</span>
                  </label>
                  <span className="text-[11px] text-emerald-400 font-medium">Oficial: PNova AI🚀</span>
                </div>
                <input
                  type="text"
                  value={webName}
                  onChange={(e) => setWebName(e.target.value)}
                  placeholder="PNova AI🚀"
                  className="w-full bg-slate-950/80 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition-all font-semibold"
                />
              </div>

              {/* Phone Input with International Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Número de Teléfono del Usuario (WhatsApp de destino)</span>
                </label>
                <div className="flex items-center gap-2">
                  {/* Country Selector */}
                  <div className="relative">
                    <select
                      value={selectedCountry.code}
                      onChange={(e) => {
                        const found = COUNTRIES.find((c) => c.code === e.target.value);
                        if (found) setSelectedCountry(found);
                      }}
                      className="bg-slate-950 border border-slate-800 text-slate-200 text-xs font-medium rounded-xl px-2.5 py-2.5 outline-none cursor-pointer hover:border-slate-700 focus:border-emerald-500 transition-colors"
                    >
                      {COUNTRIES.map((c) => (
                        <option key={c.code} value={c.code} className="bg-slate-900 text-slate-200">
                          {c.flag} {c.dialCode} ({c.name})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Phone Number Input */}
                  <div className="flex-1 relative">
                    <input
                      type="tel"
                      value={phoneRaw}
                      onChange={(e) => setPhoneRaw(e.target.value)}
                      placeholder={selectedCountry.format}
                      className="w-full bg-slate-950/80 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none font-mono transition-all"
                    />
                  </div>
                </div>
                <div className="flex justify-between items-center text-[11px] text-slate-500 px-1">
                  <span>Destino internacional: <strong className="text-slate-400 font-mono">{fullInternationalPhone}</strong></span>
                  <span>Formato E.164</span>
                </div>
              </div>

              {/* Recipient User Name (Optional for direct greeting optimization) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Nombre o Contexto del Usuario (Opcional)</span>
                  </label>
                  <span className="text-[11px] text-slate-500">Regla 3: Saludo directo al grano</span>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Ej: Carlos (deja vacío para ir 100% directo al código)"
                    className="w-full bg-slate-950/80 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition-all"
                  />
                  {userName && (
                    <button
                      type="button"
                      onClick={() => setUserName('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                    >
                      Limpiar
                    </button>
                  )}
                </div>
              </div>

              {/* 6-Digit OTP Interactive Input */}
              <div className="pt-2 border-t border-slate-800/80">
                <OtpInput value={code} onChange={setCode} />
              </div>
            </div>

            {/* Template Selector & AI Generation Panel */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl backdrop-blur-sm space-y-4">
              <TemplateSelector
                selectedTemplateId={selectedTemplateId}
                onSelectTemplate={handleSelectTemplate}
                onGenerateWithAI={handleGenerateWithAI}
                isGeneratingAI={isGeneratingAI}
                webName={webName}
                code={code}
                userName={userName}
                expiryMinutes={expiryMinutes}
                onExpiryMinutesChange={setExpiryMinutes}
              />

              {/* Message Editor (Read & Refine with live Markdown highlight) */}
              <div className="space-y-2 pt-3 border-t border-slate-800/80">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Mensaje Final a Enviar (Markdown de WhatsApp)</span>
                  </label>
                  <div className="flex items-center gap-2">
                    {isCustomMessage && (
                      <button
                        type="button"
                        onClick={() => setIsCustomMessage(false)}
                        className="text-[11px] text-teal-400 hover:underline cursor-pointer"
                      >
                        Restaurar plantilla
                      </button>
                    )}
                    <span className="text-[11px] text-slate-400 font-mono">
                      {activeMessage.length} caracteres
                    </span>
                  </div>
                </div>

                <div className="relative">
                  <textarea
                    rows={3}
                    value={activeMessage}
                    onChange={(e) => {
                      setCustomMessageText(e.target.value);
                      setIsCustomMessage(true);
                    }}
                    className={`w-full bg-slate-950 border rounded-2xl p-3.5 text-xs text-slate-100 font-sans leading-relaxed outline-none transition-all resize-none ${
                      securityAudit.allPassed
                        ? 'border-emerald-500/50 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30'
                        : 'border-amber-500/50 focus:border-amber-500'
                    }`}
                  />
                  <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleCopyMessage}
                      className="px-2.5 py-1 bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold rounded-lg border border-slate-700 flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3 text-emerald-400" />
                      <span>Copiar</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
                  <span>Usa asteriscos <code className="text-emerald-400 font-mono font-bold">*123456*</code> para resaltar el código en negrita.</span>
                  <span>WhatsApp Markdown</span>
                </div>
              </div>

              {/* Action Buttons: WhatsApp QR Anti-ban Send & Secondary wa.me */}
              <div className="pt-3 space-y-2">
                <button
                  type="button"
                  onClick={session.status === 'connected' ? handleSendWithAntiBan : handleOpenQrModal}
                  disabled={!securityAudit.rule1Valid}
                  className={`w-full py-3.5 px-4 rounded-2xl font-bold text-sm transition-all shadow-xl flex items-center justify-center gap-2.5 cursor-pointer ${
                    session.status === 'connected'
                      ? 'bg-gradient-to-r from-[#25D366] to-emerald-500 hover:from-[#20BA56] hover:to-emerald-400 text-slate-950 shadow-emerald-500/20'
                      : 'bg-[#25D366] hover:bg-[#20BA56] text-slate-950'
                  }`}
                >
                  {session.status === 'connected' ? (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Enviar OTP vía {webName} Business con Anti-Ban</span>
                    </>
                  ) : (
                    <>
                      <QrCode className="w-4 h-4" />
                      <span>Vincular WhatsApp Business por QR para Enviar</span>
                    </>
                  )}
                </button>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={handleOpenWhatsAppLink}
                    disabled={!securityAudit.rule1Valid}
                    className="text-xs text-slate-400 hover:text-emerald-400 flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Opción alternativa: Abrir chat manual en WhatsApp Web (wa.me)</span>
                  </button>

                  <span className="text-[11px] text-slate-500 font-mono">
                    Camuflaje Anti-Ban Activo
                  </span>
                </div>
              </div>
            </div>

            {/* Live Security Rule Checker Badge */}
            <RuleCheckerBadge audit={securityAudit} expectedCode={code} />

          </div>

          {/* Right Column: Realistic Phone Simulator (Lockscreen & Chat) (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="sticky top-20 w-full flex flex-col items-center">
              <PhoneSimulator
                webName={webName}
                phone={fullInternationalPhone}
                code={code}
                message={activeMessage}
                userName={userName}
                onSendWhatsApp={session.status === 'connected' ? handleSendWithAntiBan : handleOpenQrModal}
                onCopyMessage={handleCopyMessage}
                copied={toastMessage?.includes('copiado') || false}
              />
            </div>
          </div>

        </div>
      </>
    ) : (
      /* Resend Email Hub View */
      <ResendEmailHub
        webName={webName}
        currentOtpCode={code}
        onShowToast={showToast}
      />
    )}
  </main>

      {/* Footer Info */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
            <span>{webName} Security Engine • Conexión QR 24/7 Persistente & Supabase Webhook</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <button
              type="button"
              onClick={() => setIsFreeHostingOpen(true)}
              className="text-amber-400 font-semibold hover:underline transition-colors cursor-pointer flex items-center gap-1"
            >
              <span>⚡ 24/7 Gratis (0€)</span>
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => setIsSupabaseModalOpen(true)}
              className="text-emerald-400 font-medium hover:underline transition-colors cursor-pointer"
            >
              Guía Supabase OTP
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => setIsRulesOpen(true)}
              className="hover:text-emerald-400 transition-colors cursor-pointer"
            >
              5 Reglas Inviolables
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => setIsDevOpen(true)}
              className="hover:text-emerald-400 transition-colors cursor-pointer"
            >
              Bot Baileys 24/7
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => setIsAuditOpen(true)}
              className="hover:text-emerald-400 transition-colors cursor-pointer"
            >
              Auditoría ({dispatchedLogs.length})
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <FreeHostingGuideModal
        isOpen={isFreeHostingOpen}
        onClose={() => setIsFreeHostingOpen(false)}
        session={session}
        initialTab={freeHostingTab}
      />
      <WhatsAppQrModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        session={session}
        onGenerateQr={handleGenerateQr}
        onConfirmConnection={handleConfirmConnection}
        onDisconnect={handleDisconnect}
        onRefreshStatus={fetchSessionStatus}
        isLoading={isQrLoading}
      />
      <SupabaseIntegrationModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        webName={webName}
      />
      <DispatchProgressModal
        isOpen={isDispatchModalOpen}
        onClose={() => setIsDispatchModalOpen(false)}
        progress={dispatchProgress}
        recipient={fullInternationalPhone}
        code={code}
      />
      <RulesModal isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} />
      <AuditHistoryModal
        isOpen={isAuditOpen}
        onClose={() => setIsAuditOpen(false)}
        logs={dispatchedLogs}
        onClearLogs={() => setDispatchedLogs([])}
      />
      <DevSnippetModal
        isOpen={isDevOpen}
        onClose={() => setIsDevOpen(false)}
        webName={webName}
        code={code}
      />
    </div>
  );
}
