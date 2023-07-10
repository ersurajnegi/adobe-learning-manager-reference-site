
import { ALMSkillComponent, PrimeCommunityBoardList, useSocial } from "../..";
import styles from "./styles/Social.module.css";

import LeftSideBar from './LeftSideBar'
import RightSideBar from './RightSideBar'
import { useEffect, useState} from "react";
import Info from '@spectrum-icons/workflow/InfoOutline';

import { ALMLoader } from "../Common/ALMLoader";
import { useBoards } from "../../hooks/community";
import { Grid, View } from "@adobe/react-spectrum";
import { useSkills } from "../../hooks/community/useSkills";
import { useIntl } from "react-intl";

const SocialLearningPage = () => {
  const  {formatMessage} = useIntl();
  const {
    userFavBoards,
    isLoading,
    fetchFollowers,
    fetchFavouriteBoards,
  } = useSocial();
  const {skills , fetchSkills} = useSkills();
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
  if(!isLoading && skills?.length!=0){
    for (let i= 0 ; i< skills.length ; i++){
     if(skills[i].name){
      skillData.push(skills[i].name);
     }
    }
  }
  const loadMyBoards = (status:boolean) => {
        fetchBoards(DEFAULT_SORT_VALUE, DEFAULT_SKILL , status);
  };
  const infoClickHandler = () =>{
    window.location.href = "https://helpx.adobe.com/learning-manager/learners/feature-summary/social-learning-web-user.html";
  }
  return (
    <>
    { <Grid areas={[
          'header header header header ',
          'empty left centre right ',
          'footer footer footer footer '
        ]}
        columns={['.8fr', '1fr', '2fr' , '1.5fr' , '.8fr']}
        height="size-6000"
        flex
        >

        <View gridArea="header" UNSAFE_className={styles.bannerbg}>
          <div className={styles.bannerbg} >
            
            <div className={styles.bannerItems} >
            <h1 className={styles.socialLearningHeading}>{formatMessage({id:"alm.social.socialLearning" , defaultMessage:"Social Learning"})}</h1>
            <h4 className={styles.socialLearningMoto}>Where learning becomes social.  Learn anywhere and share it here with your peers.</h4>
            <button className={styles.infoButton} onClick={infoClickHandler}> Know More </button>
            </div>
          </div>
        </View>
       
        <View gridArea="left">
          <div className={styles.left}>
            {favBoardsData.length > 0 ? (
              <LeftSideBar favBoards={favBoardsData} loadMyBoards={loadMyBoards} />
            ) :  (
              <ALMLoader classes={styles.leftLoader} />
            )}
          </div>
        </View>
        <View gridArea="centre" UNSAFE_className={styles.mainContainer}>

         <PrimeCommunityBoardList />

        </View>
        <View gridArea="right">
          <>
          { skillData.length > 0? (
            <RightSideBar skillsData={skillData}/>
          ) : (
            <ALMLoader  classes={styles.rightLoader}/>
          ) }</>
        </View>


    </Grid>}
    </>
  );
};
export default SocialLearningPage;


