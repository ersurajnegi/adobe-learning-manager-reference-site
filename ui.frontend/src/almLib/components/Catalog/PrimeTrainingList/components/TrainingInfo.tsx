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
import styles from '../PrimeTrainingList.module.css';

interface TrainingInfoProps {
  name: string;
  trainingTypeLabel: string;
  formatLabel: string;
  trainingLink: string;
  publishedDate?: {
    translationKey?: string;
    value?: string;
    id?: string;
  };
  onClick: (event: React.MouseEvent<HTMLAnchorElement>) => void;
}

export const TrainingInfo: React.FC<TrainingInfoProps> = ({
  name,
  trainingTypeLabel,
  formatLabel,
  trainingLink,
  publishedDate,
  onClick,
}) => {
  const { formatMessage } = useIntl();

  const publishedDateLabel = publishedDate?.translationKey
    ? formatMessage({ id: publishedDate.translationKey })
    : '';

  return (
    <>
      <a
        className={styles.title}
        href={trainingLink}
        onClick={onClick}
      >
        {name}
      </a>
      <div className={styles.extraDetails}>
        <span className={styles.details} title={trainingTypeLabel}>
          {trainingTypeLabel}
        </span>
        {formatLabel && (
          <>
            <span className={styles.dot}></span>
            <span className={styles.details} title={formatLabel}>
              {formatLabel}
            </span>
          </>
        )}
        {publishedDate?.translationKey && (
          <>
            <span className={styles.dot}></span>
            <span
              className={styles.details}
              id={publishedDate.id}
              data-automationid={`${name}-${publishedDate.id}`}
              title={`${publishedDateLabel} ${publishedDate.value}`}
            >
              {publishedDateLabel}
              <span>{publishedDate.value}</span>
            </span>
          </>
        )}
      </div>
    </>
  );
};

