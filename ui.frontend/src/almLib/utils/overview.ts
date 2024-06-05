import {
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeLearningObjectInstanceEnrollment,
  PrimeLearningObjectResource,
  PrimeSections,
} from "../models";
import {
  CHECKLIST,
  COMPLETED,
  CONTENT,
  PENDING,
  PENDING_ACCEPTANCE,
  PENDING_APPROVAL,
  PREWORK,
  WAITING,
} from "./constants";
import { getALMObject, updateURLParams } from "./global";

export function checkIsEnrolled(enrollment: PrimeLearningObjectInstanceEnrollment): boolean {
  return (
    enrollment &&
    enrollment?.state !== PENDING_APPROVAL &&
    enrollment?.state !== PENDING_ACCEPTANCE &&
    enrollment?.state !== WAITING
  );
}

export const storeActionInNonLoggedMode = (actionType: string) => {
  if (!getALMObject().isPrimeUserLoggedIn()) {
    updateURLParams({ action: actionType });
  }
};

export const arePrerequisitesEnforcedAndCompleted = (training: PrimeLearningObject) => {
  if (
    training.prerequisiteLOs &&
    training.isPrerequisiteEnforced &&
    training.prerequisiteLOs.some(l => !l.enrollment || l.enrollment.state !== COMPLETED)
  ) {
    // prerequisite enforced and not completed
    return false;
  }
  return true;
};

export const isNonBlockingChecklistModule = (loResource: PrimeLearningObjectResource) => {
  return loResource.resourceSubType === CHECKLIST && !loResource.isChecklistMandatory;
};

export const checkLoResourceForModuleLocking = (
  loResource: PrimeLearningObjectResource,
  training: PrimeLearningObject,
  trainingInstance: PrimeLearningObjectInstance
) => {
  const loResourceId = loResource.id;

  if (loResource.loResourceType === PREWORK) {
    return false;
  }
  const loResources = trainingInstance.loResources;

  if (!loResources) {
    return true;
  }

  for (let index = 0; index < loResources.length; index++) {
    const resource = loResources[index];
    const loResourceType = resource.loResourceType;

    const prevResource = loResources[index - 1];
    const prevResId = prevResource?.id;
    const prevResourceType = prevResource?.loResourceType;

    if (loResourceId !== resource.id) {
      continue;
    }

    if (
      (index > 0 && prevResourceType === PREWORK) ||
      (index === 0 && loResourceType === CONTENT)
    ) {
      return false;
    }

    if (index > 0 && prevResource && loResourceType === CONTENT) {
      const prevResGrade = training.enrollment.loResourceGrades.filter(
        loResourceGrade => loResourceGrade.id.search(prevResId) > -1
      );
      if (!prevResGrade || (prevResGrade && prevResource.checklistEvaluationStatus === PENDING)) {
        return true;
      }

      if (isNonBlockingChecklistModule(prevResource) || prevResGrade[0].hasPassed) {
        return false;
      }
      return true;
    }
  }
  return true;
};

export const checkIsTrainingLocked = (
  parentLO: PrimeLearningObject,
  training: PrimeLearningObject
) => {
  const { sections, subLOs, enrollment, isSubLoOrderEnforced } = parentLO;

  if (!enrollment) {
    return false;
  }
  if (!arePrerequisitesEnforcedAndCompleted(parentLO)) {
    return true;
  }
  if (!isSubLoOrderEnforced) {
    return false;
  }

  if (sections) {
    return checkIsTrainingLockedInsideSections(sections, training, subLOs);
  }
  // For Certifications
  return checkIsTrainingLockedForSubLOs(training, subLOs);
};

const checkIsTrainingLockedInsideSections = (
  sections: PrimeSections[],
  training: PrimeLearningObject,
  parentSubLOs: PrimeLearningObject[]
) => {
  const { id: trainingId, enrollment: trainingEnrollment } = training;

  const loSectionIndex = sections.findIndex(item => item.loIds.includes(trainingId));
  const section = sections[loSectionIndex];
  const loIndex = section.loIds.findIndex(item => item === trainingId);

  const notAllTrainingsRequired =
    !section.mandatory || section.mandatoryLOCount !== section.loIds.length;

  // Check for Section Index === 0
  if (loSectionIndex === 0) {
    // If section is optional don't lock any LO
    // And for Section Index === 0 && LO Index === 0
    // If completing all trainings is not required, we don't follow subLOs order
    if (!section.mandatory || loIndex === 0 || notAllTrainingsRequired) {
      return false;
    }

    // For Lo Index > 0, Look at the Previous LO and check if it passed
    const previousLoId = section.loIds[loIndex - 1];
    const previousLo = parentSubLOs?.find(item => item.id === previousLoId);

    // When the LP is immediately enrolled, in Redux we don't have enrollment info in subLOs
    return !isCurrentOrPreviousTrainingCompleted(trainingEnrollment, previousLo!);
  }

  // For Section Index > 0
  // Checking last mandatory training section, if not found, then checking previous section
  const previousSection =
    getPreviousRequiredSection(sections, loSectionIndex) || sections[loSectionIndex - 1];
  const previousSectionMandatoryLOsNotCompleted =
    previousSection.mandatory &&
    !areMandatoryLOsCompletedInsideSection(previousSection, parentSubLOs);

  // If mandatory trainings of previous section are completed, then don't lock
  if (previousSectionMandatoryLOsNotCompleted) {
    return true;
  }

  // For Section Index > 0 and LO Index === 0
  if (loIndex === 0) {
    // If previous section is optional then open the first LO
    if (!previousSection.mandatory) {
      return false;
    }
    return false;
  }

  // If completing all trainings is not required, we don't follow subLOs order
  if (notAllTrainingsRequired) {
    return false;
  }

  // For Section Index > 0 and LO Index > 0
  return checkIsTrainingLockedForSubLOs(training, parentSubLOs, sections);
};

const checkIsTrainingLockedForSubLOs = (
  training: PrimeLearningObject,
  parentSubLOs: PrimeLearningObject[],
  sections?: PrimeSections[]
) => {
  let subLoIndex = parentSubLOs.findIndex(item => item.id === training.id);

  if (sections) {
    const loSectionIndex = sections.findIndex(item => item.loIds.includes(training.id));
    subLoIndex = sections[loSectionIndex].loIds.findIndex(loId => loId === training.id);
  }

  if (subLoIndex === 0) {
    return false;
  }

  if (!training.enrollment) {
    return true;
  }

  // For subLoIndex > 0
  const previousLo = parentSubLOs[subLoIndex - 1];
  return !isCurrentOrPreviousTrainingCompleted(training.enrollment, previousLo);
};

const isCurrentOrPreviousTrainingCompleted = (
  currLOEnrollment: PrimeLearningObjectInstanceEnrollment,
  previousLo: PrimeLearningObject
) => {
  // If Current LO or previous LO is passed don't lock it
  if (
    currLOEnrollment?.progressPercent === 100 ||
    (previousLo.enrollment && previousLo.enrollment.progressPercent === 100)
  ) {
    return true;
  }
  return false;
};

const areMandatoryLOsCompletedInsideSection = (
  section: PrimeSections,
  parentSubLOs: PrimeLearningObject[]
) => {
  const mandatoryLOCount = section.mandatoryLOCount;
  const completedLOs = section.loIds.filter(loId => {
    const lo = parentSubLOs.find(item => item.id === loId);
    return lo?.enrollment?.progressPercent === 100 || lo?.enrollment?.state === COMPLETED;
  }).length;

  return completedLOs >= mandatoryLOCount;
};

const getPreviousRequiredSection = (sections: PrimeSections[], currentSectionIdx: number) => {
  for (let i = currentSectionIdx - 1; i >= 0; i--) {
    if (sections[i].mandatory) {
      return sections[i];
    }
  }
  return null;
};
