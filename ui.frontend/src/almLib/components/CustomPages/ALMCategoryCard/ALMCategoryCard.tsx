import { useCategoryCard } from "../../../hooks/customPages";
import { CategorySource, PrimeCatalog } from "../../../models";
import styles from "./ALMCategoryCard.module.css";
import { useCustomPageContextProvider } from "../../../contextProviders/ALMCustomPageProvider";

const ALMCategoryCard = ({
  item,
  index,
  source,
  hideImage = false,
  hideDescription = false,
}: {
  hideImage?: boolean;
  hideDescription?: boolean;
  source: CategorySource;
  item: PrimeCatalog | any;
  index: number;
}) => {
  const { disableLinks } = useCustomPageContextProvider();
  const {
    imageHeight,
    imageUrl,
    color,
    name,
    description,
    id,
    navigateToCatalog,
    navigateToCustomPage,
  } = useCategoryCard({ item, source, hideImage });

  const handleCardClick = () => {
    if (!disableLinks) {
      if (item.pageId) {
        navigateToCustomPage();
      } else {
        navigateToCatalog();
      }
    }
  };

  return (
    <a 
      id={`category-card-${id}`}  
      key={index}
      href="javascript:void(0)"
      tabIndex={disableLinks ? -1 : 0}
      className={styles.cardLink}
      onClick={handleCardClick}
    >
      <div className={styles.cardContainer}>
        <div className={styles.card}>
          {imageUrl && !hideImage ? (
            <img
              src={imageUrl}
              alt={name}
              className={`${styles.header} ${styles.centeredImage}`}
              style={{
                height: `${imageHeight}px`,
                backgroundColor: color,
              }}
            />
          ) : (
            <div
              className={`${styles.header}`}
              style={{ height: `${imageHeight}px`, backgroundColor: color }}
            ></div>
          )}
          <div className={styles.content}>
            <div className={styles.title}>{name}</div>
            {!hideDescription && (
              <p className={styles.description}>{description}</p>
            )}
          </div>
        </div>
      </div>
    </a>
  );
};

export default ALMCategoryCard;