# 📷 Barcode & RFID Integration

Barcode scanner and RFID/NFC integration for CuckooPOS, supporting:

- **USB HID barcode scanners** (keyboard wedge mode – plug and play)
- **RFID/NFC readers** for staff login and item lookup
- **Camera-based scanning** (planned, via `@zxing/browser`)

## Usage

Most USB barcode scanners work out of the box as keyboard wedge devices. The integration detects rapid keypresses and fires the handler when a complete code is received.

## Status

🚧 **In Development** – Keyboard wedge listener implemented. Camera and RFID hardware driver pending.
