export type CuisineStyle =
  | 'Salvadoreña'
  | 'Mexicana / Tex-Mex'
  | 'Italiana Rápida'
  | 'Asiática / Salteados'
  | 'Ligera / Fit';

export type CuisineFilter = CuisineStyle | 'Todas';

export type IngredientCategory =
  | 'Proteínas y Lácteos'
  | 'Verduras y Hierbas'
  | 'Despensa y Básicos';

export type Aisle = 'Verdulería' | 'Lácteos y Carnes' | 'Abarrotes';

export type TimeFilter = 'all' | 10 | 20 | 30;

export type PlanTier = 'free' | 'hogar';

export interface IngredientItem {
  id: string;
  name: string;
  emoji: string;
  category: IngredientCategory;
  aisle: Aisle;
  aliases?: string[];
}

export interface RecipeIngredient {
  name: string;
  /** Base amount for 2 servings (standard base) */
  amountFor2: number;
  unit: string;
  /** Optional display note like "picado fino" */
  prep?: string;
  /** Pantry staple like water/salt that shouldn't penalize match % if missing */
  isBasicPantry?: boolean;
}

export interface NutritionInfo {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface Recipe {
  id: string;
  code: string;
  title: string;
  cuisine: CuisineStyle;
  timeMinutes: number;
  savingsUsd: number;
  deliveryCompareUsd: number;
  ingredients: RecipeIngredient[];
  substitutionTip: string;
  steps: string[];
  nutrition: NutritionInfo;
  isCustomGenerated?: boolean;
}

export interface RankedRecipe {
  recipe: Recipe;
  availableIngredients: string[];
  missingIngredients: string[];
  matchPercent: number;
}

export interface ShoppingItem {
  id: string;
  name: string;
  aisle: Aisle;
  checked: boolean;
  recipeTitle?: string;
}

export type Weekday = 'Lunes' | 'Martes' | 'Miércoles' | 'Jueves' | 'Viernes';
export type MealSlot = 'Almuerzo' | 'Cena';

export type WeeklyPlan = Record<
  Weekday,
  {
    Almuerzo: string | null;
    Cena: string | null;
  }
>;

export interface ScanScenario {
  id: string;
  title: string;
  subtitle: string;
  ingredients: string[];
}

export interface DailySearchUsage {
  date: string;
  count: number;
}
