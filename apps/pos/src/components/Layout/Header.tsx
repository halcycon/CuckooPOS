import { usePOSStore } from '@/store/posStore';
import styles from './Header.module.css';
import {
  Settings,
  LogOut,
  ChefHat,
  PackageSearch,
  BarChart3,
  CreditCard,
} from 'lucide-react';
import clsx from 'clsx';

const NAV_ITEMS = [
  { view: 'pos' as const,      label: 'Till',     icon: CreditCard },
  { view: 'kitchen' as const,  label: 'Kitchen',  icon: ChefHat },
  { view: 'stock' as const,    label: 'Stock',    icon: PackageSearch },
  { view: 'reports' as const,  label: 'Reports',  icon: BarChart3 },
  { view: 'settings' as const, label: 'Settings', icon: Settings },
];

export default function Header() {
  const { currentUser, activeView, setActiveView, openAuthModal, setCurrentUser } =
    usePOSStore();

  return (
    <header className={styles.header}>
      {/* Logo */}
      <div className={styles.logo}>
        <span className={styles.logoIcon}>🐦</span>
        <span className={styles.logoText}>CuckooPOS</span>
      </div>

      {/* Nav */}
      <nav className={styles.nav}>
        {NAV_ITEMS.map(({ view, label, icon: Icon }) => (
          <button
            key={view}
            className={clsx(styles.navBtn, activeView === view && styles.navBtnActive)}
            onClick={() => setActiveView(view)}
            title={label}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {/* User area */}
      <div className={styles.userArea}>
        {currentUser ? (
          <>
            <span className={styles.userName}>{currentUser.name}</span>
            <span className={styles.userRole}>{currentUser.role}</span>
            <button
              className={styles.logoutBtn}
              onClick={() => setCurrentUser(null)}
              title="Sign out"
            >
              <LogOut size={16} />
            </button>
          </>
        ) : (
          <button className={styles.loginBtn} onClick={openAuthModal}>
            Sign In
          </button>
        )}
      </div>
    </header>
  );
}
