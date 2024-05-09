/***
 *
 * Please Do not use this Component.
 */
import { Item, Picker, Provider, lightTheme } from "@adobe/react-spectrum";
import styles from "./PrimeAuthorPage.module.css";
import { useCallback, useRef, useState } from "react";
import {
  TILE_VIEW,
  LIST_VIEW,
  AUTHOR_ID_STR,
  IS_LEGACY_AUTHOR,
  AUTHOR_NAME,
  INTERNAL_STR,
  EXTERNAL_STR,
} from "../../utils/constants";
import {
  ACTIVE_GRID_VIEW,
  GRID_VIEW_ICON,
  ACTIVE_LIST_VIEW,
  LIST_VIEW_ICON,
  DEFAULT_USER_SVG,
} from "../../utils/inline_svg";
import { PrimeTrainingList } from "../Catalog/PrimeTrainingList";
import { useIntl } from "react-intl";
import { useAccount, useProfile, useLoadMore } from "../../hooks";
import { BACK_BUTTON_ICON } from "../../utils/inline_svg";
import { useAuthor } from "../../hooks/author";
import {
  getALMConfig,
  getALMObject,
  getPathParams,
  getQueryParamsFromUrl,
  navigateToLo,
  setTrainingsLayout,
} from "../../utils/global";
import { PrimeTrainingCardV2 } from "../Catalog/PrimeTrainingCardV2";
import { GetTranslation } from "../../utils/translationService";
import { PrimeLearningObject } from "../../models";
import { ALMCustomPicker } from "../Common/ALMCustomPicker";
import { ALMLoader } from "../Common/ALMLoader";
import {
  isLoPriceEnabled,
  launchPlayerHandler,
} from "../Catalog/PrimeTrainingCardV2/PrimeTrainingCardV2.helper";

const PrimeAuthorPage = (props: any) => {
  const config = getALMConfig();
  const authorPath = config.authorPath;

  const pathParams = getPathParams(authorPath, [AUTHOR_ID_STR]);
  const queryParam = getQueryParamsFromUrl();
  const authorId = pathParams[AUTHOR_ID_STR];
  const authorType = queryParam[IS_LEGACY_AUTHOR] ? EXTERNAL_STR : INTERNAL_STR;
  const authorName = queryParam[AUTHOR_NAME];
  const {
    trainings,
    totalTrainings,
    hasMoreItems,
    loadMoreTraining,
    enrollmentHandler,
    updateLearningObject,
    fetchTrainings,
    authorDetails,
  } = useAuthor(authorId, authorType);
  const elementRef = useRef(null);
  useLoadMore({
    items: trainings,
    callback: loadMoreTraining,
    elementRef,
  });
  const { account } = useAccount();
  const { formatMessage } = useIntl();
  const alm = getALMObject();
  const setInitialView = () => {
    return getALMObject().storage.getItem(TILE_VIEW) || TILE_VIEW;
  };
  const isAuthorExternal = authorType === EXTERNAL_STR;
  const isListView = () => {
    return view === LIST_VIEW;
  };
  const handleLoEnrollment = async (loId: string, loInstanceId: string) => {
    return enrollmentHandler && (await enrollmentHandler(loId, loInstanceId));
  };
  const [view, setView] = useState(setInitialView());

  const navigateToLOPage = (training: PrimeLearningObject) => {
    navigateToLo(training);
  };
  const setCatalogView = (view: string) => {
    setView(view);
    getALMObject().storage.setItem(TILE_VIEW, view);
  };
  const sortByDropdown = [
    { id: "-date", name: GetTranslation("alm.picker.sort.recentlyPublished") },
    { id: "name", name: GetTranslation("alm.picker.sort.nameAZ") },
    { id: "-name", name: GetTranslation("alm.picker.sort.nameZA") },
  ];
  const handleOptionSelected = (selectedOption: string) => {
    fetchTrainings(selectedOption);
  };
  const ToggleView = () => {
    return (
      <>
        {isListView() ? (
          <>
            <button
              className={styles.viewButton}
              onClick={() => setTrainingsLayout(TILE_VIEW, setView)}
            >
              {GRID_VIEW_ICON()}
            </button>
            {ACTIVE_LIST_VIEW()}
          </>
        ) : (
          <>
            {ACTIVE_GRID_VIEW()}
            <button
              className={styles.viewButton}
              onClick={() => setTrainingsLayout(LIST_VIEW, setView)}
            >
              {LIST_VIEW_ICON()}
            </button>
          </>
        )}
      </>
    );
  };

  const lastElementOfTrainingList = trainings ? trainings.length - 1 : -1;

  const listHtml = trainings?.length ? (
    <ul
      className={
        isListView() ? styles.primeTrainingsList : styles.primeTrainingsCards
      }
    >
      {isListView() && <hr className={styles.primeVerticalSeparator}></hr>}
      {trainings?.map((training: PrimeLearningObject, index: number) =>
        isListView() ? (
          <>
            <li key={training.id}>
              <PrimeTrainingList
                training={training}
                key={training.id}
              ></PrimeTrainingList>
            </li>
            {index != lastElementOfTrainingList && <hr />}
          </>
        ) : (
          <li key={training.id}>
            <div className={styles.loCard}>
              <PrimeTrainingCardV2
                training={training}
                key={training.id}
                account={account}
                user={authorDetails}
                showProgressBar={!!training?.enrollment}
                showSkills={true}
                showPrice={isLoPriceEnabled(training, account)}
                showRating={true}
                showActionButton={true}
                showRecommendedReason={true}
                handleLoEnrollment={handleLoEnrollment}
                updateLearningObject={updateLearningObject}
                handlePlayerLaunch={launchPlayerHandler}
                handleLoNameClick={() => navigateToLOPage(training)}
              ></PrimeTrainingCardV2>
            </div>
          </li>
        )
      )}
    </ul>
  ) : (
    <p className={styles.noResults}>
      {formatMessage({ id: "alm.catalog.no.result" })}
    </p>
  );
  const getAuthorImage = () => {
    if (isAuthorExternal) {
      return (
        <span className={styles.avatar} data-automationid="default-avatar">
          {DEFAULT_USER_SVG()}
        </span>
      );
    }
    return (
      <img
        className={styles.avatar}
        src={authorDetails.avatarUrl}
        alt={GetTranslation("author.Avatar.text")}
      />
    );
  };
  const getAuthorName = useCallback(() => {
    if (isAuthorExternal) {
      return authorName;
    }
    return authorDetails.name;
  }, [authorDetails, authorType]);
  return (
    <Provider theme={lightTheme} colorScheme="light">
      <div className={styles.pageContainer}>
        <div className={styles.authorBox}>
          <div className={styles.back} data-automationid="back-button">
            <button
              className={styles.btn}
              onClick={() => window.history.back()}
              data-automationid="Back-Button"
            >
              <div
                className={styles.backIcon}
                aria-label={GetTranslation("cpw.back.button.aria.label")}
              >
                {BACK_BUTTON_ICON()}
              </div>
              {formatMessage({ id: "alm.author.back.label" })}
            </button>
          </div>
          <div
            className={styles.authorDetails}
            data-automationid="author-details"
          >
            {getAuthorImage()}
          </div>
          <div className={styles.about} data-automationid="trainings-note">
            <span className={styles.allLearningsHeader}>
              {GetTranslation("alm.author.trainings.note", true)}
            </span>
            <span
              className={styles.authorName}
              data-automationid={getAuthorName()}
            >
              {getAuthorName()}
            </span>
          </div>
        </div>
        <div className={styles.authorLoContainer}>
          <div className={styles.actionsContainer}>
            <div
              className={styles.totalTrainingsDetails}
              data-automationid="total-trainings-by-author"
            >
              {formatMessage(
                { id: "alm.author.trainings" },
                { x: totalTrainings }
              )}
            </div>
            <div className={styles.right}>
              <div>{formatMessage({ id: "alm.picker.sortBy" })}</div>
              <div className={styles.picker}>
                <ALMCustomPicker
                  options={sortByDropdown}
                  onOptionSelected={handleOptionSelected}
                  defaultSelectedOptionId={sortByDropdown[0].id}
                />
              </div>
              <div className={styles.toggle}>
                <ToggleView />
              </div>
            </div>
          </div>
          <div className={styles.top}>
            <div>
              {listHtml}
              <div
                ref={elementRef}
                id="load-more-trainings"
                data-automationid="loadMoreTrainingsLoader"
              >
                {hasMoreItems ? <ALMLoader classes={styles.loader} /> : ""}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Provider>
  );
};

export default PrimeAuthorPage;
