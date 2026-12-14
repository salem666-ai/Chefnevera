import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  LogIn,
  PiggyBank,
  Refrigerator,
  Shield,
  ShieldAlert,
  ShoppingCart,
  UserCheck,
} from 'lucide-react';
import { AdminPanelModal } from './components/AdminPanelModal';
import { AuthModal } from './components/AuthModal';
import { CookingModeModal } from './components/CookingModeModal';
import { MiRefriView } from './components/MiRefriView';
import { PhotoScanModal } from './components/PhotoScanModal';
import { OfflineIndicator, PWAInstallButton } from './components/PWAHelpers';
import { RecipeDetailModal } from './components/RecipeDetailModal';
import { SavingsPlanView } from './components/SavingsPlanView';
import { ShoppingListView } from './components/ShoppingListView';
import { TesterMenu } from './components/TesterMenu';
import { WeeklyMenuView } from './components/WeeklyMenuView';
import { useAuth } from './context/AuthContext';
import {
  getIngredientAisle,
  inferIngredientMeta,
  TEST_INGREDIENTS,
} from './data/ingredients';
import { RECETAS_DB } from './data/recipes';
import type {
  Aisle,
  CuisineFilter,
  DailySearchUsage,
  IngredientCategory,
  IngredientItem,
  MealSlot,
  PlanTier,
  RankedRecipe,
  Recipe,
  ShoppingItem,
  TimeFilter,
  Weekday,
  WeeklyPlan,
} from './types/chef';
import {
  generateWeeklyMenu,
  inventRecipeFromIngredients,
  rankRecipes,
} from './utils/recipeEngine';
import {
  getTodayKey,
  loadDailyUsage,
  loadInitialCustomIngredients,
  loadInitialPlanTier,
  loadInitialShoppingList,
  loadInitialWeeklyPlan,
  readStorage,
  STORAGE_KEYS,
  writeStorage,
} from './utils/storage';

type AppTab = 'refri' | 'menu' | 'compras' | 'ahorro';

const DAILY_FREE_LIMIT = 3;

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('refri');

  const [planTier, setPlanTier] = useState<PlanTier>(() =>
    loadInitialPlanTier()
  );
  const [dailyUsage, setDailyUsage] = useState<DailySearchUsage>(() =>
    loadDailyUsage()
  );
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.selectedIngredients, [])
  );
  const [customIngredients, setCustomIngredients] = useState<IngredientItem[]>(
    () => loadInitialCustomIngredients()
  );
  const [activeCuisine, setActiveCuisine] =
    useState<CuisineFilter>('Salvadoreña');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('all');

  const [favorites, setFavorites] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.favorites, [])
  );
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>(() =>
    loadInitialShoppingList()
  );
  const [weeklyPlan, setWeeklyPlan] = useState<WeeklyPlan>(() =>
    loadInitialWeeklyPlan()
  );
  const [savingsTotal, setSavingsTotal] = useState<number>(() =>
    readStorage<number>(STORAGE_KEYS.savingsTotal, 0)
  );
  const [cookedCount, setCookedCount] = useState<number>(() =>
    readStorage<number>(STORAGE_KEYS.cookedCount, 0)
  );
  const [searchHistory, setSearchHistory] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.searchHistory, [])
  );

  const { firebaseUser, userRecord, isAdmin, accessStatus } = useAuth();

  const [customRecipe, setCustomRecipe] = useState<RankedRecipe | null>(null);
  const [customVariationIndex, setCustomVariationIndex] = useState(0);
  const [selectedRankedRecipe, setSelectedRankedRecipe] =
    useState<RankedRecipe | null>(null);
  const [cookingRecipe, setCookingRecipe] = useState<Recipe | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [limitWarningOpen, setLimitWarningOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync assigned plan from Firestore when an authorized user signs in
  useEffect(() => {
    if (accessStatus === 'authorized') {
      if (isAdmin) {
        setPlanTier('hogar');
      } else if (userRecord) {
        setPlanTier(userRecord.planTier);
      }
    }
  }, [accessStatus, isAdmin, userRecord]);

  // Reset variation counter when ingredients or cuisine change
  useEffect(() => {
    setCustomVariationIndex(0);
  }, [selectedIngredients, activeCuisine]);

  // Persist to localStorage
  useEffect(() => {
    writeStorage(STORAGE_KEYS.planTier, planTier);
  }, [planTier]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.dailyUsage, dailyUsage);
  }, [dailyUsage]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.selectedIngredients, selectedIngredients);
  }, [selectedIngredients]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.customIngredients, customIngredients);
  }, [customIngredients]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.favorites, favorites);
  }, [favorites]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.shoppingList, shoppingList);
  }, [shoppingList]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.weeklyPlan, weeklyPlan);
  }, [weeklyPlan]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.savingsTotal, savingsTotal);
  }, [savingsTotal]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.cookedCount, cookedCount);
  }, [cookedCount]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.searchHistory, searchHistory);
  }, [searchHistory]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 1800);
  };

  const rankedRecipes = useMemo(
    () =>
      rankRecipes(
        RECETAS_DB,
        selectedIngredients,
        activeCuisine,
        timeFilter
      ),
    [selectedIngredients, activeCuisine, timeFilter]
  );

  const consumeSearchQuota = (historyLabel?: string): boolean => {
    const today = getTodayKey();
    const currentCount = dailyUsage.date === today ? dailyUsage.count : 0;

    if (planTier === 'free' && currentCount >= DAILY_FREE_LIMIT) {
      setLimitWarningOpen(true);
      return false;
    }

    setDailyUsage({ date: today, count: currentCount + 1 });
    setLimitWarningOpen(false);

    if (historyLabel) {
      setSearchHistory((prev) =>
        [historyLabel, ...prev.filter((item) => item !== historyLabel)].slice(
          0,
          8
        )
      );
    }
    return true;
  };

  const handleToggleIngredient = (name: string) => {
    setSelectedIngredients((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const handleAddCustomIngredient = (
    rawName: string,
    preferredCategory?: IngredientCategory
  ) => {
    const trimmed = rawName.trim().replace(/\s+/g, ' ');
    if (!trimmed) return;

    const existingCustom = customIngredients.find(
      (item) => item.name.toLowerCase() === trimmed.toLowerCase()
    );

    if (existingCustom) {
      setSelectedIngredients((prev) =>
        prev.includes(existingCustom.name)
          ? prev
          : [...prev, existingCustom.name]
      );
      showToast(`"${existingCustom.name}" agregado a tu refri`);
      return;
    }

    const newItem = inferIngredientMeta(trimmed, preferredCategory);
    setCustomIngredients((prev) => [newItem, ...prev]);
    setSelectedIngredients((prev) =>
      prev.includes(newItem.name) ? prev : [...prev, newItem.name]
    );
    showToast(`"${newItem.name}" guardado en tu refri`);
  };

  const handleRemoveCustomIngredient = (id: string, name: string) => {
    setCustomIngredients((prev) => prev.filter((item) => item.id !== id));
    setSelectedIngredients((prev) => prev.filter((item) => item !== name));
    showToast(`"${name}" eliminado de tus ingredientes`);
  };

  const handleApplyScannedIngredients = (ingredients: string[]) => {
    setSelectedIngredients((prev) => {
      const merged = new Set([...prev, ...ingredients]);
      return Array.from(merged);
    });
    showToast(`Detectados ${ingredients.length} ingredientes en tu refri`);
  };

  const handleRunManualSearch = (queryLabel?: string) => {
    const allowed = consumeSearchQuota(queryLabel);
    if (!allowed) return;
    const resultsEl = document.querySelector('[data-testid="recipe-results-list"]');
    if (resultsEl) {
      resultsEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    showToast(`Mostrando ${rankedRecipes.length} recetas disponibles`);
  };

  const buildCustomRankedRecipe = (variationIdx: number): RankedRecipe => {
    const generated = inventRecipeFromIngredients(
      selectedIngredients,
      activeCuisine,
      variationIdx
    );
    return {
      recipe: generated,
      availableIngredients:
        selectedIngredients.length > 0
          ? selectedIngredients
          : generated.ingredients.map((i) => i.name),
      missingIngredients: [],
      matchPercent: 100,
    };
  };

  const handleInventRecipe = () => {
    const label =
      selectedIngredients.length > 0
        ? `A medida: ${selectedIngredients.slice(0, 2).join(' + ')}`
        : `A medida (${activeCuisine})`;
    const allowed = consumeSearchQuota(label);
    if (!allowed) return;

    const ranked = buildCustomRankedRecipe(customVariationIndex);
    setCustomRecipe(ranked);
    setSelectedRankedRecipe(ranked);
    setCustomVariationIndex((prev) => prev + 1);
  };

  const handleInventAnother = () => {
    const nextIdx = customVariationIndex;
    const ranked = buildCustomRankedRecipe(nextIdx);
    setCustomRecipe(ranked);
    setSelectedRankedRecipe((prev) =>
      prev?.recipe.isCustomGenerated ? ranked : prev
    );
    setCustomVariationIndex((prev) => prev + 1);
    showToast(`Nueva idea generada (#${nextIdx + 1})`);
  };

  const handleTogglePlan = () => {
    setPlanTier((prev) => {
      const next = prev === 'free' ? 'hogar' : 'free';
      if (next === 'hogar') {
        setLimitWarningOpen(false);
        showToast('Plan Hogar activado: funciones completas desbloqueadas');
      } else {
        showToast('Cambiado a Plan Gratuito');
      }
      return next;
    });
  };

  const handleResetDailyLimit = () => {
    setDailyUsage({ date: getTodayKey(), count: 0 });
    setLimitWarningOpen(false);
    showToast('Límite diario reiniciado (0/3)');
  };

  const handleLoadTestIngredients = () => {
    setSelectedIngredients(TEST_INGREDIENTS);
    setActiveTab('refri');
    showToast('Ingredientes de prueba cargados');
  };

  const handleToggleFavorite = (recipeId: string) => {
    setFavorites((prev) =>
      prev.includes(recipeId)
        ? prev.filter((id) => id !== recipeId)
        : [...prev, recipeId]
    );
  };

  const handleAddMissingToShopping = (
    missing: string[],
    recipeTitle: string
  ): number => {
    let added = 0;
    setShoppingList((prev) => {
      const existingNames = new Set(prev.map((i) => i.name.toLowerCase()));
      const additions: ShoppingItem[] = [];
      for (const name of missing) {
        if (!existingNames.has(name.toLowerCase())) {
          existingNames.add(name.toLowerCase());
          additions.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name,
            aisle: getIngredientAisle(name),
            checked: false,
            recipeTitle,
          });
          added += 1;
        }
      }
      return [...additions, ...prev];
    });
    return added;
  };

  const handleAddShoppingItem = (name: string, aisle: Aisle) => {
    setShoppingList((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name,
        aisle,
        checked: false,
      },
      ...prev,
    ]);
  };

  const handleToggleShoppingItem = (id: string) => {
    setShoppingList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const handleRemoveShoppingItem = (id: string) => {
    setShoppingList((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCheckedShopping = () => {
    setShoppingList((prev) => prev.filter((item) => !item.checked));
  };

  const handleMarkCooked = (recipe: Recipe) => {
    setSavingsTotal((prev) => Number((prev + recipe.savingsUsd).toFixed(2)));
    setCookedCount((prev) => prev + 1);
    showToast(`¡Genial! +$${recipe.savingsUsd.toFixed(2)} USD ahorrados`);
  };

  const handleAutoGenerateWeekly = () => {
    const generated = generateWeeklyMenu(RECETAS_DB, true);
    setWeeklyPlan(generated);
    showToast('Menú semanal Lunes a Viernes generado');
  };

  const handleAssignWeeklySlot = (
    day: Weekday,
    slot: MealSlot,
    recipeId: string | null
  ) => {
    setWeeklyPlan((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [slot]: recipeId,
      },
    }));
  };

  const openRecipeByModel = (recipe: Recipe) => {
    const ranked = rankRecipes([recipe], selectedIngredients, 'Todas', 'all')[0];
    setSelectedRankedRecipe(ranked);
  };

  const pendingShoppingCount = shoppingList.filter((i) => !i.checked).length;

  return (
    <div className="min-h-screen bg-[#F2F0EC] sm:py-4">
      <div className="max-w-[480px] mx-auto min-h-screen sm:min-h-[calc(100vh-2rem)] sm:rounded-3xl bg-[#FAFAF9] shadow-2xl border border-stone-200/80 flex flex-col relative overflow-x-clip">
        {/* Compact Sticky Top Header (52px) */}
        <header className="sticky top-0 z-30 h-[52px] px-3 sm:px-4 bg-[#FAFAF9]/95 backdrop-blur-md border-b border-stone-200/80 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-base sm:text-lg font-extrabold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0">
              Chef<span className="text-[#10B981]">Nevera</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={() => setAdminModalOpen(true)}
                aria-label="Abrir panel administrativo"
                data-testid="header-admin-btn"
                className="inline-flex items-center gap-1 rounded-xl bg-[#1C1917] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
              >
                <Shield className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Admin</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              aria-label={firebaseUser ? 'Mi cuenta' : 'Iniciar sesión'}
              data-testid="header-auth-btn"
              className="inline-flex items-center gap-1 rounded-xl border border-[#E7E5E4] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
            >
              {firebaseUser ? (
                <>
                  <UserCheck className="w-3.5 h-3.5 text-[#10B981]" />
                  <span className="hidden sm:inline">Cuenta</span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>Entrar</span>
                </>
              )}
            </button>

            <PWAInstallButton
              variant="header"
              onInstalled={() =>
                showToast('¡ChefNevera instalada en tu dispositivo!')
              }
            />

            <TesterMenu
              planTier={planTier}
              dailyCount={dailyUsage.count}
              dailyLimit={DAILY_FREE_LIMIT}
              onTogglePlan={handleTogglePlan}
              onResetDailyLimit={handleResetDailyLimit}
              onLoadTestIngredients={handleLoadTestIngredients}
            />
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 px-4 pt-4 pb-24">
          {firebaseUser &&
            (accessStatus === 'unauthorized' ||
              accessStatus === 'suspended') && (
              <div
                role="alert"
                className="mb-4 rounded-2xl bg-amber-50 border border-amber-300 px-3.5 py-3 flex items-center justify-between gap-2.5"
              >
                <div className="flex items-start gap-2 min-w-0">
                  <ShieldAlert className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-950 leading-snug">
                    {accessStatus === 'suspended'
                      ? 'Tu acceso está suspendido por el administrador.'
                      : 'Tu correo aún no ha sido habilitado en el panel de usuarios.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="text-xs font-bold text-[#C2410C] hover:underline whitespace-nowrap shrink-0"
                >
                  Ver cuenta
                </button>
              </div>
            )}
          {activeTab === 'refri' && (
            <MiRefriView
              selectedIngredients={selectedIngredients}
              customIngredients={customIngredients}
              activeCuisine={activeCuisine}
              timeFilter={timeFilter}
              rankedRecipes={rankedRecipes}
              customRecipe={customRecipe}
              favorites={favorites}
              planTier={planTier}
              dailyCount={dailyUsage.count}
              dailyLimit={DAILY_FREE_LIMIT}
              limitWarningOpen={limitWarningOpen}
              onDismissLimitWarning={() => setLimitWarningOpen(false)}
              onToggleIngredient={handleToggleIngredient}
              onAddCustomIngredient={handleAddCustomIngredient}
              onRemoveCustomIngredient={handleRemoveCustomIngredient}
              onClearIngredients={() => {
                setSelectedIngredients([]);
                setCustomRecipe(null);
              }}
              onChangeCuisine={setActiveCuisine}
              onChangeTimeFilter={setTimeFilter}
              onOpenScanner={() => setScannerOpen(true)}
              onRunManualSearch={handleRunManualSearch}
              onInventRecipe={handleInventRecipe}
              onInventAnother={handleInventAnother}
              onSelectRecipe={setSelectedRankedRecipe}
              onToggleFavorite={handleToggleFavorite}
              onUpgradePlan={() => {
                setPlanTier('hogar');
                setLimitWarningOpen(false);
                showToast('Plan Hogar activado');
              }}
            />
          )}

          {activeTab === 'menu' && (
            <WeeklyMenuView
              planTier={planTier}
              weeklyPlan={weeklyPlan}
              onAutoGenerate={handleAutoGenerateWeekly}
              onAssignSlot={handleAssignWeeklySlot}
              onOpenRecipe={openRecipeByModel}
              onUpgradePlan={() => {
                setPlanTier('hogar');
                showToast('Plan Hogar activado');
              }}
            />
          )}

          {activeTab === 'compras' && (
            <ShoppingListView
              items={shoppingList}
              onAddItem={handleAddShoppingItem}
              onToggleItem={handleToggleShoppingItem}
              onRemoveItem={handleRemoveShoppingItem}
              onClearChecked={handleClearCheckedShopping}
            />
          )}

          {activeTab === 'ahorro' && (
            <SavingsPlanView
              planTier={planTier}
              savingsTotal={savingsTotal}
              cookedCount={cookedCount}
              favoriteIds={favorites}
              searchHistory={searchHistory}
              onTogglePlan={handleTogglePlan}
              onOpenRecipe={openRecipeByModel}
              onOpenAuth={() => setAuthModalOpen(true)}
              onOpenAdmin={() => setAdminModalOpen(true)}
            />
          )}

          {/* Discrete Free Plan Footer Banner (non-sticky to preserve viewport space) */}
          {planTier === 'free' && (
            <aside
              aria-label="Promoción Plan Hogar"
              className="mt-6 rounded-2xl bg-stone-100 border border-stone-200 px-4 py-3 flex items-center justify-between gap-3"
            >
              <p className="text-[11px] text-stone-600 leading-snug">
                <strong className="text-[#1C1917]">Plan Gratuito:</strong>{' '}
                desbloquea búsquedas ilimitadas y escaneo por foto por{' '}
                <span className="font-mono-num font-semibold">$2.49/mes</span>.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('ahorro')}
                className="text-xs font-bold text-[#F97316] hover:underline whitespace-nowrap shrink-0 py-1"
              >
                Ver plan
              </button>
            </aside>
          )}
        </main>

        {/* Toast Notification */}
        {toastMessage && (
          <div
            role="status"
            className="fixed top-16 left-1/2 -translate-x-1/2 z-40 pointer-events-none rounded-xl bg-[#1C1917]/95 px-3.5 py-2 text-xs font-semibold text-white shadow-lg whitespace-nowrap"
          >
            {toastMessage}
          </div>
        )}

        <OfflineIndicator />

        {/* Fixed Bottom Navigation (64px) */}
        <nav
          aria-label="Navegación principal"
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-30 h-16 bg-white/95 backdrop-blur-md border-t border-stone-200 grid grid-cols-4 items-center px-1"
        >
          {(
            [
              { id: 'refri', label: 'Mi Refri', Icon: Refrigerator },
              { id: 'menu', label: 'Menú', Icon: CalendarDays },
              {
                id: 'compras',
                label:
                  pendingShoppingCount > 0
                    ? `Compras (${pendingShoppingCount})`
                    : 'Compras',
                Icon: ShoppingCart,
              },
              { id: 'ahorro', label: 'Mi Ahorro', Icon: PiggyBank },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center h-full min-h-[44px] transition-colors ${
                  active
                    ? 'text-[#10B981]'
                    : 'text-stone-500 hover:text-[#1C1917]'
                }`}
              >
                <Icon
                  className="w-5 h-5"
                  strokeWidth={active ? 2.4 : 1.9}
                />
                <span className="text-[11px] font-semibold mt-1 whitespace-nowrap truncate max-w-full px-1">
                  {label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Modals */}
        <PhotoScanModal
          isOpen={scannerOpen}
          planTier={planTier}
          onClose={() => setScannerOpen(false)}
          onApplyIngredients={handleApplyScannedIngredients}
          onUpgradePlan={() => {
            setPlanTier('hogar');
            showToast('Plan Hogar activado');
          }}
        />

        <RecipeDetailModal
          rankedRecipe={selectedRankedRecipe}
          planTier={planTier}
          isFavorite={
            selectedRankedRecipe
              ? favorites.includes(selectedRankedRecipe.recipe.id)
              : false
          }
          onClose={() => setSelectedRankedRecipe(null)}
          onToggleFavorite={handleToggleFavorite}
          onAddMissingToShopping={handleAddMissingToShopping}
          onMarkCooked={handleMarkCooked}
          onStartCookingMode={(recipe) => setCookingRecipe(recipe)}
          onUpgradePlan={() => {
            setPlanTier('hogar');
            showToast('Plan Hogar activado');
          }}
          onInventAnother={handleInventAnother}
        />

        <CookingModeModal
          recipe={cookingRecipe}
          onClose={() => setCookingRecipe(null)}
        />

        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          onOpenAdminPanel={() => setAdminModalOpen(true)}
        />

        <AdminPanelModal
          isOpen={adminModalOpen}
          onClose={() => setAdminModalOpen(false)}
          onNotify={showToast}
        />
      </div>
    </div>
  );
}
