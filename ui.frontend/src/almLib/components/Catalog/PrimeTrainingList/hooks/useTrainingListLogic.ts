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
import { useCallback, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { useTrainingCard } from '../../../../hooks/catalog/useTrainingCard';
import { useJobAids } from '../../../../hooks/useJobAids';
import { useAlert } from '../../../../common/Alert/useAlert';
import { AlertType } from '../../../../common/Alert/AlertDialog';
import {
  PrimeAccount,
  PrimeLearningObject,
  PrimeLearningObjectInstance,
} from '../../../../models/PrimeModels';
import { COMPLETED, JOBAID, LEARNING_PROGRAM, OTHER } from '../../../../utils/constants';
import { modifyTimeDDMMYY } from '../../../../utils/dateTime';
import { getALMObject, navigateToLogin, redirectToLoginAndAbort } from '../../../../utils/global';
import { getFormattedPrice } from '../../../../utils/price';
import { GetTranslation, formatMap } from '../../../../utils/translationService';
import { splitStringIntoArray } from '../../../../utils/catalog';
import { canShowPrice } from '../../PrimeTrainingCardV2/PrimeTrainingCardV2.helper';
import { downloadFile } from '../../../../utils/widgets/utils';
import { STANDARD_COMPLETION_ICON, ALTERNATE_COMPLETION_ICON } from '../../../../utils/inline_svg';
import { storeJobAidIdInNonLoggedMode } from '../../../../utils/overview';

export const useTrainingListLogic = (
  training: PrimeLearningObject,
  account: PrimeAccount,
  guest: boolean | undefined,
  signUpURL: string | undefined,
  almDomain: string | undefined,
  handleLoEnrollment: Function | undefined,
  updateLearningObject: Function | undefined,
  removeTrainingFromListById: Function | undefined
) => {
  const {
    format,
    type,
    skillNames,
    name,
    description,
    listThumbnailBgStyle,
    enrollment,
    cardClickHandler,
    overview,
  } = useTrainingCard(training);

  const { enroll, unenroll, handleJobAidClick } = useJobAids(
    training,
    handleLoEnrollment,
    updateLearningObject,
    undefined,
    removeTrainingFromListById
  );

  const { locale } = useIntl();
  const [showEffectivenessDialog, setShowEffectivenessDialog] = useState<boolean>(false);
  const [jobAidDownloadUrl, setJobAidDownloadUrl] = useState('');
  const [almAlert] = useAlert();

  // Computed values
  const skillsAsString = skillNames;
  const formatLabel = useMemo(() => {
    return format ? GetTranslation(`${formatMap[format]}`, true) : '';
  }, [format]);

  const trainingTypeLabel = useMemo(() => {
    return type ? GetTranslation(`alm.training.${type}`, true) : '';
  }, [type]);

  const priceHtml = useMemo(() => {
    if (canShowPrice(training, account)) {
      return getFormattedPrice(training.price);
    }
    return null;
  }, [account, training.price]);

  const completionStatusHtml = useMemo(() => {
    const isStandardCompleted = training.enrollment?.state === COMPLETED;
    const isAlternateCompleted = training.isAlternateComplete;

    if (isStandardCompleted) {
      return {
        icon: STANDARD_COMPLETION_ICON(),
        title: GetTranslation('text.completed', true),
      };
    }

    if (isAlternateCompleted) {
      return {
        icon: ALTERNATE_COMPLETION_ICON(),
        title: GetTranslation('text.completedViaAlternate', true),
      };
    }

    return null;
  }, [training.enrollment?.state, training.isAlternateComplete]);

  const publishedDate = useMemo(() => {
    const translationKey = 'alm.card.published.date';
    const dateText =
      training?.loType === LEARNING_PROGRAM ? training?.dateUpdated : training?.datePublished;
    const id = 'primelxp-datePublished';
    return dateText
      ? {
          translationKey,
          value: modifyTimeDDMMYY(dateText, locale),
          id,
        }
      : {};
  }, [training?.loType, training?.dateUpdated, training?.datePublished, locale]);

  const dueDate = useMemo(() => {
    const translationKey = 'alm.card.due.date';
    const id = 'primelxp-dateDue';
    let dateText = '';
    if (enrollment) {
      const { completionDeadline, loInstance } = enrollment;
      const primeLoInstance = loInstance as PrimeLearningObjectInstance;
      const completionDeadlineText = completionDeadline || primeLoInstance?.completionDeadline;
      if (completionDeadlineText) {
        dateText = completionDeadlineText;
      }
    }
    return dateText
      ? {
          translationKey,
          value: modifyTimeDDMMYY(dateText, locale),
          id,
        }
      : {};
  }, [enrollment, locale]);

  const skillValue = skillsAsString
    ? splitStringIntoArray(skillsAsString)[0]
    : GetTranslation('alm.not.applicable');

  const descriptionValue = description || overview;

  const showDownloadButtonForJobAid = useMemo(() => {
    const isJobAid = type === JOBAID;
    if (isJobAid) {
      const trainingJobAidResource = training.instances[0]?.loResources?.[0]?.resources?.[0];
      if (trainingJobAidResource) {
        const downloadUrl = trainingJobAidResource.downloadUrl;
        const jobAidContentType = trainingJobAidResource.contentType;
        setJobAidDownloadUrl(downloadUrl);
        return isJobAid && jobAidContentType !== OTHER && downloadUrl;
      }
    }
    return false;
  }, [training?.instances?.length, type]);

  // Event handlers
  const toggleEffectivenessDialog = () => {
    setShowEffectivenessDialog(value => !value);
  };

  const handleNavigation = () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    guest ? navigateToLogin(signUpURL, training.id, almDomain) : cardClickHandler();
  };

  const addToMyListClickHandler = async () => {
    try {
      await enroll();
      almAlert(true, GetTranslation('alm.jobaid.added', true), AlertType.success);
    } catch (error) {
      almAlert(true, GetTranslation('alm.enrollment.error'), AlertType.error);
    }
  };

  const exploreClickHandler = useCallback(async () => {
    try {
      if (guest) {
        storeJobAidIdInNonLoggedMode(training.id);
        redirectToLoginAndAbort(true);
        return;
      }
      await enroll();
      handleJobAidClick(training);
    } catch (error) {
      almAlert(true, GetTranslation('alm.enrollment.error'), AlertType.error);
    }
  }, [almAlert, enroll, handleJobAidClick, training, guest]);

  const downloadClickHandler = useCallback(async () => {
    try {
      if (!enrollment) {
        await enroll();
        almAlert(true, GetTranslation('alm.jobaid.added', true), AlertType.success);
      }

      if (jobAidDownloadUrl) {
        downloadFile(jobAidDownloadUrl);
      }
    } catch (error) {
      almAlert(true, GetTranslation('alm.enrollment.error'), AlertType.error);
    }
  }, [enrollment, jobAidDownloadUrl, enroll, almAlert]);

  const redirectActionHandler = (event: React.MouseEvent<HTMLAnchorElement | HTMLDivElement>) => {
    //getTrainingUrl is provided by the wrapper app then only check for ctrlKey or metaKey
    if (getALMObject().getTrainingUrl && (event.ctrlKey || event.metaKey)) {
      // Let the default behavior happen (open in new tab)
      return;
    }
    event.preventDefault();
    type === JOBAID ? exploreClickHandler() : handleNavigation();
  };

  return {
    // Computed values
    format,
    type,
    name,
    description,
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
    
    // Event handlers
    toggleEffectivenessDialog,
    handleNavigation,
    addToMyListClickHandler,
    exploreClickHandler,
    downloadClickHandler,
    redirectActionHandler,
    unenroll,
  };
};

