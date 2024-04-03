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
import {
    lightTheme,
    Provider,
  } from "@adobe/react-spectrum";
  import { useEffect, useMemo, useRef, useState } from "react";
  import { useIntl } from "react-intl";
  import { ALMErrorBoundary } from "../../Common/ALMErrorBoundary";
  import styles from "./ALMCompliance.module.css";

  import compliance_empty_state from '../../../assets/images/compliance_empty_state.svg';
  import compliance_more_enrollments from '../../../assets/images/compliance_more_enrollments.svg'


  import {GetFixedHeightDimensionRequirements} from '../../../utils/widgets/base/WidgetCEHelperBase';

  import {ALL_DEADLINES, CARD_HEIGHT_UPDATED, CARD_WIDTH_EXCLUDING_PADDING, CARD_WIDTH_UPDATED, ONTRACK, OVERDUE, UPCOMING, Widget, WIDGET_HEIGHT} from '../../../utils/widgets/common';

  import {
    PrimeLearningObjectInstanceEnrollment,
  } from '../../../models/PrimeModels';

  import {
    GetTranslation,
    GetTranslationReplaced,
    GetTranslationsReplaced,
  } from '../../../utils/translationService';
import React from "react";
import { useCompliance } from "../../../hooks/compliance";
import { COMPLIANCE_ONTRACK_ICON, COMPLIANCE_OVERDUE_ICON, COMPLIANCE_UPCOMING_ICON } from "../../../utils/inline_svg";
import { GetFormattedDateForCompliance } from "../../../utils/widgets/utils";
import { GetDefaultTileImageFromString, GetTileColor } from "../../../utils/widgets/themes";
import { getWidgetConfig } from "../../../utils/global";
import { COURSE, LEARNING_PROGRAM } from "../../../utils/constants";
import { GetCertPageLink, GetCourseInstancePreviewPageLink, GetLPPageLink, GetMyLearningPageLink, SendLinkEvent } from "../../../utils/widgets/base/EventHandlingBase";

export const COMPLIANCE_WIDGET_NAME = 'compliance-widget';

// export class ComplianceCEHelper extends WidgetCEHelperBase {
//   public getHTML(widget: Widget) {
//     return <compliance-widget
//       id={widget.layoutAttributes!.id}
//       .widget={widget}
//     ></compliance-widget>;
//   }
//   public maxCards(): number {
//     if (GetPrimeObj().commonConfig.isMobile && IsFlexibleWidth()) return 1;
//     return 2;
//   }
// }


// navya - need to check
// const dimensions = GetFixedHeightDimensionRequirements(
//   CARD_WIDTH_UPDATED,
//   1,
//   false,
//   CARD_HEIGHT_UPDATED,
//   DOUBLE_CARD_WIDTH_UPDATED
// );



// RegisterCustomElement(
//   WIDGET_REF,
//   new ComplianceCEHelper(
//     COMPLIANCE_WIDGET_NAME,
//     WidgetType.COMPLIANCE,
//     dimensions,
//     'text.skipToCompliance'
//   )
// );





const ALMCompliance: React.FC<{
  widget:Widget , doRefresh: boolean
}> = ({  widget, doRefresh  }) => {

  const {
    isEnrollmentsOverLimit_lxpv,
    getDeadlineCategory_lxpv,
    complianceData_lxpv,
    COMPLIANCE_VIEWS,
    COMPLIANCE_COLORS,
    allEnrollmentsData_lxpv,
    isLoading,
    getSelectedCategoryData_lxpv,
    cpCatagorySelected_lxpv,
    noOfCards_lxpv,
    handleScroll,
    } = useCompliance(widget, doRefresh);

  const { locale } = useIntl();  
  const fullDonutSvgPath_lxpv =
    'M 3.7923478833203084 -60.882001425149255A 61 61 0 1 1 -1.1205518212198282e-14 -61M -7.898971854500428e-15 -43A 43 43 0 1 0 2.6732944095536597 -42.91682067674456Z';

  // Number of cards to be displayed
  // compliance widget support 2 views

  const [lastFocusedElement_lxpv,setLastFocusedElement_lxpv]= useState<HTMLElement>();
  const [expandedSlice_lxpv, setExpandedSlice_lxpv] = useState<SVGPathElement | null>(null);

  const isDonutClickEventBound_lxpv = useRef(false);

  const [singleComplianceView_lxpv, setSingleComplianceView_lxpv] = useState(COMPLIANCE_VIEWS.COMPLIANCE);
  const [doubleComplianceView_lxpv, setDoubleComplianceView_lxpv] = useState(COMPLIANCE_VIEWS.COMPLIANCE);

  function isSingleCompliance_lxpv(){
    return noOfCards_lxpv === 1;
  }

  //Compliance detial view template
  const [detailViewTemplate_lxpv,setDetailViewTemplate_lxpv]=useState<JSX.Element[]>([]);
  const DOUBLE_CARD_WIDTH_UPDATED = widget.layoutAttributes?.widthInNumber || CARD_WIDTH_UPDATED;
  const DOUBLE_CARD_WIDTH_UPDATED_EXCLUDING_PADDING = DOUBLE_CARD_WIDTH_UPDATED - 20;


  // private keyDownBind_lxpv = (event: any) => this.keydown_lxpv(event);

  // protected async onResizeInternal(): Promise<void> {
  //   await this.init_lxpv();
  // }

  // public async connectedCallback(): Promise<void> {
  //   super.connectedCallback();
  //   // adding escape key event listener for removing tooltip
  //   document.addEventListener('keydown', this.keyDownBind_lxpv);
  // }

  // public disconnectedCallback(): void {
  //   const scrollContainer = this.querySelector_lxpv('.primelxp_compliance_detail_body');
  //   if (scrollContainer) {
  //     scrollContainer.removeEventListener('scroll', this.handleScroll);
  //   }
  //   document.removeEventListener('keydown', this.keyDownBind_lxpv);
  //   super.disconnectedCallback();
  // }

  useEffect(() => {
    // connected callback
    document.addEventListener('keydown', keydown_lxpv);

    return () => {
      // disconnected callback
      document.removeEventListener('keydown', keydown_lxpv);
    };
  }, []);

  function handleComplianceSliceClick(event: any) {
    const target = event.target;

    // Donut slice expand on click code below - new enhancement

    // if (target.classList.contains('primelxp_compliance-slice')) {
    //   const dataName = target.getAttribute('data-name');
    //   showDetailView_lxpv(event, dataName, true);
    //   let currDataName = '';

    //   //removing transform from current expanded slice
    //   if (expandedSlice_lxpv) {
    //     currDataName = expandedSlice_lxpv.getAttribute('data-name')!;
    //     expandedSlice_lxpv.classList.add('primelxp_smooth-transition');
    //     expandedSlice_lxpv.removeAttribute('transform');
    //     expandedSlice_lxpv.addEventListener('transitionend', () => {
    //       expandedSlice_lxpv?.classList.remove('primelxp_smooth-transition');
    //     });
    //     const element = querySelector_lxpv(`.primelxp_slice-text-${currDataName}`) as HTMLElement;
    //     if (element) {
    //       element.style.display = 'inline';
    //     }
    //     setExpandedSlice_lxpv(null);
    //   }

    //   if (currDataName == dataName) {
    //     return;
    //   }

    //   const sliceTransition =
    //     getSelectedCategoryData_lxpv(dataName).donutStyles.tranformDirection;

    //   //adding smooth transform to new selected slice
    //   target.classList.add('primelxp_smooth-transition');

    //   setTimeout(() => {
    //     const transformValue = `translate(${sliceTransition.x}, ${sliceTransition.y}) scale(1.1)`;
    //     target.setAttribute('transform', transformValue);
    //   }, 0); // Use a small delay to ensure the class is applied before the transform
    //   target.addEventListener('transitionend', () => {
    //     target.classList.remove('primelxp_smooth-transition');
    //   });

    //   setExpandedSlice_lxpv(target);

    //   const element = querySelector_lxpv(`.primelxp_slice-text-${dataName}`) as HTMLElement;
    //   if (element) {
    //     element.style.display = 'none';
    //   }
    // }
  }


  function removeSelectedClass_lxpv() {
    const element = querySelector_lxpv(
      `.primelxp_compliance_select_${cpCatagorySelected_lxpv.current}`
    );
    if (element) {
      element.classList.remove('primelxp_selected');
    }
  }

  function makeDetailViewTabable_lxpv() {
    querySelectorAll_lxpv('.primelxp_lo_link').forEach((button: Element) => {
      button.setAttribute('tabIndex', '0');
    });
  }

  function makeDetailViewNonTabable_lxpv() {
    querySelectorAll_lxpv('.primelxp_lo_link').forEach((button: Element) => {
      button.setAttribute('tabIndex', '-1');
    });
  }

  async function moveFocusToDetailViewFirstItem_lxpv() {
    const firstGoToElement: any = querySelectorAll_lxpv(
      '.primelxp_compliance_detail_container .primelxp_lo_link'
    )?.[0];
    if (firstGoToElement) {
      firstGoToElement.focus();
    }
  }

  async function moveFocusToDetailViewLastItem_lxpv() {
    const allLinks = querySelectorAll_lxpv(
      '.primelxp_compliance_detail_container .primelxp_lo_link'
    );
    const lastGoToElement: any = allLinks?.[allLinks?.length - 1];

    if (lastGoToElement) {
      lastGoToElement.focus();
    }
  }

  function querySelectorAll_lxpv(query: string) {
    return document.querySelectorAll(query);
  }

  function querySelector_lxpv(query: string) {
    return document.querySelector(query);
    
  }

  function getActiveElement() {
    return document.activeElement;
  }

  async function keydown_lxpv(event: any) {
    const allCourseLinks = querySelectorAll_lxpv(
      '.primelxp_compliance_detail_container .primelxp_lo_link'
    );

    // When pressed back button in concise view
    if (event.key === 'Enter' && getActiveElement()?.classList[0] === 'primelxp_cpw_lo_link') {
      const interval = setInterval(() => {
        if (lastFocusedElement_lxpv) {
          const lastFocusedDiv = querySelector_lxpv(
            `.${(lastFocusedElement_lxpv).classList[0]}`
          ) as HTMLElement;
          if (lastFocusedDiv) {
            lastFocusedDiv.focus();
            clearInterval(interval);
          }
        }
      }, 200);
    } else if (event.key === 'Escape') {
      if (lastFocusedElement_lxpv) {
        lastFocusedElement_lxpv.focus();
        const element = lastFocusedElement_lxpv;
        element.setAttribute('aria-pressed', 'false');
      }
      if (noOfCards_lxpv === 1) {
        handleSessionsListBack_lxpv();
      }
      if (noOfCards_lxpv === 2) {
        makeDetailViewNonTabable_lxpv();
      }
    } else if (
      event.shiftKey &&
      event.key === 'Tab' &&
      getActiveElement() &&
      getActiveElement() === allCourseLinks?.[0]
    ) {
      event.preventDefault();
      event.stopPropagation();
      moveFocusToDetailViewLastItem_lxpv();
    } else if (
      !event.shiftKey &&
      event.key === 'Tab' &&
      getActiveElement() &&
      getActiveElement() === allCourseLinks?.[allCourseLinks.length - 1]
    ) {
      event.preventDefault();
      event.stopPropagation();
      moveFocusToDetailViewFirstItem_lxpv();
    }
  }

  function scrollToTopOfDetailView_lxpv(selector: string) {

    const element = querySelector_lxpv(selector);

    if(element && element.scrollTop){
      element.scrollTop=0;
    }
  }

  

  const emptyCompliance = (emptyMessage: string) => {
    return (
      <div className="primelxp_compliance_empty_body">
        <div className="primelxp_compliance_empty_body_icon">
          <img
            className="primelxp_compliance_empty_img"
            data-automationid="primelxp_compliance_empty_img"
            src={compliance_empty_state}
            aria-hidden="true"
          ></img>
        </div>
        <div className="primelxp_compliance_empty_body_string">{emptyMessage}</div>
      </div>
    );
  };

  function sortOverdueList_lxpv(enrollmentList: PrimeLearningObjectInstanceEnrollment[]) {
    const currentDate = new Date();
    const pastDates = enrollmentList.filter((enrollment: PrimeLearningObjectInstanceEnrollment) => {
      const completionDeadline = new Date(enrollment.completionDeadline);
      return completionDeadline < currentDate;
    });
    const sortedPastDates = pastDates.sort(
      (a: PrimeLearningObjectInstanceEnrollment, b: PrimeLearningObjectInstanceEnrollment) => {
        const dateA = new Date(a.completionDeadline);
        const dateB = new Date(b.completionDeadline);
        return dateB.getTime() - dateA.getTime();
      }
    );
    const futureDates = enrollmentList.filter(
      (enrollment: PrimeLearningObjectInstanceEnrollment) => {
        const completionDeadline = new Date(enrollment.completionDeadline);
        return completionDeadline >= currentDate;
      }
    );

    return [...sortedPastDates, ...futureDates];
  }

  function handleClickOnSessions_lxpv(enrollment: PrimeLearningObjectInstanceEnrollment) {
    if (!widget?.attributes!.disableLinks) {
      SendLinkEvent(getLoViewRefLink_lxpv(enrollment));
    }
  }

  useEffect(()=>{
    generateDetailView_lxpv();
  },[allEnrollmentsData_lxpv.enrollmentList, complianceData_lxpv]);


 function generateDetailView_lxpv() {
    const detailViewTemplate=[];

    let enrollemntsList: PrimeLearningObjectInstanceEnrollment[];

    if (cpCatagorySelected_lxpv.current == ALL_DEADLINES) {
      enrollemntsList =
        allEnrollmentsData_lxpv.enrollmentList.learningObjectInstanceEnrollmentList;
    } else {
      const category = getSelectedCategoryData_lxpv(cpCatagorySelected_lxpv.current);
      enrollemntsList = category.enrollmentList.learningObjectInstanceEnrollmentList;
    }

    if (!enrollemntsList || enrollemntsList.length == 0) {
      detailViewTemplate.push(emptyCompliance(GetTranslation('cpw.empty.detail.message')));
    }

    if (cpCatagorySelected_lxpv.current == ALL_DEADLINES || cpCatagorySelected_lxpv.current == OVERDUE) {
      enrollemntsList = sortOverdueList_lxpv(enrollemntsList);
    }

    enrollemntsList?.forEach((enrollment: PrimeLearningObjectInstanceEnrollment) => {
      let imageUrl = enrollment.learningObject.imageUrl;
      let previewImageClass = styles.primelxp_cpw_lo_image_img;
      let previewImageContainerClass = '';
      const enrollmentSourceString = `${GetTranslation(
        `cpw.loType.${enrollment.learningObject.loType}`,
        true
      )} : ${GetTranslation(`cpw.training.${enrollment.enrollmentSource}`, true)}`;

      const deadlineCategory = getDeadlineCategory_lxpv(enrollment.completionDeadline);
      const iconSvg =
        deadlineCategory == OVERDUE
          ? COMPLIANCE_OVERDUE_ICON()
          : deadlineCategory == UPCOMING
          ? COMPLIANCE_UPCOMING_ICON()
          : COMPLIANCE_ONTRACK_ICON();

      if (!imageUrl) {
        // navya - need to check
        imageUrl = GetDefaultTileImageFromString(enrollment.learningObject.id);
        previewImageClass = styles.primelxp_cpw_lo_defaultImg;
        previewImageContainerClass = 'primelxp_cpw_lo_defaultImg_container';
      }
      detailViewTemplate.push(<div className="primelxp_cpw_lo_detail" role="listitem" key={enrollment.id}>
        <div
          className= {`primelxp_cpw_lo_image_container ${previewImageContainerClass}`}
          style={{backgroundColor: GetTileColor(enrollment.learningObject.id)}}
        >
          {imageUrl
            ? <img
                className={previewImageClass}
                src={imageUrl}
                alt={GetTranslationReplaced(
                  'cw.aria.label.image.of.course',
                  enrollment.learningObject.localizedMetadata[0].name
                )}
              />
            : ''}
        </div>
        <div className="primelxp_cpw_lo_description_container">
          <div className="primelxp_course_details">
            <h3
              className="primelxp_loName primelxp_lo_link primelxp_cpw_overflow_ellipsis"
              data-automationid="primelxp_loName"
              onClick={() => handleClickOnSessions_lxpv(enrollment)}
              onKeyDown={(event: any) => {
                if (event.key === 'Enter') {
                  handleClickOnSessions_lxpv(enrollment);
                }
              }}
              title={enrollment.learningObject.localizedMetadata[0].name}
              tabIndex={0}
              role="button"
            >
              {enrollment.learningObject.localizedMetadata[0].name}
            </h3>
          </div>

          <div
            className="primelxp_cpw_overflow_ellipsis primelxp_course_details"
            data-automationid="primelxp_enrollmentSource"
          >
            <span className="primelxp_enrollmentSource" title={enrollmentSourceString}
              >{GetTranslation(`cpw.loType.${enrollment.learningObject.loType}`, true)} &middot; {GetTranslation(`cpw.training.${enrollment.enrollmentSource}`, true)}</span>
          </div>

          <div
            className="primelxp_course_details primelxp_dueDate_container"
            data-automationid="primelxp_dueDate_container"
          >
            <span className="primelxp_enrollment_dueDate"
              >
                {GetTranslationsReplaced('cpw.due.text', {
                      date: GetFormattedDateForCompliance(enrollment.completionDeadline, 
                        // navya - GetUserLocale()
                        locale
                        ),
                    },false)}
                </span>
            <span className="primelxp_compliance_deadline_icon">{iconSvg}</span>
          </div>

          <div className="primelxp_course_details primelxp_cpw_progressBar_container">{renderProgressBar_lxpv(enrollment)}</div>
        </div>
      </div>);
    });



    setDetailViewTemplate_lxpv(detailViewTemplate);
  }

  const renderProgressBar_lxpv=(enrollment: PrimeLearningObjectInstanceEnrollment)=> {
    return (
      <div
        className="primelxp_cpw_progressBar"
        data-automationid="primelxp_cpw_progressBar"
        aria-label={GetTranslationReplaced(
          'progessPercent',
          enrollment.progressPercent ? enrollment.progressPercent.toString() : '0'
        )}
        title={GetTranslationReplaced(
          'progessPercent',
          enrollment.progressPercent ? enrollment.progressPercent.toString() : '0'
        )}
      >
        <div
          className="primelxp_progressPercent"
          style={{ width: `${enrollment.progressPercent || 0}%` }}
        ></div>
      </div>)
    ;
  }


   function showDetailView_lxpv(event: any, filter: string, donutClicked: boolean) {

    // for scroll handling call
    isLoading.current = false;

    if (filter != cpCatagorySelected_lxpv.current) {
      removeSelectedClass_lxpv();
    }
    
    setSingleComplianceView_lxpv(noOfCards_lxpv === 2 ? COMPLIANCE_VIEWS.COMPLIANCE : COMPLIANCE_VIEWS.SESSIONS);
    cpCatagorySelected_lxpv.current = filter;

    const currentTarget = event.currentTarget;

    setLastFocusedElement_lxpv(currentTarget);

    currentTarget.setAttribute('tabIndex', '0');
    currentTarget.setAttribute('aria-pressed', 'true');

    if (!donutClicked) {
      // For session view opened through buttons click
      // removing transform from current expanded slice
      if (expandedSlice_lxpv) {
        expandedSlice_lxpv.classList.add('primelxp_smooth-transition');
        expandedSlice_lxpv.removeAttribute('transform');
        expandedSlice_lxpv.addEventListener('transitionend', () => {
          expandedSlice_lxpv?.classList.remove('primelxp_smooth-transition');
        });
        const element = querySelector_lxpv(
          `.primelxp_slice-text-${expandedSlice_lxpv.getAttribute('data-name')}`
        ) as HTMLElement;
        if (element) {
          element.style.display = 'inline';
        }
        setExpandedSlice_lxpv(null);
      }
    }

    scrollToTopOfDetailView_lxpv('.primelxp_compliance_detail_body');

    generateDetailView_lxpv();

    moveFocusToDetailViewFirstItem_lxpv();
    makeDetailViewTabable_lxpv();
  }

  function getLoViewRefLink_lxpv(enrollment: PrimeLearningObjectInstanceEnrollment) {
    const learningObject = enrollment.learningObject;
    const loType = learningObject.loType;
    const loId = learningObject.id;
    switch (loType) {
      case COURSE:
        const instanceIdClicked = enrollment.loInstance.id.split('_')[1];
        return `${GetCourseInstancePreviewPageLink()}?courseId=${loId}&instanceId=${instanceIdClicked}`;
        break;
      case LEARNING_PROGRAM:
        return `${GetLPPageLink()}?lpId=${loId}`;
        break;
      case 'certification':
        return `${GetCertPageLink()}?certId=${loId}`;
        break;
      case 'jobAid':
        return null;
      default:
        return null;
    }
  }

  function loadMyLearningPage_lxpv() {
    if (!widget?.attributes!.disableLinks) {
      SendLinkEvent(GetMyLearningPageLink());
    }
  }

  function handleSessionsListBack_lxpv() {
    setSingleComplianceView_lxpv(COMPLIANCE_VIEWS.COMPLIANCE);
  }
  
  // navya - need to check
  function getCEClass(): string {
    return 'primelxp_compliance_ce';
  }


  function renderMoreEnrollmentsState_lxpv() {
    const showSessionListArrow = isSingleCompliance_lxpv()
      ? <button
          onClick={(e: any) => showDetailView_lxpv(e, ALL_DEADLINES, false)}
          tabIndex={0}
          className="primelxp_compliance-sessionListView-button primelxp_lo_link"
        >
          <div className="primelxp_compliance-arrow"></div>
        </button>
      : ``;

    return(
    <div className="primelxp_compliance_more_enrollments">
      <div className="primelxp_compliance-more-enrollments-icon">
      <img className="primelxp_compliance_more_enrollments_img" data-automationid="primelxp_compliance_more_enrollments_img" src={compliance_more_enrollments}
       aria-hidden="true"></img></div>
      <div className="primelxp_compliance-more-enrollments-string"><p className="primelxp_cpw_overflow_ellipsis">{GetTranslationsReplaced(
        'cpw.more.enrollments.message',
        {
          count: allEnrollmentsData_lxpv.count,
        }
      )}</p>{showSessionListArrow}</div>
      <button className="primelxp_my-learning primelxp_lo_link" onClick={
        loadMyLearningPage_lxpv
      } tabIndex={0}>{GetTranslation('cpw.view.all.enrollments', true)}</button>
    </div>
    );
  }

  function polarToCartesian_lxpv(radius: number, angle: number) {
    const radians = (angle - 90) * (Math.PI / 180);
    const x = Math.cos(radians) * radius;
    const y = Math.sin(radians) * radius;
    return {x, y};
  }

  function addDonutSvgPath_lxpv() {
    // Donut chart is following OVERDUE -> UPCOMING -> ONTRACK ordering
    // Below calculation is only for above 3 mentioned categories

    const data = Object.values(complianceData_lxpv);
    const total = data.reduce((sum, slice) => sum + slice.count, 0);
    let startAngle = 0;
    let endAngle = 0;
    let previousTextY: number | null = null;
    const MAX_TEXT_SPACING = 30;
    const SLANTING_LINE_LENGTH = 8;
    const TEXT_Y_OFFSET = 3.5;
    const TEXT_X_OFFSET = 6;
    const OUTER_RADIUS = 60; // Outer radius for the slice
    const INNER_RADIUS = 42; // Inner radius for the slice

    data.forEach(slice => {
      if (slice.count === 0) {
        slice.donutStyles.pathData = '';
        return;
      }

      // Slice PATH Calculations
      let pathData = '';
      endAngle = startAngle + (slice.count / total) * 360;

      const startOuter = polarToCartesian_lxpv(OUTER_RADIUS, startAngle);
      const endOuter = polarToCartesian_lxpv(OUTER_RADIUS, endAngle);
      const startInner = polarToCartesian_lxpv(INNER_RADIUS, startAngle);
      const endInner = polarToCartesian_lxpv(INNER_RADIUS, endAngle);
      const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
      let midAngle;

      // Slice Drawing
      if (slice.count === total) {
        pathData = fullDonutSvgPath_lxpv;
        midAngle = 90;
      } else {
        pathData += `M ${startOuter.x} ${startOuter.y}`;
        pathData += `A ${OUTER_RADIUS} ${OUTER_RADIUS} 0 ${largeArcFlag} 1 ${endOuter.x} ${endOuter.y}`;
        pathData += `L ${endInner.x} ${endInner.y}`;
        pathData += `A ${INNER_RADIUS} ${INNER_RADIUS} 0 ${largeArcFlag} 0 ${startInner.x} ${startInner.y}`;
        pathData += 'Z';
        midAngle = (startAngle + endAngle) / 2;
      }

      let isLeftSlice = midAngle > 180 && midAngle <= 360;
      let lineStart, lineEnd, slantingLineStart, slantingLineEnd, textX;

      const annotationText = new String(
        GetTranslation(`cpw.donut.${slice.name.toLowerCase()}`, true)
      );
      const annotationLength = annotationText.length;
      const lineLength =
        midAngle < 30 || midAngle > 330 || (midAngle < 210 && midAngle > 150)
          ? 40
          : annotationLength > 8
          ? 18 - annotationLength
          : 20;

      const isOverlapping = previousTextY && Math.abs(midAngle - previousTextY) <= MAX_TEXT_SPACING;

      // Annotation Positions
      if (isOverlapping) {
        // for overlapping annotations, if ordering is OVERDUE -> UPCOMING -> ONTRACK
        const increasedLength = 50;
        if (slice.name == ONTRACK) {
          // Case-1: Overdue overlapping with Ontrack => adjusting Ontrack position

          slantingLineStart = polarToCartesian_lxpv(OUTER_RADIUS, midAngle);
          slantingLineEnd = {
            x: slantingLineStart.x,
            y: slantingLineStart.y - SLANTING_LINE_LENGTH,
          };
          lineStart = slantingLineEnd;

          slice.donutStyles.slantingLineStart = slantingLineStart;
          slice.donutStyles.slantingLineEnd = slantingLineEnd;
          isLeftSlice = false;
        } else {
          // Case-2: Upcoming overlapping with Overdue => adjusting previously calculated Overdue position

          // for overdue slice
          const overdueSlice = complianceData_lxpv.OVERDUE;
          slantingLineStart = overdueSlice.donutStyles.lineStart;
          slantingLineEnd = {
            x: slantingLineStart.x,
            y: slantingLineStart.y - SLANTING_LINE_LENGTH,
          };

          overdueSlice.donutStyles.lineStart = slantingLineEnd;
          overdueSlice.donutStyles.lineEnd = {
            x: overdueSlice.donutStyles.lineStart.x - increasedLength,
            y: overdueSlice.donutStyles.lineStart.y,
          };

          overdueSlice.donutStyles.slantingLineStart = slantingLineStart;
          overdueSlice.donutStyles.slantingLineEnd = slantingLineEnd;
          overdueSlice.donutStyles.annotationPosition = {
            x: overdueSlice.donutStyles.slantingLineEnd.x - increasedLength - TEXT_X_OFFSET,
            y: overdueSlice.donutStyles.slantingLineEnd.y + TEXT_Y_OFFSET,
          };

          overdueSlice.donutStyles.isLeftSlice = true;

          //for upcoming slice
          lineStart = polarToCartesian_lxpv(OUTER_RADIUS, midAngle);
        }

        lineEnd = {
          x: lineStart.x + lineLength,
          y: lineStart.y,
        };
        textX = lineEnd.x + TEXT_X_OFFSET;
      } else {
        lineStart = polarToCartesian_lxpv(OUTER_RADIUS, midAngle);
        lineEnd = {
          x: isLeftSlice ? lineStart.x - lineLength : lineStart.x + lineLength,
          y: lineStart.y,
        };
        textX = isLeftSlice ? lineEnd.x - TEXT_X_OFFSET : lineEnd.x + TEXT_X_OFFSET;
      }

      const textY = lineEnd.y + TEXT_Y_OFFSET;

      slice.donutStyles.lineStart = lineStart;
      slice.donutStyles.lineEnd = lineEnd;
      slice.donutStyles.annotationPosition = {
        x: textX,
        y: textY,
      };
      slice.donutStyles.isLeftSlice = isLeftSlice;
      slice.donutStyles.pathData = pathData;
      slice.donutStyles.tranformDirection = polarToCartesian_lxpv(5, midAngle);

      startAngle = endAngle;
      previousTextY = midAngle;
    });
  }
  
  
  const renderedSVG_lxpv = useMemo(() => {
    const hasEmptyEnrollmentList = Object.values(complianceData_lxpv).some(data => data.enrollmentList.learningObjectInstanceEnrollmentList.length === 0 && data.count > 0);
    if (!hasEmptyEnrollmentList) {
      // navya - need to check -> this is being called for every enrollment id being added to any of three categories
      return renderComplianceDonut_lxpv(); 
    }
  },[complianceData_lxpv, allEnrollmentsData_lxpv]);


  function renderComplianceDonut_lxpv() {
    const complianceData = Object.values(complianceData_lxpv);

    const emptyComplianceState = complianceData.every(data => data.count == 0);

    return( 
    <svg
    focusable="false"
    id="by-due"
    width="280"
    height="225"
    aria-label="Donut chart indicating enrollments with deadline"
  >
    <g transform="translate(145,112.5)">{
    emptyComplianceState
    // navya - need to check - update below color
        ? <path fill="#D9D9D9" d={fullDonutSvgPath_lxpv}></path>
        : complianceData.map(data => {
            return data.count > 0
              ? 
          <g
            key={data.name}
            data-automationid={`prime-compliance-${data.name}`}
            onClick={(e: any) => showDetailView_lxpv(e, data.name, true)}
          >
            <path className="primelxp_compliance-slice" data-name={data.name} fill={
                  data.donutStyles.color
                } d={data.donutStyles.pathData}
                // navya - need to check - update below color
                stroke="#6D6D6D"
                strokeWidth="0.6"></path>
                <g className={`primelxp_slice-text-${data.name}`}>
                  <line
                  x1={data.donutStyles.slantingLineStart.x}
                  y1={data.donutStyles.slantingLineStart.y}
                  x2={data.donutStyles.slantingLineEnd.x}
                  y2={data.donutStyles.slantingLineEnd.y}
                  style={{stroke:"black", strokeWidth: 0.6}}
                />
            <line
              x1={data.donutStyles.lineStart.x}
              y1={data.donutStyles.lineStart.y}
              x2={data.donutStyles.lineEnd.x}
              y2={data.donutStyles.lineEnd.y}
              style={{stroke:"black", strokeWidth: 0.6}}
            />
            <circle cx={data.donutStyles.lineEnd.x} cy={
                  data.donutStyles.lineEnd.y
                } r="3.5" fill={data.donutStyles.color} />
            <text fontSize="10" textAnchor={data.donutStyles.isLeftSlice ? 'end' : 'start'}>
            <tspan x={data.donutStyles.annotationPosition.x} y={
                  data.donutStyles.annotationPosition.y
                } dy="0" fontWeight="bold">{data.count}</tspan>
            <tspan x={data.donutStyles.annotationPosition.x} y={
                  data.donutStyles.annotationPosition.y
                } dy="1em" >{GetTranslation(
                  `cpw.donut.${data.name.toLowerCase()}`,
                  true
                )}</tspan>
        </text>
        </g>
          </g> 
        
              : "";
          })}
    
      <text textAnchor="middle" fill="var(--lxp-nc0)" className="primelxp_compliance_donut_text">
        <tspan x="0" dy="0">{GetTranslation('cpw.donut.total', true)}</tspan>
        <tspan x="0" dy="1.2em">{allEnrollmentsData_lxpv.count}</tspan>
      </text>
    </g>
  </svg>
    )
  
  }


  function renderComplianceView_lxpv(containerWidth: string) {
    const complianceDataArray = Object.values(complianceData_lxpv);
    const hasPathData =
      complianceDataArray.filter(slice => slice.donutStyles.pathData === '').length === 0;

    if (!hasPathData) {
      addDonutSvgPath_lxpv();
    }

    // Adding donut slice click event only if it hasn't been bound yet
    const interval = setInterval(() => {
      const complianceDonutDiv = querySelector_lxpv(`.primelxp_compliance_donut`);
      if (complianceDonutDiv && !isDonutClickEventBound_lxpv.current) {
        complianceDonutDiv.addEventListener('click', handleComplianceSliceClick);
        clearInterval(interval);
        if (!isSingleCompliance_lxpv()) {
          //not applicable for single card view
          isDonutClickEventBound_lxpv.current = true;
        }
      }
    }, 200);

    const addClass = setInterval(() => {
      const config = getWidgetConfig();
      if (config && !config.isMobile) {
        const element = querySelector_lxpv(
          `.primelxp_compliance_select_${cpCatagorySelected_lxpv.current}`
        );
        if (element) {
          element.classList.add('primelxp_selected');
        }
        clearInterval(addClass);
      }
    }, 200);

    return (
      <div className="primelxp_compliance_container" style={{width: containerWidth, height: `${CARD_HEIGHT_UPDATED}px`}}>
        {isEnrollmentsOverLimit_lxpv == ''
          ? ''
          : isEnrollmentsOverLimit_lxpv == 'true'
          ? renderMoreEnrollmentsState_lxpv()
          : (<><div className="primelxp_compliance_donut">
              {renderedSVG_lxpv}</div>

              <div className="primelxp_compliance_buttons">
                <button
                  className={`primelxp_compliance_select_${ALL_DEADLINES}`}
                  onClick={(e: any) => showDetailView_lxpv(e, ALL_DEADLINES, false)}
                >
                  <span className="primelxp_compliance_button_text">
                    {GetTranslationsReplaced('cpw.all.message', {
                      count: allEnrollmentsData_lxpv.count,
                    },false)}
                  </span>
                  <span className={styles.primelxp_compliance_right_arrow}></span>
                </button>

                {/* <line className="primelxp_compliance_divider"></line> */}

                <button
                  className={`primelxp_compliance_select_${OVERDUE}`}
                  onClick={(e: any) => showDetailView_lxpv(e, OVERDUE, false)}
                  title={GetTranslation('cpw.overdue.legend.tooltip', true)}
                >
                  <span
                    className="primelxp_compliance_option_icon"
                    style={{background:COMPLIANCE_COLORS.OVERDUE}}
                  ></span>

                  <span className="primelxp_compliance_button_text">
                    {GetTranslationsReplaced('cpw.overdue.message', {
                      count: complianceData_lxpv.OVERDUE.count,
                    })}
                  </span>
                  <span className={styles.primelxp_compliance_right_arrow}></span>
                </button>

                <button
                  className={`primelxp_compliance_select_${UPCOMING}`}
                  onClick={(e: any) => showDetailView_lxpv(e, UPCOMING, false)}
                  title={GetTranslation('cpw.upcoming.legend.tooltip', true)}
                >
                  <span
                    className="primelxp_compliance_option_icon"
                    style={{background:COMPLIANCE_COLORS.UPCOMING}}
                  ></span>

                  <span className="primelxp_compliance_button_text">
                    {GetTranslationsReplaced('cpw.upcomingDeadline.message', {
                      count: complianceData_lxpv.UPCOMING.count,
                    },false)}
                  </span>
                  <span className={styles.primelxp_compliance_right_arrow}></span>
                </button>

                <button
                  className={`primelxp_compliance_select_${ONTRACK}`}
                  onClick={(e: any) => showDetailView_lxpv(e, ONTRACK, false)}
                  title={GetTranslation('cpw.ontrack.legend.tooltip', true)}
                >
                  <span
                    className="primelxp_compliance_option_icon"
                    style={{background:COMPLIANCE_COLORS.ONTRACK}}
                  ></span>

                  <span className="primelxp_compliance_button_text">
                    {GetTranslationsReplaced('cpw.ontrack.message', {
                      count: complianceData_lxpv.ONTRACK.count,
                    },false)}
                  </span>
                  <span className={styles.primelxp_compliance_right_arrow}></span>
                </button>
              </div></>)}
      </div>
    );
  }



  function renderSessionsListView_lxpv(containerWidth: '100%' | '50%') {
    const enrollmentCount =
      cpCatagorySelected_lxpv.current == ALL_DEADLINES
        ? allEnrollmentsData_lxpv.count
        : getSelectedCategoryData_lxpv(cpCatagorySelected_lxpv.current).count;

    const enrollmentMessage =
      isEnrollmentsOverLimit_lxpv == 'true'
        ? GetTranslationsReplaced(`cpw.more.enrollments.count.message`, {
            count: enrollmentCount,
          })
        : GetTranslationsReplaced(`cpw.${cpCatagorySelected_lxpv.current.toLowerCase()}.message`, {
            count: enrollmentCount,
          });

    return (
      <div
        className="primelxp_compliance_detail_container"
        style={{width: containerWidth}}
      >
        <div className="primelxp_compliance_detail_header">
          {isSingleCompliance_lxpv()
            ? (<button
                tabIndex={0}
                className={`${styles.primelxp_cpw_lo_link} primelxp_lo_link`}
                onClick={handleSessionsListBack_lxpv}
                aria-label="Back button"
              >
                <div className={styles.primelxp_compliance_left_arrow}></div>
              </button>)
            : ''}
          <div className={`${styles.primelxp_compliance_detail_header_title} primelxp_lo_link`}>
            {enrollmentMessage}
          </div>
        </div>
        <div className="primelxp_compliance_detail_body" role="list" onScroll={handleScroll}>
          {detailViewTemplate_lxpv}
        </div>
        {/* To do in later cycles */}
        {/* <div className="primelxp_compliance_detail_body_gradient"></div> */}
      </div>
    );
  }

  function renderSingleViewCompliance_lxpv() {
    let viewToRender;

    switch (singleComplianceView_lxpv) {
      case COMPLIANCE_VIEWS.COMPLIANCE:
        viewToRender = renderComplianceView_lxpv(`100%`);
        break;
      case COMPLIANCE_VIEWS.SESSIONS:
        viewToRender = renderSessionsListView_lxpv(`100%`);
        break;
    }
    return (
      <section
        className="primelxp_compliance_widget"
        role="application"
        aria-labelledby="id-compliance-header-title"
        style={{height: `${CARD_HEIGHT_UPDATED}px`}}
      >
        {viewToRender}
      </section>
    );
  }

  function renderDoubleViewCompliance_lxpv() {
    let viewToRender;

    switch (doubleComplianceView_lxpv) {
      case COMPLIANCE_VIEWS.COMPLIANCE:
        viewToRender = (<>
          {renderComplianceView_lxpv(`50%`)}
          <div role="separator" className="primelxp_cpw_separator"></div>
          {renderSessionsListView_lxpv(`50%`)}
        </>);
        break;
    }
    return (
      <section
        className="primelxp_compliance_widget"
        role="complementary"
        aria-labelledby="id-compliance-header-title"
        style={{width: `${DOUBLE_CARD_WIDTH_UPDATED_EXCLUDING_PADDING}px`, height: `${CARD_HEIGHT_UPDATED}px`}}
      >
        {viewToRender}
      </section>
    );
  }

  
    return (
      <ALMErrorBoundary>
        <Provider theme={lightTheme} colorScheme={"light"}>
        <div style={{width:`${CARD_WIDTH_EXCLUDING_PADDING}px`, height:`${WIDGET_HEIGHT}px`}}
            data-automationid="complianceWidgetContainer">
        <h2
          className="primelxp_compliance_container_header"
          data-automationid="primelxp-complianceHeader"
          aria-labelledby={GetTranslation('cpw.detail.header', true)}
          role="heading"
        >
          {GetTranslation('cpw.detail.header', true)}
        </h2>
        {isSingleCompliance_lxpv()
        ? renderSingleViewCompliance_lxpv()
        : renderDoubleViewCompliance_lxpv()}
        </div>
        </Provider>
      </ALMErrorBoundary>
    );
  };
  
  export default ALMCompliance;


// =============== Things Pending ========================

// GetUserLocale
// underline below ALL, selected button background change
// scroll new css
// font family check
// accessibility navigations not working, check all flow
// hardcoded colors
// add automation ids
// getTranslatedSkipLinkMsg, skip links
// all accessibility things - images included
// widget bg color - what if dark theme is enabled
