import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Copy,
  Download,
  Monitor,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'compact' | 'card';
  onInstalled?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'card',
  onInstalled,
}) => {
  const { isInstalled, platform, actionMode, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // If already running as an installed PWA in standalone mode, hide the button
  if (isInstalled || actionMode === 'installed') {
    return null;
  }

  const handleClick = async () => {
    if (actionMode === 'native') {
      const accepted = await install();
      if (accepted) {
        onInstalled?.();
      }
      return;
    }
    setShowGuide(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  const buttonClass =
    variant === 'header'
      ? 'inline-flex items-center gap-1.5 rounded-xl bg-[#10B981] px-2.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#059669] transition-colors whitespace-nowrap shrink-0 min-h-[38px]'
      : variant === 'compact'
        ? 'inline-flex items-center gap-1.5 rounded-xl bg-[#10B981] px-3 py-2 text-xs font-semibold text-white hover:bg-[#059669] transition-colors whitespace-nowrap shrink-0 min-h-[44px]'
        : 'w-full flex items-center justify-center gap-2 rounded-2xl bg-[#10B981] px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#059669] transition-colors min-h-[48px]';

  const buttonLabel =
    variant === 'header'
      ? 'Instalar'
      : platform === 'ios'
        ? 'Instalar en iPhone / iPad'
        : 'Instalar ChefNevera en tu celular';

  const modalContent = showGuide ? (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-guide-title"
      onClick={() => setShowGuide(false)}
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl border border-stone-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
              <Download className="w-5 h-5 text-[#10B981]" />
            </div>
            <div>
              <h3
                id="pwa-install-guide-title"
                className="text-base font-extrabold text-[#1C1917]"
              >
                Instalar ChefNevera
              </h3>
              <p className="text-xs text-stone-500">
                Úsala como app en tu pantalla de inicio, incluso sin internet.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowGuide(false)}
            aria-label="Cerrar guía de instalación"
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {actionMode === 'ios-guide' ? (
          <ol className="mt-4 space-y-2.5 text-xs text-stone-700 bg-stone-50 border border-stone-200 rounded-2xl p-3.5 list-decimal list-inside">
            <li>
              Toca el botón{' '}
              <strong className="inline-flex items-center gap-1 text-[#1C1917]">
                <Share className="w-3.5 h-3.5 inline text-[#10B981]" />
                Compartir
              </strong>{' '}
              en la barra inferior de Safari.
            </li>
            <li>
              Desliza hacia abajo y elige{' '}
              <strong className="text-[#1C1917]">Agregar a inicio</strong>.
            </li>
            <li>
              Confirma con <strong className="text-[#1C1917]">Agregar</strong>{' '}
              arriba a la derecha.
            </li>
          </ol>
        ) : (
          <div className="mt-4 space-y-2.5">
            {actionMode === 'iframe-guide' && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 leading-relaxed">
                Estás viendo una vista integrada. Para instalarla directo en tu
                dispositivo, ábrela en una pestaña del navegador (Chrome, Edge o
                Safari).
              </p>
            )}

            <div className="rounded-2xl bg-stone-50 border border-stone-200 p-3.5 space-y-3 text-xs text-stone-700">
              <div className="flex items-start gap-2.5">
                <Smartphone className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#1C1917]">
                    Android (Chrome / Edge)
                  </p>
                  <p className="text-stone-600 mt-0.5 leading-snug">
                    Toca el menú <strong>⋮</strong> arriba a la derecha y elige{' '}
                    <strong>Instalar aplicación</strong> o{' '}
                    <strong>Agregar a pantalla principal</strong>.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 pt-2.5 border-t border-stone-200/80">
                <Share className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#1C1917]">
                    iPhone / iPad (Safari)
                  </p>
                  <p className="text-stone-600 mt-0.5 leading-snug">
                    Toca <strong>Compartir</strong> en la barra inferior y luego{' '}
                    <strong>Agregar a inicio</strong>.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 pt-2.5 border-t border-stone-200/80">
                <Monitor className="w-4 h-4 text-stone-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#1C1917]">
                    Computadora (Chrome / Edge)
                  </p>
                  <p className="text-stone-600 mt-0.5 leading-snug">
                    Haz clic en el ícono de <strong>Instalar app</strong> al
                    final de la barra de direcciones.
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyUrl}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white py-2.5 text-xs font-bold text-[#1C1917] hover:bg-stone-50 transition-colors min-h-[42px]"
            >
              {copiedUrl ? (
                <>
                  <Check className="w-4 h-4 text-[#10B981]" />
                  <span>Enlace copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-stone-500" />
                  <span>Copiar enlace para abrir en tu navegador</span>
                </>
              )}
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowGuide(false)}
          className="mt-4 w-full rounded-xl bg-[#1C1917] py-2.5 text-sm font-semibold text-white hover:bg-stone-800 transition-colors min-h-[44px]"
        >
          Entendido
        </button>
      </div>
    </div>
  ) : null;

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="Instalar aplicación ChefNevera"
        data-testid={`pwa-install-btn-${variant}`}
        className={buttonClass}
      >
        <Download
          className={variant === 'header' ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'}
        />
        <span>{buttonLabel}</span>
      </button>

      {modalContent &&
        typeof document !== 'undefined' &&
        createPortal(modalContent, document.body)}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-xl bg-[#1C1917] px-3.5 py-2 text-xs font-medium text-white shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#F97316] shrink-0" />
      <span>Modo sin conexión — Usando recetas guardadas</span>
    </div>
  );
};
