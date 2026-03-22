-- CuckooPOS Database Schema
-- Compatible with: Cloudflare D1 (SQLite), local SQLite
-- ─────────────────────────────────────────────────────────────────────────────

PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

-- Users
CREATE TABLE IF NOT EXISTS users (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  email       TEXT UNIQUE,
  role        TEXT NOT NULL DEFAULT 'cashier',
  pin_hash    TEXT,
  rfid_tag    TEXT UNIQUE,
  is_active   INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Categories (supports nesting via parent_id)
CREATE TABLE IF NOT EXISTS categories (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  parent_id   TEXT REFERENCES categories(id),
  colour      TEXT,
  icon        TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  is_active   INTEGER NOT NULL DEFAULT 1
);

-- Items
CREATE TABLE IF NOT EXISTS items (
  id          TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES categories(id),
  name        TEXT NOT NULL,
  description TEXT,
  price       REAL NOT NULL DEFAULT 0,
  price_type  TEXT NOT NULL DEFAULT 'fixed',  -- fixed | variable | weight
  tax         REAL NOT NULL DEFAULT 0,
  barcode     TEXT UNIQUE,
  image_url   TEXT,
  colour      TEXT,
  module_tag  TEXT,
  is_active   INTEGER NOT NULL DEFAULT 1,
  sort_order  INTEGER NOT NULL DEFAULT 0
);

-- Nested item links (item → sub-items)
CREATE TABLE IF NOT EXISTS item_sub_items (
  parent_id   TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  child_id    TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (parent_id, child_id)
);

-- Modifier groups (e.g. "Milk type", "Size")
CREATE TABLE IF NOT EXISTS modifier_groups (
  id              TEXT PRIMARY KEY,
  item_id         TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  min_selections  INTEGER NOT NULL DEFAULT 0,
  max_selections  INTEGER NOT NULL DEFAULT 1
);

-- Modifiers (e.g. "Oat milk", "Large")
CREATE TABLE IF NOT EXISTS modifiers (
  id              TEXT PRIMARY KEY,
  group_id        TEXT NOT NULL REFERENCES modifier_groups(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  price_delta     REAL NOT NULL DEFAULT 0,
  is_default      INTEGER NOT NULL DEFAULT 0,
  stock_item_id   TEXT REFERENCES stock_items(id)
);

-- Stock items (ingredients / raw items)
CREATE TABLE IF NOT EXISTS stock_items (
  id              TEXT PRIMARY KEY,
  name            TEXT NOT NULL,
  sku             TEXT UNIQUE,
  unit            TEXT NOT NULL DEFAULT 'unit',
  current_stock   REAL NOT NULL DEFAULT 0,
  reorder_level   REAL NOT NULL DEFAULT 0,
  cost            REAL NOT NULL DEFAULT 0
);

-- Recipe (item → stock ingredients)
CREATE TABLE IF NOT EXISTS recipe_ingredients (
  item_id         TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  stock_item_id   TEXT NOT NULL REFERENCES stock_items(id),
  quantity        REAL NOT NULL,
  unit            TEXT NOT NULL,
  PRIMARY KEY (item_id, stock_item_id)
);

-- Tables (dine-in)
CREATE TABLE IF NOT EXISTS tables (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  section     TEXT,
  capacity    INTEGER NOT NULL DEFAULT 2,
  qr_code     TEXT,
  is_active   INTEGER NOT NULL DEFAULT 1
);

-- Tabs / Layaways
CREATE TABLE IF NOT EXISTS tabs (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'open',  -- open | closed | void
  deposit     REAL,
  user_id     TEXT REFERENCES users(id),
  total       REAL NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
  id              TEXT PRIMARY KEY,
  order_number    TEXT NOT NULL UNIQUE,
  type            TEXT NOT NULL DEFAULT 'counter',
  status          TEXT NOT NULL DEFAULT 'draft',
  user_id         TEXT REFERENCES users(id),
  customer_id     TEXT,
  table_id        TEXT REFERENCES tables(id),
  tab_id          TEXT REFERENCES tabs(id),
  tab_name        TEXT,
  subtotal        REAL NOT NULL DEFAULT 0,
  tax_total       REAL NOT NULL DEFAULT 0,
  discount_total  REAL NOT NULL DEFAULT 0,
  total           REAL NOT NULL DEFAULT 0,
  notes           TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now')),
  completed_at    TEXT
);

-- Order lines
CREATE TABLE IF NOT EXISTS order_lines (
  id          TEXT PRIMARY KEY,
  order_id    TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  item_id     TEXT NOT NULL REFERENCES items(id),
  item_name   TEXT NOT NULL,  -- snapshot at time of sale
  quantity    REAL NOT NULL DEFAULT 1,
  unit_price  REAL NOT NULL,
  tax         REAL NOT NULL DEFAULT 0,
  notes       TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 0
);

-- Order line modifiers snapshot
CREATE TABLE IF NOT EXISTS order_line_modifiers (
  id              TEXT PRIMARY KEY,
  order_line_id   TEXT NOT NULL REFERENCES order_lines(id) ON DELETE CASCADE,
  modifier_name   TEXT NOT NULL,
  price_delta     REAL NOT NULL DEFAULT 0
);

-- Payments
CREATE TABLE IF NOT EXISTS payments (
  id          TEXT PRIMARY KEY,
  order_id    TEXT NOT NULL REFERENCES orders(id),
  method      TEXT NOT NULL,  -- cash | card | sumup | voucher | online | tab
  amount      REAL NOT NULL,
  reference   TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Settings (key-value store)
CREATE TABLE IF NOT EXISTS settings (
  key         TEXT PRIMARY KEY,
  value       TEXT NOT NULL,
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Default settings
INSERT OR IGNORE INTO settings (key, value) VALUES
  ('currency',                '"GBP"'),
  ('currency_symbol',         '"£"'),
  ('tax_rate',                '20'),
  ('business_name',           '"CuckooPOS"'),
  ('require_auth_void',       'true'),
  ('require_auth_refund',     'true'),
  ('enable_kitchen_screen',   'false'),
  ('enable_table_orders',     'false'),
  ('enable_online_orders',    'false');

-- Default admin user (PIN: 1234 – change immediately in production)
INSERT OR IGNORE INTO users (id, name, role, pin_hash, is_active)
  VALUES ('usr_admin', 'Admin', 'admin', '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4', 1);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_items_category    ON items(category_id);
CREATE INDEX IF NOT EXISTS idx_orders_status     ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_tab        ON orders(tab_id);
CREATE INDEX IF NOT EXISTS idx_order_lines_order ON order_lines(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_order    ON payments(order_id);
