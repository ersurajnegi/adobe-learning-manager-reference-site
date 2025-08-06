import styles from './ALMNoAccessContainer.module.css';
import Info from '@spectrum-icons/workflow/Info';
import { GetTranslation } from '../../../utils/translationService';
import { ALMWidgetLoader } from '../ALMWidgetLoader';

const ALMNoAccessContainer = ({ isLoading }: { isLoading: boolean }) => {
  return (
    <div
      className={`${styles.noAccessSection} ${isLoading ? styles.whiteBackground : styles.widgetBackground}`}
    >
      <div className={styles.noAccessContainer}>
        {!isLoading ? (
          <>
            <div className={styles.noAccessIcon}>
              <Info />
            </div>
            <div
              className={styles.noAccessText}
              aria-label={GetTranslation('alm.default.widget.noAccess')}
            >
              {GetTranslation('alm.default.widget.noAccess')}
            </div>
          </>
        ) : (
          <ALMWidgetLoader />
        )}
      </div>
    </div>
  );
};

export default ALMNoAccessContainer;
