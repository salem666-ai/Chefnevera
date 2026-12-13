import type {
  CuisineFilter,
  CuisineStyle,
  MealSlot,
  RankedRecipe,
  Recipe,
  TimeFilter,
  Weekday,
  WeeklyPlan,
} from '../types/chef';

function normalizeName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const EQUIVALENT_NAMES: Record<string, string[]> = {
  aguacate: ['pepino/aguacate', 'aguacate'],
  'pepino/aguacate': ['aguacate', 'pepino/aguacate'],
  'leche/agua': ['leche/agua', 'avena'],
};

export function ingredientMatchesSelection(
  recipeIngredientName: string,
  selectedSet: Set<string>
): boolean {
  const norm = normalizeName(recipeIngredientName);
  if (selectedSet.has(norm)) return true;
  const alts = EQUIVALENT_NAMES[norm];
  if (alts) {
    return alts.some((alt) => selectedSet.has(normalizeName(alt)));
  }
  return false;
}

export function rankRecipes(
  recipes: Recipe[],
  selectedIngredients: string[],
  cuisineFilter: CuisineFilter,
  timeFilter: TimeFilter
): RankedRecipe[] {
  const selectedSet = new Set(selectedIngredients.map(normalizeName));

  const filtered = recipes.filter((recipe) => {
    const cuisineOk =
      cuisineFilter === 'Todas' || recipe.cuisine === cuisineFilter;
    const timeOk = timeFilter === 'all' || recipe.timeMinutes <= timeFilter;
    return cuisineOk && timeOk;
  });

  const ranked = filtered.map((recipe) => {
    const countable = recipe.ingredients.filter((ing) => !ing.isBasicPantry);
    const availableIngredients: string[] = [];
    const missingIngredients: string[] = [];

    for (const ing of countable) {
      if (ingredientMatchesSelection(ing.name, selectedSet)) {
        availableIngredients.push(ing.name);
      } else {
        missingIngredients.push(ing.name);
      }
    }

    const total = countable.length || 1;
    const matchPercent = Math.round((availableIngredients.length / total) * 100);

    return {
      recipe,
      availableIngredients,
      missingIngredients,
      matchPercent,
    };
  });

  return ranked.sort((a, b) => {
    if (b.matchPercent !== a.matchPercent) {
      return b.matchPercent - a.matchPercent;
    }
    if (a.missingIngredients.length !== b.missingIngredients.length) {
      return a.missingIngredients.length - b.missingIngredients.length;
    }
    return a.recipe.timeMinutes - b.recipe.timeMinutes;
  });
}

export function formatScaledAmount(amountFor2: number, servings: 1 | 2 | 4): string {
  const scaled = (amountFor2 * servings) / 2;
  const rounded = Math.round(scaled * 100) / 100;

  if (Number.isInteger(rounded)) {
    return String(rounded);
  }
  const whole = Math.floor(rounded);
  const frac = rounded - whole;
  if (Math.abs(frac - 0.5) < 0.06) {
    return whole > 0 ? `${whole} ½` : '½';
  }
  if (Math.abs(frac - 0.25) < 0.06) {
    return whole > 0 ? `${whole} ¼` : '¼';
  }
  if (Math.abs(frac - 0.75) < 0.06) {
    return whole > 0 ? `${whole} ¾` : '¾';
  }
  return rounded.toFixed(1).replace(/\.0$/, '');
}

interface StyleProfile {
  cuisine: CuisineStyle;
  titlePrefix: string;
  baseTime: number;
  condiments: string;
  technique: string;
  finish: string;
  substitution: string;
  savings: number;
}

const STYLE_PROFILES: Record<CuisineStyle, StyleProfile> = {
  Salvadoreña: {
    cuisine: 'Salvadoreña',
    titlePrefix: 'Sartén casero salvadoreño',
    baseTime: 15,
    condiments: 'un sofrito rápido de tomate, cebolla, pizca de sal y comino',
    technique: 'sofreír primero los aromáticos a fuego medio y sellar las proteínas hasta dorar',
    finish: 'acompañar con tortillas de maíz calientes o un toque de crema',
    substitution: '¿Te falta crema o queso duro? Usa requesón o un chorrito de leche tibia al final.',
    savings: 7.5,
  },
  'Mexicana / Tex-Mex': {
    cuisine: 'Mexicana / Tex-Mex',
    titlePrefix: 'Salteado Tex-Mex al comal',
    baseTime: 15,
    condiments: 'limón, comino, ajo y un toque picante al gusto',
    technique: 'tostar ligeramente en sartén bien caliente para concentrar sabores',
    finish: 'servir con tortillas calientes, limón fresco y aguacate si tienes a mano',
    substitution: 'Si no tienes tortillas, sirve sobre arroz blanco o pan tostado estilo mollete.',
    savings: 8.5,
  },
  'Italiana Rápida': {
    cuisine: 'Italiana Rápida',
    titlePrefix: 'Trattoria exprés',
    baseTime: 18,
    condiments: 'ajo laminado, aceite, pimienta negra y orégano seco',
    technique: 'perfumar el aceite con ajo sin dorarlo de más e integrar con un chorrito de agua caliente',
    finish: 'espolvorear queso rallado por encima para ligar la salsa',
    substitution: 'El queso duro blando rallado funciona muy bien en lugar de queso parmesano.',
    savings: 9.0,
  },
  'Asiática / Salteados': {
    cuisine: 'Asiática / Salteados',
    titlePrefix: 'Wok rápido de casa',
    baseTime: 14,
    condiments: 'salsa de soya, ajo picado y un toque de pimienta',
    technique: 'saltear a fuego alto en movimientos rápidos para que las verduras queden crocantes',
    finish: 'servir recién salido del sartén con un toque de cebolla picada',
    substitution: '¿Sin salsa de soya? Mezcla salsa inglesa con media cucharadita de azúcar o limón.',
    savings: 8.5,
  },
  'Ligera / Fit': {
    cuisine: 'Ligera / Fit',
    titlePrefix: 'Bowl equilibrado',
    baseTime: 12,
    condiments: 'jugo de limón, pimienta fresca y hierbas secas con mínimo aceite',
    technique: 'cocinar a la plancha o al vapor suave para conservar frescura y nutrientes',
    finish: 'añadir las grasas saludables como aguacate en frío al momento de servir',
    substitution: 'Cambia proteínas entre huevo, atún o pollo según lo que tengas abierto.',
    savings: 8.0,
  },
};

export function inventRecipeFromIngredients(
  selectedIngredients: string[],
  activeCuisine: CuisineFilter
): Recipe {
  const targetCuisine: CuisineStyle =
    activeCuisine === 'Todas' ? 'Salvadoreña' : activeCuisine;
  const profile = STYLE_PROFILES[targetCuisine];

  const cleanList = selectedIngredients.length > 0
    ? selectedIngredients.slice(0, 6)
    : ['Huevos', 'Tomate', 'Cebolla'];

  const highlight = cleanList.slice(0, 3).join(', ');
  const mainProteins = cleanList.filter((n) =>
    /huevo|pollo|carne|atún|salchicha|jamón|frijol|queso|quesillo|requesón/i.test(n)
  );
  const carbs = cleanList.filter((n) =>
    /arroz|tortilla|pan|pasta|papa|plátano|guineo|avena/i.test(n)
  );
  const veggies = cleanList.filter(
    (n) => !mainProteins.includes(n) && !carbs.includes(n)
  );

  const timeMinutes = Math.min(28, Math.max(10, profile.baseTime + (cleanList.length > 4 ? 3 : 0)));

  const ingredients = cleanList.map((name) => {
    const lower = name.toLowerCase();
    if (lower.includes('huevo')) return { name, amountFor2: 3, unit: 'unidades' };
    if (lower.includes('pollo') || lower.includes('carne')) return { name, amountFor2: 200, unit: 'g', prep: 'en trozos pequeños' };
    if (lower.includes('atún')) return { name, amountFor2: 2, unit: 'latas', prep: 'escurridas' };
    if (lower.includes('tortilla')) return { name, amountFor2: 4, unit: 'unidades' };
    if (lower.includes('arroz') || lower.includes('frijol')) return { name, amountFor2: 1, unit: 'taza' };
    if (lower.includes('queso') || lower.includes('quesillo')) return { name, amountFor2: 75, unit: 'g' };
    if (lower.includes('crema') || lower.includes('salsa')) return { name, amountFor2: 3, unit: 'cdas' };
    if (lower.includes('pasta')) return { name, amountFor2: 160, unit: 'g' };
    return { name, amountFor2: 1.5, unit: 'unidades', prep: 'listas para cocinar' };
  });

  const step1 = veggies.length > 0
    ? `Lava y pica ${veggies.join(', ')} en trozos medianos para que se cocinen parejo.`
    : `Alista tus ingredientes (${cleanList.join(', ')}) junto a la estufa para trabajar en menos de ${timeMinutes} minutos.`;

  const step2 = `Calienta una sartén amplia a fuego medio con una cucharadita de aceite y prepara ${profile.condiments}.`;

  const step3 = mainProteins.length > 0
    ? `Agrega ${mainProteins.join(' y ')} aplicando la técnica de ${profile.technique} durante 5 a 7 minutos.`
    : `Integra los ingredientes principales aplicando la técnica de ${profile.technique} por 5 minutos.`;

  const step4 = carbs.length > 0
    ? `Combina o acompaña con ${carbs.join(' y ')} tibios para que absorban el jugo del sartén.`
    : `Ajusta el punto de sal y cocina 2 minutos adicionales tapado para concentrar aromas.`;

  const step5 = `Sirve caliente al instante; te sugerimos ${profile.finish}.`;

  return {
    id: `custom-${Date.now()}`,
    code: 'CHEF-IA',
    title: `${profile.titlePrefix} con ${highlight}`,
    cuisine: targetCuisine,
    timeMinutes,
    savingsUsd: profile.savings,
    deliveryCompareUsd: Number((profile.savings + 2.5).toFixed(2)),
    ingredients,
    substitutionTip: profile.substitution,
    steps: [step1, step2, step3, step4, step5],
    nutrition: {
      calories: 360 + cleanList.length * 25,
      proteinG: mainProteins.length > 0 ? 24 : 12,
      carbsG: carbs.length > 0 ? 42 : 18,
      fatG: 15,
    },
    isCustomGenerated: true,
  };
}

export const WEEKDAYS: Weekday[] = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
];

export const MEAL_SLOTS: MealSlot[] = ['Almuerzo', 'Cena'];

export function createEmptyWeeklyPlan(): WeeklyPlan {
  return {
    Lunes: { Almuerzo: null, Cena: null },
    Martes: { Almuerzo: null, Cena: null },
    Miércoles: { Almuerzo: null, Cena: null },
    Jueves: { Almuerzo: null, Cena: null },
    Viernes: { Almuerzo: null, Cena: null },
  };
}

export function generateWeeklyMenu(
  recipes: Recipe[],
  preferSalvadoran = true
): WeeklyPlan {
  const pool = preferSalvadoran
    ? [
        ...recipes.filter((r) => r.cuisine === 'Salvadoreña'),
        ...recipes.filter((r) => r.cuisine !== 'Salvadoreña'),
      ]
    : [...recipes];

  const lunchPool = pool.filter((r) => r.timeMinutes >= 15);
  const dinnerPool = pool.filter((r) => r.timeMinutes <= 18);

  const plan = createEmptyWeeklyPlan();
  const used = new Set<string>();

  WEEKDAYS.forEach((day, idx) => {
    const lunchCandidate =
      lunchPool.find((r) => !used.has(r.id)) ??
      pool[(idx * 2) % pool.length];
    if (lunchCandidate) {
      plan[day].Almuerzo = lunchCandidate.id;
      used.add(lunchCandidate.id);
    }

    const dinnerCandidate =
      dinnerPool.find((r) => !used.has(r.id)) ??
      pool[(idx * 2 + 1) % pool.length];
    if (dinnerCandidate) {
      plan[day].Cena = dinnerCandidate.id;
      used.add(dinnerCandidate.id);
    }
  });

  return plan;
}

export function calculateWeeklySavings(
  plan: WeeklyPlan,
  recipes: Recipe[]
): { plannedCount: number; totalSavingsUsd: number } {
  const byId = new Map(recipes.map((r) => [r.id, r]));
  let plannedCount = 0;
  let totalSavingsUsd = 0;

  for (const day of WEEKDAYS) {
    for (const slot of MEAL_SLOTS) {
      const id = plan[day][slot];
      if (id) {
        const found = byId.get(id);
        if (found) {
          plannedCount += 1;
          totalSavingsUsd += found.savingsUsd;
        }
      }
    }
  }

  return {
    plannedCount,
    totalSavingsUsd: Number(totalSavingsUsd.toFixed(2)),
  };
}
