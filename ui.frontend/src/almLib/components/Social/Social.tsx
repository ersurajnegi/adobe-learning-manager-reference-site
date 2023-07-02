
import { PrimeCommunityBoardList, PrimeSkill, PrimeUserSkill, useSocial } from "../..";
import styles from "./styles/Social.module.css";

import LeftSideBar from './LeftSideBar'
import RightSideBar from './RightSideBar'
import { useEffect, useState } from "react";

import { ALMLoader } from "../Common/ALMLoader";



const SocialLearningPage = () => {

  const {
    fetchSkills,
    isLoading,
    skillsList,
    setIsLoading,
  } = useSocial();


  useEffect(()=>{
    fetchSkills().then(()=>{
      {setIsLoading(false)}
    }
    );
  } ,[isLoading] );


  let skillData = [] as any;
  if(!isLoading && skillsList.length!=0){

    for (let i= 0 ; i< skillsList.length ; i++){
      skillData.push(skillsList[i].skill.name);
    }
  }
 

  return (
    <>
    <div className={styles.bannerbg} >
      
      <div className={styles.bannerItems} >
      <h1 className={styles.socialLearningHeading}>Social Learning</h1>
      <h4 className={styles.socialLearningMoto}>Where learning becomes social</h4>
      </div>
    </div>
    <div className={styles.gridContainer}>
      <div>
        
      </div>
      <LeftSideBar />
 
     <div className={styles.mainContainer}><PrimeCommunityBoardList /></div>

      {skillData.length > 0 ? (<RightSideBar skillsData={skillData}/>) : (<> <ALMLoader classes={styles.loader} /></>) }

    
   
    </div>
    </>
  );
};
export default SocialLearningPage;
