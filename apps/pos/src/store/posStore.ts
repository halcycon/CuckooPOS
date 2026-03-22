import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Item,
  CartLine,
  CartModifierSelection,
  Order,
  Tab,
  User,
  POSSettings,
  Category,
} from '@cuckoo-pos/core';

// ─── Cart ─────────────────────────────────────────────────────────────────────

interface CartState {
  lines: CartLine[];
  activeTabId: string | null;
  pendingQuantity: string; // digit buffer for quantity entry
  notes: string;

  addItem: (item: Item, modifiers?: CartModifierSelection[], unitPrice?: number) => void;
  updateQuantity: (lineId: string, qty: number) => void;
  removeItem: (lineId: string) => void;
  clearCart: () => void;
  setActiveTab: (tabId: string | null) => void;
  setPendingQuantity: (q: string) => void;
  setNotes: (notes: string) => void;
  getTotal: () => number;
  getSubtotal: () => number;
  getTaxTotal: () => number;
  getLineCount: () => number;
}

// ─── Orders ───────────────────────────────────────────────────────────────────

interface OrdersState {
  orders: Order[];
  addOrder: (order: Order) => void;
  updateOrder: (id: string, updates: Partial<Order>) => void;
}

// ─── Tabs ─────────────────────────────────────────────────────────────────────

interface TabsState {
  tabs: Tab[];
  addTab: (tab: Tab) => void;
  updateTab: (id: string, updates: Partial<Tab>) => void;
  closeTab: (id: string) => void;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

interface AuthState {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
}

// ─── UI ───────────────────────────────────────────────────────────────────────

interface UIState {
  selectedCategoryId: string | null;
  isAuthModalOpen: boolean;
  isTabManagerOpen: boolean;
  isModifierModalOpen: boolean;
  modifierTargetItem: Item | null;
  activeView: 'pos' | 'kitchen' | 'stock' | 'settings' | 'reports';
  selectCategory: (id: string | null) => void;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  openTabManager: () => void;
  closeTabManager: () => void;
  openModifierModal: (item: Item) => void;
  closeModifierModal: () => void;
  setActiveView: (view: UIState['activeView']) => void;
}

// ─── Catalogue ────────────────────────────────────────────────────────────────

interface CatalogueState {
  categories: Category[];
  items: Item[];
  setCategories: (cats: Category[]) => void;
  setItems: (items: Item[]) => void;
}

// ─── Settings ─────────────────────────────────────────────────────────────────

interface SettingsState {
  settings: POSSettings;
  updateSettings: (s: Partial<POSSettings>) => void;
}

// ─── Combined Store ───────────────────────────────────────────────────────────

type POSStore = CartState &
  OrdersState &
  TabsState &
  AuthState &
  UIState &
  CatalogueState &
  SettingsState;

const generateId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

const DEFAULT_SETTINGS: POSSettings = {
  currency: 'GBP',
  currencySymbol: '£',
  taxRate: 20,
  requireAuthForVoid: true,
  requireAuthForRefund: true,
  enableKitchenScreen: false,
  enableTableOrders: false,
  enableOnlineOrders: false,
  businessName: 'CuckooPOS',
};

export const usePOSStore = create<POSStore>()(
  persist(
    (set, get) => ({
      // ── Cart ──────────────────────────────────────────────────────────────
      lines: [],
      activeTabId: null,
      pendingQuantity: '',
      notes: '',

      addItem: (item, modifiers = [], unitPrice) => {
        const price = unitPrice ?? item.price;
        const modDelta = modifiers.reduce((sum, group) => {
          if (!item.modifierGroups) return sum;
          const mg = item.modifierGroups.find((g) => g.id === group.modifierGroupId);
          if (!mg) return sum;
          return (
            sum +
            group.selectedModifierIds.reduce((s, mid) => {
              const mod = mg.modifiers.find((m) => m.id === mid);
              return s + (mod?.priceDelta ?? 0);
            }, 0)
          );
        }, 0);

        const resolvedPrice = price + modDelta;

        // Check if an identical line already exists (same item + same modifiers + no notes)
        const existing = get().lines.find(
          (l) =>
            l.item.id === item.id &&
            l.unitPrice === resolvedPrice &&
            JSON.stringify(l.modifiers) === JSON.stringify(modifiers),
        );

        const pendingQty = parseInt(get().pendingQuantity || '1', 10);

        if (existing) {
          set((s) => ({
            lines: s.lines.map((l) =>
              l.id === existing.id ? { ...l, quantity: l.quantity + pendingQty } : l,
            ),
            pendingQuantity: '',
          }));
        } else {
          const newLine: CartLine = {
            id: generateId(),
            item,
            quantity: pendingQty,
            unitPrice: resolvedPrice,
            modifiers,
          };
          set((s) => ({ lines: [...s.lines, newLine], pendingQuantity: '' }));
        }
      },

      updateQuantity: (lineId, qty) => {
        if (qty <= 0) {
          set((s) => ({ lines: s.lines.filter((l) => l.id !== lineId) }));
        } else {
          set((s) => ({
            lines: s.lines.map((l) => (l.id === lineId ? { ...l, quantity: qty } : l)),
          }));
        }
      },

      removeItem: (lineId) =>
        set((s) => ({ lines: s.lines.filter((l) => l.id !== lineId) })),

      clearCart: () => set({ lines: [], notes: '', activeTabId: null }),

      setActiveTab: (tabId) => set({ activeTabId: tabId }),
      setPendingQuantity: (q) => set({ pendingQuantity: q }),
      setNotes: (notes) => set({ notes }),

      getTotal: () => {
        const sub = get().getSubtotal();
        const tax = get().getTaxTotal();
        return sub + tax;
      },

      getSubtotal: () =>
        get().lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0),

      getTaxTotal: () => {
        const rate = get().settings.taxRate / 100;
        return get().lines.reduce((s, l) => s + l.unitPrice * l.quantity * rate, 0);
      },

      getLineCount: () => get().lines.reduce((s, l) => s + l.quantity, 0),

      // ── Orders ────────────────────────────────────────────────────────────
      orders: [],
      addOrder: (order) => set((s) => ({ orders: [order, ...s.orders] })),
      updateOrder: (id, updates) =>
        set((s) => ({
          orders: s.orders.map((o) => (o.id === id ? { ...o, ...updates } : o)),
        })),

      // ── Tabs ──────────────────────────────────────────────────────────────
      tabs: [],
      addTab: (tab) => set((s) => ({ tabs: [...s.tabs, tab] })),
      updateTab: (id, updates) =>
        set((s) => ({
          tabs: s.tabs.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),
      closeTab: (id) =>
        set((s) => ({
          tabs: s.tabs.map((t) =>
            t.id === id ? { ...t, status: 'closed' as const } : t,
          ),
        })),

      // ── Auth ──────────────────────────────────────────────────────────────
      currentUser: null,
      setCurrentUser: (user) => set({ currentUser: user }),

      // ── UI ────────────────────────────────────────────────────────────────
      selectedCategoryId: null,
      isAuthModalOpen: false,
      isTabManagerOpen: false,
      isModifierModalOpen: false,
      modifierTargetItem: null,
      activeView: 'pos',

      selectCategory: (id) => set({ selectedCategoryId: id }),
      openAuthModal: () => set({ isAuthModalOpen: true }),
      closeAuthModal: () => set({ isAuthModalOpen: false }),
      openTabManager: () => set({ isTabManagerOpen: true }),
      closeTabManager: () => set({ isTabManagerOpen: false }),
      openModifierModal: (item) =>
        set({ isModifierModalOpen: true, modifierTargetItem: item }),
      closeModifierModal: () =>
        set({ isModifierModalOpen: false, modifierTargetItem: null }),
      setActiveView: (view) => set({ activeView: view }),

      // ── Catalogue ─────────────────────────────────────────────────────────
      categories: [],
      items: [],
      setCategories: (cats) => set({ categories: cats }),
      setItems: (items) => set({ items }),

      // ── Settings ──────────────────────────────────────────────────────────
      settings: DEFAULT_SETTINGS,
      updateSettings: (s) =>
        set((state) => ({ settings: { ...state.settings, ...s } })),
    }),
    {
      name: 'cuckoo-pos-store',
      partialize: (state) => ({
        settings: state.settings,
        categories: state.categories,
        items: state.items,
        orders: state.orders,
        tabs: state.tabs,
      }),
    },
  ),
);
