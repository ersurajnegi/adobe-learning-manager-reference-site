import { useState, useEffect } from 'react';
import { Portal } from '../../Portal';
import { PrimeAccount, PrimeLearningObject } from '../../../models/PrimeModels';
import styles from './PrimeTrainingRelatedLoList.module.css';
import { PrimeTrainingRelatedLO } from '../PrimeTrainingRelatedLO';
import { Skill } from '../../../models';
import { GetTranslationsReplaced } from '../../../utils/translationService';
import { CROSS_ICON } from '../../../utils/inline_svg';
import { PrimeTrainingList } from '../../Catalog/PrimeTrainingList';
import {
  showEffectivenessIndex,
  showRating,
} from '../../Widgets/ALMPrimeStrip/ALMPrimeStrip.helper';
import { ALMLoader } from '../../Common/ALMLoader';
import { ALMPopup } from '../../ALMPopup';

const PrimeTrainingRelatedLoList: React.FC<{
  relatedLOs: PrimeLearningObject[];
  skills: Skill[];
  relatedLoText: string;
  showDescription?: string;
  totalCount?: number;
  trainingName?: string;
  account?: PrimeAccount;
  loadAllItems?: () => Promise<void>;
  updateBookMark: (isBookmarked: boolean, loId: string) => Promise<void | undefined>;
}> = props => {
  const {
    relatedLOs,
    skills,
    relatedLoText,
    showDescription,
    totalCount,
    trainingName,
    account,
    loadAllItems,
    updateBookMark,
  } = props;

  
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<(() => void) | null>(null);

  const remainingCount = totalCount ? totalCount - 3 : 0;
  const showSeeAllButton = remainingCount > 0;
  const allItemsLoaded = relatedLOs.length >= (totalCount || 0);

  // Prevent background scrolling when modal is open
  useEffect(() => {
    if (showModal) {
      document.body.classList.add(styles.noScroll);
    } else {
      document.body.classList.remove(styles.noScroll);
    }
    return () => {
      document.body.classList.remove(styles.noScroll);
    };
  }, [showModal]);

  useEffect(() => {
    if (!showModal && pendingNavigation) {
      const timer = setTimeout(() => {
        pendingNavigation();
        setPendingNavigation(null);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [showModal, pendingNavigation]);

  const openModal = async () => {
    setShowModal(true);
    // Load all items only if not already loaded
    if (loadAllItems && !allItemsLoaded) {
      setIsLoading(true);
      await loadAllItems();
      setIsLoading(false);
    }
  };
  
  const closeModal = () => setShowModal(false);

  const closeModalAndNavigate = (navigationFn: () => void) => {
    setPendingNavigation(() => navigationFn);
    setShowModal(false);
  };

  // Only show 3 items outside of modal
  const displayedLOs = relatedLOs.slice(0, 3);

  return (
    <>
      <div className={styles.headerText} data-automationid={relatedLoText}>
        {relatedLoText}
      </div>
      <div className={styles.descriptionText}>{showDescription}</div>
      {displayedLOs.map((relatedLO, id) => (
        <>
          <PrimeTrainingRelatedLO
            relatedLO={relatedLO}
            skills={skills}
            updateBookMark={updateBookMark}
            key={relatedLO.id}
          ></PrimeTrainingRelatedLO>
          {id !== displayedLOs.length - 1 && <div className={styles.seperator}></div>}
        </>
      ))}
      {showSeeAllButton && (
        <button className={styles.seeAllButton} onClick={openModal}>
          {GetTranslationsReplaced('text.seeAllMore', { count: remainingCount }, true)}
        </button>
      )}

      {/* Modal rendered via Portal to escape stacking context */}
      {showModal && (
        <Portal selector="body">
          {/* Modal Overlay */}
          <div className={styles.modalOverlay} onClick={closeModal} />

          {/* Modal using ALMPopup */}
          <ALMPopup
            id="related-lo-modal"
            direction="center"
            isOpen={showModal}
            onClose={closeModal}
            dialogClass={styles.relatedLoModal}
          >
            <div className={styles.modalContainer}>
              <div className={styles.modalHeader}>
                <span className={styles.modalTitle}>{trainingName}</span>
                <button className={styles.modalCloseButton} onClick={closeModal}>
                  {CROSS_ICON()}
                </button>
              </div>
              <div className={styles.modalSubHeader}>
                {GetTranslationsReplaced(
                  'text.alternateCoursesCount',
                  { count: totalCount || 0 },
                  true
                )}
              </div>
              <div className={styles.modalBody}>
                <ul className={styles.trainingListContainer}>
                  {relatedLOs.map(lo => (
                    <PrimeTrainingList
                      training={lo}
                      key={lo.id}
                      account={account!}
                      showRating={showRating(lo, account!)}
                      showEffectivenessIndex={showEffectivenessIndex(lo, account!)}
                      onBeforeNavigate={closeModalAndNavigate}
                    />
                  ))}
                </ul>
                {isLoading && (
                  <div className={styles.loaderContainer}>
                    <ALMLoader />
                  </div>
                )}
              </div>
            </div>
          </ALMPopup>
        </Portal>
      )}
    </>
  );
};
export default PrimeTrainingRelatedLoList;
