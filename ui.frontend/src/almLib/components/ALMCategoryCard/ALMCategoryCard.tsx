import { useEffect } from "react";
import { CategorySource, PrimeCatalog } from "../../models";
import { getALMObject } from "../../utils/global";
import { GetTileColor } from "../../utils/themes";
import styles from "./ALMCategoryCard.module.css";

const ALMCategoryCard = ({
  item,
  index,
  source,
  hideImage = false,
  hideDescription = false,
}: {
  hideImage?: boolean;
  hideDescription?: boolean;
  source : CategorySource;
  item: PrimeCatalog | any;
  index: number;
}) => {

  const alm = getALMObject();
  let IMAGE_HEIGHT = 160;
  let IMAGE_HIDDEN_HEIGHT = 8;
  let title = item.name
  let description = item.description;
  let id = item.id;
  let imageHeight = hideImage ? IMAGE_HIDDEN_HEIGHT : IMAGE_HEIGHT;
  let imageUrl = item.imageUrl;
  const color = GetTileColor(id);
  useEffect (() => {}
  , []);
  const navigateToCatalog = () => {
    let searchParams = "?";
    if (item.pageId){
      console.log("Page ID", item.pageId);
      return;
    }
    if (source == CategorySource.CATALOGS){
      searchParams += `catalogs=${id}`
    }
    else if (source == CategorySource.ROLES){
      searchParams += `roles=${title}`
    }
    else if (source == CategorySource.PRODUCTS){
      searchParams += `products=${title}`
    }
    else{
      console.log("Unknown source type", source);
    }
    alm.navigateToCatalogPage(`${searchParams}`);
  };
  const onClickAction = () => {
    navigateToCatalog();
  }

  return (
    <a id={`category-card-${id}`}>
    <div className={styles.cardContainer} onClick={onClickAction}>
      <div className={styles.card}>

        {imageUrl && !hideImage ? (
          <img
            src={imageUrl}
            alt={title}
            className={`${styles.header} ${styles.centeredImage}`}
            style={{ 
              height: `${imageHeight}px`, 
              backgroundColor: color
              }}
          />
        ) : (
          <div
            className={`${styles.header}`}
            style={{ height: `${imageHeight}px`, backgroundColor: color }}
          ></div>
        )}
        <div className={styles.content}>
          <div className={styles.title}>{title}</div>
          {hideDescription != true && (
            <p className={styles.description}>
              {description}
            </p>
          )}
        </div>
      </div>
    </div>
    </a>
  );
}
export default ALMCategoryCard;