import React, { useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { Recipe } from '../types/chef';

interface CookingModeModalProps {
  recipe: Recipe | null;
  onClose: () => void;
}

export const CookingModeModal: React.FC<CookingModeModalProps> = ({
  recipe,
  onClose,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speakStep = useCallback(
    (index: number, currentRecipe: Recipe) => {
      if (
        typeof window === 'undefined' ||
        !('speechSynthesis' in window) ||
        !voiceEnabled
      ) {
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const text = `Paso ${index + 1} de ${currentRecipe.steps.length}. ${
          currentRecipe.steps[index]
        }`;
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'es-SV';
        utterance.rate = 0.96;
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
      } catch {
        setIsSpeaking(false);
      }
    },
    [voiceEnabled]
  );

  useEffect(() => {
    setStepIndex(0);
  }, [recipe?.id]);

  useEffect(() => {
    if (!recipe) return;
    if (voiceEnabled) {
      speakStep(stepIndex, recipe);
    } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [recipe, stepIndex, voiceEnabled, speakStep]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!recipe) return null;

  const totalSteps = recipe.steps.length;
  const currentText = recipe.steps[stepIndex];
  const progressPercent = Math.round(((stepIndex + 1) / totalSteps) * 100);

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col bg-[#1C1917] text-[#FAFAF9]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cooking-mode-title"
    >
      <div className="max-w-[480px] w-full mx-auto flex flex-col h-full p-5">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#10B981]">
              Modo Cocina Manos Libres
            </p>
            <h2
              id="cooking-mode-title"
              className="text-base font-bold truncate text-white"
            >
              {recipe.title}
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setVoiceEnabled((prev) => !prev)}
              aria-label={voiceEnabled ? 'Silenciar lectura por voz' : 'Activar lectura por voz'}
              className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors ${
                voiceEnabled
                  ? 'bg-[#10B981]/20 text-[#34D399]'
                  : 'bg-stone-800 text-stone-400'
              }`}
            >
              {voiceEnabled ? (
                <Volume2 className="w-5 h-5" />
              ) : (
                <VolumeX className="w-5 h-5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                  window.speechSynthesis.cancel();
                }
                onClose();
              }}
              aria-label="Salir del modo cocina"
              className="min-h-[44px] min-w-[44px] rounded-xl bg-stone-800 text-stone-200 hover:bg-stone-700 flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Progress */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs text-stone-400 mb-2">
            <span className="font-mono-num font-semibold text-white">
              Paso {stepIndex + 1} de {totalSteps}
            </span>
            <span>
              {isSpeaking ? 'Leyendo en voz alta...' : voiceEnabled ? 'Voz en español lista' : 'Voz silenciada'}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-stone-800 overflow-hidden">
            <div
              className="h-full bg-[#10B981] transition-all duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Main large instruction */}
        <div className="flex-1 flex flex-col justify-center py-6">
          <div className="rounded-3xl bg-stone-900 border border-stone-800 p-6 shadow-xl">
            <p className="text-2xl sm:text-[26px] font-semibold leading-snug text-white">
              {currentText}
            </p>
          </div>

          <button
            type="button"
            onClick={() => speakStep(stepIndex, recipe)}
            className="mt-4 mx-auto inline-flex items-center gap-2 rounded-2xl bg-stone-800 px-5 py-3 text-sm font-semibold text-stone-100 hover:bg-stone-700 transition-colors min-h-[48px]"
          >
            <RotateCcw className="w-4 h-4 text-[#10B981]" />
            <span>Repetir paso</span>
          </button>
        </div>

        {/* Large thumb-friendly controls */}
        <div className="grid grid-cols-2 gap-3 pb-2">
          <button
            type="button"
            disabled={stepIndex === 0}
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            className="flex items-center justify-center gap-2 rounded-2xl bg-stone-800 py-4 text-base font-bold text-white disabled:opacity-35 hover:bg-stone-700 transition-colors min-h-[56px]"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Anterior</span>
          </button>

          {stepIndex < totalSteps - 1 ? (
            <button
              type="button"
              onClick={() =>
                setStepIndex((i) => Math.min(totalSteps - 1, i + 1))
              }
              className="flex items-center justify-center gap-2 rounded-2xl bg-[#F97316] py-4 text-base font-bold text-white hover:bg-[#EA580C] transition-colors min-h-[56px]"
            >
              <span>Siguiente</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                  window.speechSynthesis.cancel();
                }
                onClose();
              }}
              className="flex items-center justify-center gap-2 rounded-2xl bg-[#10B981] py-4 text-base font-bold text-white hover:bg-[#059669] transition-colors min-h-[56px]"
            >
              <span>¡Listo para servir!</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
