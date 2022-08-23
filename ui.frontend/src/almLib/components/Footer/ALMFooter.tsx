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
import styles from "./ALMFooter.module.css";

const ALMFooter = () => {
  const { formatMessage } = useIntl();

  const helpClickHandler = () => {};
  const contactAdminClickHandler = () => {};

  const getSeparator = () => {
    return <span className={styles.footerSeparator}>|</span>;
  };

  return (
    <div className={styles.header}>
      <div className={styles.footer}>
        <div className={styles.footerMenu}>
          <button className={styles.helpButton} onClick={helpClickHandler}>
            {formatMessage({ id: "alm.text.help" })}
          </button>
          {getSeparator()}
          <button
            className={styles.contactAdminButton}
            onClick={contactAdminClickHandler}
          >
            {formatMessage({ id: "alm.text.contactAdmin" })}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ALMFooter;
