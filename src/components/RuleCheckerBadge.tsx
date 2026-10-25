import React from 'react';
import { CheckCircle2, XCircle, AlertTriangle, ShieldCheck, ShieldAlert, FileText, Lock, EyeOff, Zap, Bell } from 'lucide-react';
import { SecurityAuditResult } from '../types';

interface RuleCheckerBadgeProps {
  audit: SecurityAuditResult;
  expectedCode: string;
}

export const RuleCheckerBadge: React.FC<RuleCheckerBadgeProps> = ({ audit, expectedCode }) => {
  const rules = [
    {
      id: 1,
      title: 'Regla 1: Transcripción Fiel del Código',
      summary: 'Exactamente 6 dígitos, idéntico al origen, en negrita (*CÓDIGO*)',
      passed: audit.rule1Valid,
      detail: audit.details.rule1,
      icon: Lock,
    },
    {
      id: 2,
      title: 'Regla 2: Cero Fugas de Arquitectura',
      summary: 'Sin mencionar Supabase, bases de datos, tokens ni tablas internas',
      passed: audit.rule2Valid,
      detail: audit.details.rule2,
      icon: EyeOff,
    },
    {
      id: 3,
      title: 'Regla 3: Saludo Directo al Grano',
      summary: 'Sin fórmulas burocráticas lentas, optimizado para lectura instantánea',
      passed: audit.rule3Valid,
      detail: audit.details.rule3,
      icon: Zap,
    },
    {
      id: 4,
      title: 'Regla 4: Advertencia de Seguridad Sutil',
      summary: 'Alerta obligatoria para prevenir phishing ("No lo compartas con nadie")',
      passed: audit.rule4Valid,
      detail: audit.details.rule4,
      icon: ShieldCheck,
    },
    {
      id: 5,
      title: 'Regla 5: Legibilidad en Notificación Flotante',
      summary: 'Mensaje conciso visible en la notificación push de WhatsApp (< 180 chars)',
      passed: audit.rule5Valid,
      detail: audit.details.rule5,
      icon: Bell,
    },
  ];

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl backdrop-blur-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-xl ${audit.allPassed ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
            {audit.allPassed ? <ShieldCheck className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-slate-100">
                Auditor de Reglas Críticas de Seguridad
              </h3>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                audit.allPassed 
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }`}>
                {audit.score}% Conforme
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Protocolo inviolable de seguridad para mensajes OTP en WhatsApp
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400">Longitud:</span>
          <span className={`font-mono font-bold px-2 py-0.5 rounded-md ${
            audit.charCount <= 140 
              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/40' 
              : audit.charCount <= 180 
                ? 'bg-amber-950 text-amber-300 border border-amber-800/40' 
                : 'bg-rose-950 text-rose-300 border border-rose-800/40'
          }`}>
            {audit.charCount} caracteres
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 pt-4">
        {rules.map((rule) => {
          const Icon = rule.icon;
          return (
            <div
              key={rule.id}
              className={`p-3 rounded-xl border transition-all text-xs flex items-start gap-3 ${
                rule.passed
                  ? 'bg-slate-950/40 border-slate-800/90 text-slate-300 hover:border-emerald-500/30'
                  : 'bg-amber-950/20 border-amber-500/30 text-amber-200'
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {rule.passed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <XCircle className="w-4 h-4 text-amber-400" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-medium text-slate-200">
                    <Icon className="w-3.5 h-3.5 text-slate-400" />
                    <span>{rule.title}</span>
                  </div>
                  <span className={`text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.2 rounded ${
                    rule.passed ? 'text-emerald-400 bg-emerald-500/10' : 'text-amber-400 bg-amber-500/10'
                  }`}>
                    {rule.passed ? 'Cumplida' : 'Atención'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                  {rule.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
