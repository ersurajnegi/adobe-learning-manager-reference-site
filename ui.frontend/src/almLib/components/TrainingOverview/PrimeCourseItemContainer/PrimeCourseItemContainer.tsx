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
import React, { useMemo, useState } from "react";
import { useIntl } from "react-intl";
import {
  PrimeLearningObject,
  PrimeLocalizationMetadata,
} from "../../../models";
import {
  filterLoReourcesBasedOnResourceType,
  filterTrainingInstance,
  getCourseInstanceMapping,
  getDuration,
  checkEnrollmentValidity,
} from "../../../utils/hooks";
import {
  arePrerequisiteEnforcedAndCompleted,
  checkIsEnrolled,
} from "../../../utils/overview";
import {
  GetTranslation,
  getPreferredLocalizedMetadata,
} from "../../../utils/translationService";
import { PrimeCourseOverview } from "../PrimeCourseOverview";
import { PrimeTrainingItemContainerHeader } from "../PrimeTrainingItemContainerHeader";
import styles from "./PrimeCourseItemContainer.module.css";
import { COMPLETED, CONTENT, RETIRED } from "../../../utils/constants";
import { useEffect } from "react";
import {
  PrimeLearningObjectResource,
  PrimeNote,
} from "../../../models/PrimeModels";
import { getEnrollment } from "../../../utils/hooks";
import { Picker, Item } from "@adobe/react-spectrum";
import CheckmarkCircle from "@spectrum-icons/workflow/CheckmarkCircle";
import { modifyTime } from "../../../utils/dateTime";
import { checkIfUnenrollmentDeadlinePassed } from "../../../utils/instance";

const PrimeCourseItemContainer: React.FC<{
  training: PrimeLearningObject;
  launchPlayerHandler: Function;
  isPartOfLP?: boolean;
  isParentLOEnrolled?: boolean;
  showMandatoryLabel?: boolean;
  isPreviewEnabled: boolean;
  updateFileSubmissionUrl: Function;
  parentLoName: string;
  setTimeBetweenAttemptEnabled: Function;
  timeBetweenAttemptEnabled: boolean;
  setSelectedInstanceInfo: Function;
  isParentFlexLP: boolean;
  notes: PrimeNote[];
  updateNote: (
    note: PrimeNote,
    updatedText: string,
    loId: string,
    loResourceId: PrimeLearningObjectResource
  ) => Promise<void | undefined>;
  deleteNote: (
    noteId: string,
    loId: string,
    loResourceId: string
  ) => Promise<void | undefined>;
  downloadNotes: (
    loId: string,
    loInstanceId: string
  ) => Promise<void | undefined>;
  sendNotesOnMail: (
    loId: string,
    loInstanceId: string
  ) => Promise<void | undefined>;
  lastPlayingLoResourceId: string;
  parentHasEnforcedPrerequisites: boolean;
  courseInstanceMapping: any;
  showUnselectedLOs: boolean;
  isTrainingLocked: boolean;
}> = (props) => {
  const {
    training,
    launchPlayerHandler,
    isPartOfLP = false,
    showMandatoryLabel = false,
    isPreviewEnabled = false,
    updateFileSubmissionUrl,
    isParentLOEnrolled = false,
    parentLoName,
    setTimeBetweenAttemptEnabled,
    timeBetweenAttemptEnabled,
    setSelectedInstanceInfo,
    isParentFlexLP,
    notes,
    updateNote,
    deleteNote,
    downloadNotes,
    sendNotesOnMail,
    lastPlayingLoResourceId,
    parentHasEnforcedPrerequisites,
    courseInstanceMapping,
    showUnselectedLOs,
    isTrainingLocked,
  } = props;
  const { locale, formatMessage } = useIntl();
  const trainingId = training.id;
  const trainingInstance = filterTrainingInstance(training);
  const primaryEnrollment = training.enrollment;
  const enrolledTrainingInstance =
    checkEnrollmentValidity(primaryEnrollment) && primaryEnrollment.loInstance;
  const isEnrolled = checkIsEnrolled(primaryEnrollment);
  const state = primaryEnrollment?.state;
  const isCompleted = state === COMPLETED;

  const [instanceList, setInstanceList] = useState([] as any[]);
  const [isCollapsed, setIsCollapsed] = useState(true);

  const [selectedInstance, setSelectedInstance] = useState({
    name: "",
    id: "",
  });

  const areAllInstancesRetired = training.instances.every(
    (instance) => instance.state === RETIRED
  );
  const enrolledInstanceId = enrolledTrainingInstance
    ? enrolledTrainingInstance.id
    : null;

  useEffect(() => {
    const selectedInstanceDetails = getCourseInstanceMapping(
      courseInstanceMapping,
      trainingId
    );

    let instanceName = "";
    let instanceId = "";
    let isCollapsed = true;

    if (selectedInstanceDetails) {
      instanceName = selectedInstanceDetails.instanceName;
      instanceId = selectedInstanceDetails.instanceId;
      isCollapsed = false;
    }

    setSelectedInstance((prevState) => ({
      ...prevState,
      name: instanceName,
      id: instanceId,
    }));

    setIsCollapsed(isCollapsed);
  }, [courseInstanceMapping, training]);

  useEffect(() => {
    createInstanceList();
  }, [
    enrolledInstanceId,
    training.instances.length,
    locale,
    training.loFormat,
  ]);

  useEffect(() => {
    if (enrolledTrainingInstance && isParentFlexLP && !areAllInstancesRetired) {
      // Initalization
      // If the user is enrolled and the parent LO is a Flex LP
      // Mapping the selected instance to the course

      if (isCompleted || isParentLOEnrolled) {
        setSelectedInstanceInfo(
          enrolledTrainingInstance.id,
          trainingId,
          training.localizedMetadata[0].name,
          false,
          enrolledTrainingInstance.localizedMetadata[0].name,
          contentModuleDuration
        );
      }
    }
  }, []);

  const createInstanceList = () => {
    if (!training.instances || !training.instances.length) {
      return;
    }

    Promise.all(
      training.instances.map(async (instance) => {
        const isInstanceRetired = instance.state === RETIRED;
        if (!isInstanceRetired || (isInstanceRetired && instance.enrollment)) {
          const item: any = {};
          item.id = instance.id;
          item.name = getPreferredLocalizedMetadata(
            instance.localizedMetadata,
            locale
          )?.name;
          item.enrollment = getEnrollment(training, instance);
          return item;
        }
      })
    ).then((instanceList) => setInstanceList(instanceList.filter(Boolean)));
  };

  const { name, description, overview, richTextOverview } =
    useMemo((): PrimeLocalizationMetadata => {
      return getPreferredLocalizedMetadata(training.localizedMetadata, locale);
    }, [training.localizedMetadata, locale]);

  function enrolledInstanceName() {
    const enrolledInstanceInfo = instanceList.find(
      (item: any) => item.id === enrolledInstanceId
    );
    if (!enrolledInstanceInfo) {
      return "";
    } else {
      return enrolledInstanceInfo.name;
    }
  }

  const moduleResources = filterLoReourcesBasedOnResourceType(
    trainingInstance,
    CONTENT
  );

  const numModules = moduleResources.length;
  const contentModuleDuration = getDuration(moduleResources, locale);

  const isDifferentInstanceSelected = () => {
    return (
      (primaryEnrollment && enrolledInstanceId !== selectedInstance.id) ||
      (!primaryEnrollment && isParentLOEnrolled)
    );
  };

  const filteredInstanceList = instanceList.filter((item: any) => {
    if (!isEnrolled || !item.enrollment || enrolledInstanceId === item.id) {
      return item;
    }
  });

  function updateInstanceIdHandler(key: any) {
    let selectedInstance = filteredInstanceList.find((item) => item.id === key);

    // If key is list index
    if (!selectedInstance && key) {
      selectedInstance = filteredInstanceList[parseInt(key)];
    }
    let updateEnrollButtonState = false;

    if (isDifferentInstanceSelected()) {
      updateEnrollButtonState = true;
    }

    setSelectedInstanceInfo(
      selectedInstance.id,
      trainingId,
      name,
      updateEnrollButtonState,
      selectedInstance.name,
      contentModuleDuration
    );
  }

  const getSelectedTrainingInstance = (instanceId: string) => {
    const instance = training.instances.find((instance) => {
      return instance.id === instanceId;
    });
    return instance || trainingInstance;
  };

  const dropdownClassName = styles.picker;
  // for mazda flex lp
  // `${styles.picker} ${
  //   noSeatAvailable && styles.dropdownError
  // }`

  const getInstanceSelectDropdown = () => {
    let instanceName = selectedInstance.name;

    if (isEnrolled && isParentLOEnrolled && enrolledTrainingInstance) {
      instanceName = enrolledInstanceName();
    }

    return (
      <Picker
        UNSAFE_className={dropdownClassName}
        placeholder={
          instanceName ||
          GetTranslation("alm.training.flexlp.instanceChooseMessage", true)
        }
        onSelectionChange={(key: any) => updateInstanceIdHandler(key)}
        isDisabled={isCompleted}
      >
        {filteredInstanceList!.map((item: any) => (
          <Item key={item.id}>{item.name}</Item>
        ))}
      </Picker>
    );
  };

  const checkEnrollment =
    isParentLOEnrolled && isEnrolled && enrolledInstanceId;

  const isDifferentFromEnrolledInstance = () => {
    return selectedInstance.id && enrolledInstanceId !== selectedInstance.id;
  };

  const getInstanceInfo = () => {
    // For Mazda flex lp changes
    // if (noSeatAvailable) {
    //   return (
    //     <div
    //       className={styles.flexLPSeatLimitError}
    //       data-automationid={`${name}-seat-limit-label`}
    //     >
    //       {ERROR_ICON_SVG()}
    //       <span
    //         dangerouslySetInnerHTML={{
    //           __html: GetTranslation("alm.error.flexlp.seatLimit", true),
    //         }}
    //       />
    //     </div>
    //   );
    // }

    if (
      enrolledTrainingInstance &&
      enrolledTrainingInstance.unenrollmentDeadline &&
      checkIfUnenrollmentDeadlinePassed(enrolledTrainingInstance) &&
      !isDifferentFromEnrolledInstance()
    ) {
      const unenrollmentDeadline = modifyTime(
        enrolledTrainingInstance.unenrollmentDeadline,
        locale
      );
      return (
        <div className={styles.unenrollmentDeadline}>
          {formatMessage(
            {
              id: `alm.overview.unenrollment.deadline.passed`,
            },
            { x: unenrollmentDeadline }
          )}
        </div>
      );
    }

    if (!(checkEnrollment && isDifferentFromEnrolledInstance())) {
      return;
    }

    return (
      <div
        className={styles.instanceSwitch}
        data-automationid={`${name}-switch-instance-label`}
        dangerouslySetInnerHTML={{
          __html: GetTranslation("alm.training.flexlp.switch.instance", true),
        }}
      />
    );
  };

  const getInstancesDropdownContainer = () => {
    return (
      <div
        className={`${styles.instanceSelectContainer} ${
          isTrainingLocked ? styles.locked : ``
        }`}
      >
        <div className={styles.instanceSelectDropdown}>
          <span
            className={styles.instanceLabel}
            data-automationid={`${name}-instance-label`}
          >
            {GetTranslation("alm.overview.flexlp.dialog.instance", true)}
          </span>
          {getInstanceSelectDropdown()}
          {checkEnrollment && !isDifferentFromEnrolledInstance() && (
            <div
              className={styles.isEnrolled}
              data-automationid={`${name}-enrolled-label`}
            >
              <CheckmarkCircle aria-hidden="true" />
              {GetTranslation("alm.catalog.filter.enrolled")}
            </div>
          )}
        </div>
        {getInstanceInfo()}
      </div>
    );
  };

  const selectedCourses = () => {
    if (showUnselectedLOs) {
      return courseInstanceMapping;
    }
    return {};
  };

  // checking if either parent has enforced prerequisites or the current training has enforced prerequisites
  const hasEnforcedPrerequisites =
    parentHasEnforcedPrerequisites ||
    (training.enrollment?.progressPercent === 0 &&
      !arePrerequisiteEnforcedAndCompleted(training));

  const isTrainingDisabled =
    isTrainingLocked ||
    (hasEnforcedPrerequisites && training.enrollment?.state !== COMPLETED);

  return (
    <>
      {(Object.keys(selectedCourses).indexOf(trainingId) === -1 ||
        !isParentFlexLP) && (
        <li className={styles.container}>
          <PrimeTrainingItemContainerHeader
            name={name}
            description={description}
            overview={overview}
            richTextOverview={richTextOverview}
            training={training}
            trainingInstance={trainingInstance}
            launchPlayerHandler={launchPlayerHandler}
            isPartOfLP={isPartOfLP}
            showMandatoryLabel={showMandatoryLabel}
            isPreviewEnabled={isPreviewEnabled}
            isParentLOEnrolled={isParentLOEnrolled}
            parentLoName={parentLoName}
            parentHasEnforcedPrerequisites={parentHasEnforcedPrerequisites}
            isTrainingLocked={isTrainingLocked}
          />
          {isParentFlexLP && (
            <>
              {filteredInstanceList.length > 0 &&
                getInstancesDropdownContainer()}
              {!selectedInstance.id && (
                // show line separator only when no instance is selected
                <hr className={styles.contentSeparator} />
              )}
            </>
          )}
          {(!isParentFlexLP ||
            selectedInstance.name ||
            selectedInstance.id) && (
            <div className={styles.collapsibleContainer}>
              <Button
                variant="overBackground"
                onPress={() => setIsCollapsed((prevState) => !prevState)}
              >
                {isCollapsed ? <ChevronDown /> : <ChevronUp />}
              </Button>
              {numModules > 0 && isCollapsed && (
                <span
                  className={styles.count}
                  data-automationid={`${name}-modules-count`}
                >
                  {numModules}{" "}
                  {GetTranslation(
                    numModules == 1
                      ? "alm.training.module"
                      : "alm.training.modules",
                    true
                  )}
                </span>
              )}
            </div>
          )}
          {!isCollapsed ? (
            <PrimeCourseOverview
              training={training}
              trainingInstance={
                isParentFlexLP
                  ? getSelectedTrainingInstance(selectedInstance.id)
                  : trainingInstance
              }
              showDuration={false}
              showNotes={isEnrolled}
              launchPlayerHandler={launchPlayerHandler}
              isPartOfLP={isPartOfLP}
              isPreviewEnabled={isPreviewEnabled}
              updateFileSubmissionUrl={updateFileSubmissionUrl}
              isParentLOEnrolled={isParentLOEnrolled}
              isParentFlexLP={isParentFlexLP}
              notes={notes}
              updateNote={updateNote}
              deleteNote={deleteNote}
              downloadNotes={downloadNotes}
              sendNotesOnMail={sendNotesOnMail}
              lastPlayingLoResourceId={lastPlayingLoResourceId}
              setTimeBetweenAttemptEnabled={setTimeBetweenAttemptEnabled}
              timeBetweenAttemptEnabled={timeBetweenAttemptEnabled}
              parentHasEnforcedPrerequisites={parentHasEnforcedPrerequisites}
              isTrainingLocked={isTrainingDisabled}
            />
          ) : null}
        </li>
      )}
    </>
  );
};

export default PrimeCourseItemContainer;
