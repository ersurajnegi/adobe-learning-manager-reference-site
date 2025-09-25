import React, { useEffect, useState } from 'react';
import { ALMDialog, ALMDialogContent, ALMDialogFooter, ALMDialogHeader } from '../../ALMDialog';
import { Button, Flex, Heading, View } from '@adobe/react-spectrum';
import PrimeCatalogFilterListItem from './PrimeCatalogFilterListItem';
import { useDeviceTypeContext } from '../../../contextProviders/DeviceContextProvider';
import styles from './PrimeCatalogFilters.module.css';
import { useDialog } from '../../../contextProviders/ALMDialogContextProvider';
import { useDispatch } from 'react-redux';
import { GetTranslation } from '../../../utils/translationService';
import ChevronRight from '@spectrum-icons/workflow/ChevronRight';
import { FILTER } from '../../../utils/constants';
import { useIntl } from 'react-intl';
import PrimeSelectedFiltersList from './PrimeSelectedFiltersList';

const PrimeCatalogFiltersMobile: React.FC<any> = (props: any) => {
  const dispatch = useDispatch();
  const deviceContext = useDeviceTypeContext();
  const { openDialog, closeDialog, currentOpenDialogId } = useDialog();
  const { formatMessage } = useIntl();
  const {
    filterOrder,
    filterState,
    selectedFilter,
    updateShowFilterLists,
    renderPriceRangeFilter,
    searchFilters,
    updateFilters,
    clearFilterSearch,
    showFilterLists,
    updateFilterList,
    showClearFiltersButton,
    updatePriceRangeFilter,
    selectedFilters,
    resetFilters,
  } = props;

  const [initialFilters, setInitialFilters] = useState({});

  const resetSearchResults = async () => {
    await clearFilterSearch(FILTER.SKILL_NAME);
    await clearFilterSearch(FILTER.TAG_NAME);
    await clearFilterSearch(FILTER.CATALOGS);
  };

  const cancelButtonAction = () => {
    resetFilters(initialFilters);
    closeDialog(currentOpenDialogId || '');
  };

  const applyButtonAction = () => {
    updateFilterList();
    closeDialog(currentOpenDialogId || '');
  };

  useEffect(() => {
    setInitialFilters(selectedFilters);
    return () => {
      resetSearchResults();
    };
  }, []);

  const showNoResultsFound = (filter: any) => {
    return (
      filter &&
      (filter?.type === FILTER.SKILL_NAME || filter?.type === FILTER.TAG_NAME) &&
      (!filter?.list || filter.list?.length === 0)
    );
  };

  return (
    <ALMDialog
      id="alm-filters-dialog"
      height={deviceContext.isMobile ? 80 : 60}
      stickyPosition={true}
      overlayClose={true}
      borderRadius={deviceContext.isMobile ? 'top' : 'all'}
    >
      <ALMDialogHeader>
        <Flex direction="column" width={'100%'}>
          <Flex direction="row" alignItems="center" justifyContent="space-between" width={'100%'}>
            <Heading level={3} UNSAFE_className={styles.almDialogTitle}>
              {GetTranslation('alm.catalog.filters')}
            </Heading>
            <div>{showClearFiltersButton()}</div>
          </Flex>
          <PrimeSelectedFiltersList
            updateFilters={updateFilters}
            updatePriceRangeFilter={updatePriceRangeFilter}
            selectedFilters={selectedFilters}
          />
        </Flex>
      </ALMDialogHeader>
      <ALMDialogContent>
        <Flex justifyContent={'space-between'} direction="row" gap={20}>
          <View
            borderRadius="medium"
            width={deviceContext.isTablet ? 'size-1700' : 'size-1200'}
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
                if (isFilterInvalid && !showNoResultsFound(filter)) {
                  return null;
                }
                return (
                  <label
                    key={filter?.type}
                    className={`${styles.typeLabel} ${selectedFilter?.type === filter?.type ? styles.selectedFilter : ''}`}
                    data-automationid="filtersText"
                    id={filterContainerId}
                    onClick={() => dispatch(updateShowFilterLists(filter?.type))}
                  >
                    {GetTranslation(filter?.label, true)}{' '}
                    {selectedFilter?.type === filter?.type ? <ChevronRight size="S" /> : ''}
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
                searchFilters={searchFilters}
                updateFilters={updateFilters}
                clearFilterSearch={clearFilterSearch}
                showNoResultsFound={showNoResultsFound(selectedFilter)}
                showFilterLists={showFilterLists}
              />
            )}
          </View>
        </Flex>
      </ALMDialogContent>
      <ALMDialogFooter>
        <Button variant="secondary" onPress={cancelButtonAction}>
          {formatMessage({
            id: 'alm.text.cancel',
            defaultMessage: 'Cancel',
          })}
        </Button>
        <Button variant="cta" onPress={applyButtonAction}>
          {formatMessage({
            id: 'alm.text.apply',
            defaultMessage: 'Apply',
          })}
        </Button>
      </ALMDialogFooter>
    </ALMDialog>
  );
};

export default PrimeCatalogFiltersMobile;
