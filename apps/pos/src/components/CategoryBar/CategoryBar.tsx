import { usePOSStore } from '@/store/posStore';
import type { Category } from '@cuckoo-pos/core';
import styles from './CategoryBar.module.css';
import clsx from 'clsx';

function CategoryButton({
  cat,
  isSelected,
  onClick,
}: {
  cat: Category;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      className={clsx(styles.catBtn, isSelected && styles.catBtnActive)}
      style={
        cat.colour && isSelected
          ? ({ '--cat-colour': cat.colour } as React.CSSProperties)
          : undefined
      }
      onClick={onClick}
    >
      {cat.icon && <span className={styles.catIcon}>{cat.icon}</span>}
      <span>{cat.name}</span>
    </button>
  );
}

export default function CategoryBar() {
  const { categories, selectedCategoryId, selectCategory } = usePOSStore();

  // Only show top-level (no parent) categories in the bar
  const topLevel = categories.filter((c) => !c.parentId && c.isActive);

  return (
    <aside className={styles.bar}>
      <button
        className={clsx(styles.catBtn, selectedCategoryId === null && styles.catBtnActive)}
        onClick={() => selectCategory(null)}
      >
        <span className={styles.catIcon}>🏠</span>
        <span>All</span>
      </button>

      {topLevel.map((cat) => (
        <CategoryButton
          key={cat.id}
          cat={cat}
          isSelected={selectedCategoryId === cat.id}
          onClick={() => selectCategory(selectedCategoryId === cat.id ? null : cat.id)}
        />
      ))}
    </aside>
  );
}
