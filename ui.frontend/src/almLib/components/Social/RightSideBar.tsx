import styles from "./styles/SideBar.module.css"
import SectionLine from './SectionLine'
import { useIntl } from "react-intl";
import SkillsDialog from './SkillsDialog'
import ShareToSocialContainer from './ShareToSocialContainer'
import { ActionButton, DialogTrigger, Provider, defaultTheme} from '@adobe/react-spectrum'

const SKILLS="skills";
const FOLLOW="follow";
const LEADERBOARD="leaderboard";




const RightSideBar= (props:any) => {
  const { formatMessage} =useIntl();

  const src ="https://wallpapers.com/images/hd/tiger-predator-eyes-portrait-29kla8c3maawuxb8.webp" // default img 

  function Section(props : any) {
  

    return (
      <div className={styles.section}> 
      <div className={styles.title}>{props.title}<hr />
      </div>
      
      {props.data?.map((entry: any , i :number)=>{
        return (
        <div key={i}>
        { i < 5 && <SectionLine title={entry.name} type={props.type} src={props.src}/>}
        </div>)
      })}
      { props.type === SKILLS && 
      <Provider  theme={defaultTheme}>
      <DialogTrigger  type="modal" isDismissable >
      <ActionButton UNSAFE_className={styles.moreSkillsLink} >{formatMessage({id:"alm.social.text.seeAllModSkills", defaultMessage:"See All Mod Skills"})}</ActionButton>
        <SkillsDialog skills={props.data} />
      </DialogTrigger>
      </Provider>}
      
      </div> 
    );
  }
    return(
    <>
    <div className={styles.rightSideBar}>
        <ShareToSocialContainer />
        <div>
            <h1>{props.skills}</h1>
            
            {props.skillsData ? 
            <Section  type={SKILLS} 
            title={formatMessage({id:"alm.text.myModSkills" , defaultMessage:"My Mod Skills"})}
            src={src} data={props.skillsData}/> : <></>}
            {props.followData ? 
            <Section type={FOLLOW} 
            title={formatMessage({id:"alm.text.peopleIfollow" , defaultMessage:"People I follow"})}
            src={src} />:<></>}
            {props.leaderBoard? 
            <Section type={LEADERBOARD} 
            title={formatMessage({id:"alm.text.leaderboard" , defaultMessage:"Social Mod Leaderboard"})}
            src={src} />:<></>}

        </div>
    </div>
    </>
    );
}
export default RightSideBar;