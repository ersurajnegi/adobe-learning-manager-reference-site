import { PrimeLearningObject } from '../models/PrimeModels';
import { COMPLETED, WAITING } from './constants';
import { hasSingleActiveInstance } from './hooks';

export const isInstanceSwitchEnabledFor = (training: PrimeLearningObject): boolean =>
  !!training.instanceSwitchEnabled &&
  (training.enrollment?.state !== COMPLETED || training.enrollment?.progressPercent === 100);

// Mirrors the branches of handleEnrollment in PrimeTrainingPageMetaData that show a dialog before enrolling.
export const hasEnrollmentConfirmationDialog = (training: PrimeLearningObject): boolean => {
  const primaryEnrollment = training.enrollment;
  if (!primaryEnrollment || hasSingleActiveInstance(training)) {
    return false;
  }
  return (
    primaryEnrollment.state === WAITING ||
    isInstanceSwitchEnabledFor(training) ||
    !!training.multienrollmentEnabled
  );
};
