import { Button, Flex, SearchField, View, Text, ListBox, Item } from "@adobe/react-spectrum";
import { GetTranslation } from "../../../utils/translationService";
import styles from "./PrimeCatalogFilters.module.css";
import { ALMLoader } from "../../Common/ALMLoader";
import { ALL, FILTER } from "../../../utils/constants";
import store from "../../../../store/APIStore";
import PrimeCheckbox from "./PrimeCheckBox";
import { useCallback, useEffect, useMemo } from "react";
import { UpdateFiltersEvent } from "../../../utils/filters";
import React from "react";

const PrimeCatalogFilterListItem: React.FC<any> = React.memo((props: any) => {
  const {
    filter,
    searchFilters,
    updateFilters,
    clearFilterSearch,
    showNoResultsFound,
    showFiltersOnMobile,
  } = props;

  if (!filter) {
    return null;
  }

  const filterContainerId = `filterContainer${filter.type}`;
  const classes = filter.type === "levels" ? `${styles.levelsFilter}` : "";
  const filterType = filter.type;
  const containerClasses =
    filterType === "levels"
      ? `${styles.container} ${styles.levelsFilterContainer}`
      : `${styles.container}`;

  const filterStateFromStore = store.getState().catalog.filterState || {};
  const selectedItems: { [key: string]: boolean } = filterStateFromStore[filterType as never];
  const showFilterLists = filterStateFromStore.showFilterLists;

  const FilterListItem: React.FC<any> = React.memo((props: any) => {
    const { filterItem } = props;
    let isItemChecked = filterItem.checked;

    if (filter.canSearch) {
      isItemChecked = selectedItems[filterItem.value] || false;
      if (
        filterType === FILTER.SKILL_NAME &&
        filterItem.label === GetTranslation("alm.text.mySkills", true)
      ) {
        isItemChecked = filterItem.checked;
      }
    }

    return (
      <PrimeCheckbox
        filterType={filterType!}
        label={filterItem.label}
        checked={isItemChecked}
        changeHandler={updateFilters}
        isListDynamic={filter.isListDynamic}
        automationId={`input-${filterItem.label}:::selected:::${isItemChecked}`}
      />
    );
  });

  const renderFilterListItems = useMemo(() => {
    if (
      filter.isLoading &&
      (filter.type === FILTER.SKILL_NAME || filter.type === FILTER.TAG_NAME)
    ) {
      return <ALMLoader classes={styles.loader} />;
    }

    if (showNoResultsFound) {
      return (
        <li key={GetTranslation("alm.text.noResultsFound")}>
          {GetTranslation("alm.text.noResultsFound")}
        </li>
      );
    }

    return filter.list?.map((filterItem: any, index: number) => (
      <li key={`${filterItem.label}-${index}`} className={styles.item}>
        <FilterListItem filterItem={filterItem} />
      </li>
    ));
  }, [selectedItems, showFilterLists]);

  const renderFilterSearch = useMemo(() => {
    return (
      <div style={{ marginBottom: "10px" }}>
        <SearchField
          placeholder={GetTranslation(`alm.catalog.${filter.type}.search.placeholder`, true)}
          onChange={query => {
            searchFilters(query, filter.type);
          }}
          data-automationid={`filterSearchField${filter.type}`}
          onClear={() => {
            clearFilterSearch(filter.type);
          }}
          height="30px"
          width="100%"
        />
      </div>
    );
  }, []);
  return (
    <div
      key={filter.type}
      className={containerClasses}
      role="group"
      aria-labelledby={`filterText ${filterContainerId}`}
    >
      {(showFilterLists === ALL || showFilterLists === filter.type) && (
        <>
          {filter.canSearch && renderFilterSearch}
          <ul
            className={
              showFiltersOnMobile
                ? `${styles.listContainer} ${styles.onMobile}`
                : `${styles.listContainer}`
            }
          >
            {renderFilterListItems}
          </ul>
        </>
      )}
    </div>
  );
});

export default PrimeCatalogFilterListItem;
