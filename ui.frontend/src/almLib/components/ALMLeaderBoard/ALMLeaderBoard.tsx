import { PrimeLearningObject, PrimeUser } from "../../models";
import { useLeaderBoard } from "../../hooks/lpLeaderBoard";
import styles from "./ALMLeaderBoard.module.css";
import { GetTranslation } from "../../utils/translationService";
import ChevronDown from "@spectrum-icons/workflow/ChevronDown";
import ChevronUp from "@spectrum-icons/workflow/ChevronUp";
import { useCallback, useEffect, useState } from "react";
import ALMLeaderBoardItem from "./ALMLeaderBoardItem";
import React from "react";

const PrimeLoLeaderBoard: React.FC<{
  training: PrimeLearningObject;
  trainingInstanceId: string;
}> = (props) => {
  const { training, trainingInstanceId } = props;
  const { leaderBoardList, currentUser } = useLeaderBoard(
    training,
    trainingInstanceId
  );
  const [isCollapsed, setIsCollapsed] = useState(false);
  const learnerLeaderBoard = GetTranslation("alm.lp.leaderboard", true);
  const [learnersDisplay, setLearnersDisplay] = useState("none");
  const [leaderBoardUserList, setLeaderBoardUserList] = useState(
    [] as PrimeUser[]
  );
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
      const learnerActivity = isLeaderboardEmpty
        ? "none"
        : isCurrentUserInList
        ? "allLearners"
        : "topLearners";
      const updatedLeaderBoardList = isCurrentUserInList
        ? leaderBoardList
        : getTopThreeLearners(leaderBoardList);

      setLearnersDisplay(learnerActivity);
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

  const leaderBoardData = useCallback(() => {
    const showNoActivity = GetTranslation(
      "alm.lo.leaderboard.noActivity",
      true
    );
    switch (learnersDisplay) {
      case "none":
        return <div>{showNoActivity}</div>;
      case "allLearners":
      case "topLearners":
        return leaderBoardUserList.map((user, id) => (
          <div key={user.id}>
            <ALMLeaderBoardItem
              learnerName={getLearnerName(user)}
              learnerPoints={user.points}
              learnerRank={user.rank}
              learnerImageUrl={user.avatarUrl}
              previousRank={id > 0 ? leaderBoardUserList[id - 1].rank : null}
            />
            {id !== leaderBoardUserList.length - 1 && (
              <div
                className={
                  user.rank === leaderBoardUserList[id + 1].rank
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
        {leaderBoardData()}
        <div className={styles.seperator}></div>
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
      {!isCollapsed && getLeaderBoardStats()}
    </div>
  );
};
export default PrimeLoLeaderBoard;
