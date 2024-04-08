import { boolean } from "yargs";
import { PrimeAccount, PrimeLearningObject, PrimeLearningObjectInstance } from "../../../models";
import { GetTranslation } from "../../../utils/translationService";
import { Widget, WidgetTypeNew } from "../../../utils/widgets/common";
import { getWidgetConfig } from "../../../utils/global";
import { ACTIVE, CERTIFICATION, COURSE, CPENEW, LEARNING_PROGRAM, LINKED_IN_LEARNING, SELF_ENROLL } from "../../../utils/constants";

export const hasSingleActiveInstance = (learningObject: PrimeLearningObject): boolean => {
    const instances = learningObject.instances;
    let count = 0;
    for (let i = 0; i < instances?.length; i++) {
        const instance = instances[i];
        if (instance.state == ACTIVE && checkIfEnrollmentDeadlineNotPassed(instance)) {
            count++;
        }
        if (count > 1) {
            return false;
        }
    }
    return count == 0 ? false : true;
}

export const getActionTextForDisabledLinks = (widget: Widget): string => {
    return widget?.attributes?.disableLinks ? '' : GetTranslation('locard.explore');
}


export const isLinkedinLO = (training: PrimeLearningObject): boolean => {
    return training.authorNames?.some(value =>
        value.toLowerCase().includes(LINKED_IN_LEARNING)
    );
}

export const isLoPriceEnabled = (learningObject: PrimeLearningObject, account: PrimeAccount): boolean => {
    return account.enableECommerce && learningObject.price && learningObject.price > 0 ? true : false;
}

export const canStart = (
    training: PrimeLearningObject,
    enrollExtensionPresent: boolean,
    account: PrimeAccount
): boolean => {
    if (
        training.isMqaEnabled ||
        (!training.enrollment && isLoPriceEnabled(training, account)) ||
        (isLinkedinLO(training) && getWidgetConfig()?.isLoadedInsideApp) ||
        (enrollExtensionPresent && !training.enrollment)
    ) {
        return false;
    }

    const isSingleActiveInstance = training.enrollment
        ? true
        : hasSingleActiveInstance(training);
    return isSingleActiveInstance && !getActiveInstance(training)?.isFlexible;
}


export const checkIfEnrollmentDeadlineNotPassed = (instance: PrimeLearningObjectInstance): boolean => {
    const enrollmentDeadlineStr = instance.enrollmentDeadline;
    return enrollmentDeadlineStr && new Date(enrollmentDeadlineStr) < new Date() ? false : true;
}

export const getActiveInstance = (learningObject: PrimeLearningObject): PrimeLearningObjectInstance | undefined => {
    const instances = learningObject.instances;
    let activeInstance;
    for (let i = 0; i < instances?.length; i++) {
        const instance = instances[i];
        if (instance.state == ACTIVE && checkIfEnrollmentDeadlineNotPassed(instance)) {

            activeInstance = instance;
        }
    }
    return activeInstance
}

export function isExtensionAllowed(
    lo: PrimeLearningObject,
    loInstance?: PrimeLearningObjectInstance
): boolean {
    if (
        (lo.loType === COURSE && lo.enrollmentType !== SELF_ENROLL) ||
        (lo.loType === CERTIFICATION && loInstance?.validity) ||
        (lo.loType === LEARNING_PROGRAM && lo.enrollmentType !== SELF_ENROLL)
    ) {
        return false;
    }

    return true;
}

export const hideEnrollIcon = (
    training: PrimeLearningObject,
    enrollExtensionPresent: boolean,
    account: PrimeAccount,
): boolean => {
    return Boolean(training.enrollment) || isLoPriceEnabled(training, account) || enrollExtensionPresent;
}

export const checkIRecoOrCPENEWDiscoveryStrip = (
    widget: Widget,
    account: PrimeAccount
): boolean => {
    return widget?.type === WidgetTypeNew.RECOMMENDATIONS_STRIP ||
        (widget?.type === WidgetTypeNew.DISCOVERY_RECO &&
            account.recommendationAccountType === CPENEW);
}