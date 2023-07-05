import styles from "./BadgeElement.module.css";
import { GetFormattedDate } from "../../../utils/dateTime";
import { useIntl } from "react-intl";
import { useDownload } from "../../../hooks/badges";
import { getALMObject } from "../../../utils/global";
import { Checkbox } from "@adobe/react-spectrum";

const BadgeImageContainer = (props: any) => {
  const { badge } = props;
  return (
    <div className={styles.imagecontainer}>
      <img className={styles.image} src={badge.imageUrl} alt="" />
    </div>
  );
};

const BadgeCourseName = (props: any) => {
  const { dateAchieved, courseName, loDetails } = props;
  const { formatMessage } = useIntl();
  return (
    <a
      className={styles.inline}
      tabIndex={0}
      onClick={() => getALMObject().navigateToTrainingOverviewPage(loDetails)}
      aria-label={
        dateAchieved
          ? courseName
          : formatMessage(
              { id: "alm.badge.course.notCompleted.label" },
              { courseName }
            )
      }
    >
      {courseName}
    </a>
  );
};

const BadgeTextContainer = (props: any) => {
  const { locale, formatMessage } = useIntl();
  const { badge, dateAchieved, courseType } = props;
  const formattedDate = dateAchieved && GetFormattedDate(dateAchieved, locale);

  // const loId = loDetails.split(":")[1];
  return (
    <div className={styles.containertext}>
      <div className={styles.badgename}>{badge.name}</div>
      <div className={styles.badgestatus}>
        {formatMessage({ id: "alm.badge.status" })}
        {dateAchieved ? (
          <span className={styles.green}>
            {formatMessage({ id: "alm.badge.status.achieved" })}
          </span>
        ) : (
          <span className={styles.red}>
            {formatMessage({ id: "alm.badge.status.inProgress" })}
          </span>
        )}
      </div>
      <div>
        {dateAchieved
          ? formatMessage(
              { id: "alm.badge.course.completed" },
              {
                courseType,
                courseName: <BadgeCourseName {...props} />,
                formattedDate,
              }
            )
          : formatMessage(
              { id: "alm.badge.course.notCompleted" },
              {
                courseType,
                courseName: <BadgeCourseName {...props} />,
              }
            )}
      </div>
    </div>
  );
};

const BadgeDownloadIcons = (props: any) => {
  const { badge, dateAchieved } = props;
  const { formatMessage } = useIntl();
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
            tabIndex={status ? 0 : -1}
            onClick={status ? handleDownloadPdfClick : undefined}
            aria-label={formatMessage(
              { id: "alm.badge.downloadPdf" },
              { badgeName: badge.name }
            )}
            // aria-hidden={status ? false : true}
          >
            PDF
          </a>
        </div>
        <span>| </span>
        <a
          className={styles.margin}
          tabIndex={status ? 0 : -1}
          onClick={status ? downloadImg : undefined}
          aria-label={formatMessage(
            { id: "alm.badge.downloadImg" },
            { badgeName: badge.name }
          )}
          aria-hidden={status ? false : true}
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
