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
import { ActionButton, Tooltip, TooltipTrigger } from '@adobe/react-spectrum';
import {
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeLearningObjectResource,
} from '../../../models/PrimeModels';
import { ENGLISH_LOCALE } from '../../../utils/constants';
import { useUserContext } from '../../../contextProviders/userContextProvider';
import { ALM_TOOLTIP } from '../../../utils/inline_svg';
import {
  GetTranslation,
} from '../../../utils/translationService';
import styles from './PrimeGradebookModuleTable.module.css';
import PrimeGradebookModuleRow from './PrimeGradebookModuleRow';

export type PrimeGradebookModuleTableProps = {
  training: PrimeLearningObject;
  trainingInstance: PrimeLearningObjectInstance;
  loResources: PrimeLearningObjectResource[];
  aggregateFormatted: string;
  allModulesMandatory: boolean;
};

const PrimeGradebookModuleTable: React.FC<PrimeGradebookModuleTableProps> = ({
  training,
  trainingInstance,
  loResources,
  aggregateFormatted,
  allModulesMandatory,
}) => {
  const { user } = useUserContext() || {};
  const contentLocale = user?.contentLocale || ENGLISH_LOCALE;

  const contributionHeaderTooltip = GetTranslation(
    'alm.overview.gradebook.contribution.tooltip',
    true
  );
  return (
    <div className={styles.tableScroll}>
      <table
        className={styles.table}
        data-automationid="prime-gradebook-module-list"
        aria-label={GetTranslation('alm.text.gradebook', true)}
      >
        <thead>
          <tr>
            <th scope="col" className={styles.thModule}>
              {GetTranslation('alm.text.module', true)}
            </th>
            <th scope="col" className={styles.thStatus}>
              {GetTranslation('alm.overview.gradebook.column.status', true)}
            </th>
            <th scope="col" className={`${styles.thNumeric} ${styles.cellWeight}`}>
              {GetTranslation('alm.overview.gradebook.column.weightage', true)}
            </th>
            <th scope="col" className={`${styles.thNumeric} ${styles.cellScore}`}>
              {GetTranslation('alm.overview.gradebook.column.score', true)}
            </th>
            <th
              scope="col"
              className={`${styles.thNumeric} ${styles.cellContribution} ${styles.thContribution}`}
            >
              <span className={styles.contributionHeader}>
                {GetTranslation('alm.overview.gradebook.column.contribution', true)}
                <span
                  className={styles.thContributionTooltip}
                  data-automationid="gradebook-contribution-header-tooltip"
                >
                  <TooltipTrigger placement="bottom" delay={300} trigger="hover">
                    <ActionButton
                      isQuiet
                      UNSAFE_className={styles.contributionTooltipTrigger}
                      aria-label={GetTranslation('text.moreInformation', true)}
                    >
                      {ALM_TOOLTIP()}
                    </ActionButton>
                    <Tooltip>{contributionHeaderTooltip}</Tooltip>
                  </TooltipTrigger>
                </span>
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          {loResources.map(loResource => (
            <PrimeGradebookModuleRow
              key={`gradebook-${loResource.id}`}
              training={training}
              trainingInstance={trainingInstance}
              loResource={loResource}
              contentLocale={contentLocale}
              allModulesMandatory={allModulesMandatory}
            />
          ))}
        </tbody>
        <tfoot>
          <tr className={styles.footerRow}>
            <td colSpan={4} className={styles.footerLabel}>
              {GetTranslation('alm.overview.gradebook.footer.aggregateScore', true)}
            </td>
            <td
              className={`${styles.cellContribution} ${styles.cellNumeric} ${styles.footerAggregate}`}
            >
              <span data-automationid="gradebook-footer-aggregate">{aggregateFormatted}</span>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
};

export default PrimeGradebookModuleTable;
