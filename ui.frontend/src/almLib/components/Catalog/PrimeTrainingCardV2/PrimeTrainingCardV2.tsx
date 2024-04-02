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
import { useEffect, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { useTrainingCard } from "../../../hooks/catalog/useTrainingCard";
import Star from "@spectrum-icons/workflow/Star";
import Asterisk from "@spectrum-icons/workflow/Asterisk";
import BookmarkSingleOutline from "@spectrum-icons/workflow/BookmarkSingleOutline";
import Cancel from "@spectrum-icons/workflow/Cancel";
import BookmarkSingle from "@spectrum-icons/workflow/BookmarkSingle";
import {
  PrimeAccount,
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeRecommendations,
  PrimeUser,
} from "../../../models/PrimeModels";
import {
  convertSecondsToTimeText,
  modifyTimeDDMMYY,
} from "../../../utils/dateTime";
import {
  ADD_BUTTON_SVG,
  HEART_IN_CIRCLE,
  SKILLS_SVG,
} from "../../../utils/inline_svg";
import {
  formatMap,
  GetTranslation,
  GetTranslationReplaced,
  GetTranslationsReplaced,
  ReplaceAccountTerminology,
} from "../../../utils/translationService";
import styles from "./PrimeTrainingCardV2.module.css";
import { useTrainingPage } from "../../../hooks";
import { useJobAids } from "../../../hooks/useJobAids";
import { account, skill } from "../../../store/reducers";
import { useCanShowRating } from "../../../utils/hooks";
import { Widget, WidgetTypeNew } from "../../../utils/widgets/common";
import { GetCatalogGroupFilterLink } from "../../../utils/widgets/base/EventHandlingBase";
import { handleLinkClick } from "../../../utils/widgets/utils";
import { get } from "http";

const UNDO_ACTIONS = {
  unSaved: "unSaved",
  dontRecommend: "dontRecommend",
};

const LEVELS_NAME_MAP: Record<string, string> = {
  BEGINNER: "beginner",
  INTERMEDIATE: "intermediate",
  ADVANCED: "advanced",
};

const PrimeTrainingCardV2: React.FC<{
  widget: Widget;
  training: PrimeLearningObject;
  account: PrimeAccount;
  user: PrimeUser;
  guest?: boolean;
  signUpURL?: string;
  almDomain?: string;
  showProgressBar?: boolean;
  showDontRecommend?: boolean;
  showBookmark?: boolean;
  showSkills?: boolean;
  showPRLInfo?: boolean;
  showRating?: boolean;
  showRecommendedReason?: boolean;
  showAuthorInfo?: boolean;
  enableAnnouncementRecoUGWLink?: boolean;
  recoReason?: any;
  recoReasonModel?: any;
}> = ({
  widget,
  training,
  account,
  user,
  guest,
  signUpURL,
  almDomain,
  showProgressBar,
  showDontRecommend,
  showBookmark,
  showSkills,
  showPRLInfo,
  showRating,
  showRecommendedReason,
  showAuthorInfo,
  enableAnnouncementRecoUGWLink,
  recoReason,
  recoReasonModel,
}) => {
  const {
    format,
    type,
    skillNames,
    name,
    description,
    imageUrl,
    cardBgStyle,
    enrollment,
    cardClickHandler,
  } = useTrainingCard(training);

  const { enrollmentHandler, unEnrollmentHandler, jobAidClickHandler } =
    useTrainingPage(training.id, "", {}, true);
  const {
    enroll,
    unenroll,
    jobAidAddToListMsg,
    jobAidRemoveToListMsg,
    nameClickHandler,
    isEnrolled,
  } = useJobAids(
    training,
    enrollmentHandler,
    unEnrollmentHandler,
    jobAidClickHandler
  );
  const [undoContainerType, setUndoContainerType] = useState("");
  const [parametersList, setParametersList] = useState(new Set());
  const [parametersById, setParametersById] = useState(new Map());
  const { formatMessage, locale } = useIntl();
  const fomatLabel = useMemo(() => {
    return format ? GetTranslation(`${formatMap[format]}`, true) : "";
  }, [format]);
  // console.log("showProgressBar : ", showProgressBar);
  const dueDateorPublishedDate = useMemo(() => {
    let dateText = "";
    let translationKey = "";
    if (!enrollment) {
      translationKey = "alm.card.published.date";
      dateText = training?.datePublished;
    } else {
      const { completionDeadline, loInstance } = enrollment;
      if (completionDeadline) {
        dateText = completionDeadline;
        translationKey = "alm.card.due.date";
      }
      if ((loInstance as PrimeLearningObjectInstance)?.completionDeadline) {
        dateText = (loInstance as PrimeLearningObjectInstance)
          ?.completionDeadline;
        translationKey = "alm.card.due.date";
      }
    }
    return dateText
      ? {
          translationKey,
          value: modifyTimeDDMMYY(dateText, locale),
        }
      : {};
  }, [enrollment]);

  useEffect(() => {
    if (
      widget.type === WidgetTypeNew.RECOMMENDATIONS_STRIP ||
      (widget.type === WidgetTypeNew.DISCOVERY_RECO &&
        account.recommendationAccountType === "CPENEW")
    ) {
      let allParameters: PrimeRecommendations[] = [];
      let parametersList = new Set();
      if (
        account.recommendationAccountType === "CPENEW" &&
        !account.prlCriteria.enabled
      ) {
        return;
      }
      const products = training.products || [];
      const roles = training.roles || [];
      allParameters = [...products, ...roles];
      const parametersById = new Map(
        allParameters.map((parameter: PrimeRecommendations) => [
          parameter.id,
          parameter,
        ])
      );
      if (
        account.recommendationAccountType === "CPENEW" &&
        !account.prlCriteria.enabled
      ) {
        return;
      }
      widget.attributes?.recommendationConfig?.products?.forEach(
        (product: { id: any }) => {
          if (parametersById.has(product.id)) {
            parametersList.add(product.id);
          }
        }
      );
      widget.attributes?.recommendationConfig?.roles?.forEach(
        (role: { id: any }) => {
          if (parametersById.has(role.id)) {
            parametersList.add(role.id);
          }
        }
      );
      allParameters.forEach((parameter) => {
        if (!parametersList.has(parameter.id)) {
          parametersList.add(parameter.id);
        }
      });

      setParametersList(parametersList);
      setParametersById(parametersById);
    }
  }, [account]);
  const getRatingsTemplate = () => {
    const rating = training.rating;
    if (!rating || rating.ratingsCount == 0) {
      return (
        <>
          <span
            className={styles.notRatedContainer}
            aria-label={GetTranslation("text.notRated")}
          >
            <Asterisk />
            {GetTranslation("text.nr")}
          </span>
        </>
      );
    }
    const ratingsCount = rating.ratingsCount;
    const avgRating = rating.averageRating;

    return (
      <div className={styles.ratingsContainer}>
        {<Star />}
        <span className={styles.rating}>{avgRating}/5</span> ({ratingsCount})
      </div>
    );
  };

  const getRecoReasonTemplate = () => {
    if (
      widget.type === WidgetTypeNew.CATALOG ||
      widget.type === WidgetTypeNew.SEARCH ||
      widget.type === WidgetTypeNew.BOOKMARKS
    ) {
      return "";
    }

    if (widget.type === WidgetTypeNew.ADMIN_RECO) {
      if (recoReasonModel && enableAnnouncementRecoUGWLink) {
        const label = recoReasonModel[0].template.replace(
          new RegExp("{{group_name}}"),
          ""
        );
        const link = `${GetCatalogGroupFilterLink()}?userGroupId=${
          recoReasonModel[0].modelId
        }`;
        return (
          <div className={styles.recoContainer}>
            <span className={styles.recoReason}>
              {label}
              <a
                className={styles.recoReasonGroupLink}
                href="#"
                data-reflink={link}
                title={recoReasonModel[0].modelValues.group_name}
                onClick={(event: any) => {
                  handleLinkClick(event, link);
                }}
              >
                {recoReasonModel[0].modelValues.group_name}
              </a>
            </span>
          </div>
        );
      } else if (recoReason && !enableAnnouncementRecoUGWLink) {
        return (
          <div className={styles.recoContainer}>
            <span className={styles.recoReason}>
              {ReplaceAccountTerminology(recoReason[0])}
            </span>
          </div>
        );
      } else {
        return null;
      }
    }
    return (
      recoReason && (
        <div className={styles.recoContainer}>
          <span className={styles.recoReason}>
            {ReplaceAccountTerminology(recoReason[0])}
          </span>
        </div>
      )
    );
  };
  const getSkillsOrPRLTemplate = () => {
    if (showSkills && !showPRLInfo) {
      return (
        <>
          {SKILLS_SVG()}
          <span className={styles.skillName}>{skillNames}</span>
        </>
      );
    }
    if (showPRLInfo && !showSkills) {
      if (
        widget.type === WidgetTypeNew.RECOMMENDATIONS_STRIP ||
        (widget.type === WidgetTypeNew.DISCOVERY_RECO &&
          account.recommendationAccountType === "CPENEW")
      ) {
        const [firstParameterId] = parametersList;
        if (
          account.recommendationAccountType === "CPENEW" &&
          !account.prlCriteria.enabled
        ) {
          return (
            <>
              {SKILLS_SVG()}
              <span className={styles.skillName}>{skillNames}</span>
            </>
          );
        } else {
          if (parametersList.size == 0) {
            return "";
          }
          return (
            <>
              {HEART_IN_CIRCLE()}
              <span className={styles.skillName}>
                {parametersById.get(firstParameterId)?.name}
              </span>
            </>
          );
        }
      }
      return null;
    }
  };
  const getMatchingParametersTemplate = () => {
    if (
      widget.type == WidgetTypeNew.RECOMMENDATIONS_STRIP ||
      (widget.type === WidgetTypeNew.DISCOVERY_RECO &&
        account.recommendationAccountType === "CPENEW")
      //NEGI commmented for CPENEW
      // && parametersList.size
    ) {
      if (parametersList.size == 0) {
        return (
          <>
            <h4 className={styles.matchingParamsHeader}>
              {GetTranslation("text.matchingParameters")}
            </h4>
            <p className={styles.matchingParams}>{skillNames}</p>
          </>
        );
      }
      const formatedParameterList: string[] = [];
      parametersList.forEach((id) => {
        const parameter: PrimeRecommendations | undefined =
          parametersById.get(id);
        const level = parameter?.levels?.[0];
        if (level) {
          return formatedParameterList.push(
            `${parameter?.name} (${GetTranslation(LEVELS_NAME_MAP[level])})`
          );
        }
        return formatedParameterList.push(`${parameter?.name}`);
      });
      return (
        <>
          <h4 className={styles.matchingParamsHeader}>
            {GetTranslation("text.matchingParameters")}
          </h4>
          <p className={styles.matchingParams}>
            {formatedParameterList.join(", ")}
          </p>
        </>
      );
    }
    return "";
  };

  return (
    <div className={styles.card}>
      <div
        className={`${styles.upper} ${undoContainerType ? styles.hidden : ""}`}
        aria-hidden={undoContainerType ? true : false}
      >
        <div className={styles.imageContainer} style={{ ...cardBgStyle }}>
          <div className={styles.loFormat}>{fomatLabel}</div>
          {!enrollment && (
            <div className={styles.actionIcon}>{ADD_BUTTON_SVG()}</div>
          )}
          <div
            className={`${styles.duration} ${
              showProgressBar ? styles.enrolled : ""
            }`}
          >
            {convertSecondsToTimeText(training.duration)}
          </div>
          {showProgressBar && (
            <ProgressBar
              showValueLabel={false}
              value={enrollment.progressPercent}
              UNSAFE_className={styles.progressBar}
            />
          )}
          <div className={styles.imageFlipContainer}>
            {/* Matching Parameters starts */}
            {showPRLInfo && getMatchingParametersTemplate()}
            {/* Matching Parameters ends */}

            {/* Description Starts */}
            <p
              className={`${styles.description} ${
                showPRLInfo ? styles.descriptionWithParams : ""
              }`}
            >
              {/* ${styles.descriptionWithParam */}
              {description}
            </p>
            {/* Description Ends */}

            {/* Due/Published Date Starts */}
            {dueDateorPublishedDate?.translationKey && (
              <p className={styles.dateText}>
                {formatMessage({ id: dueDateorPublishedDate?.translationKey })}
                <span>{dueDateorPublishedDate?.value}</span>
              </p>
            )}
            {/* Due/Published Date Ends */}
          </div>
        </div>
      </div>
      <div
        className={`${styles.lower} ${undoContainerType ? styles.hidden : ""}`}
        aria-hidden={undoContainerType ? true : false}
      >
        {/* SKILLS Row starts */}
        <div className={styles.skillsContainer}>
          <div className={styles.skills}>{getSkillsOrPRLTemplate()}</div>
          {showRating && getRatingsTemplate()}
        </div>
        {/* SKILLS Row ENDS */}

        {/* Title Row Starts */}
        <div className={styles.titleContainer}>
          <a
            className={styles.title}
            data-automationid="title"
            id="title"
            tabIndex={0}
            href="javascript:void(0)"
          >
            {name}
          </a>
          {showBookmark && (
            <div className={styles.saveUnsaveContainer}>
              {training.isBookmarked ? (
                <span>
                  <BookmarkSingle />
                </span>
              ) : (
                <span>
                  <BookmarkSingleOutline />
                </span>
              )}
            </div>
          )}
        </div>
        {/* Title Row Ends */}
        {/* Author Row Starts */}
        {showAuthorInfo && (
          <div className={styles.authorContainer}>
            <span className={styles.authorName}>
              {formatMessage(
                {
                  id: "alm.card.by.author",
                },
                { 0: training.authorNames?.join(",") }
              )}
            </span>
          </div>
        )}
        {/* Author Row Ends */}
        {/* Recommend reason row starts */}
        {showRecommendedReason && getRecoReasonTemplate()}
        {/* Recommend reason row ends */}
        {/* Action Button starts */}
        <div className={styles.actionContainer}>
          <button className={styles.actionButton}>Start</button>
          {showDontRecommend && (
            <button
              className={styles.actionDontRecommend}
              onClick={() => setUndoContainerType(UNDO_ACTIONS.unSaved)}
            >
              <Cancel />
            </button>
          )}
        </div>
        {/* Action Button ends */}
      </div>
      {/* Undo section starts */}
      <div
        className={`${styles.undoContainer} ${
          undoContainerType ? styles.show : ""
        }`}
      >
        <div className={styles.upperUndoContainer}>
          <h2>"{name}"</h2>
          <span>
            {formatMessage({
              id:
                undoContainerType === UNDO_ACTIONS.unSaved
                  ? "text.unsaved"
                  : "text.removed",
            })}
          </span>
        </div>
        <div className={styles.lowerUndoContainer}>
          <p>
            {formatMessage({
              id:
                undoContainerType === UNDO_ACTIONS.unSaved
                  ? "text.unsaveByMistake"
                  : "text.removedByMistake",
            })}
            <a
              className={styles.undo}
              tabIndex={0}
              onClick={() => setUndoContainerType("")}
            >
              {formatMessage({ id: "action.undo" })}
            </a>
          </p>
        </div>
      </div>
      {/* Undo section ends */}
    </div>
  );
};

export default PrimeTrainingCardV2;
