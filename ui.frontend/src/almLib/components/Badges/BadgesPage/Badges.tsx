import React, { useRef } from "react";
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
          <BadgeElement
          key={el.id}
          id={el.id}
          badge={el.badge}
          dateAchieved={el.dateAchieved}
        />
          // <>  
          //   <button
          //     onClick={() => {
          //       console.log(el.model)
          //       console.log(el.model.loFormat);
          //       console.log(el.model.loType);
          //       console.log(el.model.enrollmentType);
          //       console.log(el.model.rating);
          //       console.log(el.model.sections);
          //       console.log(el.model.tags);
          //       console.log(el.model.state);
          //       console.log(el.model.unenrollmentAllowed);
          //       console.log(el.learner.useLocalizedMetaData);
          //       console.log(el.learner.binUserId);
          //       console.log(el.learner.bio);
          //       console.log(el.learner.account);
          //       console.log(el.learner.fields);
          //     }}
          //   >
          //     Hi
          //   </button>
          // </>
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
