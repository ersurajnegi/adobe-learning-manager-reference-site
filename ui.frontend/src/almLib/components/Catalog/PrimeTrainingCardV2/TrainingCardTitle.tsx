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
import styles from './PrimeTrainingCardV2.module.css';
import { PrimeLearningObjectInstanceEnrollment as PrimeLearningObjectEnrollment } from '../../../models/PrimeModels';
import { Widget } from '../../../utils/widgets/common';

export interface TrainingCardTitleProps {
  name: string;
  trainingId: string;
  accountId: string;
  trainingTypeLabel: string;
  disableLinks: boolean;
  showExtraActions: boolean;
  showAddToMyLearningAction: boolean;
  showSaveAction: boolean;
  isJobAid: boolean;
  enrollment?: PrimeLearningObjectEnrollment;
  widget?: Widget;
  jobAidIconTemplate: () => JSX.Element;
  addIconTemplate: () => JSX.Element;
  bookmarkTemplate: () => JSX.Element;
  trainingLink: string;
  onClick: (event: React.MouseEvent<HTMLAnchorElement>) => void;
}

export const TrainingCardTitle: React.FC<TrainingCardTitleProps> = ({
  name,
  trainingTypeLabel,
  disableLinks,
  showExtraActions,
  showAddToMyLearningAction,
  showSaveAction,
  isJobAid,
  enrollment,
  widget,
  jobAidIconTemplate,
  addIconTemplate,
  bookmarkTemplate,
  trainingLink,
  onClick,
}) => {
  const JAVASCRIPT_VOID_0 = 'javascript:void(0)';

  return (
    <div className={styles.titleContainer}>
      <a
        tabIndex={widget?.attributes?.disableLinks || showExtraActions ? -1 : 0}
        id="title"
        href={disableLinks ? JAVASCRIPT_VOID_0 : trainingLink}
        className={styles.title}
        data-automationid={`${name}-title`}
        onClick={onClick}
        aria-label={`${trainingTypeLabel}, ${name}`}
      >
        <span title={name}>{name}</span>
      </a>
      {showAddToMyLearningAction && isJobAid && jobAidIconTemplate()}
      {showAddToMyLearningAction && !isJobAid && !enrollment && addIconTemplate()}
      {showSaveAction && bookmarkTemplate()}
    </div>
  );
};

export default TrainingCardTitle;

