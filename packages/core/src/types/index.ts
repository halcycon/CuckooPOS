// ─── Common ──────────────────────────────────────────────────────────────────

export type ID = string;
export type ISODateString = string;

// ─── User & Auth ─────────────────────────────────────────────────────────────

export type UserRole = 'admin' | 'manager' | 'cashier' | 'kitchen' | 'waiter';

export interface User {
  id: ID;
  name: string;
  email?: string;
  role: UserRole;
  pin?: string; // hashed PIN for on-premise use
  rfidTag?: string; // RFID / barcode tag
  isActive: boolean;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

// ─── Categories ──────────────────────────────────────────────────────────────

export interface Category {
  id: ID;
  name: string;
  parentId?: ID; // for nested categories
  colour?: string;
  icon?: string;
  sortOrder: number;
  isActive: boolean;
}

// ─── Items ───────────────────────────────────────────────────────────────────

export type PriceType = 'fixed' | 'variable' | 'weight';

export interface ItemModifier {
  id: ID;
  name: string;
  priceDelta: number; // positive = add-on cost, negative = discount
  isDefault: boolean;
  stockItemId?: ID; // linked stock item for deduction
}

export interface ItemModifierGroup {
  id: ID;
  name: string; // e.g. "Milk type", "Size", "Extras"
  minSelections: number;
  maxSelections: number;
  modifiers: ItemModifier[];
}

export interface RecipeIngredient {
  stockItemId: ID;
  quantity: number;
  unit: string; // "ml", "g", "unit"
}

export interface Item {
  id: ID;
  categoryId: ID;
  name: string;
  description?: string;
  price: number;
  priceType: PriceType;
  tax: number; // percentage e.g. 20
  barcode?: string;
  imageUrl?: string;
  colour?: string;
  isActive: boolean;
  sortOrder: number;
  // Nested items (sub-menu)
  subItems?: Item[];
  // Modifiers (add/remove ingredients)
  modifierGroups?: ItemModifierGroup[];
  // Recipe for stock deduction
  recipe?: RecipeIngredient[];
  // Module tagging
  moduleTag?: string; // 'drip' | 'keg' | 'food' | 'market' etc.
}

// ─── Cart / Order Lines ───────────────────────────────────────────────────────

export interface CartModifierSelection {
  modifierGroupId: ID;
  selectedModifierIds: ID[];
}

export interface CartLine {
  id: ID;
  item: Item;
  quantity: number;
  unitPrice: number; // resolved price (may differ from item.price for variable)
  modifiers: CartModifierSelection[];
  notes?: string;
}

// ─── Orders ──────────────────────────────────────────────────────────────────

export type OrderStatus =
  | 'draft'
  | 'pending'
  | 'in_progress'
  | 'ready'
  | 'complete'
  | 'void'
  | 'refunded';

export type OrderType =
  | 'counter' // standard counter sale
  | 'tab' // tab / layaway
  | 'table' // dine-in table order
  | 'online' // web shop order
  | 'takeaway';

export interface Order {
  id: ID;
  orderNumber: string;
  type: OrderType;
  status: OrderStatus;
  lines: CartLine[];
  userId?: ID; // cashier / staff
  customerId?: ID;
  tableId?: ID;
  tabName?: string; // for tab orders
  subtotal: number;
  taxTotal: number;
  discountTotal: number;
  total: number;
  notes?: string;
  createdAt: ISODateString;
  updatedAt: ISODateString;
  completedAt?: ISODateString;
}

// ─── Payments ────────────────────────────────────────────────────────────────

export type PaymentMethod =
  | 'cash'
  | 'card'
  | 'sumup'
  | 'voucher'
  | 'online'
  | 'tab';

export interface Payment {
  id: ID;
  orderId: ID;
  method: PaymentMethod;
  amount: number;
  reference?: string; // transaction ref from payment gateway
  createdAt: ISODateString;
}

// ─── Tabs / Layaways ─────────────────────────────────────────────────────────

export type TabStatus = 'open' | 'closed' | 'void';

export interface Tab {
  id: ID;
  name: string; // e.g. "Table 4", "John's tab"
  status: TabStatus;
  orders: Order[];
  total: number;
  deposit?: number;
  userId?: ID;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

// ─── Tables ──────────────────────────────────────────────────────────────────

export interface Table {
  id: ID;
  name: string;
  section?: string;
  capacity: number;
  qrCode?: string;
  isActive: boolean;
}

// ─── Stock ───────────────────────────────────────────────────────────────────

export interface StockItem {
  id: ID;
  name: string;
  sku?: string;
  unit: string;
  currentStock: number;
  reorderLevel: number;
  cost: number;
}

// ─── Settings ────────────────────────────────────────────────────────────────

export interface POSSettings {
  currency: string; // ISO 4217, e.g. "GBP"
  currencySymbol: string;
  taxRate: number;
  receiptFooter?: string;
  businessName?: string;
  businessAddress?: string;
  logo?: string;
  requireAuthForVoid: boolean;
  requireAuthForRefund: boolean;
  enableKitchenScreen: boolean;
  enableTableOrders: boolean;
  enableOnlineOrders: boolean;
}
