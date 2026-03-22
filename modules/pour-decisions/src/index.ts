/**
 * Pour Decisions – Cocktails & mixology module
 *
 * Recipe-driven cocktail management with ingredient add/remove support,
 * spirit stock deduction, and allergen tracking.
 */
export const MODULE_ID = 'pour-decisions';
export const MODULE_TITLE = 'Pour Decisions';
export const MODULE_TAG = 'cocktail';

export interface CocktailRecipeStep {
  ingredient: string;
  quantity: number;
  unit: 'ml' | 'dash' | 'twist' | 'wedge' | 'sprig';
}

export interface CocktailConfig {
  enabled: boolean;
  showRecipeOnKitchenScreen: boolean;
}
