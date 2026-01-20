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

export interface TrainingCardDescriptionProps {
  description: string;
  overview: string;
  showDescriptionInfo: boolean;
  showPRLInfo: boolean;
  showPublishedDueDateInfo: boolean;
  dueDateOrPublishedDate: {
    translationKey?: string;
    value?: string;
    id?: string;
  };
  matchingParametersTemplate: JSX.Element | null;
  name: string;
  onClick: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  disableLinks: boolean;
}

export const TrainingCardDescription: React.FC<TrainingCardDescriptionProps> = ({
  description,
  overview,
  showDescriptionInfo,
  showPRLInfo,
  showPublishedDueDateInfo,
  dueDateOrPublishedDate,
  matchingParametersTemplate,
  name,
  onClick,
  disableLinks,
}) => {
  const { formatMessage } = useIntl();

  return (
    <a
      className={styles.imageFlipContainer}
      role="anchor"
      onClick={onClick}
    >
      {/* Matching Parameters */}
      {showPRLInfo && matchingParametersTemplate}

      {/* Description */}
      {showDescriptionInfo && (
        <p
          className={`${styles.description} ${showPRLInfo ? styles.descriptionWithParams : ''}`}
          data-automationid={`${name}-description`}
        >
          {description || overview}
        </p>
      )}

      {/* Due/Published Date */}
      {showPublishedDueDateInfo && dueDateOrPublishedDate.translationKey && (
        <p
          className={styles.dateText}
          id={dueDateOrPublishedDate.id}
          data-automationid={`${name}-${dueDateOrPublishedDate.id}`}
        >
          {formatMessage({ id: dueDateOrPublishedDate.translationKey })}
          <span>{dueDateOrPublishedDate.value}</span>
        </p>
      )}
    </a>
  );
};

export default TrainingCardDescription;

