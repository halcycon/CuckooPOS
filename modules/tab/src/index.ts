/**
 * Tab – Table ordering & QR code module
 *
 * Enables dine-in table ordering via QR codes,
 * online payment, and order management per table.
 */
export const MODULE_ID = 'tab';
export const MODULE_TITLE = 'Tab';

export interface TableQRConfig {
  enabled: boolean;
  qrBaseUrl: string;
  onlinePaymentEnabled: boolean;
  serviceChargePercent: number;
}
