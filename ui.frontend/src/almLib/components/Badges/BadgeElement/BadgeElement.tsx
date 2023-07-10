import styles from "./BadgeElement.module.css";
import { GetFormattedDate } from "../../../utils/dateTime";
import { useIntl } from "react-intl";
import { useDownload } from "../../../hooks/badges";
import { getALMObject } from "../../../utils/global";
import { Checkbox } from "@adobe/react-spectrum";
import { useState } from "react";

const BadgeElement = (props: any) => {
  const { locale, formatMessage } = useIntl();
  const {
    id,
    loDetails,
    badge,
    dateAchieved,
    courseName,
    courseType,
    num,
    setNum,
  } = props;
  const status = dateAchieved ? true : false;
  const formattedDate = dateAchieved && GetFormattedDate(dateAchieved, locale);
  const { handleDownloadPdfClick, downloadImg } = useDownload(
    id,
    badge.imageUrl
  );
  const [selected, setSelected] = useState(false);

  const BadgeImageContainer = (props: any) => {
    return (
      <div className={styles.imagecontainer}>
        <img className={styles.image} src={badge.imageUrl} alt="" />
      </div>
    );
  };

  const BadgeCourseName = (props: any) => {
    return (
      <a
        className={styles.inline}
        tabIndex={0}
        onClick={() => getALMObject().navigateToTrainingOverviewPage(loDetails)}
        aria-label={
          status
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
    // const loId = loDetails.split(":")[1];
    return (
      <div className={styles.containertext}>
        <div className={styles.badgename}>{badge.name}</div>
        <div className={styles.badgestatus}>
          {formatMessage({ id: "alm.badge.status" })}
          {status ? (
            <span className={styles.achieved}>
              {formatMessage({ id: "alm.badge.status.achieved" })}
            </span>
          ) : (
            <span className={styles.inprogress}>
              {formatMessage({ id: "alm.badge.status.inProgress" })}
            </span>
          )}
        </div>
        <div>
          {status
            ? formatMessage(
                { id: "alm.badge.course.completed" },
                {
                  courseType,
                  courseName: <BadgeCourseName />,
                  formattedDate,
                }
              )
            : formatMessage(
                { id: "alm.badge.course.notCompleted" },
                {
                  courseType,
                  courseName: <BadgeCourseName />,
                }
              )}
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
            <a
              className={styles.blue}
              tabIndex={status ? 0 : -1}
              onClick={status ? handleDownloadPdfClick : undefined}
              aria-label={formatMessage(
                { id: "alm.badge.downloadPdf" },
                { badgeName: badge.name }
              )}
              aria-hidden={status ? false : true}
            >
              {formatMessage({ id: "alm.text.pdf" })}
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
            {formatMessage({ id: "alm.text.badge" })}
          </a>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className={styles.itemview}>
        <div className={styles.badgebox}>
          <Checkbox
            isDisabled={!status}
            excludeFromTabOrder={!status}
            aria-label={formatMessage(
              { id: "alm.badge.checkbox" },
              { badgeName: badge.name }
            )}
            aria-hidden={status ? false : true}
            isSelected={selected}
            onChange={() => {
              setSelected(!selected);
              if (selected) setNum(num - 1);
              else setNum(num + 1);
            }}
          />
          <BadgeImageContainer />
          <BadgeTextContainer />
          <BadgeDownloadIcons />
        </div>
      </div>
    </div>
  );
};

export default BadgeElement;
