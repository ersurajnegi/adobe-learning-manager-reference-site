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

export function checkIsEnrolled(
  enrollment: PrimeLearningObjectInstanceEnrollment
): boolean {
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

export const arePrerequisiteEnforcedAndCompleted = (
  training: PrimeLearningObject
) => {
  if (
    training.prerequisiteLOs &&
    training.isPrerequisiteEnforced &&
    training.prerequisiteLOs.some(
      (l) => !l.enrollment || l.enrollment.state !== COMPLETED
    )
  ) {
    // prerequisite enforced and not completed
    return false;
  }
  return true;
};

export const isNonBlockingChecklistModule = (
  loResource: PrimeLearningObjectResource
) => {
  return (
    loResource.resourceSubType === CHECKLIST && !loResource.isChecklistMandatory
  );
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
        (loResourceGrade) => loResourceGrade.id.search(prevResId) > -1
      );
      if (
        !prevResGrade ||
        (prevResGrade && prevResource.checklistEvaluationStatus === PENDING)
      ) {
        return true;
      }

      if (
        isNonBlockingChecklistModule(prevResource) ||
        prevResGrade[0].hasPassed
      ) {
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
  if (!arePrerequisiteEnforcedAndCompleted(parentLO)) {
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
  const trainingId = training.id;
  const trainingEnrollment = training.enrollment;

  const loSectionIndex = sections.findIndex((item) =>
    item.loIds.includes(trainingId)
  );
  const section = sections[loSectionIndex];
  const loIndex = section.loIds.findIndex((item) => item === trainingId);

  // Check for Section Index === 0
  if (loSectionIndex === 0) {
    // If section is optional don't lock any LO
    if (!section.mandatory) {
      return false;
    }

    // For Section Index === 0 && LO Index === 0
    if (loIndex === 0) {
      return false;
    }

    // For Lo Index > 0, Look at the Previous LO and check if it passed
    const previousLoId = section.loIds[loIndex - 1];
    const previousLo = parentSubLOs?.find((item) => item.id === previousLoId);

    // When the LP is immediately enrolled, in Redux we don't have enrollment info in subLOs
    return !isCurrentOrPreviousTrainingCompleted(
      trainingEnrollment,
      previousLo!
    );
  }

  // For Section Index > 0 and LO Index === 0
  if (loIndex === 0) {
    // Go To Previous Section
    const previousSection = sections[loSectionIndex - 1];

    // If previous section is optional then open the first LO
    if (!previousSection.mandatory) {
      return false;
    }

    // If all items are mendatory in previous section, then lock it
    if (
      previousSection.mandatory &&
      previousSection.mandatoryLOCount === previousSection.loIds.length
    ) {
      return true;
    }

    // Get last LO of previous section index;
    const previousSectionLOIdsLength = previousSection.loIds.length;
    const previousLoId = previousSection.loIds[previousSectionLOIdsLength - 1];
    const previousLo = parentSubLOs.find((item) => item.id === previousLoId);

    return !isCurrentOrPreviousTrainingCompleted(
      trainingEnrollment,
      previousLo!
    );
  }

  // For Section Index > 0 and LO Index > 0
  return checkIsTrainingLockedForSubLOs(training, parentSubLOs);
};

const checkIsTrainingLockedForSubLOs = (
  training: PrimeLearningObject,
  parentSubLOs: PrimeLearningObject[]
) => {
  const subLoIndex = parentSubLOs.findIndex((item) => item.id === training.id);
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
