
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
    fetchFollowers,
    fetchFavouriteBoards,
  } = useSocial();
  const DEFAULT_SORT_VALUE = "-dateUpdated";
  const DEFAULT_SKILL = "";
  const {skills , fetchSkills} = useSkills();
  const [selectedSortFilter, setSelectedSortFilter] = useState( DEFAULT_SORT_VALUE);
  const [isMyBoards , setIsMyBoards] = useState(true);
  const {
    fetchBoards,
  } = useBoards(selectedSortFilter, DEFAULT_SKILL);
  useEffect(()=>{
    fetchSkills(false ,"50");
    fetchFollowers();
    fetchFavouriteBoards();
    
  } ,[] );

  const loadMyBoards = (status:boolean) => {
        setIsMyBoards(status);
        fetchBoards(selectedSortFilter, DEFAULT_SKILL , status);
  };
  const infoClickHandler = () =>{
    const new_window= window.open("https://helpx.adobe.com/learning-manager/learners/feature-summary/social-learning-web-user.html","_BLANK");
    new_window?.open();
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
            <h1 className={styles.socialLearningHeading}>{formatMessage({id:"alm.social.text.socialLearning" , defaultMessage:"Social Learning"})}</h1>
            <h4 className={styles.socialLearningMoto}>{formatMessage({id:"alm.social.text.socialLearningMotto" , defaultMessage:"Where learning becomes social.  Learn anywhere and share it here with your peers."})}</h4>
            <button className={styles.infoButton} onClick={infoClickHandler}>{formatMessage({id:"alm.social.text.knowMore" , defaultMessage:"Know More"})}</button>
            </div>
          </div>
        </View>
       
        <View gridArea="left">
          <div className={styles.left}>
            {userFavBoards.length > 0 ? (
              <LeftSideBar favBoards={userFavBoards} loadMyBoards={loadMyBoards} />
            ) :  (
              <ALMLoader classes={styles.leftLoader} />
            )}
          </div>
        </View>
        <View gridArea="centre" UNSAFE_className={styles.mainContainer}>

         <PrimeCommunityBoardList selectedSortFilter={selectedSortFilter} setSelectedSortFilter={setSelectedSortFilter} isMyBoards={isMyBoards} />

        </View>
        <View gridArea="right">
          <>
          { skills.length > 0? (
            <RightSideBar skillsData={skills}/>
          ) : (
            <ALMLoader  classes={styles.rightLoader}/>
          ) }</>
        </View>


    </Grid>}
    </>
  );
};
export default SocialLearningPage;


