import React from "react";
import styles from "./BadgeElement.module.css";
import PrimeCheckbox from "../../Catalog/PrimeCatalogFilters/PrimeCheckBox";
// import { Checkbox } from "@adobe/react-spectrum";

const status = true;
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
  const date = " Sep24, 2020";
  const coursename = "L1 feedback course";
  return (
    <div className={styles.containertext}>
      <div className={styles.badgename}>general123</div>
      <div className={styles.badgestatus}>
        Status:{" "}
        {status ? (
          <span className={styles.green}>Achieved</span>
        ) : (
          <span className={styles.red}>In Progress</span>
        )}
      </div>
      <div className={styles.coursecompletion}>
        <span className={styles.marginright}>Complete{status && "d"}</span>
        <a className={styles.blue} href="#">
          {coursename}
        </a>
        <span className={styles.marginleft}>
          {status ? "on" + date : "to acheive this badge"}
        </span>
      </div>
    </div>
  );
};

const BadgeDownloadIcons = (props: any) => {
  return (
    <div
      className={status ? styles.downloadicons : styles.downloadiconsdisabled}
    >
      <div className={styles.downloadoptions}>
        <div className={styles.downloadlink}>
          <a className={styles.blue} href="#">
            PDF
          </a>
        </div>
        <span>| </span>
        <a className={styles.right} href="#">
          Badge
        </a>
      </div>
    </div>
  );
};

const BadgeElement = (props: any) => {
  return (
    <div>
      <div className={styles.itemview}>
        <div className={styles.badgebox}>
            
            <PrimeCheckbox 
            filterType="element"
            label=""
            checked={true}
            changeHandler={()=>{return}}
            />     
             
               
          <BadgeImageContainer />
          <BadgeContainerText />
          <BadgeDownloadIcons />
        </div>
      </div>
    </div>
  );
};

export default BadgeElement;
