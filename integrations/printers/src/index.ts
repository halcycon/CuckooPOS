/**
 * Printer Integration
 *
 * Supports ESC/POS receipt printers and kitchen ticket printers.
 * Compatible with Star Micronics, Epson, and generic ESC/POS devices.
 */

export type PrinterProtocol = 'escpos' | 'star' | 'network' | 'browser';

export interface PrinterConfig {
  protocol: PrinterProtocol;
  host?: string; // for network printers
  port?: number;
  characterWidth: number; // typically 32 or 48 chars
}

export interface ReceiptLine {
  type: 'text' | 'divider' | 'bold' | 'center' | 'barcode' | 'qr';
  content?: string;
}

/**
 * Generate a plain-text receipt suitable for ESC/POS or browser printing.
 */
export function formatReceipt(
  lines: ReceiptLine[],
  width = 32,
): string {
  return lines
    .map((line) => {
      switch (line.type) {
        case 'divider': return '-'.repeat(width);
        case 'center':  return (line.content ?? '').padStart(Math.floor((width + (line.content?.length ?? 0)) / 2)).padEnd(width);
        case 'bold':    return line.content ?? '';
        case 'text':    return line.content ?? '';
        default:        return '';
      }
    })
    .join('\n');
}

/**
 * Print via the browser Print API (fallback for all environments).
 */
export function browserPrint(content: string): void {
  const win = window.open('', '_blank');
  if (!win) return;
  win.document.write(`<pre style="font-family:monospace;font-size:12px">${content}</pre>`);
  win.document.close();
  win.print();
  win.close();
}
