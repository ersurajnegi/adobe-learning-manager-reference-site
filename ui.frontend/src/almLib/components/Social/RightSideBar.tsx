import Send from "@spectrum-icons/workflow/Send";
import styles from "./styles/SideBar.module.css"
import SectionLine from './SectionLine'
import { Divider } from "@adobe/react-spectrum";
const SKILLS="skills";
const FOLLOW="follow";
const LEADERBOARD="leaderboard";



function Section(props : any) {
  

  return (
    <div className={styles.section}> 
    <div className={styles.title}>{props.title}<hr />
    </div>
    
    {props.data?.map((entry: string , i :number)=>{
      return (
      <div key={i}>
      <SectionLine title={entry} type={props.type} src={props.src}/>
      </div>)
    })}
    
    
    </div> 
  );
}
const RightSideBar= (props:any) => {
    const src ="https://wallpapers.com/images/hd/tiger-predator-eyes-portrait-29kla8c3maawuxb8.webp"
    return(
    <>
    <div className={styles.rightSideBar}>
        <div>
            <h1>{props.skills}</h1>
            
            {props.skillsData ? <Section  type={SKILLS} title="My Mod Skills" src={src} data={props.skillsData}/> : <></>}
            {props.followData ? <Section type={FOLLOW} title="People I follow" src={src} />:<></>}
            {props.leaderBoard? <Section type={LEADERBOARD} title="Social Mod Leaderboard" src={src} />:<></>}

        </div>
    </div>
    </>
    );
}
export default RightSideBar;