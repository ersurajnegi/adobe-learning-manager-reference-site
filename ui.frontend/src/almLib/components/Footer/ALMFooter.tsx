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
import { getDataForLocale } from "../../utils/nl-utils";
import styles from "./ALMFooter.module.css";

const ALMFooter = (props: any) => {
  const { formatMessage } = useIntl();
  const linkClickHandler = (link: string) => {
    window.open(link, "__blank");
  };

  const accountData = props.accountJson.accountData;

  const helpLink = accountData
    ? getDataForLocale(
        JSON.parse(accountData).data.attributes.learnerHelpLinks[0]
          .localizedHelpLink
      ).link
    : "";

  const contactAdminLink = accountData
    ? "mailto:" +
      getDataForLocale(
        JSON.parse(accountData).data.attributes.learnerHelpLinks[1]
          .localizedHelpLink
      ).link
    : "";

  const getSeparator = () => {
    return <span className={styles.footerSeparator}>|</span>;
  };

  return (
    <div className={styles.header}>
      <div className={styles.footer}>
        <div className={styles.footerMenu}>
          <button
            className={styles.helpButton}
            onClick={() => {
              linkClickHandler(helpLink);
            }}
          >
            {formatMessage({ id: "alm.text.help" })}
          </button>
          {getSeparator()}
          <button
            className={styles.contactAdminButton}
            onClick={() => {
              linkClickHandler(contactAdminLink);
            }}
          >
            {formatMessage({ id: "alm.text.contactAdmin" })}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ALMFooter;
