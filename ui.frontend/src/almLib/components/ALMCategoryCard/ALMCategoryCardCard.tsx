import { PrimeCatalog } from "../../models";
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

  const alm = getALMObject();
  
  let IMAGE_HEIGHT = 129;
  let IMAGE_HIDDEN_HEIGHT = 8;
  let title = item.name
  let description = item.description;
  let id = item.id;
  console.log(id)
  let imageHeight = hideImage ? IMAGE_HIDDEN_HEIGHT : IMAGE_HEIGHT;
  
  const color = GetTileColor(id);

  const onClickAction = () => {
    // console.log("Clicked on category card");
    // let queryParams = "?"
    // if (widget?.layoutAttributes?.source){
    //   queryParams += `catalogs&`
    // }
    // alm.navigateToCatalogPage(id);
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
