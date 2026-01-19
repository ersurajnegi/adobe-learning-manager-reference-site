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
import React from 'react';
import { useIntl } from 'react-intl';
import styles from './PrimeTrainingCardV2.module.css';

export interface TrainingCardMetadataProps {
  showSkillsInfo: boolean;
  showRatingInfo: boolean;
  showRating: boolean;
  showEffectivenessIndex: boolean;
  showAuthorInfo: boolean;
  showAuthorNameInfo: boolean;
  isRatingEffectivenessEnabled: boolean;
  isJobAid: boolean;
  isAuthorPage: boolean;
  skillsOrPRLElement: JSX.Element | null;
  ratingTemplate: JSX.Element | null;
  effectivenessIndexTemplate: JSX.Element | null;
  authorName: string;
  name: string;
}

export const TrainingCardMetadata: React.FC<TrainingCardMetadataProps> = ({
  showSkillsInfo,
  showRatingInfo,
  showRating,
  showEffectivenessIndex,
  showAuthorInfo,
  showAuthorNameInfo,
  isRatingEffectivenessEnabled,
  isJobAid,
  isAuthorPage,
  skillsOrPRLElement,
  ratingTemplate,
  effectivenessIndexTemplate,
  authorName,
  name,
}) => {
  const { formatMessage } = useIntl();

  return (
    <>
      {/* Skills and Rating Container */}
      {(showSkillsInfo || (showRatingInfo && isRatingEffectivenessEnabled)) && (
        <div
          className={styles.skillsContainer}
          data-automationid={`${name}-skillsRatingContainer`}
        >
          <div className={styles.skills} data-automationid={`${name}-skillsContainer`}>
            {showSkillsInfo && skillsOrPRLElement}
          </div>
          {showRatingInfo && showRating && ratingTemplate}
          {showRatingInfo && showEffectivenessIndex && effectivenessIndexTemplate}
        </div>
      )}

      {/* Author Information */}
      {showAuthorNameInfo && !isAuthorPage && (
        <div className={styles.authorContainer}>
          {!isJobAid && showAuthorInfo && authorName && (
            <span
              className={styles.authorName}
              data-automationid={`primelxp-authorName-${authorName}`}
            >
              {formatMessage(
                {
                  id: 'alm.card.by.author',
                },
                { 0: authorName }
              )}
            </span>
          )}
        </div>
      )}
    </>
  );
};

export default TrainingCardMetadata;

