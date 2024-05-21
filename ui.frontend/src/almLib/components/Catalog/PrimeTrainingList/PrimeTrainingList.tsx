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
import { ProgressBar } from "@adobe/react-spectrum";
import { useCallback, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { useTrainingCard } from "../../../hooks/catalog/useTrainingCard";
import Asterisk from "@spectrum-icons/workflow/Asterisk";
import Star from "@spectrum-icons/workflow/Star";
import {
  PrimeAccount,
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeSearchSnippet,
} from "../../../models/PrimeModels";
import { JOBAID, LEARNING_PROGRAM, OTHER } from "../../../utils/constants";
import { modifyTimeDDMMYY } from "../../../utils/dateTime";
import { navigateToLogin } from "../../../utils/global";
import { canShowPrice, getFormattedPrice } from "../../../utils/price";
import {
  GetTranslation,
  GetTranslationsReplaced,
  formatMap,
} from "../../../utils/translationService";
import styles from "./PrimeTrainingList.module.css";
import { canAddSnippet } from "../../../utils/lo-utils";
import { splitStringIntoArray } from "../../../utils/catalog";
import { ALMEffectivenessDialog } from "../../Common/ALMEffectivenessDialog";
import { ADD_ICON, DOWNLOAD_ICON_WITHOUT_CIRCLE, REMOVE_ICON } from "../../../utils/inline_svg";
import { useJobAids } from "../../../hooks/useJobAids";
import { downloadFile } from "../../../utils/widgets/utils";
import { useAlert } from "../../../common/Alert/useAlert";
import { AlertType } from "../../../common/Alert/AlertDialog";

interface SnippetTranslations {
  note: string;
  badgeName: string;
  moduleName: string;
  skillName: string;
  skillDescription: string;
  jobAidName: string;
  jobAidDescription: string;
  certificationName: string;
  certificationDescription: string;
  certificationOverview: string;
  lpName: string;
  lpDescription: string;
  lpOverview: string;
  courseName: string;
  courseDescription: string;
  courseOverview: string;
  courseTag: string;
  moduleTag: string;
  jobAidTag: string;
  lpTag: string;
  embedLpTag: string;
  discussion: string;
  embedLpName: string;
  embedLpDesc: string;
  embedLpOverview: string;
  recRoleName: string;
  recProductName: string;
}

const snippetTranslations: SnippetTranslations = {
  note: "alm.text.notes",
  badgeName: "alm.text.badges.header",
  moduleName: "alm.training.modules",
  skillName: "alm.catalog.card.skills.label",
  skillDescription: "alm.catalog.card.skills.label",
  jobAidName: "alm.catalog.card.jobAid.plural",
  jobAidDescription: "alm.text.snippetType.description",
  certificationName: "alm.training.certification",
  certificationDescription: "alm.text.snippetType.description",
  certificationOverview: "alm.text.overview",
  lpName: "alm.training.learningProgram",
  lpDescription: "alm.text.snippetType.description",
  lpOverview: "alm.text.overview",
  courseName: "alm.catalog.card.course.plural",
  courseDescription: "alm.text.snippetType.description",
  courseOverview: "alm.text.overview",
  courseTag: "alm.catalog.filter.tags.label",
  moduleTag: "alm.catalog.filter.tags.label",
  jobAidTag: "alm.catalog.filter.tags.label",
  lpTag: "alm.catalog.filter.tags.label",
  embedLpTag: "alm.catalog.filter.tags.label",
  discussion: "alm.text.discussion",
  embedLpName: "alm.training.learningProgram",
  embedLpDesc: "alm.text.snippetType.description",
  embedLpOverview: "alm.text.overview",
  recRoleName: "alm.catalog.filter.roles.label",
  recProductName: "alm.catalog.filter.products.label",
};
const PrimeTrainingList: React.FC<{
  training: PrimeLearningObject;
  guest?: boolean;
  signUpURL?: string;
  almDomain?: string;
  account: PrimeAccount;
  showRating?: boolean;
  showEffectivenessIndex?: boolean;
  handleLoEnrollment?: Function;
  updateLearningObject?: Function;
}> = ({
  training,
  guest,
  signUpURL,
  almDomain,
  account,
  showEffectivenessIndex,
  showRating,
  handleLoEnrollment,
  updateLearningObject,
}) => {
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
    updateLearningObject
  );
  const { formatMessage, locale } = useIntl();
  const [showEffectivenessDialog, setShowEffectivenessDialog] = useState<boolean>(false);
  const [jobAidDownloadUrl, setJobAidDownloadUrl] = useState("");
  const [almAlert] = useAlert();
  const renderSnippets = () => {
    const snippetsArr = training.snippets;
    return snippetsArr.map((snippet: PrimeSearchSnippet) => {
      const snippetType = snippet.snippetType;
      const snippetName = GetTranslation(
        snippetTranslations[snippetType as keyof SnippetTranslations],
        true
      );
      //don't add snippet if it's not a valid snippet type eg- moduleDescription shouldn't be displayed as a snippet
      const addSnippet = snippetName ? canAddSnippet(snippetType, training) : false;
      const snippetHtml = `<div class="${styles.snippet}">${snippet.snippet}</div>`;
      return addSnippet ? (
        <div className={styles.snippetContainer}>
          {snippetName}: <div dangerouslySetInnerHTML={{ __html: snippetHtml }} />
        </div>
      ) : (
        ""
      );
    });
  };

  const skillsAsString = skillNames;

  const formatLabel = useMemo(() => {
    return format ? GetTranslation(`${formatMap[format]}`, true) : "";
  }, [format]);
  const trainingTypeLabel = useMemo(() => {
    return type ? GetTranslation(`alm.training.${type}`, true) : "";
  }, [type]);

  const priceHtml = useMemo(() => {
    if (training.price && canShowPrice(account)) {
      return (
        <div className={`${styles.loFormat} ${styles.price}`}>
          {getFormattedPrice(training.price)}
        </div>
      );
    }
    return null;
  }, [account, training.price]);

  const showStateButton = () => {
    let buttonText = formatMessage({
      id: "alm.text.explore",
    });

    if (type === JOBAID) {
      return (
        <button className={styles.exploreButton} onClick={exploreClickHandler}>
          {buttonText}
        </button>
      );
    }

    if (enrollment) {
      buttonText = formatMessage({
        id: "alm.text.visit",
      });
    }
    return (
      <button className={styles.exploreButton} onClick={handleNavigation}>
        {buttonText}
      </button>
    );
  };

  const publishedDate = useMemo(() => {
    let translationKey = "alm.card.published.date";
    let dateText =
      training?.loType === LEARNING_PROGRAM ? training?.dateUpdated : training?.datePublished;
    let id = "primelxp-datePublished";
    return dateText
      ? {
          translationKey,
          value: modifyTimeDDMMYY(dateText, locale),
          id,
        }
      : {};
  }, [training?.loType, training?.dateUpdated, training?.datePublished, locale]);

  const dueDate = useMemo(() => {
    let translationKey = "alm.card.due.date";
    let id = "primelxp-dateDue";
    let dateText = "";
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
    : GetTranslation("alm.not.applicable");
  const descriptionValue = description || overview;

  let progressPercentTitle = useMemo(() => {
    if (!enrollment) return "";
    return formatMessage(
      {
        id: "alm.catalog.card.progress.percent",
        defaultMessage: `${enrollment?.progressPercent}% complete`,
      },
      { "0": enrollment?.progressPercent }
    );
  }, [enrollment, formatMessage]);

  const toggleEffectivenessDialog = () => {
    setShowEffectivenessDialog(value => !value);
  };

  const getNotRatedTemplate = (handleClick = false) => {
    const label = GetTranslation("text.notRated");
    return (
      <>
        <span
          className={styles.notRatedContainer}
          aria-label={label}
          title={label}
          onClick={() => handleClick && toggleEffectivenessDialog()}
        >
          {/*  this icons will be changed once confirmed from UX side */}
          <Asterisk />
          {GetTranslation("text.nr")}
        </span>
      </>
    );
  };
  const getRatingsTemplate = useMemo(() => {
    const rating = training.rating;
    if (!rating || rating.ratingsCount === 0) {
      return getNotRatedTemplate();
    }
    const { ratingsCount, averageRating: avgRating } = rating;
    let messageId = "text.starRatingForUsers";
    let messageParams: any = { avgRating, ratingsCount };
    if (ratingsCount === 1) {
      messageId = "text.starRatingForUser";
      messageParams = { avgRating };
    }
    let ratingLabel = formatMessage({ id: messageId }, messageParams);
    return (
      <div className={styles.ratingsContainer} title={ratingLabel}>
        {<Star />}
        <span className={styles.rating}>{avgRating}/5</span> ({ratingsCount})
      </div>
    );
  }, [training.rating, formatMessage]);
  const getEffectivenessIndexTemplate = () => {
    const effectivenessIndex = training.effectivenessIndex;
    if (effectivenessIndex === 0) {
      return getNotRatedTemplate(true);
    }
    const label = GetTranslationsReplaced(
      `alm.title.effectiveness.rated.${training.loType}`,
      {
        loName: name,
        effectiveness: effectivenessIndex,
      },
      true
    );
    const uiLabel =
      GetTranslation(`effectiveness.heading.${training.loType}`, true) + " " + effectivenessIndex;
    return (
      <a
        className={styles.ratingsContainer}
        onClick={toggleEffectivenessDialog}
        aria-label={label}
        title={label}
        href="javascript:void(0)"
      >
        <span className={`${styles.rating} ${styles.effectiveness}`}>{uiLabel}</span>
      </a>
    );
  };
  const handleNavigation = () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    guest ? navigateToLogin(signUpURL, training.id, almDomain) : cardClickHandler();
  };

  const showDownloadButtonForJobAid = useMemo(() => {
    const isJobAid = type === JOBAID;
    if (isJobAid) {
      const trainingJobAidResource = training.instances[0]?.loResources[0]?.resources?.[0];
      if (trainingJobAidResource) {
        const downloadUrl = trainingJobAidResource.downloadUrl;
        const jobAidContentType = trainingJobAidResource.contentType;
        setJobAidDownloadUrl(downloadUrl);
        return isJobAid && jobAidContentType !== OTHER && downloadUrl;
      }
    }
  }, [training?.instances?.length, type]);

  const getExtraDetailsHtml = () => {
    return (
      <>
        {/* Due Date starts */}
        <div className={styles.dueDateContainer}>
          {dueDate.translationKey && (
            <>
              <span
                className={styles.dueDateLabel}
                id={dueDate.id}
                data-automationid={`${name}-${dueDate.id}`}
              >
                {formatMessage({ id: dueDate.translationKey })}
                <span className={styles.separator} aria-hidden="true">
                  :
                </span>
              </span>
              <span title={dueDate.value}>{dueDate.value}</span>
            </>
          )}
        </div>
        {/* Due Date ends */}
        {/* Progess Bar starts */}
        {
          <div className={styles.progressContainer}>
            <ProgressBar
              showValueLabel={false}
              value={enrollment.progressPercent}
              UNSAFE_className={styles.progressBar}
            />
            <span className={styles.progressValueText} title={progressPercentTitle}>
              {progressPercentTitle}
            </span>
          </div>
        }
        {/* Progess Bar ends */}
      </>
    );
  };

  const addToMyListClickHandler = async () => {
    try {
      await enroll();
      almAlert(true, GetTranslation("alm.jobaid.added", true), AlertType.success);
    } catch (error) {
      almAlert(true, GetTranslation("alm.enrollment.error"), AlertType.error);
    }
  };

  const exploreClickHandler = useCallback(async () => {
    try {
      await enroll();
      handleJobAidClick(training);
    } catch (error) {
      almAlert(true, GetTranslation("alm.enrollment.error"), AlertType.error);
    }
  }, [almAlert, enroll, handleJobAidClick, training]);

  const downloadClickHandler = useCallback(async () => {
    try {
      if (!enrollment) {
        await enroll();
        almAlert(true, GetTranslation("alm.jobaid.added", true), AlertType.success);
      }

      if (jobAidDownloadUrl) {
        downloadFile(jobAidDownloadUrl);
      }
    } catch (error) {
      almAlert(true, GetTranslation("alm.enrollment.error"), AlertType.error);
    }
  }, [enrollment, jobAidDownloadUrl, enroll, almAlert]);

  const getExtraDetailsHtmlForJobAid = () => {
    const addLabel = GetTranslation("alm.overview.job.aid.add.from.list");
    const removeLabel = GetTranslation("alm.overview.job.aid.remove.from.list");
    const downloadLabel = GetTranslation("alm.text.download");
    return (
      <>
        {/* Add/Remove my learning  starts */}
        {enrollment ? (
          <div className={styles.dueDateContainer}>
            <span className={styles.icon}>{REMOVE_ICON()}</span>
            <a
              className={styles.addRemoveLink}
              href="javascript:void(0)"
              title={removeLabel}
              onClick={unenroll}
            >
              {removeLabel}
            </a>
          </div>
        ) : (
          <div className={styles.dueDateContainer}>
            <span className={styles.icon}>{ADD_ICON()}</span>
            <a
              className={styles.addRemoveLink}
              href="javascript:void(0)"
              title={addLabel}
              onClick={addToMyListClickHandler}
            >
              {addLabel}
            </a>
          </div>
        )}
        {/* Add/Remove my learning ends */}
        {/* Download starts */}
        {showDownloadButtonForJobAid && (
          <div className={`${styles.progressContainer} ${styles.block}`}>
            <span className={styles.icon}>{DOWNLOAD_ICON_WITHOUT_CIRCLE()}</span>
            <a
              className={styles.addRemoveLink}
              href="javascript:void(0)"
              title={downloadLabel}
              onClick={downloadClickHandler}
            >
              {downloadLabel}
            </a>
          </div>
        )}
        {/* Download ends */}
      </>
    );
  };

  const getExtraDetailsTemplate = () => {
    if (enrollment && type !== JOBAID) {
      return getExtraDetailsHtml();
    }
    if (type === JOBAID) {
      return getExtraDetailsHtmlForJobAid();
    }
    return null;
  };
  const getNameHtml = useMemo(() => {
    const isJobAid = type === JOBAID;
    const action = isJobAid ? exploreClickHandler : handleNavigation;
    return (
      <a className={styles.title} href="javascript:void(0)" onClick={action}>
        {name}
      </a>
    );
  }, [exploreClickHandler, handleNavigation, name, type]);
  return (
    <>
      <li className={styles.listItem}>
        <div className={styles.detailsContainer}>
          <div className={styles.imageContainer} style={{ ...listThumbnailBgStyle }}>
            {priceHtml}
          </div>
          <div className={styles.loDetailsContainer}>
            {getNameHtml}
            <div className={styles.extraDetails}>
              <span className={styles.details}>{trainingTypeLabel}</span>
              {formatLabel && (
                <>
                  <span className={styles.dot}></span>
                  <span className={styles.details}>{formatLabel}</span>
                </>
              )}
              {/* Due/Published Date Starts */}
              {publishedDate.translationKey && (
                <>
                  <span className={styles.dot}></span>
                  <span
                    className={styles.details}
                    id={publishedDate.id}
                    data-automationid={`${name}-${publishedDate.id}`}
                  >
                    {formatMessage({ id: publishedDate.translationKey })}
                    <span>{publishedDate.value}</span>
                  </span>
                </>
              )}
              {/* Due/Published Date Ends */}
            </div>
            <p className={styles.description} title={descriptionValue}>
              {descriptionValue}
            </p>

            <div className={styles.skillsContainer}>
              <div className={styles.loSkillsData}>
                {
                  <>
                    <span className={styles.skillsLabel}>
                      {GetTranslation("alm.catalog.card.skills.label", true)}:
                    </span>
                    <span className={styles.skills} title={skillValue}>
                      {skillValue}
                    </span>
                  </>
                }
              </div>
              {getExtraDetailsTemplate()}
            </div>
          </div>
        </div>
        <div className={styles.actionsContainer}>
          <div className={styles.scoreContainer}>
            {showRating && getRatingsTemplate}
            {showEffectivenessIndex && getEffectivenessIndexTemplate()}
          </div>
          <div>{showStateButton()}</div>
        </div>
      </li>
      {showEffectivenessDialog && (
        <ALMEffectivenessDialog training={training} onClose={toggleEffectivenessDialog} />
      )}
    </>
  );
};

export default PrimeTrainingList;
