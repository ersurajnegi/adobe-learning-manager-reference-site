import { PrimeAccount, PrimeLearningObject } from "../../../models";
import { COURSE, CPE, CPENEW, LEARNING_PROGRAM, LMS } from "../../../utils/constants";
import { Widget, WidgetTypeNew } from "../../../utils/widgets/common";

export function showProgressBar(widget: Widget, lo: PrimeLearningObject): boolean {
    return widget.type === WidgetTypeNew.MYLEARNING && !!lo.enrollment;
}


export function showDontRecommend(widget: Widget, account: PrimeAccount): boolean {
    const { recommendationAccountType, prlCriteria: { enabled } } = account;
    const accountTypes = [CPENEW, CPE, LMS];

    if ([WidgetTypeNew.MYLEARNING, WidgetTypeNew.BOOKMARKS, WidgetTypeNew.ADMIN_RECO].includes(widget.type!)
        || (accountTypes.includes(recommendationAccountType) && !enabled)) {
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
    return [WidgetTypeNew.MYLEARNING,
        WidgetTypeNew.BOOKMARKS,
        WidgetTypeNew.ADMIN_RECO,
        WidgetTypeNew.DISCOVERY_RECO,
        WidgetTypeNew.AOI_RECO,
        WidgetTypeNew.TRENDING_RECO
    ].includes(widget.type!);
}

export function showPRLInfo(widget: Widget): boolean {
    return [WidgetTypeNew.RECOMMENDATIONS, WidgetTypeNew.RECOMMENDATIONS_STRIP, WidgetTypeNew.DISCOVERY_RECO].includes(widget.type!);
}

export function showRating(lo: PrimeLearningObject, account: PrimeAccount): boolean {

    const { loType } = lo;
    const { showRating } = account;

    return ((loType === LEARNING_PROGRAM || loType === COURSE) && showRating);
}
export function showRecommendedReason(widget: Widget, lo: PrimeLearningObject): boolean {
    return [WidgetTypeNew.ADMIN_RECO, WidgetTypeNew.AOI_RECO, WidgetTypeNew.TRENDING_RECO].includes(widget.type!);
}

export function showAuthorInfo(lo: PrimeLearningObject): boolean {
    return lo.authorNames?.length > 0;
}

export function isAnnouncementRecoUGWLinkEnable(widget: Widget, account: PrimeAccount): boolean {
    return widget.attributes?.enableAnnouncementRecoUGWLink && account.filterPanelSetting!.groups || false;
}