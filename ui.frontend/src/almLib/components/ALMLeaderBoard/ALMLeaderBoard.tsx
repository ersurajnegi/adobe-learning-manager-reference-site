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
  const [userState, setUserState] = useState(0);
  const [leaderBoardUserList, setLeaderBoardUserList] = useState(
    [] as PrimeUser[]
  );
  const toggle = () => {
    setIsCollapsed((prevState) => !prevState);
  };
  const getCollapseOrExpandImage = () => {
    return isCollapsed ? <ChevronDown size="S" /> : <ChevronUp size="S" />;
  };

  const userInTop = (leaderBoardList: PrimeUser[], currentUser: PrimeUser) => {
    const userInTop = leaderBoardList.find(
      (user) => user.id === currentUser.id
    );
    return userInTop;
  };
  useEffect(() => {
    const getLeaderBoardData = () => {
      if (leaderBoardList.length === 0 || leaderBoardList[0]?.points === 0) {
        setLeaderBoardUserList([]);
        setUserState(0);
      } else {
        if (userInTop(leaderBoardList, currentUser)) {
          setUserState(1);
          setLeaderBoardUserList(leaderBoardList);
        } else {
          setUserState(2);
        }
      }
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
    switch (userState) {
      case 0:
        return <div>{showNoActivity}</div>;
      case 1:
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
      case 2:
        return (
          <ALMLeaderBoardItem
            learnerName={GetTranslation("alm.leaderboard.text.you")}
            learnerPoints={currentUser?.points}
            learnerRank={currentUser?.rank}
            learnerImageUrl={currentUser?.avatarUrl}
          />
        );
      default:
        return null;
    }
  }, [userState, leaderBoardUserList, currentUser]);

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
          data-automationid={learnerLeaderBoard}
        >
          {learnerLeaderBoard}
        </div>
        <button
          className={styles.chevronButton}
          data-automationid="chevronExpandOrCollapseButton"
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
