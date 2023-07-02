import Send from "@spectrum-icons/workflow/Send";
import styles from "./styles/SideBar.module.css"
const SKILLS="skills";
const FOLLOW="follow";
const LEADERBOARD="leaderboard";
const SectionLine= (props :any) =>{
    let thumbnail =<><div className={styles.sectionImage}><Send /></div></>;
    if(props.type!==SKILLS && props.src){
        thumbnail= <div className={styles.sectionImageContainer} >  <img  className={styles.sectionImage} src={props.src} alt="image here" /></div> ; 
    }
    let metaData;
    if( props.count){
        metaData =<> {props.count}
        { (props.type==LEADERBOARD)? 
                (<> Points</>) 
                :
                (<> Posts</>)}</>
    }
    return(
        <>
        <div className={styles.sectionGridContainer} >
       
            {thumbnail}
            
            <div>
                <div className={styles.subTitle} >{props.title}</div>
                <div className={styles.metaData}>
                    {metaData}
                </div>


            </div>
            
        </div>
        </>
    );

}
export default SectionLine;