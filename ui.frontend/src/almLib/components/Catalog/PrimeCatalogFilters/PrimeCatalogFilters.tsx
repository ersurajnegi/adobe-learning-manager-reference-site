/**
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
import { RangeSlider, NumberField, Flex, Button, View } from "@adobe/react-spectrum";
import { useEffect, useState } from "react";
import {
  FilterType,
  canResetLevelsFilter,
  canShowLevelsForProducts,
  canShowLevelsForRoles,
} from "../../../utils/filters";
import { getALMObject, getQueryParamsFromUrl } from "../../../utils/global";
import { canShowPriceFilter } from "../../../utils/price";
import { GetTranslation } from "../../../utils/translationService";
import { ALMLoader } from "../../Common/ALMLoader";
import styles from "./PrimeCatalogFilters.module.css";
import ChevronRight from "@spectrum-icons/workflow/ChevronRight";
import { clearAllFilters, clearLevelsFilter, updateShowFilterLists } from "../../../store";
import { useDispatch } from "react-redux";
import { FILTER, LEVELS } from "../../../utils/constants";
import { CATALOG_FILTERS_LOADER } from "../../../utils/inline_svg";
import store from "../../../../store/APIStore";
import PrimeCatalogFilterListItem from "./PrimeCatalogFilterListItem";
import React from "react";
import { ALMDialog, ALMDialogContent, ALMDialogFooter, ALMDialogHeader } from "../../ALMDialog";
import { useDeviceTypeContext } from "../../../contextProviders/DeviceContextProvider";
import { useDialog } from "../../../contextProviders/ALMDialogContextProvider";

const START = "start";
const END = "end";
const INITIAL_START = 0;
const INITIAL_END = 0;

type TrainingPrice = { start: number; end: number };

const PrimeCatalogFilters: React.FC<any> = (props: any) => {
  const {
    filterState,
    updateFilters,
    catalogAttributes,
    updatePriceRangeFilter,
    account,
    resetFilterList,
    areFiltersLoading,
    searchFilters,
    clearFilterSearch,
    updateFilterList,
  } = props;

  const { priceRange } = filterState;

  if (filterState?.isLoading) {
    return <ALMLoader />;
  }

  const dispatch = useDispatch();
  const deviceContext = useDeviceTypeContext();
  const { setIsOpen, isOpen, currentOpenDialogId } = useDialog();
  const filters = [...Object.values(filterState)];
  const filterStateFromStore = store.getState().catalog.filterState || {};
  const showFilterLists = filterStateFromStore.showFilterLists;
  const isLoggedIn = getALMObject().isPrimeUserLoggedIn();

  const [trainingPrice, setTrainingPrice] = useState<TrainingPrice>({
    start: INITIAL_START,
    end: INITIAL_END,
  });

  useEffect(() => {
    const { levels } = filterState;
    const { prlCriteria } = account;
    if (!prlCriteria || !prlCriteria.enabled || !levels) {
      return;
    }

    if (canResetLevelsFilter(prlCriteria, filterState)) {
      resetFilterList(LEVELS);
      dispatch(clearLevelsFilter());
    }
  }, [filterState.products, filterState.roles]);

  useEffect(() => {
    if (priceRange) {
      setTrainingPrice({
        start: priceRange.list[0].value,
        end: priceRange.list[1].value || priceRange.maxPrice,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [priceRange?.maxPrice]);

  const priceChangeHandler = (data: any) => {
    updatePriceRangeFilter({
      filterType: FILTER.PRICE_RANGE,
      data,
    });
  };

  const inputEnterKeyHandler = (event: any, type: string) => {
    if (event.key === "Enter") {
      let value = (event.target as HTMLInputElement)?.value;
      value = value.replaceAll(",", "");
      changeTrainingPriceHandle(type, value);
    }
  };

  const changeTrainingPriceHandle = (type: string, value: number | string) => {
    let parsedValue = parseInt((value as string) || "0");
    if (type === START) {
      parsedValue = Math.max(0, Math.min(parsedValue, trainingPrice.end));
    } else {
      parsedValue = Math.min(priceRange.maxPrice, Math.max(parsedValue, trainingPrice.start));
    }

    setTrainingPrice(price => {
      let data = { ...price, [type]: parsedValue };
      updatePriceRangeFilter({
        filterType: FILTER.PRICE_RANGE,
        data,
      });
      return data;
    });
  };

  const resetAllFilters = () => {
    Object.keys(filterState).forEach((filterType: string) => {
      if (filterState[filterType]) {
        resetFilterList(filterType);
      }
    });
    dispatch(clearAllFilters());
  };

  const showClearFiltersButton = () => {
    const queryParams = getQueryParamsFromUrl();
    for (let qp in queryParams) {
      const filterType = filterState[qp];
      if (filterType) {
        return (
          <button className={styles.clearAllFiltersBtn} onClick={() => resetAllFilters()}>
            {GetTranslation("alm.filter.clearAll")}
          </button>
        );
      }
    }
  };
  if (areFiltersLoading && deviceContext.isDesktop) {
    return (
      <>
        <div className={styles.primeFilterContainer}>
          <div className={styles.filterHeader}>
            <h3 className={styles.filtersLabel}>{GetTranslation("alm.catalog.filters")}</h3>
            {showClearFiltersButton()}
          </div>
          {CATALOG_FILTERS_LOADER()}
        </div>
      </>
    );
  }

  const selectedFilter: FilterType =
    filters.find((filter: any) => {
      return filter.type === showFilterLists;
    }) || (filters[0] as FilterType);

  const filterOrder = [
    FILTER.ANNOUNCEMENT_GROUPS,
    FILTER.CATALOGS,
    FILTER.PRODUCTS,
    FILTER.LEVELS,
    FILTER.ROLES,
    FILTER.LEVELS,
    FILTER.LO_TYPES,
    FILTER.LO_FORMAT,
    FILTER.DURATION,
    FILTER.SKILL_NAME,
    FILTER.SKILL_LEVEL,
    FILTER.TAG_NAME,
    FILTER.LEARNER_STATE,
    FILTER.CITIES,
    FILTER.PRICE,
    FILTER.PRICE_RANGE,
  ];

  const renderPriceRangeFilter = (filter: any) => {
    return catalogAttributes[FILTER.PRICE_RANGE] === "true" && filter && filter.maxPrice ? (
      <div key={FILTER.PRICE_RANGE} className={styles.container}>
        <h3
          className={`${styles.typeLabel} ${styles.price}`}
          data-automationid="priceRangeFilterLabel"
        >
          {GetTranslation("alm.catalog.filter.priceRange.label", true)}
        </h3>
        <div className={styles.listContainer}>
          <RangeSlider
            label={GetTranslation("alm.catalog.filter.range.label")}
            value={trainingPrice}
            onChange={setTrainingPrice}
            onChangeEnd={priceChangeHandler}
            maxValue={priceRange.maxPrice}
            showValueLabel={false}
            width={"100%"}
            UNSAFE_className={styles.customSlider}
            data-automationid={`input:::selectedprice:::${trainingPrice}`}
          />
          <div className={styles.priceFilterContainer}>
            <div>
              <NumberField
                value={trainingPrice.start}
                onChange={value => changeTrainingPriceHandle(START, value)}
                minValue={0}
                maxValue={priceRange.maxPrice}
                width={deviceContext.isDesktop ? "size-1200" : "size-800"}
                onKeyUp={event => inputEnterKeyHandler(event, START)}
                data-automationid={`input::startprice:::${trainingPrice.start}`}
              ></NumberField>
            </div>
            <div className={styles.priceToLabel}>{GetTranslation("to")}</div>
            <div>
              <NumberField
                value={trainingPrice.end}
                onChange={value => changeTrainingPriceHandle(END, value)}
                minValue={0}
                maxValue={priceRange.maxPrice}
                onKeyUp={event => inputEnterKeyHandler(event, END)}
                width={deviceContext.isDesktop ? "size-1200" : "size-800"}
                data-automationid={`input::endprice:::${trainingPrice.end}`}
              ></NumberField>
            </div>
          </div>
        </div>
      </div>
    ) : null;
  };

  const renderFilterList = (
    filter: any,
    minimumValuesToDisplayFilter = 1,
    isFilterListEmpty = false
  ) => {
    const filterContainerId = `filterContainer${filter.type}`;
    const isFilterInvalid =
      !filter || !filter.list || (filter.list && filter.list.length < minimumValuesToDisplayFilter);
    if (isFilterInvalid) {
      return null;
    }
    return catalogAttributes[filter.type] === "true" ? (
      <div key={filter.type}>
        <h3 className={styles.typeLabel} data-automationid="filtersText" id={filterContainerId}>
          {GetTranslation(filter?.label, true)}
        </h3>
        <PrimeCatalogFilterListItem
          filter={filter}
          searchFiltes={searchFilters}
          updateFilters={updateFilters}
          clearFilterSearch={clearFilterSearch}
          showNoResultsFound={isFilterListEmpty}
          showFilterLists={showFilterLists}
        />
      </div>
    ) : null;
  };

  return (
    <div className={styles.primeFilterContainer}>
      {deviceContext.isMobile || deviceContext.isTablet ? (
        isOpen("alm-filters-dialog") ? (
          <ALMDialog
            id="alm-filters-dialog"
            height={deviceContext.isMobile ? 80 : 60}
            stickyPosition={true}
            overlayClose={true}
            borderRadius={deviceContext.isMobile ? "top" : "all"}
          >
            <ALMDialogHeader title="Filters" showCloseButton={false} />
            <ALMDialogContent>
              <Flex justifyContent={"space-between"} direction="row" gap={20}>
                <View
                  borderRadius="medium"
                  width={deviceContext.isTablet ? "size-1700" : "size-1200"}
                  padding="10"
                  UNSAFE_className={`${styles.filtersNameContainer}`}
                >
                  <Flex direction="column" gap="size-0">
                    {filterOrder.map((filterType: string) => {
                      const filter = filterState[filterType];
                      if (!filter) {
                        return null;
                      }
                      const filterContainerId = `filterContainer${filter?.type}`;
                      const minimumValuesToDisplayFilter = 1;
                      const isFilterInvalid =
                        !filter ||
                        !filter.list ||
                        (filter.list && filter.list.length < minimumValuesToDisplayFilter);
                      if (isFilterInvalid) {
                        return null;
                      }
                      return (
                        <label
                          key={filter?.type}
                          className={`${styles.typeLabel} ${selectedFilter?.type === filter?.type ? styles.selectedFilter : ""}`}
                          data-automationid="filtersText"
                          id={filterContainerId}
                          onClick={() => dispatch(updateShowFilterLists(filter?.type))}
                        >
                          {GetTranslation(filter?.label, true)}{" "}
                          {selectedFilter?.type === filter?.type ? <ChevronRight size="S" /> : ""}
                        </label>
                      );
                    })}
                  </Flex>
                </View>
                <View width="single-line-width" flex={1}>
                  {selectedFilter && selectedFilter.type === FILTER.PRICE_RANGE ? (
                    renderPriceRangeFilter(selectedFilter)
                  ) : (
                    <PrimeCatalogFilterListItem
                      filter={selectedFilter}
                      searchFiltes={searchFilters}
                      updateFilters={updateFilters}
                      clearFilterSearch={clearFilterSearch}
                      showNoResultsFound={false}
                      showFilterLists={showFilterLists}
                    />
                  )}
                </View>
              </Flex>
            </ALMDialogContent>
            <ALMDialogFooter>
              <Button
                variant="secondary"
                onPress={() => setIsOpen(currentOpenDialogId || "", false)}
              >
                Cancel
              </Button>
              <Button
                variant="cta"
                onPress={() => {
                  updateFilterList();
                  setIsOpen(currentOpenDialogId || "", false);
                }}
              >
                Apply
              </Button>
            </ALMDialogFooter>
          </ALMDialog>
        ) : null
      ) : (
        <>
          <div className={styles.filterHeader}>
            <h3 className={styles.filtersLabel} id="filterText">
              {GetTranslation("alm.catalog.filters")}
            </h3>
            {showClearFiltersButton()}
          </div>
          {filterOrder.map((filterType: string) => {
            const filter = filterState[filterType];
            if (!filter) {
              return null;
            }
            if (filterType === FILTER.CATALOGS) {
              return renderFilterList(filter, 2);
            }
            if (filterType === FILTER.LEVELS) {
              if (canShowLevelsForProducts(account, filterState)) {
                return renderFilterList(filter);
              }
              if (canShowLevelsForRoles(account, filterState)) {
                return renderFilterList(filter);
              }
              return null;
            }
            if (filterType === FILTER.SKILL_NAME) {
              const isFilterListEmpty = !filter?.list || filter.list?.length === 0;
              return renderFilterList(filter, 1, isFilterListEmpty);
            }
            if (filterType === FILTER.TAG_NAME) {
              const isFilterListEmpty = !filter?.list || filter.list?.length === 0;
              return renderFilterList(filter, 1, isFilterListEmpty);
            }
            if (filterType === FILTER.LEARNER_STATE) {
              if (isLoggedIn) {
                return renderFilterList(filter);
              }
              return null;
            }
            if (filterType === FILTER.PRICE) {
              if (canShowPriceFilter(account)) {
                return renderFilterList(filter);
              }
              return null;
            }
            if (filterType === FILTER.PRICE_RANGE) {
              if (canShowPriceFilter(account)) {
                return renderPriceRangeFilter(filter);
              }
              return null;
            }
            return renderFilterList(filter);
          })}
        </>
      )}
    </div>
  );
};

export default PrimeCatalogFilters;
