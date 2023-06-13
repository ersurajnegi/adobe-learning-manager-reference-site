import React from "react";
import styles from "./Badges.module.css";
import { BadgeElement } from "../BadgeElement";
import { useBadges } from "../../../hooks/badges";

const BadgeList = (props: any) => {
  const { badgeList } = useBadges();
  const elements = [];

  if (!badgeList) {
    return <div>Loading badges...</div>;
  }

  for (let i = 0; i < badgeList.length; i++) {
    elements.push(<BadgeElement badge={badgeList[i].badge} dateAchieved={badgeList[i].dateAchieved}/>);
  }

  return (
    <div className={styles.badgelist}>
      <ul className={styles.list}>
        {elements}
        <div className={styles.new}></div>
      </ul>
    </div>
  );
};

const Badges = (props: any) => {
  return (
    <div className={styles.dashboardcontainer}>
      <div className={styles.pagecontainer}>
        
        <div className={styles.heading}>
          <h1>Badges</h1>
          <div className={styles.text}>
            A badge is a symbol of achievement earned through completion of
            Learning Objects and/or acquisition of Skills. You can download a
            Badge as an image or in PDF format.
          </div>
        </div>

        <div className={styles.badgebody}>
          <div className={styles.badgecontainer}>
            <BadgeList />
          </div>
        </div>

      </div>
    </div>
  );
};

export default Badges;
