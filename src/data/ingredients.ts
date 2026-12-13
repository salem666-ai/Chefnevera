import type { Aisle, CuisineFilter, IngredientCategory, IngredientItem, ScanScenario } from '../types/chef';

export const INGREDIENT_CATEGORIES: {
  id: IngredientCategory;
  label: string;
  emoji: string;
}[] = [
  { id: 'Proteínas y Lácteos', label: 'Proteínas y Lácteos', emoji: '🥚' },
  { id: 'Verduras y Hierbas', label: 'Verduras y Hierbas', emoji: '🍅' },
  { id: 'Despensa y Básicos', label: 'Despensa y Básicos', emoji: '🫘' },
];

export const INGREDIENTS_CATALOG: IngredientItem[] = [
  // Proteínas y Lácteos
  { id: 'huevos', name: 'Huevos', emoji: '🥚', category: 'Proteínas y Lácteos', aisle: 'Lácteos y Carnes' },
  { id: 'queso-duro', name: 'Queso duro blando', emoji: '🧀', category: 'Proteínas y Lácteos', aisle: 'Lácteos y Carnes' },
  { id: 'crema', name: 'Crema salvadoreña', emoji: '🥛', category: 'Proteínas y Lácteos', aisle: 'Lácteos y Carnes' },
  { id: 'requeson', name: 'Requesón', emoji: '🥣', category: 'Proteínas y Lácteos', aisle: 'Lácteos y Carnes' },
  { id: 'quesillo', name: 'Quesillo', emoji: '🧈', category: 'Proteínas y Lácteos', aisle: 'Lácteos y Carnes' },
  { id: 'pollo', name: 'Pechuga de pollo', emoji: '🍗', category: 'Proteínas y Lácteos', aisle: 'Lácteos y Carnes' },
  { id: 'carne-molida', name: 'Carne molida', emoji: '🥩', category: 'Proteínas y Lácteos', aisle: 'Lácteos y Carnes' },
  { id: 'atun', name: 'Atún en lata', emoji: '🐟', category: 'Proteínas y Lácteos', aisle: 'Abarrotes' },
  { id: 'salchichas', name: 'Salchichas', emoji: '🌭', category: 'Proteínas y Lácteos', aisle: 'Lácteos y Carnes' },
  { id: 'jamon', name: 'Jamón', emoji: '🥓', category: 'Proteínas y Lácteos', aisle: 'Lácteos y Carnes' },

  // Verduras y Hierbas
  { id: 'tomate', name: 'Tomate', emoji: '🍅', category: 'Verduras y Hierbas', aisle: 'Verdulería' },
  { id: 'cebolla', name: 'Cebolla', emoji: '🧅', category: 'Verduras y Hierbas', aisle: 'Verdulería' },
  { id: 'chile-verde', name: 'Chile verde', emoji: '🫑', category: 'Verduras y Hierbas', aisle: 'Verdulería' },
  { id: 'papa', name: 'Papa', emoji: '🥔', category: 'Verduras y Hierbas', aisle: 'Verdulería' },
  { id: 'guisquil', name: 'Güisquil', emoji: '🥒', category: 'Verduras y Hierbas', aisle: 'Verdulería' },
  { id: 'loroco', name: 'Loroco', emoji: '🌿', category: 'Verduras y Hierbas', aisle: 'Verdulería' },
  { id: 'pipian', name: 'Pipián', emoji: '🫛', category: 'Verduras y Hierbas', aisle: 'Verdulería' },
  { id: 'aguacate', name: 'Aguacate', emoji: '🥑', category: 'Verduras y Hierbas', aisle: 'Verdulería', aliases: ['Pepino/Aguacate'] },
  { id: 'repollo', name: 'Repollo', emoji: '🥬', category: 'Verduras y Hierbas', aisle: 'Verdulería' },
  { id: 'zanahoria', name: 'Zanahoria', emoji: '🥕', category: 'Verduras y Hierbas', aisle: 'Verdulería' },
  { id: 'ajo', name: 'Ajo', emoji: '🧄', category: 'Verduras y Hierbas', aisle: 'Verdulería' },
  { id: 'limon', name: 'Limón', emoji: '🍋', category: 'Verduras y Hierbas', aisle: 'Verdulería' },

  // Despensa y Básicos
  { id: 'frijoles-molidos', name: 'Frijoles molidos', emoji: '🫘', category: 'Despensa y Básicos', aisle: 'Abarrotes' },
  { id: 'frijoles-enteros', name: 'Frijoles enteros', emoji: '🍲', category: 'Despensa y Básicos', aisle: 'Abarrotes' },
  { id: 'tortillas', name: 'Tortillas de maíz', emoji: '🫓', category: 'Despensa y Básicos', aisle: 'Abarrotes' },
  { id: 'arroz', name: 'Arroz', emoji: '🍚', category: 'Despensa y Básicos', aisle: 'Abarrotes' },
  { id: 'pan-frances', name: 'Pan francés', emoji: '🥖', category: 'Despensa y Básicos', aisle: 'Abarrotes' },
  { id: 'pasta', name: 'Pasta/Espaguetis', emoji: '🍝', category: 'Despensa y Básicos', aisle: 'Abarrotes' },
  { id: 'avena', name: 'Avena', emoji: '🌾', category: 'Despensa y Básicos', aisle: 'Abarrotes' },
  { id: 'platano-maduro', name: 'Plátano maduro', emoji: '🍌', category: 'Despensa y Básicos', aisle: 'Verdulería' },
  { id: 'guineo', name: 'Guineo', emoji: '🍌', category: 'Despensa y Básicos', aisle: 'Verdulería' },
  { id: 'salsa-soya', name: 'Salsa de soya', emoji: '🥢', category: 'Despensa y Básicos', aisle: 'Abarrotes' },
  { id: 'salsa-inglesa', name: 'Salsa inglesa', emoji: '🍾', category: 'Despensa y Básicos', aisle: 'Abarrotes' },
];

export const CUISINE_OPTIONS: {
  id: CuisineFilter;
  label: string;
  flag: string;
}[] = [
  { id: 'Salvadoreña', label: 'Salvadoreña', flag: '🇸🇻' },
  { id: 'Mexicana / Tex-Mex', label: 'Mexicana / Tex-Mex', flag: '🇲🇽' },
  { id: 'Italiana Rápida', label: 'Italiana Rápida', flag: '🇮🇹' },
  { id: 'Asiática / Salteados', label: 'Asiática / Salteados', flag: '🥢' },
  { id: 'Ligera / Fit', label: 'Ligera / Fit', flag: '🥗' },
  { id: 'Todas', label: 'Todas', flag: '🌍' },
];

export const SCAN_SCENARIOS: ScanScenario[] = [
  {
    id: 'desayuno-sv',
    title: 'Desayuno típico SV',
    subtitle: 'Lo clásico de la refri salvadoreña',
    ingredients: ['Huevos', 'Frijoles molidos', 'Crema salvadoreña', 'Plátano maduro'],
  },
  {
    id: 'sobras-pollo',
    title: 'Sobras de pollo y verduras',
    subtitle: 'Almuerzo rápido para aprovechar todo',
    ingredients: ['Pechuga de pollo', 'Tomate', 'Cebolla', 'Chile verde'],
  },
  {
    id: 'fin-quincena',
    title: 'Fin de quincena',
    subtitle: 'Rendidor, económico y con básicos',
    ingredients: ['Atún en lata', 'Arroz', 'Limón', 'Tortillas de maíz'],
  },
];

export const TEST_INGREDIENTS = [
  'Huevos',
  'Tomate',
  'Queso duro blando',
  'Tortillas de maíz',
];

export function getIngredientAisle(ingredientName: string): Aisle {
  const normalized = ingredientName.trim().toLowerCase();
  const found = INGREDIENTS_CATALOG.find(
    (item) =>
      item.name.toLowerCase() === normalized ||
      item.aliases?.some((alias) => alias.toLowerCase() === normalized)
  );
  if (found) return found.aisle;

  if (
    normalized.includes('pollo') ||
    normalized.includes('carne') ||
    normalized.includes('queso') ||
    normalized.includes('crema') ||
    normalized.includes('huevo') ||
    normalized.includes('requesón') ||
    normalized.includes('jamón') ||
    normalized.includes('salchicha') ||
    normalized.includes('leche')
  ) {
    return 'Lácteos y Carnes';
  }
  if (
    normalized.includes('tomate') ||
    normalized.includes('cebolla') ||
    normalized.includes('chile') ||
    normalized.includes('papa') ||
    normalized.includes('aguacate') ||
    normalized.includes('limón') ||
    normalized.includes('repollo') ||
    normalized.includes('zanahoria') ||
    normalized.includes('loroco') ||
    normalized.includes('güisquil') ||
    normalized.includes('pipián') ||
    normalized.includes('plátano') ||
    normalized.includes('guineo')
  ) {
    return 'Verdulería';
  }
  return 'Abarrotes';
}
