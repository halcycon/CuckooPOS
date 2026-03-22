import { useState } from 'react';
import type { Item, Category } from '@cuckoo-pos/core';
import { usePOSStore } from '@/store/posStore';
import styles from './ProductGrid.module.css';
import clsx from 'clsx';
import { ChevronRight } from 'lucide-react';

interface ItemCardProps {
  item: Item;
  onSelect: (item: Item) => void;
}

function ItemCard({ item, onSelect }: ItemCardProps) {
  const { settings } = usePOSStore();
  const hasSubItems = item.subItems && item.subItems.length > 0;
  const hasModifiers = item.modifierGroups && item.modifierGroups.length > 0;
  const needsConfig = hasSubItems || hasModifiers;

  return (
    <button
      className={clsx(styles.itemCard, needsConfig && styles.itemCardExpandable)}
      style={item.colour ? ({ '--item-colour': item.colour } as React.CSSProperties) : undefined}
      onClick={() => onSelect(item)}
    >
      {item.imageUrl && (
        <img className={styles.itemImage} src={item.imageUrl} alt={item.name} />
      )}
      {!item.imageUrl && item.colour && (
        <div className={styles.itemColourBar} />
      )}
      <div className={styles.itemBody}>
        <span className={styles.itemName}>{item.name}</span>
        <span className={styles.itemPrice}>
          {item.priceType === 'variable' ? 'Variable' : `${settings.currencySymbol}${item.price.toFixed(2)}`}
        </span>
      </div>
      {hasSubItems && (
        <ChevronRight size={14} className={styles.expandIcon} />
      )}
    </button>
  );
}

export default function ProductGrid() {
  const {
    categories,
    items,
    selectedCategoryId,
    addItem,
    openModifierModal,
  } = usePOSStore();

  const [subMenuCategoryId, setSubMenuCategoryId] = useState<string | null>(null);
  const [subMenuItem, setSubMenuItem] = useState<Item | null>(null);

  // Filter items by selected top-level category (and its children)
  const getVisibleItems = (): Item[] => {
    if (!selectedCategoryId) return items.filter((i) => i.isActive);

    const selectedCat = categories.find((c) => c.id === selectedCategoryId);
    if (!selectedCat) return items.filter((i) => i.isActive);

    // Include items from selected category and its children
    const childIds = categories
      .filter((c) => c.parentId === selectedCategoryId)
      .map((c) => c.id);
    const allIds = [selectedCategoryId, ...childIds];

    return items.filter((i) => i.isActive && allIds.includes(i.categoryId));
  };

  // Sub-categories under the selected category
  const subCategories: Category[] = selectedCategoryId
    ? categories.filter((c) => c.parentId === selectedCategoryId && c.isActive)
    : [];

  const handleItemSelect = (item: Item) => {
    if (item.subItems && item.subItems.length > 0) {
      setSubMenuItem(item);
      return;
    }
    if (item.modifierGroups && item.modifierGroups.length > 0) {
      openModifierModal(item);
      return;
    }
    addItem(item);
  };

  // Sub-item flyout
  if (subMenuItem) {
    return (
      <div className={styles.grid}>
        <div className={styles.subMenuHeader}>
          <button
            className={styles.backBtn}
            onClick={() => setSubMenuItem(null)}
          >
            ← Back
          </button>
          <span className={styles.subMenuTitle}>{subMenuItem.name}</span>
        </div>
        <div className={styles.itemsGrid}>
          {subMenuItem.subItems?.map((sub) => (
            <ItemCard
              key={sub.id}
              item={sub}
              onSelect={(it) => {
                addItem(it);
                setSubMenuItem(null);
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  const visibleItems = getVisibleItems();

  return (
    <div className={styles.grid}>
      {/* Sub-category filter chips */}
      {subCategories.length > 0 && (
        <div className={styles.subCatBar}>
          <button
            className={clsx(styles.subCatChip, !subMenuCategoryId && styles.subCatChipActive)}
            onClick={() => setSubMenuCategoryId(null)}
          >
            All
          </button>
          {subCategories.map((sc) => (
            <button
              key={sc.id}
              className={clsx(
                styles.subCatChip,
                subMenuCategoryId === sc.id && styles.subCatChipActive,
              )}
              onClick={() =>
                setSubMenuCategoryId(subMenuCategoryId === sc.id ? null : sc.id)
              }
            >
              {sc.icon && <span>{sc.icon}</span>}
              {sc.name}
            </button>
          ))}
        </div>
      )}

      {/* Items */}
      <div className={styles.itemsGrid}>
        {visibleItems
          .filter((i) => !subMenuCategoryId || i.categoryId === subMenuCategoryId)
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((item) => (
            <ItemCard key={item.id} item={item} onSelect={handleItemSelect} />
          ))}
      </div>
    </div>
  );
}
