import React from "react";
import styles from "./BadgeElement.module.css";
import { Checkbox } from "@adobe/react-spectrum";
import { useState } from "react";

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
  const status = true;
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
  const status = true;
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

const BadgeCheckBox = (props: any) => {
  const [checked, setChecked] = useState(false);

  return (
    <div className={styles.badgecheckbox}>
      <Checkbox
        onChange={() => {
          setChecked(!checked);
          if (checked) props.setNum(props.num - 1);
          else props.setNum(props.num + 1);
        }}
        isSelected={checked}
        UNSAFE_className={styles.primeCheckbox}
      ></Checkbox>
    </div>
  );
};

const BadgeElement = (props: any) => {
  return (
    <div>
      <div className={styles.itemview}>
        <div className={styles.badgebox}>
          <BadgeCheckBox {...props} />
          <BadgeImageContainer />
          <BadgeContainerText />
          <BadgeDownloadIcons />
        </div>
      </div>
    </div>
  );
};

export default BadgeElement;
