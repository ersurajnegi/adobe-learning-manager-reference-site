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
import { useIntl } from "react-intl";
import styles from "./ALMNavigationBar.module.css";
import { Link, useLocation } from "react-router-dom";
import { CATALOG, HOME } from "../../utils/constants";
import { useEffect, useMemo, useState } from "react";
import { getQueryParamsFromUrl } from "../../utils/global";

const ALMNavigationBar = (props: any) => {
  const location = useLocation();
  const { formatMessage } = useIntl();

  const accountJson = props.accountJson;

  const accountData = accountJson.accountData;
  const accountConfig = accountJson.accountConfig;

  const accountAttributes = accountData
    ? JSON.parse(accountData).data.attributes
    : {};

  const companyLogo = accountAttributes?.logoUrl || "";
  const companyName = accountAttributes?.name || "";

  const getRegistrationsURLs = (accountConfig: any, almDomain: string) => {
    const registrationProfile: {
      [key: string]: string;
    } = accountConfig?.registrationProfile;
    const queryParams = getQueryParamsFromUrl();
    const epId = queryParams["groupId"];
    const ipId = queryParams["ipId"];
    const accesskey = queryParams["accesskey"];
    let domain = window.location.origin;
    if (domain.indexOf("localhost") != -1) {
      domain = almDomain;
    }
    let signUpURL = "";
    let signInURL = "";
    if (ipId) {
      signUpURL = `${domain}/accountiplogin?ipId=${ipId}&accesskey=${accesskey}`;
      signInURL = signUpURL;
    } else if (epId) {
      signUpURL = `${domain}/eplogin?groupid=${epId}&accesskey=${accesskey}`;
      signInURL = `${domain}/accounteplogin?epId=${epId}&accesskey=${accesskey}`;
    } else {
      signUpURL = registrationProfile.signUpURL;
      signInURL = registrationProfile.signInURL;
    }
    return { signUpURL, signInURL };
  };

  const { signUpURL, signInURL } = useMemo(() => {
    return getRegistrationsURLs(accountConfig, accountJson.almDomain);
  }, [accountConfig]);

  const setActiveButtonCss = (buttonLabel: string) => {
    let homeButton = document.getElementById(HOME);
    let catalogButton = document.getElementById(CATALOG);
    const activeMenuCss = "3px solid var(--prime-color-primary)";
    const NONE = "none";
    if (homeButton && catalogButton) {
      if (buttonLabel.indexOf(HOME) > -1) {
        homeButton.style.borderBottom = activeMenuCss;
        catalogButton.style.borderBottom = NONE;
      } else {
        homeButton.style.borderBottom = NONE;
        catalogButton.style.borderBottom = activeMenuCss;
      }
    }
  };

  const goToHomePage = () => {
    setActiveButtonCss(HOME);
  };

  const goToCatalogPage = () => {
    setActiveButtonCss(CATALOG);
  };

  const setActiveTab = () => {
    if (window.location.pathname.indexOf(HOME) > -1) {
      setActiveButtonCss(HOME);
    } else if (window.location.pathname.indexOf(CATALOG) > -1) {
      setActiveButtonCss(CATALOG);
    }
  };

  useEffect(() => {
    setActiveTab();
  }, [location]);

  return (
    <div className={styles.header}>
      <div className={styles.navbarFixed}>
        <div className={styles.navbar}>
          <img
            className={styles.companyLogo}
            src={companyLogo}
            alt={companyLogo}
          />
          <div className={styles.companyName}>{companyName}</div>
          <ul className={styles.headerMenu}>
            <li>
              <Link
                to={props.homeLink}
                id={HOME}
                className={styles.homeButton}
                onClick={goToHomePage}
              >
                {formatMessage({ id: "alm.text.home" })}
              </Link>
            </li>
            <li>
              <Link
                to={props.catalogLink}
                id={CATALOG}
                className={styles.catalogButton}
                onClick={goToCatalogPage}
              >
                {formatMessage({ id: "alm.text.catalog" })}
              </Link>
            </li>
          </ul>
          <div className={styles.actionMenu}>
            <a href={signUpURL} className={styles.signUpButton}>
              {formatMessage({ id: "alm.text.signUp" })}
            </a>
            <a href={signInURL} className={styles.signInButton}>
              {formatMessage({ id: "alm.text.signIn" })}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ALMNavigationBar;
