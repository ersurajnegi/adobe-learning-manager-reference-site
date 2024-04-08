import { PrimeAccount, PrimeLearningObject } from "../../../models";
import { COURSE, CPE, CPENEW, LEARNING_PROGRAM } from "../../../utils/constants";
import { Widget, WidgetType, WidgetTypeNew } from "../../../utils/widgets/common";

export { }

export function showProgressBar(widget: Widget, lo: PrimeLearningObject): boolean {
    return widget.type === WidgetTypeNew.MYLEARNING && !!lo.enrollment;
}


export function showDontRecommend(widget: Widget, account: PrimeAccount): boolean {
    if ([WidgetTypeNew.MYLEARNING, WidgetTypeNew.BOOKMARKS, WidgetTypeNew.ADMIN_RECO].includes(widget.type!)
        || (account.recommendationAccountType === CPENEW && !account.prlCriteria.enabled)
        || account.recommendationAccountType === CPE) {
        return false;
    }
    return true;
}

export function showBookmark(widget: Widget): boolean {
    if (widget.type === WidgetTypeNew.MYLEARNING) {
        return false;
    }
    return true;
}

export function showSkills(widget: Widget): boolean {
    if ([WidgetTypeNew.MYLEARNING, WidgetTypeNew.BOOKMARKS, WidgetTypeNew.ADMIN_RECO].includes(widget.type!)) {
        return true;
    }
    return false;
}

export function showPRLInfo(widget: Widget): boolean {
    // console.log("widget type : ", widget.type)
    if (widget.type === WidgetTypeNew.RECOMMENDATIONS || widget.type === WidgetTypeNew.RECOMMENDATIONS_STRIP || WidgetTypeNew.DISCOVERY_RECO) {
        return true;
    }
    return false;
}

export function showRating(lo: PrimeLearningObject, account: PrimeAccount): boolean {

    return (
        (lo.loType === LEARNING_PROGRAM || lo.loType === COURSE) &&
        account?.showRating
    );
}
export function showRecommendedReason(widget: Widget, lo: PrimeLearningObject): boolean {

    if (widget.type === WidgetTypeNew.ADMIN_RECO
        || widget.type === WidgetTypeNew.AOI_RECO
        || widget.type === WidgetTypeNew.TRENDING_RECO) {
        return true;
    }
    return false;
}

export function showAuthorInfo(lo: PrimeLearningObject): boolean {
    return lo.authorNames?.length > 0;
}

export function isAnnouncementRecoUGWLinkEnable(widget: Widget, account: PrimeAccount): boolean {
    return widget.attributes?.enableAnnouncementRecoUGWLink && account.filterPanelSetting!.groups || false;
}