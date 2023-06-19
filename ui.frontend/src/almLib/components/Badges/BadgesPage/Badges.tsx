import React, { useEffect, useRef } from "react";
import styles from "./Badges.module.css";
import { BadgeElement } from "../BadgeElement";
import { useBadges } from "../../../hooks/badges";
import { useLoadMore } from "../../../hooks/loadMore";
import { ALMLoader } from "../../Common/ALMLoader";

const BadgeList = (props: any) => {
  const { badges } = props;

  return (
    <div className={styles.badgelist}>
      <ul className={styles.list}>
        {badges?.map((el: any) => (
          <BadgeElement badge={el.badge} dateAchieved={el.dateAchieved} />
        ))}
        <div className={styles.new}></div>
      </ul>
    </div>
  );
};

const Badges = (props: any) => {
  const { badges, loadMoreBadge, isLoading } = useBadges();
  const elementRef = useRef(null);
  useLoadMore({
    items: badges,
    callback: loadMoreBadge,
    containerId: "badges",
    elementRef,
  });

  return (
    <div className={styles.dashboardcontainer} id="badges">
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
            {isLoading ? (
              <ALMLoader classes={styles.loader} />
            ) : (
              <BadgeList badges={badges} />
            )}
            <div ref={elementRef}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Badges;
