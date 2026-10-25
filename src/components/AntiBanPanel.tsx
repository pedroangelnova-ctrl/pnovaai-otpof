import React from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  Clock, 
  Edit3, 
  Smartphone, 
  Flame, 
  AlertTriangle, 
  CheckCircle2, 
  Sliders, 
  Info,
  Zap
} from 'lucide-react';
import { AntiBanSettings } from '../types';

interface AntiBanPanelProps {
  settings: AntiBanSettings;
  onUpdateSettings: (newSettings: Partial<AntiBanSettings>) => void;
  isSending: boolean;
}

export const AntiBanPanel: React.FC<AntiBanPanelProps> = ({
  settings,
  onUpdateSettings,
  isSending,
}) => {
  const getRiskColor = (risk: 'low' | 'medium' | 'high') => {
    switch (risk) {
      case 'low':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'medium':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'high':
        return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
    }
  };

  const getRiskLabel = (risk: 'low' | 'medium' | 'high') => {
    switch (risk) {
      case 'low':
        return 'Riesgo Mínimo (Óptimo)';
      case 'medium':
        return 'Riesgo Moderado (Calentamiento)';
      case 'high':
        return 'Peligro de Baneo Alto';
    }
  };

  // Percentage of daily warmup allowance used
  const dailyPercent = Math.min(100, Math.round((settings.dailySentCount / settings.maxDailyWarmupLimit) * 100));

  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl backdrop-blur-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-100">
                Blindaje Anti-Ban & Camuflaje para Conexión QR
              </h2>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getRiskColor(settings.riskLevel)}`}>
                {getRiskLabel(settings.riskLevel)}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Técnicas activas para mitigar el riesgo de baneo en WhatsApp Business
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto text-xs">
          <span className="text-slate-400">Protección:</span>
          <span className="px-2 py-0.5 rounded-md bg-emerald-950 text-emerald-400 border border-emerald-800/60 font-mono font-bold text-[11px]">
            100% ACTIVA
          </span>
        </div>
      </div>

      {/* 4 Mitigation Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* 1. Humanización de tiempos */}
        <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800/90 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-bold text-slate-200">1. Humaniza los Tiempos</span>
            </div>
            <span className="text-[11px] font-mono text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
              {settings.minDelaySeconds}s - {settings.maxDelaySeconds}s aleatorio
            </span>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed">
            Nunca dispara el mensaje de golpe. Añade un retraso impredecible entre 3 y 8 segundos para simular conducta humana y burlar los radares de Meta.
          </p>

          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Retraso mínimo: {settings.minDelaySeconds}s</span>
              <span>Retraso máximo: {settings.maxDelaySeconds}s</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min={3}
                max={5}
                value={settings.minDelaySeconds}
                onChange={(e) => onUpdateSettings({ minDelaySeconds: Number(e.target.value) })}
                className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
              <input
                type="range"
                min={6}
                max={10}
                value={settings.maxDelaySeconds}
                onChange={(e) => onUpdateSettings({ maxDelaySeconds: Number(e.target.value) })}
                className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* 2. Simulación de escritura */}
        <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800/90 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Edit3 className="w-4 h-4 text-teal-400" />
              <span className="text-xs font-bold text-slate-200">2. Simula Escritura</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.simulateTyping}
                onChange={(e) => onUpdateSettings({ simulateTyping: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-8 h-4 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-emerald-500"></div>
            </label>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed">
            Activa el estado oficial <strong className="text-slate-300">"Escribiendo..." (composing)</strong> durante {settings.typingDurationSeconds} segundos en WhatsApp antes del envío.
          </p>

          <div className="pt-1 flex items-center justify-between text-[11px] text-slate-400 bg-slate-900/60 p-2 rounded-xl border border-slate-800/60">
            <span>Presencia en el chat:</span>
            <span className="text-emerald-400 font-semibold font-mono">
              {settings.simulateTyping ? `Activa (${settings.typingDurationSeconds}s)` : 'Desactivada'}
            </span>
          </div>
        </div>

        {/* 3. Número exclusivo */}
        <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800/90 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-bold text-slate-200">3. Número Exclusivo (SIM)</span>
            </div>
            <button
              type="button"
              onClick={() => onUpdateSettings({ dedicatedSimConfirmed: !settings.dedicatedSimConfirmed })}
              className={`text-[10px] font-bold px-2 py-0.5 rounded cursor-pointer transition-colors ${
                settings.dedicatedSimConfirmed
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
              }`}
            >
              {settings.dedicatedSimConfirmed ? 'SIM Dedicada ✓' : 'Peligro: Personal ⚠️'}
            </button>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed">
            <strong className="text-amber-300">Jamás uses tu número personal.</strong> Usa una SIM prepago barata exclusiva para el bot. Si Meta la suspende, la reemplazas sin perder tus chats privados.
          </p>

          <div className="text-[11px] text-slate-400 flex items-center gap-1.5 pt-0.5">
            <CheckCircle2 className={`w-3.5 h-3.5 ${settings.dedicatedSimConfirmed ? 'text-emerald-400' : 'text-slate-600'}`} />
            <span>Confirmado: No contiene chats familiares ni laborales</span>
          </div>
        </div>

        {/* 4. Calentamiento (Warm-up) */}
        <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800/90 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-bold text-slate-200">4. Calentamiento (Warm-up)</span>
            </div>
            <span className="text-[11px] font-semibold text-amber-400 bg-amber-950/50 px-2 py-0.5 rounded border border-amber-800/40">
              Día {settings.warmupDays} de 30
            </span>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed">
            {settings.warmupDays <= 7
              ? 'Fase 1 (Semana 1): Chatea manualmente con amigos. Limita el bot a un máximo de 10-15 OTPs al día.'
              : settings.warmupDays <= 14
                ? 'Fase 2 (Semana 2): Actividad gradual hasta 50 mensajes diarios.'
                : 'Fase 3 (Semana 3+): SIM madura para producción continua.'}
          </p>

          {/* Warmup Day Selector & Progress */}
          <div className="space-y-1.5 pt-0.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Consumo diario: {settings.dailySentCount} / {settings.maxDailyWarmupLimit}</span>
              <span>{dailyPercent}% límite</span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all ${
                  dailyPercent < 70 ? 'bg-emerald-500' : dailyPercent < 100 ? 'bg-amber-500' : 'bg-rose-500'
                }`}
                style={{ width: `${dailyPercent}%` }}
              ></div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => onUpdateSettings({ warmupDays: Math.max(1, settings.warmupDays - 1) })}
                className="text-[10px] text-slate-400 hover:text-white px-1.5 py-0.5 rounded bg-slate-800 cursor-pointer"
              >
                -1 Día
              </button>
              <span className="text-[10px] text-slate-500">Ajusta según la edad de la SIM</span>
              <button
                type="button"
                onClick={() => onUpdateSettings({ warmupDays: Math.min(30, settings.warmupDays + 1) })}
                className="text-[10px] text-slate-400 hover:text-white px-1.5 py-0.5 rounded bg-slate-800 cursor-pointer"
              >
                +1 Día
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Security Banner Alert */}
      <div className="p-3.5 rounded-2xl bg-amber-950/20 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed text-[11px]">
          <strong>Regla de oro:</strong> Este método de conexión por código QR es 100% gratuito. Para mantener tu número operativo indefinidamente, deja que el sistema aplique automáticamente el retraso humanizado de 3 a 8 segundos en cada envío.
        </p>
      </div>
    </div>
  );
};
