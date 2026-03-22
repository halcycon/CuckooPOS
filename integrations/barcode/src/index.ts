/**
 * Barcode & RFID Integration
 *
 * Handles barcode scanning (USB HID keyboard wedge mode) and
 * RFID/NFC tag reading for staff authentication and item lookup.
 *
 * Most USB barcode scanners emulate a keyboard, so we listen for
 * rapid character sequences terminated by Enter.
 */

export interface BarcodeConfig {
  minLength: number;       // minimum barcode length (default 4)
  maxInterval: number;     // max ms between chars (default 50)
  prefix?: string;         // optional scanner prefix
  suffix?: string;         // optional scanner suffix (default '\n')
}

export type BarcodeHandler = (code: string) => void;

/**
 * Attach a keyboard-wedge barcode listener to the document.
 * Returns a cleanup function.
 */
export function attachBarcodeListener(
  handler: BarcodeHandler,
  config: BarcodeConfig = { minLength: 4, maxInterval: 50 },
): () => void {
  let buffer = '';
  let lastKeyTime = 0;

  const onKeyDown = (e: KeyboardEvent) => {
    const now = Date.now();

    // Reset if too slow (human typing)
    if (now - lastKeyTime > config.maxInterval && buffer.length > 0) {
      buffer = '';
    }
    lastKeyTime = now;

    if (e.key === 'Enter') {
      const code = buffer.trim();
      if (code.length >= config.minLength) {
        handler(code);
      }
      buffer = '';
      return;
    }

    if (e.key.length === 1) {
      buffer += e.key;
    }
  };

  document.addEventListener('keydown', onKeyDown);
  return () => document.removeEventListener('keydown', onKeyDown);
}
