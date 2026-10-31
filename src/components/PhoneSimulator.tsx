import React, { useState } from 'react';
import { 
  Smartphone, 
  Bell, 
  MessageSquare, 
  CheckCheck, 
  ShieldCheck, 
  Copy, 
  Check, 
  Send, 
  ExternalLink, 
  Sparkles,
  CornerUpLeft,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';

interface PhoneSimulatorProps {
  webName: string;
  phone: string;
  code: string;
  message: string;
  userName?: string;
  onSendWhatsApp: () => void;
  onCopyMessage: () => void;
  copied: boolean;
}

export const PhoneSimulator: React.FC<PhoneSimulatorProps> = ({
  webName,
  phone,
  code,
  message,
  userName,
  onSendWhatsApp,
  onCopyMessage,
  copied,
}) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'lockscreen'>('chat');
  const [codeCopied, setCodeCopied] = useState(false);
  const [securityReported, setSecurityReported] = useState(false);
  const [langMode, setLangMode] = useState<'en' | 'es'>(() => {
    return message.toLowerCase().includes('verification code') || message.toLowerCase().includes('do not share') ? 'en' : 'es';
  });

  const cleanWeb = webName.trim() || 'PNova AI🚀';
  const effectiveCode = code.trim() || '4997';

  // Format message according to selected language / image style
  const isEnglish = langMode === 'en';
  const displayMessage = isEnglish
    ? `*${effectiveCode}* is your verification code. For your security, do not share this code.`
    : `*${effectiveCode}* es tu código de verificación. Por tu seguridad, no compartas este código.`;

  // Format message for display: replace *code* with bold tag or span
  const renderFormattedMessage = (text: string) => {
    const parts = text.split(/(\*[^*]+\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('*') && part.endsWith('*')) {
        const inner = part.slice(1, -1);
        return (
          <strong key={index} className="font-bold text-white text-[13.5px] tracking-normal">
            {inner}
          </strong>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  const handleCopyCodeOnly = () => {
    if (effectiveCode) {
      navigator.clipboard.writeText(effectiveCode);
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2500);
    }
  };

  const handleReportNotRequested = () => {
    setSecurityReported(true);
  };

  const handleResetSecurityReport = () => {
    setSecurityReported(false);
  };

  const currentTime = '1:09 p. m.';

  return (
    <div className="flex flex-col items-center">
      {/* Top Toolbar: Tab Switcher & Language Pill */}
      <div className="flex flex-wrap items-center justify-between gap-2 w-[330px] sm:w-[360px] mb-3">
        {/* Tab Switcher */}
        <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
              activeTab === 'chat'
                ? 'bg-emerald-500 text-slate-950 shadow-sm font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Chat WhatsApp</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('lockscreen')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
              activeTab === 'lockscreen'
                ? 'bg-emerald-500 text-slate-950 shadow-sm font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Lockscreen</span>
          </button>
        </div>

        {/* Language Style Selector */}
        <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl text-xs">
          <button
            type="button"
            onClick={() => setLangMode('en')}
            className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
              isEnglish
                ? 'bg-[#00a884] text-white font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title="Estilo exacto de la captura en inglés"
          >
            🇬🇧 EN (Captura)
          </button>
          <button
            type="button"
            onClick={() => setLangMode('es')}
            className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
              !isEnglish
                ? 'bg-[#00a884] text-white font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title="Estilo en español"
          >
            🇪🇸 ES
          </button>
        </div>
      </div>

      {/* Phone Mockup Frame */}
      <div className="w-[330px] sm:w-[360px] h-[640px] bg-slate-950 border-[6px] border-slate-800 rounded-[44px] shadow-2xl relative overflow-hidden flex flex-col ring-1 ring-slate-700/50">
        {/* Dynamic Island / Speaker Notch */}
        <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-28 h-4 bg-slate-900 rounded-full z-30 flex items-center justify-center">
          <div className="w-2.5 h-2.5 rounded-full bg-slate-950 border border-slate-800"></div>
          <div className="w-1.5 h-1.5 rounded-full bg-indigo-950/80 ml-2"></div>
        </div>

        {/* Status Bar */}
        <div className="pt-3 px-6 pb-1 flex justify-between items-center text-[11px] text-slate-300 font-medium z-20 select-none">
          <span>{currentTime}</span>
          <div className="flex items-center gap-1.5 text-[10px]">
            <span>5G</span>
            <div className="w-4 h-2.5 border border-slate-300 rounded-[2px] p-[1px] flex items-center">
              <div className="w-full h-full bg-slate-300 rounded-[1px]"></div>
            </div>
          </div>
        </div>

        {/* Screen Content */}
        {activeTab === 'chat' ? (
          /* WhatsApp Chat View - Exactly like user screenshot */
          <div className="relative flex-1 bg-[#0b141a] flex flex-col overflow-hidden">
            {/* WhatsApp App Bar */}
            <div className="bg-[#202c33] px-3 py-2 flex items-center justify-between border-b border-[#222e35] z-10">
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <div className="w-9 h-9 rounded-full bg-emerald-900/80 border border-emerald-500/40 flex items-center justify-center text-emerald-300 font-bold text-sm shadow-inner">
                    🛡️
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#00a884] ring-2 ring-[#202c33]"></span>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-1 text-xs font-bold text-[#e9edef]">
                    <span>{cleanWeb}</span>
                    <span className="inline-flex items-center justify-center w-3.5 h-3.5 bg-[#00a884] text-slate-950 rounded-full text-[9px] font-black">
                      ✓
                    </span>
                  </div>
                  <span className="text-[10px] text-[#00a884] font-medium">
                    {isEnglish ? 'Official verification • online' : 'Seguridad oficial • en línea'}
                  </span>
                </div>
              </div>

              <div className="text-slate-400 text-xs flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded bg-emerald-950/80 text-emerald-400 text-[10px] border border-emerald-800/40 font-medium">
                  {isEnglish ? 'Verified' : 'Verificado'}
                </span>
              </div>
            </div>

            {/* Chat Body with authentic WhatsApp dark pattern */}
            <div className="flex-1 p-3 overflow-y-auto flex flex-col justify-end relative bg-[radial-gradient(#1f2c34_1px,transparent_1px)] [background-size:16px_16px]">
              {/* WhatsApp Encryption Notice */}
              <div className="mx-auto mb-3 text-center max-w-[270px] bg-[#182229] border border-[#222e35] text-[#8696a0] text-[10px] px-2.5 py-1.5 rounded-lg shadow-sm">
                🔒 {isEnglish ? 'Messages and calls are end-to-end encrypted. No one outside of this chat can read them.' : 'Los mensajes y llamadas están cifrados de extremo a extremo.'}
              </div>

              {/* Toast when code is copied */}
              {codeCopied && (
                <div className="mx-auto mb-2 bg-[#00a884] text-slate-950 text-xs font-bold px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 animate-in fade-in zoom-in-95 duration-200 z-30">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>{isEnglish ? `Code ${effectiveCode} copied to clipboard!` : `¡Código ${effectiveCode} copiado al portapapeles!`}</span>
                </div>
              )}

              {/* AUTHENTIC WHATSAPP OTP MESSAGE BUBBLE WITH INTERACTIVE BUTTONS (EXACTLY MATCHING USER SCREENSHOT) */}
              <div className="self-start w-[92%] max-w-[320px] bg-[#1f2c34] text-[#e9edef] rounded-2xl rounded-tl-sm overflow-hidden shadow-2xl border border-[#2a3942]/70 mb-2 relative group transition-all">
                {/* 1. Message Body Section */}
                <div className="p-3 pb-1.5">
                  <div className="text-[13px] leading-snug font-sans text-slate-100 font-normal">
                    {renderFormattedMessage(displayMessage)}
                  </div>

                  {/* Timestamp & double blue ticks */}
                  <div className="flex items-center justify-end gap-1 mt-1.5 text-[10.5px] text-[#8696a0]">
                    <span>{currentTime}</span>
                    <CheckCheck className="w-3.5 h-3.5 text-[#53bdeb]" />
                  </div>
                </div>

                {/* 2. Top Divider Line */}
                <div className="h-[1px] bg-[#2a3942] w-full" />

                {/* 3. Button 1: Copy Code (NATIVE & FULLY FUNCTIONAL) */}
                <button
                  type="button"
                  onClick={handleCopyCodeOnly}
                  className={`w-full py-2.5 px-4 flex items-center justify-center gap-2 transition-all cursor-pointer select-none group ${
                    codeCopied 
                      ? 'bg-emerald-950/60' 
                      : 'hover:bg-[#26353d] active:bg-[#2c3d47]'
                  }`}
                >
                  {codeCopied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400 stroke-[2.5]" />
                      <span className="text-[13px] font-semibold text-emerald-400">
                        {isEnglish ? 'Code copied!' : '¡Código copiado!'}
                      </span>
                    </>
                  ) : (
                    <>
                      {/* Authentic WhatsApp green document copy icon */}
                      <Copy className="w-4 h-4 text-[#00a884] group-hover:scale-110 transition-transform stroke-[2]" />
                      <span className="text-[13px] font-semibold text-[#00a884] tracking-wide">
                        {isEnglish ? 'Copy code' : 'Copiar código'}
                      </span>
                    </>
                  )}
                </button>

                {/* 4. Bottom Divider Line */}
                <div className="h-[1px] bg-[#2a3942] w-full" />

                {/* 5. Button 2: I didn't request a code (NATIVE & FUNCTIONAL) */}
                <button
                  type="button"
                  onClick={handleReportNotRequested}
                  className="w-full py-2.5 px-4 flex items-center justify-center gap-2 hover:bg-[#26353d] active:bg-[#2c3d47] transition-all cursor-pointer select-none group"
                >
                  {/* Authentic WhatsApp green curved reply arrow */}
                  <CornerUpLeft className="w-4 h-4 text-[#00a884] group-hover:-translate-x-0.5 transition-transform stroke-[2]" />
                  <span className="text-[13px] font-semibold text-[#00a884] tracking-wide">
                    {isEnglish ? "I didn't request a code" : 'No he solicitado un código'}
                  </span>
                </button>
              </div>

              {/* Interactive Response if user clicked "I didn't request a code" */}
              {securityReported && (
                <div className="space-y-2 mt-1 animate-in fade-in slide-in-from-bottom-2 duration-200">
                  {/* Outgoing user reply */}
                  <div className="self-end ml-auto max-w-[80%] bg-[#005c4b] text-[#e9edef] rounded-2xl rounded-tr-sm p-2.5 px-3 text-xs shadow-md border border-[#006a57]">
                    <div className="flex items-center gap-1 font-medium text-emerald-200 text-[11px] mb-0.5">
                      <CornerUpLeft className="w-3 h-3" />
                      <span>{isEnglish ? "I didn't request a code" : 'No he solicitado este código'}</span>
                    </div>
                    <div className="text-[9.5px] text-emerald-300/80 text-right mt-1">
                      {currentTime} <CheckCheck className="w-3 h-3 text-[#53bdeb] inline ml-0.5" />
                    </div>
                  </div>

                  {/* Incoming security system acknowledgement */}
                  <div className="self-start max-w-[85%] bg-[#1f2c34] text-emerald-300 rounded-xl p-2.5 text-[11px] border border-emerald-500/30 flex items-start gap-2 shadow-md">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-slate-100">
                        {isEnglish ? 'Security Alert Logged' : 'Alerta de Seguridad Registrada'}
                      </p>
                      <p className="text-slate-300 text-[10px] mt-0.5 leading-tight">
                        {isEnglish 
                          ? `Attempt blocked. Code ${effectiveCode} has been invalidated. Your account remains protected.`
                          : `Intento bloqueado. El código ${effectiveCode} ha sido revocado y tu cuenta está protegida.`}
                      </p>
                      <button
                        type="button"
                        onClick={handleResetSecurityReport}
                        className="text-[10px] text-emerald-400 hover:underline mt-1 flex items-center gap-1 font-medium cursor-pointer"
                      >
                        <RotateCcw className="w-2.5 h-2.5" />
                        <span>{isEnglish ? 'Reset simulation' : 'Restablecer simulación'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Fake Message Input Bar */}
            <div className="bg-[#202c33] p-2 flex items-center gap-2 border-t border-[#222e35]">
              <div className="flex-1 bg-[#2a3942] rounded-full px-3 py-1.5 text-[11px] text-[#8696a0]">
                {isEnglish ? 'Type a message...' : 'Escribe un mensaje...'}
              </div>
              <div className="w-8 h-8 rounded-full bg-[#00a884] flex items-center justify-center text-white text-xs">
                🎤
              </div>
            </div>
          </div>
        ) : (
          /* Lockscreen & Floating Push Notification View */
          <div className="relative flex-1 bg-gradient-to-b from-slate-900 via-slate-950 to-emerald-950/40 p-4 flex flex-col justify-between overflow-hidden">
            {/* Clock Widget */}
            <div className="text-center pt-8 select-none">
              <div className="text-5xl font-extralight tracking-tight text-slate-100">
                {currentTime}
              </div>
              <div className="text-xs font-medium text-slate-400 mt-1">
                {isEnglish ? 'Friday, October 23' : 'Viernes, 23 de octubre'}
              </div>
            </div>

            {/* Floating Push Notification Banner */}
            <div className="my-auto animate-in fade-in slide-in-from-top-4 duration-300">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between px-1">
                <span>{isEnglish ? 'Floating Push Notification' : 'Notificación en primer plano'}</span>
                <span className="text-emerald-400 text-[10px]">{isEnglish ? 'Now' : 'Ahora'}</span>
              </div>

              <div className="bg-slate-900/95 backdrop-blur-xl border border-emerald-500/40 rounded-2xl overflow-hidden shadow-2xl ring-1 ring-emerald-500/30 p-3.5">
                {/* Header of notification */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-lg bg-[#25D366] flex items-center justify-center text-white text-[10px] font-bold shadow-sm">
                      W
                    </div>
                    <span className="text-xs font-bold text-slate-100 flex items-center gap-1">
                      {cleanWeb}
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 inline" />
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400">WhatsApp</span>
                </div>

                {/* Message Body */}
                <div className="text-xs text-slate-200 leading-snug pl-0.5 pr-0.5 font-sans">
                  {renderFormattedMessage(displayMessage)}
                </div>

                {/* Quick Action Button inside banner */}
                <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleCopyCodeOnly}
                    className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900/40 border border-emerald-800/60 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {codeCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{codeCopied ? (isEnglish ? 'Copied!' : '¡Copiado!') : (isEnglish ? `Copy ${effectiveCode}` : `Copiar ${effectiveCode}`)}</span>
                  </button>
                </div>
              </div>

              <div className="text-center mt-3 text-[11px] text-slate-400 italic">
                👆 {isEnglish ? 'Preview with direct action button' : 'Vista previa idéntica a la que verá el usuario en su móvil'}
              </div>
            </div>

            {/* Bottom Lockscreen controls */}
            <div className="flex items-center justify-between px-4 pb-4 select-none">
              <div className="w-10 h-10 rounded-full bg-slate-800/80 backdrop-blur flex items-center justify-center text-slate-300">
                🔦
              </div>
              <div className="text-[10px] text-slate-500">
                {isEnglish ? 'Swipe up to open' : 'Desliza hacia arriba para abrir'}
              </div>
              <div className="w-10 h-10 rounded-full bg-slate-800/80 backdrop-blur flex items-center justify-center text-slate-300">
                📷
              </div>
            </div>
          </div>
        )}

        {/* Home Indicator bar */}
        <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-slate-600 rounded-full z-30"></div>
      </div>

      {/* External Actions underneath phone */}
      <div className="w-[330px] sm:w-[360px] mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={onSendWhatsApp}
          className="flex-1 bg-[#25D366] hover:bg-[#20BA56] text-slate-950 font-bold text-xs py-2.5 px-3 rounded-xl transition-all shadow-lg flex items-center justify-center gap-1.5 cursor-pointer hover:shadow-emerald-500/20"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{isEnglish ? 'Open in WhatsApp' : 'Abrir en WhatsApp'}</span>
        </button>

        <button
          type="button"
          onClick={handleCopyCodeOnly}
          className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs py-2.5 px-3 rounded-xl border border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer"
          title="Copiar código OTP"
        >
          {codeCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{codeCopied ? '¡Copiado!' : `Copiar ${effectiveCode}`}</span>
        </button>
      </div>
    </div>
  );
};

