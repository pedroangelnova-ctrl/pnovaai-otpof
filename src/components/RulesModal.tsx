import React from 'react';
import { X, ShieldAlert, CheckCircle2, Lock, EyeOff, Zap, Bell, ShieldCheck } from 'lucide-react';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const rules = [
    {
      num: 1,
      title: 'El código de verificación consta exactamente de 6 dígitos numéricos',
      desc: 'NUNCA inventes, modifiques, aproximes ni alteres este número bajo ninguna circunstancia. Debes transcribirlo EXACTAMENTE como viene en la entrada.',
      why: 'Motivo de seguridad: Una modificación de un solo dígito bloquea al usuario legítimo o genera fallos de autenticación.',
      icon: Lock,
      color: 'text-emerald-400',
    },
    {
      num: 2,
      title: 'Nunca digas de dónde proviene el código internamente',
      desc: 'No menciones a Supabase, bases de datos ni tokens bajo ninguna circunstancia.',
      why: 'Motivo de seguridad: Evita la fuga de arquitectura y previene ataques dirigidos de ingeniería social.',
      icon: EyeOff,
      color: 'text-amber-400',
    },
    {
      num: 3,
      title: 'No saludes de forma genérica si tienes el nombre o el contexto',
      desc: 'Sé directo y ve al grano para optimizar la velocidad de lectura del usuario.',
      why: 'Motivo UX/Seguridad: Durante un proceso de login el usuario tiene segundos antes de que expire la sesión. Cada palabra innecesaria retrasa la acción.',
      icon: Zap,
      color: 'text-cyan-400',
    },
    {
      num: 4,
      title: 'Incluye siempre una advertencia de seguridad sutil',
      desc: 'Ejemplo: "No compartas este código con nadie", "Ningún asesor te solicitará esta clave".',
      why: 'Motivo de seguridad: Protege activamente contra fraudes de duplicado de SIM y phishing por suplantación.',
      icon: ShieldCheck,
      color: 'text-indigo-400',
    },
    {
      num: 5,
      title: 'El mensaje final debe ser conciso para la notificación flotante',
      desc: 'Ideal para leerse desde la notificación flotante de WhatsApp sin necesidad de desplegar. Usa markdown (*CÓDIGO*) para resaltar en negrita.',
      why: 'Motivo UX: Permite al usuario ver el código mientras mantiene la app de origen en primer plano.',
      icon: Bell,
      color: 'text-teal-400',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                Reglas Críticas de Seguridad OTP
              </h2>
              <p className="text-xs text-slate-400">
                Protocolo estricto del Asistente Virtual Oficial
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

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-4">
          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 leading-relaxed">
            <p className="font-semibold text-emerald-400 mb-1">
              🛡️ Mandato Inviolable de Seguridad
            </p>
            Cualquier mensaje redactado por este asistente debe satisfacer de forma simultánea y obligatoria las siguientes 5 reglas. El motor de validación bloquea cualquier texto que infrinja estos lineamientos.
          </div>

          <div className="space-y-3">
            {rules.map((rule) => {
              const Icon = rule.icon;
              return (
                <div
                  key={rule.num}
                  className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800/80 flex items-start gap-3.5"
                >
                  <div className={`p-2 rounded-xl bg-slate-900 border border-slate-800 shrink-0 ${rule.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-200">
                        {rule.num}. {rule.title}
                      </span>
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      {rule.desc}
                    </p>
                    <p className="text-slate-400 text-[11px] italic bg-slate-900/60 p-2 rounded-lg border border-slate-800/60">
                      {rule.why}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Entendido, cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
