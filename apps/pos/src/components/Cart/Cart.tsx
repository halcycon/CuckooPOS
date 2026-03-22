import { usePOSStore } from '@/store/posStore';
import type { CartLine } from '@cuckoo-pos/core';
import { formatCurrency } from '@/utils/format';
import styles from './Cart.module.css';
import { Trash2, Plus, Minus } from 'lucide-react';
import clsx from 'clsx';

interface CartLineRowProps {
  line: CartLine;
}

function CartLineRow({ line }: CartLineRowProps) {
  const { updateQuantity, removeItem, settings } = usePOSStore();

  const lineTotal = line.unitPrice * line.quantity;
  const modNames = line.modifiers.flatMap((sel) =>
    sel.selectedModifierIds.map((mid) => {
      const mg = line.item.modifierGroups?.find(
        (g) => g.id === sel.modifierGroupId,
      );
      return mg?.modifiers.find((m) => m.id === mid)?.name ?? '';
    }),
  ).filter(Boolean);

  return (
    <div className={styles.lineRow}>
      <div className={styles.lineInfo}>
        <span className={styles.lineName}>{line.item.name}</span>
        {modNames.length > 0 && (
          <span className={styles.lineMods}>{modNames.join(', ')}</span>
        )}
        {line.notes && <span className={styles.lineNotes}>{line.notes}</span>}
        <span className={styles.linePrice}>
          {formatCurrency(line.unitPrice, settings)}
          {line.quantity > 1 && (
            <span className={styles.lineEach}> × {line.quantity}</span>
          )}
        </span>
      </div>

      <div className={styles.lineControls}>
        <button
          className={styles.qtyBtn}
          onClick={() => updateQuantity(line.id, line.quantity - 1)}
        >
          <Minus size={12} />
        </button>
        <span className={styles.qty}>{line.quantity}</span>
        <button
          className={styles.qtyBtn}
          onClick={() => updateQuantity(line.id, line.quantity + 1)}
        >
          <Plus size={12} />
        </button>
        <button
          className={clsx(styles.qtyBtn, styles.removeBtn)}
          onClick={() => removeItem(line.id)}
        >
          <Trash2 size={12} />
        </button>
      </div>

      <span className={styles.lineTotal}>
        {formatCurrency(lineTotal, settings)}
      </span>
    </div>
  );
}

export default function Cart() {
  const {
    lines,
    clearCart,
    getSubtotal,
    getTaxTotal,
    getTotal,
    getLineCount,
    settings,
    activeTabId,
    tabs,
    pendingQuantity,
    setPendingQuantity,
  } = usePOSStore();

  const activeTab = tabs.find((t) => t.id === activeTabId);
  const subtotal = getSubtotal();
  const taxTotal = getTaxTotal();
  const total = getTotal();
  const itemCount = getLineCount();

  const handleNumpadKey = (key: string) => {
    if (key === 'C') {
      setPendingQuantity('');
      return;
    }
    const current = pendingQuantity;
    if (key === '⌫') {
      setPendingQuantity(current.slice(0, -1));
      return;
    }
    if (current.length < 3) {
      setPendingQuantity(current + key);
    }
  };

  return (
    <div className={styles.cart}>
      {/* Header */}
      <div className={styles.cartHeader}>
        <span className={styles.cartTitle}>
          {activeTab ? `📋 ${activeTab.name}` : 'Order'}
        </span>
        <span className={styles.cartCount}>{itemCount} item{itemCount !== 1 ? 's' : ''}</span>
        {lines.length > 0 && (
          <button className={styles.clearBtn} onClick={clearCart} title="Clear order">
            <Trash2 size={14} />
          </button>
        )}
      </div>

      {/* Lines */}
      <div className={styles.lineList}>
        {lines.length === 0 ? (
          <div className={styles.emptyCart}>
            <span>No items</span>
            <span className={styles.emptyHint}>Tap a product to add it</span>
          </div>
        ) : (
          lines.map((line) => <CartLineRow key={line.id} line={line} />)
        )}
      </div>

      {/* Quantity entry display */}
      {pendingQuantity && (
        <div className={styles.qtyDisplay}>
          <span className={styles.qtyLabel}>Qty: </span>
          <span className={styles.qtyValue}>{pendingQuantity}</span>
          <button className={styles.qtyClear} onClick={() => setPendingQuantity('')}>✕</button>
        </div>
      )}

      {/* Totals */}
      {lines.length > 0 && (
        <div className={styles.totals}>
          <div className={styles.totalRow}>
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal, settings)}</span>
          </div>
          <div className={styles.totalRow}>
            <span>Tax ({settings.taxRate}%)</span>
            <span>{formatCurrency(taxTotal, settings)}</span>
          </div>
          <div className={clsx(styles.totalRow, styles.totalRowGrand)}>
            <span>Total</span>
            <span>{formatCurrency(total, settings)}</span>
          </div>
        </div>
      )}

      {/* Mini numpad for quantity entry */}
      <div className={styles.numpadMini}>
        {['1','2','3','4','5','6','7','8','9','C','0','⌫'].map((k) => (
          <button key={k} className={styles.numpadKey} onClick={() => handleNumpadKey(k)}>
            {k}
          </button>
        ))}
      </div>
    </div>
  );
}
