import test from 'node:test';
import assert from 'node:assert/strict';
import { RECETAS_DB } from '../data/recipes';
import { inferIngredientMeta, TEST_INGREDIENTS } from '../data/ingredients';
import {
  calculateWeeklySavings,
  formatScaledAmount,
  generateWeeklyMenu,
  inventRecipeFromIngredients,
  rankRecipes,
} from './recipeEngine';

test('RECETAS_DB includes exact 30 recipes (20 Salvadoreñas + 10 Internacionales)', () => {
  assert.equal(RECETAS_DB.length, 30);
  const salvadoranCount = RECETAS_DB.filter(
    (r) => r.cuisine === 'Salvadoreña'
  ).length;
  assert.equal(salvadoranCount, 20);
  assert.equal(RECETAS_DB.length - salvadoranCount, 10);
});

test('rankRecipes prioritizes high-match Salvadoran recipes for test ingredients', () => {
  const ranked = rankRecipes(RECETAS_DB, TEST_INGREDIENTS, 'Salvadoreña', 'all');
  assert.equal(ranked.length, 20);
  assert.equal(ranked[0].recipe.code, 'SV-01');
  assert.equal(ranked[0].matchPercent, 80);
  assert.deepEqual(ranked[0].missingIngredients, ['Cebolla']);
});

test('rankRecipes respects max time filter <= 10 min', () => {
  const ranked = rankRecipes(RECETAS_DB, TEST_INGREDIENTS, 'Todas', 10);
  assert.ok(ranked.length > 0);
  assert.ok(ranked.every((item) => item.recipe.timeMinutes <= 10));
});

test('formatScaledAmount scales 1, 2, and 4 servings accurately', () => {
  assert.equal(formatScaledAmount(4, 1), '2');
  assert.equal(formatScaledAmount(4, 2), '4');
  assert.equal(formatScaledAmount(4, 4), '8');
  assert.equal(formatScaledAmount(1, 1), '½');
  assert.equal(formatScaledAmount(0.5, 1), '¼');
  assert.equal(formatScaledAmount(3, 1), '1 ½');
});

test('inventRecipeFromIngredients generates coherent Salvadoran recipe with custom ingredients', () => {
  const custom = inventRecipeFromIngredients(
    ['Huevos', 'Chipilín', 'Cuajada'],
    'Salvadoreña'
  );
  assert.equal(custom.cuisine, 'Salvadoreña');
  assert.equal(custom.isCustomGenerated, true);
  assert.ok(custom.title.includes('Cacerolada salvadoreña'));
  assert.ok(custom.steps.some((step) => /cacerola|huacalito|comal/i.test(step)));
  assert.equal(custom.ingredients.length, 3);
  assert.ok(custom.timeMinutes >= 10 && custom.timeMinutes <= 30);
});

test('inferIngredientMeta categorizes custom Salvadoran ingredients accurately', () => {
  const chipilin = inferIngredientMeta('chipilín');
  assert.equal(chipilin.name, 'Chipilín');
  assert.equal(chipilin.category, 'Verduras y Hierbas');
  assert.equal(chipilin.aisle, 'Verdulería');

  const cuajada = inferIngredientMeta('cuajada fresca');
  assert.equal(cuajada.category, 'Proteínas y Lácteos');
  assert.equal(cuajada.aisle, 'Lácteos y Carnes');

  const chicharron = inferIngredientMeta('chicharrón');
  assert.equal(chicharron.category, 'Proteínas y Lácteos');
  assert.equal(chicharron.aisle, 'Lácteos y Carnes');
});

test('generateWeeklyMenu fills all 10 weekday slots and calculates savings', () => {
  const plan = generateWeeklyMenu(RECETAS_DB);
  const summary = calculateWeeklySavings(plan, RECETAS_DB);
  assert.equal(summary.plannedCount, 10);
  assert.ok(summary.totalSavingsUsd >= 55);
});
