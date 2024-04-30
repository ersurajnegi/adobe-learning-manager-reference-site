/***
 *
 * Please Do not use this Component.
 */
import { Item, Picker, Provider, lightTheme } from "@adobe/react-spectrum";
import styles from "./PrimeAuthorPage.module.css";
import { useState } from "react";
import { TILE_VIEW, LIST_VIEW, AUTHOR_ID_STR } from "../../utils/constants";
import {
  ACTIVE_GRID_VIEW,
  GRID_VIEW_ICON,
  ACTIVE_LIST_VIEW,
  LIST_VIEW_ICON,
} from "../../utils/inline_svg";
import { PrimeTrainingList } from "../Catalog/PrimeTrainingList";
import { useIntl } from "react-intl";
import { useAccount, useProfile } from "../../hooks";
import icon from "../../assets/images/back.svg";
import { useAuthor } from "../../hooks/author";
import {
  getALMConfig,
  getALMObject,
  getPathParams,
  setTrainingsLayout,
} from "../../utils/global";
import { PrimeTrainingCardV2 } from "../Catalog/PrimeTrainingCardV2";
import { GetTranslation } from "../../utils/translationService";
import { PrimeLearningObject } from "../../models";
import { ALMCustomPicker } from "../Common/ALMCustomPicker";
import { showProgressBar } from "../Widgets/ALMPrimeStrip/ALMPrimeStrip.helper";

const PrimeAuthorPage = (props: any) => {
  const config = getALMConfig();
  const authorPath = config.authorPath;

  const pathParams = getPathParams(authorPath, [AUTHOR_ID_STR]);
  const authorId = pathParams[AUTHOR_ID_STR];
  const {
    trainings,
    totalTrainings,
    hasMoreItems,
    enrollmentHandler,
    updateLearningObject,
    loadMoreTraining,
    fetchTrainings,
  } = useAuthor(authorId);
  const { account } = useAccount();
  const { formatMessage } = useIntl();
  const { profileAttributes } = useProfile();
  const { user } = profileAttributes;
  const alm = getALMObject();
  const setInitialView = () => {
    return getALMObject().storage.getItem(TILE_VIEW) || TILE_VIEW;
  };

  const isListView = () => {
    return view === LIST_VIEW;
  };
  const handleLoEnrollment = async (loId: string, loInstanceId: string) => {
    return enrollmentHandler && (await enrollmentHandler(loId, loInstanceId));
  };
  const [view, setView] = useState(setInitialView());

  const navigateToLOPage = (training: PrimeLearningObject) => {
    alm.navigateToTrainingOverviewPage(training.id);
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
              {ACTIVE_GRID_VIEW()}
            </button>
            {LIST_VIEW_ICON()}
          </>
        ) : (
          <>
            {GRID_VIEW_ICON()}
            <button
              className={styles.viewButton}
              onClick={() => setTrainingsLayout(LIST_VIEW, setView)}
            >
              {ACTIVE_LIST_VIEW()}
            </button>
          </>
        )}
      </>
    );
  };

  const listHtml = trainings?.length ? (
    <ul
      className={
        isListView() ? styles.primeTrainingsList : styles.primeTrainingsCards
      }
    >
      {isListView() && <hr className={styles.primeVerticalSeparator}></hr>}
      {trainings?.map((training) =>
        isListView() ? (
          <li key={training.id}>
            <PrimeTrainingList
              training={training}
              key={training.id}
            ></PrimeTrainingList>
          </li>
        ) : (
          <li key={training.id}>
            <div className={styles.loCard}>
              <PrimeTrainingCardV2
                training={training}
                key={training.id}
                account={account}
                user={user}
                showProgressBar={showProgressBar(training)}
                showSkills={true}
                showRating={true}
                showActionButton={false}
                showRecommendedReason={true}
                handleLoEnrollment={handleLoEnrollment}
                updateLearningObject={updateLearningObject}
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

  return (
    <Provider theme={lightTheme} colorScheme="light">
      <div className={styles.dashboard}>
        <div className={styles.authorBox}>
          <div className={styles.back} data-automationid="back-button">
            <button
              className={styles.btn}
              onClick={() => window.history.back()}
            >
              <img src={icon} className={styles.backIcon} alt="" />
              {formatMessage({ id: "alm.author.back.label" })}
            </button>
          </div>
          <div
            className={styles.authorDetails}
            data-automationid="author-details"
          >
            <img
              className={styles.avatar}
              src={user.avatarUrl}
              alt="author-avatar"
            />
          </div>
          <div className={styles.about} data-automationid="trainings-note">
            <span className={styles.allLearningsHeader}>
              {GetTranslation("alm.author.trainings.note", true)}
            </span>
            <span className={styles.authorName} data-automationid={user.name}>
              {user.name}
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
              <div className={styles.sort}>
                {formatMessage({ id: "alm.picker.sortBy" })}
              </div>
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
                id="load-more-trainings"
                className={styles.loadMoreContainer}
              >
                {hasMoreItems ? (
                  <button
                    onClick={loadMoreTraining}
                    className="almButton secondary"
                  >
                    {formatMessage({ id: "alm.community.loadMore" })}
                  </button>
                ) : (
                  ""
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Provider>
  );
};

export default PrimeAuthorPage;
