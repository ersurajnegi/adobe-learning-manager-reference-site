import React from "react";
import styles from "./Badges.module.css";
import styles2 from "../BadgeElement/BadgeElement.module.css";
import { BadgeElement } from "../BadgeElement";
import { useState } from "react";

const BadgeList = (props: any) => {
  return (
    <div className={styles.badgelist}>
      <ul className={styles.list}>
        <BadgeElement {...props} />
        <BadgeElement {...props} />
        <BadgeElement {...props} />
        <BadgeElement {...props} />
        <BadgeElement {...props} />
        <BadgeElement {...props} />
        <BadgeElement {...props} />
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
            Learning Objects and/or acquisition of Skills. You can download a Mod Badge as an image or in PDF format.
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
