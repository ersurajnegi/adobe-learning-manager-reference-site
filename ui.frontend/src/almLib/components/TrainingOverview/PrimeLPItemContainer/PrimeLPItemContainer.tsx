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
import { Button } from "@adobe/react-spectrum";
import ChevronDown from "@spectrum-icons/workflow/ChevronDown";
import ChevronUp from "@spectrum-icons/workflow/ChevronUp";
import React, { useEffect, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import {
  PrimeLearningObject,
  PrimeLearningObjectResource,
  PrimeLocalizationMetadata,
  PrimeNote,
} from "../../../models";
import { filterTrainingInstance, getCourseInstanceMapping } from "../../../utils/hooks";
import { getPreferredLocalizedMetadata } from "../../../utils/translationService";
import { PrimeCourseItemContainer } from "../PrimeCourseItemContainer";
import { PrimeTrainingItemContainerHeader } from "../PrimeTrainingItemContainerHeader";
import styles from "./PrimeLPItemContainer.module.css";
const PrimeLPItemContainer: React.FC<{
  training: PrimeLearningObject;
  launchPlayerHandler: Function;
  isPartOfLP: boolean;
  isParentLOEnrolled: boolean;
  showMandatoryLabel?: boolean;
  isPreviewEnabled: boolean;
  isFlexLPValidationEnabled: boolean;
  updateFileSubmissionUrl: Function;
  parentLoName: string;
  setTimeBetweenAttemptEnabled: Function;
  timeBetweenAttemptEnabled: boolean;
  setSelectedInstanceInfo: Function;
  courseInstanceMapping: any;
  selectedLoList: any;
  notes: PrimeNote[];
  updateNote: (
    note: PrimeNote,
    updatedText: string,
    loId: string,
    loResourceId: PrimeLearningObjectResource
  ) => Promise<void | undefined>;
  deleteNote: (noteId: string, loId: string, loResourceId: string) => Promise<void | undefined>;
  downloadNotes: (
    loId: string,
    loInstanceId: string,
    loName: string,
    loInstanceName: string
  ) => Promise<void | undefined>;
  sendNotesOnMail: (loId: string, loInstanceId: string) => Promise<void | undefined>;
  lastPlayingLoResourceId: string;
  showUnselectedLOs: boolean;
  parentHasEnforcedPrerequisites: boolean;
  parentHasSubLoOrderEnforced: boolean;
  isTrainingLocked: boolean;
  updatePlayerLoState: Function;
  isRootLoCompleted: boolean;
  setEnrollViaModuleClick: Function;
}> = props => {
  const {
    training,
    launchPlayerHandler,
    isPartOfLP = false,
    showMandatoryLabel = false,
    isPreviewEnabled = false,
    isFlexLPValidationEnabled = false,
    updateFileSubmissionUrl,
    isParentLOEnrolled,
    parentLoName,
    setTimeBetweenAttemptEnabled,
    timeBetweenAttemptEnabled,
    setSelectedInstanceInfo,
    courseInstanceMapping,
    selectedLoList,
    notes,
    updateNote,
    deleteNote,
    downloadNotes,
    sendNotesOnMail,
    lastPlayingLoResourceId,
    showUnselectedLOs,
    parentHasEnforcedPrerequisites,
    parentHasSubLoOrderEnforced,
    isTrainingLocked,
    updatePlayerLoState,
    isRootLoCompleted,
    setEnrollViaModuleClick,
  } = props;

  const [isCollapsed, setIsCollapsed] = useState(false);
  const { locale } = useIntl();

  const trainingInstance = filterTrainingInstance(training);
  const { name, description, overview, richTextOverview } =
    useMemo((): PrimeLocalizationMetadata => {
      return getPreferredLocalizedMetadata(training.localizedMetadata, locale);
    }, [training.localizedMetadata, locale]);

  const clickHandler = () => {
    setIsCollapsed(prevState => !prevState);
  };
  const subLos = training.subLOs;
  useEffect(() => {
    // Expanded initally to get flex lp course count. Here collapsing it.
    setIsCollapsed(true);
  }, []);

  return (
    <li className={`${styles.container} ${isPartOfLP ? styles.isPartOfLP : ""}`}>
      <PrimeTrainingItemContainerHeader
        name={name}
        description={description}
        training={training}
        trainingInstance={trainingInstance}
        overview={overview}
        richTextOverview={richTextOverview}
        launchPlayerHandler={launchPlayerHandler}
        isPartOfLP={isPartOfLP}
        showMandatoryLabel={showMandatoryLabel}
        isPreviewEnabled={isPreviewEnabled}
        isParentLOEnrolled={isParentLOEnrolled}
        parentLoName={parentLoName}
        parentHasEnforcedPrerequisites={parentHasEnforcedPrerequisites}
        parentHasSubLoOrderEnforced={parentHasSubLoOrderEnforced}
        isTrainingLocked={isTrainingLocked}
      />
      <div className={styles.collapsibleContainer}>
        <Button variant="overBackground" isQuiet onPress={clickHandler}>
          {isCollapsed ? <ChevronDown /> : <ChevronUp />}
        </Button>
      </div>
      {!isCollapsed && (
        <ul className={styles.lpList}>
          {subLos.map(subLo => {
            // There will only be list of courses inside nested LP
            if (showUnselectedLOs && getCourseInstanceMapping(selectedLoList, subLo.id)) {
              // If instance is already selected, then not showing under unselected tab in flex lp
              return;
            }
            return (
              <div key={subLo.id} className={styles.lpListItemContainer}>
                <PrimeCourseItemContainer
                  training={subLo}
                  launchPlayerHandler={launchPlayerHandler}
                  isPartOfLP={isPartOfLP}
                  isPreviewEnabled={isPreviewEnabled}
                  isFlexLPValidationEnabled={isFlexLPValidationEnabled}
                  updateFileSubmissionUrl={updateFileSubmissionUrl}
                  isParentLOEnrolled={training.enrollment ? true : false}
                  parentLoName={parentLoName}
                  setTimeBetweenAttemptEnabled={setTimeBetweenAttemptEnabled}
                  timeBetweenAttemptEnabled={timeBetweenAttemptEnabled}
                  setSelectedInstanceInfo={setSelectedInstanceInfo}
                  isParentFlexLP={trainingInstance.isFlexible}
                  notes={notes}
                  updateNote={updateNote}
                  deleteNote={deleteNote}
                  downloadNotes={downloadNotes}
                  sendNotesOnMail={sendNotesOnMail}
                  lastPlayingLoResourceId={lastPlayingLoResourceId}
                  parentHasEnforcedPrerequisites={parentHasEnforcedPrerequisites}
                  parentHasSubLoOrderEnforced={parentHasSubLoOrderEnforced}
                  showUnselectedLOs={showUnselectedLOs}
                  courseInstanceMapping={courseInstanceMapping}
                  showMandatoryLabel={showMandatoryLabel}
                  isTrainingLocked={isTrainingLocked}
                  updatePlayerLoState={updatePlayerLoState}
                  childLpId={training.id}
                  isRootLoCompleted={isRootLoCompleted}
                  setEnrollViaModuleClick={setEnrollViaModuleClick}
                ></PrimeCourseItemContainer>
              </div>
            );
          })}
        </ul>
      )}
    </li>
  );
};

export default PrimeLPItemContainer;
