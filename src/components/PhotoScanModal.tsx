import React, { useRef, useState } from 'react';
import { Camera, CheckCircle2, Crown, ScanLine, Upload, X } from 'lucide-react';
import { SCAN_SCENARIOS } from '../data/ingredients';
import type { PlanTier } from '../types/chef';

interface PhotoScanModalProps {
  isOpen: boolean;
  planTier: PlanTier;
  onClose: () => void;
  onApplyIngredients: (ingredients: string[]) => void;
  onUpgradePlan: () => void;
}

export const PhotoScanModal: React.FC<PhotoScanModalProps> = ({
  isOpen,
  planTier,
  onClose,
  onApplyIngredients,
  onUpgradePlan,
}) => {
  const [isScanning, setIsScanning] = useState(false);
  const [scanLabel, setScanLabel] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const runSimulatedScan = (label: string, ingredients: string[]) => {
    setScanLabel(label);
    setIsScanning(true);
    window.setTimeout(() => {
      setIsScanning(false);
      setPreviewUrl(null);
      onApplyIngredients(ingredients);
      onClose();
    }, 1500);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(typeof reader.result === 'string' ? reader.result : null);
      runSimulatedScan(
        `Analizando "${file.name}"`,
        ['Huevos', 'Tomate', 'Cebolla', 'Queso duro blando']
      );
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scan-modal-title"
    >
      <div className="w-full max-w-[480px] rounded-t-3xl sm:rounded-3xl bg-white p-5 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="w-10 h-1.5 bg-stone-200 rounded-full mx-auto mb-3 sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="scan-modal-title"
              className="text-lg font-bold text-[#1C1917]"
            >
              Escaneo Inteligente de Refri
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Detecta ingredientes automáticamente en 1.5 segundos
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar escáner"
            className="p-2 rounded-xl text-stone-500 hover:bg-stone-100 min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {planTier !== 'hogar' ? (
          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
            <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
              <Crown className="w-4 h-4 text-[#F97316]" />
              <span>Función exclusiva del Plan Hogar</span>
            </div>
            <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
              Escanea el interior de tu refrigeradora por foto, desbloquea búsquedas ilimitadas, calorías por porción y tu menú semanal automático por solo{' '}
              <strong className="font-mono-num text-[#1C1917]">$2.49 USD/mes</strong>{' '}
              (o <span className="font-mono-num">$19.99/año</span>).
            </p>
            <button
              type="button"
              onClick={() => {
                onUpgradePlan();
              }}
              className="mt-4 w-full rounded-xl bg-[#F97316] px-4 py-3 text-sm font-semibold text-white hover:bg-[#EA580C] transition-colors min-h-[48px]"
            >
              Activar Plan Hogar ahora
            </button>
          </div>
        ) : isScanning ? (
          <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 text-center">
            <div className="relative mx-auto h-44 w-full overflow-hidden rounded-xl bg-stone-900 flex items-center justify-center">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Vista previa de refrigerador"
                  className="h-full w-full object-cover opacity-80"
                />
              ) : (
                <Camera className="w-12 h-12 text-emerald-300/80" />
              )}
              <div className="absolute inset-x-0 top-0 h-1 bg-[#10B981] shadow-[0_0_16px_4px_rgba(16,185,129,0.75)] animate-scan-beam" />
            </div>
            <div className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-[#059669]">
              <ScanLine className="w-4 h-4 shrink-0" />
              <span>{scanLabel}...</span>
            </div>
            <p className="mt-1 text-xs text-stone-500">
              Identificando alimentos frescos y básicos de despensa
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Subir foto de tu refrigerador"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed border-[#10B981]/50 bg-emerald-50/50 px-4 py-4 text-sm font-semibold text-[#047857] hover:bg-emerald-50 transition-colors min-h-[56px]"
            >
              <Upload className="w-5 h-5 shrink-0" />
              <span>Subir foto real de tu refri</span>
            </button>

            <div>
              <p className="text-xs font-semibold text-stone-500 mb-2">
                O prueba al instante con un escenario simulado:
              </p>
              <div className="space-y-2">
                {SCAN_SCENARIOS.map((scenario) => (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() =>
                      runSimulatedScan(
                        `Escaneando ${scenario.title}`,
                        scenario.ingredients
                      )
                    }
                    className="w-full flex items-center justify-between gap-3 rounded-2xl border border-[#E7E5E4] bg-[#FAFAF9] p-3.5 text-left hover:border-[#10B981] hover:bg-emerald-50/30 transition-colors min-h-[64px]"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#1C1917]">
                        {scenario.title}
                      </p>
                      <p className="text-xs text-stone-500 mt-0.5">
                        {scenario.ingredients.join(' · ')}
                      </p>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
