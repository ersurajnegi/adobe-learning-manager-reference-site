import React from "react";
import styles from "./Badges.module.css";
//import { Checkbox } from "@adobe/react-spectrum";
// import { useIntl } from "react-intl";
import { BadgeElement } from "../BadgeElement";

const BadgeList = (props: any) => {
  return (
    <>
      <div className={styles.subheading}>{props.title}</div>
      <div className={styles.badgelist}>
        <ul className={styles.list}>
          <BadgeElement />
          <BadgeElement />
          <BadgeElement />
          <BadgeElement />
          <div className={styles.new}></div>
        </ul>
      </div>
    </>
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
            Learning Objects and/or acquisition of Skills. Select the badge and
            click on update to download the latest badge as an image or in PDF
            format.
          </div>
        </div>

        <div className={styles.badgebody}>
          <div className={styles.badgecontainer}>
            <BadgeList title="Course" />
            <BadgeList title="Learning Path" />
            <BadgeList title="Certifications" />
            <BadgeList title="Skills" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Badges;
