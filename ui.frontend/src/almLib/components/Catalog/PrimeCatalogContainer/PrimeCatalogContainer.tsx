/* eslint-disable jsx-a11y/anchor-is-valid */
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
import { Divider, Heading, Item, lightTheme, ListBox, Provider } from "@adobe/react-spectrum";
import Filter from "@spectrum-icons/workflow/Filter";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { useCatalog } from "../../../hooks/catalog/useCatalog";
import {
  getALMConfig,
  getALMObject,
  getALMUser,
  setTrainingsLayout,
  updateURLParams,
} from "../../../utils/global";
import { CLOSE_SVG } from "../../../utils/inline_svg";
import {
  GetTranslation,
  GetTranslationReplaced,
  GetTranslationsReplaced,
  isTranslated,
} from "../../../utils/translationService";
import { ALMErrorBoundary } from "../../Common/ALMErrorBoundary";
import { ALMLoader } from "../../Common/ALMLoader";
import { PrimeCatalogFilters } from "../PrimeCatalogFilters";
import PrimeCatalogSearch from "../PrimeCatalogSearch/PrimeCatalogSearch";
import { PrimeTrainingsContainer } from "../PrimeTrainingsContainer";
import styles from "./PrimeCatalogContainer.module.css";
import { closeSuggestionsList } from "../../../store/actions/search/actions";
import { useDispatch } from "react-redux";
import { PrimeAccount, PrimeUser } from "../../../models";
import { LIST_VIEW, TILE_VIEW } from "../../../utils/constants";

import ViewList from "@spectrum-icons/workflow/ViewList";
import ClassicGridView from "@spectrum-icons/workflow/ClassicGridView";
import PrimeSelectedFiltersList from "../PrimeCatalogFilters/PrimeSelectedFiltersList";
import SortOrderDown from "@spectrum-icons/workflow/SortOrderDown";
import { ALMCustomPicker } from "../../Common/ALMCustomPicker";
import { getAvailableSortOptions } from "../../../utils/sort";
import { updateSortOrder } from "../../../store";
import { ALMGoToTop } from "../../ALMGoToTop";
import { useDeviceTypeContext } from "../../../contextProviders/DeviceContextProvider";
import { useDialog } from "../../../contextProviders/ALMDialogContextProvider";
import { ALMDialog, ALMDialogHeader } from "../../ALMDialog";
import store from "../../../../store/APIStore";

const PrimeCatalogContainer = (props: any) => {
  const {
    trainings,
    loadMoreTraining,
    query,
    handleSearch,
    resetSearch,
    getSearchSuggestions,
    filterState,
    updateFilters,
    catalogAttributes,
    isLoading,
    hasMoreItems,
    updatePriceRangeFilter,
    updateSnippet,
    enrollmentHandler,
    updateLearningObject,
    resetFilterList,
    metaData,
    areFiltersLoading,
    searchFilters,
    clearFilterSearch,
    autoCorrectMode,
    removeTrainingFromListById,
    updateFilterList,
  } = useCatalog();
  const { formatMessage } = useIntl();
  const [user, setUser] = useState(null as PrimeUser | null);
  const [account, setAccount] = useState(null as PrimeAccount | null);
  const dispatch = useDispatch();
  const almConfig = getALMConfig();
  const hideSearchInput = almConfig.hideSearchInput;
  const deviceContext = useDeviceTypeContext();
  const { setIsOpen, isOpen } = useDialog();
  const getInitialView = (viewType: string) => {
    const viewFromStorage = getALMObject().storage.getItem(TILE_VIEW);
    if (viewFromStorage) {
      return viewFromStorage;
    }

    let defaultView;

    switch (viewType) {
      case "GRID":
        defaultView = TILE_VIEW;
        break;
      case "LIST":
        defaultView = LIST_VIEW;
        break;
      default:
        defaultView = TILE_VIEW;
    }

    return defaultView;
  };
  const [view, setView] = useState(TILE_VIEW);

  const defaultCatalogHeading = useMemo(() => {
    const catalogHeader = GetTranslation("alm.catalog.header", true);
    return isTranslated(catalogHeader) ? catalogHeader : "";
  }, []);

  const [pageHeader, setPageHeader] = useState(defaultCatalogHeading);

  const {
    informalCount: socialLearningResultsCount,
    formalCount: formalResultsCount,
    contentMarketPlaceCount: contentMarketPlaceResultsCount,
    correctedQuery,
  } = metaData || {};
  const searchQuery = correctedQuery || query || "";

  const currentSelectedSortFromStore = store.getState().catalog.sort;
  const sortOptions = getAvailableSortOptions(account as PrimeAccount, GetTranslation);

  useEffect(() => {
    let pageHeaderTitle = "";
    if (query) {
      pageHeaderTitle = GetTranslation("alm.search.results.text");
      if (formalResultsCount !== undefined) {
        pageHeaderTitle += `: ${GetTranslationReplaced("alm.search.query.results.text", formalResultsCount || 0)}`;
      }
    } else {
      pageHeaderTitle = props.heading ? props.heading : defaultCatalogHeading;
    }
    setPageHeader(pageHeaderTitle);
  }, [query, props.heading, formalResultsCount]);

  useEffect(() => {
    (async () => {
      const response = await getALMUser();
      const user = response?.user;
      const account = user?.account;

      setUser(user || ({} as PrimeUser));
      setAccount(account || ({} as PrimeAccount));

      const viewType = account?.viewType;
      const defaultView = getInitialView(viewType!);
      setView(defaultView);
    })();
    const defaultSortOption = sortOptions?.defaultOption;
    dispatch(updateSortOrder(defaultSortOption));
  }, []);

  const defaultCatalogDescription = useMemo(() => {
    const catalogSummary = GetTranslation("alm.text.catalog.summary", true);
    return isTranslated(catalogSummary) ? catalogSummary : "";
  }, []);

  const listContainerCss = `${styles.listContainer} ${
    catalogAttributes?.showFilters !== "true" && styles.full
  } `;

  const filtersCss = `${styles.filtersContainer} ${hideSearchInput ? styles.teamsExtraTopMargin : ""}`;

  const filtersHtml =
    catalogAttributes?.showFilters === "true" && account ? (
      <div className={filtersCss} id="alm-catalog-filters">
        <PrimeCatalogFilters
          filterState={filterState}
          updateFilters={updateFilters}
          catalogAttributes={catalogAttributes}
          updatePriceRangeFilter={updatePriceRangeFilter}
          account={account}
          resetFilterList={resetFilterList}
          areFiltersLoading={areFiltersLoading}
          user={user}
          searchFilters={searchFilters}
          clearFilterSearch={clearFilterSearch}
          updateFilterList={updateFilterList}
        ></PrimeCatalogFilters>
      </div>
    ) : (
      <></>
    );

  const filtersButtonForMobileHTML =
    catalogAttributes?.showFilters === "true" ? (
      <button
        className={styles.filterAndSortButton}
        onClick={() => setIsOpen("alm-filters-dialog", true)}
        data-automationid="applyFiltersOnMobile"
        aria-label={formatMessage({
          id: "alm.catalog.filter",
          defaultMessage: "Filters",
        })}
      >
        <Filter />
      </button>
    ) : null;

  const sortButtonForMobileHTML = useMemo(() => {
    return (
      <button
        className={styles.filterAndSortButton}
        onClick={() => setIsOpen("alm-sort-dialog", true)}
        data-automationid="applyFiltersOnMobile"
        aria-label={GetTranslation("alm.picker.sortBy")}
      >
        <SortOrderDown />
      </button>
    );
  }, []);

  const gridButtonTitle = useMemo(() => GetTranslation("alm.grid.view.aria", true), []);
  const listButtonTitle = useMemo(() => GetTranslation("alm.list.view.aria", true), []);
  const clearButtonTitle = useMemo(
    () => GetTranslation("alm.community.search.clear.label", true),
    []
  );

  const renderChangeLayoutHTML = () => {
    return (
      <div className={styles.changeLayoutContainer}>
        <button
          className={`${styles.viewButton} ${view === TILE_VIEW ? styles.selectedView : ""}`}
          onClick={() => setTrainingsLayout(TILE_VIEW, setView)}
          data-automationid="trainingsTileView"
          title={gridButtonTitle}
          aria-label={gridButtonTitle}
          aria-pressed={view === TILE_VIEW}
        >
          <ClassicGridView />
        </button>
        <button
          className={`${styles.viewButton} ${view === LIST_VIEW ? styles.selectedView : ""}`}
          onClick={() => setTrainingsLayout(LIST_VIEW, setView)}
          data-automationid="trainingsListView"
          title={listButtonTitle}
          aria-label={listButtonTitle}
          aria-pressed={view === LIST_VIEW}
        >
          <ViewList />
        </button>
      </div>
    );
  };

  const searchHtml =
    catalogAttributes?.showSearch === "true" ? (
      <PrimeCatalogSearch
        query={query}
        handleSearch={handleSearch}
        getSearchSuggestions={getSearchSuggestions}
        updateSnippet={updateSnippet}
        autoCorrectMode={autoCorrectMode}
      />
    ) : (
      ""
    );

  const searchContainerHTML = (
    <div className={styles.searchContainer} data-automationid="catalogSearchContainer">
      {searchHtml}
    </div>
  );

  const handleSelectedOption = useCallback(
    (selectedOptionId: string) => {
      dispatch(updateSortOrder(selectedOptionId));
      updateURLParams({ sort: selectedOptionId });
    },
    [dispatch]
  );

  const renderSortPickerHTML = () => {
    return deviceContext.isDesktop ? (
      <ALMCustomPicker
        options={sortOptions.availableSortOptions}
        onOptionSelected={handleSelectedOption}
        defaultSelectedOptionId={sortOptions.defaultOption}
      ></ALMCustomPicker>
    ) : (
      <ListBox
        selectionMode="single"
        items={sortOptions.availableSortOptions}
        selectedKeys={new Set([currentSelectedSortFromStore])}
        onSelectionChange={selected => {
          handleSelectedOption(Array.from(selected)[0].toString());
          setIsOpen("alm-sort-dialog", false);
        }}
      >
        {item => <Item key={item.id}>{item.name}</Item>}
      </ListBox>
    );
  };

  const renderSearchResultsDescription = () => (
    <>
      <div>
        {contentMarketPlaceResultsCount > 0 && (
          <span className={styles.searchLink}>
            <a
              href="#"
              onClick={() =>
                getALMObject().navigateToContentMarketplace(`tab=SEARCH&keyword=${query}`)
              }
              data-automationid="search-content-marketplace-link"
            >
              {GetTranslationReplaced(
                "alm.search.contentMarketPlace.results",
                contentMarketPlaceResultsCount,
                true
              )}
            </a>
          </span>
        )}

        {socialLearningResultsCount > 0 && (
          <>
            <span className={styles.andText}>{GetTranslation("alm.and.text")}</span>
            <span className={styles.searchLink}>
              <a
                href="#"
                onClick={() => getALMObject().navigateToSocial(`/search?searchString=${query}`)}
                data-automationid="search-social-link"
              >
                {GetTranslationReplaced(
                  "alm.search.social.results",
                  socialLearningResultsCount,
                  true
                )}
              </a>
            </span>
          </>
        )}
        {formalResultsCount !== undefined && !almConfig.hideSearchClearButton && (
          <button
            className={styles.clearSearch}
            onClick={resetSearch}
            data-automationid="closeSearch"
            aria-label={clearButtonTitle}
          >
            {CLOSE_SVG()}
          </button>
        )}
      </div>
      <div>
        {correctedQuery && (
          <span className={styles.searchLink}>
            {GetTranslation("alm.search.instead.for.text")}"
            <a href="javascript:void(0)" onClick={() => handleSearch(query, false)}>
              {query}
            </a>
            "
          </span>
        )}
      </div>
    </>
  );

  const isQueryPresent = Boolean(query);
  const description = isQueryPresent ? null : (props.description ?? defaultCatalogDescription);
  const searchDescription = isQueryPresent ? renderSearchResultsDescription() : null;
  const headerCssForSearch = isQueryPresent ? styles.searchHeader : "";

  return (
    <ALMErrorBoundary>
      <Provider theme={lightTheme} colorScheme={"light"}>
        <div className={styles.pageContainer}>
          <div className={styles.headerContainer}>
            <div className={styles.header}>
              <Heading
                level={1}
                UNSAFE_className={`${styles.label} ${headerCssForSearch}`}
                data-automationid="catalogHeading"
                data-skip="skip-target"
              >
                {pageHeader}

                {formalResultsCount !== undefined && searchQuery && (
                  <span className={styles.queryText}>"{searchQuery}"</span>
                )}
              </Heading>
              {!hideSearchInput && searchContainerHTML}
            </div>

            <div className={styles.descriptionContainer}>
              <div className={styles.catalogDescription} data-automationid="catalogDescription">
                {description}
                {searchDescription}
              </div>
              {deviceContext.isDesktop ? (
                <div className={styles.sortAndChangeLayoutContainer}>
                  <div className={styles.sortContainer}>
                    <div className={styles.sortText}>{GetTranslation("alm.picker.sortBy")}</div>
                    <div className={styles.picker} data-automationid="sortType">
                      {renderSortPickerHTML()}
                    </div>
                  </div>
                  {renderChangeLayoutHTML()}
                </div>
              ) : null}
            </div>
            {deviceContext.isMobile || deviceContext.isTablet ? (
              <>
                <div className={styles.mobileButtonsContainer}>
                  {renderChangeLayoutHTML()}
                  <div className={styles.filterAndSortContainer}>
                    {filtersButtonForMobileHTML} {sortButtonForMobileHTML}
                    {isOpen("alm-sort-dialog") && (
                      <ALMDialog
                        id="alm-sort-dialog"
                        height={30}
                        stickyPosition={true}
                        overlayClose={true}
                        borderRadius={deviceContext.isMobile ? "top" : "all"}
                      >
                        <ALMDialogHeader title="Sort by" showCloseButton={false} />
                        {renderSortPickerHTML()}
                      </ALMDialog>
                    )}
                  </div>
                </div>
                <Divider size="M" />
              </>
            ) : null}

            {/* {catalogAttributes?.showSearch === "true" && showingSearchHtml} */}
          </div>
          <div
            className={styles.filtersAndListConatiner}
            onFocus={() => dispatch(closeSuggestionsList())}
            data-automationid="catalogFiltersAndListContainer"
          >
            {filtersHtml}
            <div
              className={listContainerCss}
              aria-hidden={isOpen("alm-filters-dialog") ? "true" : "false"}
              data-automationid="catalogTrainingsContainer"
            >
              <PrimeSelectedFiltersList filterState={filterState} updateFilters={updateFilters} />
              {user && view && (
                <PrimeTrainingsContainer
                  trainings={trainings}
                  loadMoreTraining={loadMoreTraining}
                  hasMoreItems={hasMoreItems}
                  guest={props.guest}
                  signUpURL={props.signUpURL}
                  almDomain={props.almDomain}
                  user={user!}
                  account={user!.account}
                  view={view}
                  enrollmentHandler={enrollmentHandler}
                  updateLearningObject={updateLearningObject}
                  isloading={isLoading}
                  removeTrainingFromListById={removeTrainingFromListById}
                ></PrimeTrainingsContainer>
              )}
              {isLoading ? <ALMLoader classes={styles.loader} /> : ""}
            </div>
          </div>

          <ALMGoToTop />
        </div>
      </Provider>
    </ALMErrorBoundary>
  );
};

export default PrimeCatalogContainer;
