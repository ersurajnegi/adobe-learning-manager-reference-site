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
import { useCallback, useEffect, useState } from "react";
import { useIntl } from "react-intl";
import { SEARCH_ICON_SVG } from "../../../utils/inline_svg";
import styles from "./PrimeCatalogSearch.module.css";
import { TextField } from "@adobe/react-spectrum";
import TrendInspect from "@spectrum-icons/workflow/TrendInspect";
import History from "@spectrum-icons/workflow/History";
import {
  POPULAR_SUGGESTIONS,
  USERS_SUGGESTIONS,
} from "../../../utils/constants";
import { GetTranslation } from "../../../utils/translationService";
import { getALMObject } from "../../../utils/global";
import { useDispatch } from "react-redux";
import {
  closeSuggestionsList,
  searchInput,
  showSuggestionsList,
} from "../../../store/actions/search/actions";
import { debounce } from "../../../utils/catalog";
import store from "../../../../store/APIStore";

const PrimeCatalogSearch: React.FC<{
  query: string;
  handleSearch: (text: string) => void;
  getSearchSuggestions: (searhTerm: string) => any;
}> = ({ query, handleSearch, getSearchSuggestions }) => {
  const dispatch = useDispatch();

  const storeState = store.getState();
  const searchState = storeState.search;

  const [state, setState] = useState(query);

  const maxSearchTextCount = 200;
  const isPrimeUserLoggedIn = getALMObject().isPrimeUserLoggedIn();

  const searchChangedHandler = (event: any) => {
    if (event.key === "Enter") {
      handleSearch(state);
    }
  };

  const beginSearchHandler = () => {
    if (state) {
      handleSearch(state);
    }
  };

  const autocomplete = (
    userSearchHistory: string[],
    popularSearches: string[]
  ) => {
    if (userSearchHistory?.length === 0 && popularSearches?.length === 0) {
      return "";
    }
    const userSuggestionTemplate = getSuggestionHtml(
      userSearchHistory,
      USERS_SUGGESTIONS
    );
    const popularSuggestionTemplate = getSuggestionHtml(
      popularSearches,
      POPULAR_SUGGESTIONS
    );
    const dividerHtml =
      userSearchHistory?.length === 0 || popularSearches?.length === 0 ? (
        ""
      ) : (
        <hr className={styles.searchSeparator} />
      );
    return (
      <div className={styles.searchDropdown}>
        {userSuggestionTemplate} {dividerHtml}
        {popularSuggestionTemplate}
      </div>
    );
  };

  const getSuggestionHtml = (suggestions: string[], type: string) => {
    if (!suggestions || suggestions.length === 0) {
      return "";
    }
    return (
      <div className={styles.userSearchHistoryListHeadingContainer}>
        {type === POPULAR_SUGGESTIONS ? (
          <h4>
            <TrendInspect UNSAFE_className={styles.searchSuggestionIcons} />
            {GetTranslation("alm.search.popularSearchHistory.label")}
          </h4>
        ) : (
          <h4>
            <History UNSAFE_className={styles.searchSuggestionIcons} />
            {GetTranslation("alm.search.userSearchHistory.label")}
          </h4>
        )}
        <ul>
          {suggestions.map((item: string) => getSuggesstionItemHtml(item))}
        </ul>
      </div>
    );
  };

  const getSuggesstionItemHtml = (item: string) => {
    return (
      <li>
        <a
          href="javascript:void(0)"
          title={item}
          onClick={(e) => {
            e.stopPropagation();
            handleSearch(item);
          }}
        >
          <p aria-hidden="true">{item}</p>
        </a>
      </li>
    );
  };

  const openSuggestionList = async (e: React.FocusEvent<Element, Element>) => {
    const target = e?.target as HTMLInputElement;
    let value = target.value || "";
    const fetchedSuggestions = await getSearchSuggestions(value);
    dispatch(showSuggestionsList(fetchedSuggestions));
  };

  const onSearchInput = async (e: any) => {
    e.preventDefault();
    const target = e?.target as HTMLInputElement;
    let value = target.value || "";
    value = value.trim();
    if (value?.length > 0 && value?.length < 3) {
      dispatch(closeSuggestionsList());
      return;
    }
    ///search should support max 200 characters
    if (value.length > maxSearchTextCount) {
      value = value.substring(0, maxSearchTextCount);
      target.value = value;
    }
    dispatch(searchInput(value));
    const { userSearchHistory, popularSearches } = await getSearchSuggestions(
      value
    );
    dispatch(showSuggestionsList({ userSearchHistory, popularSearches }));
  };

  const autoCompleteTemplate = () => {
    if (searchState.autocomplete && isPrimeUserLoggedIn) {
      return (
        <div>
          {autocomplete(
            searchState.userSearchHistory || [],
            searchState.popularSearches || []
          )}
        </div>
      );
    }
  };

  const handleInput = useCallback(
    debounce((e: any) => {
      onSearchInput(e);
    }),
    [dispatch, debounce]
  );

  useEffect(() => {
    setState(query);
  }, [query]);

  const { formatMessage } = useIntl();

  return (
    <div className={styles.container}>
      <TextField
        placeholder={formatMessage({
          id: "alm.catalog.search.placeholder",
          defaultMessage: "Enter text and press enter",
        })}
        onKeyDown={searchChangedHandler}
        onChange={(value) => setState(value)}
        value={state}
        width={"100%"}
        height={"38px"}
        UNSAFE_className={styles.customInput}
        {...(isPrimeUserLoggedIn
          ? {
              onInput: (e) => handleInput(e),
              onFocus: (e) => openSuggestionList(e),
              onBlur: (e) => {
                dispatch(closeSuggestionsList());
              },
            }
          : {})}
      />
      <span className={styles.searchIcon} onClick={beginSearchHandler}>
        {SEARCH_ICON_SVG()}
      </span>
      {autoCompleteTemplate()}
    </div>
  );
};

export default PrimeCatalogSearch;
