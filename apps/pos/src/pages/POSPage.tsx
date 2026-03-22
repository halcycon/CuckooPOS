import CategoryBar from '@/components/CategoryBar/CategoryBar';
import ProductGrid from '@/components/ProductGrid/ProductGrid';
import Cart from '@/components/Cart/Cart';
import ActionBar from '@/components/Cart/ActionBar';
import styles from './POSPage.module.css';

export default function POSPage() {
  return (
    <div className={styles.layout}>
      {/* Left: category sidebar */}
      <CategoryBar />

      {/* Centre: product grid */}
      <main className={styles.main}>
        <ProductGrid />
      </main>

      {/* Right: cart + action bar */}
      <aside className={styles.cartPanel}>
        <Cart />
        <ActionBar />
      </aside>
    </div>
  );
}
