
import { PrimeCommunityBoardList, useSocial } from "../..";
import styles from "./styles/Social.module.css";

import LeftSideBar from './LeftSideBar'
import RightSideBar from './RightSideBar'
import { useEffect, useState} from "react";

import { ALMLoader } from "../Common/ALMLoader";
import { useBoards } from "../../hooks/community";

const SocialLearningPage = () => {
  const {
    userSkillsListData,
    userFavBoards,
    fetchSkills,
    isLoading,
    fetchFollowers,
    fetchFavouriteBoards,
  } = useSocial();
  const DEFAULT_SORT_VALUE = "-dateUpdated";
  const DEFAULT_SKILL = "";

  const {
    fetchBoards,
  } = useBoards(DEFAULT_SORT_VALUE, DEFAULT_SKILL);
  useEffect(()=>{
    fetchSkills();
    fetchFollowers();
    fetchFavouriteBoards();
    
  } ,[] );
  let favBoardsData = [] as any;
  if(!isLoading && userFavBoards?.length!=0){
    for (let i= 0 ; i< userFavBoards?.length ; i++){
      if(userFavBoards[i].name && userFavBoards[i].id){
        favBoardsData.push({name:userFavBoards[i].name, id:userFavBoards[i].id});
       }
    }
  }
  let skillData = [] as any;
  if(!isLoading && userSkillsListData?.length!=0){
    for (let i= 0 ; i< userSkillsListData?.length ; i++){
     if(userSkillsListData[i].skill.name){
      skillData.push(userSkillsListData[i].skill.name);
     }
    }
  }
  const loadMyBoards = (status:boolean) => {
        fetchBoards(DEFAULT_SORT_VALUE, DEFAULT_SKILL , status);
  };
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
      {favBoardsData.length > 0 ? (
        <LeftSideBar favBoards={favBoardsData} loadMyBoards={loadMyBoards} />
      ) :  (
        <ALMLoader classes={styles.leftLoader} />
      )}
 
     <div className={styles.mainContainer}><PrimeCommunityBoardList /></div>

      { skillData.length > 0? (
        <RightSideBar skillsData={skillData}/>
      ) : (
        <ALMLoader  classes={styles.rightLoader}/>
      ) }

    
   
    </div>
    </>
  );
};
export default SocialLearningPage;


