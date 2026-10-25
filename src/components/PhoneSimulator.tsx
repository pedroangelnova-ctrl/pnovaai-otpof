import React, { useState } from 'react';
import { Smartphone, Bell, MessageSquare, CheckCheck, ShieldCheck, Copy, Check, Send, ExternalLink, Sparkles } from 'lucide-react';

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
  const [activeTab, setActiveTab] = useState<'lockscreen' | 'chat'>('lockscreen');
  const [codeCopied, setCodeCopied] = useState(false);

  const cleanWeb = webName.trim() || 'TuWeb.com';
  
  // Format message for display: replace *code* with bold tag or span
  const renderFormattedMessage = (text: string) => {
    const parts = text.split(/(\*[^*]+\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('*') && part.endsWith('*')) {
        const inner = part.slice(1, -1);
        return (
          <strong key={index} className="font-extrabold text-emerald-400 bg-emerald-950/40 px-1 py-0.5 rounded tracking-wide font-mono">
            {inner}
          </strong>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  const handleCopyCodeOnly = () => {
    if (code) {
      navigator.clipboard.writeText(code);
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
    }
  };

  const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="flex flex-col items-center">
      {/* Tab Switcher */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-xl mb-4 text-xs">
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
          <span>Notificación Flotante (Lockscreen)</span>
        </button>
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
          <span>Conversación de WhatsApp</span>
        </button>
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
        {activeTab === 'lockscreen' ? (
          /* Lockscreen & Floating Push Notification View */
          <div className="relative flex-1 bg-gradient-to-b from-slate-900 via-slate-950 to-emerald-950/40 p-4 flex flex-col justify-between overflow-hidden">
            {/* Clock Widget */}
            <div className="text-center pt-8 select-none">
              <div className="text-5xl font-extralight tracking-tight text-slate-100">
                {currentTime}
              </div>
              <div className="text-xs font-medium text-slate-400 mt-1">
                Viernes, 23 de octubre
              </div>
            </div>

            {/* Floating Push Notification Banner */}
            <div className="my-auto animate-in fade-in slide-in-from-top-4 duration-300">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between px-1">
                <span>Notificación en primer plano</span>
                <span className="text-emerald-400 text-[10px]">Ahora</span>
              </div>

              <div className="bg-slate-900/90 backdrop-blur-xl border border-emerald-500/30 rounded-2xl overflow-hidden shadow-2xl ring-1 ring-emerald-500/20">
                {/* Banner Thumbnail in Rich Push Notification */}
                <div className="w-full h-14 bg-slate-950 overflow-hidden relative border-b border-slate-800/80">
                  <img
                    src="/banner.png"
                    alt="P | AUTH Banner"
                    className="w-full h-full object-cover opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-transparent to-transparent"></div>
                  <span className="absolute bottom-1 right-2 text-[9px] bg-slate-950/80 px-1.5 py-0.5 rounded text-emerald-400 font-mono font-bold border border-emerald-500/30">
                    P | AUTH 🔒
                  </span>
                </div>

                <div className="p-3.5 pt-2.5">
                  {/* Header of notification */}
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-lg bg-[#25D366] flex items-center justify-center text-white text-[10px] font-bold shadow-sm">
                        W
                      </div>
                      <span className="text-xs font-bold text-slate-100 flex items-center gap-1">
                        {cleanWeb}
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 inline" />
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400">WhatsApp • Foto</span>
                  </div>

                  {/* Message Body */}
                  <div className="text-xs text-slate-200 leading-snug pl-0.5 pr-0.5 font-sans">
                    {renderFormattedMessage(message)}
                  </div>

                  {/* Quick Action Button inside banner */}
                  <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={handleCopyCodeOnly}
                      className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 bg-emerald-950/50 hover:bg-emerald-900/40 border border-emerald-800/60 rounded-lg px-2.5 py-1 flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      {codeCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{codeCopied ? '¡Copiado!' : `Copiar ${code || 'código'}`}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="text-center mt-3 text-[11px] text-slate-400 italic">
                👆 Vista previa idéntica a la que verá el usuario en su móvil
              </div>
            </div>

            {/* Bottom Lockscreen controls */}
            <div className="flex items-center justify-between px-4 pb-4 select-none">
              <div className="w-10 h-10 rounded-full bg-slate-800/80 backdrop-blur flex items-center justify-center text-slate-300">
                🔦
              </div>
              <div className="text-[10px] text-slate-500">
                Desliza hacia arriba para abrir
              </div>
              <div className="w-10 h-10 rounded-full bg-slate-800/80 backdrop-blur flex items-center justify-center text-slate-300">
                📷
              </div>
            </div>
          </div>
        ) : (
          /* WhatsApp Chat View */
          <div className="relative flex-1 bg-[#0b141a] flex flex-col overflow-hidden">
            {/* WhatsApp App Bar */}
            <div className="bg-[#202c33] px-3 py-2 flex items-center justify-between border-b border-[#222e35] z-10">
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <div className="w-9 h-9 rounded-full bg-emerald-900/80 border border-emerald-500/40 flex items-center justify-center text-emerald-300 font-bold text-sm shadow-inner">
                    🛡️
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-[#202c33]"></span>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-1 text-xs font-bold text-[#e9edef]">
                    <span>{cleanWeb}</span>
                    <span className="inline-flex items-center justify-center w-3.5 h-3.5 bg-emerald-500 text-slate-950 rounded-full text-[9px] font-black">
                      ✓
                    </span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-medium">
                    Seguridad oficial • en línea
                  </span>
                </div>
              </div>

              <div className="text-slate-400 text-xs flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 text-[10px] border border-emerald-800/40">
                  Verificado
                </span>
              </div>
            </div>

            {/* Chat Body with WhatsApp dark wallpaper vibe */}
            <div className="flex-1 p-3 overflow-y-auto flex flex-col justify-end relative bg-[radial-gradient(#1f2c34_1px,transparent_1px)] [background-size:16px_16px]">
              {/* WhatsApp Encryption notice */}
              <div className="mx-auto mb-3 text-center max-w-[260px] bg-[#182229] border border-[#222e35] text-[#8696a0] text-[10px] px-2.5 py-1.5 rounded-lg shadow-sm">
                🔒 Los mensajes y llamadas están cifrados de extremo a extremo. Nadie fuera de este chat puede leerlos.
              </div>

              {/* Message Bubble (Incoming message from Web Security with Image) */}
              <div className="self-start max-w-[88%] bg-[#202c33] text-[#e9edef] rounded-2xl rounded-tl-sm overflow-hidden shadow-md border border-[#2a3942]/60 mb-2 relative group">
                {/* Official P | AUTH Brand Banner */}
                <div className="w-full bg-slate-900 overflow-hidden border-b border-[#2a3942]/40 relative">
                  <img
                    src="/banner.png"
                    alt="P | AUTH Banner"
                    className="w-full h-auto object-cover max-h-36 block select-none"
                  />
                  <div className="absolute top-2 right-2 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded-full text-[9px] font-bold text-emerald-300 border border-emerald-500/40 shadow-sm flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span>P | AUTH Verificado</span>
                  </div>
                </div>

                <div className="p-3">
                  <div className="text-xs leading-relaxed break-words font-sans">
                    {renderFormattedMessage(message)}
                  </div>

                  <div className="flex items-center justify-end gap-1 mt-2 text-[10px] text-[#8696a0]">
                    <span>{currentTime}</span>
                    <CheckCheck className="w-3.5 h-3.5 text-[#53bdeb]" />
                  </div>
                </div>
              </div>

              {/* Action Button inside Chat preview */}
              <div className="self-start mb-3">
                <button
                  type="button"
                  onClick={handleCopyCodeOnly}
                  className="bg-[#182229] hover:bg-[#202c33] text-emerald-400 border border-emerald-500/30 text-xs font-semibold px-3 py-1.5 rounded-xl shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  {codeCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{codeCopied ? '¡Código Copiado!' : `Copiar código (*${code || '------'}*)`}</span>
                </button>
              </div>
            </div>

            {/* Fake Message Input Bar */}
            <div className="bg-[#202c33] p-2 flex items-center gap-2 border-t border-[#222e35]">
              <div className="flex-1 bg-[#2a3942] rounded-full px-3 py-1.5 text-[11px] text-[#8696a0]">
                Escribe un mensaje...
              </div>
              <div className="w-8 h-8 rounded-full bg-[#00a884] flex items-center justify-center text-white text-xs">
                🎤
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
          <span>Abrir en WhatsApp</span>
        </button>

        <button
          type="button"
          onClick={onCopyMessage}
          className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs py-2.5 px-3 rounded-xl border border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer"
          title="Copiar mensaje con markdown"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copiado' : 'Copiar'}</span>
        </button>
      </div>
    </div>
  );
};
