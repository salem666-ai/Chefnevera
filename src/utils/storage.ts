import type { DailySearchUsage, IngredientItem, PlanTier, ShoppingItem, WeeklyPlan } from '../types/chef';
import { createEmptyWeeklyPlan } from './recipeEngine';

export const STORAGE_KEYS = {
  planTier: 'chefnevera_plan_tier',
  dailyUsage: 'chefnevera_daily_usage',
  favorites: 'chefnevera_favorites',
  shoppingList: 'chefnevera_shopping_list',
  weeklyPlan: 'chefnevera_weekly_plan',
  savingsTotal: 'chefnevera_savings_total',
  cookedCount: 'chefnevera_cooked_count',
  selectedIngredients: 'chefnevera_selected_ingredients',
  customIngredients: 'chefnevera_custom_ingredients',
  searchHistory: 'chefnevera_search_history',
} as const;

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadDailyUsage(): DailySearchUsage {
  const today = getTodayKey();
  const stored = readStorage<DailySearchUsage>(STORAGE_KEYS.dailyUsage, {
    date: today,
    count: 0,
  });
  if (stored.date !== today) {
    return { date: today, count: 0 };
  }
  return stored;
}

export function loadInitialPlanTier(): PlanTier {
  return readStorage<PlanTier>(STORAGE_KEYS.planTier, 'free');
}

export function loadInitialShoppingList(): ShoppingItem[] {
  return readStorage<ShoppingItem[]>(STORAGE_KEYS.shoppingList, []);
}

export function loadInitialWeeklyPlan(): WeeklyPlan {
  return readStorage<WeeklyPlan>(
    STORAGE_KEYS.weeklyPlan,
    createEmptyWeeklyPlan()
  );
}

export function loadInitialCustomIngredients(): IngredientItem[] {
  return readStorage<IngredientItem[]>(STORAGE_KEYS.customIngredients, []);
}
