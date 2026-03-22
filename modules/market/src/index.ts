/**
 * Market – Online merchandise shop module
 *
 * Web shop integration for selling merchandise,
 * tickets, and packaged goods online.
 */
export const MODULE_ID = 'market';
export const MODULE_TITLE = 'Market';
export const MODULE_TAG = 'market';

export interface MarketConfig {
  enabled: boolean;
  shopUrl?: string;
  syncInventory: boolean;
  shippingEnabled: boolean;
}
