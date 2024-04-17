import styles from "./CalendarWidget.module.css";
import {
  GetTranslation,
  GetTranslationReplaced,
  GetTranslationsReplaced,
} from "../../utils/translationService";
import { CALENDAR_ICON_SVG, FILTER_ICON, EMPTY_STATE_CARD } from "../../utils/inline_svg";
import { useEffect, useState } from "react";
import { useCalendar } from "../../hooks/widgets/calendar/useCalendar";
import { getALMUser } from "../../utils/global";
import {
  ONE_DAY,
  add,
  diffBetweenDates,
  isAfter,
} from "../../utils/widgets/dates";
import { JsonApiParse } from "../../utils/jsonAPIAdapter";
import { PrimeUserCalendar } from "../../models";

import {
  GetFormattedSessionTimeForCalendar,
  TransformToUpperCase,
} from "../../utils/widgets/utils";
import { useIntl } from "react-intl";
import {
  GetCertPageLink,
  GetCourseInstancePreviewPageLink,
  GetCoursePageLink,
  GetLPPageLink,
  GetShowCourseInstancePreviewPageLink,
} from "../../utils/widgets/base/EventHandlingBase";
import { useCardIcon } from "../../utils/hooks";
import { GetTileImageFromId } from "../../utils/themes";

//hook - look for prime config in url/ send message to parent for the config

const CalendarWidget = (props: any) => {
  const { widget, doRefresh } = props;
  const DAYS_IN_A_YEAR = 365;
  const SINGLE_CARD_WIDTH = `${widget.layoutAttributes?.widthInNumber - 20}px`; 
  const DOUBLE_CARD_WIDTH =  `${widget.layoutAttributes?.widthInNumber - 20}px`; //redundant
  const CARD_WIDTH_INCLUDING_PADDING = 300;
  const CARD_HEIGHT_INCLUDING_PADDING = 320;
  const WIDGET_REF = "com.adobe.captivateprime.calendar";
  const CALENDAR_VIEWS = {
    CALENDAR: "CALENDAR",
    FILTER: "FILTER",
    SESSIONS: "SESSIONS",
  };

  const { locale, formatMessage } = useIntl();

  const { config, getCPrimeCalendarData, getCities } = useCalendar();
  const [noOfCards, setNoOfCards] = useState(
    widget.layoutAttributes?.cardsToShow
  );
  const [userId, setUserId] = useState("");
  const [month, setMonth] = useState(new Date().getMonth());
  const [year, setYear] = useState(new Date().getFullYear());
  const [detailViewTemplate, setDetailViewTemplate] = useState<JSX.Element[]>(
    []
  );
  const [daysTemplate, setDaysTemplate] = useState<JSX.Element[]>([]);
  const [detailViewTitleDay, setDetailViewTitleDay] = useState(1);
  const [detailViewTitleMonth, setDetailViewTitleMonth] = useState("");
  const [detailViewTitleYear, setDetailViewTitleYear] = useState(1999);
  const [cpCalendarData, setCpCalendarData] = useState<null | {
    [id: number]: PrimeUserCalendar[][][];
  }>(null);
  const [allCalenderSession, setAllCalenderSession] = useState([]);
  const [calendarViewEvent, setCalendarViewEvent] = useState<Event>();
  const [sessionsForTheCurrentMonth, setSessionsForTheCurrentMonth] =
    useState<any>([]);
  const [lastFocusedDayElement, setLastFocusedDayElement] = useState(null);
  const [lastSelectedDate, setLastSelectedDate] = useState("");
  const [singleCalendarView, setSingleCalendarView] = useState(
    CALENDAR_VIEWS.CALENDAR
  );
  const [doubleCalendarView, setDoubleCalendarView] = useState(
    CALENDAR_VIEWS.CALENDAR
  );
  const [selectedCities, setSelectedCities] = useState(new Set());
  const [viewEnrolledSessionsOnly, setViewEnrolledSessionsOnly] =
    useState(false);
  const [dayOfWeek, setDayOfWeek] = useState([
    GetTranslation("cw.weeks.sun"),
    GetTranslation("cw.weeks.mon"),
    GetTranslation("cw.weeks.tue"),
    GetTranslation("cw.weeks.wed"),
    GetTranslation("cw.weeks.thu"),
    GetTranslation("cw.weeks.fri"),
    GetTranslation("cw.weeks.sat"),
  ]);
  const [dayOfWeekFullName, setDayOfWeekFullName] = useState([
    GetTranslation("cw.weeks.sunday"),
    GetTranslation("cw.weeks.monday"),
    GetTranslation("cw.weeks.tuesday"),
    GetTranslation("cw.weeks.wednesday"),
    GetTranslation("cw.weeks.thursday"),
    GetTranslation("cw.weeks.friday"),
    GetTranslation("cw.weeks.saturday"),
  ]);
  const months = [
    GetTranslation("cw.months.jan"),
    GetTranslation("cw.months.feb"),
    GetTranslation("cw.months.mar"),
    GetTranslation("cw.months.apr"),
    GetTranslation("cw.months.may"),
    GetTranslation("cw.months.jun"),
    GetTranslation("cw.months.jul"),
    GetTranslation("cw.months.aug"),
    GetTranslation("cw.months.sep"),
    GetTranslation("cw.months.oct"),
    GetTranslation("cw.months.nov"),
    GetTranslation("cw.months.dec"),
  ];
  const [locations, setLocations] = useState([]);
  const isSingleCalender = noOfCards === 1;
  const isFilterApplied = selectedCities.size > 0 || viewEnrolledSessionsOnly;

  useEffect(() => {
    setNoOfCards(widget.layoutAttributes?.cardsToShow || 1);
  }, [doRefresh]);

  function processCalendarData(parsedResponse: any) {
    try {
      const tempData = parsedResponse.data.reduce((acc: any, session: any) => {
        const dateStart = session.attributes.dateStart;
        const dateEnd = session.attributes.dateEnd;
        let diffBetweenDays = diffBetweenDates(dateStart, dateEnd, "d");
        diffBetweenDays =
          diffBetweenDays > DAYS_IN_A_YEAR ? DAYS_IN_A_YEAR : diffBetweenDays;
        if (diffBetweenDays > 0) {
          const endDate = new Date(dateStart);
          const endTime = new Date(dateEnd);
          endDate.setHours(endTime.getHours());
          endDate.setMinutes(endTime.getMinutes());
          let durationPerSession = diffBetweenDates(dateStart, endDate);
          if (durationPerSession <= 0) {
            durationPerSession = ONE_DAY - Math.abs(durationPerSession);
          }
          const today = new Date();
          for (let index = 0; index <= diffBetweenDays; index++) {
            const currentSlotStartDate = add(dateStart, index, "d");
            if (isAfter(today, currentSlotStartDate)) {
              continue;
            }
            const currentSlotEndDate = add(
              currentSlotStartDate,
              durationPerSession,
              "ms"
            );
            if (isAfter(currentSlotEndDate, dateEnd)) {
              break;
            }
            const updatedSession = {
              ...session,
              attributes: {
                ...session.attributes,
                dateEnd: currentSlotEndDate.toISOString(),
                dateStart: currentSlotStartDate.toISOString(),
              },
            };
            acc.push(updatedSession);
          }
        } else {
          acc.push(session);
        }
        return acc;
      }, []);
      parsedResponse.data = tempData;
      parsedResponse = JSON.stringify(parsedResponse);
    } catch (error) {}
    const calendarResponse: any = JsonApiParse(parsedResponse);
    setAllCalenderSession(calendarResponse.userCalendarList);
    return getFormatedSession(calendarResponse.userCalendarList);
  }

  function getFormatedSession(sessions: any[]) {
    const data: { [id: number]: Array<PrimeUserCalendar[]>[] } = {};
    if (!sessions) {
      return data;
    }

    sessions?.forEach((entry: any) => {
      const date = new Date(entry.dateStart);
      const entryDate = date.getDate();
      const entryMonth = date.getMonth();
      const entryYear = date.getFullYear();

      data[entryYear] = data[entryYear] || {};
      data[entryYear][entryMonth] = data[entryYear][entryMonth] || [];
      data[entryYear][entryMonth][entryDate] =
        data[entryYear][entryMonth][entryDate] || [];
      data[entryYear][entryMonth][entryDate].push(entry);
    });
    return data;
  }
  function removeSelectedClass() {
    document
      .querySelectorAll("span.primelxp-calendar-day")
      .forEach((el: Element) => el.classList.remove("primelxp-selected"));
  }
  function addSelectedClass(date: string) {
    const element = document.querySelector(
      `button[data-of-day="${date}"] span.primelxp-calendar-day`
    );
    if (element) {
      element.classList.add("primelxp-selected");
    }
  }
  function getCPrimeCalendarDataForMonth(year: number, month: number) {
    const calendarDataForYear = cpCalendarData && cpCalendarData[year];

    if (calendarDataForYear) {
      const calendarDataForMonth = calendarDataForYear[month] || [];
      return calendarDataForMonth.map((daySessions: any[]) =>
        daySessions.sort((session1: any, session2: any) => {
          const isSession1Enrolled =
            session1.enrolled && session1.enrolledToCourseInstance;
          const isSession2Enrolled =
            session2.enrolled && session2.enrolledToCourseInstance;
          if (isSession1Enrolled && !isSession2Enrolled) {
            return -1;
          }
          if (!isSession1Enrolled && isSession2Enrolled) {
            return 1;
          }
          return (
            (new Date(session1.dateStart) as any) -
            (new Date(session2.dateStart) as any)
          );
        })
      );
    } else {
      return [];
    }
  }

  async function generateMonthFor(
    year: number,
    month: number,
    focusDates = false
  ) {
    const lastFocusedElement = lastFocusedDayElement! as HTMLElement;
    if (lastFocusedElement) {
      lastFocusedElement.setAttribute("tabindex", "-1");
    }
    const sessionsForTheCurrentMonthLoc: any = getCPrimeCalendarDataForMonth(
      year,
      month
    );

    setSessionsForTheCurrentMonth(sessionsForTheCurrentMonthLoc);

    const givenDate = new Date(year, month);
    const todaysDate = new Date();

    const setTodayInCalendar =
      givenDate.getMonth() === todaysDate.getMonth() &&
      givenDate.getFullYear() === todaysDate.getFullYear()
        ? true
        : false;

    const firstDayOfTheMonth = new Date(year, month).getDay();
    const getTotalNumberOfDaysInThisMonth =
      32 - new Date(year, month, 32).getDate();

    const maxRowsInACalendar = 6;
    const maxColumnInACalendar = 7;

    let day = 1;

    const daysTemplate = [];
    let rowsTemplate = [];

    for (let row = 0; row < maxRowsInACalendar; row++) {
      rowsTemplate = [];
      for (
        let col = 0;
        col < maxColumnInACalendar && day <= getTotalNumberOfDaysInThisMonth;
        col++
      ) {
        if (row === 0 && col < firstDayOfTheMonth) {
          rowsTemplate.push(<td className="primelxp-calendar-days"></td>);
        } else {
          const curDate = new Date(year, month, day, 0, 0, 0, 0);
          const dayOfWeek = curDate.getDay();
          const dayStr = dayOfWeekFullName[dayOfWeek];
          const date = curDate.toISOString();
          const isDayCurrentDate =
            day === todaysDate.getDate() && setTodayInCalendar;
          const dateText = `${dayStr}, ${
            months[givenDate.getMonth()]
          } ${day} ${year}`;

          const formattedDate = curDate.toLocaleDateString("en-US", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          });
          const ariaLabel = sessionsForTheCurrentMonthLoc[day]
            ? GetTranslationReplaced("text.calendar.session.planned", dateText)
            : dateText;
          const calendarDayClass = `primelxp-calendar-day${
            isDayCurrentDate ? " primelxp-today" : ""
          }${
            sessionsForTheCurrentMonthLoc[day]
              ? " primelxp-calendar-has-session"
              : ""
          }`;
          if (noOfCards === 2) {
            rowsTemplate.push(
              <>
                <td className="primelxp-calendar-days">
                  <button
                    id={`primelxp-calendar-date-${date}`}
                    data-automationid={`primelxp-calendar-date-${formattedDate}`}
                    className="primelxp-calendar-day-button"
                    tabIndex={
                      sessionsForTheCurrentMonthLoc[day]
                        ? 0
                        : setTodayInCalendar
                        ? isDayCurrentDate
                          ? 0
                          : -1
                        : focusDates && day === 1
                        ? 0
                        : -1
                    }
                    aria-current={isDayCurrentDate ? "date" : "false"}
                    onClick={(e) => showDetailView(e)}
                    data-of-day={date}
                    aria-label={ariaLabel}
                    aria-pressed="false"
                  >
                    <span
                      className={`primelxp-calendar-day-double ${calendarDayClass}`}
                      aria-hidden="true"
                    >
                      {day}
                    </span>
                  </button>
                </td>
              </>
            );
          } else if (noOfCards === 1) {
            rowsTemplate.push(
              <td className="primelxp-calendar-days">
                <button
                  id="primelxp-calendar-date-${date}"
                  data-automationid="primelxp-calendar-date-${formattedDate}"
                  className="primelxp-calendar-day-button"
                  onClick={(e) => showSingleCalendarDetailView(e)}
                  data-of-day={date}
                  aria-current={isDayCurrentDate ? "date" : "false"}
                  aria-describedby="id-calendar-detail-tooltip"
                  aria-label={ariaLabel}
                  aria-pressed="false"
                  tabIndex={
                    sessionsForTheCurrentMonthLoc[day]
                      ? 0
                      : setTodayInCalendar
                      ? isDayCurrentDate
                        ? 0
                        : -1
                      : focusDates && day == 1
                      ? 0
                      : -1
                  }
                >
                  <span className={calendarDayClass} aria-hidden="true">
                    {day}
                  </span>
                </button>
              </td>
            );
          }
          day++;
        }
      }
      if (rowsTemplate.length > 0) {
        daysTemplate.push(
          <tr style={{ display: "flex", width: "100%" }}>{rowsTemplate}</tr>
        );
      }
    }
    setDaysTemplate(daysTemplate);
  }
  useEffect(() => {
    const lastSelectedDateBlockScoped = new Date(lastSelectedDate);
    if (
      lastSelectedDateBlockScoped.getFullYear() === year &&
      lastSelectedDateBlockScoped.getMonth() === month
    ) {
      addSelectedClass(lastSelectedDate);
    } else {
      removeSelectedClass();
    }
    setLastFocusedDayElement(null);
  }, [daysTemplate]);

  const toggleCitySelection = (name: string) => {
    const updatedCities = new Set(selectedCities);

    if (updatedCities.has(name)) {
      updatedCities.delete(name);
    } else {
      updatedCities.add(name);
    }

    setSelectedCities(updatedCities);
  };

  async function showDetailView(event: any) {
    // event!.preventDefault();
    // event!.stopPropagation();

    removeSelectedClass();

    const currentTarget = event.currentTarget;
    const lastTarget: any = lastFocusedDayElement;
    let lastSelectedDateCopy = lastSelectedDate;
    if (lastTarget) {
      lastSelectedDateCopy = new Date(lastTarget.getAttribute("data-of-day"))
        .getDate()
        .toString();
      setLastSelectedDate(lastSelectedDateCopy);
      if (!sessionsForTheCurrentMonth[lastSelectedDateCopy]) {
        lastTarget.setAttribute("tabindex", "-1");
        lastTarget.setAttribute("aria-pressed", "false");
      }
    }
    setLastFocusedDayElement(currentTarget);
    setLastSelectedDate(currentTarget?.getAttribute("data-of-day"));
    currentTarget?.setAttribute("tabindex", "0");
    currentTarget?.setAttribute("aria-pressed", "true");
    addSelectedClass(lastSelectedDate);

    const day: number = new Date(
      currentTarget?.getAttribute("data-of-day")
    ).getDate();
    const entries: Array<Record<string, unknown>> = sessionsForTheCurrentMonth[
      day
    ]
      ? sessionsForTheCurrentMonth[day]
      : [];

    generateDetailView(entries, day);
    //useEffect -> LastSelectedDate,LastFocusedDayElement

    // if (lastTarget !== currentTarget) {
    //   scrollToTopOfDetailView(".primelxp-calendar-detail-body");
    // }
  }
  useEffect(() => {
    moveFocusToDetailViewFirstItem();
    makeDetailViewTabable();
    scrollToTopOfDetailView(".primelxp-calendar-detail-body");
  }, [lastFocusedDayElement]);

  function moveFocusToDetailViewFirstItem() {
    const firstGoToElement: any = document.querySelectorAll(
      ".primelxp-calendar-detail-container .primelxp-lo-link"
    )?.[0];
    if (firstGoToElement) {
      firstGoToElement.focus();
    }
  }
  function makeDetailViewTabable() {
    document
      .querySelectorAll(".primelxp-lo-link")
      .forEach((button: Element) => {
        button.setAttribute("tabindex", "0");
      });
  }
  function scrollToTopOfDetailView(selector: string) {
    const element = document.querySelector(selector);

    if (element && element.scrollTop) {
      element.scrollTop = 0;
    }
  }
  function getLoViewRefLink(entry: PrimeUserCalendar) {
    const learningObject = entry.course;
    const loType = learningObject.loType;
    const loId = learningObject.id;
    switch (loType) {
      case "course":
        const instanceClicked = learningObject.instances.filter(
          (loInstance) => {
            return (
              loInstance.localizedMetadata[0].name === entry.courseInstanceName
            );
          }
        );
        const instanceIdClicked =
          instanceClicked.length > 0 ? instanceClicked[0].id.split("_")[1] : "";
        if (entry.enrolled && !entry.enrolledToCourseInstance) {
          return `${GetShowCourseInstancePreviewPageLink()}?courseId=${loId}&instanceId=${instanceIdClicked}`;
        }
        return instanceIdClicked
          ? `${GetCourseInstancePreviewPageLink()}?courseId=${loId}&instanceId=${instanceIdClicked}`
          : `${GetCoursePageLink()}?courseId=${loId}`;
      case "learningProgram":
        return `${GetLPPageLink()}?lpId=${loId}`;
      case "certification":
        return `${GetCertPageLink()}?certId=${loId}`;
      case "jobAid":
        return null;
      default:
        return null;
    }
  }

  function handleClickOnSessions(entry: PrimeUserCalendar) {
    //need to handle the if condition
    // if (!this.widget.attributes!.disableLinks) {
    //  SendLinkEvent(getLoViewRefLink(entry));
    // }
    // window.location.href;
  }

  //   export function SendLinkEvent(refLink_lxpv: string | null) {
  //   if (refLink_lxpv) {
  //     const url = new URL(refLink_lxpv);
  //    // const primeLink = __primeLinks[url.protocol + url.pathname];
  //     const searchParams = url.searchParams;
  //     const keys = new Set(searchParams.keys());
  //     keys.add('accountId');
  //     keys.add('userId');
  //     let values = [...searchParams.values()];
  //     for (let ii = 0; ii < values.length; ++ii) {
  //       values[ii] = values[ii].replace(/course:|certification:|learningProgram:/, '');
  //     }
  //     values.push(GetPrimeAccount().id);
  //     values.push(GetPrimeUser().id);

  //     // Have to encode the values because the desktopLink_lxpv is encoded
  //     values = values.map(v => encodeURIComponent(v));

  //     const interpolatedPath = interpolateTemplate(primeLink.desktopLink_lxpv, keys, values);
  //     // if(!PrimeLink || url.hash || !AreSetsEqual(keys, PrimeLink._PrimeLinkParams!)) {
  //     //     throw new Error("unknown link or incorrect params" + refLink_lxpv);
  //     // }

  //     //send to parent window
  //     if (ShouldEmitEventLinks()) {
  //       SendMessageToParent(
  //         {type: 'acapPrimeLink', primelink: refLink_lxpv, desktoplink: interpolatedPath},
  //         GetPrimeEmitEventLinks()
  //       );
  //     } else {
  //       window.location.href = GetPrimeHostName() + interpolatedPath;
  //     }
  //   }
  // }
  const DetailView = (props: {
    entry: any;
    handleClickOnSessions: (entry: any) => void;
  }) => {
    const { entry } = props;
    const { cardIconUrl, color, bannerUrl, cardBgStyle, listThumbnailBgStyle } =
      useCardIcon(entry.course);
    let imageUrl = entry.course.imageUrl;
    let previewImageClass = "primelxp-lo-image-img";
    let previewImageContainerClass = "";
    const loDetailClass = ""; //need to check - used to disable links

    if (!imageUrl) {
      imageUrl = GetTileImageFromId(entry.course.id);
      previewImageClass = "primelxp-lo-defaultImg";
      previewImageContainerClass = "primelxp-lo-defaultImg-container";
    }
    let location = "";
    if (entry.room) {
      location = `${entry.room.roomName}`;
      if (entry.room.city) {
        location += `, ${entry.room.city}`;
      }
    }

    return (
      <div
        className="primelxp-lo-detail"
        role="listitem"
        key={entry.courseName}
      >
        <div
          className={`primelxp-lo-image-container ${previewImageContainerClass}`}
          style={{ ...listThumbnailBgStyle }}
        >
          {entry.imageUrl ? (
            <img
              className={previewImageClass}
              src={entry.imageUrl}
              alt={GetTranslationReplaced(
                "cw.aria.label.image.of.course",
                entry.courseName
              )}
            />
          ) : (
            ""
          )}
        </div>
        <div className="primelxp-lo-description-container">
          <div className="primelxp-overflow-ellipsis">
            <span className="primelxp-lo-sessiontime">
              {GetFormattedSessionTimeForCalendar(
                entry.dateStart,
                entry.dateEnd,
                locale
              )}
            </span>
            {entry.location ? (
              <div>
                <span className="primelxp-sub-text"> | </span>
                <span className="primelxp-sub-text" title={entry.location}>
                  {entry.location}
                </span>
              </div>
            ) : (
              ""
            )}
          </div>
          <div
            className="primelxp-lo-session-name"
            id={`sessionname-${entry.sessionName}`}
            data-automationid={`sessionname-${entry.sessionName}`}
            title={`sessionname-${entry.sessionName}`}
          >
            {entry.sessionName}
          </div>
          <button
            className={`primelxp-lo-course-name ${loDetailClass}`}
            onClick={() => handleClickOnSessions(entry)}
            id={`coursename-${entry.courseName}`}
            data-automationid={`coursename-${entry.courseName}`}
            title={`coursename-${entry.courseName}`}
          >
            {entry.courseName}
          </button>
          <div className="primelxp-lo-description-course-type">
            {entry.enrolled && entry.enrolledToCourseInstance ? (
              entry.course.enrollment?.state === "PENDING_APPROVAL" ||
              entry.course.enrollment?.state === "PENDING_ACCEPTANCE" ? (
                <div
                  className="primelxp-lo-state primelxp-pending"
                  id={`lo-state-${entry.courseName}`}
                  data-automationid={`lo-state-${entry.courseName}`}
                >
                  <div className="pending-indicator"></div>
                  {GetTranslation("cw.session.pending")}
                </div>
              ) : (
                <div
                  className="primelxp-lo-state primelxp-lo-courses-type primelxp-enrolled"
                  id={`lo-state-${entry.courseName}`}
                  data-automationid={`lo-state-${entry.courseName}`}
                >
                  <div className="enrolled-indicator"></div>
                  {GetTranslation("cw.session.enrolled")}
                </div>
              )
            ) : (
              <div
                className="primelxp-lo-session-type"
                title={
                  entry.courseType === "VC"
                    ? GetTranslation("cw.lo.session.type.vc", true)
                    : GetTranslation("cw.lo.session.type.cr", true)
                }
              >
                <label className="primelxp-lo-courses-type">
                  {entry.courseType === "VC"
                    ? TransformToUpperCase(
                        GetTranslation("cw.lo.session.type.vc", true),
                        locale
                      )
                    : TransformToUpperCase(
                        GetTranslation("cw.lo.session.type.cr", true),
                        locale
                      )}
                </label>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  function generateDetailView(
    entriesForDate: Array<Record<string, unknown>>,
    day: number
  ) {
    const detailViewTemplate = [];

    if (!entriesForDate.length) {
      detailViewTemplate.push(emptyCalendar());
    }

    entriesForDate.forEach((entry: any) => {
      const loDetailClass = ""; // need to check
      detailViewTemplate.push(
        <DetailView
          entry={entry}
          handleClickOnSessions={handleClickOnSessions}
        />
      );
    });

    if (detailViewTemplate.length >= 4) {
      detailViewTemplate.push(
        <div
          style={{
            position: "sticky",
            zIndex: "1",
            bottom: "0",
            background:
              "linear-gradient(180deg, rgba(255, 255, 255, 0.00) 0%, rgba(255, 255, 255, 0.79) 84.5%)",
            height: "15px",
          }}
        ></div>
      );
    }

    // bug - month changes
    setDetailViewTemplate(detailViewTemplate);
    setDetailViewTitleMonth(months[month]);
    setDetailViewTitleDay(day);
    setDetailViewTitleYear(year);
  }

  async function showSingleCalendarDetailView(event: any) {
    const eventCopy = { ...event };
    setSingleCalendarView(CALENDAR_VIEWS.SESSIONS);
    setCalendarViewEvent(eventCopy);
  }
  useEffect(() => {
    if (calendarViewEvent) {
      showDetailView(calendarViewEvent);
    }
  }, [calendarViewEvent]);
  async function generateNextMonth(focusDates = false): Promise<void> {
    let yearCopy = year;
    let monthCopy = month;
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
      yearCopy++;
    } else {
      setMonth(month + 1);
      monthCopy++;
    }
    await generateMonthFor(yearCopy, monthCopy, focusDates);
  }

  async function generatePreviousMonth(focusDates = false): Promise<void> {
    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
    await generateMonthFor(year, month, focusDates);
  }
  async function getData() {
    const userResponse = await getALMUser();
    const userId = userResponse?.user?.id;
    const calendardata = await getCPrimeCalendarData(userId!);
    const locations = await getCities();
    setCpCalendarData(processCalendarData(calendardata));
    setLocations(locations);
  }

  // Rest of your code
  useEffect(() => {
    // if (!config) return;
    getData();
    const todaysDate = new Date().getDate();
    generateDetailView(
      sessionsForTheCurrentMonth[todaysDate]
        ? sessionsForTheCurrentMonth[todaysDate]
        : [],
      todaysDate
    );
  }, [allCalenderSession?.length]);

  useEffect(() => {
    const sessionsForTheCurrentMonthLoc: any = getCPrimeCalendarDataForMonth(
      year,
      month
    );
    if (singleCalendarView) {
      generateMonthFor(year, month);
    }
    generateDetailView(
      sessionsForTheCurrentMonthLoc[detailViewTitleDay]
        ? sessionsForTheCurrentMonthLoc[detailViewTitleDay]
        : [],
      detailViewTitleDay
    );
  }, [cpCalendarData, month]);

  useEffect(() => {
    generateMonthFor(year, month);
    // generate detail view
  }, [month, year]);

  function handleFilterClick(view: any) {
    if (isSingleCalender) {
      setSingleCalendarView(view);
      return;
    }
    setDoubleCalendarView(view);
  }

  //   const keyDownBind = (event:any ) => keydown(event);

  //const isSingleCalender = noOfCards === 1;
  const handleApplyFilterClick = () => {
    const allSessions = allCalenderSession;
    let filtredSessions: any[] = [];
    if (allSessions) {
      filtredSessions = allCalenderSession;
    }
    if (selectedCities.size !== 0) {
      filtredSessions = filtredSessions.filter((session: PrimeUserCalendar) => {
        return selectedCities.has(session?.room?.city);
      });
    }
    if (viewEnrolledSessionsOnly) {
      filtredSessions = filtredSessions.filter((session: PrimeUserCalendar) => {
        return session.enrolled && session.enrolledToCourseInstance;
      });
    }
    setCpCalendarData(getFormatedSession(filtredSessions));
    // getData();
    handleFilterClick(CALENDAR_VIEWS.CALENDAR);
  };

  const viewEnrolledSessionChange = () => {
    setViewEnrolledSessionsOnly(!viewEnrolledSessionsOnly); //change to not of prevState
  };

  const emptyCalendar = () => {
    return (
      <div className={styles.primelxpCalendarEmptyBody}>
        <div className={styles.primelxpCalendarEmptyBodyIcon}>
          {EMPTY_STATE_CARD()}
        </div>
        <div
          className={styles.primelxpCalendarEmptyBodyString}
          data-automationid="primelxp-calendar-nosessions"
        >
          {GetTranslation("cw.empty.detail.message")}
        </div>
      </div>
    );
  };
  function renderCalendarView(
    containerWidth: string,
    calendarBodyExtraClass = ""
  ) {
    return (
      <div
        className="primelxp-calendar-container"
        style={{ width: containerWidth }}
      >
        <div
          id="id-calendar-header-title"
          data-automationid="id-calendar-header-title"
          role="heading"
          aria-level={2}
          className="primelxp-sr-only"
          aria-label={GetTranslation("cw.aria.label.calendar.body")}
        ></div>
        {/* <div > */}
        <h2 className="primelxp-calendar-header" role="presentation">
          <button
            tabIndex={0}
            aria-label={GetTranslation("cw.aria.label.pre.month")}
            onClick={() => generatePreviousMonth(true)}
            id="calendar-previous-month"
            data-automationid="calendar-previous-month"
          >
            <div className="primelxp-calendar-left-arrow"></div>
          </button>
          <div
            className="primelxp-calendar-header-title"
            title={`${GetTranslationsReplaced("cw.calendar.view.title", {
              month: months[month],
              year: year,
            })}`}
          >
            {GetTranslationsReplaced("cw.calendar.view.title", {
              month: months[month],
              year: year,
            })}
          </div>
          <button
            tabIndex={0}
            aria-label={GetTranslation("cw.aria.label.next.month")}
            onClick={() => generateNextMonth(true)}
            id="calendar-next-month"
            data-automationid="calendar-next-month"
          >
            <div className="primelxp-calendar-right-arrow"></div>
          </button>
        </h2>

        <table className="primelxp-calendar-body " role="grid">
          <thead className="primelxp-calendar-weeks-container">
            {dayOfWeek.map((day) => (
              <th
                scope="col"
                className={styles.primelxpCalendarWeeks}
                key={day}
              >
                {day}
              </th>
            ))}
          </thead>
          <tbody className="primelxp-calendar-days-container">
            {daysTemplate}
          </tbody>
        </table>
        {/* </div> */}
        <div className="primelxp-calendar-session-filter primelxp-p-x-20">
          <button
            className="primelxp-filter-btn"
            tabIndex={0}
            aria-label={GetTranslation("cw.filter.session")}
            onClick={() => handleFilterClick(CALENDAR_VIEWS.FILTER)}
            id="calendar-filter-sessions"
            data-automationid="calendar-filter-sessions"
          >
            <span
              className={`primelxp-filter-icon ${
                isFilterApplied ? "primelxp-dot" : ""
              }`}
            >
              {FILTER_ICON()}
            </span>
            {GetTranslation("cw.filter.session")}
          </button>
        </div>
      </div>
    );
  }
  function renderSessionsListView(containerWidth: "100%" | "50%") {
    return (
      <div
        className="primelxp-calendar-detail-container primelxp-p-x-20"
        style={{ width: containerWidth }}
        id={`${detailViewTitleMonth}_${detailViewTitleDay}_${detailViewTitleYear}`}
        data-automationid={`${detailViewTitleMonth}_${detailViewTitleDay}_${detailViewTitleYear}`}
      >
        <div
          role="none"
          className="primelxp-sr-only"
          aria-label={GetTranslation(
            "cw.aria.label.instruction.to.enter.tooltip.detail.body"
          )}
        ></div>
        <div className="primelxp-calendar-detail-header">
          {isSingleCalender ? (
            <button
              tabIndex={0}
              className="primelxp-lo-link"
              aria-label={GetTranslation("cw.aria.label.pre.month")}
              onClick={() => handleSessionsListBack()}
              id="calendar-previous-month"
              data-automationid="calendar-previous-month"
            >
              <div className="primelxp-calendar-left-arrow"></div>
            </button>
          ) : (
            ""
          )}
          <div
            className="primelxp-calendar-detail-header-title"
            title={GetTranslationsReplaced("cw.detail.view.date.title", {
              month: detailViewTitleMonth,
              day: detailViewTitleDay,
              year: detailViewTitleYear,
            })}
          >
            <time>
              {GetTranslationsReplaced("cw.detail.view.date.title", {
                month: detailViewTitleMonth,
                day: detailViewTitleDay,
                year: detailViewTitleYear,
              })}
            </time>
          </div>
        </div>
        <div
          className="primelxp-calendar-detail-body"
          aria-label={GetTranslation("text.calendar.planned.sessions")}
          role="list"
        >
          {detailViewTemplate}
        </div>
        <div
          role="none"
          className="primelxp-sr-only"
          aria-label={GetTranslation(
            "cw.aria.label.instruction.to.leave.tooltip.detail.body"
          )}
        ></div>
      </div>
    );
  }
  function handleSessionsListBack() {
    setSingleCalendarView(CALENDAR_VIEWS.CALENDAR);
  }

  // //review this function
  // function goToSessionsView(){
  //   let noCities:any = new Set()
  //   //restore previous state
  //   setViewEnrolledSessionsOnly(prevState=>prevState);
  //   handleFilterClick(CALENDAR_VIEWS.CALENDAR);
  // }

  function renderFilterView() {
    return (
      <div
        className="primelxp-calendar-filter-container primelxp-p-x-20"
        style={{ width: "100%" }}
        id={`${detailViewTitleMonth}_${detailViewTitleDay}_${detailViewTitleYear}`}
        data-automationid={`${detailViewTitleMonth}_${detailViewTitleDay}_${detailViewTitleYear}`}
      >
        <div
          role="none"
          className="primelxp-sr-only"
          aria-label={GetTranslation(
            "cw.aria.label.instruction.to.enter.tooltip.detail.body"
          )}
        ></div>
        <div className="primelxp-calendar-detail-header">
          <span className="primelxp-filter-icon">{FILTER_ICON()}</span>
          <div className="primelxp-calendar-detail-header-title">
            {GetTranslation("cw.filter.session")}
          </div>
        </div>
        <div
          className="primelxp-calendar-detail-body"
          aria-label={GetTranslation("text.calendar.planned.sessions")}
          role="list"
        >
          <div className="primelxp-checkbox-item">
            <input
              type="checkbox"
              id="view-enrolled-only"
              onClick={() => viewEnrolledSessionChange()}
              checked={viewEnrolledSessionsOnly}
            />
            <label htmlFor="view-enrolled-only">
              {GetTranslation("cw.filter.viewEnrolledSessionOnly")}
            </label>
          </div>
          <div className="primelxp-horizontal-separator"></div>
          {locations.length > 0 ? (
            <div>
              <div className="primelxp-filter-location-list">
                {GetTranslation("cw.filter.trainingLocations")}
              </div>
              <div>
                {locations.map((location) => (
                  <div className="primelxp-checkbox-item" key={location}>
                    <input
                      type="checkbox"
                      id={location}
                      checked={selectedCities?.has(location)}
                      onClick={() => toggleCitySelection(location)}
                    />
                    <label
                      className="primelxp-overflow-ellipsis"
                      title={location}
                      htmlFor={location}
                    >
                      {location}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            ""
          )}
        </div>
        <div className="primelxp-calendar-session-filter">
          <button
            className="primelxp-filter-apply"
            tabIndex={0}
            aria-label={GetTranslation("cw.filter.apply")}
            onClick={() => handleApplyFilterClick()}
            id="calendar-apply-filter"
            data-automationid="calendar-apply-filter"
          >
            {GetTranslation("cw.filter.apply")}
            {/* <span className="primelxp-calendar-right-arrow"></span> */}
          </button>
        </div>
        <div
          role="none"
          className="primelxp-sr-only"
          aria-label={GetTranslation(
            "cw.aria.label.instruction.to.leave.tooltip.detail.body"
          )}
        ></div>
      </div>
    );
  }

  function renderSingleViewCalendar() {
    let viewToRender = <div></div>;

    switch (singleCalendarView) {
      case CALENDAR_VIEWS.CALENDAR:
        viewToRender = renderCalendarView(
          `100%`,
          "primelxp-calendar-body-single"
        );
        break;
      case CALENDAR_VIEWS.FILTER:
        viewToRender = renderFilterView();
        break;
      case CALENDAR_VIEWS.SESSIONS:
        viewToRender = renderSessionsListView(`100%`);
        break;
    }
    return (
      <section
        className="primelxp-calendar-widget"
        role="complementary"
        aria-labelledby="id-calendar-header-title"
        style={{
          width: `${SINGLE_CARD_WIDTH}`,
          height: `${CARD_HEIGHT_INCLUDING_PADDING}px`,
        }} 
      >
        {viewToRender}
      </section>
    );
  }
  function renderDoubleViewCalendar() {
    let viewToRender = <div></div>;

    switch (doubleCalendarView) {
      case CALENDAR_VIEWS.CALENDAR:
        viewToRender = (
          <>
            {renderCalendarView("50%")}
            <div role="separator" className="primelxp-separator"></div>
            {renderSessionsListView("50%")}
          </>
        );
        break;
      case CALENDAR_VIEWS.FILTER:
        viewToRender = renderFilterView();
        break;
    }
    return (
      <section
        className="primelxp-calendar-widget"
        role="complementary"
        aria-labelledby="id-calendar-header-title"
        style={{
          width: `${DOUBLE_CARD_WIDTH}`,
          height: `${CARD_HEIGHT_INCLUDING_PADDING}px`,
        }}
      >
        {viewToRender}
      </section>
    );
  }

  return (
    <div>
      {/* <h1>Hello I am calendar </h1>
      <div className={styles.small}>{CALENDAR_ICON_SVG()}</div>
      <div className={styles.small}>{FILTER_ICON()}</div> */}
      {isSingleCalender
        ? renderSingleViewCalendar()
        : renderDoubleViewCalendar()}
      {/* {emptyCalendar()} */}
    </div>
  );
};

export default CalendarWidget;
