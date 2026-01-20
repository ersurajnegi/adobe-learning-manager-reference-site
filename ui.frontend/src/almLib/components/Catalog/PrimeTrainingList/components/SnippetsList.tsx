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
import { PrimeLearningObject, PrimeSearchSnippet } from '../../../../models/PrimeModels';
import { GetTranslation } from '../../../../utils/translationService';
import { canAddSnippet } from '../../../../utils/lo-utils';
import styles from '../PrimeTrainingList.module.css';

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
  note: 'alm.text.notes',
  badgeName: 'alm.text.badges.header',
  moduleName: 'alm.training.modules',
  skillName: 'alm.catalog.card.skills.label',
  skillDescription: 'alm.catalog.card.skills.label',
  jobAidName: 'alm.catalog.card.jobAid.plural',
  jobAidDescription: 'alm.text.snippetType.description',
  certificationName: 'alm.training.certification',
  certificationDescription: 'alm.text.snippetType.description',
  certificationOverview: 'alm.text.overview',
  lpName: 'alm.training.learningProgram',
  lpDescription: 'alm.text.snippetType.description',
  lpOverview: 'alm.text.overview',
  courseName: 'alm.catalog.card.course.plural',
  courseDescription: 'alm.text.snippetType.description',
  courseOverview: 'alm.text.overview',
  courseTag: 'alm.catalog.filter.tags.label',
  moduleTag: 'alm.catalog.filter.tags.label',
  jobAidTag: 'alm.catalog.filter.tags.label',
  lpTag: 'alm.catalog.filter.tags.label',
  embedLpTag: 'alm.catalog.filter.tags.label',
  discussion: 'alm.text.discussion',
  embedLpName: 'alm.training.learningProgram',
  embedLpDesc: 'alm.text.snippetType.description',
  embedLpOverview: 'alm.text.overview',
  recRoleName: 'alm.catalog.filter.roles.label',
  recProductName: 'alm.catalog.filter.products.label',
};

interface SnippetsListProps {
  snippets: PrimeSearchSnippet[];
  training: PrimeLearningObject;
}

export const SnippetsList: React.FC<SnippetsListProps> = ({ snippets, training }) => {
  const renderSnippets = () => {
    return snippets.map((snippet: PrimeSearchSnippet, index: number) => {
      const snippetType = snippet.snippetType;
      const snippetName = GetTranslation(
        snippetTranslations[snippetType as keyof SnippetTranslations],
        true
      );
      //don't add snippet if it's not a valid snippet type eg- moduleDescription shouldn't be displayed as a snippet
      const addSnippet = snippetName ? canAddSnippet(snippetType, training) : false;
      const snippetHtml = `<div class="${styles.snippet}">${snippet.snippet}</div>`;
      return addSnippet ? (
        <div key={index} className={styles.snippetContainer}>
          <span className={styles.snippetType}>
            {snippetName}
            <span aria-hidden="true">:</span>
          </span>
          <div dangerouslySetInnerHTML={{ __html: snippetHtml }} />
        </div>
      ) : null;
    });
  };

  return <p className={styles.description}>{renderSnippets()}</p>;
};

