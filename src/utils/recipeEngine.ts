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
  condiments: string[];
  finishes: string[];
  substitution: string;
  savings: number;
  preferredFormats: DishFormatId[];
}

type DishFormatId =
  | 'entomatada'
  | 'sudado'
  | 'revuelto'
  | 'sopita'
  | 'tortitas'
  | 'tostadas'
  | 'casamiento'
  | 'salteado'
  | 'pasta'
  | 'fresco';

const STYLE_PROFILES: Record<CuisineStyle, StyleProfile> = {
  Salvadoreña: {
    cuisine: 'Salvadoreña',
    condiments: [
      'un sofrito casero de tomate, cebolla, pizca de sal y comino',
      'recaudo picadito de tomate, chile verde, ajo y un toque de consomé',
      'sofrito de cebollita, ajo machacado y unas gotitas de salsa inglesa (Perrins)',
    ],
    finishes: [
      'acompañar con tortillas calientitas de comal, cuajada fresca o cremita salvadoreña',
      'servir con un chorrito de crema salvadoreña y queso duro blando boronado encima',
      'ponerle curtido o chirmol fresco al lado con tortillas tostadas en comal',
    ],
    substitution:
      '¿Sin crema o queso duro? Usá cuajada fresca, requesón o un chorrito de leche tibia al final.',
    savings: 7.5,
    preferredFormats: [
      'entomatada',
      'revuelto',
      'sudado',
      'sopita',
      'tortitas',
      'tostadas',
      'casamiento',
      'fresco',
    ],
  },
  'Mexicana / Tex-Mex': {
    cuisine: 'Mexicana / Tex-Mex',
    condiments: [
      'sofrito de ajo, comino, jugo de limón y un toque picante al gusto',
      'cebollita morada o blanca bien dorada con chile verde, pimienta y orégano',
      'sofrito de tomate asado en cacerola con comino y chorrito de limón',
    ],
    finishes: [
      'servir con tortillas calientitas, chirmol de tomate y lascas de aguacate',
      'coronar con quesillo derretido, limón fresco y chilito al gusto',
      'acompañar con tostadas crujientes y frijoles molidos calientes',
    ],
    substitution:
      'Si no tenés tortillas, servilo sobre arroz blanco calientito o pan francés tostado en comal.',
    savings: 8.5,
    preferredFormats: [
      'tostadas',
      'salteado',
      'revuelto',
      'entomatada',
      'casamiento',
      'sopita',
      'fresco',
    ],
  },
  'Italiana Rápida': {
    cuisine: 'Italiana Rápida',
    condiments: [
      'ajo en lasquitas, chorrito de aceite, pimienta negra y orégano seco',
      'salsita rápida de tomate majado con ajo, pizca de azúcar y albahaca u orégano',
      'sofrito suave de mantequilla o aceite con ajo dorado y un chorrito de crema',
    ],
    finishes: [
      'espolvorear queso duro rallado encima para espesar la salsita',
      'terminar con pimienta negra recién molida y un hilo de aceite',
      'servir con pan francés tostado al ajo en cacerola',
    ],
    substitution:
      'El queso duro blando bien rallado reemplaza súper bien al parmesano.',
    savings: 9.0,
    preferredFormats: [
      'pasta',
      'entomatada',
      'salteado',
      'sudado',
      'tortitas',
      'fresco',
    ],
  },
  'Asiática / Salteados': {
    cuisine: 'Asiática / Salteados',
    condiments: [
      'salsa de soya, ajo picadito y un toque de pimienta negra',
      'sofrito aromático de ajo, cebolla en tiritas, salsa de soya y una pizca de azúcar',
      'chorrito de salsa de soya con limón y cebollín o cebolla picada',
    ],
    finishes: [
      'servir recién bajado del fuego con cebollita picada encima',
      'acompañar sobre arroz blanco humeante con unas gotas extra de soya',
      'terminar con un toque de limón fresco y zanahoria rallada crujiente',
    ],
    substitution:
      '¿Se te acabó la salsa de soya? Usá salsa inglesa (Perrins) con unas gotitas de limón.',
    savings: 8.5,
    preferredFormats: [
      'salteado',
      'casamiento',
      'sopita',
      'pasta',
      'tortitas',
      'fresco',
    ],
  },
  'Ligera / Fit': {
    cuisine: 'Ligera / Fit',
    condiments: [
      'jugo de limón, pimienta fresca y hierbitas con apenas unas gotas de aceite',
      'ajo picado, orégano, limón y un toque de sal sin exceso de grasa',
      'recaudo fresco de tomate y cebolla cocinado en su propio juguito',
    ],
    finishes: [
      'sumar aguacate en lascas o hierbitas frescas ya fuera del fuego',
      'exprimir medio limón justo antes de servir para levantar el sabor',
      'acompañar con repollo rallado finito o rodajas de tomate con sal y limón',
    ],
    substitution:
      'Podés rotar la proteína entre huevo, atún, pechuga de pollo o cuajada según lo que haya en la refri.',
    savings: 8.0,
    preferredFormats: [
      'fresco',
      'sudado',
      'salteado',
      'sopita',
      'revuelto',
      'tostadas',
    ],
  },
};

interface DishArchetype {
  id: DishFormatId;
  buildTitle: (highlight: string, cuisine: CuisineStyle) => string;
  baseTime: number;
  buildSteps: (ctx: {
    cleanList: string[];
    proteins: string[];
    carbs: string[];
    veggies: string[];
    condiment: string;
    finish: string;
    timeMinutes: number;
  }) => string[];
}

const DISH_ARCHETYPES: Record<DishFormatId, DishArchetype> = {
  entomatada: {
    id: 'entomatada',
    buildTitle: (h, c) =>
      c === 'Salvadoreña'
        ? `Guisado en entomatada con ${h}`
        : `Cacerolada en salsa casera con ${h}`,
    baseTime: 16,
    buildSteps: ({ cleanList, proteins, carbs, veggies, condiment, finish }) => [
      `Lavá y picá ${veggies.length > 0 ? veggies.join(', ') : cleanList.join(', ')} en trocitos parejos dentro de un huacalito.`,
      `Calentá una cacerola a fuego medio con un chorrito de aceite y sofreí ${condiment} por 3 minutos hasta que suelte juguito.`,
      `Echá ${proteins.length > 0 ? proteins.join(' y ') : cleanList.slice(0, 2).join(' y ')} en la cacerola, revolvé bien para que se cubran del recaudo y cociná 6 minutos.`,
      carbs.length > 0
        ? `Tapá a fuego mansito 2 minutos y serví acompañado de ${carbs.join(' y ')} bien calientitos.`
        : 'Agregá 3 cucharadas de agua tibia, tapá la cacerola y dejá sudar 3 minutos a fuego mansito hasta que espese la salsita.',
      `Probá de sal y serví humeante; te recomendamos ${finish}.`,
    ],
  },
  revuelto: {
    id: 'revuelto',
    buildTitle: (h) => `Picado revuelto al comal con ${h}`,
    baseTime: 12,
    buildSteps: ({ cleanList, proteins, carbs, veggies, condiment, finish }) => [
      `Alistá en un huacalito ${cleanList.join(', ')} bien picados para que se cocinen parejo.`,
      `Calentá una cacerola antiadherente a fuego medio y sofreí ${condiment} por 2 minutos${veggies.length > 0 ? ` junto con ${veggies.join(', ')}` : ''}.`,
      `Agregá ${proteins.length > 0 ? proteins.join(' y ') : cleanList[0]} y mové con cuchara de madera de afuera hacia adentro para que quede jugoso y no reseco.`,
      carbs.length > 0
        ? `Mientras cuaja el revuelto, calentá ${carbs.join(' y ')} en el comal para servir todo al mismo tiempo.`
        : 'Bajá a fuego mansito 1 minuto, rectificá la sal y retirá apenas esté en su punto.',
      `Serví recién hecho al plato; te queda de toque ${finish}.`,
    ],
  },
  sudado: {
    id: 'sudado',
    buildTitle: (h) => `Sudado casero a fuego mansito con ${h}`,
    baseTime: 18,
    buildSteps: ({ cleanList, proteins, carbs, veggies, condiment, finish }) => [
      `Lavá bien y partí en cubos medianos ${veggies.length > 0 ? veggies.join(', ') : cleanList.join(', ')} en un huacalito.`,
      `En una cacerola con tapadera, calentá un poquito de aceite y sofreí ${condiment} durante 2 minutos.`,
      `Sumá ${cleanList.join(', ')} con ¼ de taza de agua, tapá bien y dejá sudar a fuego mansito por 8 a 10 minutos sin destapar mucho.`,
      proteins.length > 0
        ? `Cuando esté tiernito, incorporá ${proteins.join(' y ')} y mové suave para que todo agarre el sabor del sudado.`
        : 'Destapá al final para que reduzca un poquito el caldito y concentrés el sabor.',
      `Serví bien caliente${carbs.length > 0 ? ` con ${carbs.join(' y ')}` : ''}; podés ${finish}.`,
    ],
  },
  sopita: {
    id: 'sopita',
    buildTitle: (h) => `Sopita casera exprés de ${h}`,
    baseTime: 20,
    buildSteps: ({ cleanList, proteins, carbs, veggies, condiment, finish }) => [
      `Lavá, deshojá o picá en trozos pequeños ${veggies.length > 0 ? veggies.join(', ') : cleanList.join(', ')} para que hiervan rápido.`,
      `En una ollita a fuego medio, sofreí ${condiment} por 2 minutos para darle base de sabor al caldo.`,
      `Verté 3 tazas de agua caliente y echá ${carbs.length > 0 ? carbs.join(', ') : cleanList.slice(0, 2).join(', ')} dejando hervir 8 minutos.`,
      `Incorporá ${proteins.length > 0 ? proteins.join(' y ') : cleanList.slice(-2).join(' y ')} y dejá hervir 4 minutos más a fuego mansito hasta que todo esté bien cocido.`,
      `Rectificá de sal y serví en plato hondo con unas gotas de limón; te va súper bien ${finish}.`,
    ],
  },
  tortitas: {
    id: 'tortitas',
    buildTitle: (h) => `Tortitas doradas de cacerola con ${h}`,
    baseTime: 18,
    buildSteps: ({ cleanList, proteins, carbs, veggies, condiment, finish }) => [
      `Picá finito o majá en un huacalito ${cleanList.join(', ')} hasta armar una mezcla manejable.`,
      `Sazoná la mezcla con sal, pimienta y un toque de ${condiment}${proteins.length > 0 ? ` integrando bien ${proteins.join(' y ')}` : ''}.`,
      `Formá tortitas del tamaño de la palma con las manos ligeramente humedecidas.`,
      `Calentá una cacerola con un poquito de aceite a fuego medio y dorá las tortitas 3 minutos por cada lado hasta que queden crujientes por fuera.`,
      `Escurrilas en servilleta y servilas calientes${veggies.length > 0 || carbs.length > 0 ? '' : ''}; te recomendamos ${finish}.`,
    ],
  },
  tostadas: {
    id: 'tostadas',
    buildTitle: (h) => `Tostadas o panes rellenos con ${h}`,
    baseTime: 12,
    buildSteps: ({ cleanList, proteins, carbs, veggies, condiment, finish }) => [
      `Picá en cuadritos chiquitos ${veggies.length > 0 ? veggies.join(', ') : cleanList.slice(0, 2).join(', ')} en un huacalito para armar un relleno fresco.`,
      `En una cacerola caliente, salteá rápido ${proteins.length > 0 ? proteins.join(' y ') : cleanList[0]} con ${condiment} durante 4 minutos.`,
      `Tostá en el comal ${carbs.length > 0 ? carbs.join(' o ') : 'tus tortillas o pan francés'} hasta que queden doraditos y firmes.`,
      `Armá cada porción colocando la base caliente primero y coronando con el picado fresco encima.`,
      `Serví de inmediato para que no se aguaden; te recomendamos ${finish}.`,
    ],
  },
  casamiento: {
    id: 'casamiento',
    buildTitle: (h, c) =>
      c === 'Salvadoreña'
        ? `Casamiento o arroz frito casero con ${h}`
        : `Arroz salteado exprés con ${h}`,
    baseTime: 15,
    buildSteps: ({ cleanList, proteins, carbs, veggies, condiment, finish }) => [
      `Alistá en un huacalito ${cleanList.join(', ')} bien escurridos y cortados en trocitos parejos.`,
      `Calentá una cacerola amplia a fuego medio-alto y sofreí ${condiment} por 2 minutos hasta que huela rico.`,
      `Dorá primero ${proteins.length > 0 ? proteins.join(' y ') : veggies.join(', ') || cleanList[0]} durante 4 minutos moviendo seguido.`,
      `Sumá ${carbs.length > 0 ? carbs.join(' y ') : 'el arroz o frijolitos'} y freí 4 minutos más raspando el fondo para que agarre ese tostadito sabroso.`,
      `Bajá del fuego, rectificá sal y serví caliente; queda excelente ${finish}.`,
    ],
  },
  salteado: {
    id: 'salteado',
    buildTitle: (h, c) =>
      c === 'Asiática / Salteados'
        ? `Salteado oriental de cacerola con ${h}`
        : `Salteado rápido de cacerola con ${h}`,
    baseTime: 14,
    buildSteps: ({ cleanList, proteins, carbs, veggies, condiment, finish }) => [
      `Cortá en tiritas delgadas ${veggies.length > 0 ? veggies.join(', ') : cleanList.join(', ')} para que se cocinen en pocos minutos.`,
      `Calentá bien la cacerola a fuego vivo con un chorrito de aceite y dorá ${proteins.length > 0 ? proteins.join(' y ') : cleanList[0]} por 4 minutos.`,
      `Agregá las verduras y ${condiment}, salteando rápido durante 3 minutos para que queden tronadoras y jugosas.`,
      carbs.length > 0
        ? `Integrá o acompañá con ${carbs.join(' y ')} caliente para un plato completo y rendidor.`
        : 'Mezclá 1 minuto más a fuego medio para glasear parejo y apagá el fuego.',
      `Serví de una vez bien caliente; te sugerimos ${finish}.`,
    ],
  },
  pasta: {
    id: 'pasta',
    buildTitle: (h) => `Espagueti o pasta exprés con ${h}`,
    baseTime: 18,
    buildSteps: ({ cleanList, proteins, veggies, condiment, finish }) => [
      `Poné a hervir agua con sal en una ollita y cociná la pasta al dente (8 a 10 minutos); reservá ½ taza del agua de cocción.`,
      `Mientras hierve, calentá una cacerola aparte y prepará ${condiment}.`,
      `Salteá ${[...proteins, ...veggies].filter((x) => !/pasta|espagueti/i.test(x)).join(', ') || cleanList.join(', ')} por 5 minutos hasta dorar ligero.`,
      `Volcá la pasta escurrida directo a la cacerola junto con un chorrito del agua reservada y mezclá fuerte 2 minutos para crear salsita cremosa.`,
      `Serví recién salida de la cacerola; te recomendamos ${finish}.`,
    ],
  },
  fresco: {
    id: 'fresco',
    buildTitle: (h, c) =>
      c === 'Salvadoreña'
        ? `Salpicón fresco de la casa con ${h}`
        : `Plato ligero y fresco con ${h}`,
    baseTime: 11,
    buildSteps: ({ cleanList, proteins, carbs, veggies, condiment, finish }) => [
      `Picá bien menudito ${veggies.length > 0 ? veggies.join(', ') : cleanList.join(', ')} dentro de un huacalito limpio.`,
      proteins.length > 0
        ? `Si ${proteins.join(' o ')} necesita cocción, sellalo rápido a la plancha 5 minutos y deshebralo o cortalo en cuadritos.`
        : `Escurrí bien todos los ingredientes para que el plato quede ligero y crujiente.`,
      `Mezclá todo en el huacalito aderezando con ${condiment}.`,
      `Dejá reposar 3 minutos para que los ingredientes absorban el limoncito y la sazón.`,
      `Serví fresco${carbs.length > 0 ? ` junto con ${carbs.join(' y ')}` : ''}; te recomendamos ${finish}.`,
    ],
  },
};

function selectRankedFormats(
  cleanList: string[],
  profile: StyleProfile
): DishFormatId[] {
  const joined = cleanList.join(' ').toLowerCase();
  const boosted: DishFormatId[] = [];

  if (/pasta|espagueti|codito|fideo/.test(joined)) boosted.push('pasta');
  if (/huevo/.test(joined)) boosted.push('revuelto');
  if (/arroz|frijol/.test(joined)) boosted.push('casamiento');
  if (/tortilla|pan franc|tostada|aguacate/.test(joined)) boosted.push('tostadas');
  if (/chipil|mora|pollo|papa|g[uü]isquil|ayote/.test(joined)) boosted.push('sopita');
  if (/tomate|chile verde|salchicha|carne|pollo/.test(joined)) boosted.push('entomatada');
  if (/pipi[aá]n|g[uü]isquil|ejote|repollo|zanahoria|yuca/.test(joined)) boosted.push('sudado');
  if (/pl[aá]tano|at[uú]n|papa|reques[oó]n|queso/.test(joined)) boosted.push('tortitas');
  if (/soya|inglesa|zanahoria|repollo/.test(joined)) boosted.push('salteado');
  if (/lim[oó]n|aguacate|at[uú]n|repollo|pepino/.test(joined)) boosted.push('fresco');

  const ordered: DishFormatId[] = [];
  const pushUnique = (id: DishFormatId) => {
    if (!ordered.includes(id)) ordered.push(id);
  };

  // Start with formats that match BOTH the chosen cuisine and selected ingredients
  for (const id of profile.preferredFormats) {
    if (boosted.includes(id)) pushUnique(id);
  }
  for (const id of profile.preferredFormats) {
    pushUnique(id);
  }
  for (const id of boosted) {
    pushUnique(id);
  }
  const allFormats: DishFormatId[] = [
    'entomatada',
    'revuelto',
    'sudado',
    'sopita',
    'tortitas',
    'tostadas',
    'casamiento',
    'salteado',
    'pasta',
    'fresco',
  ];
  for (const id of allFormats) {
    pushUnique(id);
  }

  return ordered;
}

export function inventRecipeFromIngredients(
  selectedIngredients: string[],
  activeCuisine: CuisineFilter,
  variationIndex = 0
): Recipe {
  const targetCuisine: CuisineStyle =
    activeCuisine === 'Todas' ? 'Salvadoreña' : activeCuisine;
  const profile = STYLE_PROFILES[targetCuisine];

  const cleanList =
    selectedIngredients.length > 0
      ? selectedIngredients.slice(0, 6)
      : ['Huevos', 'Tomate', 'Cebolla'];

  const safeVariation = Math.max(0, Math.floor(variationIndex));
  const formats = selectRankedFormats(cleanList, profile);
  const chosenFormatId = formats[safeVariation % formats.length];
  const archetype = DISH_ARCHETYPES[chosenFormatId];

  const condiment =
    profile.condiments[safeVariation % profile.condiments.length];
  const finish =
    profile.finishes[
      (safeVariation + Math.floor(safeVariation / formats.length)) %
        profile.finishes.length
    ];

  const highlight = cleanList.slice(0, 3).join(', ');
  const mainProteins = cleanList.filter((n) =>
    /huevo|pollo|carne|res|cerdo|chicharr|chorizo|longaniza|at[uú]n|sardina|camar|pescado|salchicha|jam[oó]n|frijol|queso|cuajada|quesillo|reques[oó]n/i.test(
      n
    )
  );
  const carbs = cleanList.filter((n) =>
    /arroz|tortilla|pan|pasta|espagueti|papa|yuca|pl[aá]tano|guineo|avena|elote|masa/i.test(
      n
    )
  );
  const veggies = cleanList.filter(
    (n) => !mainProteins.includes(n) && !carbs.includes(n)
  );

  const timeMinutes = Math.min(
    28,
    Math.max(10, archetype.baseTime + (cleanList.length > 4 ? 3 : 0))
  );

  const ingredients = cleanList.map((name) => {
    const lower = name.toLowerCase();
    if (lower.includes('huevo')) return { name, amountFor2: 3, unit: 'unidades' };
    if (/pollo|carne|chicharr|chorizo|cerdo|res/.test(lower))
      return { name, amountFor2: 200, unit: 'g', prep: 'en trocitos' };
    if (lower.includes('atún'))
      return { name, amountFor2: 2, unit: 'latas', prep: 'bien escurridas' };
    if (lower.includes('tortilla'))
      return { name, amountFor2: 4, unit: 'unidades', prep: 'calientitas' };
    if (lower.includes('arroz') || lower.includes('frijol'))
      return { name, amountFor2: 1, unit: 'taza' };
    if (/queso|quesillo|cuajada/.test(lower))
      return { name, amountFor2: 75, unit: 'g', prep: 'boronado o en lascas' };
    if (lower.includes('crema') || lower.includes('salsa'))
      return { name, amountFor2: 3, unit: 'cdas' };
    if (lower.includes('pasta') || lower.includes('espagueti'))
      return { name, amountFor2: 160, unit: 'g' };
    if (/chipil|mora|loroco|cilantro|espinaca|berro/.test(lower))
      return {
        name,
        amountFor2: 1,
        unit: 'taza',
        prep: 'bien lavadas y deshojadas',
      };
    return { name, amountFor2: 1.5, unit: 'unidades', prep: 'picado parejo' };
  });

  const steps = archetype.buildSteps({
    cleanList,
    proteins: mainProteins,
    carbs,
    veggies,
    condiment,
    finish,
    timeMinutes,
  });

  return {
    id: `custom-${chosenFormatId}-${safeVariation}-${Date.now()}`,
    code: `CHEF-${safeVariation + 1}`,
    title: archetype.buildTitle(highlight, targetCuisine),
    cuisine: targetCuisine,
    timeMinutes,
    savingsUsd: profile.savings,
    deliveryCompareUsd: Number((profile.savings + 2.5).toFixed(2)),
    ingredients,
    substitutionTip: profile.substitution,
    steps,
    nutrition: {
      calories: 340 + cleanList.length * 24 + (chosenFormatId === 'fresco' ? -40 : 15),
      proteinG: mainProteins.length > 0 ? 24 : 12,
      carbsG: carbs.length > 0 ? 42 : 18,
      fatG: chosenFormatId === 'fresco' ? 10 : 15,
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
