import styles from './ALMNoAccessContainer.module.css';
import Info from '@spectrum-icons/workflow/Info';
import { GetTranslation } from '../../../utils/translationService';
import { ProgressCircle, Provider, lightTheme } from '@adobe/react-spectrum';

const ALMNoAccessContainer = ({ fetchingData }: { fetchingData: boolean }) => {
  return (
    <Provider
      theme={lightTheme}
      colorScheme={'light'}
      UNSAFE_className={styles.noAccessSectionProvider}
    >
      <div className={styles.noAccessContainer}>
        {!fetchingData ? (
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
    </Provider>
  );
};

export default ALMNoAccessContainer;
