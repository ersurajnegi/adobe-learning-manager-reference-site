import React, { useState } from "react";
import {EMPTY_STAR_SVG, FULL_STAR_SVG, HALF_STAR_SVG, SEND_SVG, THREE_DOTS_MENU_SVG } from "../../utils/inline_svg";
import styles from "./ALMRatingsComponent.module.css";
const ALMRatingsComponent = () => {
    const [hover,setHover] = useState(0);
    const [rating, setRating] = useState(0);
// see how to stop the hover for avg rating
// make API calls or find out how to fetch rating in this component
// or clarify if API calls should be even made inside the component?
// then decide props
   return( <div>
        {[...Array(5)].map((star,index) => {   
            index++;     
            return (
             <div className={styles.starRating} 
                onClick={() => setRating(index)}
                onMouseEnter={() => setHover(index)} 
                onMouseLeave={() => setHover(rating)}> 

                <span className={index <= ((rating && hover) || hover) ? styles.iconExpand :styles.iconContract }>{FULL_STAR_SVG("#ffb900")}</span> 
                <span className={index <= ((rating && hover) || hover) ? styles.iconContract :styles.iconExpand }>{EMPTY_STAR_SVG("#ffb900")}</span> 
                {/* <span>{HALF_STAR_SVG("#ffb900")}</span>   */}
             </div> 
             
            );
        })}
    </div>
   )
};

export default ALMRatingsComponent;










