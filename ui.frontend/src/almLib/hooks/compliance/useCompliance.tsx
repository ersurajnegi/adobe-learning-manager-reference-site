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
import {
  PrimeComplianceData,
  PrimeComplianceDonutStyles,
  PrimeComplianceEnrollmentData,
  PrimeLearningObjectInstanceEnrollment,
} from "../../models";
import { getALMConfig } from "../../utils/global";
import { JsonApiParse } from "../../utils/jsonAPIAdapter";
import { QueryParams, RestAdapter } from "../../utils/restAdapter";
import {
  ALL_DEADLINES,
  ONTRACK,
  OVERDUE,
  UPCOMING,
  Widget,
} from "../../utils/widgets/common";

const COMPLIANCE_VIEWS = {
  COMPLIANCE: "COMPLIANCE",
  SESSIONS: "SESSIONS",
};

const COMPLIANCE_COLORS = {
  OVERDUE: "#F75C46",
  UPCOMING: "#F8D904",
  ONTRACK: "#147AF3",
};

const defaultDonutStyles: PrimeComplianceDonutStyles = {
  color: "",
  pathData: "",
  lineStart: { x: 0, y: 0 },
  lineEnd: { x: 0, y: 0 },
  slantingLineStart: { x: 0, y: 0 },
  slantingLineEnd: { x: 0, y: 0 },
  annotationPosition: { x: 0, y: 0 },
  tranformDirection: { x: null, y: null },
  isLeftSlice: false,
};

const thirtyDaysInMillis = 30 * 24 * 60 * 60 * 1000;
const defaultCardsToShow = 2;

export const useCompliance = (widget: Widget, doRefresh: boolean) => {
  const isLoading = useRef(false);
  const cpCatagorySelected = useRef(ALL_DEADLINES);

  const [isEnrollmentsOverLimit, setIsEnrollmentsOverLimit] = useState("");
  const [noOfCards, setNoOfCards] = useState(
    widget.layoutAttributes?.cardsToShow || defaultCardsToShow
  );

  const [allEnrollmentsData, setAllEnrollmentsData] =
    useState<PrimeComplianceData>({
      name: ALL_DEADLINES,
      index: 0,
      count: 0,
      enrollmentIds: [],
      enrollmentList: {
        learningObjectInstanceEnrollmentList: [],
      },
    });

  const createEnrollmentData = (
    name: string,
    color: string
  ): PrimeComplianceEnrollmentData => ({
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

  const [complianceData, setComplianceData] = useState<
    Record<string, PrimeComplianceEnrollmentData>
  >({
    OVERDUE: createEnrollmentData("OVERDUE", COMPLIANCE_COLORS.OVERDUE),
    UPCOMING: createEnrollmentData("UPCOMING", COMPLIANCE_COLORS.UPCOMING),
    ONTRACK: createEnrollmentData("ONTRACK", COMPLIANCE_COLORS.ONTRACK),
  });

  const getSelectedCategoryData = (category: string) => {
    return category == OVERDUE
      ? complianceData.OVERDUE
      : category == UPCOMING
      ? complianceData.UPCOMING
      : complianceData.ONTRACK;
  };
  useEffect(() => {
    setNoOfCards(widget.layoutAttributes?.cardsToShow || defaultCardsToShow);
  }, [doRefresh]);

  // Initialisation
  useEffect(() => {
    const fetchData = async () => {
      await getCPrimeComplianceData();
    };
    fetchData();
  }, []);

  const useFetchBatchEnrollments = (
    data: PrimeComplianceData,
    type: string
  ) => {
    const enrollmentIds = data.enrollmentIds;
    const index = data.index;
    const count = data.count;
    const enrollmentList =
      data.enrollmentList.learningObjectInstanceEnrollmentList;
    if (
      enrollmentList.length === 0 &&
      !isLoading.current &&
      enrollmentIds.length !== 0 &&
      enrollmentIds.length === count
    ) {
      fetchBatchEnrollments(type);
    }
  };

  // Getting first 10 enrollments for each category
  useFetchBatchEnrollments(complianceData.OVERDUE, OVERDUE);
  useFetchBatchEnrollments(complianceData.UPCOMING, UPCOMING);
  useFetchBatchEnrollments(complianceData.ONTRACK, ONTRACK);
  useFetchBatchEnrollments(allEnrollmentsData, ALL_DEADLINES);

  // Accumulate enrollments from all three categories to allEnrollmentsData
  useEffect(() => {
    const { OVERDUE, UPCOMING, ONTRACK } = complianceData;

    const allEnrollmentsFetched =
      OVERDUE.enrollmentIds.length === OVERDUE.count &&
      UPCOMING.enrollmentIds.length === UPCOMING.count &&
      ONTRACK.enrollmentIds.length === ONTRACK.count;

    // Once all individual category enrollments are fetched, set allEnrollmentsData.enrollmentIds
    if (allEnrollmentsFetched) {
      setAllEnrollmentsData((prevState) => ({
        ...prevState,
        enrollmentIds: [
          ...OVERDUE.enrollmentIds,
          ...UPCOMING.enrollmentIds,
          ...ONTRACK.enrollmentIds,
        ],
      }));
    }
  }, [complianceData]);

  // First call to get compliance data
  async function getCPrimeComplianceData() {
    const params: QueryParams = {};
    params["filter.loTypes"] = "course,learningProgram,certification";
    params["filter.hasDeadline"] = true;
    params["filter.completed"] = false;
    params["filter.states"] = "active";
    params["sort"] = "dueDate";
    params["page[limit]"] = 100;
    params["includeHierarchicalEnrollments"] = true;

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
      response
      // WidgetType.COMPLIANCE
    ).learningObjectInstanceEnrollmentList;

    // fetching next 100 enrollments if present
    if (nextLink && nextLink != "") {
      const newUrl = new URL(nextLink);
      const pageCursor = newUrl.searchParams.get("page[cursor]");
      if (pageCursor) {
        params["page[cursor]"] = pageCursor;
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

      const nextEnrollments: PrimeLearningObjectInstanceEnrollment[] =
        JsonApiParse(
          nextResponse
          // WidgetType.COMPLIANCE
        ).learningObjectInstanceEnrollmentList;

      enrollmentList = [...enrollmentList, ...nextEnrollments];
    }

    const areEnrollmentsMoreThan200 = nextLink ? "true" : "false";

    let overdueCount = 0;
    let upcomingCount = 0;
    let onTrackCount = 0;
    const newComplianceData = { ...complianceData };

    enrollmentList?.forEach(
      (enrollment: PrimeLearningObjectInstanceEnrollment) => {
        const category = getDeadlineCategory(enrollment.completionDeadline);

        if (category == OVERDUE) {
          overdueCount++;
          newComplianceData.OVERDUE.enrollmentIds.push(enrollment.id);
        } else if (category == UPCOMING) {
          upcomingCount++;
          newComplianceData.UPCOMING.enrollmentIds.push(enrollment.id);
        } else {
          onTrackCount++;
          newComplianceData.ONTRACK.enrollmentIds.push(enrollment.id);
        }
      }
    );

    newComplianceData.OVERDUE.count = overdueCount;
    newComplianceData.UPCOMING.count = upcomingCount;
    newComplianceData.ONTRACK.count = onTrackCount;

    setComplianceData(newComplianceData);
    setIsEnrollmentsOverLimit(areEnrollmentsMoreThan200);

    setAllEnrollmentsData((prevState) => ({
      ...prevState,
      count: enrollmentList ? enrollmentList.length : 0,
    }));
  }

  // Fetching batch(10) enrollments of selected category and further adding list to compliance data
  async function fetchBatchEnrollments(category = "") {
    const tempCategory = category || cpCatagorySelected.current;
    isLoading.current = true;

    const [enrollmentIds, idxToSet] = fetchEnrollmentIds(tempCategory);

    if (enrollmentIds.length === 0) {
      isLoading.current = false;
      return;
    }

    const complianceResponse = await fetchEnrollments(enrollmentIds);
    const { learningObjectInstanceEnrollmentList } = complianceResponse;

    updateEnrollmentsData(
      tempCategory,
      learningObjectInstanceEnrollmentList,
      idxToSet
    );
    isLoading.current = false;
  }

  // Fetching 10 enrollment ids for selected category and further making get enrollments call
  function fetchEnrollmentIds(category: string): [string[], number] {
    let enrollmentIds: string[];
    let startIdx: number;

    if (category === ALL_DEADLINES) {
      enrollmentIds = allEnrollmentsData.enrollmentIds;
      startIdx = allEnrollmentsData.index;
    } else {
      const data = getSelectedCategoryData(category);
      enrollmentIds = data.enrollmentIds;
      startIdx = data.index;
    }
    const endIdx = Math.min(startIdx + 10, enrollmentIds.length);
    return [enrollmentIds.slice(startIdx, endIdx), endIdx];
  }

  // API call to get batch(10) enrollments of selected category
  async function fetchEnrollments(enrollmentIds: string[]) {
    const params: QueryParams = {
      include: "learningObject",
      "page[limit]": 10,
      sort: "dueDate",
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
  function updateEnrollmentsData(
    category: string,
    learningObjectInstanceEnrollmentList: any[],
    idxToSet: number
  ) {
    if (category === ALL_DEADLINES) {
      setAllEnrollmentsData((prevState) => ({
        ...prevState,
        index: idxToSet,
        enrollmentList: {
          ...prevState.enrollmentList,
          learningObjectInstanceEnrollmentList: [
            ...prevState.enrollmentList.learningObjectInstanceEnrollmentList,
            ...learningObjectInstanceEnrollmentList,
          ],
        },
      }));
    } else {
      setComplianceData((prevState) => ({
        ...prevState,
        [category]: {
          ...prevState[category],
          index: idxToSet,
          enrollmentList: {
            ...prevState[category].enrollmentList,
            learningObjectInstanceEnrollmentList: [
              ...prevState[category].enrollmentList
                .learningObjectInstanceEnrollmentList,
              ...learningObjectInstanceEnrollmentList,
            ],
          },
        },
      }));
    }
  }

  function handleScroll(event: any) {
    const scrollContainer = event.target;
    const scrollThreshold = 100;

    // Check if the scroll position is close to the bottom
    if (
      scrollContainer.scrollHeight - scrollContainer.scrollTop <=
        scrollContainer.clientHeight + scrollThreshold &&
      !isLoading.current
    ) {
      // Load next batch on scroll
      fetchBatchEnrollments();
    }
  }

  function getDeadlineCategory(completionDate: string) {
    const completionDeadline = new Date(completionDate);
    const currentDate = new Date();
    const diff = (completionDeadline as never) - (currentDate as never);

    if (diff < 0) {
      return OVERDUE;
    } else if (diff <= thirtyDaysInMillis && diff >= 0) {
      return UPCOMING;
    } else {
      return ONTRACK;
    }
  }

  return {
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
    fetchBatchEnrollments,
    handleScroll,
  };
};
