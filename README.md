# 🐦 CuckooPOS

An open-source, modular Point-of-Sale system built for the **on-trade** (bars, restaurants, cafés). Designed to run on Cloudflare Pages + Workers with a D1 database, and also deployable locally via Docker Compose.

---

## ✨ Features

- **Full-screen POS till** – clean, touch-friendly layout inspired by UnicentaOPOS and ChromisPOS
- **Item modifiers** – add/remove ingredients (milk type, size, extras, etc.)
- **Nested items** – tap an item to open a sub-menu of variants
- **Multiple quantities** – enter a quantity before tapping a product
- **Tabs & Layaways** – open named tabs, park orders, and settle later
- **Payment processing** – cash, card, SumUp, tab, and voucher methods
- **Multi-user auth** – PIN login and RFID/barcode (on-premise), JWT for online
- **Recipe / stock** – ingredient-level stock deduction via item recipes
- **Modular** – enable/disable modules per deployment

---

## 🏗️ Architecture

```
CuckooPOS (monorepo – pnpm workspaces)
├── packages/
│   └── core/                   Shared types, DB schema, D1 & SQLite adapters
├── apps/
│   └── pos/                    Cloudflare Pages app (React + Vite)
│       ├── src/                React frontend
│       └── functions/          Cloudflare Workers API (Pages Functions)
│           └── api/            REST API routes (items, orders, tabs, categories)
├── modules/
│   ├── drip/                   ☕ Hot drinks & coffee
│   ├── keg/                    🍺 Draft beer & cider
│   ├── pour-decisions/         🍹 Cocktails & mixology
│   ├── pass/                   🍽️  Kitchen pass & food orders
│   ├── tab/                    📱 Table ordering & QR codes
│   └── market/                 🛍️  Online merchandise shop
└── integrations/
    ├── sumup/                  💳 SumUp payment gateway
    ├── printers/               🖨️  ESC/POS & receipt printers
    └── barcode/                📷 Barcode & RFID scanners
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- pnpm (`npm install -g pnpm`)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/) (for Cloudflare deployment)

### Local development (Vite dev server)

```bash
pnpm install
pnpm dev
```

Open http://localhost:5173

### Local development (with Cloudflare Workers API)

```bash
# Terminal 1 – Wrangler pages dev (API + static)
cd apps/pos
cp .dev.vars.example .dev.vars  # add your secrets
npx wrangler pages dev dist --local

# Terminal 2 – Vite dev server (hot reload)
pnpm dev
```

### Docker Compose (local production-like stack)

```bash
docker compose up --build
```

- POS frontend: http://localhost:3000
- API: http://localhost:8787

---

## ☁️ Cloudflare Deployment

1. **Create a D1 database:**
   ```bash
   npx wrangler d1 create cuckoo-pos-db
   ```

2. **Apply schema:**
   ```bash
   npx wrangler d1 execute cuckoo-pos-db --file=packages/core/src/db/schema.sql
   ```

3. **Update `apps/pos/wrangler.toml`** with your `database_id`.

4. **Deploy:**
   ```bash
   pnpm build
   pnpm deploy
   ```

---

## 👤 Default Users (Demo)

| Name    | Role     | PIN  |
|---------|----------|------|
| Admin   | admin    | 1234 |
| Casey   | cashier  | 2222 |
| Morgan  | manager  | 3333 |
| Kitchen | kitchen  | 4444 |

> ⚠️ Change these in production!

---

## 🧩 Modules

| Module          | Status      | Description |
|-----------------|-------------|-------------|
| drip            | 🚧 Stub     | Hot drinks & coffee |
| keg             | 🚧 Stub     | Draft beer & cider |
| pour-decisions  | 🚧 Stub     | Cocktails & mixology |
| pass            | 🚧 Stub     | Kitchen pass & food orders |
| tab             | 🚧 Stub     | Table QR ordering |
| market          | 🚧 Stub     | Online merchandise shop |

## 🔌 Integrations

| Integration | Status      | Description |
|-------------|-------------|-------------|
| sumup       | 🚧 Stub     | SumUp card payments |
| printers    | 🚧 Stub     | ESC/POS receipt printers |
| barcode     | ✅ Ready    | USB barcode / RFID keyboard wedge |

---

## 📄 License

MIT
