import type { POSSettings } from '@cuckoo-pos/core';

export function formatCurrency(amount: number, settings: POSSettings): string {
  return `${settings.currencySymbol}${amount.toFixed(2)}`;
}

export function generateOrderNumber(): string {
  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${Math.floor(
    Math.random() * 9000 + 1000,
  )}`;
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
