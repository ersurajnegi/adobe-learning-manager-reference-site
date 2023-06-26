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

const BadgeTextContainer = (props: any) => {
  const { locale } = useIntl();
  const { badge, dateAchieved, courseName, courseType } = props;
  const status = dateAchieved ? true : false;
  const formattedDate = dateAchieved && GetFormattedDate(dateAchieved, locale);

  return (
    <div className={styles.containertext}>
      <div className={styles.badgename}>{badge.name}</div>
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
        {courseType + courseName}
        {status ? " on " + formattedDate : " to acheive this badge"}
      </div>
    </div>
  );
};

const BadgeDownloadIcons = (props: any) => {
  const { dateAchieved } = props;
  const status = dateAchieved ? true : false;
  const { handleDownloadPdfClick, downloadImg } = useDownload(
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
          <BadgeTextContainer {...props} />
          <BadgeDownloadIcons {...props} />
        </div>
      </div>
    </div>
  );
};

export default BadgeElement;
