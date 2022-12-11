import React, { useState,useEffect } from "react";
import styles from "./StarRatingSubmitDialog.module.css";
import {ALMStarRating} from "../ALMRatings";
import {PrimeLearningObject,PrimeLearningObjectInstance} from "../../models/PrimeModels";
import {ADDED_TICK_SVG}  from "../../utils/inline_svg";

interface rating{
    ratingGiven:number;
    updateRating:(rating:any,  loInstanceId: any) => Promise<void | undefined>;
    training:PrimeLearningObject;
    trainingInstance: PrimeLearningObjectInstance;
}

const StarRatingSubmitDialog = (props:rating) =>{
    const {ratingGiven,updateRating,training, trainingInstance} = props;
    const [submittedSuccessfully, setSubmittedSuccessfully] = useState(false);
    const [showElement,setShowElement] = useState(false)
    const [errorOnSubmit, setErrorOnSubmit] = useState(false);
    const [rating, setRating] = useState(ratingGiven);

    useEffect(()=>{
        // if(submittedSuccessfully){
        setTimeout(function () {
            setShowElement(false);
            // setSubmittedSuccessfully(false);
          }, 5000);
        // }
    },[submittedSuccessfully])
    
    useEffect(()=>{
        setRating(ratingGiven)
    },[ratingGiven])

    const handleSubmitHelper = async() =>{
      
        await(updateRating(rating ,trainingInstance.id));
        console.log(ratingGiven,"Rohan ", rating);
        setSubmittedSuccessfully(true);
        setShowElement(true);
        
    }
    
    const handleSubmit = async() => {
        try{
            await handleSubmitHelper();
        }catch(err){
            console.log("error",err);
            setSubmittedSuccessfully(false);
            setErrorOnSubmit(true);
        }
    }

return(
    (ratingGiven===undefined)?<div></div>
    :showElement?
    <div className={styles.ratingSubmittedSuccessfullyDialog}>
        <div className={styles.ratingSuccessfullySubmittedSvg}>
            {ADDED_TICK_SVG()} 
        </div>
        <h1>Thank you for your feedback</h1>
    </div>
    :
    <div className={[styles.commonContainer, styles.submitRating].join(' ')}>
        <div>
            <h2 className={styles.ratingHeading}> Rate this training</h2>
            {/* <div className = {styles.overviewStars}> */}
            <ALMStarRating ratingGiven = {rating} submitRating = {setRating} />
            </div>
            {console.log(rating, "parent rating2")}
        {/* </div> */}
        <div className={styles.ratingSubmitButton}>
            <button className={`almButton secondary ${styles.ratingSubmitButton}`} 
            type="submit" 
            onClick={handleSubmit}>Submit</button>
        </div>   
</div>
)
};
  
export default StarRatingSubmitDialog;