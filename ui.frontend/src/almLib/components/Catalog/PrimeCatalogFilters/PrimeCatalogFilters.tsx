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
import { RangeSlider, NumberField, SearchField } from "@adobe/react-spectrum";
import { useEffect, useState } from "react";
import {
  UpdateFiltersEvent,
  canResetLevelsFilter,
  canShowLevelsForProducts,
  canShowLevelsForRoles,
} from "../../../utils/filters";
import { getALMObject, getQueryParamsFromUrl } from "../../../utils/global";
import { isCommerceEnabled } from "../../../utils/price";
import { GetTranslation } from "../../../utils/translationService";
import { ALMLoader } from "../../Common/ALMLoader";
import styles from "./PrimeCatalogFilters.module.css";
import PrimeCheckbox from "./PrimeCheckBox";
import { clearAllFilters, clearLevelsFilter } from "../../../store";
import { useDispatch } from "react-redux";
import { LEVELS } from "../../../utils/constants";

const PrimeCatalogFilters = (props: any) => {
  const {
    loTypes,
    learnerState,
    skillName,
    loFormat,
    isLoading,
    tagName,
    cities,
    skillLevel,
    duration,
    catalogs,
    price,
    products,
    roles,
    levels,
  } = props.filterState;
  const {
    filterState,
    updateFilters,
    catalogAttributes,
    updatePriceFilter,
    account,
    resetFilterList,
  } = props;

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
  const isLoggedIn = getALMObject().isPrimeUserLoggedIn();

  const onChangeHandler = (data: UpdateFiltersEvent) => {
    updateFilters(data);
  };
  // const [options, setOptions] = useState();
  // const [filteredOptions, setFilteredOptions] = useState<any>();
  // const { searchSkills, filterState } = useFilter();
  const dispatch = useDispatch();

  const priceChangeHandler = (data: any) => {
    updatePriceFilter({
      filterType: "price",
      data,
    });
  };

  let [trainingPrice, setTrainingPrice] = useState({ start: 0, end: 100 });

  type OptionSearchFunctionMapper = {
    skillName: (query: string) => void;
  };

  // const searchInSkillOptions = async (query: string) => {
  //   const filteredResponse = await searchSkills(query);
  //   const filteredSkillList = filteredResponse.skillList;
  //   const filteredSkillNames = new Set(
  //     filteredSkillList?.map((item) => item.name)
  //   );
  //   const filteredOptions = skillName.list.filter((item: any) =>
  //     filteredSkillNames.has(item.label || item.value)
  //   );
  //   setFilteredOptions(filteredOptions);
  // };

  // useEffect(() => {
  //   if (filteredOptions?.length) {
  //     renderSkillFilter(filteredOptions);
  //   }
  // }, [filteredOptions]);

  // const optionSearchFunctionMapper = {
  //   skillName: searchInSkillOptions,
  //   // need to add mappings , if needed in future to search in other filters
  // };

  useEffect(() => {
    if (price) {
      setTrainingPrice({
        start: price.list[0].value,
        end: price.list[1].value || price.maxPrice,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [price?.maxPrice]);

  if (isLoading) {
    return <ALMLoader />;
  }

  const renderSkillFilter = (filteredOptions?: any) => {
    return (
      <>
        {renderSearchField(true, "skillName")}
        {renderOptions(filteredOptions ? filteredOptions : skillName)};
      </>
    );
  };
  const renderSearchField = (
    showSearchField: boolean,
    filterType: keyof OptionSearchFunctionMapper
  ) => {
    if (showSearchField) {
      return (
        <>
          {/* <SearchField
            onSubmit={(query) => {
              optionSearchFunctionMapper[filterType](query);
            }}
          /> */}
          ;
        </>
      );
    }
  };

  const renderOptions = (filter: any) => {
    {
      const option = (item: any) => (
        <li key={item.value}>
          <PrimeCheckbox
            filterType={filter.type!}
            label={item.label}
            checked={item.checked}
            changeHandler={onChangeHandler}
            isListDynamic={filter.isListDynamic}
            data-automationid={`input-${item.label}:::selected:::${item.checked}`}
          />
        </li>
      );

      return (
        <ul className={styles.listContainer}>
          {filter?.list?.map((item: any) => {
            return option(item);
          })}
        </ul>
      );
    }
  };

  const renderFilterList = (filter: any, minimumValuesToDisplayFilter = 1) => {
    if (
      !filter ||
      !filter.list ||
      filter.list?.length < minimumValuesToDisplayFilter
    ) {
      return "";
    }
    // const canSearchInOptions = () => {
    //   if (filter?.type === "skillName") {
    //     return true;
    //   }
    //   //change to switch case, if adding searchable filters
    //   return false;
    // };
    return catalogAttributes[filter.type] === "true" ? (
      <div key={filter.type} className={styles.container}>
        <h3 className={styles.typeLabel} data-automationid="filtersText">
          {GetTranslation(filter?.label, true)}
        </h3>
        {/* {renderSearchField(canSearchInOptions(), filter?.type)} */}

        <ul className={styles.listContainer}>
          {filter.list?.map((item: any) => (
            <li key={item.value}>
              <PrimeCheckbox
                filterType={filter.type!}
                label={item.label}
                checked={item.checked} // need to edit to handle search and non search scenarios
                changeHandler={onChangeHandler}
                isListDynamic={filter.isListDynamic}
                automationId={`input-${item.label}:::selected:::${item.checked}`}
              />
            </li>
          ))}
          {/* {renderOptions(filter)} */}
        </ul>
      </div>
    ) : (
      ""
    );
  };

  const inputEnterKeyHandler = (event: any, type: string) => {
    if (event.key === "Enter") {
      let value = (event.target as HTMLInputElement)?.value;
      value = value.replaceAll(",", "");
      changeTrainingPriceHandle(type, value);
    }
  };
  const changeTrainingPriceHandle = (type: string, value: any) => {
    value = parseInt(value || 0);

    if (type === "start") {
      if (value < 0) {
        value = 0;
      } else if (value > trainingPrice.end) {
        value = trainingPrice.end;
      }
    } else {
      if (value > price.maxPrice) {
        value = price.maxPrice;
      } else if (value < trainingPrice.start) {
        value = trainingPrice.start;
      }
    }

    setTrainingPrice((price) => {
      let data = { ...price, [type]: value };
      updatePriceFilter({
        filterType: "price",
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
          <button
            className={styles.clearAllFiltersBtn}
            onClick={() => resetAllFilters()}
          >
            {GetTranslation("alm.filter.clearAll")}
          </button>
        );
      }
    }
  };
  return (
    <>
      <div className={styles.primeFilterContainer}>
        <div className={styles.filterHeader}>
          <h3 className={styles.filtersLabel}>
            {GetTranslation("alm.catalog.filters")}
          </h3>
          {showClearFiltersButton()}
        </div>
        {/* catalog Filter start */}
        {renderFilterList(catalogs)}
        {/* catalog Filter ends */}

        {/* loTypes Filter start */}
        {renderFilterList(loTypes)}
        {/* loTypes Filter ends */}

        {/* loFormat Filter start */}
        {renderFilterList(loFormat)}
        {/* loFormat Filter ends */}

        {/* duration Filter start */}
        {renderFilterList(duration)}
        {/* duration Filter ends */}

        {/* skillName Filter start */}
        {renderFilterList(skillName)}
        {/* skillName Filter ends */}

        {/* products Filter start */}
        {renderFilterList(products)}

        {canShowLevelsForProducts(account, filterState) &&
          renderFilterList(levels)}
        {/* products Filter ends */}

        {/* roles Filter start */}
        {renderFilterList(roles)}

        {canShowLevelsForRoles(account, filterState) &&
          renderFilterList(levels)}
        {/* roles Filter ends */}

        {/* skillLevel Filter start */}
        {renderFilterList(skillLevel)}
        {/* skillLevel Filter ends */}

        {/* tagName Filter start */}
        {renderFilterList(tagName, 1)}
        {/* tagName Filter ends */}

        {/* learnerState Filter start */}
        {isLoggedIn && renderFilterList(learnerState)}
        {/* learnerState Filter ends */}

        {/* cities Filter start */}
        {renderFilterList(cities)}
        {/* cities Filter ends */}

        {/* Price Filter start */}
        {isCommerceEnabled() &&
        catalogAttributes["price"] === "true" &&
        price &&
        price.maxPrice ? (
          <div key={"price"} className={styles.container}>
            <h3
              className={`${styles.typeLabel} ${styles.price}`}
              data-automationid="priceFilterLabel"
            >
              {GetTranslation("alm.catalog.filter.price.label", true)}
            </h3>
            <div className={styles.listContainer}>
              <RangeSlider
                label="Range"
                value={trainingPrice}
                onChange={setTrainingPrice}
                onChangeEnd={priceChangeHandler}
                maxValue={price && price.maxPrice}
                showValueLabel={false}
                width={"100%"}
                UNSAFE_className={styles.customSlider}
                data-automationid={`input:::selectedprice:::${trainingPrice}`}
              />
              <div className={styles.priceFilterContainer}>
                <div>
                  <NumberField
                    value={trainingPrice.start}
                    onChange={(value) =>
                      changeTrainingPriceHandle("start", value)
                    }
                    minValue={0}
                    maxValue={price && price.maxPrice}
                    width={"100%"}
                    onKeyUp={(event) => inputEnterKeyHandler(event, "start")}
                    data-automationid={`input::startprice:::${trainingPrice.start}`}
                  ></NumberField>
                </div>
                <div className={styles.priceToLabel}>
                  {GetTranslation("to")}
                </div>
                <div>
                  <NumberField
                    value={trainingPrice.end}
                    onChange={(value) =>
                      changeTrainingPriceHandle("end", value)
                    }
                    minValue={0}
                    maxValue={price && price.maxPrice}
                    onKeyUp={(event) => inputEnterKeyHandler(event, "end")}
                    width={"100%"}
                    data-automationid={`input::endprice:::${trainingPrice.end}`}
                  ></NumberField>
                </div>
              </div>
            </div>
          </div>
        ) : (
          ""
        )}
      </div>
    </>
  );
};

export default PrimeCatalogFilters;
