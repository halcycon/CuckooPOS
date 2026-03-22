/**
 * Drip – Hot drinks & coffee module
 *
 * Handles hot drink recipes, milk types, brewing options,
 * and integration with kitchen/barista screens.
 */
export const MODULE_ID = 'drip';
export const MODULE_TITLE = 'Drip';
export const MODULE_TAG = 'drip'; // items.moduleTag value

export interface DripConfig {
  enabled: boolean;
  baristaScreenEnabled: boolean;
  defaultMilkType: 'whole' | 'semi' | 'oat' | 'almond' | 'soy';
}
