import styles from './styles/SideBar.module.css'
import Globe from "@spectrum-icons/workflow/Globe";
import Article from "@spectrum-icons/workflow/Article";
import SectionLine from './SectionLine';
import { LEADERBOARD, SKILLS , FAVOURITES , FOLLOW } from "../../utils/constants";
import { getALMObject } from '../../utils/global';
import { useState } from 'react';

const BoardHtml = (props: any) =>{
    const loadMyBoardsPage=(status:boolean)=>{
        props.loadMyBoards(status);
    }
    return(
    <>
        <div className={styles.board}>
        <div className={styles.gridContainer}>
            <div className={styles.title} > Boards </div> 
        </div>

        <div className={styles.gridContainer}>
            <div className={`${styles.primeBoardIcon} ${styles.pointer}`} onClick={() => loadMyBoardsPage(true)}>  <Article  /> </div>
            <div 
            className={styles.pointer} 
            onClick={() => loadMyBoardsPage(true)} 
            tabIndex={0}
            >My Boards</div>
            <div className={`${styles.primeBoardIcon} ${styles.pointer}` } onClick={() => loadMyBoardsPage(false)}>  <Globe  /> </div>
            <div 
            className={styles.pointer} 
            onClick={() => loadMyBoardsPage(false)} 
            tabIndex={0}
            >All Boards</div>
        </div>
        </div>

    </>
    ) ;
}
const FavHtml = (props :any) =>{
    const alm = getALMObject();
    return(
    <>
        <div className={styles.Board}>
        <div className={styles.gridContainer}>
            <div className={styles.title}>  Favorites</div> 
        </div>

        <div className={styles.content}> 
        {props.favBoards.map((item: any) =>{
            
            return (
            <div key={item.name}className={styles.pointer} role='link' onClick={()=>{alm.navigateToBoardDetailsPage(item.id)}}>
                <SectionLine title={item.name} type= {FAVOURITES}/>
            </div>
            )

        })}

         </div>
        </div>

    </>
    ) ;
}
const LeftSideBar= (props:any) => {
    return (
        <>
        <div className={styles.leftSideBar}>
            <BoardHtml loadMyBoards={props.loadMyBoards}/>
            <FavHtml favBoards={props.favBoards}/>
        </div>
        </>
        );
}
export default LeftSideBar;