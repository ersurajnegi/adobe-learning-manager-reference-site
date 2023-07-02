import styles from './styles/SideBar.module.css'
import Globe from "@spectrum-icons/workflow/Globe";
import Article from "@spectrum-icons/workflow/Article";


const BoardHtml = () =>{
    return(
    <>
        <div className={styles.board}>
        <div className={styles.gridContainer}>
            <div className={styles.title} > Boards </div> 
        </div>

        <div className={styles.gridContainer}>
            <div className={styles.primeBoardIcon}>  <Article  /> </div>
            <div >My Boards</div>
            <div className={styles.primeBoardIcon}>  <Globe  /> </div>
            <div >All Boards</div>
        </div>
        </div>

    </>
    ) ;
}
const FavHtml = () =>{
    return(
    <>
        <div className={styles.Board}>
        <div className={styles.gridContainer}>
            <div className={styles.title}>  Favorites</div> 
        </div>

        <div className={styles.content}>  Your favorite boards will appear here </div>
        </div>

    </>
    ) ;
}
const LeftSideBar= () => {
    return (
        <>
        <div className={styles.leftSideBar}>
            <BoardHtml />
            <FavHtml />
        </div>
        </>
        );
}
export default LeftSideBar;