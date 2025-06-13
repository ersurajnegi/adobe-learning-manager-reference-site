import styles from './ALMWidgetLoader.module.css';
import { GetTranslation } from '../../../utils/translationService';
import { ProgressCircle } from '@adobe/react-spectrum';

const ALMWidgetLoader = () => {
  return (
    <div className={styles.loadingContainer}>
      <div className={styles.loadingIcon}>
        <ProgressCircle aria-label={GetTranslation('alm.loading.label')} size="L" isIndeterminate />
      </div>
    </div>
  );
};

export default ALMWidgetLoader;
