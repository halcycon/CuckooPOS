import type { Category, Item } from '@cuckoo-pos/core';

export const DEMO_CATEGORIES: Category[] = [
  { id: 'cat_drinks',    name: 'Drinks',       colour: '#3b82f6', icon: '🥤', sortOrder: 0, isActive: true },
  { id: 'cat_beer',      name: 'Beer & Cider',  colour: '#f59e0b', icon: '🍺', sortOrder: 1, isActive: true, parentId: 'cat_drinks' },
  { id: 'cat_wine',      name: 'Wine',          colour: '#a855f7', icon: '🍷', sortOrder: 2, isActive: true, parentId: 'cat_drinks' },
  { id: 'cat_spirits',   name: 'Spirits',       colour: '#ec4899', icon: '🥃', sortOrder: 3, isActive: true, parentId: 'cat_drinks' },
  { id: 'cat_soft',      name: 'Soft Drinks',   colour: '#22c55e', icon: '🧃', sortOrder: 4, isActive: true, parentId: 'cat_drinks' },
  { id: 'cat_hot',       name: 'Hot Drinks',    colour: '#ef4444', icon: '☕', sortOrder: 5, isActive: true, parentId: 'cat_drinks' },
  { id: 'cat_food',      name: 'Food',          colour: '#f97316', icon: '🍔', sortOrder: 6, isActive: true },
  { id: 'cat_snacks',    name: 'Snacks',        colour: '#84cc16', icon: '🥨', sortOrder: 7, isActive: true, parentId: 'cat_food' },
  { id: 'cat_cocktails', name: 'Cocktails',     colour: '#06b6d4', icon: '🍹', sortOrder: 8, isActive: true, parentId: 'cat_drinks' },
];

export const DEMO_ITEMS: Item[] = [
  // Beer
  {
    id: 'itm_pint_lager',   categoryId: 'cat_beer',   name: 'Pint Lager',    price: 5.50, priceType: 'fixed', tax: 20, sortOrder: 0, isActive: true, colour: '#f59e0b',
    subItems: [
      { id: 'itm_half_lager', categoryId: 'cat_beer', name: 'Half Lager',   price: 3.00, priceType: 'fixed', tax: 20, sortOrder: 0, isActive: true },
    ],
  },
  { id: 'itm_pint_ale',    categoryId: 'cat_beer',    name: 'Pint Ale',      price: 5.80, priceType: 'fixed', tax: 20, sortOrder: 1, isActive: true },
  { id: 'itm_bottle_beer', categoryId: 'cat_beer',    name: 'Bottle Beer',   price: 4.20, priceType: 'fixed', tax: 20, sortOrder: 2, isActive: true },
  // Wine
  { id: 'itm_house_red',   categoryId: 'cat_wine',    name: 'House Red',     price: 6.50, priceType: 'fixed', tax: 20, sortOrder: 0, isActive: true, colour: '#a855f7' },
  { id: 'itm_house_white', categoryId: 'cat_wine',    name: 'House White',   price: 6.50, priceType: 'fixed', tax: 20, sortOrder: 1, isActive: true },
  { id: 'itm_prosecco',    categoryId: 'cat_wine',    name: 'Prosecco',      price: 7.50, priceType: 'fixed', tax: 20, sortOrder: 2, isActive: true },
  // Spirits
  { id: 'itm_gin_tonic',   categoryId: 'cat_spirits', name: 'Gin & Tonic',   price: 7.50, priceType: 'fixed', tax: 20, sortOrder: 0, isActive: true, colour: '#ec4899' },
  { id: 'itm_whisky',      categoryId: 'cat_spirits', name: 'Whisky',        price: 4.50, priceType: 'fixed', tax: 20, sortOrder: 1, isActive: true },
  { id: 'itm_rum_coke',    categoryId: 'cat_spirits', name: 'Rum & Coke',    price: 7.00, priceType: 'fixed', tax: 20, sortOrder: 2, isActive: true },
  // Soft drinks
  { id: 'itm_coke',        categoryId: 'cat_soft',    name: 'Coca-Cola',     price: 2.80, priceType: 'fixed', tax: 20, sortOrder: 0, isActive: true, colour: '#ef4444' },
  { id: 'itm_soda',        categoryId: 'cat_soft',    name: 'Soda Water',    price: 1.50, priceType: 'fixed', tax: 20, sortOrder: 1, isActive: true },
  { id: 'itm_juice',       categoryId: 'cat_soft',    name: 'Orange Juice',  price: 3.00, priceType: 'fixed', tax: 20, sortOrder: 2, isActive: true },
  // Hot drinks
  {
    id: 'itm_coffee',      categoryId: 'cat_hot',     name: 'Coffee',        price: 3.20, priceType: 'fixed', tax: 20, sortOrder: 0, isActive: true, colour: '#ef4444',
    modifierGroups: [
      {
        id: 'mg_milk', name: 'Milk Type', minSelections: 0, maxSelections: 1,
        modifiers: [
          { id: 'mod_whole',  name: 'Whole Milk',  priceDelta: 0,    isDefault: true },
          { id: 'mod_oat',    name: 'Oat Milk',    priceDelta: 0.50, isDefault: false },
          { id: 'mod_almond', name: 'Almond Milk', priceDelta: 0.50, isDefault: false },
          { id: 'mod_soy',    name: 'Soy Milk',    priceDelta: 0.50, isDefault: false },
        ],
      },
      {
        id: 'mg_size', name: 'Size', minSelections: 0, maxSelections: 1,
        modifiers: [
          { id: 'mod_reg',   name: 'Regular',  priceDelta: 0,    isDefault: true },
          { id: 'mod_large', name: 'Large',    priceDelta: 0.50, isDefault: false },
        ],
      },
    ],
    recipe: [
      { stockItemId: 'stk_espresso', quantity: 18,  unit: 'g' },
      { stockItemId: 'stk_milk',     quantity: 200, unit: 'ml' },
    ],
  },
  { id: 'itm_tea',         categoryId: 'cat_hot',     name: 'Tea',           price: 2.50, priceType: 'fixed', tax: 20, sortOrder: 1, isActive: true },
  // Cocktails
  {
    id: 'itm_mojito',      categoryId: 'cat_cocktails', name: 'Mojito',       price: 9.50, priceType: 'fixed', tax: 20, sortOrder: 0, isActive: true, colour: '#06b6d4',
    modifierGroups: [
      {
        id: 'mg_mojito_extras', name: 'Extras', minSelections: 0, maxSelections: 3,
        modifiers: [
          { id: 'mod_no_sugar', name: 'No Sugar',  priceDelta: 0,    isDefault: false },
          { id: 'mod_extra_mint', name: 'Extra Mint', priceDelta: 0, isDefault: false },
          { id: 'mod_double',   name: 'Double Rum', priceDelta: 2.50, isDefault: false },
        ],
      },
    ],
  },
  { id: 'itm_aperol',     categoryId: 'cat_cocktails', name: 'Aperol Spritz', price: 9.00, priceType: 'fixed', tax: 20, sortOrder: 1, isActive: true },
  // Food
  { id: 'itm_chips',      categoryId: 'cat_snacks',   name: 'Chips',         price: 4.00, priceType: 'fixed', tax: 20, sortOrder: 0, isActive: true, colour: '#84cc16' },
  { id: 'itm_nuts',       categoryId: 'cat_snacks',   name: 'Mixed Nuts',    price: 2.50, priceType: 'fixed', tax: 20, sortOrder: 1, isActive: true },
  { id: 'itm_burger',     categoryId: 'cat_food',     name: 'Burger',        price: 12.00, priceType: 'fixed', tax: 20, sortOrder: 0, isActive: true, colour: '#f97316',
    modifierGroups: [
      {
        id: 'mg_burger_mods', name: 'Customise', minSelections: 0, maxSelections: 5,
        modifiers: [
          { id: 'mod_no_pickle', name: 'No Pickle', priceDelta: 0,    isDefault: false },
          { id: 'mod_extra_cheese', name: 'Extra Cheese', priceDelta: 1.00, isDefault: false },
          { id: 'mod_bacon', name: 'Add Bacon', priceDelta: 1.50, isDefault: false },
        ],
      },
    ],
  },
];
