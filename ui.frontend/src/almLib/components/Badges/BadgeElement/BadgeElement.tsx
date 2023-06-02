import React from "react";
import styles from "./BadgeElement.module.css";
// import { title } from "process";
// import { Checkbox } from "@adobe/react-spectrum";
// import { GetTranslation } from "../../../utils/translationService";
//import PrimeCheckbox from "../../Catalog/PrimeCatalogFilters/PrimeCheckBox";

const BadgeImageContainer = (props: any) => {
  return (
    <div className={styles.imagecontainer}>
      <img
        className={styles.image}
        src="https://cpcontentsqe.adobe.com/public/account/7054/accountassets/7054/badges/jerryTIF_a3c806a8a01543739e5a3afea7a774ed.png"
        alt="general123 badge"
      />
    </div>
  );
};

const BadgeContainerText = (props: any) => {
  const status = true;
  const date = "on Sep24, 2020";
  const link = <span><a href="#">L1 feedback course </a></span>;
  return (
    <div className={styles.containertext}>
      <div className={styles.badgename}>general123</div>
      <div className={styles.badgestatus}>
        Status:{" "}
        {status ? (
          <span className={styles.green}>Completed</span>
        ) : (
          <span className={styles.red}>In Progress</span>
        )}
      </div>
      <div className={styles.coursecompletion}>
        {/* Completed {link}
                on Sep 24,2020 */}
        Completed {link}{date}
      </div>
    </div>
  );
};

const BadgeDownloadIcons = (props: any) => {
  return (
    <div className={styles.downloadicons}>
      <div className={styles.downloadoptions}>
        <div className={styles.downloadlink}>
          <a
            className={styles.blue}
            href="https://cpcontentsqe.adobe.com/public/account/7054/accountassets/7054/badges/jerryTIF_a3c806a8a01543739e5a3afea7a774ed.png"
          >
            PDF
          </a>
        </div>
        <span>| </span>
        <a
          className={styles.right}
          href="https://cpcontentsqe.adobe.com/public/account/7054/accountassets/7054/badges/jerryTIF_a3c806a8a01543739e5a3afea7a774ed.png"
        >
          Badge
        </a>
      </div>
    </div>
  );
};

const InsideElement = (props: any) => {
  return (
    <>
      {/* <BadgeCheckbox/> */}
      <BadgeImageContainer />
      <BadgeContainerText />
      <BadgeDownloadIcons />
    </>
  );
};

const BadgeElement = (props: any) => {
  return (
    <div>
      <div className={styles.itemview}>
        <div className={styles.badgebox}>
          <InsideElement />
        </div>
      </div>
    </div>
  );
};

export default BadgeElement;
