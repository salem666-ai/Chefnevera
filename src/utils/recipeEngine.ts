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
    titlePrefix: 'Cacerolada salvadoreña',
    baseTime: 15,
    condiments: 'un sofrito casero de tomate, cebolla, pizca de sal, comino o consomé',
    technique: 'sofreír primero los olores a fuego medio y dorar parejo en cacerola',
    finish: 'acompañar con tortillas calientitas de comal, cuajada o cremita salvadoreña',
    substitution: '¿Sin crema o queso duro? Usá cuajada fresca, requesón o un chorrito de leche tibia al final.',
    savings: 7.5,
  },
  'Mexicana / Tex-Mex': {
    cuisine: 'Mexicana / Tex-Mex',
    titlePrefix: 'Salteado Tex-Mex al comal',
    baseTime: 15,
    condiments: 'jugo de limón, comino, ajo picado y un toque picante al gusto',
    technique: 'dorar rapidito en cacerola bien caliente para concentrar el sabor',
    finish: 'servir con tortillas calientitas, chirmol de tomate y lascas de aguacate',
    substitution: 'Si no tenés tortillas, servilo sobre arroz blanco o pan francés tostadito.',
    savings: 8.5,
  },
  'Italiana Rápida': {
    cuisine: 'Italiana Rápida',
    titlePrefix: 'Trattoria exprés en casa',
    baseTime: 18,
    condiments: 'ajo en lasquitas, chorrito de aceite, pimienta negra y orégano seco',
    technique: 'sofreír despacito el ajo sin quemarlo e integrar con un poquito de agua caliente',
    finish: 'espolvorear queso duro rallado encima para espesar la salsita',
    substitution: 'El queso duro blando bien rallado reemplaza súper bien al parmesano.',
    savings: 9.0,
  },
  'Asiática / Salteados': {
    cuisine: 'Asiática / Salteados',
    titlePrefix: 'Salteado oriental de cacerola',
    baseTime: 14,
    condiments: 'salsa de soya, ajo picadito y un toque de pimienta',
    technique: 'saltear a fuego vivo moviendo rápido para que las verduras queden tronadoras',
    finish: 'servir recién bajado del fuego con cebollita picada encima',
    substitution: '¿Se te acabó la salsa de soya? Usá salsa inglesa (Perrins) con unas gotitas de limón.',
    savings: 8.5,
  },
  'Ligera / Fit': {
    cuisine: 'Ligera / Fit',
    titlePrefix: 'Plato ligero y rendidor',
    baseTime: 12,
    condiments: 'jugo de limón, pimienta fresca y hierbitas con apenas unas gotas de aceite',
    technique: 'cocinar a la plancha o sudado a fuego mansito para cuidar la frescura',
    finish: 'sumar el aguacate o las hierbas frescas ya fuera del fuego',
    substitution: 'Podés rotar la proteína entre huevo, atún, pollo o cuajada según lo que haya en la refri.',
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
    /huevo|pollo|carne|res|cerdo|chicharr|chorizo|longaniza|at[uú]n|sardina|camar|pescado|salchicha|jam[oó]n|frijol|queso|cuajada|quesillo|reques[oó]n/i.test(
      n
    )
  );
  const carbs = cleanList.filter((n) =>
    /arroz|tortilla|pan|pasta|papa|yuca|pl[aá]tano|guineo|avena|elote|masa/i.test(
      n
    )
  );
  const veggies = cleanList.filter(
    (n) => !mainProteins.includes(n) && !carbs.includes(n)
  );

  const timeMinutes = Math.min(28, Math.max(10, profile.baseTime + (cleanList.length > 4 ? 3 : 0)));

  const ingredients = cleanList.map((name) => {
    const lower = name.toLowerCase();
    if (lower.includes('huevo')) return { name, amountFor2: 3, unit: 'unidades' };
    if (/pollo|carne|chicharr|chorizo|cerdo|res/.test(lower))
      return { name, amountFor2: 200, unit: 'g', prep: 'en trocitos' };
    if (lower.includes('atún')) return { name, amountFor2: 2, unit: 'latas', prep: 'bien escurridas' };
    if (lower.includes('tortilla')) return { name, amountFor2: 4, unit: 'unidades', prep: 'calientitas' };
    if (lower.includes('arroz') || lower.includes('frijol')) return { name, amountFor2: 1, unit: 'taza' };
    if (/queso|quesillo|cuajada/.test(lower)) return { name, amountFor2: 75, unit: 'g', prep: 'boronado o en lascas' };
    if (lower.includes('crema') || lower.includes('salsa')) return { name, amountFor2: 3, unit: 'cdas' };
    if (lower.includes('pasta')) return { name, amountFor2: 160, unit: 'g' };
    if (/chipil|mora|loroco|cilantro|espinaca|berro/.test(lower))
      return { name, amountFor2: 1, unit: 'taza', prep: 'bien lavadas y deshojadas' };
    return { name, amountFor2: 1.5, unit: 'unidades', prep: 'listas para sofreír' };
  });

  const step1 = veggies.length > 0
    ? `Lavá y picá ${veggies.join(', ')} en trocitos parejos en un huacalito para que se cocinen rapidito.`
    : `Alistá ${cleanList.join(', ')} junto a la cocina para sacar el plato en menos de ${timeMinutes} minutos.`;

  const step2 = `Calentá una cacerola amplia a fuego medio con un chorrito de aceite y armá ${profile.condiments}.`;

  const step3 = mainProteins.length > 0
    ? `Echá ${mainProteins.join(' y ')} aplicando la técnica de ${profile.technique} durante 5 a 7 minutos.`
    : `Integrá los ingredientes en la cacerola aplicando la técnica de ${profile.technique} por unos 5 minutos.`;

  const step4 = carbs.length > 0
    ? `Sumá o serví con ${carbs.join(' y ')} bien calientitos para que agarren todo el juguito de la cacerola.`
    : `Probá de sal, tapá la cacerola y dejá sudar 2 minutos a fuego mansito para que se junten los sabores.`;

  const step5 = `Serví bien caliente al momento; te recomendamos ${profile.finish}.`;

  return {
    id: `custom-${Date.now()}`,
    code: 'CHEF-SV',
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
