import { useState } from 'react';
import { usePOSStore } from '@/store/posStore';
import type { User } from '@cuckoo-pos/core';
import styles from './AuthModal.module.css';
import { X, Delete } from 'lucide-react';
import clsx from 'clsx';

// Demo users for local/offline operation
const DEMO_USERS: User[] = [
  { id: 'usr_admin',   name: 'Admin',   email: 'admin@pos',   role: 'admin',   pin: '1234', isActive: true, createdAt: '', updatedAt: '' },
  { id: 'usr_cashier', name: 'Casey',   email: 'casey@pos',   role: 'cashier', pin: '2222', isActive: true, createdAt: '', updatedAt: '' },
  { id: 'usr_manager', name: 'Morgan',  email: 'morgan@pos',  role: 'manager', pin: '3333', isActive: true, createdAt: '', updatedAt: '' },
  { id: 'usr_kitchen', name: 'Kitchen', email: 'kitchen@pos', role: 'kitchen', pin: '4444', isActive: true, createdAt: '', updatedAt: '' },
];

export default function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, setCurrentUser } = usePOSStore();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  if (!isAuthModalOpen) return null;

  const handleKey = (k: string) => {
    setError('');
    if (k === '⌫') {
      setPin((p) => p.slice(0, -1));
      return;
    }
    if (pin.length < 6) setPin((p) => p + k);
  };

  const handleLogin = () => {
    const user = selectedUser
      ? DEMO_USERS.find((u) => u.id === selectedUser.id && u.pin === pin)
      : DEMO_USERS.find((u) => u.pin === pin);

    if (user) {
      setCurrentUser(user);
      setPin('');
      setSelectedUser(null);
      closeAuthModal();
    } else {
      setError('Incorrect PIN');
      setPin('');
    }
  };

  const handleUserSelect = (user: User) => {
    setSelectedUser(user);
    setPin('');
    setError('');
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2 className={styles.title}>Staff Sign In</h2>
          <button
            className={styles.closeBtn}
            onClick={() => { setPin(''); setError(''); closeAuthModal(); }}
          >
            <X size={18} />
          </button>
        </div>

        {/* User tiles */}
        {!selectedUser && (
          <div className={styles.userGrid}>
            {DEMO_USERS.map((u) => (
              <button
                key={u.id}
                className={styles.userTile}
                onClick={() => handleUserSelect(u)}
              >
                <div className={styles.userAvatar}>
                  {u.name.charAt(0).toUpperCase()}
                </div>
                <span className={styles.userName}>{u.name}</span>
                <span className={styles.userRole}>{u.role}</span>
              </button>
            ))}
          </div>
        )}

        {/* PIN entry */}
        {selectedUser && (
          <div className={styles.pinSection}>
            <div className={styles.selectedUser}>
              <div className={styles.userAvatar}>{selectedUser.name.charAt(0)}</div>
              <div>
                <div className={styles.userName}>{selectedUser.name}</div>
                <button className={styles.changeUser} onClick={() => { setSelectedUser(null); setPin(''); }}>
                  Change user
                </button>
              </div>
            </div>

            {/* PIN dots */}
            <div className={styles.pinDots}>
              {[0,1,2,3,4,5].map((i) => (
                <div key={i} className={clsx(styles.dot, pin.length > i && styles.dotFilled)} />
              ))}
            </div>

            {error && <div className={styles.error}>{error}</div>}

            {/* Numpad */}
            <div className={styles.numpad}>
              {['1','2','3','4','5','6','7','8','9','','0','⌫'].map((k, idx) => (
                <button
                  key={idx}
                  className={clsx(styles.numKey, !k && styles.numKeyEmpty)}
                  onClick={() => k && handleKey(k)}
                  disabled={!k}
                >
                  {k === '⌫' ? <Delete size={18} /> : k}
                </button>
              ))}
            </div>

            <button
              className={styles.loginBtn}
              onClick={handleLogin}
              disabled={pin.length < 4}
            >
              Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
