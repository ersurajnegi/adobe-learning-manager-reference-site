import styles from './ALMNoAccessContainer.module.css';
import Info from '@spectrum-icons/workflow/Info';
import { GetTranslation } from '../../../utils/translationService';

const ALMNoAccessContainer = () => {
  return (
    <div className={styles.noAccessSection}>
      <div className={styles.noAccessContainer}>
        <div className={styles.noAccessIcon}>
          <Info />
        </div>
        <div
          className={styles.noAccessText}
          aria-label={GetTranslation('alm.default.widget.noAccess')}
        >
          {GetTranslation('alm.default.widget.noAccess')}
        </div>
      </div>
    </div>
  );
};

export default ALMNoAccessContainer;
