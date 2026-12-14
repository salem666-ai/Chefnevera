import React, { useMemo, useState } from 'react';
import {
  Camera,
  Check,
  Clock,
  Crown,
  Heart,
  Lightbulb,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  CUISINE_OPTIONS,
  INGREDIENT_CATEGORIES,
  INGREDIENTS_CATALOG,
} from '../data/ingredients';
import type {
  CuisineFilter,
  IngredientCategory,
  IngredientItem,
  PlanTier,
  RankedRecipe,
  TimeFilter,
} from '../types/chef';

interface MiRefriViewProps {
  selectedIngredients: string[];
  customIngredients: IngredientItem[];
  activeCuisine: CuisineFilter;
  timeFilter: TimeFilter;
  rankedRecipes: RankedRecipe[];
  customRecipe: RankedRecipe | null;
  favorites: string[];
  planTier: PlanTier;
  dailyCount: number;
  dailyLimit: number;
  limitWarningOpen: boolean;
  onDismissLimitWarning: () => void;
  onToggleIngredient: (name: string) => void;
  onAddCustomIngredient: (
    name: string,
    preferredCategory?: IngredientCategory
  ) => void;
  onRemoveCustomIngredient: (id: string, name: string) => void;
  onClearIngredients: () => void;
  onChangeCuisine: (cuisine: CuisineFilter) => void;
  onChangeTimeFilter: (time: TimeFilter) => void;
  onOpenScanner: () => void;
  onRunManualSearch: (queryLabel?: string) => void;
  onInventRecipe: () => void;
  onInventAnother: () => void;
  onSelectRecipe: (ranked: RankedRecipe) => void;
  onToggleFavorite: (recipeId: string) => void;
  onUpgradePlan: () => void;
}

export const MiRefriView: React.FC<MiRefriViewProps> = ({
  selectedIngredients,
  customIngredients,
  activeCuisine,
  timeFilter,
  rankedRecipes,
  customRecipe,
  favorites,
  planTier,
  dailyCount,
  dailyLimit,
  limitWarningOpen,
  onDismissLimitWarning,
  onToggleIngredient,
  onAddCustomIngredient,
  onRemoveCustomIngredient,
  onClearIngredients,
  onChangeCuisine,
  onChangeTimeFilter,
  onOpenScanner,
  onRunManualSearch,
  onInventRecipe,
  onInventAnother,
  onSelectRecipe,
  onToggleFavorite,
  onUpgradePlan,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<IngredientCategory>(
    'Proteínas y Lácteos'
  );
  const [showAddCustom, setShowAddCustom] = useState(false);
  const [customNameInput, setCustomNameInput] = useState('');
  const [customCategoryChoice, setCustomCategoryChoice] = useState<
    IngredientCategory | 'auto'
  >('auto');

  const selectedSet = useMemo(
    () => new Set(selectedIngredients),
    [selectedIngredients]
  );

  const customIds = useMemo(
    () => new Set(customIngredients.map((item) => item.id)),
    [customIngredients]
  );

  const allIngredients = useMemo(
    () => [...customIngredients, ...INGREDIENTS_CATALOG],
    [customIngredients]
  );

  const trimmedSearch = searchQuery.trim();
  const hasExactCatalogMatch = useMemo(() => {
    if (!trimmedSearch) return true;
    const norm = trimmedSearch.toLowerCase();
    return allIngredients.some((item) => item.name.toLowerCase() === norm);
  }, [trimmedSearch, allIngredients]);

  const visibleIngredients = useMemo(() => {
    const q = trimmedSearch.toLowerCase();
    if (q.length > 0) {
      return allIngredients.filter((item) =>
        item.name.toLowerCase().includes(q)
      );
    }
    return allIngredients.filter((item) => item.category === activeCategory);
  }, [trimmedSearch, activeCategory, allIngredients]);

  const topRecipes = useMemo(() => {
    const base = rankedRecipes.slice(0, 12);
    if (customRecipe) {
      return [customRecipe, ...base];
    }
    return base;
  }, [rankedRecipes, customRecipe]);

  const activeCuisineLabel =
    CUISINE_OPTIONS.find((c) => c.id === activeCuisine)?.label ?? 'Salvadoreña';

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (trimmedSearch && !hasExactCatalogMatch) {
      onAddCustomIngredient(trimmedSearch);
      setSearchQuery('');
      return;
    }
    onRunManualSearch(
      trimmedSearch ||
        (selectedIngredients.length > 0
          ? selectedIngredients.slice(0, 3).join(', ')
          : 'Búsqueda rápida')
    );
  };

  const handleCustomFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customNameInput.trim();
    if (!cleaned) return;
    const preferred =
      customCategoryChoice === 'auto' ? undefined : customCategoryChoice;
    onAddCustomIngredient(cleaned, preferred);
    setCustomNameInput('');
    setCustomCategoryChoice('auto');
    setShowAddCustom(false);
  };

  return (
    <div className="space-y-5">
      {/* Intro + Photo Scan Action */}
      <section aria-label="Escaneo y resumen de refri" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#1C1917] tracking-tight">
              ¿Qué hay en tu refri hoy?
            </h1>
            <p className="text-xs text-stone-500 mt-0.5">
              Recetas de 10 a 30 min para ahorrar frente al delivery ($6–$12)
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenScanner}
            aria-label="Escanear refri por foto"
            className="inline-flex items-center gap-1.5 rounded-2xl bg-[#10B981] px-3.5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#059669] transition-colors min-h-[44px] whitespace-nowrap shrink-0"
          >
            <Camera className="w-4 h-4 shrink-0" />
            <span>Escanear</span>
          </button>
        </div>

        {/* Tray: En mi refri hoy */}
        <div className="rounded-2xl bg-white p-3.5 border border-[#E7E5E4] shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold text-[#1C1917]">
              En mi refri hoy{' '}
              <span className="font-mono-num text-[#10B981]">
                ({selectedIngredients.length})
              </span>
            </span>
            {selectedIngredients.length > 0 && (
              <button
                type="button"
                onClick={onClearIngredients}
                className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-stone-800 py-1 px-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Limpiar</span>
              </button>
            )}
          </div>

          {selectedIngredients.length === 0 ? (
            <p className="text-xs text-stone-400 py-1">
              Toca ingredientes abajo, agrega otros propios o usa el escáner.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5" data-testid="selected-ingredients-tray">
              {selectedIngredients.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => onToggleIngredient(name)}
                  aria-label={`Quitar ${name}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-xs font-semibold text-[#065F46] hover:bg-emerald-100 transition-colors min-h-[34px]"
                >
                  <span>{name}</span>
                  <X className="w-3.5 h-3.5 text-[#10B981]" />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Ingredient Selector */}
      <section aria-label="Selector rápido de ingredientes" className="space-y-3">
        <div className="flex items-center gap-2">
          <form onSubmit={handleSearchSubmit} className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar o escribir otro (ej. chipilín, yuca)..."
              aria-label="Buscar ingrediente en despensa"
              className="w-full rounded-2xl border border-[#E7E5E4] bg-white pl-10 pr-3 py-3 text-sm text-[#1C1917] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#10B981] min-h-[46px]"
            />
          </form>

          <button
            type="button"
            onClick={() => setShowAddCustom((prev) => !prev)}
            aria-expanded={showAddCustom}
            aria-label="Agregar ingrediente no cargado"
            className={`inline-flex items-center gap-1 rounded-2xl px-3 py-3 text-xs font-bold whitespace-nowrap shrink-0 transition-colors min-h-[46px] ${
              showAddCustom
                ? 'bg-[#1C1917] text-white'
                : 'bg-white border border-[#E7E5E4] text-[#1C1917] hover:bg-stone-50'
            }`}
          >
            <Plus className="w-4 h-4 text-[#F97316]" />
            <span>Otro</span>
          </button>
        </div>

        {/* Inline form to add any custom ingredient */}
        {showAddCustom && (
          <form
            onSubmit={handleCustomFormSubmit}
            className="rounded-2xl bg-white border border-[#10B981]/40 p-3.5 space-y-2.5 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#1C1917]">
                Agregar ingrediente que no está en la lista
              </p>
              <button
                type="button"
                onClick={() => setShowAddCustom(false)}
                aria-label="Cerrar formulario de ingrediente"
                className="p-1 text-stone-400 hover:text-stone-700 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={customNameInput}
                onChange={(e) => setCustomNameInput(e.target.value)}
                placeholder="Ej. Chipilín, Cuajada, Yuca, Chicharrón..."
                aria-label="Nombre del ingrediente personalizado"
                className="flex-1 rounded-xl border border-stone-200 bg-[#FAFAF9] px-3 py-2.5 text-sm text-[#1C1917] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#10B981] min-h-[44px]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#10B981] px-3.5 py-2.5 text-xs font-bold text-white hover:bg-[#059669] transition-colors min-h-[44px] whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Agregar</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setCustomCategoryChoice('auto')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap shrink-0 min-h-[30px] ${
                  customCategoryChoice === 'auto'
                    ? 'bg-[#1C1917] text-white'
                    : 'bg-stone-100 text-stone-600'
                }`}
              >
                Auto
              </button>
              {INGREDIENT_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCustomCategoryChoice(cat.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap shrink-0 min-h-[30px] ${
                    customCategoryChoice === cat.id
                      ? 'bg-[#1C1917] text-white'
                      : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </form>
        )}

        {/* Quick-add banner when typing an unlisted ingredient in the search bar */}
        {trimmedSearch.length > 0 && !hasExactCatalogMatch && (
          <button
            type="button"
            onClick={() => {
              onAddCustomIngredient(trimmedSearch);
              setSearchQuery('');
            }}
            className="w-full flex items-center justify-center gap-2 rounded-2xl border border-[#10B981]/50 bg-emerald-50/70 px-4 py-3 text-xs font-bold text-[#047857] hover:bg-emerald-100/70 transition-colors min-h-[44px]"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Agregar &ldquo;{trimmedSearch}&rdquo; a mi refri</span>
          </button>
        )}

        {/* Category Tabs */}
        {trimmedSearch === '' && (
          <div
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
            role="tablist"
            aria-label="Categorías de ingredientes"
          >
            {INGREDIENT_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors min-h-[40px] ${
                    active
                      ? 'bg-[#1C1917] text-white'
                      : 'bg-white border border-[#E7E5E4] text-stone-600 hover:bg-stone-50'
                  }`}
                >
                  <span aria-hidden="true">{cat.emoji}</span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Ingredient Grid */}
        {visibleIngredients.length === 0 ? (
          <p className="text-xs text-stone-500 text-center py-3 bg-white rounded-2xl border border-[#E7E5E4]">
            No está en la lista base — tocá el botón de arriba para agregarlo a tu refri.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {visibleIngredients.map((item) => {
              const selected = selectedSet.has(item.name);
              const isCustom = customIds.has(item.id);

              if (isCustom) {
                return (
                  <div
                    key={item.id}
                    className={`flex items-center rounded-xl transition-all min-h-[44px] overflow-hidden ${
                      selected
                        ? 'bg-[#10B981] text-white shadow-xs'
                        : 'bg-white border border-[#10B981]/40 text-[#1C1917]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onToggleIngredient(item.name)}
                      aria-pressed={selected}
                      className="flex-1 flex items-center gap-2 px-3 py-2.5 text-left text-xs font-semibold min-w-0 min-h-[44px]"
                    >
                      <span aria-hidden="true" className="text-base leading-none">
                        {item.emoji}
                      </span>
                      <span className="truncate">{item.name}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveCustomIngredient(item.id, item.name)}
                      aria-label={`Eliminar ${item.name} de mis ingredientes`}
                      className={`px-2 py-2.5 min-h-[44px] flex items-center justify-center shrink-0 transition-colors ${
                        selected
                          ? 'text-white/80 hover:text-white hover:bg-black/10'
                          : 'text-stone-400 hover:text-rose-500 hover:bg-stone-50'
                      }`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleIngredient(item.name)}
                  aria-pressed={selected}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-all min-h-[44px] ${
                    selected
                      ? 'bg-[#10B981] text-white shadow-xs'
                      : 'bg-white border border-[#E7E5E4] text-[#1C1917] hover:border-stone-300'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span aria-hidden="true" className="text-base leading-none">
                      {item.emoji}
                    </span>
                    <span className="truncate">{item.name}</span>
                  </span>
                  {selected && <Check className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Cuisine Selector + Primary CTAs */}
      <section aria-label="Estilo gastronómico y generación de recetas" className="space-y-3">
        <div>
          <p className="text-xs font-bold text-stone-600 mb-2">
            Estilo gastronómico
          </p>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {CUISINE_OPTIONS.map((opt) => {
              const active = activeCuisine === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeCuisine(opt.id)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors min-h-[40px] ${
                    active
                      ? 'bg-[#F97316] text-white shadow-xs'
                      : 'bg-white border border-[#E7E5E4] text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  <span aria-hidden="true">{opt.flag}</span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={() =>
              onRunManualSearch(
                selectedIngredients.length > 0
                  ? selectedIngredients.slice(0, 3).join(', ')
                  : `Estilo ${activeCuisineLabel}`
              )
            }
            className="w-full flex items-center justify-center gap-2 rounded-2xl border border-[#D6D3D1] bg-white px-4 py-3 text-sm font-bold text-[#1C1917] hover:bg-stone-50 transition-colors min-h-[46px]"
          >
            <Search className="w-4 h-4 text-stone-600 shrink-0" />
            <span>
              Buscar recetas{' '}
              {planTier === 'free'
                ? `(${Math.max(0, dailyLimit - dailyCount)}/${dailyLimit} hoy)`
                : '(Ilimitado)'}
            </span>
          </button>

          <button
            type="button"
            onClick={onInventRecipe}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#F97316] px-3.5 py-3 text-[13px] font-bold text-white shadow-sm hover:bg-[#EA580C] transition-colors min-h-[48px] text-center leading-snug"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              Inventar receta con mis ingredientes (Estilo {activeCuisineLabel})
            </span>
          </button>
        </div>

        {/* Freemium Limit Notice */}
        {limitWarningOpen && planTier === 'free' && (
          <div
            role="alert"
            className="rounded-2xl border border-amber-300 bg-amber-50 p-4 space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                <Crown className="w-4 h-4 text-[#F97316] shrink-0" />
                <span>Alcanzaste tu límite de 3 búsquedas hoy</span>
              </div>
              <button
                type="button"
                onClick={onDismissLimitWarning}
                aria-label="Cerrar aviso de límite"
                className="p-1 text-amber-800 hover:bg-amber-100 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-stone-700 leading-relaxed">
              Activa <strong>Plan Hogar ($2.49 USD/mes)</strong> para búsquedas e invenciones ilimitadas, escaneo por foto y menú semanal, o reinicia el límite desde el botón <strong>Test</strong> arriba.
            </p>
            <button
              type="button"
              onClick={onUpgradePlan}
              className="w-full rounded-xl bg-[#F97316] py-2.5 text-xs font-bold text-white hover:bg-[#EA580C] transition-colors min-h-[44px]"
            >
              Probar Plan Hogar ($2.49/mes)
            </button>
          </div>
        )}
      </section>

      {/* Time Filter + Results */}
      <section aria-label="Resultados de recetas" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#1C1917]">
            Mejores recetas{' '}
            <span className="font-mono-num text-xs font-semibold text-stone-500">
              ({topRecipes.length})
            </span>
          </h2>

          <div
            className="flex items-center gap-1 bg-stone-200/70 p-1 rounded-xl"
            role="group"
            aria-label="Filtro por tiempo máximo"
          >
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 10, label: '≤10m' },
                { id: 20, label: '≤20m' },
                { id: 30, label: '≤30m' },
              ] as const
            ).map((tf) => (
              <button
                key={String(tf.id)}
                type="button"
                onClick={() => onChangeTimeFilter(tf.id)}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors min-h-[32px] ${
                  timeFilter === tf.id
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-stone-600 hover:text-[#1C1917]'
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3" data-testid="recipe-results-list">
          {topRecipes.map((item) => {
            const {
              recipe,
              availableIngredients,
              missingIngredients,
              matchPercent,
            } = item;
            const isFav = favorites.includes(recipe.id);

            return (
              <article
                key={recipe.id}
                className="rounded-2xl bg-white p-4 border border-[#E7E5E4] shadow-xs space-y-2.5"
              >
                {/* Unboxed metadata row */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-stone-500 min-w-0 truncate">
                    <span className="font-semibold text-[#10B981]">
                      {recipe.isCustomGenerated ? 'Receta a medida' : recipe.cuisine}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-mono-num">
                      <Clock className="w-3 h-3" />
                      {recipe.timeMinutes} min
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num font-semibold text-[#1C1917]">
                      {matchPercent}% match
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(recipe.id)}
                    aria-label={
                      isFav
                        ? `Quitar ${recipe.title} de favoritas`
                        : `Guardar ${recipe.title} en favoritas`
                    }
                    className={`p-2 rounded-xl -mr-1.5 -mt-1.5 min-h-[40px] min-w-[40px] flex items-center justify-center ${
                      isFav ? 'text-rose-500' : 'text-stone-300 hover:text-stone-500'
                    }`}
                  >
                    <Heart
                      className="w-4 h-4"
                      fill={isFav ? 'currentColor' : 'none'}
                    />
                  </button>
                </div>

                {/* Title + Savings */}
                <button
                  type="button"
                  onClick={() => onSelectRecipe(item)}
                  className="w-full text-left group"
                >
                  <h3 className="text-base font-bold text-[#1C1917] group-hover:text-[#F97316] transition-colors leading-snug">
                    {recipe.title}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[#059669] font-mono-num">
                    Ahorras ~${recipe.savingsUsd.toFixed(2)} USD vs. pedir comida
                  </p>
                </button>

                {/* Ingredients breakdown */}
                <div className="space-y-1 text-xs">
                  {availableIngredients.length > 0 && (
                    <p className="text-[#047857]">
                      <strong>Tienes: </strong>
                      {availableIngredients.join(', ')}
                    </p>
                  )}
                  {missingIngredients.length > 0 && (
                    <p className="text-stone-600">
                      <strong>Falta: </strong>
                      {missingIngredients.join(', ')}
                    </p>
                  )}
                </div>

                {/* Substitution tip */}
                <div className="flex items-start gap-2 pt-2 border-t border-stone-100 text-[11px] text-stone-600">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                  <span>{recipe.substitutionTip}</span>
                </div>

                <div className={recipe.isCustomGenerated ? 'grid grid-cols-2 gap-2' : ''}>
                  <button
                    type="button"
                    onClick={() => onSelectRecipe(item)}
                    className="w-full rounded-xl bg-stone-100 hover:bg-stone-200/80 py-2.5 px-3 text-xs font-bold text-[#1C1917] transition-colors min-h-[42px]"
                  >
                    Ver receta y modo cocina
                  </button>
                  {recipe.isCustomGenerated && (
                    <button
                      type="button"
                      onClick={onInventAnother}
                      data-testid="card-invent-another-btn"
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 hover:bg-amber-100 py-2.5 px-3 text-xs font-bold text-[#C2410C] transition-colors min-h-[42px]"
                    >
                      <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                      <span>Otra idea</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
