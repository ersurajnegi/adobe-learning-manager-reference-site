import styles from './styles/SideBar.module.css'
import Globe from "@spectrum-icons/workflow/Globe";
import Article from "@spectrum-icons/workflow/Article";
import SectionLine from './SectionLine';
import { LEADERBOARD, SKILLS , FAVOURITES , FOLLOW } from "../../utils/constants";
import { getALMObject } from '../../utils/global';
import { useState } from 'react';
import { Grid, View } from '@adobe/react-spectrum';

const BoardHtml = (props: any) =>{
    const loadMyBoardsPage=(status:boolean)=>{
        const ele1 =  document.getElementById('gridElement1') as HTMLDivElement;
        const ele2 =  document.getElementById('gridElement2') as HTMLDivElement;

        if(status){
            ele1.classList.add(styles.hovered);
            ele2.classList.remove(styles.hovered)
        }
        else {
            ele2.classList.add(styles.hovered);
            ele1.classList.remove(styles.hovered);
        }
        
        
        props.loadMyBoards(status);
    }
    const [isActive , setActive ] = useState(false);
    let clickedCss = isActive ? styles.active : "";
    return(
    <>
        <Grid areas={
        ['header',
            'left',
                'right']}
            >
        
     
        <View gridArea="header" >
            <div className={styles.title2} > BOARDS </div> 
        </View>
        
        <View gridArea="left">
            <Grid areas={['header header']}
            columns={['.35fr', '1fr']}
            UNSAFE_className={`${styles.hoverit}  ${styles.pointer}`}
            id='gridElement1'>
            <div className={`${styles.primeBoardIcon}`} onClick={() => loadMyBoardsPage(true)}>  <Article  /> </div>
     
            
            <div 
        
            onClick={() => loadMyBoardsPage(true)} 
            tabIndex={0}
            >My Boards</div>
            </Grid>
        </View>
        <View gridArea="right">
            <Grid areas={['header header']}
            columns={['.35fr', '1fr']}
            UNSAFE_className={`${styles.hoverit}  ${styles.pointer}`}
            id='gridElement2'>
            <div className={`${styles.primeBoardIcon}`} onClick={() => loadMyBoardsPage(false)}>  <Globe  /> </div>
            <div 
            onClick={() => loadMyBoardsPage(false)} 
            tabIndex={0}
            >All Boards</div>
            </Grid>
        </View>


        </Grid>

    </>
    ) ;
}
const FavHtml = (props :any) =>{
    const alm = getALMObject();
    return(
    <>
        <Grid areas={['header']} >
        <View gridArea="header" >
            <div className={styles.title}>  Favorites</div> 
        </View>
    
        
        {props.favBoards.map((item: any) =>{
            
            return (
            <div key={item.name}className={`${styles.pointer} ${styles.favArea} ${styles.hoverit2}`} role='link' onClick={()=>{alm.navigateToBoardDetailsPage(item.id)}}>
                <SectionLine title={item.name} type= {FAVOURITES}/>
            </div>
            )

        })}
        </Grid>

    </>
    ) ;
}
const LeftSideBar= (props:any) => {
    return (
        <>
        <div className={styles.leftSideBar}>
            <BoardHtml loadMyBoards={props.loadMyBoards}/>
            <hr/>
            <FavHtml favBoards={props.favBoards}/>
            <hr/>
        </div>
        </>
        );
}
export default LeftSideBar;