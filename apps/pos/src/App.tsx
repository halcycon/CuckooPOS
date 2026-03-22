import { useEffect } from 'react';
import { usePOSStore } from '@/store/posStore';
import { DEMO_CATEGORIES, DEMO_ITEMS } from '@/utils/demoData';
import Header from '@/components/Layout/Header';
import POSPage from '@/pages/POSPage';
import SettingsPage from '@/pages/SettingsPage';
import PlaceholderPage from '@/pages/PlaceholderPage';
import AuthModal from '@/components/AuthModal/AuthModal';
import TabManager from '@/components/TabManager/TabManager';
import ModifierModal from '@/components/Modifiers/ModifierModal';
import styles from './App.module.css';

export default function App() {
  const { activeView, setCategories, setItems, categories } = usePOSStore();

  // Load demo catalogue on first run
  useEffect(() => {
    if (categories.length === 0) {
      setCategories(DEMO_CATEGORIES);
      setItems(DEMO_ITEMS);
    }
  }, []);

  const renderView = () => {
    switch (activeView) {
      case 'pos':      return <POSPage />;
      case 'settings': return <SettingsPage />;
      case 'kitchen':  return <PlaceholderPage title="Kitchen Screen" description="Display incoming food & drink orders for kitchen staff in real-time." icon="👨‍🍳" />;
      case 'stock':    return <PlaceholderPage title="Stock Management" description="Track inventory levels, perform stock-takes, and manage supplier orders." icon="📦" />;
      case 'reports':  return <PlaceholderPage title="Reports & Analytics" description="View sales summaries, top products, and financial reports." icon="📊" />;
      default:         return <POSPage />;
    }
  };

  return (
    <div className={styles.app}>
      <Header />
      <div className={styles.content}>
        {renderView()}
      </div>

      {/* Global modals */}
      <AuthModal />
      <TabManager />
      <ModifierModal />
    </div>
  );
}
