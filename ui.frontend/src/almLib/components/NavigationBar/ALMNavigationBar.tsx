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

const ALMNavigationBar = () => {
  const { formatMessage } = useIntl();
  const HOME = "home";
  const CATALOG = "catalog";

  const companyLogo =
    "https://publish-p57757-e499277.adobeaemcloud.com/content/dam/learning/site/lrng-logo.png";

  const setActiveButton = (buttonLabel: string) => {
    let homeButton = document.getElementById("home");
    let catalogButton = document.getElementById("catalog");
    const activeMenuCss = "3px solid #306eb5";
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
    setActiveButton(HOME);
  };
  const goToCatalogPage = () => {
    setActiveButton(CATALOG);
  };
  return (
    <div className={styles.header}>
      <div className={styles.navbarFixed}>
        <div className={styles.navbar}>
          <img
            className={styles.companyLogo}
            src={companyLogo}
            alt={companyLogo}
          />
          <ul className={styles.headerMenu}>
            <li>
              <button
                id={HOME}
                className={styles.homeButton}
                onClick={goToHomePage}
              >
                {formatMessage({ id: "alm.text.home" })}
              </button>
            </li>
            <li>
              <button
                id={CATALOG}
                className={styles.catalogButton}
                onClick={goToCatalogPage}
              >
                {formatMessage({ id: "alm.text.catalog" })}
              </button>
            </li>
          </ul>
          <div className={styles.actionMenu}>
            <button
              id={CATALOG}
              className={styles.signUpButton}
              onClick={goToCatalogPage}
            >
              {formatMessage({ id: "alm.text.signUp" })}
            </button>
            <button
              id={CATALOG}
              className={styles.signInButton}
              onClick={goToCatalogPage}
            >
              {formatMessage({ id: "alm.text.signIn" })}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ALMNavigationBar;
