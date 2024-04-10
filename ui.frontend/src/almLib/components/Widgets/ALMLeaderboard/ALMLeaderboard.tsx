import { useEffect, useState } from "react";
import styles from "./ALMLeaderboard.module.css"
import { useLeaderboard } from "../../../hooks/widgets/leaderboard/useLeaderboard";
import { getALMAccount, getALMUser } from "../../../utils/global";
import { PrimeUser } from "../../../models";
import { GetTranslation, GetTranslationReplaced, GetTranslationsReplaced } from "../../../utils/translationService";
import { BRONZE_LEVEL_SVG, CONFETTI_SVG, GOLD_LEVEL_SVG, IDLE_MAN_SVG, PLATINUM_LEVEL_SVG, SILVER_LEVEL_SVG } from "../../../utils/inline_svg";
import { GetLeaderBoardPageLink, SendLinkEvent } from "../../../utils/widgets/base/EventHandlingBase";

const ALMLeaderboard = (props:any) =>{
    const {widget,doRefresh} = props;
    const {getCompetitors} = useLeaderboard();

    const cardWidth = `${widget.layoutAttributes?.widthInNumber - 20}px`;

    const [users,setUsers] = useState<PrimeUser[]>();
    const [showFirstTimeView, setShowFirstTimeView] = useState(false);
    const [pointsEarned, setPointsEarned] = useState<number>(0);
    const [currUser, setCurrUser] = useState<PrimeUser>();
    const [showLeaderboard, setShowLeaderboard] = useState(false);
    const [allLevelsAchieved,setAllLevelsAchieved] = useState(false);
    const [previousLevelStr,setPreviousLevelStr] = useState('');
    const [nextLevelStr,setNextLevelStr] = useState('');
    const [previousLevelImage,setPreviousLevelImage] = useState<JSX.Element>();
    const [pointsAwayFromNextLevelText,setPointsAwayFromNextLevelText] = useState('');
    const [levelProgressPercent,setLevelProgressPercent] = useState(0);
    const [pointsAwayFromNextLevel,setPointsAwayFromNextLevel] = useState(0);

    useEffect(()=>{
        computeCompetitorsList();
    },[])

    useEffect(()=>{
        renderLeaderboard();
    },[pointsEarned,doRefresh])
    
    async function computeCompetitorsList(){
       const competitorsResponse =  await getCompetitors();
       let currentUser:any =  await getALMUser();
       currentUser = currentUser.user
       setCurrUser(currentUser);
       setPointsEarned(currentUser?.pointsEarned);
              const competitors = competitorsResponse.userList;
       const numCompetitors = competitors.length;
       let currentUserPresentInCompetitors = false;
      
       for (let i = 0; i < numCompetitors; i++) {
        if (competitors[i].id == currentUser?.id) {
          currentUserPresentInCompetitors = true;
        }
      }
      if(!currentUserPresentInCompetitors) {
            if (numCompetitors === 4) {
            competitors.pop();
            }
            competitors.push(currentUser);
        }
     setUsers(competitors);
      setShowLeaderboard(true);
    computeProgress(currentUser?.pointsEarned);  
           }

    async function computeProgress(points:number) {
        const account = await  getALMAccount();
        const gamificationLevels =account?.gamificationLevels;
        // const tempPointsEarned = pointsEarned;
        const numLevels = gamificationLevels.length;
        const highestLevel = gamificationLevels[numLevels - 1];
        if (points >= highestLevel.points) {
            setAllLevelsAchieved(true);
            setPreviousLevelStr(GetTranslation('lb.platinum'));
            return;
        }
        for (let i = 0; i < numLevels; i++) {
        const nextLevelPoints = gamificationLevels[i].points;
        let firstTimeView = false;
            if (points < nextLevelPoints) {
                let nextLevelName = '';
                switch (i) {
                case 0:
                    firstTimeView = true;
                    setShowFirstTimeView(firstTimeView);
                    nextLevelName = GetTranslation('lb.bronze');
                    setNextLevelStr(nextLevelName);
                    break;
                case 1:
                    setPreviousLevelImage(BRONZE_LEVEL_SVG());
                    setPreviousLevelStr( GetTranslation('lb.bronze'));
                    nextLevelName = GetTranslation('lb.silver');
                    setNextLevelStr(nextLevelName);
                    break;
                case 2:
                    setPreviousLevelImage(SILVER_LEVEL_SVG());
                    setPreviousLevelStr(GetTranslation('lb.silver'));
                    nextLevelName = GetTranslation('lb.gold');
                    setNextLevelStr(nextLevelName);
                    break;
                case 3:
                    setPreviousLevelImage(GOLD_LEVEL_SVG());
                    setPreviousLevelStr(GetTranslation('lb.gold'));
                    nextLevelName = GetTranslation('lb.platinum');
                    setNextLevelStr(nextLevelName);
                    break;
                }
                let levelProgressPercent = (points/nextLevelPoints)*100
                setLevelProgressPercent(levelProgressPercent);
                setPointsAwayFromNextLevel((nextLevelPoints - points));

                setPointsAwayFromNextLevelText(GetTranslationsReplaced('lb.noLevel.pointsAway', {
                x: nextLevelPoints - points,
                level: nextLevelName,
                }));

                return;
            }
        }
    }

   
    const renderProgressBar = () => {
        return (
            <div
                className={styles.ALMLeaderboardProgressBar}
                data-automationid="alm_leaderboard_progressBar"
                aria-label={GetTranslationReplaced(
                'progessPercent',
                levelProgressPercent ? levelProgressPercent.toString() : '0'
                )}
                title={GetTranslationReplaced(
                'progessPercent',
                levelProgressPercent ? levelProgressPercent.toString() : '0'
                )}
            >
                <div
                    className={styles.ALMLeaderboardProgressPercent}
                    style={{ width: `${levelProgressPercent>2?levelProgressPercent:2}%`, borderRadius:"8px"} }
                ></div>
            </div>
        )
    }

    const renderFirstTimeView = () => {
        return (
            <>
               <div className = {styles.ALMNoLevelAchieved}>
                 {pointsEarned===0?GetTranslation("lb.getStarted"):GetTranslation("lb.keepGoing")}
                <div className={styles.ALMpointsText}>
                    {GetTranslation("lb.yourPoints")} 
                    <span className={styles.ALMBoldText}>{pointsEarned}</span> 
                </div>
                {renderProgressBar()}
                <div className = {styles.ALMNoLevelAchievedTextContainer}>{pointsAwayFromNextLevelText}</div>
                </div>                    
            </>
        )
    }

     const renderCurrentLevelView = () =>{
        return(<>
             <div className={styles.ALMLevelBadgeSvg}>
                    {previousLevelImage}
                </div>
                <div className={styles.ALMLevelProgressContainer}>
                    <div 
                     data-automationid="ALMYourLevel"
                     aria-label={GetTranslation("lb.yourLevel")}
                    >
                        {GetTranslation("lb.yourLevel")}
                    </div>
                    <div 
                     className={`${styles.ALMBoldText} ${styles.ALMFont32}`}
                     data-automationid="ALMLevelText"
                     aria-label={previousLevelStr}
                     title={previousLevelStr}
                    >
                        {previousLevelStr}
                    </div>
                    {renderProgressBar()}
                    <div 
                     aria-label={`${GetTranslationsReplaced('lb.points', {x: pointsAwayFromNextLevel})}${GetTranslation("lb.pointsAway")}${nextLevelStr}`}
                     data-automationid="ALMPointsToNextLevelText"
                     >
                        <span className={styles.ALMBoldText}>
                           {GetTranslationsReplaced('lb.points', {x: pointsAwayFromNextLevel})}
                        </span>
                        {GetTranslation("lb.pointsAway")} {nextLevelStr} 
                    </div>
                </div>
            </>
        )     
    }


    const renderAllLevelsAchievedView = () => {
        return(<>
                <div className = {styles.ALMAllLevelsAchievedSvgGroup} data-automationid="ALMAllLevelsAchievedSvgGroup">
                    <div>{BRONZE_LEVEL_SVG()}{SILVER_LEVEL_SVG()}</div>
                    <div>{GOLD_LEVEL_SVG()}{PLATINUM_LEVEL_SVG()}</div>
                </div>
                <div className = {styles.ALMAllLevelsAchievedTextContainer} data-automationid="ALMAllLevelsAchievedTextBox" >
                    <div className={styles.confettiText} data-automationid="ALMLbConfettiText" aria-hidden="true">🎉</div>
                    <div className={styles.text} aria-label={GetTranslation("lb.allLevelsAchieved")} data-automationid="ALMAllLevelsAchievedText">
                        {GetTranslation("lb.allLevelsAchieved")}
                    </div>
                    <div aria-label={`${GetTranslation("lb.yourPoints")} ${pointsEarned}`}>
                        <span className={styles.ALMSubtleText}>{GetTranslation("lb.yourPoints")} </span>
                        <span className={styles.ALMBoldText} aria-hidden="true"> {pointsEarned}</span>
                    </div>
                </div>
            </>
        )
    }

    const renderCompetitorsList = () => {
       return (
            <>{users?.length? 
                <table className = {styles.ALMCompetitorsList} data-automationid="ALMCompetitorsTable">
                    {users?.map(user=>(
                        <tr style={currUser?.id===user.id?{fontWeight:700}:{}}>
                            <td aria-label={user.name} data-automationid={`ALMUserName${user.name}`}>
                                {user.name}{currUser?.id===user.id?" (You)":""}
                            </td>
                            <td 
                             aria-label={`${GetTranslationsReplaced("lb.points",{x:user.pointsEarned})},`} 
                             className = {styles.ALMCompetitorsPoints}
                             data-automationid={`ALMUserPoints${user.name}`}
                            >
                                {user.pointsEarned}
                            </td>
                        </tr>
                        ))
                    }
                </table>
                :
                <div className={styles.ALMNoCompetitors} data-automationid="ALMNoCompetitorsContainer">
                    <div className={styles.ALMNoCompetitorSvg} data-automationid="ALMExploreLeaderboardSvg">
                        {IDLE_MAN_SVG()}
                    </div>
                    <div 
                     data-automationid="ALMLbLeadWayText" 
                     aria-label={GetTranslation("lb.leadWay")}
                     className={styles.ALMSubtleText}
                    >
                        {GetTranslation("lb.leadWay")}
                    </div>
                    <button 
                     data-automationid="ALMExploreLeaderboardButton"
                     aria-label={GetTranslation('lb.explore')}
                     onClick = {() => (SendLinkEvent(`${GetLeaderBoardPageLink()}#leaderboard`))}
                     className={styles.ALMLeaderboardLink}
                    >
                        {GetTranslation('lb.explore')}
                    </button>
                </div>}
            </>
        ) 
    }

    const levelToRender = () => {
        if(showFirstTimeView){
            return renderFirstTimeView();
        }else if(allLevelsAchieved){
            return renderAllLevelsAchievedView();
        }
        return renderCurrentLevelView(); 
    }

    const renderLeaderboard = () => {
        return (
            <div 
             style={{ width: cardWidth }} 
             className={styles.ALMLeaderboardWidget} 
             data-automationid="ALMLeaderboardWidget"
             tabIndex={0}>
                <div className={styles.ALMLevelContainer}  data-automationid="ALMLeaderboardLevelContainer"> 
                    {levelToRender()}
                </div>
                {renderCompetitorsList()}
            </div>
        );
    }


    return(
        <>
            {showLeaderboard?renderLeaderboard():null}
        </> 
    )

}

export default ALMLeaderboard;