// // import {
// //   css,
// //   CSSResult,
// //   customElement,
// //   html,
// //   internalProperty,
// //   property,
// //   state,
// //   TemplateResult,
// //   unsafeCSS,
// // } from 'lit-element';
// // import {
// //   ADDED_TICK_SVG,
// //   ADD_BUTTON_SVG,
// //   EMPTY_STAR_SVG,
// //   ERROR_ICON_SVG,
// //   FULL_STAR_SVG,
// //   HALF_STAR_SVG,
// //   BOOKMARK_OUTLINE,
// //   BOOKMARK_FILLED,
// //   CROSS_CIRCLE,
// //   BLOCK,
// //   THREE_DOTS,
// //   HEART_IN_CIRCLE,
// //   NAV_SKILL_SVG,
// // } from '../assets/inline_svg';
// // import {
// //   GetCatalogPageLink,
// //   GetCatalogGroupFilterLink,
// //   GetAllCatalogGroupFilterLink,
// //   GetCertPageLink,
// //   GetCourseInstancePageLink,
// //   GetCoursePageLink,
// //   GetDefaultEventTarget,
// //   GetLPInstancePageLink,
// //   GetLPPageLink,
// //   GetMyLearningPageLink,
// //   GetPlayerOpenLink,
// //   PrimeLogEvent,
// //   SendLinkEvent,
// // } from '../base/EventHandlingBase';
// // import {PrimeComponentBase} from '../base/PrimeComponentBase';
// // import {GetFixedDimensionRequirements, WidgetCEHelperBase} from '../base/WidgetCEHelperBase';
// // import {CardProperties, PrimeEvent, Widget, WidgetType} from '../common';
// // import {LaunchL1Feedback} from '../l1-feedback/l1-feedback-utils';
// // import {
// //   PrimeExtension,
// //   PrimeLearningObject,
// //   PrimeLearningObjectInstance,
// //   PrimeLearningObjectSkill,
// //   PrimeLocalizationMetadata,
// //   PrimeRecommendationCriteriaStrip,
// //   PrimeRecommendationReasonModel,
// //   PrimeRecommendations,
// // } from '../primetypes/primetypes';
// // import {isVividTheme} from '../themes/themes';
// // import {Snackbar} from '../snackbar/snackbar';
// // import {GetStore, APIWidgetStore, JsonApiDataRef} from '../utils/APIStore';
// // import {JsonApiParse, JsonApiRelationshipUpdate} from '../utils/jsonApiAdapter';
// // import {QueryParams, RestAdapter} from '../utils/RestAdapter';
// // import {
// //   GetPreferredLocalizedMetadata,
// //   GetTranslation,
// //   GetTranslationReplaced,
// //   GetTranslationsReplaced,
// //   GetUserLocale,
// //   ReplaceAccountTerminology,
// // } from '../utils/translationService';
// // import {GetFormattedDate, isExtensionAllowed} from '../utils/utils';
// // import {
// //   GetPrimeAccount,
// //   GetPrimeApiBasePath,
// //   GetPrimeObj,
// //   GetPrimeWindow,
// //   RegisterCustomElement,
// // } from '../utils/windowWrapper';
// // import {LaunchPlayer} from './playback-util';
// // import {getExtension, InvocationType} from '../utils/nativeExtensibility';
// import * as React from 'react';
// import { PrimeLearningObject } from '../../../models/PrimeModels';

// export const CARD_WIDTH = 280;
// export const CARD_HEIGHT = GetPrimeObj()?._cardProperties?.height || 320;
// export const LEFT_RIGHT_PADDDING = 10;
// export const CARD_WIDTH_INCLUDING_PADDING: number =
//   CARD_WIDTH + LEFT_RIGHT_PADDDING + LEFT_RIGHT_PADDDING;
// export const CARD_HEIGHT_INCLUDING_PADDING = CARD_HEIGHT;

// const COURSE = 'course';
// const LEARNING_PROGRAM = 'learningProgram';
// const CERTIFICATION = 'certification';
// const MY_LEARNIING_STRIP_TYPE = 'MY_LEARNING_REC_RANKED';
// const ADMIN_RECO_STRIP_TYPE = 'ADMIN_REC_RANKED';
// const AOI_RECO_STRIP_TYPE = 'AOI_RANKED';
// const PEER_RECO_STRIP_TYPE = 'PEER_REC_RANKED';
// const CATALOG_STRIP_TYPE = 'CATALOG';

// const LO_CARD_NAME = 'lo-card';

// const LEVELS_NAME_MAP: Record<string, string> = {
//   BEGINNER: 'beginner',
//   INTERMEDIATE: 'intermediate',
//   ADVANCED: 'advanced',
// };
// // export class LoCardCEHelper extends WidgetCEHelperBase {
// //   public getHTML(widget: Widget, learningObject: PrimeLearningObject): TemplateResult {
// //     return html`<lo-card
// //       id=${widget.layoutAttributes!.id}
// //       .widget=${widget}
// //       .learningObject=${learningObject}
// //     ></lo-card>`;
// //   }
// // }
// // RegisterCustomElement(
// //   'com.adobe.captivateprime.lostrip.locard',
// //   new LoCardCEHelper(
// //     LO_CARD_NAME,
// //     WidgetType.NONE,
// //     GetFixedDimensionRequirements(CARD_WIDTH_INCLUDING_PADDING, CARD_HEIGHT_INCLUDING_PADDING),
// //     ''
// //   )
// // );

// // // interface EmptyCard {
// // //     text: string;
// // // }

// interface CardActionObject {
//   actionText: string;
//   stateColor: string;
//   textColor: string;
// }

// export function isPrimeLearningObject(object: PrimeLearningObject): object is PrimeLearningObject {
//   if (object && (object as PrimeLearningObject).id) return true;
//   return false;
// }

// function ALMLOCard(){
//   @property({type: Object}) public learningObject = <PrimeLearningObject>{};
//   @property({type: String}) public tileColor = '';
//   @property({type: String}) public tileImage = '';
//   @property({type: String}) public recoReason = '';
//   @property({type: Object}) public recoReasonModel = <PrimeRecommendationReasonModel[]>{};
//   @property({type: Object}) public recommendationConfig = <PrimeRecommendationCriteriaStrip>{};
//   @property({type: Boolean}) public enableAnnouncementRecoUGWLink = false;
//   @property({type: String}) public externalSkillName = '';
//   @property({type: String}) private actionText_lxpv = '';
//   @property({type: Number}) public rowIdx = 0;
//   @property({type: Number}) public widgetType = 0;
//   @property({type: Number}) public totalListSize = 0;
//   @property({type: Boolean}) public disableLinks = false;
//   @property({type: String}) public recoSkillName = '';

//   @state() private showMoreMenu_lxpv = false;
//   @state() private showUndoSaveCard_lxpv = false;
//   @state() private showUndoNotIntrestedCard_lxpv = false;
//   private onPlayerCloseFunc_lxpv!: any;
//   private unsaveUndoTimeout_lxpv: any;
//   private onL1FeedbackCloseFunc_lxpv!: any;
//   private hasSingleInstance_lxpv = false;
//   private lastFocusedElement_lxpv: HTMLElement | undefined;
//   private localizedData_lxpv!: PrimeLocalizationMetadata | undefined;
//   private enrolled_lxpv = false;
//   private loInstance_lxpv!: PrimeLearningObjectInstance;
//   @internalProperty()
//   private enrollmentFailedMsg_lxpv = '';
//   @internalProperty()
//   // private bookmarkFailedMsg_lxpv = "";
//   @internalProperty()
//   private progressPercent_lxpv = 0;
//   @internalProperty()
//   private jobAidUrl_lxpv = '';
//   @internalProperty()
//   private loResourceFetched_lxpv = false;
//   @internalProperty()
//   private enrollmentId_lxpv = '';
//   private parametersList_lxpv: Set<string> = new Set();
//   private parametersById_lxpv: Map<string, PrimeRecommendations> = new Map();
//   //private lastClickedTimeStamp_lxpv = "";
//   @state() private isBookmarkInPorogress_lxpv = false;

//   private enrollExtension_lxpv: PrimeExtension | undefined;

//   constructor() {
//     super(false);
//     //Need to use this as bind creates a reference and we need to pass that to removeEventListener
//     //And no support for weakRef yet
//     this.onL1FeedbackCloseFunc_lxpv = this.onL1FeedbackClose_lxpv.bind(this);
//     this.onPlayerCloseFunc_lxpv = this.onPlayerClose_lxpv.bind(this);
//   }

//   public connectedCallback(): void {
//     super.connectedCallback();
//     GetDefaultEventTarget().addEventListener(
//       PrimeEvent.L1_FEEDBACK_DIALOG_CLOSED,
//       this.onL1FeedbackCloseFunc_lxpv
//     );
//     GetDefaultEventTarget().addEventListener(PrimeEvent.PLAYER_CLOSE, this.onPlayerCloseFunc_lxpv);
//   }
//   public disconnectedCallback(): void {
//     super.disconnectedCallback();
//     GetDefaultEventTarget().removeEventListener(
//       PrimeEvent.L1_FEEDBACK_DIALOG_CLOSED,
//       this.onL1FeedbackCloseFunc_lxpv
//     );
//     GetDefaultEventTarget().removeEventListener(
//       PrimeEvent.PLAYER_CLOSE,
//       this.onPlayerCloseFunc_lxpv
//     );
//   }

//   protected isInit(propName: string): boolean {
//     return propName == 'learningObject';
//   }

//   protected onInit(): void {
//     const learningObject = this.learningObject;
//     if (
//       this.widgetType === WidgetType.RECOMMENDATIONS_STRIP ||
//       (this.widgetType === WidgetType.DISCOVERY_RECO &&
//         this.recommendationAccountType_lxpv === 'CPENEW')
//     ) {
//       let allParameters;
//       if (this.recommendationAccountType_lxpv === 'CPENEW' && !this.prlCriteriaLive_lxpv) {
//         const storeToUse: APIWidgetStore = GetStore(this.widgetType);
//         const skillIds = (this.learningObject.skills || []).map(
//           learningObjectSkill => learningObjectSkill.id.split('_')[1]
//         );
//         const skills = skillIds
//           .map(skillId => storeToUse.get('skill', skillId))
//           .filter(skill => skill !== undefined)
//           .map(skill => ({
//             id: skill.id,
//             name: skill.attributes?.name,
//           }));
//         allParameters = [...skills];
//       } else {
//         const products = this.learningObject.products || [];
//         const roles = this.learningObject.roles || [];
//         allParameters = [...products, ...roles];
//       }

//       this.parametersById_lxpv = new Map(
//         allParameters.map((parameter: PrimeRecommendations) => [parameter.id, parameter])
//       );
//       if (this.recommendationAccountType_lxpv === 'CPENEW' && !this.prlCriteriaLive_lxpv) {
//         this.recommendationConfig?.skills?.forEach(skill => {
//           if (this.parametersById_lxpv.has(skill.id)) {
//             this.parametersList_lxpv.add(skill.id);
//           }
//         });
//       } else {
//         this.recommendationConfig.products?.forEach(product => {
//           if (this.parametersById_lxpv.has(product.id)) {
//             this.parametersList_lxpv.add(product.id);
//           }
//         });
//         this.recommendationConfig.roles?.forEach(role => {
//           if (this.parametersById_lxpv.has(role.id)) {
//             this.parametersList_lxpv.add(role.id);
//           }
//         });
//       }
//       allParameters.forEach(parameter => {
//         if (!this.parametersList_lxpv.has(parameter.id)) {
//           this.parametersList_lxpv.add(parameter.id);
//         }
//       });
//     }
//     let automationId = 'prime-lxp-empty-card-link';
//     if (isPrimeLearningObject(learningObject)) {
//       this.localizedData_lxpv = GetPreferredLocalizedMetadata(learningObject.localizedMetadata);
//       automationId = this.localizedData_lxpv.name;
//     }
//     this.setAttribute('automationid', automationId);
//     this.hasSingleInstance_lxpv = this.hasSingleActiveInstance_lxpv(learningObject);
//     if (isExtensionAllowed(learningObject, this.loInstance_lxpv)) {
//       this.enrollExtension_lxpv = getExtension(
//         GetPrimeAccount().extensions,
//         this.learningObject.extensionOverrides,
//         InvocationType.LEARNER_ENROLL
//       );
//     }
//   }
//   protected static getName(): string {
//     return LO_CARD_NAME;
//   }

//   private getLoViewRefLink_lxpv(learningObject: PrimeLearningObject) {
//     const hasSingleActiveInstance = this.hasSingleInstance_lxpv;
//     const isEnrolledInSingleInstance = this.enrolledInstancesCount_lxpv(learningObject) === 1;
//     const loType = learningObject.loType;
//     const loId = learningObject.id;
//     switch (loType) {
//       case COURSE:
//         return hasSingleActiveInstance || !this.loInstance_lxpv || isEnrolledInSingleInstance
//           ? `${GetCoursePageLink()}?courseId=${loId}`
//           : `${GetCourseInstancePageLink()}?courseId=${loId}`;
//       case LEARNING_PROGRAM:
//         return hasSingleActiveInstance || !this.loInstance_lxpv || learningObject.enrollment
//           ? `${GetLPPageLink()}?lpId=${loId}`
//           : `${GetLPInstancePageLink()}?lpId=${loId}`;
//       case CERTIFICATION:
//         return `${GetCertPageLink()}?certId=${loId}`;
//       default:
//         return null;
//     }
//   }

//   private enrolledInstancesCount_lxpv(learningObject: PrimeLearningObject) {
//     const instances = learningObject.instances;
//     let count = 0;
//     for (let i = 0; i < instances.length; i++) {
//       const instance = instances[i];
//       if (instance.enrollment) {
//         count++;
//       }
//     }
//     return count;
//   }

//   private hasSingleActiveInstance_lxpv(learningObject: PrimeLearningObject) {
//     const instances = learningObject.instances;
//     let count = 0;
//     for (let i = 0; i < instances?.length; i++) {
//       const instance = instances[i];
//       if (instance.state == 'Active' && this.checkIfEnrollmentDeadlineNotPassed_lxpv(instance)) {
//         count++;
//         this.loInstance_lxpv = instance;
//       }
//       if (count > 1) {
//         return false;
//       }
//     }
//     return count == 0 ? false : true;
//   }

//   private getElement_lxpv(ele: string) {
//     return this.root$(ele);
//   }

//   private checkIfEnrollmentDeadlineNotPassed_lxpv(instance: PrimeLearningObjectInstance) {
//     const enrollmentDeadlineStr = instance.enrollmentDeadline;
//     return enrollmentDeadlineStr && new Date(enrollmentDeadlineStr) < new Date() ? false : true;
//   }

//   private logEvent_lxpv() {
//     const learningObject = this.learningObject;
//     if (!isPrimeLearningObject(learningObject)) {
//       return;
//     }
//     const eventName = 'lo_click_lxp';
//     const strip_type = this.getStripType_lxpv();
//     const eventProps = {
//       lo_type: learningObject.loType,
//       lo_id: learningObject.id.split(':')[1],
//       position: this.parentElement?.getAttribute('data-index'),
//       strip_type: strip_type,
//       desc_id: this.recoReason,
//     };
//     PrimeLogEvent(eventName, eventProps);
//   }

//   private openJobAid_lxpv() {
//     const jobAidUrl = this.jobAidUrl_lxpv;
//     if (!jobAidUrl) {
//       this.launchPlayer_lxpv();
//       return;
//     }
//     const win = GetPrimeWindow().open(jobAidUrl, '_blank');
//     win?.focus();
//   }

//   private async fetchLoResources_lxpv() {
//     const primeStripWidgetType = this.getPrimeStripWidgetType_lxpv();
//     if (!isPrimeLearningObject(this.learningObject) || this.loResourceFetched_lxpv) {
//       return;
//     }

//     const loId = this.learningObject.id;
//     const params: QueryParams = {};
//     params['include'] = 'instances.loResources.resources';
//     try {
//       const response = await RestAdapter.get({
//         url: `${GetPrimeApiBasePath()}/learningObjects/${loId}`,
//         params: params,
//       });
//       const parsedResponse = JsonApiParse(response, primeStripWidgetType);
//       const resource = parsedResponse.learningObject.instances[0].loResources[0].resources[0];
//       if (resource.contentType == 'OTHER') {
//         this.jobAidUrl_lxpv = resource.location;
//       }
//       this.loResourceFetched_lxpv = true;
//     } catch (e) {
//       console.log('Error while calling job aid ' + e);
//     }
//   }

//   protected updated(): void {
//     const learningObject = this.learningObject;
//     const loCard = this.getElement_lxpv('#loCard');
//     if (this.disableLinks) {
//       loCard.setAttribute('tabindex', '0');
//     }

//     if (isPrimeLearningObject(learningObject)) {
//       const hasSingleInstance = this.hasSingleActiveInstance_lxpv(learningObject);
//       this.hasSingleInstance_lxpv = hasSingleInstance;
//       if (!hasSingleInstance || (hasSingleInstance && this.loInstance_lxpv.isFlexible)) {
//         this.hideElement_lxpv(this.getElement_lxpv('#enroll'));
//       }
//     }
//   }

//   private viewClicked_lxpv(e: Event) {
//     e.preventDefault();
//     e.stopPropagation();
//     const self = this;
//     const learningObject = this.learningObject;
//     if (!isPrimeLearningObject(learningObject)) {
//       return;
//     }
//     const loViewRefLink = this.getLoViewRefLink_lxpv(learningObject);
//     this.logEvent_lxpv();
//     if (this.canStart_lxpv()) {
//       self.enroll_lxpv().then(() => {
//         if (!loViewRefLink) {
//           // make api call to fetch job aid resources
//           self.fetchLoResources_lxpv().then(() => {
//             self.openJobAid_lxpv();
//           });
//         } else if (!this.enrollmentFailedMsg_lxpv) {
//           self.launchPlayer_lxpv();
//         }
//       });
//     } else {
//       SendLinkEvent(loViewRefLink);
//     }
//   }

//   private handleClickOnCard_lxpv() {
//     const self = this;
//     const learningObject = self.learningObject;
//     if (!isPrimeLearningObject(learningObject)) {
//       return;
//     }
//     const loViewRefLink = this.getLoViewRefLink_lxpv(learningObject);

//     this.logEvent_lxpv();
//     if (loViewRefLink) {
//       if (!this.disableLinks) {
//         SendLinkEvent(loViewRefLink);
//       }
//     } else {
//       self.enroll_lxpv().then(() => {
//         self.fetchLoResources_lxpv().then(() => {
//           self.openJobAid_lxpv();
//         });
//       });
//     }
//   }

//   private continueClicked_lxpv() {
//     const learningObject = this.learningObject;
//     if (!isPrimeLearningObject(learningObject)) {
//       return;
//     }
//     const loViewRefLink = this.getLoViewRefLink_lxpv(learningObject);
//     this.logEvent_lxpv();
//     if (this.canStart_lxpv()) {
//       this.launchPlayer_lxpv();
//     } else {
//       SendLinkEvent(loViewRefLink);
//     }
//   }

//   private enrollClicked_lxpv() {
//     this.enroll_lxpv();
//   }
//   private async handleRemoveBookmark_lxpv() {
//     const learningObject = this.learningObject;
//     if (!isPrimeLearningObject(learningObject)) {
//       return;
//     }
//     const loId = learningObject.id;
//     try {
//       this.isBookmarkInPorogress_lxpv = true;
//       await RestAdapter.ajax({
//         url: `${GetPrimeApiBasePath()}/learningObjects/${loId}/bookmark`,
//         method: 'DELETE',
//       });
//       this.toggleUndoSaveCard_lxpv();
//       this.unsaveUndoTimeout_lxpv = setTimeout(() => {
//         if (this.widgetType === WidgetType.BOOKMARKS) {
//           const event = new CustomEvent('removeBookmark', {
//             detail: {
//               lo: learningObject,
//             },
//           });
//           this.dispatchEvent(event);
//         } else {
//           this.learningObject.isBookmarked = false;
//           this.showUndoSaveCard_lxpv = false;
//           this.showMoreMenu_lxpv = false;
//         }
//       }, 3000);

//       this.isBookmarkInPorogress_lxpv = false;
//     } catch {
//       Snackbar.open(GetTranslation('savedcourse.remove.failed'), {duration: 2000});
//     }
//   }

//   private handleAddBookmark_lxpv = (isUndo: boolean) => async () => {
//     if (!isPrimeLearningObject(this.learningObject)) {
//       return;
//     }
//     if (isUndo && this.unsaveUndoTimeout_lxpv) {
//       clearTimeout(this.unsaveUndoTimeout_lxpv);
//     }
//     const loId = this.learningObject.id;
//     try {
//       this.isBookmarkInPorogress_lxpv = true;
//       await RestAdapter.post({
//         url: `${GetPrimeApiBasePath()}/learningObjects/${loId}/bookmark`,
//         method: 'POST',
//       });
//       if (isUndo) {
//         this.toggleUndoSaveCard_lxpv();
//       } else {
//         this.learningObject.isBookmarked = true;
//       }
//       this.isBookmarkInPorogress_lxpv = false;
//     } catch {
//       if (isUndo) {
//         Snackbar.open('Failed to undo saved course', {duration: 2000});
//       } else {
//         Snackbar.open('Failed to save course', {duration: 2000});
//       }
//     }
//   };

//   private blockFromRecommendation_lxpv = async () => {
//     if (!isPrimeLearningObject(this.learningObject)) {
//       return;
//     }
//     const loId = this.learningObject.id;
//     try {
//       await RestAdapter.post({
//         url: `${GetPrimeApiBasePath()}/recommendationPreferences/learningObjects/${loId}/ignore`,
//         method: 'POST',
//       });
//       this.toggleUndoNotIntrestedCard_lxpv();
//     } catch {
//       Snackbar.open('Failed please try again', {duration: 2000});
//     }
//   };

//   private unblockFromRecommendation_lxpv = async () => {
//     if (!isPrimeLearningObject(this.learningObject)) {
//       return;
//     }
//     const loId = this.learningObject.id;
//     try {
//       await RestAdapter.delete({
//         url: `${GetPrimeApiBasePath()}/recommendationPreferences/learningObjects/${loId}/ignore`,
//         method: 'DELETE',
//       });
//       this.toggleUndoNotIntrestedCard_lxpv();
//     } catch {
//       Snackbar.open('Failed please try again', {duration: 2000});
//     }
//   };

//   private async enroll_lxpv(shouldLogEvents = false) {
//     const learningObject = this.learningObject;
//     if (
//       this.enrolled_lxpv ||
//       this.enrollmentFailedMsg_lxpv ||
//       !isPrimeLearningObject(learningObject) ||
//       learningObject.enrollment
//     ) {
//       return;
//     }
//     if (shouldLogEvents) {
//       this.logEvent_lxpv();
//     }

//     this.hideElement_lxpv(this.getElement_lxpv('#enroll'));
//     this.showElement_lxpv(this.getElement_lxpv('#loader'));

//     const params: QueryParams = {};
//     const loId = learningObject.id;
//     params['loId'] = loId;
//     params['loInstanceId'] = learningObject.instances[0].id;
//     const enrolledCheckedIcon = this.getElement_lxpv('#enrolled');
//     const assertiveElement = this.getElement_lxpv('#sr-assertive');

//     const widgetType = this.getPrimeStripWidgetType_lxpv();
//     try {
//       const response = await RestAdapter.post({
//         url: `${GetPrimeApiBasePath()}/enrollments`,
//         params: params,
//         method: 'POST',
//       });
//       const parsedResponse = JsonApiParse(response, widgetType);
//       this.enrollmentId_lxpv = parsedResponse.learningObjectInstanceEnrollment.id;
//       //update lo with enrollment in the store
//       JsonApiRelationshipUpdate(
//         new JsonApiDataRef('learningObject', learningObject.id),
//         new JsonApiDataRef('learningObjectInstanceEnrollment', this.enrollmentId_lxpv),
//         'enrollment',
//         widgetType
//       );

//       this.hideElement_lxpv(this.getElement_lxpv('#loader'));
//       if (assertiveElement) {
//         assertiveElement.innerText = GetTranslation('text.addedSuccessfully');
//       }
//       this.showElement_lxpv(enrolledCheckedIcon);
//       this.enrolled_lxpv = true;

//       // const loParams: QueryParams = {};
//       // loParams["include"] = "enrollment";
//       // const response = await RestAdapter.get({
//       //     url: `${GetPrimeApiBasePath()}/learningObjects/${loId}`,
//       //     params: loParams,
//       // });
//       // const parsedReponse = JsonApiParse(response, this.getPrimeStripWidgetType_lxpv());
//       // console.log(parsedReponse);
//     } catch (e: any) {
//       this.hideElement_lxpv(this.getElement_lxpv('#loader'));
//       const errorIcon = this.getElement_lxpv('#errorIcon');
//       this.showElement_lxpv(errorIcon);
//       const responseText = e.responseText ? JSON.parse(e.responseText) : '';
//       this.enrollmentFailedMsg_lxpv = responseText.source?.info;
//       assertiveElement.innerText = this.enrollmentFailedMsg_lxpv;
//       setTimeout(() => {
//         assertiveElement.innerText = '';
//       }, 2000);
//     }
//     assertiveElement.style.display = 'block';
//   }

//   private onPlayerClose_lxpv(event: Event): void {
//     const learningObjectId: string = <string>(event as CustomEvent).detail;
//     if (isPrimeLearningObject(this.learningObject) && learningObjectId === this.learningObject.id) {
//       this.focusLastFocusedElement_lxpv();
//       this.updateLo_lxpv();
//     }
//   }

//   private onL1FeedbackClose_lxpv(event: Event): void {
//     const eventDetail = <
//       {
//         parentLoId: string;
//         notificationId: string;
//       }
//     >(event as CustomEvent).detail;

//     if (
//       isPrimeLearningObject(this.learningObject) &&
//       eventDetail.parentLoId === this.learningObject.id
//     ) {
//       this.focusLastFocusedElement_lxpv();
//     }
//   }

//   private focusLastFocusedElement_lxpv() {
//     const widgetType = this.getPrimeStripWidgetType_lxpv();
//     const focusableElement =
//       widgetType === WidgetType.MYLEARNING
//         ? this.getElement_lxpv('.primelxp-buttonText')
//         : this.getElement_lxpv('#title');
//     this.lastFocusedElement_lxpv = focusableElement;
//     if (focusableElement) {
//       focusableElement.focus();
//     }
//   }

//   private async updateLo_lxpv() {
//     const primeStripWidgetType = this.getPrimeStripWidgetType_lxpv();
//     if (!isPrimeLearningObject(this.learningObject)) {
//       return;
//     }
//     const learningObject = this.learningObject;
//     const enrollmentId = learningObject.enrollment?.id;
//     if (enrollmentId) {
//       const currentProgress = learningObject.enrollment.progressPercent;
//       const response = await RestAdapter.get({
//         url: `${GetPrimeApiBasePath()}/enrollments/${enrollmentId}`,
//       });
//       const parsedResponse = JsonApiParse(response, primeStripWidgetType);
//       this.progressPercent_lxpv = parsedResponse.learningObjectInstanceEnrollment.progressPercent;
//       // if (primeStripWidgetType != WidgetType.MYLEARNING && this.progressPercent_lxpv > 0) {
//       //     this.actionText_lxpv = GetTranslation("continueCaps");
//       // }
//       if (currentProgress == this.progressPercent_lxpv) {
//         return;
//       } else {
//         LaunchL1Feedback(learningObject.id, GetPrimeObj()._playerLaunchTimeStamp);
//       }
//     } else if (this.enrollmentId_lxpv) {
//       const response = await RestAdapter.get({
//         url: `${GetPrimeApiBasePath()}/enrollments/${this.enrollmentId_lxpv}`,
//       });
//       const parsedResponse = JsonApiParse(response, primeStripWidgetType);
//       this.progressPercent_lxpv = parsedResponse.learningObjectInstanceEnrollment.progressPercent;
//       LaunchL1Feedback(learningObject.id, GetPrimeObj()._playerLaunchTimeStamp);
//     }
//   }

//   private launchPlayer_lxpv() {
//     const learningObject = this.learningObject;
//     if (!isPrimeLearningObject(learningObject)) {
//       return;
//     }
//     if (GetPrimeObj().commonConfig.emitPlayerLaunchEvent) {
//       SendLinkEvent(`${GetPlayerOpenLink()}?loId=${learningObject.id}`);
//     } else {
//       LaunchPlayer(learningObject.id);
//     }
//   }

//   private getOvalIconHTMLString_lxpv() {
//     return html`<div class="primelxp-oval"></div>`;
//   }

//   private getCustomCardDurationStr_lxpv(duration: number) {
//     const mins = Math.floor(duration / 60);
//     if (mins <= 120) {
//       return {duration: mins, format: GetTranslation('text.min')};
//     }
//     const hours = Math.round((mins / 60) * 2) / 2;
//     return {duration: hours, format: GetTranslation('text.hour')};
//   }

//   private getDuration_lxpv(duration: number, getDurationForScreenReader = false) {
//     const hours = Math.floor(duration / 3600);
//     let hoursText = '';

//     if (hours === 1) {
//       hoursText = getDurationForScreenReader
//         ? GetTranslation('time.one.hour.sr')
//         : GetTranslation('time.one.hour');
//     } else if (hours > 1) {
//       hoursText = getDurationForScreenReader
//         ? GetTranslationReplaced('time.x.hours.sr', hours.toString())
//         : GetTranslationReplaced('time.x.hours', hours.toString());
//     }
//     const mins = Math.round((duration % 3600) / 60);
//     let minsText = '';
//     if (mins === 1) {
//       minsText = getDurationForScreenReader
//         ? GetTranslation('time.one.min.sr')
//         : GetTranslation('time.one.min');
//     } else if (mins > 1) {
//       minsText = getDurationForScreenReader
//         ? GetTranslationReplaced('time.x.mins.sr', mins.toString())
//         : GetTranslationReplaced('time.x.mins', mins.toString());
//     }

//     return hours === 0 && mins === 0
//       ? getDurationForScreenReader
//         ? GetTranslationReplaced('time.x.secs.sr', duration.toString())
//         : GetTranslationReplaced('time.x.secs', duration.toString())
//       : `${hoursText}${minsText}`;
//   }

//   private getDurationTemplate_lxpv(duration: number) {
//     const ovalIcon = this.getOvalIconHTMLString_lxpv();
//     return html`${ovalIcon} ${this.getDuration_lxpv(duration)}`;
//   }

//   protected getCEClass(): string {
//     return 'primelxp-locard-ce';
//   }

//   protected static staticStyles(): CSSResult[] {
//     const cardProperties = GetPrimeObj()._cardProperties;
//     const cardPrimaryColor = cardProperties.cardPrimaryColor || '#376BA4';
//     const cardSecondaryColor = cardProperties.cardSecondaryColor || '#ffffff';
//     const textPrimaryColor = cardProperties.textPrimaryColor || '#ffffff';
//     const textSecondaryColor = cardProperties.textSecondaryColor || '#ffffff';
//     const cardHeight = cardProperties.height;
//     return [
//       css`
//         :host,

//       `,
//     ];
//   }

//   private getRatingTemplate_lxpv() {
//     const learningObject = this.learningObject;
//     if (
//       GetPrimeAccount().showRating &&
//       isPrimeLearningObject(learningObject) &&
//       (learningObject.loType == COURSE || learningObject.loType == LEARNING_PROGRAM)
//     ) {
//       const rating = learningObject.rating;

//       if (!rating || rating.ratingsCount == 0) {
//         return html`<div
//             id="not-rated-sr"
//             automationid="not-rated-sr"
//             style="top: 30px;right: 70px;"
//             class="primelxp-sr-only"
//           >
//             ${GetTranslation('text.notRated')}
//           </div>
//           <div
//             aria-hidden="true"
//             title="${GetTranslation('text.notRated')}"
//             class="primelxp-not-rated"
//           >
//             <div>${GetTranslation('text.nr')}</div>
//           </div>`;
//       }
//       const ratingsCount = rating.ratingsCount;
//       const avgRating = rating.averageRating;
//       let numFullStars = 0;
//       let numHalfStars = 0;
//       let numEmptyStars = 5;

//       numFullStars = Math.floor(avgRating);
//       const decimalRating = avgRating - numFullStars;
//       if (decimalRating > 0.8) {
//         numFullStars++;
//       } else if (decimalRating > 0.2) {
//         numHalfStars = 1;
//       }
//       numEmptyStars = numEmptyStars - numFullStars - numHalfStars;
//       const template = [];
//       const vividYellow = '#BD8A00';
//       while (numFullStars > 0) {
//         numFullStars--;
//         template.push(
//           isVividTheme() ? html`${FULL_STAR_SVG(vividYellow)}` : html`${FULL_STAR_SVG()}`
//         );
//       }
//       while (numHalfStars > 0) {
//         numHalfStars--;
//         template.push(
//           isVividTheme() ? html`${HALF_STAR_SVG(vividYellow)}` : html`${HALF_STAR_SVG()}`
//         );
//       }
//       while (numEmptyStars > 0) {
//         numEmptyStars--;
//         template.push(
//           isVividTheme() ? html`${EMPTY_STAR_SVG(vividYellow)}` : html`${EMPTY_STAR_SVG()}`
//         );
//       }
//       const text = ratingsCount == 1 ? 'text.starRatingForUser' : 'text.starRatingForUsers';
//       const description = GetTranslationsReplaced(text, {
//         avgRating: avgRating,
//         ratingsCount: rating.ratingsCount,
//       });

//       function ratingFormatter(num: number): string {
//         return num > 999
//           ? GetTranslationReplaced('text.thousands', 1 * +(num / 1000).toFixed(1) + '')
//           : num + '';
//       }

//       return html` <div class="primelxp-sr-only">${description}</div>
//         <div
//           class="primelxp-star-rating-container"
//           automationid="primelxp-star-rating"
//           aria-hidden="true"
//           title="${description}"
//         >
//           <div class="primelxp-star-avg-rating">
//             ${template.map(item => {
//               return html`<div class="primelxp-star-rating">${item}</div>`;
//             })}
//             <div class="primelxp-star-ratings-count" aria-hidden="true">
//               ${ratingFormatter(ratingsCount)}
//             </div>
//           </div>
//         </div>`;
//     }
//     return html``;
//   }

//   private renderMetaData_lxpv(learningObject: PrimeLearningObject, authorName: string | null) {
//     return html`
//       <div class="primelxp-metaData">
//         <div class="primelxp-datePublished" automationid="primelxp-datePublished">
//           ${learningObject.datePublished
//             ? GetFormattedDate(learningObject.datePublished, GetUserLocale())
//             : GetFormattedDate(learningObject.dateUpdated, GetUserLocale())}
//         </div>
//         <div
//           class="primelxp-authorName"
//           automationid="primelxp-authorName-${authorName}"
//           style=${learningObject.duration ? 'max-width:60%;' : ''}
//         >
//           ${authorName ? html`${this.getOvalIconHTMLString_lxpv()}${authorName}` : ''}
//         </div>
//         <div class="primelxp-sr-only">
//           ${learningObject.duration
//             ? GetTranslationReplaced(
//                 'text.durationLabel',
//                 this.getDuration_lxpv(learningObject.duration, true)
//               )
//             : ''}
//         </div>
//         <div
//           class="primelxp-duration"
//           automationid="primelxp-duration"
//           aria-hidden="true"
//           style=${learningObject.duration ? 'min-width:20%;' : ''}
//         >
//           ${learningObject.duration ? this.getDurationTemplate_lxpv(learningObject.duration) : ''}
//         </div>
//       </div>
//     `;
//   }

//   private renderMyLearningCard_lxpv(
//     learningObject: PrimeLearningObject,
//     authorName: string | null,
//     skillName: string
//   ) {
//     return html`<div class="primelxp-skill" automationid="primelxp-skill-${skillName}">
//         ${skillName}
//       </div>
//       ${this.renderMetaData_lxpv(learningObject, authorName)}
//       <div class="primelxp-locard-footer">
//         ${this.renderProgressBar_lxpv()}
//         ${this.actionText_lxpv
//           ? html` <div
//               id="continue"
//               automationid="continue"
//               @click="${this.continueClicked_lxpv}"
//               class="primelxp-button primelxp-button-my-learning"
//             >
//               <button class="primelxp-buttonText">${this.actionText_lxpv}</button>
//             </div>`
//           : ''}
//       </div> `;
//   }

//   private renderProgressBar_lxpv() {
//     return html`
//       <div class="primelxp-progress">
//         <div
//           class="primelxp-progressText"
//           automationid="primelxp-progressText-${GetTranslationReplaced(
//             'progessPercent',
//             this.progressPercent_lxpv ? this.progressPercent_lxpv.toString() : '0'
//           )}"
//           style="display:block"
//         >
//           ${GetTranslationReplaced(
//             'progessPercent',
//             this.progressPercent_lxpv ? this.progressPercent_lxpv.toString() : '0'
//           )}
//         </div>
//         <div class="primelxp-progressBar" automationid="primelxp-progressBar">
//           <div
//             style="width:${this.progressPercent_lxpv
//               ? this.progressPercent_lxpv
//               : 0}px;height:100%;background-color:var(--lxp-nc0);border-radius:0.5rem;"
//           ></div>
//         </div>
//       </div>
//     `;
//   }

//   private showElement_lxpv(ele: HTMLElement) {
//     if (ele) {
//       ele.style.display = 'inline-block';
//     }
//   }

//   private hideElement_lxpv(ele: HTMLElement) {
//     if (ele) {
//       ele.style.display = 'none';
//     }
//   }

//   private toggleMoreMenu_lxpv() {
//     this.showMoreMenu_lxpv = !this.showMoreMenu_lxpv;
//   }
//   private toggleUndoNotIntrestedCard_lxpv() {
//     this.showUndoNotIntrestedCard_lxpv = !this.showUndoNotIntrestedCard_lxpv;
//   }
//   private toggleUndoSaveCard_lxpv() {
//     this.showUndoSaveCard_lxpv = !this.showUndoSaveCard_lxpv;
//   }

//   private renderActionButton_lxpv() {
//     if (!this.actionText_lxpv) {
//       return '';
//     }
//     return html`
//       <div
//         id="view"
//         automationid="view"
//         @click="${this.viewClicked_lxpv}"
//         class="primelxp-button primelxp-viewButton"
//       >
//         <button class="primelxp-buttonText">${this.actionText_lxpv}</button>
//       </div>
//     `;
//   }

//   private renderRecoReason_lxpv() {
//     if (
//       this.getPrimeStripWidgetType_lxpv() === WidgetType.CATALOG ||
//       this.getPrimeStripWidgetType_lxpv() === WidgetType.SEARCH ||
//       this.getPrimeStripWidgetType_lxpv() === WidgetType.BOOKMARKS
//     ) {
//       return '';
//     }
//     if (
//       this.getPrimeStripWidgetType_lxpv() === WidgetType.RECOMMENDATIONS_STRIP ||
//       (this.getPrimeStripWidgetType_lxpv() === WidgetType.DISCOVERY_RECO &&
//         this.recommendationAccountType_lxpv === 'CPENEW')
//     ) {
//       if (this.parametersList_lxpv.size == 0) {
//         return '';
//       }
//       const showMoreCount = this.parametersList_lxpv.size - 1;
//       const moretext = GetTranslationsReplaced('text.count.more', {
//         count: showMoreCount,
//       });
//       const [firstParameterId] = this.parametersList_lxpv;
//       return html`
//         <div class="primelxp-recoReason prl-recommendation" automationid="primelxp-recoReason">
//           ${this.recommendationAccountType_lxpv === 'CPENEW' && !this.prlCriteriaLive_lxpv
//             ? NAV_SKILL_SVG()
//             : HEART_IN_CIRCLE()}
//           <span class="primelxp-criteria-name"
//             >${this.parametersById_lxpv.get(firstParameterId)?.name}</span
//           >
//           ${showMoreCount > 0
//             ? html`
//                 <a class="primelxp-locard-a" @click=${this.toggleMoreMenu_lxpv}>${moretext}</a>
//               `
//             : ''}
//         </div>
//       `;
//     }
//     if (this.getPrimeStripWidgetType_lxpv() === WidgetType.ADMIN_RECO) {
//       return html`
//         <div class="primelxp-recoReason" automationid="primelxp-recoReason">
//           ${this.recoReasonModel && this.enableAnnouncementRecoUGWLink
//             ? html`${this.recoReasonModel[0].template.replace(new RegExp('{{group_name}}'), '')}
//                 <a
//                   class="primelxp-recoReason-group"
//                   href="#"
//                   data-reflink="${GetCatalogGroupFilterLink()}?userGroupId=${this.recoReasonModel[0]
//                     .modelId}"
//                   title=${this.recoReasonModel[0].modelValues.group_name}
//                 >
//                   ${this.recoReasonModel[0].modelValues.group_name}
//                 </a>`
//             : this.recoReason && !this.enableAnnouncementRecoUGWLink
//             ? ReplaceAccountTerminology(this.recoReason)
//             : ''}
//         </div>
//       `;
//     }
//     return html`
//       <div class="primelxp-recoReason" automationid="primelxp-recoReason">
//         ${ReplaceAccountTerminology(this.recoReason)}
//       </div>
//     `;
//   }

//   private renderRecoCard_lxpv(
//     learningObject: PrimeLearningObject,
//     authorName: string | null,
//     skillName: string
//   ) {
//     return html`<div class="primelxp-skill" automationid="primelxp-skill-${skillName}">
//         ${this.recommendationAccountType_lxpv === 'CPENEW' || this.prlCriteriaLive_lxpv
//           ? ''
//           : skillName}
//       </div>
//       ${this.renderMetaData_lxpv(learningObject, authorName)} ${this.renderRecoReason_lxpv()}
//       <div class="primelxp-locard-footer">
//         ${this.renderActionButton_lxpv()}
//         <button
//           id="show-more"
//           automationid="show-more"
//           title="${GetTranslation('text.more.options')}"
//           class="primelxp-show-more"
//           @click="${this.toggleMoreMenu_lxpv}"
//         >
//           ${THREE_DOTS()}
//         </button>
//       </div> `;
//   }

//   private getPrimeStripWidgetType_lxpv() {
//     return this.widgetType;
//   }

//   private removeFocus_lxpv() {
//     if (this.lastFocusedElement_lxpv) {
//       this.lastFocusedElement_lxpv.blur();
//     }
//   }

//   private getStripType_lxpv() {
//     const widgetType = this.getPrimeStripWidgetType_lxpv();
//     switch (widgetType) {
//       case WidgetType.MYLEARNING:
//         return MY_LEARNIING_STRIP_TYPE;
//       case WidgetType.ADMIN_RECO:
//         return ADMIN_RECO_STRIP_TYPE;
//       case WidgetType.AOI_RECO:
//         return AOI_RECO_STRIP_TYPE;
//       case WidgetType.TRENDING_RECO:
//       case WidgetType.DISCOVERY_RECO:
//         return PEER_RECO_STRIP_TYPE;
//       case WidgetType.CATALOG:
//         return CATALOG_STRIP_TYPE;
//       default:
//         return '';
//     }
//   }

//   private isLoPriceEnabled_lxpv(learningObject: PrimeLearningObject) {
//     return GetPrimeAccount().enableECommerce && learningObject.price && learningObject.price > 0;
//   }
//   private showPriceCheck_lxpv(learningObject: PrimeLearningObject) {
//     // PAPI-16090: Price must not be shown in mobile native app
//     return (
//       !GetPrimeObj().commonConfig.isLoadedInsideApp && this.isLoPriceEnabled_lxpv(learningObject)
//     );
//   }

//   private isLinkedinLO_lxpv(learningObject: PrimeLearningObject) {
//     return learningObject.authorNames?.some(value =>
//       value.toLowerCase().includes('linkedin learning')
//     );
//   }

//   private canStart_lxpv() {
//     const learningObject: PrimeLearningObject = <PrimeLearningObject>this.learningObject;
//     if (
//       learningObject.isMqaEnabled ||
//       (!learningObject.enrollment && this.isLoPriceEnabled_lxpv(learningObject)) ||
//       (this.isLinkedinLO_lxpv(learningObject) && GetPrimeObj().commonConfig.isLoadedInsideApp) ||
//       (this.enrollExtension_lxpv && !learningObject.enrollment)
//     ) {
//       return false;
//     }

//     const hasSingleActiveInstance = learningObject.enrollment
//       ? true
//       : this.hasSingleActiveInstance_lxpv(learningObject);
//     return hasSingleActiveInstance && !this.loInstance_lxpv?.isFlexible;
//   }
//   private getActionTextForDisabledLinks_lxpv() {
//     return this.disableLinks ? '' : GetTranslation('locard.explore');
//   }
//   private setActionText_lxpv(learningObject: PrimeLearningObject) {
//     const enrollment = learningObject.enrollment;
//     if (enrollment) {
//       this.progressPercent_lxpv = enrollment.progressPercent;
//     }
//     if (this.enrollExtension_lxpv && !enrollment) {
//       this.actionText_lxpv = this.getActionTextForDisabledLinks_lxpv();
//       return;
//     }
//     if (this.isLinkedinLO_lxpv(learningObject) && GetPrimeObj().commonConfig.isLoadedInsideApp) {
//       this.actionText_lxpv = this.getActionTextForDisabledLinks_lxpv();
//       return;
//     }
//     this.actionText_lxpv = enrollment
//       ? enrollment.progressPercent == 100
//         ? GetTranslation('locard.revisit')
//         : this.canStart_lxpv()
//         ? GetTranslation('continueCaps')
//         : this.getActionTextForDisabledLinks_lxpv()
//       : this.canStart_lxpv()
//       ? GetTranslation('locard.start')
//       : this.getActionTextForDisabledLinks_lxpv();
//   }

//   private renderTemplate_lxpv(
//     learningObject: PrimeLearningObject,
//     authorName: string | null,
//     skillName: string
//   ) {
//     const widgetType = this.getPrimeStripWidgetType_lxpv();
//     this.setActionText_lxpv(learningObject);
//     switch (widgetType) {
//       case WidgetType.MYLEARNING:
//         return this.renderMyLearningCard_lxpv(learningObject, authorName, skillName);
//       case WidgetType.ADMIN_RECO:
//       case WidgetType.AOI_RECO:
//       case WidgetType.TRENDING_RECO:
//       case WidgetType.CATALOG:
//       case WidgetType.SEARCH:
//       case WidgetType.BOOKMARKS:
//       case WidgetType.RECOMMENDATIONS_STRIP:
//       case WidgetType.DISCOVERY_RECO:
//         return this.renderRecoCard_lxpv(learningObject, authorName, skillName);
//       default:
//         return '';
//     }
//   }

//   private renderSaveUnsaveButton_lxpv() {
//     const widgetType = this.getPrimeStripWidgetType_lxpv();
//     const showTopBorder =
//       !!this.parametersList_lxpv.size &&
//       (widgetType == WidgetType.RECOMMENDATIONS_STRIP ||
//         (this.widgetType === WidgetType.DISCOVERY_RECO &&
//           this.recommendationAccountType_lxpv === 'CPENEW'));
//     if (this.learningObject.isBookmarked) {
//       return html`
//         <button
//           class="primelxp-action-btn ${showTopBorder ? '' : 'primelxp-no-top-border'}"
//           @click="${this.handleRemoveBookmark_lxpv}"
//         >
//           <span class="primelxp-action-icon" automationId="unSave">
//             ${this.isBookmarkInPorogress_lxpv
//               ? html`<span id="loader" automationid="loader" class="primelxp-locard-loader"></span>`
//               : BOOKMARK_FILLED()}
//           </span>
//           ${GetTranslation('text.unsave')}
//         </button>
//       `;
//     }
//     return html`
//       <button
//         class="primelxp-action-btn ${showTopBorder ? '' : 'primelxp-no-top-border'}"
//         @click="${this.handleAddBookmark_lxpv(false)}"
//       >
//         <span class="primelxp-action-icon">
//           ${this.isBookmarkInPorogress_lxpv
//             ? html`<span id="loader" automationid="loader" class="primelxp-locard-loader"></span>`
//             : BOOKMARK_OUTLINE()}
//         </span>
//         ${GetTranslation('text.save')}
//       </button>
//     `;
//   }

//   private renderDontRecommendButton_lxpv() {
//     const widgetType = this.getPrimeStripWidgetType_lxpv();
//     if (widgetType == WidgetType.RECOMMENDATIONS_STRIP) {
//       return html`
//         <button class="primelxp-action-btn" @click="${this.blockFromRecommendation_lxpv}">
//           <span class="primelxp-action-icon">${BLOCK()} </span>
//           ${GetTranslation('text.dontRecommendThis')}
//         </button>
//       `;
//     }
//     return '';
//   }

//   private renderMetaInfo_lxpv() {
//     const widgetType = this.getPrimeStripWidgetType_lxpv();
//     if (
//       (widgetType == WidgetType.RECOMMENDATIONS_STRIP ||
//         (this.widgetType === WidgetType.DISCOVERY_RECO &&
//           this.recommendationAccountType_lxpv === 'CPENEW')) &&
//       this.parametersList_lxpv.size
//     ) {
//       const formatedParameterList: string[] = [];
//       this.parametersList_lxpv.forEach((id: string) => {
//         const parameter: PrimeRecommendations | undefined = this.parametersById_lxpv.get(id);
//         const level = parameter?.levels?.[0];
//         if (level) {
//           return formatedParameterList.push(
//             `${parameter?.name} (${GetTranslation(LEVELS_NAME_MAP[level])})`
//           );
//         }
//         return formatedParameterList.push(`${parameter?.name}`);
//       });
//       return html`
//         <div class="primelxp-parameters-heading">${GetTranslation('text.matchingParameters')}</div>
//         <div class="primelxp-parameters-list">${formatedParameterList.join(', ')}</div>
//       `;
//     }
//     return '';
//   }

//   private recommendationAccountType_lxpv = GetPrimeAccount().recommendationAccountType;
//   private prlCriteriaLive_lxpv = GetPrimeAccount().prlCriteria.enabled;
//   private renderMoreOptions_lxpv() {
//     if (!this.showMoreMenu_lxpv) {
//       return '';
//     }

//     return html`
//       <div
//         class="primelxp-pull-up-card primelxp-more-option"
//         tabindex="${this.showUndoSaveCard_lxpv || this.showUndoNotIntrestedCard_lxpv ? '-1' : ''}"
//       >
//         <button
//           class="primelxp-close-more-menu"
//           automationid="close-more-menu"
//           title="${GetTranslation('text.close')}"
//           @click="${this.toggleMoreMenu_lxpv}"
//         >
//           ${CROSS_CIRCLE()}
//         </button>
//         <div class="primelxp-top-section">
//           ${this.renderMetaInfo_lxpv()} ${this.renderSaveUnsaveButton_lxpv()}
//           ${this.recommendationAccountType_lxpv === 'CPENEW' && !this.prlCriteriaLive_lxpv
//             ? ''
//             : this.renderDontRecommendButton_lxpv()}
//         </div>
//         ${this.renderActionButton_lxpv()}
//       </div>
//     `;
//   }

//   private renderUndoSaveCard_lxpv() {
//     const loName = this.localizedData_lxpv ? this.localizedData_lxpv.name : '';
//     if (!this.showUndoSaveCard_lxpv) {
//       return '';
//     }
//     return html`
//       <div class="primelxp-pull-up-card primelxp-undo-card">
//         <div class="primelxp-loname" aria-live="assertive" aria-label="${loName}" title="${loName}">
//           ${loName}
//         </div>
//         <div class="primelxp-action-performed" aria-live="assertive">
//           ${GetTranslation('text.unsaved')}
//         </div>
//         <div class="primelxp-undoMsg" aria-live="assertive">
//           ${GetTranslation('text.unsaveByMistake')}
//           <a tabindex="0" @click="${this.handleAddBookmark_lxpv(true)}">
//             ${GetTranslation('action.undo')}
//           </a>
//         </div>
//       </div>
//     `;
//   }
//   private renderUndoNotIntrestedCard_lxpv() {
//     const loName = this.localizedData_lxpv ? this.localizedData_lxpv.name : '';
//     if (!this.showUndoNotIntrestedCard_lxpv) {
//       return '';
//     }
//     return html`
//       <div class="primelxp-pull-up-card primelxp-undo-card">
//         <div class="primelxp-loname" aria-live="assertive" aria-label="${loName}" title="${loName}">
//           ${loName}
//         </div>
//         <div class="primelxp-action-performed" aria-live="assertive">
//           ${GetTranslation('text.removed')}
//         </div>
//         <div class="primelxp-undoMsg" aria-live="assertive">
//           ${GetTranslation('text.removedByMistake')}
//           <a tabindex="0" @click="${this.unblockFromRecommendation_lxpv}">
//             ${GetTranslation('action.undo')}
//           </a>
//         </div>
//       </div>
//     `;
//   }

//   private renderEmptyCard_lxpv() {
//     const widgetType = this.getPrimeStripWidgetType_lxpv();
//     let gotoMyLearningPage = false;
//     let gotoCatalogAllUserGroups = false;
//     let gotoCpenewCatalogPage = false;
//     switch (widgetType) {
//       case WidgetType.MYLEARNING:
//         gotoMyLearningPage = this.totalListSize != 0;
//         break;
//       case WidgetType.AOI_RECO:
//       case WidgetType.RECOMMENDATIONS_STRIP:
//         if (this.recommendationAccountType_lxpv === 'CPENEW' && !this.prlCriteriaLive_lxpv) {
//           gotoCpenewCatalogPage = true;
//         }
//         break;
//       case WidgetType.BOOKMARKS:
//       case WidgetType.TRENDING_RECO:
//       case WidgetType.DISCOVERY_RECO:
//         gotoMyLearningPage = this.rowIdx == 1;
//         break;
//       case WidgetType.ADMIN_RECO:
//         if (this.enableAnnouncementRecoUGWLink) {
//           gotoCatalogAllUserGroups = true;
//         }
//         break;
//     }
//     let actionLink = '';
//     let actionText = '';
//     if (gotoMyLearningPage) {
//       actionLink = `${GetMyLearningPageLink()}?myLearning=true&selectedSortOption=dueDate`;
//       actionText = GetTranslation('go.to.myLearningList', true);
//     } else if (gotoCatalogAllUserGroups) {
//       actionLink = GetAllCatalogGroupFilterLink();
//       actionText = GetTranslation('go.to.catalog', true);
//     } else if (gotoCpenewCatalogPage) {
//       actionLink = GetCatalogPageLink();
//       actionText = GetTranslation('go.to.catalog', true);
//     } else {
//       actionLink = GetCatalogPageLink();
//       actionText = GetTranslation('go.to.catalog', true);
//     }
//     return html` <div class="primelxp-emptyCard">
//       <div class="primelxp-emptyText">
//         <a
//           class="primelxp-locard-a"
//           automationid="primelxp-lo-link"
//           data-reflink="${actionLink}"
//           href="#"
//           >${actionText}</a
//         >
//       </div>
//     </div>`;
//   }

//   protected render(): TemplateResult {
//     const cardProperties = GetPrimeObj()._cardProperties;
//     if (cardProperties.cardLayoutName == 'compact') {
//       return this.renderCustom(cardProperties);
//     }

//     return this.renderDefault();
//   }

//   private getCardActionObject_lxpv(
//     cardProperties: CardProperties,
//     state: string
//   ): CardActionObject {
//     const startedStateColor = cardProperties.startedStateColor || '#a0a0a0';
//     const continueStateColor = cardProperties.continueStateColor || '#f9a122';
//     const revisitedStateColor = cardProperties.revisitedStateColor || '#7fbc64';
//     const startedStateTextColor = cardProperties.startedStateTextColor || '#ffffff';
//     const continueStateTextColor = cardProperties.continueStateTextColor || '#ffffff';
//     const revisitStateTextColor = cardProperties.revisitStateTextColor || '#ffffff';
//     switch (state) {
//       case 'Start':
//         return {
//           actionText: GetTranslation('text.start'),
//           stateColor: startedStateColor,
//           textColor: startedStateTextColor,
//         };
//       case 'Explore':
//         return {
//           actionText: GetTranslation('text.explore'),
//           stateColor: startedStateColor,
//           textColor: startedStateTextColor,
//         };
//       case 'Continue':
//         return {
//           actionText: GetTranslation('text.continue'),
//           stateColor: continueStateColor,
//           textColor: continueStateTextColor,
//         };
//       case 'Revisit':
//         return {
//           actionText: GetTranslation('text.revisit'),
//           stateColor: revisitedStateColor,
//           textColor: revisitStateTextColor,
//         };
//       default:
//         return {
//           actionText: '',
//           stateColor: startedStateColor,
//           textColor: cardProperties.startedStateTextColor,
//         };
//     }
//   }

//   protected renderCustom(cardProperties: CardProperties): TemplateResult {
//     if (!isPrimeLearningObject(this.learningObject)) {
//       return html``;
//     }

//     const learningObject = this.learningObject;
//     const enrollment = learningObject.enrollment;
//     let numSubLOs = -1;
//     let progressPercent = -1;
//     let completedLOs = -1;
//     if (enrollment) {
//       numSubLOs = enrollment.loResourceGrades?.length || learningObject.subLOs?.length || 0;
//       progressPercent = enrollment.progressPercent || 0;
//       completedLOs = Math.ceil((numSubLOs * progressPercent) / 100);
//     }
//     const loName = this.localizedData_lxpv ? this.localizedData_lxpv.name : '';
//     const duration = learningObject.duration
//       ? this.getCustomCardDurationStr_lxpv(learningObject.duration)
//       : null;
//     let action = '';
//     let actionTextColorObj = <CardActionObject>{};
//     if (enrollment) {
//       action = 'continue';
//       if (progressPercent >= 0 && progressPercent < 100) {
//         actionTextColorObj = this.canStart_lxpv()
//           ? progressPercent == 0
//             ? this.getCardActionObject_lxpv(cardProperties, 'Start')
//             : this.getCardActionObject_lxpv(cardProperties, 'Continue')
//           : this.disableLinks
//           ? this.getCardActionObject_lxpv(cardProperties, '')
//           : this.getCardActionObject_lxpv(cardProperties, 'Explore');
//       } else if (progressPercent == 100) {
//         actionTextColorObj = this.getCardActionObject_lxpv(cardProperties, 'Revisit');
//       }
//     } else {
//       action = 'enroll';
//       actionTextColorObj = this.canStart_lxpv()
//         ? this.getCardActionObject_lxpv(cardProperties, 'Start')
//         : this.disableLinks
//         ? this.getCardActionObject_lxpv(cardProperties, '')
//         : this.getCardActionObject_lxpv(cardProperties, 'Explore');
//     }

//     this.actionText_lxpv = actionTextColorObj.actionText;
//     const stateColor = actionTextColorObj.stateColor;
//     const stateTextColor = actionTextColorObj.textColor;
//     let loCompletedStr = '';
//     if (learningObject.loType === COURSE) {
//       loCompletedStr = GetTranslation('text.modulesCompleted', true);
//     } else if (
//       learningObject.loType === LEARNING_PROGRAM ||
//       learningObject.loType === CERTIFICATION
//     ) {
//       loCompletedStr = GetTranslation('text.coursesCompleted', true);
//     }
//     return html`
//       <div
//         id="loCard"
//         automationid="loCustomCard"
//         role="group"
//         class="primelxp-loCard-custom"
//         aria-labelledby="title"
//       >
//         <div style="padding: 10px">
//           <div class="primelxp-custom-card-container">
//             <a
//               tabindex="${this.disableLinks ? -1 : 0}"
//               id="title"
//               automationid="title"
//               href="javascript:void(0)"
//               class="primelxp-custom-card-title"
//               @click="${this.handleClickOnCard_lxpv}"
//               style="${this.disableLinks ? 'cursor: default' : 'cursor: pointer'}"
//               >${loName}</a
//             >
//             <div class="primelxp-custom-card-description" automationid="primelxp-description">
//               ${this.localizedData_lxpv
//                 ? this.localizedData_lxpv.overview
//                   ? this.localizedData_lxpv.overview
//                   : this.localizedData_lxpv.description
//                 : ''}
//             </div>
//           </div>
//           ${enrollment && numSubLOs > 0
//             ? html` <div role="separator" class="primelxp-custom-card-separator"></div>
//                 <div class="primelxp-custom-card-metadata">
//                   <div class="primelxp-custom-card-xofy">
//                     <div
//                       class="primelxp-custom-card-meta-details-top"
//                       automationid="primelxp-completed-lo-count"
//                       style="width:31px;font-size:13px"
//                     >
//                       ${completedLOs}
//                     </div>
//                     <div
//                       role="separator"
//                       style="display:block;"
//                       class="primelxp-custom-card-separator-horizontal"
//                     ></div>
//                     <div
//                       class="primelxp-custom-card-meta-details-bottom"
//                       automationid="primelxp-lo-count"
//                       style="width:31px;"
//                     >
//                       ${numSubLOs}
//                     </div>
//                   </div>
//                   <div class="primelxp-custom-card-locompleted">${loCompletedStr}</div>
//                 </div>`
//             : ''}
//           ${!enrollment && duration
//             ? html` <div role="separator" class="primelxp-custom-card-separator"></div>
//                 <div class="primelxp-custom-card-metadata">
//                   <div
//                     class="primelxp-custom-card-meta-details-top"
//                     automationid="primelxp-duration"
//                   >
//                     ${duration.duration}
//                   </div>
//                   <div
//                     class="primelxp-custom-card-meta-details-bottom"
//                     automationid="primelxp-duration-format"
//                     style="padding-bottom: 10px;font-size:12px;height:11px;"
//                   >
//                     ${duration.format}
//                   </div>
//                 </div>`
//             : ''}
//         </div>
//         ${this.actionText_lxpv
//           ? html`
//               <button
//                 class="primelxp-custom-card-action"
//                 style="background-color: ${stateColor}; color:${stateTextColor} "
//                 tabindex="0"
//                 automationid="primelxp-action"
//                 @click="${action == 'continue' ? this.continueClicked_lxpv : this.viewClicked_lxpv}"
//               >
//                 ${this.actionText_lxpv}
//               </button>
//             `
//           : ''}
//         ${this.addAssertiveText_lxpv()}
//       </div>
//     `;
//   }

//   private addAssertiveText_lxpv(): TemplateResult {
//     return html`<p
//       id="sr-assertive"
//       automationid="sr-assertive"
//       class="primelxp-sr-only"
//       role="alert"
//       aria-atomic="true"
//     ></p>`;
//   }

//   private getSkillName_lxpv(skills: PrimeLearningObjectSkill[], skillName = '') {
//     try {
//       for (let i = 0; i < skills.length; i++) {
//         const name = skills[i].skillLevel.skill.name;
//         if (name != 'General') {
//           return name;
//         }
//       }
//       return skillName;
//     } catch {
//       return skillName;
//     }
//   }

//   private showLoPrice_lxpv(lo: PrimeLearningObject) {
//     return !lo.enrollment && this.showPriceCheck_lxpv(lo);
//   }

//   private formatPrice_lxpv(price: any) {
//     price = price ? Number(price) : 0;
//     //price 0 is treated as null
//     if (price === 0) {
//       return null;
//     }
//     const fraction = new Intl.NumberFormat(GetUserLocale(), {
//       style: 'currency',
//       currency: 'USD',
//       minimumFractionDigits: 0,
//       maximumFractionDigits: 0,
//     });

//     const formatter = new Intl.NumberFormat(GetUserLocale(), {
//       style: 'currency',
//       currency: 'USD',
//       minimumFractionDigits: 2,
//     });

//     return price % 1 === 0 ? fraction.format(price) : formatter.format(price);
//   }

//   private hideEnrollIcon_lxpv(lo: PrimeLearningObject) {
//     return lo.enrollment || this.isLoPriceEnabled_lxpv(lo) || this.enrollExtension_lxpv;
//   }

//   private renderEnrollIcon_lxpv(learningObject: PrimeLearningObject) {
//     if (this.hideEnrollIcon_lxpv(learningObject)) {
//       return '';
//     }
//     return html`
//       <button
//         id="enroll"
//         automationid="enroll"
//         title="${GetTranslation('locard.enroll', true)}"
//         class="primelxp-enrollIcon"
//         @click="${this.enrollClicked_lxpv}"
//       >
//         ${ADD_BUTTON_SVG()}
//       </button>
//       <div
//         id="loader"
//         automationid="loader"
//         class="primelxp-locard-loader"
//         style="display: none;"
//       ></div>
//       <div
//         id="errorIcon"
//         automationid="errorIcon"
//         class="primelxp-locard-error"
//         title="${this.enrollmentFailedMsg_lxpv}"
//       >
//         ${ERROR_ICON_SVG()}
//       </div>
//     `;
//   }

//   protected renderDefault(): TemplateResult {
//     if (!isPrimeLearningObject(this.learningObject)) {
//       return this.renderEmptyCard_lxpv();
//     } else {
//       const learningObject = this.learningObject;
//       const loName = this.localizedData_lxpv ? this.localizedData_lxpv.name : '';
//       const authorName = learningObject.authorNames ? learningObject.authorNames[0] : null;
//       let skillName = this.externalSkillName; //pick external skill if present
//       if (
//         this.getPrimeStripWidgetType_lxpv() == WidgetType.AOI_RECO &&
//         this.recoSkillName != null
//       ) {
//         skillName = this.recoSkillName;
//       }
//       if (!(skillName && skillName.length > 0) && learningObject.skills) {
//         if (learningObject.skills.length == 1) {
//           skillName = learningObject.skills[0].skillLevel?.skill
//             ? learningObject.skills[0].skillLevel.skill.name
//             : '';
//         } else {
//           skillName = 'General';
//           skillName = this.getSkillName_lxpv(learningObject.skills, skillName);
//           if (learningObject.loType == LEARNING_PROGRAM) {
//             const skills = learningObject.skills.filter(
//               a => a.learningObjectId == learningObject.id
//             );
//             skillName =
//               skills && skills.length > 0 ? this.getSkillName_lxpv(skills, skillName) : skillName;
//           }
//         }
//       }
//       const imageUrl = learningObject.imageUrl ? learningObject.imageUrl : this.tileImage;
//       const headerBackgroundImage = imageUrl ? `background-image: url('${imageUrl}')` : '';
//       const headerSpecificImageClass = learningObject.imageUrl
//         ? 'primelxp-loImg primelxp-expandedImg'
//         : 'primelxp-loImg';
//       const cardSpecificClass =
//         this.getPrimeStripWidgetType_lxpv() == WidgetType.MYLEARNING
//           ? 'primelxp-loCard-mylearning'
//           : 'primelxp-loCard-reco';
//       return html`<div
//         id="loCard"
//         automationid="loCard"
//         role="group"
//         class="primelxp-loCard ${cardSpecificClass}"
//         aria-labelledby="title"
//         @mouseleave="${this.removeFocus_lxpv}"
//       >
//         <button
//           id="loHeader"
//           automationid="loHeader"
//           @click="${this.handleClickOnCard_lxpv}"
//           tabindex="-1"
//           aria-hidden="true"
//           class="primelxp-loHeader ${headerSpecificImageClass}"
//           style="background-color: ${this.tileColor}; ${headerBackgroundImage}; ${this.disableLinks
//             ? 'cursor: default'
//             : 'cursor: pointer'};"
//         >
//           ${this.showLoPrice_lxpv(this.learningObject)
//             ? html`<div class="primelxp-loPrice">
//                 ${this.formatPrice_lxpv(this.learningObject.price)}
//               </div>`
//             : ''}
//         </button>
//         <div class="primelxp-card-container">
//           <div class="primelxp-title-container">
//             <a
//               tabindex="${this.disableLinks ? -1 : 0}"
//               id="title"
//               automationid="title"
//               href="javascript:void(0)"
//               class="primelxp-title"
//               @click="${this.handleClickOnCard_lxpv}"
//               style="${this.disableLinks ? 'cursor: default' : 'cursor: pointer'}"
//             >
//               ${loName}
//             </a>
//             ${this.showLoPrice_lxpv(this.learningObject)
//               ? html`<div class="primelxp-sr-only">
//                   ${this.formatPrice_lxpv(this.learningObject.price)}
//                 </div>`
//               : ''}
//             <div class="primelxp-topRow">
//               <div id="enrolled" automationid="enrolled" class="primelxp-locard-enrolled">
//                 ${ADDED_TICK_SVG()}
//               </div>
//               ${this.renderEnrollIcon_lxpv(learningObject)}
//             </div>
//           </div>
//           ${this.getRatingTemplate_lxpv()}
//           ${this.renderTemplate_lxpv(learningObject, authorName, skillName)}
//         </div>
//         ${this.renderMoreOptions_lxpv()} ${this.renderUndoSaveCard_lxpv()}
//         ${this.renderUndoNotIntrestedCard_lxpv()} ${this.addAssertiveText_lxpv()}
//       </div>`;
//     }
//   }

// }

function ALMLOCard() {
  console.log("ALMLOCard");
  return <>hI from ALM LO CARd</>;
}
export default ALMLOCard;
