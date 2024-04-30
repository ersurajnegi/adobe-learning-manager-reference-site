import { PrimeAccount } from "../models";
import { getQueryParamsFromUrl } from "./global";

interface SortOption {
  id: string;
  name: string;
}

interface SortConfig {
  [key: string]: { options: string[]; defaultOption: string };
}

const sortConfigs: SortConfig = {
  default: {
    options: ["name", "-name", "-date"],
    defaultOption: "-date",
  },
  myLearning: {
    options: ["name", "-name", "dueDate"],
    defaultOption: "-dueDate",
  },
  catalog: {
    options: [
      "name",
      "-name",
      "-date",
      "-recommendationScore",
      "effectiveness",
      "-rating",
    ],
    defaultOption: "-date",
  },
  search: {
    options: [
      "name",
      "-name",
      "-date",
      "effectiveness",
      "-rating",
      "relevance",
    ],
    defaultOption: "relevance",
  },
};

//To check - make it work without passing the getTranslation function
export const allSortOptions = (GetTranslation: Function) => {
  return [
    { id: "-date", name: GetTranslation("alm.picker.sort.recentlyPublished") },
    { id: "name", name: GetTranslation("alm.picker.sort.nameAZ") },
    { id: "-name", name: GetTranslation("alm.picker.sort.nameZA") },
    { id: "dueDate", name: GetTranslation("alm.picker.sort.dueDate") },
    {
      id: "-recommendationScore",
      name: GetTranslation("alm.picker.sort.mostRecommended"),
    },
    {
      id: "effectiveness",
      name: GetTranslation("alm.picker.sort.effectiveness", true),
    },
    { id: "-rating", name: GetTranslation("alm.picker.sort.rating") },
    { id: "relevance", name: GetTranslation("alm.picker.sort.relevance") },
  ];
};

export const getAvailableSortOptions = (
  account: PrimeAccount,
  GetTranslation: Function
) => {
  const queryParams = getQueryParamsFromUrl();
  const isPrlEnabled = account?.prlCriteria?.enabled;

  let sortType: string[];
  let defaultOption: string;

  if (queryParams["myLearning"]) {
    ({ options: sortType, defaultOption } = sortConfigs.myLearning);
  } else {
    const searchOrCatalog = queryParams["searchText"] ? "search" : "catalog";
    ({ options: sortType, defaultOption } = sortConfigs[searchOrCatalog]);

    if (isPrlEnabled && searchOrCatalog === "catalog") {
      defaultOption = "-recommendationScore";
    }

    const shouldKeep = (type: string) => {
      switch (type) {
        case "-recommendationScore":
          return isPrlEnabled;
        case "effectiveness":
          return account?.showEffectiveness;
        case "-rating":
          return account?.showRating;
        default:
          return true;
      }
    };

    sortType = sortType.filter(shouldKeep);
  }
  const sortTypeFromURL = getQueryParamsFromUrl()?.sort;
  defaultOption = sortTypeFromURL ? sortTypeFromURL : defaultOption;

  const availableSortOptions = allSortOptions(GetTranslation).filter((option) =>
    sortType.includes(option.id)
  );

  return { availableSortOptions, defaultOption };
};
