import { ReactNode } from 'react';
import styles from './StickyActionBar.module.css';

const StickyActionBar = ({ children }: { children: ReactNode }) => (
  <div className={styles.stickyBar}>{children}</div>
);

export default StickyActionBar;
