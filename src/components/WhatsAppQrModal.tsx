import React, { useState, useEffect, useRef } from 'react';
import { X, QrCode, Smartphone, CheckCircle2, ShieldCheck, RefreshCw, AlertTriangle, Unlink, KeyRound, Wifi, BatteryCharging, Copy, Check, Key } from 'lucide-react';
import { WhatsAppSession } from '../types';

interface WhatsAppQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: WhatsAppSession;
  onGenerateQr: () => Promise<void>;
  onConfirmConnection: (phone: string, businessName: string) => Promise<void>;
  onDisconnect: () => Promise<void>;
  onRefreshStatus?: () => Promise<void>;
  isLoading: boolean;
}

export const WhatsAppQrModal: React.FC<WhatsAppQrModalProps> = ({
  isOpen,
  onClose,
  session,
  onGenerateQr,
  onConfirmConnection,
  onDisconnect,
  onRefreshStatus,
  isLoading,
}) => {
  const [phoneInput, setPhoneInput] = useState<string>('+34 612 345 678');
  const [businessNameInput, setBusinessNameInput] = useState<string>('Servicio Oficial Business');
  const [pairingMethod, setPairingMethod] = useState<'qr' | 'code'>('qr');
  const [countdown, setCountdown] = useState<number>(60);
  const [pairingPhone, setPairingPhone] = useState<string>('+34 612 345 678');
  const [isRequestingPairingCode, setIsRequestingPairingCode] = useState<boolean>(false);
  const [livePairingCode, setLivePairingCode] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedCreds, setCopiedCreds] = useState<boolean>(false);
  const [isExportingCreds, setIsExportingCreds] = useState<boolean>(false);
  const [exportedBase64, setExportedBase64] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const handleExportSessionCreds = async () => {
    setIsExportingCreds(true);
    setExportError(null);
    try {
      const res = await fetch('/api/whatsapp/export-auth');
      const data = await res.json();
      if (data.success && data.base64) {
        setExportedBase64(data.base64);
        navigator.clipboard.writeText(data.base64);
        setCopiedCreds(true);
        setTimeout(() => setCopiedCreds(false), 3000);
      } else {
        setExportError(data.error || 'Aún no hay archivos de sesión generados en disco.');
      }
    } catch (err: any) {
      setExportError(err.message || 'Error al exportar sesión.');
    } finally {
      setIsExportingCreds(false);
    }
  };

  const onGenerateQrRef = useRef(onGenerateQr);
  onGenerateQrRef.current = onGenerateQr;

  const onRefreshRef = useRef(onRefreshStatus);
  onRefreshRef.current = onRefreshStatus;

  // Auto-detect when phone scans the QR and connects, or sync QR rotations
  useEffect(() => {
    if (!isOpen || session.status === 'connected') return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/whatsapp/status');
        if (res.ok) {
          const data = await res.json();
          if (data.status === 'connected' && onRefreshRef.current) {
            onRefreshRef.current();
          } else if (data.qrDataUrl && data.qrDataUrl !== session.qrDataUrl && onRefreshRef.current) {
            // WhatsApp rotated the QR token on the WebSocket, update client view
            onRefreshRef.current();
          }
        }
      } catch {
        // ignore
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [isOpen, session.status, session.qrDataUrl]);

  const handleRequestPairingCode = async () => {
    setIsRequestingPairingCode(true);
    try {
      const res = await fetch('/api/whatsapp/pair-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: pairingPhone }),
      });
      const data = await res.json();
      if (data.pairingCode) {
        setLivePairingCode(data.pairingCode);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsRequestingPairingCode(false);
    }
  };

  // Timer countdown for QR refresh
  useEffect(() => {
    if (!isOpen || session.status !== 'qr_ready') return;
    setCountdown(30);

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setTimeout(() => {
            onGenerateQrRef.current();
          }, 0);
          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, session.status]);

  if (!isOpen) return null;

  const isConnected = session.status === 'connected';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${isConnected ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-[#25D366]/10 text-[#25D366] border border-[#25D366]/20'}`}>
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-100">
                  {isConnected ? 'Dispositivo WhatsApp Vinculado' : 'Vincular WhatsApp Business por Código QR'}
                </h2>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isConnected 
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}>
                  {isConnected ? 'Conectado' : 'Esperando Escaneo'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Conexión real con protocolo de Dispositivos Vinculados (Multi-Device)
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

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {isConnected ? (
            /* Connected State View */
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-emerald-300 flex items-center gap-1.5">
                    <span>{session.connectedName || 'Cuenta Business Conectada'}</span>
                    <span className="text-xs px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-normal">
                      WhatsApp Business
                    </span>
                  </h3>
                  <p className="text-xs font-mono text-slate-300">
                    Número vinculado: <strong className="text-white">{session.connectedPhone}</strong>
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Wifi className="w-3 h-3 text-emerald-400" />
                      Estado: En línea
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <BatteryCharging className="w-3 h-3 text-emerald-400" />
                      Batería: {session.batteryLevel || 92}%
                    </span>
                    <span>•</span>
                    <span>Vinculado hoy</span>
                  </div>
                </div>
              </div>

              {/* Security Reminder */}
              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 space-y-1.5">
                <p className="font-semibold text-emerald-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Blindaje Anti-Ban Activo en esta sesión
                </p>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Cualquier código OTP enviado a través de este número activará automáticamente el retraso de 3 a 8 segundos y la simulación de escritura ("Escribiendo..."), protegiendo tu chip de bloqueos por spam.
                </p>
              </div>

              {/* Render Free Session Persistence Helper Card */}
              <div className="p-4 rounded-2xl bg-teal-950/20 border border-teal-500/30 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Key className="w-4 h-4 text-teal-400" />
                    <span className="font-bold text-slate-100 text-xs">Guardar Sesión Permanente en Render (0€)</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleExportSessionCreds}
                    disabled={isExportingCreds}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs transition-all cursor-pointer shadow-sm"
                  >
                    {isExportingCreds ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : copiedCreds ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedCreds ? '¡Copiado al Portapapeles!' : 'Copiar Clave para Render'}</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Para que Render Free nunca te pida volver a escanear el QR si se reinicia, pulsa el botón de arriba y añade la variable en <strong>Render &gt; Environment</strong> con clave <code className="text-teal-300 font-mono font-bold">WHATSAPP_CREDS_BASE64</code>.
                </p>
                {exportedBase64 && (
                  <textarea
                    readOnly
                    rows={2}
                    value={exportedBase64}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 font-mono text-[9px] text-teal-300 select-all outline-none resize-none"
                  />
                )}
                {exportError && (
                  <p className="text-[11px] text-amber-400">{exportError}</p>
                )}
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={onDisconnect}
                  disabled={isLoading}
                  className="px-4 py-2.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/40 text-rose-300 border border-rose-800/60 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Unlink className="w-4 h-4" />
                  <span>Desvincular Dispositivo</span>
                </button>
              </div>
            </div>
          ) : (
            /* Linking View (QR Code + Steps) */
            <div className="space-y-4">
              
              {/* Switching between QR and Pairing Code */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setPairingMethod('qr')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                      pairingMethod === 'qr'
                        ? 'bg-[#25D366] text-slate-950 font-bold'
                        : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    Escanear Código QR
                  </button>
                  <button
                    type="button"
                    onClick={() => setPairingMethod('code')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                      pairingMethod === 'code'
                        ? 'bg-[#25D366] text-slate-950 font-bold'
                        : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    Código de 8 Dígitos
                  </button>
                </div>

                {pairingMethod === 'qr' && (
                  <button
                    type="button"
                    onClick={onGenerateQr}
                    disabled={isLoading}
                    className="text-xs text-slate-400 hover:text-emerald-400 flex items-center gap-1 transition-colors cursor-pointer"
                    title="Actualizar QR"
                  >
                    <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
                    <span>Actualizar ({countdown}s)</span>
                  </button>
                )}
              </div>

              {pairingMethod === 'qr' ? (
                /* QR Code Display & Instructions */
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
                  {/* High Contrast QR Box */}
                  <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl shadow-2xl border-4 border-slate-700/60 max-w-xs mx-auto w-full">
                    {session.qrDataUrl ? (
                      <div className="flex flex-col items-center w-full">
                        <img
                          src={session.qrDataUrl}
                          alt="Código QR Oficial WhatsApp Web"
                          className="w-56 h-56 sm:w-64 sm:h-64 object-contain rounded-md"
                          style={{ imageRendering: 'pixelated' }}
                        />
                        <div className="text-[11px] text-slate-800 font-mono text-center mt-2.5 font-bold bg-emerald-50 text-emerald-800 px-3 py-1 rounded-full border border-emerald-200 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                          <span>QR oficial activo ({countdown}s)</span>
                        </div>
                      </div>
                    ) : (
                      <div className="w-56 h-56 sm:w-64 sm:h-64 flex flex-col items-center justify-center text-slate-600 gap-2">
                        <RefreshCw className="w-7 h-7 animate-spin text-[#25D366]" />
                        <span className="text-xs font-semibold">Generando QR de WhatsApp...</span>
                        <span className="text-[10px] text-slate-400">Conectando con servidores de Meta</span>
                      </div>
                    )}
                  </div>

                  {/* Step by Step Instructions */}
                  <div className="space-y-3 text-xs text-slate-300">
                    <h3 className="font-bold text-slate-100 flex items-center gap-1.5 text-sm">
                      <Smartphone className="w-4 h-4 text-[#25D366]" />
                      Pasos en tu WhatsApp Business:
                    </h3>
                    <ol className="space-y-2 list-decimal list-inside text-slate-300 leading-relaxed bg-slate-950/50 p-3 rounded-xl border border-slate-800">
                      <li>
                        Abre tu app <strong className="text-emerald-400">WhatsApp Business</strong> en el móvil.
                      </li>
                      <li>
                        Toca el menú <strong className="text-white">Ajustes (⚙️)</strong> o <strong className="text-white">Tres Puntos (⋮)</strong>.
                      </li>
                      <li>
                        Selecciona <strong className="text-white">Dispositivos vinculados</strong>.
                      </li>
                      <li>
                        Toca el botón <strong className="text-emerald-400">Vincular un dispositivo</strong>.
                      </li>
                      <li>
                        Apunta tu cámara a este código QR.
                      </li>
                    </ol>

                    <div className="p-2.5 rounded-lg bg-emerald-950/20 border border-emerald-500/20 text-[11px] text-emerald-300/90 leading-normal flex items-start gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#25D366] shrink-0 mt-0.5" />
                      <span>
                        ¿Problemas con el enfoque o reflejos de pantalla? Usa la pestaña <strong className="text-emerald-300">"Código de 8 Dígitos"</strong> para vincularte al instante sin cámara.
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                /* 8-Digit Pairing Code View */
                <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3.5">
                  <div className="text-left space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                        <KeyRound className="w-4 h-4 text-[#25D366]" />
                        <span>Vincular por Código de 8 Dígitos (100% infalible sin cámara)</span>
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Introduce el número de tu WhatsApp Business (incluyendo prefijo ej: <code>+34612345678</code>):
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={pairingPhone}
                      onChange={(e) => setPairingPhone(e.target.value)}
                      placeholder="+34 600 000 000"
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-100 outline-none focus:border-[#25D366]"
                    />
                    <button
                      type="button"
                      onClick={handleRequestPairingCode}
                      disabled={isRequestingPairingCode}
                      className="px-3.5 py-2 bg-[#25D366] hover:bg-[#20BA56] text-slate-950 font-bold text-xs rounded-xl transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5 shrink-0"
                    >
                      {isRequestingPairingCode ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Solicitando...</span>
                        </>
                      ) : (
                        <>
                          <KeyRound className="w-3.5 h-3.5" />
                          <span>Obtener Código</span>
                        </>
                      )}
                    </button>
                  </div>

                  {(livePairingCode || session.pairingCode) && (
                    <div className="bg-slate-900/90 border border-emerald-500/40 rounded-xl p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-emerald-400 uppercase tracking-wider font-bold">
                          Código oficial emitido por WhatsApp:
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const codeToCopy = livePairingCode || session.pairingCode || '';
                            navigator.clipboard.writeText(codeToCopy);
                            setCopiedCode(true);
                            setTimeout(() => setCopiedCode(false), 2500);
                          }}
                          className="text-[11px] text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-lg flex items-center gap-1 transition-colors cursor-pointer border border-slate-700"
                        >
                          {copiedCode ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400 font-bold">¡Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 text-slate-300" />
                              <span>Copiar Código</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="text-center">
                        <div className="text-3xl font-mono font-black tracking-widest text-[#25D366] bg-slate-950 py-3 rounded-xl border border-slate-700 select-all">
                          {(livePairingCode || session.pairingCode || '').replace(/(\w{4})(\w{4})/, '$1-$2')}
                        </div>
                      </div>

                      <div className="text-slate-300 text-[11px] space-y-1 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                        <p className="font-semibold text-slate-200">Cómo introducirlo en tu móvil:</p>
                        <ol className="list-decimal list-inside space-y-0.5 text-slate-400">
                          <li>Abre WhatsApp Business &gt; <strong>Dispositivos vinculados</strong>.</li>
                          <li>Toca <strong>Vincular un dispositivo</strong>.</li>
                          <li>En la pantalla de la cámara, toca abajo: <strong className="text-emerald-300">"Vincular con el número de teléfono"</strong>.</li>
                          <li>Escribe estas 8 letras/números y tu sesión quedará enlazada 24/7.</li>
                        </ol>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Confirm / Register Dedicated SIM Details */}
              <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-[#25D366]" />
                    <span>Confirmar Número Business que escaneó el QR</span>
                  </label>
                  <span className="text-[10px] text-amber-400 font-semibold flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    Usa solo SIM dedicada
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="+34 600 000 000"
                    className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-200 outline-none focus:border-[#25D366]"
                  />
                  <input
                    type="text"
                    value={businessNameInput}
                    onChange={(e) => setBusinessNameInput(e.target.value)}
                    placeholder="Nombre de la Web / Empresa"
                    className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-[#25D366]"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => onConfirmConnection(phoneInput, businessNameInput)}
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 bg-[#25D366] hover:bg-[#20BA56] text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirmar Vinculación de este WhatsApp Business</span>
                </button>
              </div>

            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex items-center justify-between">
          <div className="text-[11px] text-slate-400 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Encriptación de extremo a extremo certificada por WhatsApp</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>

      </div>
    </div>
  );
};
