import { GetTranslation } from '../../utils/translationService';
import styles from './PrimeExternalLearningAddForm.module.css';

interface Props {
  onMyLearningClick: () => void;
  onExternalLearningClick?: () => void;
  currentLabel?: string;
}

const ExternalLearningBreadcrumb = ({
  onMyLearningClick,
  onExternalLearningClick,
  currentLabel,
}: Props) => (
  <nav className={styles.breadcrumb} aria-label="breadcrumb">
    <button className={styles.breadcrumbLink} onClick={onMyLearningClick}>
      {GetTranslation('alm.text.myLearning', true)}
    </button>
    <span className={styles.breadcrumbSeparator}>{'>'}</span>
    {onExternalLearningClick ? (
      <>
        <button className={styles.breadcrumbLink} onClick={onExternalLearningClick}>
          {GetTranslation('alm.text.externalLearning', true)}
        </button>
        {currentLabel && (
          <>
            <span className={styles.breadcrumbSeparator}>{'>'}</span>
            <span className={styles.breadcrumbCurrent} title={currentLabel}>
              {currentLabel}
            </span>
          </>
        )}
      </>
    ) : (
      <span className={styles.breadcrumbCurrent}>
        {GetTranslation('alm.text.externalLearning', true)}
      </span>
    )}
  </nav>
);

export default ExternalLearningBreadcrumb;
