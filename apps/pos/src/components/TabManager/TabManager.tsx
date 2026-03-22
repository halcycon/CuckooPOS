import { useState } from 'react';
import { usePOSStore } from '@/store/posStore';
import type { Tab } from '@cuckoo-pos/core';
import { formatCurrency, generateId } from '@/utils/format';
import styles from './TabManager.module.css';
import clsx from 'clsx';
import { X, Plus } from 'lucide-react';

export default function TabManager() {
  const {
    isTabManagerOpen,
    closeTabManager,
    tabs,
    addTab,
    closeTab,
    setActiveTab,
    activeTabId,
    settings,
  } = usePOSStore();

  const [newTabName, setNewTabName] = useState('');

  if (!isTabManagerOpen) return null;

  const openTabs = tabs.filter((t) => t.status === 'open');

  const handleCreateTab = () => {
    const name = newTabName.trim() || `Tab ${openTabs.length + 1}`;
    const tab: Tab = {
      id: generateId('tab'),
      name,
      status: 'open',
      orders: [],
      total: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addTab(tab);
    setNewTabName('');
    setActiveTab(tab.id);
    closeTabManager();
  };

  const handleSelectTab = (tabId: string) => {
    setActiveTab(activeTabId === tabId ? null : tabId);
    closeTabManager();
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.panel}>
        <div className={styles.header}>
          <h2 className={styles.title}>Tabs & Layaways</h2>
          <button className={styles.closeBtn} onClick={closeTabManager}>
            <X size={18} />
          </button>
        </div>

        {/* Create new tab */}
        <div className={styles.createRow}>
          <input
            className={styles.input}
            placeholder="Tab name (e.g. Table 4, John's tab)"
            value={newTabName}
            onChange={(e) => setNewTabName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreateTab()}
          />
          <button className={styles.createBtn} onClick={handleCreateTab}>
            <Plus size={16} />
            New Tab
          </button>
        </div>

        {/* Tab list */}
        <div className={styles.tabList}>
          {openTabs.length === 0 ? (
            <p className={styles.empty}>No open tabs</p>
          ) : (
            openTabs.map((tab) => (
              <div
                key={tab.id}
                className={clsx(styles.tabRow, activeTabId === tab.id && styles.tabRowActive)}
              >
                <button
                  className={styles.tabSelect}
                  onClick={() => handleSelectTab(tab.id)}
                >
                  <span className={styles.tabName}>{tab.name}</span>
                  <span className={styles.tabTotal}>
                    {formatCurrency(tab.total, settings)}
                  </span>
                </button>
                <button
                  className={styles.closeTabBtn}
                  onClick={() => closeTab(tab.id)}
                  title="Close tab"
                >
                  ✓
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
