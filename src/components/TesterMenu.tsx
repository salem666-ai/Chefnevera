import React, { useEffect, useRef, useState } from 'react';
import { Check, Crown, RotateCcw, Settings, Sparkles, X } from 'lucide-react';
import type { PlanTier } from '../types/chef';

interface TesterMenuProps {
  planTier: PlanTier;
  dailyCount: number;
  dailyLimit: number;
  onTogglePlan: () => void;
  onResetDailyLimit: () => void;
  onLoadTestIngredients: () => void;
}

export const TesterMenu: React.FC<TesterMenuProps> = ({
  planTier,
  dailyCount,
  dailyLimit,
  onTogglePlan,
  onResetDailyLimit,
  onLoadTestIngredients,
}) => {
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const showTempFeedback = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 1800);
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Abrir panel de pruebas"
        className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7E5E4] bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 transition-colors min-h-[40px] whitespace-nowrap shrink-0"
      >
        <Settings className="w-3.5 h-3.5 text-stone-500" />
        <span>Test</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Panel de Pruebas del Creador"
          className="absolute right-0 top-12 z-50 w-72 rounded-2xl border border-[#E7E5E4] bg-white p-4 shadow-xl"
        >
          <div className="flex items-center justify-between pb-2.5 border-b border-stone-100">
            <div>
              <p className="text-xs font-bold text-[#1C1917]">
                Modo Tester
              </p>
              <p className="text-[11px] text-stone-500">
                Plan actual:{' '}
                <strong className="text-[#1C1917]">
                  {planTier === 'hogar' ? 'Plan Hogar' : 'Plan Gratuito'}
                </strong>{' '}
                · Búsquedas: <span className="font-mono-num">{dailyCount}/{dailyLimit}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar panel de pruebas"
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 space-y-2">
            <button
              type="button"
              onClick={() => {
                onTogglePlan();
                showTempFeedback(
                  planTier === 'free'
                    ? 'Activado Plan Hogar'
                    : 'Cambiado a Plan Gratuito'
                );
              }}
              className="w-full flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-left text-xs font-semibold text-[#1C1917] hover:bg-stone-100 transition-colors min-h-[44px]"
            >
              <span className="flex items-center gap-2">
                <Crown
                  className={`w-4 h-4 shrink-0 ${
                    planTier === 'hogar' ? 'text-[#F97316]' : 'text-stone-400'
                  }`}
                />
                <span>
                  {planTier === 'hogar'
                    ? 'Cambiar a Plan Gratuito'
                    : 'Activar Plan Hogar ($2.49/mes)'}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onResetDailyLimit();
                showTempFeedback('Límite diario reiniciado (0/3)');
              }}
              className="w-full flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-left text-xs font-semibold text-[#1C1917] hover:bg-stone-50 transition-colors min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4 text-[#10B981] shrink-0" />
              <span>Reiniciar límite diario</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onLoadTestIngredients();
                showTempFeedback('4 ingredientes de prueba cargados');
              }}
              className="w-full flex items-center gap-2 rounded-xl bg-[#F97316]/10 border border-[#F97316]/25 px-3 py-2.5 text-left text-xs font-semibold text-[#C2410C] hover:bg-[#F97316]/15 transition-colors min-h-[44px]"
            >
              <Sparkles className="w-4 h-4 text-[#F97316] shrink-0" />
              <span>Cargar ingredientes de prueba</span>
            </button>
          </div>

          {feedback && (
            <p className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium text-[#059669]">
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>{feedback}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
};
