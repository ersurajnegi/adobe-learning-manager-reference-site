import { CategorySource, PrimeCatalog } from "../../models";
import { getALMObject } from "../../utils/global";
import { GetTileColor } from "../../utils/themes";


export const IMAGE_HEIGHT = 160;
export const IMAGE_HIDDEN_HEIGHT = 8;

interface UseCategoryCardProps {
  item: PrimeCatalog | any;
  source: CategorySource;
  hideImage?: boolean;
}

export const useCategoryCard = ({ item, source, hideImage = false }: UseCategoryCardProps) => {
  const alm = getALMObject();
  const { id, name, description } = item;
  const imageHeight = hideImage ? IMAGE_HIDDEN_HEIGHT : IMAGE_HEIGHT;
  const imageUrl = item.imageUrl;
  const color = GetTileColor(id);

  const navigateToCatalog = () => {
    let params = {};
    if (source === CategorySource.CATALOGS) {
      params = { selectedListableCatalogIds: id };
    } else if (source === CategorySource.ROLES) {
      params = { selectedRecommendationRoles: name };
    } else if (source === CategorySource.PRODUCTS) {
      params = { selectedRecommendationProducts: name };
    }
    alm.navigateToCatalogPage(params);
  };

  const navigateToCustomPage = () => {
    if (item.pageId) {
      console.log("Page ID", item.pageId);
      alm.navigateToCustomPage(item.pageId);
      return;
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