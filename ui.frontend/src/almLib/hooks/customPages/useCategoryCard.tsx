import { CategorySource, PrimeCatalog } from '../../models';
import { CATALOG } from '../../utils/constants';
import { getALMConfig, getALMObject } from '../../utils/global';
import { getLocalizedData } from '../../utils/hooks';
import { GetTileColor } from '../../utils/themes';

export const IMAGE_HEIGHT = 160;
export const IMAGE_HIDDEN_HEIGHT = 8;

interface UseCategoryCardProps {
  item: PrimeCatalog | any;
  source: CategorySource;
  hideImage?: boolean;
}

export const useCategoryCard = ({ item, source, hideImage = false }: UseCategoryCardProps) => {
  const alm = getALMObject();
  const isCatalog = item?.type === CATALOG;
  const { id, name } = item;
  const imageHeight = hideImage ? IMAGE_HIDDEN_HEIGHT : IMAGE_HEIGHT;
  const imageUrl =
    isCatalog && item?.contentImageUrl
      ? (item?.contentImageUrl as string)
      : (item?.imageUrl as string);
  const description =
    isCatalog && item?.localizedMetadata
      ? getLocalizedData(item?.localizedMetadata || [], getALMConfig().locale)?.overview
      : item?.description;
  const color = GetTileColor(id);

  const navigateToCatalog = () => {
    const params = {
      // selectedListableCatalogIds: source === CategorySource.CATALOGS ? id : '',
      // selectedRecommendationRoles: source === CategorySource.ROLES ? name : '',
      // selectedRecommendationProducts: source === CategorySource.PRODUCTS ? name : '',
      catalogs: source === CategorySource.CATALOGS ? id : '',
      roles: source === CategorySource.ROLES ? name : '',
      products: source === CategorySource.PRODUCTS ? name : '',
    };
    alm.navigateToCatalogPage(params);
  };

  const navigateToCustomPage = () => {
    if (item.pageId && typeof alm.navigateToCustomPage === 'function') {
      alm.navigateToCustomPage(item.pageId);
      return;
    } else {
      navigateToCatalog();
    }
  };

  return {
    imageHeight,
    imageUrl,
    color,
    name,
    description,
    id,
    navigateToCatalog,
    navigateToCustomPage,
  };
};
