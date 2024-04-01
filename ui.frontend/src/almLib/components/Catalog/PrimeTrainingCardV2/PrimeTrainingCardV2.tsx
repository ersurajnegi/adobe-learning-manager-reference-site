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
import { useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { useTrainingCard } from "../../../hooks/catalog/useTrainingCard";
import Star from "@spectrum-icons/workflow/Star";
import BookmarkSingleOutline from "@spectrum-icons/workflow/BookmarkSingleOutline";
import Cancel from "@spectrum-icons/workflow/Cancel";
import BookmarkSingle from "@spectrum-icons/workflow/BookmarkSingle";
import {
  PrimeLearningObject,
  PrimeLearningObjectInstance,
} from "../../../models/PrimeModels";
import { JOBAID } from "../../../utils/constants";
import {
  convertSecondsToTimeText,
  modifyTimeDDMMYY,
} from "../../../utils/dateTime";
import { navigateToLogin } from "../../../utils/global";
import {
  ADD_BUTTON_SVG,
  CALENDAR_ICON_SVG,
  SEND_SVG,
  SKILLS_SVG,
  THREE_DOTS_MENU_SVG,
} from "../../../utils/inline_svg";
import { getFormattedPrice, isCommerceEnabled } from "../../../utils/price";
import {
  formatMap,
  GetTranslation,
  GetTranslationReplaced,
} from "../../../utils/translationService";
import { ALMStarRating } from "../../ALMRatings";
import styles from "./PrimeTrainingCardV2.module.css";
import { useTrainingPage } from "../../../hooks";
import { useJobAids } from "../../../hooks/useJobAids";
import { useCanShowRating } from "../../../utils/hooks";

const UNDO_ACTIONS = {
  unSaved: "unSaved",
  dontRecommend: "dontRecommend",
};

const PrimeTrainingCardV2: React.FC<{
  training: PrimeLearningObject;
  guest?: boolean;
  signUpURL?: string;
  almDomain?: string;
}> = ({ training, guest, signUpURL, almDomain }) => {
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

  const [isHovered, setIsHovered] = useState(false);
  const { formatMessage, locale } = useIntl();
  const ratingsCount = training?.rating?.ratingsCount;
  const avgRating = training?.rating?.averageRating;
  const fomatLabel = useMemo(() => {
    return format ? GetTranslation(`${formatMap[format]}`, true) : "";
  }, [format]);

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
  return (
    <div className={styles.card}>
      <div
        className={`${styles.upper} ${undoContainerType ? styles.hidden : ""}`}
        aria-hidden={undoContainerType ? true : false}
      >
        <div className={styles.imageContainer} style={{ ...cardBgStyle }}>
          <div className={styles.loFormat}>{fomatLabel}</div>
          {!enrollment?.id && (
            <div className={styles.actionIcon}>{ADD_BUTTON_SVG()}</div>
          )}
          <div
            className={`${styles.duration}  ${
              enrollment?.id ? styles.enrolled : ""
            }`}
          >
            {convertSecondsToTimeText(training.duration)}
          </div>
          {enrollment?.id && (
            <ProgressBar
              showValueLabel={false}
              value={enrollment.progressPercent}
              UNSAFE_className={styles.progressBar}
            />
          )}
          <div className={styles.imageFlipContainer}>
            {/* Matching Parameters starts */}
            {/* <h4 className={styles.matchingParamsHeader}>Matching Parameters</h4>
            <p className={styles.matchingParams}>
              Adobe Acrobat, Automation Engineer (Beginner) Adobe Acrobat,
              Automation Engineer (Beginner)
            </p> */}
            {/* Matching Parameters ends */}

            {/* Description Starts */}
            <p className={`${styles.description}`}>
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
          <div className={styles.skills}>
            {SKILLS_SVG()}
            <span className={styles.skillName}>{skillNames}</span>
          </div>
          <div className={styles.ratingsContainer}>
            {<Star />}
            <span className={styles.rating}>4.2/5</span> (500)
          </div>
        </div>
        {/* SKILLS Row ENDS */}

        {/* Title Row Starts */}
        <div className={styles.titleContainer}>
          <h2 className={styles.title}>{name}</h2>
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
        </div>
        {/* Title Row Ends */}
        {/* Author Row Starts */}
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
        {/* Author Row Ends */}
        {/* Recommend reason row starts */}
        <div className={styles.recoContainer}>
          <span className={styles.recoReason}>
            Recommended for your designation
          </span>
        </div>
        {/* Recommend reason row ends */}
        {/* Action Button starts */}
        <div className={styles.actionContainer}>
          <button className={styles.actionButton}>Start</button>
          <button
            className={styles.actionDontRecommend}
            onClick={() => setUndoContainerType(UNDO_ACTIONS.unSaved)}
          >
            <Cancel />
          </button>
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
