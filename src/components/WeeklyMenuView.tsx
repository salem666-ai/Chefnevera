import React, { useMemo, useState } from 'react';
import { Calendar, ChevronRight, Crown, Sparkles, X } from 'lucide-react';
import { RECETAS_DB } from '../data/recipes';
import type { MealSlot, PlanTier, Recipe, Weekday, WeeklyPlan } from '../types/chef';
import {
  calculateWeeklySavings,
  MEAL_SLOTS,
  WEEKDAYS,
} from '../utils/recipeEngine';

interface WeeklyMenuViewProps {
  planTier: PlanTier;
  weeklyPlan: WeeklyPlan;
  onAutoGenerate: () => void;
  onAssignSlot: (day: Weekday, slot: MealSlot, recipeId: string | null) => void;
  onOpenRecipe: (recipe: Recipe) => void;
  onUpgradePlan: () => void;
}

export const WeeklyMenuView: React.FC<WeeklyMenuViewProps> = ({
  planTier,
  weeklyPlan,
  onAutoGenerate,
  onAssignSlot,
  onOpenRecipe,
  onUpgradePlan,
}) => {
  const [editingSlot, setEditingSlot] = useState<{
    day: Weekday;
    slot: MealSlot;
  } | null>(null);

  const recipeById = useMemo(
    () => new Map(RECETAS_DB.map((r) => [r.id, r])),
    []
  );

  const summary = useMemo(
    () => calculateWeeklySavings(weeklyPlan, RECETAS_DB),
    [weeklyPlan]
  );

  if (planTier !== 'hogar') {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-extrabold text-[#1C1917]">
            Menú Semanal Inteligente
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Planifica Almuerzo y Cena de Lunes a Viernes en un clic
          </p>
        </div>

        <div className="rounded-3xl border border-amber-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-2xl bg-amber-50 flex items-center justify-center text-[#F97316]">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1C1917]">
                Disponible en Plan Hogar
              </h2>
              <p className="text-xs text-stone-500 font-mono-num">
                $2.49 USD/mes o $19.99 USD/año
              </p>
            </div>
          </div>

          <p className="text-sm text-stone-600 leading-relaxed">
            Organiza tus 10 comidas de la semana laboral combinando recetas salvadoreñas e internacionales, con un ahorro estimado de{' '}
            <strong className="font-mono-num text-[#059669]">$65 a $80 USD</strong>{' '}
            frente a pedir comida a domicilio.
          </p>

          <button
            type="button"
            onClick={onUpgradePlan}
            className="w-full rounded-2xl bg-[#F97316] px-4 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#EA580C] transition-colors min-h-[48px]"
          >
            Desbloquear Plan Hogar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#1C1917]">
            Menú Semanal
          </h1>
          <p className="text-xs text-stone-500 mt-0.5 whitespace-nowrap">
            Lun–Vie · Almuerzo y Cena
          </p>
        </div>
        <button
          type="button"
          onClick={onAutoGenerate}
          className="inline-flex items-center gap-1.5 rounded-2xl bg-[#F97316] px-3.5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#EA580C] transition-colors min-h-[44px] whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>Auto-generar</span>
        </button>
      </div>

      {/* Weekly projected savings */}
      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#065F46]">
            Ahorro semanal proyectado vs. delivery
          </p>
          <p className="text-xs text-stone-600 mt-0.5 font-mono-num">
            {summary.plannedCount} de 10 comidas planificadas
          </p>
        </div>
        <p className="text-2xl font-extrabold font-mono-num text-[#059669]">
          ${summary.totalSavingsUsd.toFixed(2)}
        </p>
      </div>

      {/* Days list */}
      <div className="space-y-3">
        {WEEKDAYS.map((day) => (
          <section
            key={day}
            className="rounded-2xl bg-white border border-[#E7E5E4] overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-stone-100 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#10B981]" />
              <h2 className="text-sm font-bold text-[#1C1917]">{day}</h2>
            </div>

            <div className="divide-y divide-stone-100">
              {MEAL_SLOTS.map((slot) => {
                const recipeId = weeklyPlan[day][slot];
                const recipe = recipeId ? recipeById.get(recipeId) : null;

                return (
                  <div
                    key={slot}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold text-stone-500">
                        {slot}
                      </p>
                      {recipe ? (
                        <button
                          type="button"
                          onClick={() => onOpenRecipe(recipe)}
                          className="mt-0.5 text-left text-xs font-bold text-[#1C1917] hover:text-[#F97316] truncate block w-full"
                        >
                          {recipe.title}
                        </button>
                      ) : (
                        <p className="mt-0.5 text-xs text-stone-400">
                          Sin asignar
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setEditingSlot({ day, slot })}
                      aria-label={`Cambiar ${slot} del ${day}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-[#FAFAF9] px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 min-h-[38px] shrink-0"
                    >
                      <span>{recipe ? 'Cambiar' : 'Elegir'}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Picker Modal */}
      {editingSlot && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="slot-picker-title"
        >
          <div className="w-full max-w-[480px] rounded-t-3xl sm:rounded-3xl bg-white p-5 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3
                id="slot-picker-title"
                className="text-base font-bold text-[#1C1917]"
              >
                {editingSlot.slot} · {editingSlot.day}
              </h3>
              <button
                type="button"
                onClick={() => setEditingSlot(null)}
                aria-label="Cerrar selector de receta"
                className="p-2 rounded-xl text-stone-500 hover:bg-stone-100 min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-3 overflow-y-auto space-y-2 flex-1 pr-1">
              {weeklyPlan[editingSlot.day][editingSlot.slot] && (
                <button
                  type="button"
                  onClick={() => {
                    onAssignSlot(editingSlot.day, editingSlot.slot, null);
                    setEditingSlot(null);
                  }}
                  className="w-full rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-left text-xs font-bold text-rose-700 hover:bg-rose-100"
                >
                  Quitar receta asignada
                </button>
              )}

              {RECETAS_DB.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    onAssignSlot(editingSlot.day, editingSlot.slot, r.id);
                    setEditingSlot(null);
                  }}
                  className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAFAF9] px-3.5 py-3 text-left hover:border-[#10B981] hover:bg-emerald-50/30 transition-colors"
                >
                  <p className="text-xs font-bold text-[#1C1917]">{r.title}</p>
                  <p className="text-[11px] text-stone-500 mt-0.5 font-mono-num">
                    {r.cuisine} · {r.timeMinutes} min · Ahorro ${r.savingsUsd.toFixed(2)}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
