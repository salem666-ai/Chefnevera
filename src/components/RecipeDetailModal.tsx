import React, { useState } from 'react';
import {
  Check,
  ChefHat,
  Clock,
  Crown,
  Heart,
  Lightbulb,
  RefreshCw,
  ShoppingCart,
  Volume2,
  X,
} from 'lucide-react';
import type { PlanTier, RankedRecipe, Recipe } from '../types/chef';
import { formatScaledAmount } from '../utils/recipeEngine';

interface RecipeDetailModalProps {
  rankedRecipe: RankedRecipe | null;
  planTier: PlanTier;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (recipeId: string) => void;
  onAddMissingToShopping: (missing: string[], recipeTitle: string) => number;
  onMarkCooked: (recipe: Recipe) => void;
  onStartCookingMode: (recipe: Recipe) => void;
  onUpgradePlan: () => void;
  onInventAnother?: () => void;
}

export const RecipeDetailModal: React.FC<RecipeDetailModalProps> = ({
  rankedRecipe,
  planTier,
  isFavorite,
  onClose,
  onToggleFavorite,
  onAddMissingToShopping,
  onMarkCooked,
  onStartCookingMode,
  onUpgradePlan,
  onInventAnother,
}) => {
  const [servings, setServings] = useState<1 | 2 | 4>(2);
  const [addedFeedback, setAddedFeedback] = useState<string | null>(null);
  const [cookedFeedback, setCookedFeedback] = useState(false);

  if (!rankedRecipe) return null;

  const { recipe, availableIngredients, missingIngredients } = rankedRecipe;
  const availableSet = new Set(
    availableIngredients.map((item) => item.toLowerCase())
  );

  const handleAddMissing = () => {
    const itemsToAdd =
      missingIngredients.length > 0
        ? missingIngredients
        : recipe.ingredients
            .filter((i) => !i.isBasicPantry)
            .map((i) => i.name);

    const addedCount = onAddMissingToShopping(itemsToAdd, recipe.title);
    setAddedFeedback(
      addedCount > 0
        ? `Agregados ${addedCount} ingredientes a tu Lista de Compras`
        : 'Esos ingredientes ya están en tu Lista de Compras'
    );
    window.setTimeout(() => setAddedFeedback(null), 2600);
  };

  const handleCooked = () => {
    onMarkCooked(recipe);
    setCookedFeedback(true);
    window.setTimeout(() => setCookedFeedback(false), 2400);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipe-detail-title"
    >
      <div className="w-full max-w-[480px] rounded-t-3xl sm:rounded-3xl bg-[#FAFAF9] shadow-2xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-3 bg-white border-b border-stone-200/80">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-stone-500">
              <span className="font-semibold text-[#10B981]">{recipe.cuisine}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono-num">
                <Clock className="w-3.5 h-3.5" />
                {recipe.timeMinutes} min
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num font-semibold text-[#059669]">
                Ahorras ~${recipe.savingsUsd.toFixed(2)}
              </span>
            </div>
            <h2
              id="recipe-detail-title"
              className="mt-1 text-lg font-bold text-[#1C1917] leading-snug"
            >
              {recipe.title}
            </h2>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavorite(recipe.id)}
              aria-label={isFavorite ? 'Quitar de favoritas' : 'Guardar en favoritas'}
              className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors ${
                isFavorite
                  ? 'bg-rose-50 text-rose-600'
                  : 'text-stone-400 hover:bg-stone-100'
              }`}
            >
              <Heart
                className="w-5 h-5"
                fill={isFavorite ? 'currentColor' : 'none'}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar detalle de receta"
              className="min-h-[44px] min-w-[44px] rounded-xl text-stone-500 hover:bg-stone-100 flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {recipe.isCustomGenerated && onInventAnother && (
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-amber-50/90 border border-amber-200 px-3.5 py-2.5">
              <p className="text-xs text-amber-950 font-medium leading-snug">
                ¿Querés probar otra forma de prepararlo con lo mismo?
              </p>
              <button
                type="button"
                onClick={onInventAnother}
                data-testid="modal-invent-another-btn"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#F97316] px-3 py-2 text-xs font-bold text-white hover:bg-[#EA580C] transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
              >
                <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                <span>Otra idea</span>
              </button>
            </div>
          )}

          {/* Servings selector */}
          <div className="flex items-center justify-between rounded-2xl bg-white p-3.5 border border-[#E7E5E4]">
            <span className="text-xs font-bold text-[#1C1917]">
              Porciones a preparar
            </span>
            <div
              className="flex items-center gap-1 p-1 bg-stone-100 rounded-xl"
              role="group"
              aria-label="Selector de porciones"
            >
              {([1, 2, 4] as const).map((qty) => (
                <button
                  key={qty}
                  type="button"
                  onClick={() => setServings(qty)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold font-mono-num transition-colors min-h-[36px] ${
                    servings === qty
                      ? 'bg-[#1C1917] text-white shadow-xs'
                      : 'text-stone-600 hover:text-[#1C1917]'
                  }`}
                >
                  {qty} {qty === 1 ? 'pers.' : 'pers.'}
                </button>
              ))}
            </div>
          </div>

          {/* Nutrition (Plan Hogar) */}
          <div className="rounded-2xl bg-white p-4 border border-[#E7E5E4]">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[#1C1917]">
                Información nutricional por porción
              </h3>
              {planTier !== 'hogar' && (
                <button
                  type="button"
                  onClick={onUpgradePlan}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#F97316] hover:underline"
                >
                  <Crown className="w-3.5 h-3.5" />
                  <span>Desbloquear Plan Hogar</span>
                </button>
              )}
            </div>

            {planTier === 'hogar' ? (
              <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                <div className="rounded-xl bg-stone-50 py-2 px-1">
                  <p className="text-sm font-bold font-mono-num text-[#1C1917]">
                    {recipe.nutrition.calories}
                  </p>
                  <p className="text-[11px] text-stone-500">kcal</p>
                </div>
                <div className="rounded-xl bg-stone-50 py-2 px-1">
                  <p className="text-sm font-bold font-mono-num text-[#10B981]">
                    {recipe.nutrition.proteinG}g
                  </p>
                  <p className="text-[11px] text-stone-500">Proteína</p>
                </div>
                <div className="rounded-xl bg-stone-50 py-2 px-1">
                  <p className="text-sm font-bold font-mono-num text-[#1C1917]">
                    {recipe.nutrition.carbsG}g
                  </p>
                  <p className="text-[11px] text-stone-500">Carbs</p>
                </div>
                <div className="rounded-xl bg-stone-50 py-2 px-1">
                  <p className="text-sm font-bold font-mono-num text-[#1C1917]">
                    {recipe.nutrition.fatG}g
                  </p>
                  <p className="text-[11px] text-stone-500">Grasas</p>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-stone-500">
                Con Plan Hogar ($2.49/mes) ves calorías y macronutrientes exactos calculados por porción.
              </p>
            )}
          </div>

          {/* Ingredients */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-sm font-bold text-[#1C1917]">
                Ingredientes ({servings} {servings === 1 ? 'porción' : 'porciones'})
              </h3>
              <span className="text-xs text-stone-500 font-mono-num">
                {availableIngredients.length} en casa · {missingIngredients.length} faltantes
              </span>
            </div>

            <ul className="divide-y divide-stone-100 rounded-2xl bg-white border border-[#E7E5E4] overflow-hidden">
              {recipe.ingredients.map((ing) => {
                const haveIt =
                  ing.isBasicPantry ||
                  availableSet.has(ing.name.toLowerCase());
                return (
                  <li
                    key={ing.name}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-xs shrink-0 ${
                          haveIt
                            ? 'bg-emerald-100 text-[#059669]'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                        aria-label={haveIt ? 'Disponible' : 'Faltante'}
                      >
                        {haveIt ? '✓' : '!'}
                      </span>
                      <div className="min-w-0">
                        <span className="font-medium text-[#1C1917]">
                          {ing.name}
                        </span>
                        {ing.prep && (
                          <span className="text-xs text-stone-500 ml-1.5">
                            ({ing.prep})
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="font-mono-num text-xs font-semibold text-stone-700 whitespace-nowrap shrink-0">
                      {formatScaledAmount(ing.amountFor2, servings)} {ing.unit}
                    </span>
                  </li>
                );
              })}
            </ul>

            <button
              type="button"
              onClick={handleAddMissing}
              className="mt-3 w-full flex items-center justify-center gap-2 rounded-xl border border-[#10B981]/40 bg-emerald-50/70 px-4 py-2.5 text-xs font-bold text-[#047857] hover:bg-emerald-100/70 transition-colors min-h-[44px]"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span>
                {missingIngredients.length > 0
                  ? `Agregar faltantes (${missingIngredients.length}) a Lista de Compras`
                  : 'Agregar ingredientes a Lista de Compras'}
              </span>
            </button>

            {addedFeedback && (
              <p
                role="status"
                className="mt-2 flex items-center justify-center gap-1.5 text-xs font-semibold text-[#059669]"
              >
                <Check className="w-4 h-4" />
                <span>{addedFeedback}</span>
              </p>
            )}
          </div>

          {/* Local Substitution */}
          <div className="rounded-2xl bg-amber-50/80 border border-amber-200/80 p-3.5 flex items-start gap-2.5">
            <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-stone-700 leading-relaxed">
              <strong className="text-[#1C1917]">Sustitución local: </strong>
              {recipe.substitutionTip}
            </p>
          </div>

          {/* Steps */}
          <div>
            <h3 className="text-sm font-bold text-[#1C1917] mb-2.5">
              Preparación paso a paso
            </h3>
            <ol className="space-y-2.5">
              {recipe.steps.map((step, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 rounded-2xl bg-white p-3.5 border border-[#E7E5E4]"
                >
                  <span className="font-mono-num text-xs font-bold text-[#10B981] bg-emerald-50 h-6 w-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                    {index + 1}
                  </span>
                  <p className="text-sm text-stone-700 leading-relaxed">{step}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Sticky bottom actions */}
        <div className="p-4 bg-white border-t border-stone-200 space-y-2">
          <button
            type="button"
            onClick={() => onStartCookingMode(recipe)}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#F97316] px-4 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#EA580C] transition-colors min-h-[48px]"
          >
            <Volume2 className="w-5 h-5 shrink-0" />
            <span>Iniciar Modo Cocina (Lectura por Voz)</span>
          </button>

          <button
            type="button"
            onClick={handleCooked}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-xs font-bold text-[#1C1917] hover:bg-stone-100 transition-colors min-h-[44px]"
          >
            <ChefHat className="w-4 h-4 text-[#10B981] shrink-0" />
            <span>
              {cookedFeedback
                ? `¡Ahorro registrado! +$${recipe.savingsUsd.toFixed(2)} USD`
                : `¡La cociné hoy! Registrar ahorro (+$${recipe.savingsUsd.toFixed(2)} USD)`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
