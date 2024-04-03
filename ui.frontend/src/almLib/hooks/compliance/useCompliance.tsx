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

import { useEffect, useRef, useState } from "react";
import { PrimeComplianceData, PrimeComplianceDonutStyles, PrimeComplianceEnrollmentData, PrimeLearningObjectInstanceEnrollment } from "../../models";
import { getALMConfig } from "../../utils/global";
import { JsonApiParse } from "../../utils/jsonAPIAdapter";
import { QueryParams, RestAdapter } from "../../utils/restAdapter";
import { ALL_DEADLINES, ONTRACK, OVERDUE, UPCOMING, Widget } from "../../utils/widgets/common";

const COMPLIANCE_VIEWS = {
  COMPLIANCE: 'COMPLIANCE',
  SESSIONS: 'SESSIONS',
};

const COMPLIANCE_COLORS = {
  OVERDUE: '#EA3829',
  UPCOMING: '#F8D904',
  ONTRACK: '#147AF3',
};

const defaultDonutStyles: PrimeComplianceDonutStyles = {
  color: '',
  pathData: '',
  lineStart: {x: 0, y: 0},
  lineEnd: {x: 0, y: 0},
  slantingLineStart: {x: 0, y: 0},
  slantingLineEnd: {x: 0, y: 0},
  annotationPosition: {x: 0, y: 0},
  tranformDirection: {x: null, y: null},
  isLeftSlice: false,
};

const sevenDaysInMillis_lxpv = 7 * 24 * 60 * 60 * 1000;
const defaultCardsToShow_lxpv = 2;

export const useCompliance = (widget:Widget , doRefresh: boolean) => {

  const isLoading = useRef(false);
  const cpCatagorySelected_lxpv = useRef(ALL_DEADLINES);

  const [isEnrollmentsOverLimit_lxpv,setIsEnrollmentsOverLimit_lxpv] =useState('');
  const [noOfCards_lxpv,setNoOfCards_lxpv] =useState(defaultCardsToShow_lxpv);

  const [allEnrollmentsData_lxpv, setAllEnrollmentsData_lxpv] = useState<PrimeComplianceData>({
    name: ALL_DEADLINES,
    index: 0,
    count: 0,
    enrollmentIds: [],
    enrollmentList: {
      learningObjectInstanceEnrollmentList: [],
    },
  });

  const createEnrollmentData = (name: string, color: string): PrimeComplianceEnrollmentData => ({
    name,
    index: 0,
    count: 0,
    enrollmentIds: [],
    enrollmentList: {
      learningObjectInstanceEnrollmentList: [],
    },
    donutStyles: {
      ...defaultDonutStyles,
      color: color,
    },
  });

  const [complianceData_lxpv, setComplianceData_lxpv] = useState<Record<string, PrimeComplianceEnrollmentData>>({
    OVERDUE: createEnrollmentData('OVERDUE', COMPLIANCE_COLORS.OVERDUE),
    UPCOMING: createEnrollmentData('UPCOMING', COMPLIANCE_COLORS.UPCOMING),
    ONTRACK: createEnrollmentData('ONTRACK', COMPLIANCE_COLORS.ONTRACK),
  });

  const getSelectedCategoryData_lxpv=(category: string)=> {
    return category == OVERDUE
      ? complianceData_lxpv.OVERDUE
      : category == UPCOMING
      ? complianceData_lxpv.UPCOMING
      : complianceData_lxpv.ONTRACK;
  }

  useEffect(() => {
    setNoOfCards_lxpv(widget.layoutAttributes?.cardsToShow || defaultCardsToShow_lxpv);
  },[doRefresh]);

  // Initialisation
  useEffect(() => {
      const fetchData = async () => {
        await getCPrimeComplianceData_lxpv();
      };
      fetchData();
    }, []);

  const useFetchBatchEnrollments = (data:PrimeComplianceData, type:string) => {
    useEffect(() => {
      const enrollmentIds = data.enrollmentIds;
      const index = data.index;
      const count = data.count;
      if (enrollmentIds.length !== 0 && enrollmentIds.length === count && index === 0) {
        fetchBatchEnrollments_lxpv(type);
      }
    }, [data.index, data.enrollmentIds, data.count]);
  };
        
  // Getting first 10 enrollments for each category
  useFetchBatchEnrollments(complianceData_lxpv.OVERDUE, OVERDUE);
  useFetchBatchEnrollments(complianceData_lxpv.UPCOMING, UPCOMING);
  useFetchBatchEnrollments(complianceData_lxpv.ONTRACK, ONTRACK);
  useFetchBatchEnrollments(allEnrollmentsData_lxpv, ALL_DEADLINES);

  
  useEffect(() => {
    const { OVERDUE, UPCOMING, ONTRACK } = complianceData_lxpv;
  
    const allEnrollmentsFetched = 
      OVERDUE.enrollmentIds.length === OVERDUE.count &&
      UPCOMING.enrollmentIds.length === UPCOMING.count &&
      ONTRACK.enrollmentIds.length === ONTRACK.count;
  
      // Once all individual category enrollments are fetched, set allEnrollmentsData_lxpv.enrollmentIds
    if (allEnrollmentsFetched) {
      setAllEnrollmentsData_lxpv(prevState => ({
        ...prevState,
        enrollmentIds: [
          ...OVERDUE.enrollmentIds,
          ...UPCOMING.enrollmentIds,
          ...ONTRACK.enrollmentIds,
        ],
      }));
    }
  }, [complianceData_lxpv]);

  // First call to get compliance data
  async function getCPrimeComplianceData_lxpv() {
    const params: QueryParams = {};
    params['filter.loTypes'] = 'course,learningProgram,certification';
    params['filter.hasDeadline'] = true;
    params['filter.completed'] = false;
    params['filter.states'] = 'active';
    params['sort'] = 'dueDate';
    params['page[limit]'] = 100;
    params['includeHierarchicalEnrollments'] = true;
    
    let response: any = await RestAdapter.get({
      url: `${getALMConfig().primeApiURL}/enrollments`,
      params: params,
    });
    let nextLink;
    try {
      const parsedResponse = JSON.parse(response);
      response = JSON.stringify(parsedResponse);
      nextLink = parsedResponse.links.next;
    } catch (error) {}
    let enrollmentList: PrimeLearningObjectInstanceEnrollment[] = JsonApiParse(
      response,
      // WidgetType.COMPLIANCE
    ).learningObjectInstanceEnrollmentList;

    // fetching next 100 enrollments if present
    if (nextLink && nextLink != '') {
      const newUrl = new URL(nextLink);
      const pageCursor = newUrl.searchParams.get('page[cursor]');
      if (pageCursor) {
        params['page[cursor]'] = pageCursor;
      }

      let nextResponse: any = await RestAdapter.get({
        url: `${getALMConfig().primeApiURL}/enrollments`,
        params: params,
      });
      try {
        const parsedResponse = JSON.parse(nextResponse);
        nextResponse = JSON.stringify(parsedResponse);
        nextLink = parsedResponse.links.next;
      } catch (error) {}

      const nextEnrollments: PrimeLearningObjectInstanceEnrollment[] = JsonApiParse(
        nextResponse,
        // WidgetType.COMPLIANCE
      ).learningObjectInstanceEnrollmentList;

      enrollmentList = [...enrollmentList, ...nextEnrollments];
    }

    const isEnrollmentsOverLimit = nextLink ? 'true' : 'false';

    let overdueCount = 0;
    let upcomingCount = 0;
    let onTrackCount = 0;

    const newComplianceData = { ...complianceData_lxpv };

    enrollmentList?.forEach((enrollment: PrimeLearningObjectInstanceEnrollment) => {
      const category = getDeadlineCategory_lxpv(enrollment.completionDeadline);
  
      if (category == OVERDUE) {
        overdueCount++;
        newComplianceData.OVERDUE.enrollmentIds.unshift(enrollment.id);
      } else if (category == UPCOMING) {
        upcomingCount++;
        newComplianceData.UPCOMING.enrollmentIds.push(enrollment.id);
      } else {
        onTrackCount++;
        newComplianceData.ONTRACK.enrollmentIds.push(enrollment.id);
      }
    });

    if (isEnrollmentsOverLimit == 'false') {
      newComplianceData.OVERDUE.count = overdueCount;
      newComplianceData.UPCOMING.count = upcomingCount;
      newComplianceData.ONTRACK.count = onTrackCount;
  
      setComplianceData_lxpv(newComplianceData);
    }

    setIsEnrollmentsOverLimit_lxpv(isEnrollmentsOverLimit);

    setAllEnrollmentsData_lxpv(prevState => ({
      ...prevState,
      count: enrollmentList.length,
    }));

  }
  
  // Fetching batch(10) enrollments of selected category and further adding list to compliance data
  async function fetchBatchEnrollments_lxpv(category = '') {
    const tempCategory = category || cpCatagorySelected_lxpv.current;
    isLoading.current=true;

    const enrollmentIds = await fetchEnrollmentIds(tempCategory);

    if (enrollmentIds.length === 0) {
      return;
    }

    const complianceResponse = await fetchEnrollments(enrollmentIds);
    const { learningObjectInstanceEnrollmentList } = complianceResponse;
  
    await updateEnrollmentsData(tempCategory, learningObjectInstanceEnrollmentList);
  
    isLoading.current = false;
  }

  // Fetching 10 enrollment ids for selected category and further making get enrollments call
  async function fetchEnrollmentIds(category: string) {
    let enrollmentIds;
    let startIdx;
    let endIdx: number;
  
    if (category === ALL_DEADLINES) {
      enrollmentIds = allEnrollmentsData_lxpv.enrollmentIds;
      startIdx = allEnrollmentsData_lxpv.index;
      endIdx = Math.min(startIdx + 10, enrollmentIds.length);
  
      setAllEnrollmentsData_lxpv(prevState => ({
        ...prevState,
        index: endIdx,
      }));
    } else {
      const data = getSelectedCategoryData_lxpv(category);
      enrollmentIds = data.enrollmentIds;
      startIdx = data.index;
      endIdx = Math.min(startIdx + 10, enrollmentIds.length);
  
      setComplianceData_lxpv(prevState => ({
        ...prevState,
        [category]: {
          ...prevState[category],
          index: endIdx,
        },
      }));
    }
  
    return enrollmentIds.slice(startIdx, endIdx);
  }

  // API call to get batch(10) enrollments of selected category
  async function fetchEnrollments(enrollmentIds: string[]) {
    const params: QueryParams = {
      include: 'learningObject',
      'page[limit]': 10,
      sort: 'dueDate',
      ids: enrollmentIds,
    };
  
    let response: any = await RestAdapter.get({
      url: `${getALMConfig().primeApiURL}/enrollments`,
      params: params,
    });
  
    try {
      const parsedResponse = JSON.parse(response);
      response = JSON.stringify(parsedResponse);
    } catch (error) {}
  
    return JsonApiParse(response);
  }

  // Updating compliance data with fetched enrollments
  async function updateEnrollmentsData(category: string, learningObjectInstanceEnrollmentList: any[]) {
    if (category === ALL_DEADLINES) {
      setAllEnrollmentsData_lxpv(prevState => ({
        ...prevState,
        enrollmentList: {
          ...prevState.enrollmentList,
          learningObjectInstanceEnrollmentList: [
            ...prevState.enrollmentList.learningObjectInstanceEnrollmentList,
            ...learningObjectInstanceEnrollmentList,
          ],
        },
      }));
    } else {
      setComplianceData_lxpv(prevState => ({
        ...prevState,
        [category]: {
          ...prevState[category],
          enrollmentList: {
            ...prevState[category].enrollmentList,
            learningObjectInstanceEnrollmentList: [
              ...prevState[category].enrollmentList.learningObjectInstanceEnrollmentList,
              ...learningObjectInstanceEnrollmentList,
            ],
          },
        },
      }));
    }
  }

  async function handleScroll(event: any) {
    const scrollContainer = event.target;
    const scrollThreshold = 100;

    // Check if the scroll position is close to the bottom
    if (
      scrollContainer.scrollHeight - scrollContainer.scrollTop <=
        scrollContainer.clientHeight + scrollThreshold &&
      !isLoading.current
    ) {
      // Load next batch on scroll
      await fetchBatchEnrollments_lxpv();
    }
  }

  function getDeadlineCategory_lxpv(completionDate: string) {
    const completionDeadline = new Date(completionDate);
    const currentDate = new Date();
    const diff = (completionDeadline as never) - (currentDate as never);

    if (diff < 0) {
      return OVERDUE;
    } else if (diff <= sevenDaysInMillis_lxpv && diff >= 0) {
      return UPCOMING;
    } else {
      return ONTRACK;
    }
  }
  

  return {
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
    fetchBatchEnrollments_lxpv,
    handleScroll,
  };
};
