import { CategorySource, CategoryWidgetAttributes, PrimeCatalog } from "../../models";
import { getALMObject } from "../../utils/global";
import { GetTileColor } from "../../utils/themes";
import { Widget } from "../../utils/widgets/common";
import styles from "./ALMCategoryCard.module.css";

export default function ALMCategoryCard({
  widget,
  item,
  account,
  user,
  index,
  hideImage = false,
  hideDescription = false,
}: {
  hideImage?: boolean;
  hideDescription?: boolean;
  widget: Widget;
  item: PrimeCatalog | any;
  account: any;
  user: any;
  index: number;
}) {
  const widgetAttributes =  widget.attributes as CategoryWidgetAttributes;
  const alm = getALMObject();
  let IMAGE_HEIGHT = 129;
  let IMAGE_HIDDEN_HEIGHT = 8;
  let title = item.name
  let description = item.description;
  let id = item.id;
  let imageHeight = hideImage ? IMAGE_HIDDEN_HEIGHT : IMAGE_HEIGHT;
  
  const color = GetTileColor(id);
  
  const navigateToCatalog = () => {
    let catalogPath = alm.getALMConfig().catalogPath;
    let searchParams = "?";
    const source =widgetAttributes?.source;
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
    console.log(`${searchParams}`);
    alm.navigateToCatalogPage(`${searchParams}`);
  };
  const onClickAction = () => {
    navigateToCatalog();
  }

  return (
    <a>
    <div className={styles.cardContainer} onClick={onClickAction}>
      <div className={styles.card}>

        <div className={`${styles.header}`} style={{ height: `${imageHeight}px`, backgroundColor:color }}></div>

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
