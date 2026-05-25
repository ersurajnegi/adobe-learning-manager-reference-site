import { useCallback, useEffect, useRef } from 'react';
import { ToastContainer, ToastQueue } from '@react-spectrum/toast';
import { Heading, lightTheme, Provider } from '@adobe/react-spectrum';
import { ALMErrorBoundary } from '../Common/ALMErrorBoundary';
import { ALMLoader } from '../Common/ALMLoader';
import { ALMPopup, ALMPopupContent } from '../ALMPopup/ALMPopup';
import { getALMObject } from '../../utils/global';
import { GetTranslation } from '../../utils/translationService';
import { useExternalLearningAddForm } from '../../hooks/externalLearning';
import { useExternalLearningForm } from '../../hooks/externalLearning/useExternalLearningForm';
import ExternalLearningFormFields from './ExternalLearningFormFields';
import ExternalLearningBreadcrumb from './ExternalLearningBreadcrumb';
import styles from './PrimeExternalLearningAddForm.module.css';

const PrimeExternalLearningAddForm = () => {
  const { externalLearningForm, isLoading, submitExternalLearning } = useExternalLearningAddForm();
  const formState = useExternalLearningForm(externalLearningForm);
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeToastRef = useRef<(() => void) | null>(null);

  const dismissActiveToast = () => {
    closeToastRef.current?.();
    closeToastRef.current = null;
  };

  useEffect(() => {
    return () => {
      if (navTimerRef.current !== null) clearTimeout(navTimerRef.current);
      dismissActiveToast();
    };
  }, []);

  const {
    isUploading,
    isSubmitting,
    setIsSubmitting,
    isConfirmOpen,
    setIsConfirmOpen,
    showToastBackdrop,
    setShowToastBackdrop,
    buildPayload,
    validateForm,
  } = formState;

  const handleNavigateToMyLearning = useCallback(
    () => getALMObject().navigateToMyLearningPage(),
    []
  );
  const handleCancel = useCallback(() => getALMObject().navigateToExternalLearningPage(), []);

  const handleSubmitConfirm = async () => {
    setIsConfirmOpen(false);
    setIsSubmitting(true);
    try {
      await submitExternalLearning(buildPayload());
      setShowToastBackdrop(true);
      dismissActiveToast();
      closeToastRef.current = ToastQueue.info(
        GetTranslation('alm.text.externalLearning.submittedForReview'),
        { timeout: 2000 }
      );
      navTimerRef.current = setTimeout(() => {
        navTimerRef.current = null;
        dismissActiveToast();
        setShowToastBackdrop(false);
        getALMObject().navigateToExternalLearningPage();
      }, 2000);
    } catch (error) {
      console.error('Error submitting external learning', error);
      dismissActiveToast();
      closeToastRef.current = ToastQueue.negative(
        GetTranslation('alm.text.externalLearning.submitError'),
        { timeout: 2000 }
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ALMErrorBoundary>
      <Provider theme={lightTheme} colorScheme={'light'}>
        <div className={styles.pageContainer}>
          <div className={styles.headerContainer}>
            <ExternalLearningBreadcrumb
              onMyLearningClick={handleNavigateToMyLearning}
              onExternalLearningClick={handleCancel}
            />

            <div className={styles.header}>
              <Heading
                level={1}
                UNSAFE_className={styles.label}
                data-automationid="addExternalLearningHeading"
              >
                {GetTranslation('alm.text.addExternalLearning', true)}
              </Heading>
              <div className={styles.actions}>
                <button className={`almButton ${styles.cancelButton}`} onClick={handleCancel}>
                  {GetTranslation('alm.text.cancel', true)}
                </button>
                <button
                  className="almButton primary"
                  type="button"
                  disabled={isUploading || isSubmitting}
                  onClick={() => {
                    if (validateForm()) setIsConfirmOpen(true);
                  }}
                >
                  {GetTranslation('alm.text.submit', true)}
                </button>
              </div>
            </div>

            <p className={styles.description}>
              {GetTranslation('alm.text.addExternalLearning.description', true)}
            </p>
          </div>

          {isLoading && <ALMLoader classes={styles.loader} />}

          {!isLoading && externalLearningForm && (
            <ExternalLearningFormFields form={externalLearningForm} state={formState} />
          )}

          {(showToastBackdrop || isConfirmOpen) && <div className={styles.confirmBackdrop} />}
          <ALMPopup
            id="external-learning-submit-confirm"
            direction="center"
            borderRadius="all"
            isOpen={isConfirmOpen}
            onClose={() => setIsConfirmOpen(false)}
            closeOnClickOutside={false}
            dialogClass={styles.confirmDialog}
          >
            <ALMPopupContent>
              <p className={styles.confirmHeader}>
                {GetTranslation('alm.text.submitExternalLearning')}
              </p>
              <p className={styles.confirmBody}>
                {GetTranslation('alm.text.submitExternalLearning.message')}
              </p>
              <p className={styles.confirmBody}>{GetTranslation('alm.text.doYouWantToContinue')}</p>
              <div className={styles.confirmActions}>
                <button
                  className={`almButton ${styles.cancelButton}`}
                  onClick={() => setIsConfirmOpen(false)}
                >
                  {GetTranslation('alm.overview.unenrollment.confirmationNo')}
                </button>
                <button className="almButton primary" onClick={handleSubmitConfirm}>
                  {GetTranslation('alm.overview.unenrollment.confirmationYes')}
                </button>
              </div>
            </ALMPopupContent>
          </ALMPopup>
        </div>
        <ToastContainer />
      </Provider>
    </ALMErrorBoundary>
  );
};

export default PrimeExternalLearningAddForm;
