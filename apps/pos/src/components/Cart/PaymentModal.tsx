import { useState } from 'react';
import { usePOSStore } from '@/store/posStore';
import type { Order, Payment, PaymentMethod } from '@cuckoo-pos/core';
import { formatCurrency, generateId, generateOrderNumber } from '@/utils/format';
import styles from './PaymentModal.module.css';
import { X } from 'lucide-react';
import clsx from 'clsx';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PAYMENT_METHODS: { method: PaymentMethod; label: string; icon: string }[] = [
  { method: 'cash',   label: 'Cash',    icon: '💵' },
  { method: 'card',   label: 'Card',    icon: '💳' },
  { method: 'sumup',  label: 'SumUp',   icon: '📱' },
  { method: 'tab',    label: 'Add to Tab', icon: '📋' },
  { method: 'voucher', label: 'Voucher', icon: '🎟️' },
];

export default function PaymentModal({ isOpen, onClose }: PaymentModalProps) {
  const {
    lines,
    getTotal,
    getSubtotal,
    getTaxTotal,
    clearCart,
    addOrder,
    currentUser,
    activeTabId,
    settings,
  } = usePOSStore();

  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [cashTendered, setCashTendered] = useState('');
  const [complete, setComplete] = useState(false);

  if (!isOpen) return null;

  const total = getTotal();
  const subtotal = getSubtotal();
  const taxTotal = getTaxTotal();
  const tendered = parseFloat(cashTendered) || 0;
  const change = Math.max(0, tendered - total);

  const handleTender = (v: string) => {
    if (v === '⌫') { setCashTendered((p) => p.slice(0, -1)); return; }
    if (v === '.') {
      if (!cashTendered.includes('.')) setCashTendered((p) => p + '.');
      return;
    }
    setCashTendered((p) => (p.length < 8 ? p + v : p));
  };

  const handleComplete = () => {
    const payment: Payment = {
      id: generateId('pay'),
      orderId: '',
      method,
      amount: method === 'cash' ? tendered : total,
      createdAt: new Date().toISOString(),
    };

    const order: Order = {
      id: generateId('ord'),
      orderNumber: generateOrderNumber(),
      type: activeTabId ? 'tab' : 'counter',
      status: 'complete',
      lines,
      userId: currentUser?.id,
      subtotal,
      taxTotal,
      discountTotal: 0,
      total,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
    };

    payment.orderId = order.id;
    addOrder(order);
    clearCart();
    setComplete(true);

    setTimeout(() => {
      setComplete(false);
      setCashTendered('');
      setMethod('cash');
      onClose();
    }, 1800);
  };

  if (complete) {
    return (
      <div className={styles.overlay}>
        <div className={styles.successCard}>
          <div className={styles.successIcon}>✓</div>
          <div className={styles.successText}>Payment Complete!</div>
          {method === 'cash' && change > 0 && (
            <div className={styles.changeText}>
              Change: {formatCurrency(change, settings)}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2 className={styles.title}>Payment</h2>
          <button className={styles.closeBtn} onClick={onClose}><X size={18} /></button>
        </div>

        <div className={styles.body}>
          {/* Method select */}
          <div className={styles.methodGrid}>
            {PAYMENT_METHODS.map(({ method: m, label, icon }) => (
              <button
                key={m}
                className={clsx(styles.methodBtn, method === m && styles.methodBtnActive)}
                onClick={() => setMethod(m)}
              >
                <span className={styles.methodIcon}>{icon}</span>
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Totals */}
          <div className={styles.totals}>
            <div className={styles.totalRow}><span>Subtotal</span><span>{formatCurrency(subtotal, settings)}</span></div>
            <div className={styles.totalRow}><span>Tax</span><span>{formatCurrency(taxTotal, settings)}</span></div>
            <div className={clsx(styles.totalRow, styles.grand)}><span>Total</span><span>{formatCurrency(total, settings)}</span></div>
          </div>

          {/* Cash numpad */}
          {method === 'cash' && (
            <div className={styles.cashSection}>
              <div className={styles.cashDisplay}>
                <span className={styles.cashLabel}>Cash tendered</span>
                <span className={styles.cashAmount}>
                  {cashTendered ? `${settings.currencySymbol}${cashTendered}` : `${settings.currencySymbol}0.00`}
                </span>
                {tendered >= total && (
                  <span className={styles.changeLabel}>
                    Change: {formatCurrency(change, settings)}
                  </span>
                )}
              </div>
              <div className={styles.quickAmounts}>
                {[10, 20, 50].map((v) => (
                  <button
                    key={v}
                    className={styles.quickBtn}
                    onClick={() => setCashTendered(v.toString())}
                  >
                    {settings.currencySymbol}{v}
                  </button>
                ))}
                <button
                  className={styles.quickBtn}
                  onClick={() => setCashTendered(total.toFixed(2))}
                >
                  Exact
                </button>
              </div>
              <div className={styles.numpad}>
                {['7','8','9','4','5','6','1','2','3','.','0','⌫'].map((k) => (
                  <button key={k} className={styles.numKey} onClick={() => handleTender(k)}>
                    {k}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className={styles.footer}>
          <button
            className={styles.chargeBtn}
            onClick={handleComplete}
            disabled={method === 'cash' && tendered < total}
          >
            Charge {formatCurrency(total, settings)}
          </button>
        </div>
      </div>
    </div>
  );
}
