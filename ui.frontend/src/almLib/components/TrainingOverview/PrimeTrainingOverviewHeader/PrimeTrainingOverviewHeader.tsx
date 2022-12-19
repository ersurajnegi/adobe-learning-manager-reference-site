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
import React, { useEffect, useRef, useState } from "react";
import { useIntl } from "react-intl";
import { PrimeLearningObjectInstanceEnrollment } from "../../../models/PrimeModels";
import { checkIsEnrolled } from "../../../utils/overview";
import { GetTranslation } from "../../../utils/translationService";
import { AlertType } from "../../../common/Alert/AlertDialog";
import { useAlert } from "../../../common/Alert/useAlert";
import { ALMStarRating } from "../../ALMRatings";
import styles from "./PrimeTrainingOverviewHeader.module.css";
import Reply from "@spectrum-icons/workflow/Reply";
import Link from "@spectrum-icons/workflow/Link";
import Email from "@spectrum-icons/workflow/Email";
import { transform } from "@babel/core";
import {PrimeLearningObject } from "../../../models/PrimeModels";
import { getALMConfig } from "../../../utils/global";
import { account } from "../../../store/reducers";

const PrimeTrainingOverviewHeader: React.FC<{
  format: string;
  title: string;
  color: string;
  bannerUrl: string;
  showProgressBar?: boolean;
  enrollment?: PrimeLearningObjectInstanceEnrollment;
  training: PrimeLearningObject;
}> = (props) => {
  const {
    format,
    title,
    color,
    bannerUrl,
    showProgressBar = false,
    enrollment,
    training,
  } = props;
const { formatMessage } = useIntl();
const[show,setShow] = useState(false);
const[copied,setCopied] = useState(false);
const [almAlert] = useAlert();
let menuRef = useRef<HTMLInputElement>(null);

useEffect(()=>{
  if(copied){
    almAlert(
      true,
      formatMessage({
        id: "alm.community.board.copyUrlSuccess",
        defaultMessage: "URL copied successfully",
      }),
      AlertType.success,
    )
  }
},[copied])

const handleClickOutside = (e: any) =>{
  if(menuRef.current!=null){
    if(!menuRef.current.contains(e.target)){
      setShow(false);
    }
  }
  }

useEffect(()=>{
  document.addEventListener("click",handleClickOutside,true)
},[])

const [avgRating,setAvgRating] = useState(training?.rating?.averageRating);

function copyURL(){
  navigator.clipboard.writeText(window.location.href);
  setCopied(true);
  setShow(false);
  setTimeout(()=>{
    setCopied(false);
  },2000)
  
}

function sendEmail(){
    
    const learnerAppOrigin = getALMConfig().almBaseURL;
    const trainingOverview = getALMConfig().trainingOverviewPath;
    const trainingId = training.id;
    const link = `${learnerAppOrigin}${trainingOverview}/trainingId/${trainingId}`
    const subject = title;
    window.location.href="mailto:?subject= Training - "+subject+"&body= Training Link- "+link;

}
  return (
   
    <div 
      style={
        bannerUrl
          ? { background: `url(${bannerUrl}) no-repeat center center / cover` }
          : { backgroundColor: color }
      }
      className={styles.header}
    >
      <div  className={styles.headingContainer}>
        <div className={styles.format}>
          {GetTranslation(`alm.catalog.card.${format}`, true)}
          {/* <div className={styles.right}>
          {(avgRating !== 0 && avgRating !== undefined ) && enrollment &&  checkIsEnrolled(enrollment) && (
              <div className={styles.avgRatingOverview}>
                <ALMStarRating avgRating={avgRating} ratingsCount ={training?.rating?.ratingsCount }/>
                 <p className={styles.ratingText}>Rating(s)</p>
              </div>
            )
          }
          <div ref={menuRef} >
          <button className={` ${styles.ShareButton}`} onClick={()=>setShow(!show)}>
          <span  aria-hidden="true" className={styles.shareIcon}>
            <Reply />
          </span>
             Share
          </button>
          <div >
            {show && 
             <div>
              <button className={styles.BoxButton} onClick={copyURL}>
              <span aria-hidden="true" className={styles.urlIcon}>
                  <Link />
                </span>
                Share URL
                </button>    
                <>             
              <button className={styles.BoxButton} onClick={sendEmail}>
              <span aria-hidden="true" className={styles.urlIcon}>
                    <Email />
                  </span>
                E-mail</button>
                </> 
              </div>
            }
            </div>
          </div>
      </div> */}
        </div>
        <div className={styles.tbInfo}>
        <div className={styles.titleBlock}>
          <h1
            className={styles.title}
            id={title}
            aria-label={title}
            title={title}
            data-automationid={title}
          >
            {title}
          </h1>
        </div>
        <div className={styles.right}>
          {(avgRating !== 0 && avgRating !== undefined ) && enrollment &&  checkIsEnrolled(enrollment) && (
              <div className={styles.avgRatingOverview}>
                <ALMStarRating avgRating={avgRating} ratingsCount ={training?.rating?.ratingsCount }/>
                 <p className={styles.ratingText}>Rating(s)</p>
              </div>
            )
          }
          <div ref={menuRef} >
          <button className={` ${styles.ShareButton}`} onClick={()=>setShow(!show)}>
          <span  aria-hidden="true" className={styles.shareIcon}>
            <Reply />
          </span>
             Share
          </button>
          <div >
            {show && 
             <div>
              <button className={styles.BoxButton} onClick={copyURL}>
              <span aria-hidden="true" className={styles.urlIcon}>
                  <Link />
                </span>
                Share URL
                </button>    
                <>             
              <button className={styles.BoxButton} onClick={sendEmail}>
              <span aria-hidden="true" className={styles.urlIcon}>
                    <Email />
                  </span>
                E-mail</button>
                </> 
              </div>
            }
            </div>
          </div>
      </div>
        </div>
        {showProgressBar && enrollment && checkIsEnrolled(enrollment) && (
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
      
    </div>
  );
};

export default PrimeTrainingOverviewHeader;
