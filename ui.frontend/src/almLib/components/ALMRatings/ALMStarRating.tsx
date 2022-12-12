import React, { useState,useEffect } from "react";
import {EMPTY_STAR_SVG, FULL_STAR_SVG, HALF_STAR_SVG, SEND_SVG, THREE_DOTS_MENU_SVG } from "../../utils/inline_svg";
import styles from "./ALMStarRating.module.css";
import { useIntl } from "react-intl";
import { ALMTooltip } from "../Common/ALMTooltip";

interface ratingProps{
    avgRating?: number;
    ratingGiven?: number;
    ratingsCount?: number;
    submitRating?:any;
}

const ALMRatingsComponent = (props:ratingProps) => {

    const { formatMessage } = useIntl();

    const {avgRating, ratingsCount, ratingGiven = -1, submitRating = ()=>{}} = props;
    const initialRating = (ratingGiven!==0  && ratingGiven !== undefined)? ratingGiven : 0;
    
    const [hover,setHover] = useState(initialRating);
    // const [rating, setRating] = useState(0);
    const [editStars,setEditStars] = useState(true);

    const [numFullStars, setNumFullStars] = useState(0);
    const [numHalfStars, setNumHalfStars] = useState(0);
    const [numEmptyStars, setNumEmptyStars] = useState(5);

    const[template,setTemplate] = useState<any[]>([]);

    const tooltipText = avgRating+" ratings from " + ratingsCount + "user(s)";
    
    // useEffect(()=>{
    //     setHover(rating);
    // },[rating])
   
    useEffect(() => {
        if(ratingGiven !== -1){
            submitRating(ratingGiven);
        }
               
        if(avgRating !== undefined ){
            setEditStars(false);

            if(avgRating !== 0){
                let flagHalfStar = false;

                submitRating(avgRating);
                setNumFullStars(Math.floor(avgRating));

                const decimalRating = avgRating - Math.floor(avgRating);
                if (decimalRating > 0.8) {
                    setNumFullStars(Math.floor(avgRating)+1);
                } else if (decimalRating > 0.2) {
                    setNumHalfStars(1);
                    flagHalfStar = true;
                }
                let halfStar = flagHalfStar?1:0;
                setNumEmptyStars(numEmptyStars -(Math.floor(avgRating))  - halfStar);
            }
        }
    },[avgRating,ratingGiven]);

    useEffect(()=>{
        const template = [];
        let nFullStars = numFullStars;
        let nHalfStars = numHalfStars;
        let nEmptyStars = numEmptyStars;

        while (nFullStars > 0) {
            nFullStars--;
            template.push( FULL_STAR_SVG());
        }

        while (nHalfStars > 0) {
            nHalfStars--;
            template.push(HALF_STAR_SVG());
        }

        while (nEmptyStars > 0) {
            nEmptyStars--;
            template.push(EMPTY_STAR_SVG());
        }
        setTemplate(template);
    },[numFullStars,numHalfStars,numEmptyStars])

    //sets rating when submit button is clicked
    // useEffect(()=>{
    //     if(submitRating !== undefined){
    //         submitRating(rating);
    //     }
    // },[rating])
            
    const avgRatingStars=()=>{
        return(
        template.map((star) => {   
            return (
            <div className={styles.starRating}>
                <span >{star}</span>
            </div>
            );
        }) 
    )}

    const avgRatingLabel = "Rating " + avgRating + " out of 5 from " + ratingsCount + " user(s)";

    const avgRatingRender=()=>{
        return(
        <div title={avgRatingLabel} role="img" className={styles.overviewAvgRating} aria-label={avgRatingLabel}>
            <div aria-hidden="true">
                {avgRatingStars()}
                <p className = {styles.averageRatingCount}>{ratingsCount}</p>
                {/* <div onMouseEnter={() => setTooltipAvgRating(true)}
                    onMouseLeave={() => setTooltipAvgRating(false)}><span>{tooltipAvgRating? <p>{avgRating} Rating from {ratingsCount} user(s)</p>:<></>}</span></div> */}
                {/* <ALMTooltip message={tooltipText}/> */}
            </div>
        </div>
    )}

    const noRating = () =>{;
        return(<div className={styles.noRating} >{ formatMessage({
            id: "alm.catalog.card.noRating"
            })
        }</div>);
    }

    const displayRating = () =>{    
        if(avgRating === undefined && ratingGiven === -1){ 
            return(<div></div>)
        } 
        if(editStars){
            return([...Array(5)].map((star,i) => {
                const index = i+1;
                return (
                    <div
                    role="radiogroup"
                    tabIndex={0}
                    className={styles.givenRatingStars}
                    onClick={() => submitRating(index)}
                    onMouseEnter={() => setHover(index)}
                    onMouseLeave={() => setHover(ratingGiven)}>
                        <span>{index <= (hover) ? FULL_STAR_SVG("#FFB900"):EMPTY_STAR_SVG("#FFB900")}</span>
                    </div>
                );
            }))
        }
        if(avgRating===undefined){
            return<div></div>
        }
        if(avgRating===0){
            return (noRating())
        }
        if(avgRating !== undefined && avgRating!==0){
            return (avgRatingRender())
        }
    }

   return( 
        <div>
            {displayRating()}
        </div>
   )
};
 
export default ALMRatingsComponent;

