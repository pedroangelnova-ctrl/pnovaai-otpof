import React from 'react';
import { X, Clock, Edit3, Send, CheckCircle2, ShieldCheck, AlertCircle } from 'lucide-react';
import { DispatchProgress } from '../types';

interface DispatchProgressModalProps {
  isOpen: boolean;
  onClose: () => void;
  progress: DispatchProgress;
  recipient: string;
  code: string;
}

export const DispatchProgressModal: React.FC<DispatchProgressModalProps> = ({
  isOpen,
  onClose,
  progress,
  recipient,
  code,
}) => {
  if (!isOpen) return null;

  const isCompleted = progress.stage === 'completed';
  const isError = progress.stage === 'error';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 text-center">
        
        {/* Header Icon */}
        <div className="w-16 h-16 mx-auto rounded-3xl flex items-center justify-center relative">
          {progress.stage === 'humanizing_delay' && (
            <div className="w-16 h-16 rounded-3xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
              <Clock className="w-8 h-8 animate-spin" />
            </div>
          )}
          {progress.stage === 'simulating_typing' && (
            <div className="w-16 h-16 rounded-3xl bg-teal-500/20 text-teal-400 border border-teal-500/30 flex items-center justify-center">
              <Edit3 className="w-8 h-8 animate-bounce" />
            </div>
          )}
          {progress.stage === 'transmitting' && (
            <div className="w-16 h-16 rounded-3xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <Send className="w-8 h-8 animate-pulse" />
            </div>
          )}
          {progress.stage === 'completed' && (
            <div className="w-16 h-16 rounded-3xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            </div>
          )}
          {progress.stage === 'error' && (
            <div className="w-16 h-16 rounded-3xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-rose-400" />
            </div>
          )}
        </div>

        {/* Title and Recipient */}
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-100">
            {progress.stage === 'humanizing_delay' && 'Paso 1: Humanizando Tiempos (Anti-Ban)'}
            {progress.stage === 'simulating_typing' && 'Paso 2: Simulando Escritura ("composing")'}
            {progress.stage === 'transmitting' && 'Paso 3: Transmitiendo por WhatsApp Business'}
            {progress.stage === 'completed' && '¡Código OTP Entregado con Éxito!'}
            {progress.stage === 'error' && 'Error en el Despacho'}
          </h3>
          <p className="text-xs text-slate-400">
            Destinatario: <span className="font-mono text-slate-200 font-bold">{recipient}</span> • Código: <span className="font-mono text-emerald-400 font-bold">*{code}*</span>
          </p>
        </div>

        {/* Stepper progress description */}
        <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300">
          <p className="leading-relaxed">
            {progress.message}
          </p>
        </div>

        {/* Anti-ban checklist items */}
        <div className="text-left space-y-2 text-xs bg-slate-950/40 p-3 rounded-xl border border-slate-800/60">
          <div className="flex items-center justify-between text-slate-300">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              Retraso aleatorio (3 - 8s):
            </span>
            <span className="font-mono font-bold text-emerald-400">
              {progress.currentDelayMs ? `${(progress.currentDelayMs / 1000).toFixed(1)}s` : 'Calculando...'}
            </span>
          </div>

          <div className="flex items-center justify-between text-slate-300">
            <span className="flex items-center gap-1.5">
              <Edit3 className="w-3.5 h-3.5 text-teal-400" />
              Presencia "Escribiendo...":
            </span>
            <span className="font-mono font-bold text-teal-400">
              {progress.typingDelayMs ? `${(progress.typingDelayMs / 1000).toFixed(1)}s` : 'En cola'}
            </span>
          </div>

          <div className="flex items-center justify-between text-slate-300">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Protección SIM Exclusiva:
            </span>
            <span className="font-mono font-bold text-emerald-400">Activa</span>
          </div>
        </div>

        {/* Action Button */}
        {(isCompleted || isError) && (
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Entendido, cerrar
          </button>
        )}
      </div>
    </div>
  );
};
