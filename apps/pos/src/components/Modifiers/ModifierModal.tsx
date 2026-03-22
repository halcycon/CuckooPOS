import { useState } from 'react';
import { usePOSStore } from '@/store/posStore';
import type { CartModifierSelection } from '@cuckoo-pos/core';
import { formatCurrency } from '@/utils/format';
import styles from './Modifiers.module.css';
import clsx from 'clsx';
import { X } from 'lucide-react';

export default function ModifierModal() {
  const {
    isModifierModalOpen,
    modifierTargetItem,
    closeModifierModal,
    addItem,
    settings,
  } = usePOSStore();

  const [selections, setSelections] = useState<CartModifierSelection[]>([]);

  if (!isModifierModalOpen || !modifierTargetItem) return null;

  const item = modifierTargetItem;

  const toggle = (groupId: string, modId: string, maxSel: number) => {
    setSelections((prev) => {
      const existing = prev.find((s) => s.modifierGroupId === groupId);
      if (!existing) {
        return [...prev, { modifierGroupId: groupId, selectedModifierIds: [modId] }];
      }
      const selected = existing.selectedModifierIds;
      if (selected.includes(modId)) {
        return prev.map((s) =>
          s.modifierGroupId === groupId
            ? { ...s, selectedModifierIds: s.selectedModifierIds.filter((id) => id !== modId) }
            : s,
        );
      }
      if (selected.length >= maxSel) {
        // Replace first if single-select
        return prev.map((s) =>
          s.modifierGroupId === groupId
            ? { ...s, selectedModifierIds: maxSel === 1 ? [modId] : [...s.selectedModifierIds.slice(1), modId] }
            : s,
        );
      }
      return prev.map((s) =>
        s.modifierGroupId === groupId
          ? { ...s, selectedModifierIds: [...s.selectedModifierIds, modId] }
          : s,
      );
    });
  };

  const isSelected = (groupId: string, modId: string) =>
    selections.find((s) => s.modifierGroupId === groupId)?.selectedModifierIds.includes(modId) ?? false;

  const calculatePrice = () => {
    const delta = selections.reduce((sum, sel) => {
      const mg = item.modifierGroups?.find((g) => g.id === sel.modifierGroupId);
      if (!mg) return sum;
      return (
        sum +
        sel.selectedModifierIds.reduce((s, mid) => {
          const mod = mg.modifiers.find((m) => m.id === mid);
          return s + (mod?.priceDelta ?? 0);
        }, 0)
      );
    }, 0);
    return item.price + delta;
  };

  const handleAdd = () => {
    addItem(item, selections, calculatePrice());
    setSelections([]);
    closeModifierModal();
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.title}>{item.name}</h2>
            {item.description && (
              <p className={styles.description}>{item.description}</p>
            )}
          </div>
          <button className={styles.closeBtn} onClick={() => { setSelections([]); closeModifierModal(); }}>
            <X size={18} />
          </button>
        </div>

        <div className={styles.groups}>
          {(item.modifierGroups ?? []).map((group) => (
            <div key={group.id} className={styles.group}>
              <div className={styles.groupHeader}>
                <span className={styles.groupName}>{group.name}</span>
                <span className={styles.groupHint}>
                  {group.maxSelections === 1 ? 'Choose 1' : `Up to ${group.maxSelections}`}
                  {group.minSelections > 0 ? ' · Required' : ' · Optional'}
                </span>
              </div>
              <div className={styles.modifiers}>
                {group.modifiers.map((mod) => {
                  const selected = isSelected(group.id, mod.id);
                  return (
                    <button
                      key={mod.id}
                      className={clsx(styles.modifierBtn, selected && styles.modifierBtnSelected)}
                      onClick={() => toggle(group.id, mod.id, group.maxSelections)}
                    >
                      <span className={styles.modCheck}>{selected ? '✓' : ''}</span>
                      <span className={styles.modName}>{mod.name}</span>
                      {mod.priceDelta !== 0 && (
                        <span className={styles.modPrice}>
                          {mod.priceDelta > 0 ? '+' : ''}
                          {formatCurrency(mod.priceDelta, settings)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className={styles.footer}>
          <span className={styles.totalPrice}>
            {formatCurrency(calculatePrice(), settings)}
          </span>
          <button className={styles.addBtn} onClick={handleAdd}>
            Add to order
          </button>
        </div>
      </div>
    </div>
  );
}
