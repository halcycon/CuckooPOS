/**
 * Keg – Draft beer & cider module
 *
 * Manages draught products, keg volumes, pour sizes (pint, half, third),
 * and stock tracking based on litres dispensed.
 */
export const MODULE_ID = 'keg';
export const MODULE_TITLE = 'Keg';
export const MODULE_TAG = 'keg';

export type PourSize = 'pint' | 'half' | 'third' | 'two_thirds' | 'schooner';

export interface KegConfig {
  enabled: boolean;
  defaultPourSize: PourSize;
  trackVolume: boolean;
}
