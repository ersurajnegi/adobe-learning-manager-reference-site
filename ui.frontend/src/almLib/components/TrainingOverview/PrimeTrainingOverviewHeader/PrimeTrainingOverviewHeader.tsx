/**
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
import { ProgressBar } from "@adobe/react-spectrum";
import React, { useEffect, useRef, useState, useMemo } from "react";
import { useIntl } from "react-intl";
import {
  PrimeLearningObjectInstanceEnrollment,
  PrimeLocalizationMetadata,
} from "../../../models/PrimeModels";
import { canShowRating, checkIsEnrolled } from "../../../utils/overview";
import {
  getPreferredLocalizedMetadata,
  GetTranslation,
} from "../../../utils/translationService";
import { AlertType } from "../../../common/Alert/AlertDialog";
import { useAlert } from "../../../common/Alert/useAlert";
import { ALMStarRating } from "../../ALMRatings";
import styles from "./PrimeTrainingOverviewHeader.module.css";
import Reply from "@spectrum-icons/workflow/Reply";
import Link from "@spectrum-icons/workflow/Link";
import Email from "@spectrum-icons/workflow/Email";
import Close from "@spectrum-icons/workflow/Close";
import BookmarkSingleOutline from "@spectrum-icons/workflow/BookmarkSingleOutline";
import BookmarkSingle from "@spectrum-icons/workflow/BookmarkSingle";
import { transform } from "@babel/core";
import { PrimeLearningObject } from "../../../models/PrimeModels";
import { getALMConfig } from "../../../utils/global";
import { account } from "../../../store/reducers";
import { getALMAccount } from "../../../utils/global";
import { PrimeAccount } from "../../../models/PrimeModels";
import { COURSE, LEARNING_PROGRAM } from "../../../utils/constants";

export const formatMap: any = {
  Elearning: "alm.catalog.card.self.paced",
  Activity: "alm.catalog.card.activity",
  Blended: "alm.catalog.card.blended",
  "Virtual Classroom": "alm.catalog.card.virtual.classroom",
  Classroom: "alm.catalog.card.classroom",
  "Self Paced": "alm.catalog.card.self.paced",
};

const PrimeTrainingOverviewHeader: React.FC<{
  format: string;
  title: string;
  color: string;
  bannerUrl: string;
  showProgressBar?: boolean;
  enrollment?: PrimeLearningObjectInstanceEnrollment;
  training: PrimeLearningObject;
  isTeamsApp: boolean;
  updateBookMark: (
    isBookmarked: boolean,
    loId: any
  ) => Promise<void | undefined>;
}> = (props: any) => {
  const {
    format,
    title,
    color,
    bannerUrl,
    showProgressBar = false,
    enrollment,
    training,
    isTeamsApp,
    updateBookMark,
  } = props;
  const { formatMessage } = useIntl();
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [showCopiedUrlMsg, setShowCopiedUrlMsg] = useState(false);
  const [isBookMarked,setIsBookMarked] = useState(training.isBookmarked);
  const [almAlert] = useAlert();
  // let menuRef = useRef<HTMLInputElement>(null);
  // let menuRef1 = useRef<HTMLInputElement>(null);
  const [account, setAccount] = useState({} as PrimeAccount);

  const formatLabel = useMemo(() => {
    return format ? GetTranslation(`${formatMap[format]}`, true) : "";
  }, [format]);

  const toggle = () =>{
    setIsBookMarked((prevState: any) => !prevState);
    updateBookMark(!isBookMarked,training.id);
  }
  const iconOfBookMark = (
    (isBookMarked ? <span className={styles.bookMarkIcon}><BookmarkSingle/></span> : <span  className={styles.bookMarkIcon}><BookmarkSingleOutline/></span> )
  );

  const getAccount = async () => {
    const accountInfo = await getALMAccount();
    setAccount(accountInfo);
  };

  useEffect(() => {
    getAccount();
  }, []);

  useEffect(() => {
    if (showCopiedUrlMsg) {
      almAlert(
        true,
        formatMessage({
          id: "alm.copyUrlSuccess",
          defaultMessage: "URL copied successfully",
        }),
        AlertType.success
      );
    }
  }, [showCopiedUrlMsg]);

  // const handleClickOutside = (e: any) => {
  //   if (menuRef && menuRef.current && !menuRef.current.contains(e.target)) {
  //     setShowShareMenu(false);
  //   }
  //   else if (menuRef1 && menuRef1.current && !menuRef1.current.contains(e.target)) {
  //     setShowShareMenu(false);
  //   }
  // };

  const avgRating = training?.rating?.averageRating;

  // useEffect(() => {
  //   document.addEventListener("click", handleClickOutside, true);
  // }, []);

  function copyURL() {
    navigator.clipboard.writeText(window.location.href);
    setShowCopiedUrlMsg(true);
    setShowShareMenu(false);
    setTimeout(() => {
      setShowCopiedUrlMsg(false);
    }, 2000);
  }

  function sendEmail() {
    // const learnerAppOrigin = getALMConfig().almBaseURL;
    const shareUrlLink = window.location.href
    const trainingOverview = getALMConfig().trainingOverviewPath;
    const trainingId = training.id;
    //const shareUrlLink = `${learnerAppOrigin}${trainingOverview}/trainingId/${trainingId}`;
    const subject = title;
    window.location.href = `mailto:?subject= ${formatMessage(
      {
        id: "alm.text.training",
        defaultMessage: "Training",
      },
      { subject: subject }
    )}&body=${formatMessage(
      {
        id: "alm.text.trainingLink",
        defaultMessage: "Training Link - ",
      },
      { shareUrlLink: shareUrlLink }
    )}`;
    setShowShareMenu(false);
  }

  const { locale } = useIntl();

  const { name } = useMemo((): PrimeLocalizationMetadata => {
    return getPreferredLocalizedMetadata(training.localizedMetadata, locale);
  }, [training.localizedMetadata, locale]);

  const shareInTeams = () => {
    const shareEvent = {
      eventType: "shareLoInTeams",
      data: {
        url: window.location.href,
        name: name,
      },
    };
    window.parent.postMessage(shareEvent, "*");
  };

  const shareHandler = () => {
    if (props.isTeamsApp) {
      return shareInTeams();
    }
    setShowShareMenu((prevState) => !prevState);
  };

  const displayAvgStarRating = () => {
    if (canShowRating(account, training) && avgRating !== 0) {
      return (
        <ALMStarRating
          avgRating={avgRating}
          ratingsCount={training?.rating?.ratingsCount}
        />
      );
    }
  };

  return (
    <div
      style={
        bannerUrl
          ? { background: `url(${bannerUrl}) no-repeat center center / cover` }
          : { backgroundColor: color }
      }
      className={styles.header}
    >
      <div className={styles.headingContainer}>
        <div className={styles.left}>
          <div className={styles.formatMobile}>{format}</div>
          <button className={styles.bookMark}  onClick={toggle}>
                {iconOfBookMark}
            </button> 
          <div className={styles.titleBlock}>
            <div className={styles.avgRatingOverviewMobile}>
              {displayAvgStarRating()}
            </div>
            <h1
              className={styles.title}
              id={title}
              aria-label={title}
              title={title}
              data-automationid={title}
            >
              {title}
            </h1>
            <div className={styles.format}>
              <p>{formatLabel}</p>
            </div>
          </div>
          {showProgressBar && checkIsEnrolled(enrollment) && (
            <div className={styles.progressContainer}>
              <ProgressBar
                showValueLabel={false}
                value={enrollment.progressPercent}
                UNSAFE_className={styles.progressBar}
              />
              <span className={styles.percent}>
                {enrollment.progressPercent}%
              </span>
            </div>
          )}
        </div>
        <div className={styles.right}>
          {canShowRating(account, training) && avgRating !== 0 && (
            <div className={styles.avgRatingOverview}>
              {displayAvgStarRating()}
              <p className={styles.ratingText}>
                {GetTranslation("alm.text.ratings")}
              </p>
            </div>
          )}
          <div>
            <button className={`${styles.shareButton}`} onClick={shareHandler}>
              <span aria-hidden="true" className={styles.shareIcon}>
                <Reply />
              </span>
              {GetTranslation("alm.text.share")}
            </button>
            {showShareMenu && (
              <div>
                <button className={styles.boxButton} onClick={copyURL}>
                  <span aria-hidden="true" className={styles.urlIcon}>
                    <Link />
                  </span>
                  {GetTranslation("alm.text.shareUrl")}
                </button>
                <button className={styles.boxButton} onClick={sendEmail}>
                  <span aria-hidden="true" className={styles.urlIcon}>
                    <Email />
                  </span>
                  {GetTranslation("alm.text.shareViaEmail")}
                </button>
              </div>
            )}
          </div>
        </div>
        <div>
          <div className={`${styles.xshare}`}>
            {!showShareMenu && (
              <button className={`${styles.share}`} onClick={shareHandler}>
                <span aria-hidden="true" className={styles.xshareIcon}>
                  <Reply />
                </span>
              </button>
            )}
            {showShareMenu && (
              <div>
                <button className={`${styles.share}`} onClick={shareHandler}>
                  <span aria-hidden="true" className={styles.xshareIcon}>
                    <Close />
                  </span>
                </button>
                <button className={styles.box} onClick={copyURL}>
                  <span aria-hidden="true" className={styles.xurlIcon}>
                    <Link />
                  </span>
                </button>
                <button className={styles.box} onClick={sendEmail}>
                  <span aria-hidden="true" className={styles.xurlIcon}>
                    <Email />
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default PrimeTrainingOverviewHeader;