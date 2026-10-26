import React from 'react';
import { Shield, Lock, History, Code2, BookOpen, ExternalLink, Sparkles, Database, QrCode, CheckCircle2, Wifi, GitBranch, Mail } from 'lucide-react';
import { WhatsAppSession } from '../types';

interface HeaderProps {
  webName: string;
  onWebNameChange: (name: string) => void;
  onOpenAudit: () => void;
  onOpenDevSnippets: () => void;
  onOpenRulesModal: () => void;
  onOpenQrModal: () => void;
  onOpenSupabaseModal: () => void;
  onOpenFreeHostingGuide: () => void;
  onOpenGithubGuide?: () => void;
  session: WhatsAppSession;
  totalDispatched: number;
  activeTab?: 'whatsapp' | 'resend';
  onTabChange?: (tab: 'whatsapp' | 'resend') => void;
}

export const Header: React.FC<HeaderProps> = ({
  webName,
  onWebNameChange,
  onOpenAudit,
  onOpenDevSnippets,
  onOpenRulesModal,
  onOpenQrModal,
  onOpenSupabaseModal,
  onOpenFreeHostingGuide,
  onOpenGithubGuide,
  session,
  totalDispatched,
  activeTab = 'whatsapp',
  onTabChange,
}) => {
  const quickWebPresets = ['PNova AI🚀', 'MiApp.com', 'BancaPro', 'CryptoSegura'];

  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Brand identity: PNova AI🚀 */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-400 to-indigo-500 p-0.5 shadow-lg shadow-emerald-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center font-black text-emerald-400 text-sm">
                PN
              </div>
            </div>
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-slate-950 rounded-full animate-ping"></span>
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-slate-950 rounded-full"></span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-slate-100 tracking-tight flex items-center gap-1.5">
                <span>PNova AI🚀</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                  Bot 24/7 OTP
                </span>
              </h1>
            </div>
            <p className="text-xs text-slate-400">
              Asistente de seguridad WhatsApp con sesión persistente y Supabase Webhook
            </p>
          </div>
        </div>

        {/* Channel Switcher Tabs in Header */}
        {onTabChange && (
          <div className="flex items-center gap-1 bg-slate-900/90 border border-slate-800 p-1 rounded-xl shadow-inner">
            <button
              type="button"
              onClick={() => onTabChange('whatsapp')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'whatsapp'
                  ? 'bg-emerald-600 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <span>📱 WhatsApp Bot</span>
              {session.status === 'connected' && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              )}
            </button>
            <button
              type="button"
              onClick={() => onTabChange('resend')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'resend'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>✉️ Correos Resend</span>
            </button>
          </div>
        )}

        {/* Global Web Name Config & Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Quick preset chips */}
          <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-400 bg-slate-900/60 border border-slate-800/80 px-2.5 py-1 rounded-xl">
            <span className="text-slate-500 text-[11px]">Marca:</span>
            {quickWebPresets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onWebNameChange(preset)}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                  webName === preset
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          {/* GitHub Files Button */}
          <button
            type="button"
            onClick={onOpenGithubGuide || onOpenFreeHostingGuide}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 hover:text-amber-200 border border-amber-500/50 text-xs font-semibold transition-all cursor-pointer shadow-sm shadow-amber-500/10"
            title="Ver los archivos agrupados para subir a tu repositorio de GitHub"
          >
            <GitBranch className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-bold">📦 Subir a GitHub</span>
          </button>

          {/* 24/7 Free Hosting Button */}
          <button
            type="button"
            onClick={onOpenFreeHostingGuide}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-700/80 text-xs font-semibold transition-all cursor-pointer shadow-sm"
            title="Guía y herramientas para mantener el bot 24/7 100% gratis"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>⚡ 24/7 Gratis (0€)</span>
          </button>

          {/* Supabase Integration Button */}
          <button
            type="button"
            onClick={onOpenSupabaseModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600/30 to-teal-600/30 hover:from-emerald-600/50 hover:to-teal-600/50 text-emerald-300 border border-emerald-500/40 text-xs font-semibold transition-all cursor-pointer shadow-sm"
          >
            <Database className="w-3.5 h-3.5 text-emerald-400" />
            <span>Supabase OTP & 24/7</span>
          </button>

          {/* WhatsApp QR Connection Status Button */}
          <button
            type="button"
            onClick={onOpenQrModal}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-sm ${
              session.status === 'connected'
                ? 'bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-emerald-500/40'
                : 'bg-[#25D366] hover:bg-[#20BA56] text-slate-950 animate-pulse hover:animate-none'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>
              {session.status === 'connected'
                ? `${session.connectedPhone || 'Conectado'} (24/7 Guardado) ✓`
                : 'Vincular WhatsApp (QR)'}
            </span>
          </button>

          {/* Rules Modal Button */}
          <button
            type="button"
            onClick={onOpenRulesModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs font-medium transition-all cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
            <span>5 Reglas</span>
          </button>

          {/* Dev API Snippets */}
          <button
            type="button"
            onClick={onOpenDevSnippets}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs font-medium transition-all cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5 text-teal-400" />
            <span>Baileys Script</span>
          </button>

          {/* Audit Logs */}
          <button
            type="button"
            onClick={onOpenAudit}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-medium transition-all cursor-pointer"
          >
            <History className="w-3.5 h-3.5 text-slate-400" />
            <span>({totalDispatched})</span>
          </button>
        </div>
      </div>
    </header>
  );
};
