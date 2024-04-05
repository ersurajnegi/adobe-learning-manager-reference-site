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

import {GetFixedHeightDimensionRequirements} from '../../../utils/widgets/base/WidgetCEHelperBase';

import {ALL_DEADLINES, CARD_HEIGHT_UPDATED, CARD_WIDTH_EXCLUDING_PADDING, DOUBLE_CARD_WIDTH_EXCLUDING_PADDING, ONTRACK, OVERDUE, UPCOMING, Widget, WIDGET_HEIGHT} from '../../../utils/widgets/common';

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
import { COMPLIANCE_EMPTY_STATE, COMPLIANCE_MORE_ENROLLMENTS, COMPLIANCE_ONTRACK_ICON, COMPLIANCE_OVERDUE_ICON, COMPLIANCE_UPCOMING_ICON } from "../../../utils/inline_svg";
import { GetFormattedDateForCompliance } from "../../../utils/widgets/utils";
import { GetDefaultTileImageFromString, GetTileColor } from "../../../utils/widgets/themes";
import { getWidgetConfig } from "../../../utils/global";
import { CERTIFICATION, COURSE, JOBAID, LEARNING_PROGRAM } from "../../../utils/constants";
import { GetCertPageLink, GetCourseInstancePreviewPageLink, GetLPPageLink, GetMyLearningPageLink, SendLinkEvent } from "../../../utils/widgets/base/EventHandlingBase";

export const COMPLIANCE_WIDGET_NAME = 'compliance-widget';
const donutCardWidthInDoubleView = "274px";
const detailCardWidthInDoubleView = "301px";

const ALMCompliance: React.FC<{
widget:Widget, 
doRefresh: boolean
}> = ({  widget, doRefresh  }) => {

const {
  isEnrollmentsOverLimit,
  getDeadlineCategory,
  complianceData,
  COMPLIANCE_VIEWS,
  COMPLIANCE_COLORS,
  allEnrollmentsData,
  isLoading,
  getSelectedCategoryData,
  cpCatagorySelected,
  noOfCards,
  handleScroll,
  } = useCompliance(widget, doRefresh);

const { locale } = useIntl();  
const fullDonutSvgPath =
  'M 3.7923478833203084 -60.882001425149255A 61 61 0 1 1 -1.1205518212198282e-14 -61M -7.898971854500428e-15 -43A 43 43 0 1 0 2.6732944095536597 -42.91682067674456Z';

// Number of cards to be displayed
// compliance widget support 2 views

const [lastFocusedElement,setLastFocusedElement]= useState<HTMLElement>();
const [expandedSlice, setExpandedSlice] = useState<SVGPathElement | null>(null);

const isDonutClickEventBound = useRef(false);

const [singleComplianceView, setSingleComplianceView] = useState(COMPLIANCE_VIEWS.COMPLIANCE);
const [doubleComplianceView, setDoubleComplianceView] = useState(COMPLIANCE_VIEWS.COMPLIANCE);

function isSingleCompliance(){
  return noOfCards === 1;
}

//Compliance detial view template
const [detailViewTemplate,setDetailViewTemplate]=useState<JSX.Element[]>([]);
const totalWidgetWidth = isSingleCompliance() ? CARD_WIDTH_EXCLUDING_PADDING:DOUBLE_CARD_WIDTH_EXCLUDING_PADDING;
const cardHeight = CARD_HEIGHT_UPDATED;



// private keyDownBind = (event: any) => this.keydown(event);

// protected async onResizeInternal(): Promise<void> {
//   await this.init();
// }

// public async connectedCallback(): Promise<void> {
//   super.connectedCallback();
//   // adding escape key event listener for removing tooltip
//   document.addEventListener('keydown', this.keyDownBind);
// }

// public disconnectedCallback(): void {
//   const scrollContainer = this.querySelector('.compliance_detail_body');
//   if (scrollContainer) {
//     scrollContainer.removeEventListener('scroll', this.handleScroll);
//   }
//   document.removeEventListener('keydown', this.keyDownBind);
//   super.disconnectedCallback();
// }

useEffect(() => {
  // connected callback
  document.addEventListener('keydown', keydown);

  return () => {
    // disconnected callback
    document.removeEventListener('keydown', keydown);
  };
}, []);

function handleComplianceSliceClick(event: any) {
  const target = event.target;

  // Donut slice expand on click code below - new enhancement

  // if (target.classList.contains('compliance-slice')) {
  //   const dataName = target.getAttribute('data-name');
  //   showDetailView(event, dataName, true);
  //   let currDataName = '';

  //   //removing transform from current expanded slice
  //   if (expandedSlice) {
  //     currDataName = expandedSlice.getAttribute('data-name')!;
  //     expandedSlice.classList.add('smooth-transition');
  //     expandedSlice.removeAttribute('transform');
  //     expandedSlice.addEventListener('transitionend', () => {
  //       expandedSlice?.classList.remove('smooth-transition');
  //     });
  //     const element = querySelector(`.slice-text-${currDataName}`) as HTMLElement;
  //     if (element) {
  //       element.style.display = 'inline';
  //     }
  //     setExpandedSlice(null);
  //   }

  //   if (currDataName == dataName) {
  //     return;
  //   }

  //   const sliceTransition =
  //     getSelectedCategoryData(dataName).donutStyles.tranformDirection;

  //   //adding smooth transform to new selected slice
  //   target.classList.add('smooth-transition');

  //   setTimeout(() => {
  //     const transformValue = `translate(${sliceTransition.x}, ${sliceTransition.y}) scale(1.1)`;
  //     target.setAttribute('transform', transformValue);
  //   }, 0); // Use a small delay to ensure the class is applied before the transform
  //   target.addEventListener('transitionend', () => {
  //     target.classList.remove('smooth-transition');
  //   });

  //   setExpandedSlice(target);

  //   const element = querySelector(`.slice-text-${dataName}`) as HTMLElement;
  //   if (element) {
  //     element.style.display = 'none';
  //   }
  // }
}


function removeSelectedClass() {
  const element = querySelector(
    `.compliance_select_${cpCatagorySelected.current}`
  );
  if (element) {
    element.classList.remove('selected');
  }
}

function makeDetailViewTabable() {
  querySelectorAll('.lo_link').forEach((button: Element) => {
    button.setAttribute('tabIndex', '0');
  });
}

function makeDetailViewNonTabable() {
  querySelectorAll('.lo_link').forEach((button: Element) => {
    button.setAttribute('tabIndex', '-1');
  });
}

async function moveFocusToDetailViewFirstItem() {
  const firstGoToElement: any = querySelectorAll(
    '.compliance_detail_container .lo_link'
  )?.[0];
  if (firstGoToElement) {
    firstGoToElement.focus();
  }
}

async function moveFocusToDetailViewLastItem() {
  const allLinks = querySelectorAll(
    '.compliance_detail_container .lo_link'
  );
  const lastElementOfEnrollmentList: any = allLinks?.[allLinks?.length - 1];

  if (lastElementOfEnrollmentList) {
    lastElementOfEnrollmentList.focus();
  }
}

function querySelectorAll(query: string) {
  return document.querySelectorAll(query);
}

function querySelector(query: string) {
  return document.querySelector(query);
  
}

function getActiveElement() {
  return document.activeElement;
}

async function keydown(event: any) {
  const allCourseLinks = querySelectorAll(
    '.compliance_detail_container .lo_link'
  );

  // When pressed back button in concise view
  if (event.key === 'Enter' && getActiveElement()?.classList[0] === 'cpw_lo_link') {
    const interval = setInterval(() => {
      if (lastFocusedElement) {
        const lastFocusedDiv = querySelector(
          `.${(lastFocusedElement).classList[0]}`
        ) as HTMLElement;
        if (lastFocusedDiv) {
          lastFocusedDiv.focus();
          clearInterval(interval);
        }
      }
    }, 200);
  } else if (event.key === 'Escape') {
    if (lastFocusedElement) {
      lastFocusedElement.focus();
      const element = lastFocusedElement;
      element.setAttribute('aria-pressed', 'false');
    }
    if (noOfCards === 1) {
      handleSessionsListBack();
    }
    if (noOfCards === 2) {
      makeDetailViewNonTabable();
    }
  } else if (
    event.shiftKey &&
    event.key === 'Tab' &&
    getActiveElement() &&
    getActiveElement() === allCourseLinks?.[0]
  ) {
    event.preventDefault();
    event.stopPropagation();
    moveFocusToDetailViewLastItem();
  } else if (
    !event.shiftKey &&
    event.key === 'Tab' &&
    getActiveElement() &&
    getActiveElement() === allCourseLinks?.[allCourseLinks.length - 1]
  ) {
    event.preventDefault();
    event.stopPropagation();
    moveFocusToDetailViewFirstItem();
  }
}

function scrollToTopOfDetailView(selector: string) {

  const element = querySelector(selector);

  if(element && element.scrollTop){
    element.scrollTop=0;
  }
}



const emptyCompliance = (emptyMessage: string) => {
  return (
    <div className={styles.compliance_empty_body} data-automationid="complianceEmptyState">
      <div className="compliance_empty_body_icon">
      {COMPLIANCE_EMPTY_STATE()}
      </div>
      <div className={styles.compliance_empty_body_string}>{emptyMessage}</div>
    </div>
  );
};

function sortOverdueList(enrollmentList: PrimeLearningObjectInstanceEnrollment[]) {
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

function handleClickOnSessions(enrollment: PrimeLearningObjectInstanceEnrollment) {
  if (!widget?.attributes!.disableLinks) {
    SendLinkEvent(getLoViewRefLink(enrollment));
  }
}

useEffect(()=>{
  generateDetailView();
},[allEnrollmentsData.enrollmentList, complianceData]);


function generateDetailView() {
  const detailViewTemplate=[];

  let enrollemntsList: PrimeLearningObjectInstanceEnrollment[];

  if (cpCatagorySelected.current == ALL_DEADLINES) {
    enrollemntsList =
      allEnrollmentsData.enrollmentList.learningObjectInstanceEnrollmentList;
  } else {
    const category = getSelectedCategoryData(cpCatagorySelected.current);
    enrollemntsList = category.enrollmentList.learningObjectInstanceEnrollmentList;
  }

  if (!enrollemntsList || enrollemntsList.length == 0) {
    detailViewTemplate.push(emptyCompliance(GetTranslation('cpw.empty.detail.message')));
  }

  if (cpCatagorySelected.current == ALL_DEADLINES || cpCatagorySelected.current == OVERDUE) {
    enrollemntsList = sortOverdueList(enrollemntsList);
  }

  enrollemntsList?.forEach((enrollment: PrimeLearningObjectInstanceEnrollment) => {
    let imageUrl = enrollment.learningObject.imageUrl;
    let previewImageClass = styles.cpw_lo_image_img;
    let previewImageContainerClass = '';
    const enrollmentSourceString = `${GetTranslation(
      `cpw.loType.${enrollment.learningObject.loType}`,
      true
    )} : ${GetTranslation(`cpw.training.${enrollment.enrollmentSource}`, true)}`;

    const deadlineCategory = getDeadlineCategory(enrollment.completionDeadline);
    const iconSvg =
      deadlineCategory == OVERDUE
        ? COMPLIANCE_OVERDUE_ICON()
        : deadlineCategory == UPCOMING
        ? COMPLIANCE_UPCOMING_ICON()
        : COMPLIANCE_ONTRACK_ICON();

    if (!imageUrl) {
      // navya - need to check
      imageUrl = GetDefaultTileImageFromString(enrollment.learningObject.id);
      previewImageClass = styles.cpw_lo_defaultImg;
      previewImageContainerClass = 'cpw_lo_defaultImg_container';
    }
    detailViewTemplate.push(<div className={styles.cpw_lo_detail} role="listitem" key={enrollment.id}>
      <div
        className= {`${styles.cpw_lo_image_container} ${styles[previewImageContainerClass]}`}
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
      <div className={styles.cpw_lo_description_container}>
        <div className={styles.course_details}>
          <h3
            className={`${styles.loName} ${styles.cpw_overflow_ellipsis} lo_link`}
            data-automationid="loName"
            onClick={() => handleClickOnSessions(enrollment)}
            onKeyDown={(event: any) => {
              if (event.key === 'Enter') {
                handleClickOnSessions(enrollment);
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
          className={`${styles.cpw_overflow_ellipsis} ${styles.course_details}`}
          data-automationid="enrollmentSource"
        >
          <span className="enrollmentSource" title={enrollmentSourceString}
            >{GetTranslation(`cpw.loType.${enrollment.learningObject.loType}`, true)} &middot; {GetTranslation(`cpw.training.${enrollment.enrollmentSource}`, true)}</span>
        </div>

        <div
          className={`${styles.course_details} ${styles.dueDate_container}`}
          data-automationid="dueDate_container"
        >
          <span className={styles.enrollment_dueDate}
            >
              {GetTranslationsReplaced('cpw.due.text', {
                    date: GetFormattedDateForCompliance(enrollment.completionDeadline, 
                      // navya - GetUserLocale()
                      locale
                      ),
                  },false)}
              </span>
          <span className={styles.compliance_deadline_icon}>{iconSvg}</span>
        </div>

        <div className={`${styles.course_details} ${styles.cpw_progressBar_container}`}>{renderProgressBar(enrollment)}</div>
      </div>
    </div>);
  });



  setDetailViewTemplate(detailViewTemplate);
}

const renderProgressBar=(enrollment: PrimeLearningObjectInstanceEnrollment)=> {
  return (
    <div
      className={styles.cpw_progressBar}
      data-automationid="cpw_progressBar"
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
        className={styles.progressPercent}
        style={{ width: `${enrollment.progressPercent || 0}%` }}
      ></div>
    </div>)
  ;
}


 function showDetailView(event: any, filter: string, donutClicked: boolean) {

  // for scroll handling call
  isLoading.current = false;

  if (filter != cpCatagorySelected.current) {
    removeSelectedClass();
  }
  
  setSingleComplianceView(noOfCards === 2 ? COMPLIANCE_VIEWS.COMPLIANCE : COMPLIANCE_VIEWS.SESSIONS);
  cpCatagorySelected.current = filter;

  const currentTarget = event.currentTarget;

  setLastFocusedElement(currentTarget);

  currentTarget.setAttribute('tabIndex', '0');
  currentTarget.setAttribute('aria-pressed', 'true');

  if (!donutClicked) {
    // For session view opened through buttons click
    // removing transform from current expanded slice
    if (expandedSlice) {
      expandedSlice.classList.add('smooth-transition');
      expandedSlice.removeAttribute('transform');
      expandedSlice.addEventListener('transitionend', () => {
        expandedSlice?.classList.remove('smooth-transition');
      });
      const element = querySelector(
        `.slice-text-${expandedSlice.getAttribute('data-name')}`
      ) as HTMLElement;
      if (element) {
        element.style.display = 'inline';
      }
      setExpandedSlice(null);
    }
  }

  scrollToTopOfDetailView('.compliance_detail_body');

  generateDetailView();

  moveFocusToDetailViewFirstItem();
  makeDetailViewTabable();
}

function getLoViewRefLink(enrollment: PrimeLearningObjectInstanceEnrollment) {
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
    case CERTIFICATION:
      return `${GetCertPageLink()}?certId=${loId}`;
      break;
    case JOBAID:
      return null;
    default:
      return null;
  }
}

function loadMyLearningPage() {
  if (!widget?.attributes!.disableLinks) {
    SendLinkEvent(GetMyLearningPageLink());
  }
}

function handleSessionsListBack() {
  setSingleComplianceView(COMPLIANCE_VIEWS.COMPLIANCE);
}

// navya - need to check
function getCEClass(): string {
  return 'compliance_ce';
}


function renderMoreEnrollmentsState() {
  const showSessionListArrow = isSingleCompliance()
    ? <button
        onClick={(e: any) => showDetailView(e, ALL_DEADLINES, false)}
        tabIndex={0}
        className={`${styles.compliance_sessionListView_button} lo_link`}
      >
        <div className={styles.compliance_arrow}></div>
      </button>
    : ``;

  return(
  <div className={styles.compliance_more_enrollments} data-automationid="viewMoreEnrollments">
    <div className={styles.compliance_more_enrollments_icon}>
      {COMPLIANCE_MORE_ENROLLMENTS()}
    </div>
    <div className={styles.compliance_more_enrollments_string} data-automationid="compliance_more_enrollments_string">
      <p className={styles.cpw_overflow_ellipsis}>{GetTranslationsReplaced(
      'cpw.more.enrollments.message',
        {
          count: allEnrollmentsData.count,
        }
      )}</p>
      {showSessionListArrow}
    </div>
    <button className={`${styles.my_learning} lo_link`} onClick={
      loadMyLearningPage
    } tabIndex={0} data-automationid="my_learning_button">{GetTranslation('cpw.view.all.enrollments', true)}</button>
  </div>
  );
}

function polarToCartesian(radius: number, angle: number) {
  const radians = (angle - 90) * (Math.PI / 180);
  const x = Math.cos(radians) * radius;
  const y = Math.sin(radians) * radius;
  return {x, y};
}

function addDonutSvgPath() {
  // Donut chart is following OVERDUE -> UPCOMING -> ONTRACK ordering
  // Below calculation is only for above 3 mentioned categories

  const data = Object.values(complianceData);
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

    const startOuter = polarToCartesian(OUTER_RADIUS, startAngle);
    const endOuter = polarToCartesian(OUTER_RADIUS, endAngle);
    const startInner = polarToCartesian(INNER_RADIUS, startAngle);
    const endInner = polarToCartesian(INNER_RADIUS, endAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
    let midAngle;

    // Slice Drawing
    if (slice.count === total) {
      pathData = fullDonutSvgPath;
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

        slantingLineStart = polarToCartesian(OUTER_RADIUS, midAngle);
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
        const overdueSlice = complianceData.OVERDUE;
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
        lineStart = polarToCartesian(OUTER_RADIUS, midAngle);
      }

      lineEnd = {
        x: lineStart.x + lineLength,
        y: lineStart.y,
      };
      textX = lineEnd.x + TEXT_X_OFFSET;
    } else {
      lineStart = polarToCartesian(OUTER_RADIUS, midAngle);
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
    slice.donutStyles.tranformDirection = polarToCartesian(5, midAngle);

    startAngle = endAngle;
    previousTextY = midAngle;
  });
}


const renderedSVG = useMemo(() => {
  const hasEmptyEnrollmentList = Object.values(complianceData).some(data => data.enrollmentList.learningObjectInstanceEnrollmentList.length === 0 && data.count > 0);
  if (!hasEmptyEnrollmentList) {
    // navya - need to check -> this is being called for every enrollment id being added to any of three categories
    return renderComplianceDonut(); 
  }
},[complianceData, allEnrollmentsData]);


function renderComplianceDonut() {
  const complianceDataObject = Object.values(complianceData);

  const emptyComplianceState = complianceDataObject.every(data => data.count == 0);

  return( 
  <svg
  focusable="false"
  id="by-due"
  width="280"
  height="225"
  aria-label="Donut chart indicating enrollments with deadline"
  data-automationid="complianceDonut"
>
  <g transform="translate(145,112.5)">{
  emptyComplianceState
      ? <path className={styles.empty_donut} d={fullDonutSvgPath}></path>
      : complianceDataObject.map(data => {
          return data.count > 0
            ? 
        <g
          key={data.name}
          data-automationid={`prime-compliance-${data.name}`}
          onClick={(e: any) => showDetailView(e, data.name, true)}
        >
          <path className={styles.compliance_slice} data-name={data.name} fill={
                data.donutStyles.color
              } d={data.donutStyles.pathData}></path>
              <g className={`slice-text-${data.name}`}>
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
  
    <text textAnchor="middle" fill="var(--lxp-nc0)" className={styles.compliance_donut_text}>
      <tspan x="0" dy="0">{GetTranslation('cpw.donut.total', true)}</tspan>
      <tspan x="0" dy="1.2em">{allEnrollmentsData.count}</tspan>
    </text>
  </g>
</svg>
  )

}


function renderComplianceView(containerWidth: string) {
  const complianceDataArray = Object.values(complianceData);
  const hasPathData =
    complianceDataArray.filter(slice => slice.donutStyles.pathData === '').length === 0;

  if (!hasPathData) {
    addDonutSvgPath();
  }

  // Adding donut slice click event only if it hasn't been bound yet
  const interval = setInterval(() => {
    const complianceDonutDiv = querySelector(`.compliance_donut`);
    if (complianceDonutDiv && !isDonutClickEventBound.current) {
      complianceDonutDiv.addEventListener('click', handleComplianceSliceClick);
      clearInterval(interval);
      if (!isSingleCompliance()) {
        //not applicable for single card view
        isDonutClickEventBound.current = true;
      }
    }
  }, 200);

  const addClass = setInterval(() => {
    const config = getWidgetConfig();
    if (config && !config.isMobile) {
      const element = querySelector(
        `.compliance_select_${cpCatagorySelected.current}`
      );
      if (element) {
        element.classList.add('selected');
      }
      clearInterval(addClass);
    }
  }, 200);

  return (
    <div 
      className={styles.compliance_container} 
      style={{width: containerWidth, height: `${cardHeight}px`}}
      data-automationid="compliance_donut_card" >
      {isEnrollmentsOverLimit == ''
        ? ''
        : isEnrollmentsOverLimit == 'true'
        ? renderMoreEnrollmentsState()
        : (<><div className={styles.compliance_donut} data-automationid="compliance_donut">
            {renderedSVG}</div>

            <div className={styles.compliance_buttons} data-automationid="compliance_buttons">
              <button
                className={`compliance_select_${ALL_DEADLINES}`}
                onClick={(e: any) => showDetailView(e, ALL_DEADLINES, false)}
                data-automationid={`compliance_select_${ALL_DEADLINES}`}
              >
                <span className={styles.compliance_button_text}>
                  {GetTranslationsReplaced('cpw.all.message', {
                    count: allEnrollmentsData.count,
                  },false)}
                </span>
                <span className={styles.compliance_right_arrow}></span>
              </button>

              {/* <line className={styles.compliance_divider}></line> */}

              <button
                className={`compliance_select_${OVERDUE}`}
                onClick={(e: any) => showDetailView(e, OVERDUE, false)}
                title={GetTranslation('cpw.overdue.legend.tooltip', true)}
                data-automationid={`compliance_select_${OVERDUE}`}
              >
                <span
                  className={styles.compliance_option_icon}
                  style={{background:COMPLIANCE_COLORS.OVERDUE}}
                ></span>

                <span className={styles.compliance_button_text}>
                  {GetTranslationsReplaced('cpw.overdue.message', {
                    count: complianceData.OVERDUE.count,
                  })}
                </span>
                <span className={styles.compliance_right_arrow}></span>
              </button>

              <button
                className={`compliance_select_${UPCOMING}`}
                onClick={(e: any) => showDetailView(e, UPCOMING, false)}
                title={GetTranslation('cpw.upcoming.legend.tooltip', true)}
                data-automationid={`compliance_select_${UPCOMING}`}
              >
                <span
                  className={styles.compliance_option_icon}
                  style={{background:COMPLIANCE_COLORS.UPCOMING}}
                ></span>

                <span className={styles.compliance_button_text}>
                  {GetTranslationsReplaced('cpw.upcomingDeadline.message', {
                    count: complianceData.UPCOMING.count,
                  },false)}
                </span>
                <span className={styles.compliance_right_arrow}></span>
              </button>

              <button
                className={`compliance_select_${ONTRACK}`}
                onClick={(e: any) => showDetailView(e, ONTRACK, false)}
                title={GetTranslation('cpw.ontrack.legend.tooltip', true)}
                data-automationid={`compliance_select_${ONTRACK}`}
              >
                <span
                  className={styles.compliance_option_icon}
                  style={{background:COMPLIANCE_COLORS.ONTRACK}}
                ></span>

                <span className={styles.compliance_button_text}>
                  {GetTranslationsReplaced('cpw.ontrack.message', {
                    count: complianceData.ONTRACK.count,
                  },false)}
                </span>
                <span className={styles.compliance_right_arrow}></span>
              </button>
            </div></>)}
    </div>
  );
}



function renderSessionsListView(containerWidth: string) {
  const enrollmentCount =
    cpCatagorySelected.current == ALL_DEADLINES
      ? allEnrollmentsData.count
      : getSelectedCategoryData(cpCatagorySelected.current).count;

  const enrollmentMessage =
    isEnrollmentsOverLimit == 'true'
      ? GetTranslationsReplaced(`cpw.more.enrollments.count.message`, {
          count: enrollmentCount,
        })
      : GetTranslationsReplaced(`cpw.${cpCatagorySelected.current.toLowerCase()}.message`, {
          count: enrollmentCount,
        });

  return (
    <div
      className={styles.compliance_detail_container}
      style={{width: containerWidth, height: `${cardHeight}px`}}
      data-automationid="enrollments_detail_card"
    >
      <div className={styles.compliance_detail_header}>
        {isSingleCompliance()
          ? (<button
              tabIndex={0}
              className={`${styles.cpw_lo_link} lo_link`}
              onClick={handleSessionsListBack}
              aria-label="Back button"
              data-automationid="detail_card_back_button"
            >
              <div className={styles.compliance_left_arrow}></div>
            </button>)
          : ''}
        <div 
          className={`${styles.compliance_detail_header_title} lo_link`}
          data-automationid="category_count">
          {enrollmentMessage}
        </div>
      </div>
      <div className={styles.compliance_detail_body} 
           role="list" 
           onScroll={handleScroll}
           data-automationid="enrollmentList">
        {detailViewTemplate}
      </div>
      {/* To do in later cycles */}
      {/* <div className={styles.compliance_detail_body_gradient}></div> */}
    </div>
  );
}

function renderSingleViewCompliance() {
  let viewToRender;
  const cardWidth=`${CARD_WIDTH_EXCLUDING_PADDING}px`;

  switch (singleComplianceView) {
    case COMPLIANCE_VIEWS.COMPLIANCE:
      viewToRender = renderComplianceView(cardWidth);
      break;
    case COMPLIANCE_VIEWS.SESSIONS:
      viewToRender = renderSessionsListView(cardWidth);
      break;
  }
  return (
    <section
      className={styles.compliance_widget}
      role="application"
      aria-labelledby="id-compliance-header-title"
      style={{width: `${totalWidgetWidth}px`, height: `${cardHeight}px`}}
      data-automationid="compliance_card"
    >
      {viewToRender}
    </section>
  );
}

function renderDoubleViewCompliance() {
  let viewToRender;

  switch (doubleComplianceView) {
    case COMPLIANCE_VIEWS.COMPLIANCE:
      viewToRender = (<>
        {renderComplianceView(donutCardWidthInDoubleView)}
        <div role="separator" className={styles.cpw_separator}></div>
        {renderSessionsListView(detailCardWidthInDoubleView)}
      </>);
      break;
  }
  return (
    <section
      className={styles.compliance_widget}
      role="complementary"
      aria-labelledby="id-compliance-header-title"
      style={{width: `${totalWidgetWidth}px`, height: `${cardHeight}px`}}
      data-automationid="compliance_card"
    >
      {viewToRender}
    </section>
  );
}


  return (
    <ALMErrorBoundary>
      <Provider theme={lightTheme} colorScheme={"light"}>
      <div className={styles.compliance_parent_container}
          style={{width:`${totalWidgetWidth}px`, height:`${WIDGET_HEIGHT}px`}}
          data-automationid="complianceWidgetContainer">
      <h2
        className={styles.compliance_container_header}
        data-automationid="primelxp-complianceHeader"
        aria-labelledby={GetTranslation('cpw.detail.header', true)}
        role="heading"
      >
        {GetTranslation('cpw.detail.header', true)}
      </h2>
      {isSingleCompliance()
      ? renderSingleViewCompliance()
      : renderDoubleViewCompliance()}
      </div>
      </Provider>
    </ALMErrorBoundary>
  );
};

export default ALMCompliance;


// =============== Things Pending ========================

// GetUserLocale
// underline below ALL, selected button background change
// option selected css
// accessibility navigations not working, check all flow
// add automation ids
// getTranslatedSkipLinkMsg, skip links
// all accessibility things - images included
// widget bg color - what if dark theme is enabled
// fix heights and widths
// course image tile, theme file updates
// update classNames