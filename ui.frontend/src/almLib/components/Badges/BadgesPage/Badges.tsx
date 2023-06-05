import React from "react";
import styles from "./Badges.module.css";
import styles2 from "../BadgeElement/BadgeElement.module.css";
import { BadgeElement } from "../BadgeElement";
import { useState } from "react";

const BadgeList = (props: any) => {
  return (
    <>
      <div className={styles.subheading}>{props.title}</div>

      <div className={styles.badgelist}>
        <ul className={styles.list}>
          <BadgeElement {...props} />
          <BadgeElement {...props} />
          <BadgeElement {...props} />
          <BadgeElement {...props} />
          <div className={styles.new}></div>
        </ul>
      </div>
    </>
  );
};

const BadgePageDownloadIcons = (props: any) => {
  return (
    <div className={styles2.downloadoptions}>
      <div className={styles2.downloadlink}>
        <a className={styles2.blue} href="#">
          PDF {props.num > 0 && `(${props.num})`}
        </a>
      </div>
      <div className={styles2.downloadlink}>
      <span>| </span>
        <a className={styles2.right} href="#">
          Badge {props.num > 0 && `(${props.num})`}
        </a>
      </div>
      {props.num > 0 && (
        <a className={styles2.right} href="#">
          Update
        </a>
      )}
    </div>
  );
};

const Badges = (props: any) => {
  const [downloadNum, setDownloadNum] = useState(0);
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
            <div className={styles.rightaligned}>
              <div className={styles.flex}>
                <div className={styles.rightpadding}>
                  Download{!downloadNum && " All"}:
                </div>
                <BadgePageDownloadIcons num={downloadNum} />
              </div>
            </div>

            <BadgeList
              title="Course"
              num={downloadNum}
              setNum={setDownloadNum}
            />
            <BadgeList
              title="Learning Path"
              num={downloadNum}
              setNum={setDownloadNum}
            />
            <BadgeList
              title="Certifications"
              num={downloadNum}
              setNum={setDownloadNum}
            />
            <BadgeList
              title="Skills"
              num={downloadNum}
              setNum={setDownloadNum}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Badges;
