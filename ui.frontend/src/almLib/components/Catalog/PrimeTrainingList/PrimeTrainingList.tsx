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
import { useMemo } from "react";
import { useIntl } from "react-intl";
import { useTrainingCard } from "../../../hooks/catalog/useTrainingCard";
import {
  PrimeLearningObject,
  PrimeSearchSnippet,
} from "../../../models/PrimeModels";
import { JOBAID, LO_TYPES, SNIPPET_TYPES } from "../../../utils/constants";
import { modifyTimeDDMMYY } from "../../../utils/dateTime";
import { navigateToLogin } from "../../../utils/global";
import { useCanShowRating } from "../../../utils/hooks";
import { getFormattedPrice, isCommerceEnabled } from "../../../utils/price";
import { GetTranslation, formatMap } from "../../../utils/translationService";
import { ALMStarRating } from "../../ALMRatings";
import styles from "./PrimeTrainingList.module.css";

const PrimeTrainingList: React.FC<{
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
    listThumbnailBgStyle,
    enrollment,
    cardClickHandler,
  } = useTrainingCard(training);
  const { formatMessage, locale } = useIntl();

  const avgRating = training?.rating?.averageRating;
  const ratingsCount = training?.rating?.ratingsCount;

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

  const renderSnippets = () => {
    const snippetsArr = training.snippets;
    return snippetsArr.map((snippet: PrimeSearchSnippet) => {
      const snippetType = snippet.snippetType;
      const snippetName = GetTranslation(
        snippetTranslations[snippetType as keyof SnippetTranslations],
        true
      );
      let addSnippet = true;

      // Conditions not show snippets
      switch (snippetType) {
        case SNIPPET_TYPES.CERTIFICATION_NAME:
          if (
            training.loType === LO_TYPES.LEARNING_PROGRAM ||
            training.loType === LO_TYPES.CERTIFICATION
          )
            addSnippet = false;
          break;
        case SNIPPET_TYPES.COURSE_NAME:
          if (training.loType === LO_TYPES.COURSE) addSnippet = false;
          break;
        case SNIPPET_TYPES.COURSE_DESCRIPTION:
        case SNIPPET_TYPES.COURSE_OVERVIEW:
          if (
            training.loType === LO_TYPES.LEARNING_PROGRAM ||
            training.loType === LO_TYPES.CERTIFICATION
          )
            addSnippet = false;
          break;
        case SNIPPET_TYPES.LP_NAME:
          if (
            training.loType === LO_TYPES.LEARNING_PROGRAM ||
            training.loType === LO_TYPES.CERTIFICATION
          ) {
            addSnippet = false;
          }
          break;
        case SNIPPET_TYPES.JOB_AID_DESCRIPTION:
          if (
            training.loType === LO_TYPES.LEARNING_PROGRAM ||
            training.loType === LO_TYPES.CERTIFICATION ||
            training.loType === LO_TYPES.COURSE
          ) {
            addSnippet = false;
          }
          break;
        case SNIPPET_TYPES.JOB_AID_NAME:
          if (training.loType === LO_TYPES.JOB_AID) addSnippet = false;
          break;
        default:
          break;
      }

      const htmlWithClass = `<div class="${styles.snippet}">${snippet.snippet}</div>`;
      return addSnippet ? (
        <div className={styles.snippetContainer}>
          {snippetName}:{" "}
          <div dangerouslySetInnerHTML={{ __html: htmlWithClass }} />
        </div>
      ) : (
        ""
      );
    });
  };

  const skillsAsString = skillNames;
  const descriptionHtml = description ? (
    <p
      className={styles.description}
      aria-label={description}
      tabIndex={0}
      data-automationid="trainingDescription"
    >
      {description}
    </p>
  ) : (
    ""
  );

  const enrollmentHtml = enrollment ? (
    <>
      <ProgressBar
        showValueLabel={false}
        value={enrollment.progressPercent}
        UNSAFE_className={styles.progressBar}
      />{" "}
      <span className={styles.progressValueText}>
        {enrollment.progressPercent}%{" "}
        {formatMessage({
          id: "alm.catalog.card.complete.label",
          defaultMessage: "Complete",
        })}
      </span>
    </>
  ) : (
    ""
  );
  const hasCompletedTrainingHtml = enrollment?.hasPassed ? (
    type !== JOBAID ? (
      <div className={styles.completed}>
        {formatMessage({
          id: "alm.catalog.card.complete.label",
          defaultMessage: "Complete",
        })}
      </div>
    ) : (
      ""
    )
  ) : (
    enrollmentHtml
  );

  const completionDeadline = useMemo(() => {
    if (!enrollment) return "";
    const { completionDeadline, loInstance } = enrollment;
    if (completionDeadline) {
      return completionDeadline;
    }
    if (loInstance?.completionDeadline) {
      return loInstance?.completionDeadline;
    }
  }, [enrollment]);

  const formatLabel = useMemo(() => {
    return format ? GetTranslation(`${formatMap[format]}`, true) : "";
  }, [format]);
  const trainingTypeLabel = useMemo(() => {
    return type ? GetTranslation(`alm.training.${type}`, true) : "";
  }, [type]);
  let priceLabel = "";
  const price = training.price;

  const isPaidLo = () => {
    if (price && isCommerceEnabled()) {
      priceLabel =
        formatMessage({ id: "alm.catalog.filter.price.label" }) +
        ": " +
        getFormattedPrice(price);
      return true;
    }
    return false;
  };

  const showStateButton = () => {
    return (
      <button
        className={styles.exploreButton}
        onClick={
          guest
            ? () => {
                navigateToLogin(signUpURL, training.id, almDomain);
              }
            : cardClickHandler
        }
      >
        {enrollment
          ? formatMessage({
              id: "alm.text.visit",
            })
          : formatMessage({
              id: "alm.text.explore",
            })}
      </button>
    );
  };

  return (
    <>
      <li className={styles.listItem}>
        <div className={styles.listRow}>
          <div
            style={{ ...listThumbnailBgStyle }}
            className={styles.loThumbnail}
          ></div>
          <div className={styles.loDetails} aria-label={name} tabIndex={0}>
            <div
              className={styles.loName}
              onClick={
                guest
                  ? () => {
                      navigateToLogin(signUpURL, training.id, almDomain);
                    }
                  : cardClickHandler
              }
            >
              {name}
            </div>
            <div className={styles.loType}>
              <span className={styles.loType}>{trainingTypeLabel}</span>
              <span className={styles.separatorDot}></span>
              <span className={styles.loDeliveryType}>{formatLabel}</span>
            </div>
          </div>
          {isPaidLo() && (
            <div className={styles.priceDiv}>
              {isPaidLo() && <span className={styles.price}>{priceLabel}</span>}
            </div>
          )}
        </div>

        {training.snippets ? renderSnippets() : descriptionHtml}
        <div className={styles.loAdditionalData}>
          <div className={styles.loSkillsData}>
            {(hasCompletedTrainingHtml || skillsAsString) && (
              <>
                <span>
                  {GetTranslation("alm.catalog.card.skills.label", true)}
                </span>
                : <span>{skillsAsString}</span>
              </>
            )}
          </div>
          <div className={styles.loEnrollmentData}>
            <div className={styles.loEnrollData}>
              <div className={styles.starRating}>
                {useCanShowRating(training) ? (
                  avgRating !== 0 ? (
                    <ALMStarRating
                      avgRating={avgRating}
                      ratingsCount={ratingsCount}
                    />
                  ) : (
                    <p>{GetTranslation("alm.text.noRating.listView")}</p>
                  )
                ) : (
                  ""
                )}
              </div>
              {enrollment && type !== JOBAID ? (
                <>
                  {enrollmentHtml}
                  {completionDeadline && (
                    <span className={styles.dueDateLabel}>
                      {formatMessage(
                        {
                          id: "alm.catalog.card.due.date",
                        },
                        {
                          "0": modifyTimeDDMMYY(completionDeadline, locale),
                        }
                      )}
                    </span>
                  )}
                </>
              ) : (
                ""
              )}
            </div>
            <div className={styles.actionButton}>{showStateButton()}</div>
          </div>
        </div>
      </li>
      <hr className={styles.primeVerticalSeparator}></hr>
    </>
  );
};

export default PrimeTrainingList;
