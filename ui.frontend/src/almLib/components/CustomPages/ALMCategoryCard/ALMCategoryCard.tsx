<<<<<<< HEAD
import { useCategoryCard } from "../../../hooks/customPages";
import { CategorySource, PrimeCatalog } from "../../../models";
import styles from "./ALMCategoryCard.module.css";
import { useCustomPageContextProvider } from "../../../contextProviders/ALMCustomPageProvider";
=======
import {useCategoryCard} from '../../../hooks/customPages';
import {CategorySource, PrimeCatalog} from '../../../models';
import styles from './ALMCategoryCard.module.css';
>>>>>>> develop

const ALMCategoryCard = ({
  item,
  index,
  source,
  hideImage = false,
  hideDescription = false,
  disableLinks = false,
}: {
  hideImage?: boolean;
  hideDescription?: boolean;
  source: CategorySource;
  item: PrimeCatalog | any;
  index: number;
  disableLinks?: boolean;
}) => {
  const {
    imageHeight,
    imageUrl,
    color,
    name,
    description,
    id,
    navigateToCatalog,
    navigateToCustomPage,
  } = useCategoryCard({item, source, hideImage});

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
            <div
              role="img"
              aria-label={name}
              aria-hidden="true"
              className={`${styles.header} ${styles.centeredImage}`}
              style={{
                height: `${imageHeight}px`,
                backgroundColor: color,
                backgroundImage: `url(${imageUrl})`,
              }}
            ></div>
          ) : (
            <div
              className={`${styles.header}`}
              style={{height: `${imageHeight}px`, backgroundColor: color}}
            ></div>
          )}
          <div className={styles.content}>
            <div className={styles.title}>{name}</div>
            {!hideDescription && <p className={styles.description}>{description}</p>}
          </div>
        </div>
      </div>
    </a>
  );
};

export default ALMCategoryCard;
