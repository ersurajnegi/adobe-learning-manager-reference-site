/**
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable jsx-a11y/aria-role */
import React from 'react';
import {
  PrimeAccount,
  PrimeLearningObject,
} from '../../../models/PrimeModels';
import { COMPLETED, JOBAID, LEARNING_PROGRAM, OTHER } from '../../../utils/constants';
import { modifyTimeDDMMYY } from '../../../utils/dateTime';
import { getALMObject, navigateToLogin } from '../../../utils/global';
import { getFormattedPrice } from '../../../utils/price';
import {
  GetTranslation,
  GetTranslationReplaced,
  GetTranslationsReplaced,
  formatMap,
} from '../../../utils/translationService';
import { canAddSnippet, getTrainingLink } from '../../../utils/lo-utils';
import { splitStringIntoArray } from '../../../utils/catalog';
import { ALMEffectivenessDialog } from '../../Common/ALMEffectivenessDialog';
import { 
  ADD_ICON, 
  DOWNLOAD_ICON_WITHOUT_CIRCLE, 
  REMOVE_ICON, 
  ALTERNATE_COMPLETION_ICON, 
  STANDARD_COMPLETION_ICON 
} from '../../../utils/inline_svg';
import { useJobAids } from '../../../hooks/useJobAids';
import { downloadFile } from '../../../utils/widgets/utils';
import { useAlert } from '../../../common/Alert/useAlert';
import { AlertType } from '../../../common/Alert/AlertDialog';
import { useRatingsTemplate } from '../../../utils/hooks';
import { canShowPrice } from '../PrimeTrainingCardV2/PrimeTrainingCardV2.helper';
import { useDeviceTypeContext } from '../../../contextProviders/DeviceContextProvider';
import {
  TrainingThumbnail,
  TrainingInfo,
  TrainingDescription,
  SnippetsList,
  TrainingSkills,
  TrainingMetadata,
  JobAidActions,
  TrainingRatings,
  TrainingActionButton,
} from './components';
import { useTrainingListLogic } from './hooks/useTrainingListLogic';
import styles from './PrimeTrainingList.module.css';

interface PrimeTrainingListProps {
  training: PrimeLearningObject;
  guest?: boolean;
  signUpURL?: string;
  almDomain?: string;
  account: PrimeAccount;
  showRating?: boolean;
  showEffectivenessIndex?: boolean;
  handleLoEnrollment?: Function;
  updateLearningObject?: Function;
  removeTrainingFromListById?: Function;
}

const PrimeTrainingList: React.FC<PrimeTrainingListProps> = ({
  training,
  guest,
  signUpURL,
  almDomain,
  account,
  showEffectivenessIndex,
  showRating,
  handleLoEnrollment,
  updateLearningObject,
  removeTrainingFromListById,
}) => {
  const { isMobile } = useDeviceTypeContext();

  // Use custom hook for business logic
  const {
    type,
    name,
    descriptionValue,
    listThumbnailBgStyle,
    enrollment,
    formatLabel,
    trainingTypeLabel,
    priceHtml,
    completionStatusHtml,
    publishedDate,
    dueDate,
    skillValue,
    showDownloadButtonForJobAid,
    showEffectivenessDialog,
    toggleEffectivenessDialog,
    handleNavigation,
    addToMyListClickHandler,
    exploreClickHandler,
    downloadClickHandler,
    redirectActionHandler,
    unenroll,
  } = useTrainingListLogic(
    training,
    account,
    guest,
    signUpURL,
    almDomain,
    handleLoEnrollment,
    updateLearningObject,
    removeTrainingFromListById
  );

  const renderPriceHtml = priceHtml ? (
    <div className={`${styles.loFormat} ${styles.price}`}>{priceHtml}</div>
  ) : null;

  const renderMetadata = () => {
    if (enrollment && type !== JOBAID) {
      return <TrainingMetadata enrollment={enrollment} dueDate={dueDate} name={name} />;
    }
    if (type === JOBAID) {
      return (
        <JobAidActions
          isEnrolled={!!enrollment}
          showDownloadButton={!!showDownloadButtonForJobAid}
          onAddToList={addToMyListClickHandler}
          onRemoveFromList={unenroll}
          onDownload={downloadClickHandler}
        />
      );
    }
    return null;
  };

  const getMetadataTemplate = () => {
    if (enrollment && type !== JOBAID) {
      return <TrainingMetadata enrollment={enrollment} dueDate={dueDate} name={name} />;
    }
    if (type === JOBAID) {
      return (
        <JobAidActions
          isEnrolled={!!enrollment}
          showDownloadButton={!!showDownloadButtonForJobAid}
          onAddToList={addToMyListClickHandler}
          onRemoveFromList={unenroll}
          onDownload={downloadClickHandler}
        />
      );
    }
    return null;
  };

  const renderDescription = () => {
    if (training.snippets?.length) {
      return <SnippetsList snippets={training.snippets} training={training} />;
    }
    if (!isMobile && descriptionValue) {
      return <TrainingDescription description={descriptionValue} />;
    }
    return null;
  };

  return (
    <>
      <li className={styles.listItem}>
        <div className={styles.detailsContainer}>
          <TrainingThumbnail
            listThumbnailBgStyle={listThumbnailBgStyle}
            priceHtml={renderPriceHtml}
            completionStatusHtml={completionStatusHtml}
            name={name}
            onClick={redirectActionHandler}
          />
          <div className={styles.loDetailsContainer}>
            <TrainingInfo
              name={name}
              trainingTypeLabel={trainingTypeLabel}
              formatLabel={formatLabel}
              trainingLink={getTrainingLink(training.id, account.id)}
              publishedDate={publishedDate}
              onClick={redirectActionHandler}
            />
            {renderDescription()}
            <div className={styles.skillsContainer}>
              <TrainingSkills skillValue={skillValue} />
              {renderMetadata()}
            </div>
          </div>
        </div>
        {isMobile && descriptionValue && <TrainingDescription description={descriptionValue} />}
        <div className={styles.skillsContainerMobile}>
          <TrainingSkills skillValue={skillValue} />
          {renderMetadata()}
        </div>
        <div className={styles.actionsContainer}>
          <TrainingRatings
            training={training}
            showRating={showRating}
            showEffectivenessIndex={showEffectivenessIndex}
            onEffectivenessClick={toggleEffectivenessDialog}
          />
          <div>
            <TrainingActionButton
              type={type}
              isEnrolled={!!enrollment}
              onExploreClick={exploreClickHandler}
              onNavigate={handleNavigation}
            />
          </div>
        </div>
      </li>
      {showEffectivenessDialog && (
        <ALMEffectivenessDialog training={training} onClose={toggleEffectivenessDialog} />
      )}
    </>
  );
};

export default PrimeTrainingList;
