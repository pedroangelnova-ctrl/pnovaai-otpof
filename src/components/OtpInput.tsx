import React, { useRef } from 'react';
import { Sparkles, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { generateCryptoOTP } from '../utils/securityValidator';

interface OtpInputProps {
  value: string;
  onChange: (code: string) => void;
}

export const OtpInput: React.FC<OtpInputProps> = ({ value, onChange }) => {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  // Ensure digits array is always 6 items
  const digits = Array(6).fill('').map((_, i) => value[i] || '');

  const handleChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    const cleanDigit = rawVal.replace(/\D/g, '').slice(-1);

    const newDigits = [...digits];
    newDigits[index] = cleanDigit;
    const newCode = newDigits.join('').slice(0, 6);
    onChange(newCode);

    // Auto advance if a digit was entered
    if (cleanDigit && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pastedData) {
      onChange(pastedData);
      const targetIndex = Math.min(pastedData.length, 5);
      inputsRef.current[targetIndex]?.focus();
    }
  };

  const handleGenerateRandom = () => {
    const randomCode = generateCryptoOTP();
    onChange(randomCode);
    inputsRef.current[5]?.focus();
  };

  const isComplete = (value.length === 6 || value.length === 4) && /^\d+$/.test(value);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold tracking-wider text-slate-300 uppercase flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          Código de Verificación OTP ({value.length === 4 ? '4' : '6'} dígitos)
        </label>
        <button
          type="button"
          onClick={handleGenerateRandom}
          className="text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-950/60 border border-emerald-800/60 hover:bg-emerald-900/40 cursor-pointer"
          title="Generar código aleatorio seguro para pruebas"
        >
          <RefreshCw className="w-3 h-3" />
          <span>Generar aleatorio</span>
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 sm:gap-3">
        {Array(6).fill(0).map((_, i) => {
          const isFilled = Boolean(digits[i]);
          return (
            <input
              key={i}
              ref={(el) => { inputsRef.current[i] = el; }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digits[i]}
              onChange={(e) => handleChange(i, e)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onPaste={handlePaste}
              className={`w-12 h-14 sm:w-14 sm:h-16 text-center text-2xl sm:text-3xl font-bold font-mono rounded-xl border transition-all duration-200 outline-none select-all ${
                isFilled
                  ? 'bg-slate-900/90 text-emerald-400 border-emerald-500/60 shadow-[0_0_15px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500/30'
                  : 'bg-slate-900/50 text-slate-100 border-slate-700/80 hover:border-slate-600 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
              }`}
            />
          );
        })}
      </div>

      <div className="flex items-center justify-between text-xs px-0.5">
        <div className="flex items-center gap-1.5">
          {isComplete ? (
            <span className="text-emerald-400 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {value.length === 4 ? '4 dígitos exactos confirmados (estilo captura)' : '6 dígitos exactos confirmados'}
            </span>
          ) : (
            <span className="text-amber-400/90 font-medium flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              Introduce 4 o 6 dígitos numéricos ({value.length}/6)
            </span>
          )}
        </div>
        <span className="text-slate-500 text-[11px]">
          Transcribe fielmente sin alterar
        </span>
      </div>
    </div>
  );
};
