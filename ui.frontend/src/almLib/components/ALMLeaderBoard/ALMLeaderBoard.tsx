import React from "react";
import {
  PrimeGamificationSettings,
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
} from "../../utils/constants";
import { checkIsEnrolled } from "../../utils/overview";
import { getEnrollment } from "../../utils/hooks";
import { useConfirmationAlert } from "../../common/Alert/useConfirmationAlert";
import { useIntl } from "react-intl";
const PrimeLoLeaderBoard: React.FC<{
  training: PrimeLearningObject;
  trainingInstanceId: PrimeLearningObjectInstance;
}> = (props) => {
  const { training, trainingInstanceId } = props;
  const [almConfirmationAlert] = useConfirmationAlert();
  const { formatMessage } = useIntl();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const learnerLeaderBoard = GetTranslation("alm.lp.leaderboard", true);
  const [learnersDisplay, setLearnersDisplay] = useState("none");
  const [leaderBoardUserList, setLeaderBoardUserList] = useState(
    [] as PrimeUser[]
  );
  function getShowLeaderBoard() {
    const enrollment = getEnrollment(training, trainingInstanceId);
    const isEnolled = checkIsEnrolled(enrollment);
    const isLp = training.loType === LEARNING_PROGRAM;
    return isLp && isEnolled ? true : false;
  }
  const showLeaderBoard = getShowLeaderBoard();
  const {
    leaderBoardList,
    currentUser,
    fetchLoRules,
    gamificationSettingsList,
  } = useLeaderBoard(training, trainingInstanceId, showLeaderBoard);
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
    if (showLeaderBoard) {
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
    }
  }, [leaderBoardList, currentUser]);

  const getLearnerName = (user: PrimeUser) => {
    if (user.id === currentUser.id) {
      return GetTranslation("alm.leaderboard.text.you");
    }
    return user.name;
  };

  const leaderBoardStatus = useCallback(() => {
    const showNoActivity = GetTranslation(
      "alm.lo.leaderboard.noActivity",
      true
    );
    switch (learnersDisplay) {
      case NONE:
        return <div>{showNoActivity}</div>;
      case ALL_LEARNERS:
      case TOP_LEARNERS:
        return leaderBoardUserList.map((user, index) => (
          <div key={user.id}>
            <ALMLeaderBoardItem
              learnerName={getLearnerName(user)}
              learnerPoints={user.points}
              learnerRank={user.rank}
              learnerImageUrl={user.avatarUrl}
              previousRank={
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
    }
  }, [learnersDisplay, leaderBoardUserList, currentUser]);

  const getLeaderBoardStats = () => {
    return (
      <>
        <div className={styles.seperator}></div>
        {leaderBoardStatus()}
        <div className={styles.seperator}></div>
      </>
    );
  };

  const handleOpenRulesModal = () => {
    fetchLoRules();
  };
  const showRulesAndSeeAll = () => {
    return (
      <div className={styles.leaderBoardTextContainer}>
        <div onClick={handleOpenRulesModal}>
          {GetTranslation("alm.leaderboard.rules")}
        </div>
        <div>{GetTranslation("text.seeAll")}</div>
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
  if (!showLeaderBoard) return null;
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
    </div>
  );
};
export default PrimeLoLeaderBoard;
