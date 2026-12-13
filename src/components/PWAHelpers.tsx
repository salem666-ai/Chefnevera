import React, { useState } from 'react';
import { Download, Smartphone, WifiOff } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const PWAInstallButton: React.FC<{ variant?: 'compact' | 'card' }> = ({
  variant = 'card',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          variant === 'compact'
            ? 'inline-flex items-center gap-1.5 rounded-xl bg-[#10B981] px-3 py-2 text-xs font-semibold text-white hover:bg-[#059669] transition-colors whitespace-nowrap shrink-0 min-h-[44px]'
            : 'w-full flex items-center justify-center gap-2 rounded-2xl bg-[#10B981] px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#059669] transition-colors min-h-[48px]'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Instalar ChefNevera en tu celular</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="w-full flex items-center justify-center gap-2 rounded-2xl border border-[#E7E5E4] bg-white px-4 py-3 text-sm font-semibold text-[#1C1917] hover:bg-stone-50 transition-colors min-h-[48px]"
        >
          <Smartphone className="w-4 h-4 text-[#10B981] shrink-0" />
          <span>Instalar en iPhone / iPad</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
              <h3
                id="ios-install-title"
                className="text-lg font-bold text-[#1C1917]"
              >
                Instalar en iPhone o iPad
              </h3>
              <ol className="mt-3 space-y-2 text-sm text-stone-600 list-decimal list-inside">
                <li>
                  Toca el botón <strong>Compartir</strong> en la barra inferior de Safari.
                </li>
                <li>
                  Desliza hacia abajo y elige <strong>Agregar a inicio</strong>.
                </li>
                <li>
                  Confirma con <strong>Agregar</strong> para usarla sin conexión.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-xl bg-[#1C1917] py-3 text-sm font-semibold text-white hover:bg-stone-800 transition-colors min-h-[44px]"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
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
