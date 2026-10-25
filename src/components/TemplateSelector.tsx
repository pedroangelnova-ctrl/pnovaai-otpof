import React from 'react';
import { MESSAGE_TEMPLATES } from '../utils/templates';
import { Sparkles, Check, Wand2, Shield, Clock, MessageSquare } from 'lucide-react';

interface TemplateSelectorProps {
  selectedTemplateId: string;
  onSelectTemplate: (templateId: string) => void;
  onGenerateWithAI: () => void;
  isGeneratingAI: boolean;
  webName: string;
  code: string;
  userName?: string;
  expiryMinutes: number;
  onExpiryMinutesChange: (min: number) => void;
}

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({
  selectedTemplateId,
  onSelectTemplate,
  onGenerateWithAI,
  isGeneratingAI,
  webName,
  code,
  userName,
  expiryMinutes,
  onExpiryMinutesChange,
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold tracking-wider text-slate-300 uppercase flex items-center gap-1.5">
          <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
          <span>Plantillas de Redacción Pre-Aprobadas</span>
        </label>
        
        {/* Expiry Selector */}
        <div className="flex items-center gap-1 text-xs text-slate-400">
          <Clock className="w-3 h-3 text-slate-500" />
          <span>Validez:</span>
          <select
            value={expiryMinutes}
            onChange={(e) => onExpiryMinutesChange(Number(e.target.value))}
            className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded px-1.5 py-0.5 outline-none cursor-pointer"
          >
            <option value={5}>5 min</option>
            <option value={10}>10 min</option>
            <option value={15}>15 min</option>
            <option value={30}>30 min</option>
          </select>
        </div>
      </div>

      {/* Grid of Templates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {MESSAGE_TEMPLATES.map((tmpl) => {
          const isSelected = selectedTemplateId === tmpl.id;
          return (
            <button
              key={tmpl.id}
              type="button"
              onClick={() => onSelectTemplate(tmpl.id)}
              className={`p-3 rounded-xl border text-left transition-all relative flex flex-col justify-between cursor-pointer ${
                isSelected
                  ? 'bg-emerald-950/40 border-emerald-500/80 shadow-[0_0_15px_rgba(16,185,129,0.1)] ring-1 ring-emerald-500/30'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/90'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className={`text-xs font-bold ${isSelected ? 'text-emerald-300' : 'text-slate-200'}`}>
                    {tmpl.title}
                  </span>
                  {isSelected && (
                    <span className="w-4 h-4 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">
                  {tmpl.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* AI Assistant Button */}
      <button
        type="button"
        onClick={onGenerateWithAI}
        disabled={isGeneratingAI}
        className="w-full mt-1.5 py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-semibold text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer border border-emerald-400/20"
      >
        <Sparkles className={`w-3.5 h-3.5 ${isGeneratingAI ? 'animate-spin' : ''}`} />
        <span>
          {isGeneratingAI
            ? 'Asistente IA auditando y redactando...'
            : 'Redactar con Asistente Virtual Oficial (Gemini IA)'}
        </span>
      </button>
    </div>
  );
};
