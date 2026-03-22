import { useState } from 'react';
import { usePOSStore } from '@/store/posStore';
import { formatCurrency } from '@/utils/format';
import PaymentModal from './PaymentModal';
import styles from './ActionBar.module.css';
import { ClipboardList, CreditCard, Minus } from 'lucide-react';

export default function ActionBar() {
  const {
    lines,
    getTotal,
    openTabManager,
    openAuthModal,
    currentUser,
    settings,
    activeTabId,
    tabs,
  } = usePOSStore();

  const [paymentOpen, setPaymentOpen] = useState(false);

  const total = getTotal();
  const hasItems = lines.length > 0;
  const activeTab = tabs.find((t) => t.id === activeTabId);

  return (
    <>
      <div className={styles.bar}>
        {/* Tab button */}
        <button className={styles.tabBtn} onClick={openTabManager}>
          <ClipboardList size={18} />
          <span>{activeTab ? activeTab.name : 'Tabs'}</span>
        </button>

        {/* Discount placeholder */}
        <button className={styles.discountBtn} disabled={!hasItems}>
          <Minus size={16} />
          <span>Discount</span>
        </button>

        {/* Charge button */}
        <button
          className={styles.chargeBtn}
          disabled={!hasItems}
          onClick={() => {
            if (!currentUser) {
              openAuthModal();
              return;
            }
            setPaymentOpen(true);
          }}
        >
          <CreditCard size={20} />
          <span>
            {hasItems ? `Charge ${formatCurrency(total, settings)}` : 'Charge'}
          </span>
        </button>
      </div>

      <PaymentModal isOpen={paymentOpen} onClose={() => setPaymentOpen(false)} />
    </>
  );
}
