import React from "react";
import styles from "./BadgeElement.module.css";
import { GetFormattedDate } from "../../../utils/dateTime";
import { useIntl } from "react-intl";
import { useDownload } from "../../../hooks/badges";

const BadgeImageContainer = (props: any) => {
  return (
    <div className={styles.imagecontainer}>
      <img className={styles.image} src={props.badge.imageUrl} alt="" />
    </div>
  );
};

const BadgeContainerText = (props: any) => {
  const { locale } = useIntl();
  const date = props.dateAchieved;
  const coursename = "L1 feedback course";
  const status = date ? true : false;
  const formattedDate = date && GetFormattedDate(date, locale);

  return (
    <div className={styles.containertext}>
      <div className={styles.badgename}>{props.badge.name}</div>
      <div className={styles.badgestatus}>
        Status:{" "}
        {status ? (
          <span className={styles.green}>Achieved</span>
        ) : (
          <span className={styles.red}>In Progress</span>
        )}
      </div>
      <div className={styles.coursecompletion}>
        {status ? "Completed " : "Complete "}
        {coursename}
        {status ? " on " + formattedDate : " to acheive this badge"}
      </div>
    </div>
  );
};

const BadgeDownloadIcons = (props: any) => {
  const status = props.dateAchieved ? true : false;
  const { handleDownloadPdfClick, downloadImg} = useDownload(
    props.id,
    props.badge.imageUrl
  );
  return (
    <div
      className={status ? styles.downloadicons : styles.downloadiconsdisabled}
    >
      <div className={styles.downloadoptions}>
        <div className={styles.downloadlink}>
          <a
            className={styles.blue}
            href="#"
            onClick={status ? handleDownloadPdfClick : undefined}
          >
            PDF
          </a>
        </div>
        <span>| </span>
        <a
          className={styles.margin}
          href="#"
          onClick={status ? downloadImg : undefined}
        >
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
          <BadgeImageContainer {...props} />
          <BadgeContainerText {...props} />
          <BadgeDownloadIcons {...props} />
        </div>
      </div>
    </div>
  );
};

export default BadgeElement;
