import { useCallback } from 'react';
import { Heading, lightTheme, Provider } from '@adobe/react-spectrum';
import { ALMErrorBoundary } from '../Common/ALMErrorBoundary';
import { ALMLoader } from '../Common/ALMLoader';
import { getALMObject } from '../../utils/global';
import { GetTranslation } from '../../utils/translationService';
import { useExternalLearningSettings } from '../../hooks/externalLearning';
import styles from './PrimeAddExternalLearningContainer.module.css';

interface Props {
  onCancel: () => void;
}

const PrimeAddExternalLearningContainer = ({ onCancel }: Props) => {
  const { isLoading } = useExternalLearningSettings();

  const handleNavigateToMyLearning = useCallback(
    () => getALMObject().navigateToMyLearningPage(),
    []
  );

  return (
    <ALMErrorBoundary>
      <Provider theme={lightTheme} colorScheme={'light'}>
        <div className={styles.pageContainer}>
          <div className={styles.headerContainer}>
            <nav className={styles.breadcrumb} aria-label="breadcrumb">
              <button className={styles.breadcrumbLink} onClick={handleNavigateToMyLearning}>
                {GetTranslation('alm.text.myLearning', true)}
              </button>
              <span className={styles.breadcrumbSeparator}>{'>'}</span>
              <button className={styles.breadcrumbLink} onClick={onCancel}>
                {GetTranslation('alm.text.externalLearning', true)}
              </button>
              <span className={styles.breadcrumbSeparator}>{'>'}</span>
              <span className={styles.breadcrumbCurrent}>
                {GetTranslation('alm.text.addExternalLearning', true)}
              </span>
            </nav>

            <div className={styles.header}>
              <Heading
                level={1}
                UNSAFE_className={styles.label}
                data-automationid="addExternalLearningHeading"
              >
                {GetTranslation('alm.text.addExternalLearning', true)}
              </Heading>
              <div className={styles.actions}>
                <button className={`almButton ${styles.cancelButton}`} onClick={onCancel}>
                  {GetTranslation('alm.text.cancel', true)}
                </button>
                <button className={`almButton primary ${styles.submitButton}`}>
                  {GetTranslation('alm.text.submit', true)}
                </button>
              </div>
            </div>

            <p className={styles.description}>
              {GetTranslation('alm.text.addExternalLearning.description', true)}
            </p>
          </div>

          {isLoading && <ALMLoader classes={styles.loader} />}
        </div>
      </Provider>
    </ALMErrorBoundary>
  );
};

export default PrimeAddExternalLearningContainer;
