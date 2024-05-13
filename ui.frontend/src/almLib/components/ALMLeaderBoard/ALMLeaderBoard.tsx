import React from "react";
import {
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeUser,
} from "../../models";
import { useLeaderBoard } from "../../hooks/lpLeaderBoard";
import styles from "./ALMLeaderBoard.module.css";
import {
  GetTranslation,
  GetTranslationReplaced,
  GetTranslationsReplaced,
} from "../../utils/translationService";
import ChevronDown from "@spectrum-icons/workflow/ChevronDown";
import ChevronUp from "@spectrum-icons/workflow/ChevronUp";
import { useCallback, useEffect, useState } from "react";
import ALMLeaderBoardItem from "./ALMLeaderBoardItem";
import {
  NONE,
  ALL_LEARNERS,
  TOP_LEARNERS,
  LEARNING_PROGRAM,
  EARLY_COMPLETION,
  BETTER_ASSESSMENT,
  COMPREHENSIVE_LEARNER,
} from "../../utils/constants";
import { checkIsEnrolled } from "../../utils/overview";
import { getEnrollment } from "../../utils/hooks";
import { useConfirmationAlert } from "../../common/Alert/useConfirmationAlert";
import { useIntl } from "react-intl";
import e from "express";
import { AlmModalDialog } from "../Common/AlmModalDialog";

const PrimeLoLeaderBoard: React.FC<{
  training: PrimeLearningObject;
  trainingInstanceId: PrimeLearningObjectInstance;
}> = (props) => {
  const { training, trainingInstanceId } = props;
  const { leaderBoardList, currentUser, gamificationRules } = useLeaderBoard(
    training,
    trainingInstanceId
  );
  const [isCollapsed, setIsCollapsed] = useState(false);
  const learnerLeaderBoard = GetTranslation("alm.lp.leaderboard", true);
  const [learnersDisplay, setLearnersDisplay] = useState("none");
  const [leaderBoardUserList, setLeaderBoardUserList] = useState(
    [] as PrimeUser[]
  );
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [showSeeAll, setShowSeeAll] = useState(false);
  const toggle = () => {
    setIsCollapsed((prevState) => !prevState);
  };
  const getCollapseOrExpandImage = () => {
    return isCollapsed ? <ChevronDown size="S" /> : <ChevronUp size="S" />;
  };

  const isCurrentUserInExistingList = (
    leaderBoardList: PrimeUser[],
    currentUser: PrimeUser
  ) => {
    const isUserInExistingList = leaderBoardList.find(
      (user) => user.id === currentUser.id
    );
    return isUserInExistingList;
  };
  const getTopThreeLearners = (leaderBoardList: PrimeUser[]) => {
    return [...leaderBoardList.slice(0, 3), currentUser];
  };
  useEffect(() => {
    const getLeaderBoardData = () => {
      const isLeaderboardEmpty =
        leaderBoardList.length === 0 || leaderBoardList[0]?.points === 0;
      const isCurrentUserInList = isCurrentUserInExistingList(
        leaderBoardList,
        currentUser
      );
      const learnersDisplayType = isLeaderboardEmpty
        ? NONE
        : isCurrentUserInList
        ? ALL_LEARNERS
        : TOP_LEARNERS;
      const updatedLeaderBoardList = isCurrentUserInList
        ? leaderBoardList
        : getTopThreeLearners(leaderBoardList);

      setLearnersDisplay(learnersDisplayType);
      setLeaderBoardUserList(updatedLeaderBoardList);
    };
    getLeaderBoardData();
  }, [leaderBoardList, currentUser]);

  const getLearnerName = (user: PrimeUser) => {
    if (user.id === currentUser.id) {
      return GetTranslation("alm.leaderboard.text.you");
    }
    return user.name;
  };
  const leaderBoardUserData = () => {
    return leaderBoardUserList.map((user, index) => (
      <div key={user.id}>
        <ALMLeaderBoardItem
          learnerName={getLearnerName(user)}
          learnerPoints={user.points}
          learnerRank={user.rank}
          learnerImageUrl={user.avatarUrl}
          key={user.id}
          previousLearnerRank={
            index > 0 ? leaderBoardUserList[index - 1].rank : null
          }
        />
        {index !== leaderBoardUserList.length - 1 && (
          <div
            className={
              user.rank === leaderBoardUserList[index + 1].rank
                ? styles.smallSeparator
                : styles.seperator
            }
          ></div>
        )}
      </div>
    ));
  };

  const leaderBoardData = useCallback(() => {
    const showNoActivity = GetTranslation(
      "alm.lo.leaderboard.noActivity",
      true
    );
    switch (learnersDisplay) {
      case NONE:
        return <div>{showNoActivity}</div>;
      case ALL_LEARNERS:
      case TOP_LEARNERS:
        return leaderBoardUserData();
    }
  }, [learnersDisplay, leaderBoardUserList, currentUser]);

  const getLeaderBoardStats = () => {
    return (
      <>
        <div className={styles.seperator}></div>
        {leaderBoardData()}
        <div className={styles.seperator}></div>
      </>
    );
  };

  const getRuleData = () => {
    const earlyCompletion = gamificationRules.find(
      (item) => item.name === EARLY_COMPLETION
    );
    const betterAssessment = gamificationRules.find(
      (item) => item.name === BETTER_ASSESSMENT
    );
    const comprehensiveLearner = gamificationRules.find(
      (item) => item.name === COMPREHENSIVE_LEARNER
    );
    const isEarlyCompletionEnabled = earlyCompletion?.enabled;
    const isBetterAssessmentEnabled = betterAssessment?.enabled;
    const isComprehensiveEnabled = comprehensiveLearner?.enabled;
    return (
      <>
        {isEarlyCompletionEnabled && (
          <div className={styles.ruleItem}>
            <div className={styles.ruleHeader}>
              {GetTranslation("lpi.earlyCompletion.title")}
            </div>
            <div className={styles.ruleDetails}>
              {GetTranslationsReplaced(
                "lpi.earlyCompletion.text",
                {
                  count: earlyCompletion?.count || 0,
                  points: earlyCompletion?.points || 0,
                },
                true
              )}
            </div>
          </div>
        )}

        {isBetterAssessmentEnabled && (
          <div className={styles.ruleItem}>
            <div className={styles.ruleHeader}>
              {GetTranslation("lpi.betterResults.title")}
            </div>
            <div className={styles.ruleDetails}>
              {GetTranslationsReplaced(
                "lpi.betterResults.text",
                {
                  count: betterAssessment?.count,
                  points: betterAssessment?.points,
                },
                true
              )}
            </div>
          </div>
        )}
        {isComprehensiveEnabled && (
          <div className={styles.ruleItem}>
            <div className={styles.ruleHeader}>
              {GetTranslation("lpi.additionalLearning.title")}
            </div>
            <div className={styles.ruleDetails}>
              {GetTranslationsReplaced(
                "lpi.additionalLearning.text",
                {
                  points: comprehensiveLearner?.points,
                },
                true
              )}
            </div>
          </div>
        )}
      </>
    );
  };
  const closeAlmModalDialog = () => {
    setShowRulesModal(false);
  };
  const openAlmModalDialog = () => {
    const modalBody = getRuleData();
    return (
      <AlmModalDialog
        title={GetTranslation("alm.leaderboard.rules")}
        showCrossButton={true}
        showCloseButton={true}
        body={modalBody}
        closeDialog={() => closeAlmModalDialog()}
      />
    );
  };
  const handleOpenRulesModal = async () => {
    setShowRulesModal(true);
  };
  const handleSeeAllModal = async () => {
    setShowSeeAll(true);
  };
  const openSeeAllModal = () => {
    return (
      <AlmModalDialog
        title={learnerLeaderBoard}
        showCrossButton={true}
        showCloseButton={true}
        body={leaderBoardUserData}
        closeDialog={() => closeSeeAllModal()}
      />
    );
  };
  const closeSeeAllModal = () => {
    setShowSeeAll(false);
  };
  const showRulesAndSeeAll = () => {
    return (
      <div className={styles.leaderBoardTextContainer}>
        <div className={styles.ruleText} onClick={handleOpenRulesModal}>
          {GetTranslation("alm.leaderboard.rules")}
        </div>
        {learnersDisplay != NONE && <div>{GetTranslation("text.seeAll")}</div>}
      </div>
    );
  };

  const showLeaderBoardData = () => {
    return (
      <>
        <div>{getLeaderBoardStats()}</div>
        <div>{showRulesAndSeeAll()}</div>
      </>
    );
  };
  return (
    <div
      className={`${styles.borderContainer} ${styles.paddingSeperatorForBorderContainer}`}
      data-automationid="leaderboard-container"
    >
      <div className={styles.leaderBoardTextContainer}>
        <div
          className={styles.leaderBoardText}
          data-automationid="leaderboard-text"
        >
          {learnerLeaderBoard}
        </div>
        <button
          className={styles.chevron}
          data-automationid="toggleShowHide"
          onClick={toggle}
        >
          {getCollapseOrExpandImage()}
        </button>
      </div>
      {!isCollapsed && showLeaderBoardData()}
      {showRulesModal && openAlmModalDialog()}
      {showSeeAll && openSeeAllModal()}
    </div>
  );
};
export default PrimeLoLeaderBoard;
