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
  GRID_VIEW,
  ACTIVE_LIST_VIEW,
  LIST_VIEW_ICON,
} from "../../utils/inline_svg";
import ViewList from "@spectrum-icons/workflow/ViewList";
import ClassicGridView from "@spectrum-icons/workflow/ClassicGridView";
import { PrimeTrainingCard } from "../Catalog/PrimeTrainingCard";
import { PrimeTrainingList } from "../Catalog/PrimeTrainingList";
import { useIntl } from "react-intl";
import { useAccount, useProfile } from "../../hooks";
import icon from "../../assets/images/back.svg";
import { useAuthor } from "../../hooks/author";
import { getALMConfig, getALMObject, getPathParams } from "../../utils/global";
import { PrimeTrainingCardV2 } from "../Catalog/PrimeTrainingCardV2";
import {
  showProgressBar,
  showSkills,
} from "../Widgets/ALMPrimeStrip/ALMPrimeStrip.helper";
import { GetTranslation } from "../../utils/translationService";
import { PrimeLearningObject } from "../../models";

const PrimeAuthorPage = (props: any) => {
  const config = getALMConfig();
  let authorPath = config.authorPath;

  let pathParams = getPathParams(authorPath, [AUTHOR_ID_STR]);
  let authorId = pathParams[AUTHOR_ID_STR];
  const {
    trainings,
    totalTrainings,
    hasMoreItems,
    enrollmentHandler,
    updateLearningObject,
    loadMoreTraining,
  } = useAuthor(authorId);
  const { account } = useAccount();
  const { formatMessage } = useIntl();
  const { profileAttributes } = useProfile();
  const { user } = profileAttributes;
  const alm = getALMObject();
  const setInitialView = () => {
    return getALMObject().storage.getItem("CARD_VIEW") || TILE_VIEW;
  };

  const isListView = () => {
    return view === LIST_VIEW;
  };
  const handleLoEnrollment = async (loId: string, loInstanceId: string) => {
    return enrollmentHandler && (await enrollmentHandler(loId, loInstanceId));
  };
  const [view, setView] = useState(setInitialView());

  const showProgressBar = (training: PrimeLearningObject) => {
    return !!training.enrollment;
  };
  const navigateToLOPage = (trainingId: string) => {
    alm.navigateToTrainingOverviewPage(trainingId);
  };
  const setCatalogView = (view: string) => {
    setView(view);
    getALMObject().storage.setItem("CARD_VIEW", view);
  };
  const handleClick = () => {
    if (isListView()) {
      setCatalogView("TILE_VIEW");
    } else {
      setCatalogView("LIST_VIEW");
    }
  };
  const ToggleView = () => {
    return (
      <div>
        {isListView() ? (
          <>
            <button className={styles.viewButton} onClick={handleClick}>
              {ACTIVE_GRID_VIEW()}
            </button>
            {LIST_VIEW_ICON()}
          </>
        ) : (
          <>
            {GRID_VIEW()}
            <button className={styles.viewButton} onClick={handleClick}>
              {ACTIVE_LIST_VIEW()}
            </button>
          </>
        )}
      </div>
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
          <PrimeTrainingList
            training={training}
            key={training.id}
          ></PrimeTrainingList>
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
                handleLoNameClick={() => navigateToLOPage(training.id)}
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
            <img className={styles.avatar} src={user.avatarUrl} alt="" />
          </div>
          <div className={styles.about} data-automationid="trainings-note">
            <span className={styles.trainingText}>
              {GetTranslation("alm.author.trainings.note", true)}
            </span>
            <span className={styles.authorName} data-automation={user.name}>
              {user.name}
            </span>
          </div>
        </div>
        <div className={styles.catalogContainer}>
          <div className={styles.actionsContainer}>
            <div
              className={styles.left}
              data-automationid="total-trainings-by-author"
            >
              {formatMessage(
                { id: "alm.author.trainings" },
                { x: totalTrainings }
              )}
            </div>
            <div className={styles.right}>
              <div className={styles.sort}>
                {formatMessage({ id: "alm.author.sortBy" })}
              </div>
              <div className={styles.picker}>
                <Picker
                  defaultSelectedKey={formatMessage({
                    id: "alm.author.sort.recentlyPublished",
                  })}
                  UNSAFE_className={styles.pick}
                >
                  <Item
                    key={formatMessage({
                      id: "alm.author.sort.recentlyPublished",
                    })}
                  >
                    {formatMessage({ id: "alm.author.sort.recentlyPublished" })}
                  </Item>
                  <Item
                    key={formatMessage({
                      id: "alm.author.sort.nameAZ",
                    })}
                  >
                    {formatMessage({ id: "alm.author.sort.nameAZ" })}
                  </Item>
                  <Item
                    key={formatMessage({
                      id: "alm.author.sort.nameZA",
                    })}
                  >
                    {formatMessage({ id: "alm.author.sort.nameZA" })}
                  </Item>
                </Picker>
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
