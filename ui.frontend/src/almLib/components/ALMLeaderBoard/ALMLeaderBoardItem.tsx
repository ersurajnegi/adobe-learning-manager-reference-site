import { GetTranslation } from "../../utils/translationService";
import styles from "./ALMLeaderBoard.module.css";
const ALMLeaderBoardItem: React.FC<{
  learnerName: string;
  learnerPoints: number;
  learnerRank: number;
  learnerImageUrl: string;
  previousRank?: number | null;
}> = (props) => {
  const {
    learnerName,
    learnerPoints,
    learnerRank,
    learnerImageUrl,
    previousRank,
  } = props;
  const isOldRankHolder = learnerRank !== previousRank;
  return (
    <div
      className={styles.leaderboardUser}
      data-automationid={`leaderBoardDetailsOf - ${learnerName}`}
    >
      {isOldRankHolder && (
        <div
          className={styles.leaderboardUserRank}
          data-automationid={`Rank of ${learnerName} is ${learnerRank}`}
        >
          {learnerRank}.
        </div>
      )}
      <div
        className={
          isOldRankHolder ? styles.leaderBoardItem : styles.leaderBoardItemOld
        }
      >
        <img
          className={styles.avatarIcon}
          src={learnerImageUrl}
          alt={learnerName}
          data-automationid="learnerImage"
        />

        <div>
          <div className={styles.leaderboardUserName}>{learnerName}</div>
          <div
            className={styles.leaderboardUserName}
            data-automationid="Points of learner"
          >
            {learnerPoints} {GetTranslation("alm.text.points")}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ALMLeaderBoardItem;
