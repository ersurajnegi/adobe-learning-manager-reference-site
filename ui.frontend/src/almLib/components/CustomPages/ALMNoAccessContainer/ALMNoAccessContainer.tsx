import styles from './ALMNoAccessContainer.module.css';
import Info from '@spectrum-icons/workflow/Info';
import { GetTranslation } from '../../../utils/translationService';
import { ProgressCircle } from '@adobe/react-spectrum';

const ALMNoAccessContainer = ({ isLoading }: { isLoading: boolean }) => {
  return (
    <div className={styles.noAccessSection}>
      <div className={styles.noAccessContainer}>
        {!isLoading ? (
          <>
            <div className={styles.noAccessIcon}>
              <Info />
            </div>
            <div className={styles.noAccessText}>
              {GetTranslation('alm.default.widget.noAccess')}
            </div>
          </>
        ) : (
          <div className={styles.loadingContainer}>
            <ProgressCircle aria-label="Loading…" size="L" isIndeterminate />
          </div>
        )}
      </div>
    </div>
  );
};

export default ALMNoAccessContainer;
