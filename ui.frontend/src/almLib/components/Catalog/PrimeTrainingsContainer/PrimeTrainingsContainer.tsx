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
import { useRef, useState } from "react";
import { useIntl } from "react-intl";
import {
  PrimeAccount,
  PrimeLearningObject,
  PrimeUser,
} from "../../../models/PrimeModels";
import {
  CARD_VIEW,
  JOBAID,
  LIST_VIEW,
  TILE_VIEW,
} from "../../../utils/constants";

import { PrimeTrainingList } from "../PrimeTrainingList";
import ViewList from "@spectrum-icons/workflow/ViewList";
import ClassicGridView from "@spectrum-icons/workflow/ClassicGridView";

import styles from "./PrimeTrainingsContainer.module.css";
import { getALMObject, setTrainingsLayout } from "../../../utils/global";
import PrimeTrainingCard from "../PrimeTrainingCard/PrimeTrainingCard";
import {
  showAuthorInfo,
  showRating,
} from "../../Widgets/ALMPrimeStrip/ALMPrimeStrip.helper";
import { PrimeTrainingCardV2 } from "../PrimeTrainingCardV2";
import { useTrainingPage } from "../../../hooks/catalog/useTrainingPage";
import { enrollTraining, getTraining } from "../../../utils/lo-utils";
import { useCatalog, useLoadMore, useTrainingCard } from "../../../hooks";
import {
  getLoViewRefLink,
  handleLinkCLick,
  launchPlayerHandler,
  openJobAid,
} from "../PrimeTrainingCardV2/PrimeTrainingCardV2.helper";
import { SendLinkEvent } from "../../../utils/widgets/base/EventHandlingBase";
import { ALMLoader } from "../../Common/ALMLoader";
import { getActiveInstances } from "../../../utils/catalog";

const PrimeTrainingsContainer: React.FC<{
  trainings: PrimeLearningObject[] | null;
  loadMoreTraining: () => void;
  hasMoreItems: boolean;
  guest?: boolean;
  signUpURL?: string;
  almDomain?: string;
  user: PrimeUser;
  account: PrimeAccount;
}> = ({
  trainings,
  loadMoreTraining,
  hasMoreItems,
  guest,
  signUpURL,
  almDomain,
  user,
  account,
}) => {
  const { formatMessage } = useIntl();
  const { enrollmentHandler, updateLearningObject } = useCatalog();
  const loadMoreTrainingsRef = useRef(null);
  useLoadMore({
    items: trainings,
    callback: loadMoreTraining,
    loadMoreTrainingsRef,
  });

  const setInitialView = () => {
    return getALMObject().storage.getItem(CARD_VIEW) || TILE_VIEW;
  };
  const isListView = () => {
    return view === LIST_VIEW;
  };
  const [view, setView] = useState(setInitialView());

  const handleLoEnrollment = async (loId: string, loInstanceId: string) => {
    return enrollmentHandler && (await enrollmentHandler(loId, loInstanceId));
  };

  const handleLoNameClick = (
    training: PrimeLearningObject,
    resourceLocation?: string
  ) => {
    if (training.loType === JOBAID) {
      openJobAid(training, resourceLocation);
      return;
    }
    handleLinkClick(training);
  };

  const handleLinkClick = (training: PrimeLearningObject) => {
    const activeInstances = getActiveInstances(training);
    if (!activeInstances || activeInstances?.length === 1) {
      getALMObject().navigateToTrainingOverviewPage(training.id);
    } else {
      getALMObject().navigateToInstancePage(training.id);
    }
  };

  const handleActionClick = (training: PrimeLearningObject) => {
    handleLinkClick(training);
  };

  const listHtml = trainings?.length ? (
    <ul
      className={
        isListView() ? styles.primeTrainingsList : styles.primeTrainingsCards
      }
      data-automationid={isListView() ? "trainingsList" : "trainingsCard"}
    >
      {trainings?.map((training) =>
        isListView() ? (
          <PrimeTrainingList
            training={training}
            key={training.id}
            guest={guest}
            signUpURL={signUpURL}
            almDomain={almDomain}
          ></PrimeTrainingList>
        ) : (
          <PrimeTrainingCardV2
            training={training}
            account={account!}
            user={user!}
            signUpURL={signUpURL}
            almDomain={almDomain}
            showRating={showRating(training, account!)}
            showProgressBar={!!training?.enrollment}
            showSkills={true}
            showEffectivenessIndex={true}
            showAuthorInfo={showAuthorInfo(training)}
            handleLoEnrollment={handleLoEnrollment}
            handleActionClick={handleActionClick}
            updateLearningObject={updateLearningObject}
            handlePlayerLaunch={launchPlayerHandler}
            handleLoNameClick={handleLoNameClick}
          ></PrimeTrainingCardV2>
          //  <PrimeTrainingCard
          //   training={training}
          //  key={training.id}
          //   guest={guest}
          //   signUpURL={signUpURL}
          //   almDomain={almDomain}

          // ></PrimeTrainingCard>
        )
      )}
    </ul>
  ) : (
    <p
      className={styles.noResults}
      aria-live="polite"
      data-automationid="noSearchResults"
    >
      {formatMessage({ id: "alm.catalog.no.result" })}
    </p>
  );

  return (
    <>
      {/* will be changed */}
      {isListView() && (
        <div
          className={styles.viewButton}
          onClick={() => setTrainingsLayout(TILE_VIEW, setView)}
          data-automationid="trainingsTileView"
        >
          <ClassicGridView />
        </div>
      )}
      {!isListView() && (
        <div
          className={styles.viewButton}
          onClick={() => setTrainingsLayout(LIST_VIEW, setView)}
          data-automationid="trainingsListView"
        >
          <ViewList />
        </div>
      )}

      <div
        className={styles.primeTrainingsContainer}
        data-automationid="trainingsContainer"
      >
        {isListView() && <hr className={styles.primeVerticalSeparator}></hr>}
        {listHtml}
        <div
          ref={loadMoreTrainingsRef}
          id="load-more-trainings"
          data-automationid="loadMoreTrainingsLoader"
        >
          {hasMoreItems ? <ALMLoader classes={styles.loader} /> : ""}
        </div>
      </div>
    </>
  );
};

export default PrimeTrainingsContainer;
