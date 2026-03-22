import { usePOSStore } from '@/store/posStore';
import styles from './SettingsPage.module.css';

export default function SettingsPage() {
  const { settings, updateSettings } = usePOSStore();

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Settings</h1>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Business</h2>
        <div className={styles.fields}>
          <label className={styles.field}>
            <span>Business Name</span>
            <input
              className={styles.input}
              value={settings.businessName ?? ''}
              onChange={(e) => updateSettings({ businessName: e.target.value })}
            />
          </label>
          <label className={styles.field}>
            <span>Currency Symbol</span>
            <input
              className={styles.input}
              value={settings.currencySymbol}
              onChange={(e) => updateSettings({ currencySymbol: e.target.value })}
              maxLength={3}
            />
          </label>
          <label className={styles.field}>
            <span>Tax Rate (%)</span>
            <input
              className={styles.input}
              type="number"
              min={0}
              max={100}
              value={settings.taxRate}
              onChange={(e) => updateSettings({ taxRate: parseFloat(e.target.value) })}
            />
          </label>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Modules</h2>
        <div className={styles.fields}>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={settings.enableKitchenScreen}
              onChange={(e) => updateSettings({ enableKitchenScreen: e.target.checked })}
            />
            <span>Kitchen Screen</span>
          </label>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={settings.enableTableOrders}
              onChange={(e) => updateSettings({ enableTableOrders: e.target.checked })}
            />
            <span>Table Orders</span>
          </label>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={settings.enableOnlineOrders}
              onChange={(e) => updateSettings({ enableOnlineOrders: e.target.checked })}
            />
            <span>Online Orders</span>
          </label>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Security</h2>
        <div className={styles.fields}>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={settings.requireAuthForVoid}
              onChange={(e) => updateSettings({ requireAuthForVoid: e.target.checked })}
            />
            <span>Require auth to void order</span>
          </label>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={settings.requireAuthForRefund}
              onChange={(e) => updateSettings({ requireAuthForRefund: e.target.checked })}
            />
            <span>Require auth to refund</span>
          </label>
        </div>
      </section>
    </div>
  );
}
