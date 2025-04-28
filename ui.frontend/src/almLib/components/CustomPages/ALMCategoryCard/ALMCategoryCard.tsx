import {useCategoryCard} from '../../../hooks/customPages';
import {CategorySource, PrimeCatalog} from '../../../models';
import styles from './ALMCategoryCard.module.css';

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

  return (
    <a id={`category-card-${id}`} key={index}>
      <div
        className={styles.cardContainer}
        onClick={item.pageId ? navigateToCustomPage : navigateToCatalog}
      >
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
