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
import { modifyTime } from "../../../utils/dateTime";
import { PrimeNotificationText } from "../PrimeNotificationText";
import styles from "./PrimeNotificationItem.module.css";

import BidRule from  "@spectrum-icons/workflow/BidRule";
import { Flex, Grid, View } from "@adobe/react-spectrum";
import { PrimeUserNotification } from "../../../models";

const PrimeNotificationItem = (props: any) => {
  const notification = props.notification as PrimeUserNotification;
  const redirectOverviewPage = props.redirectOverviewPage;
  const messageTime = notification.dateCreated;
  const { locale } = useIntl();
  let addPointer= notification.announcement ? styles.pointer : "";
  return (
    <li className={styles.notificationItem}>
      <div>
        <div>
        <Grid
        areas={[
          'header  header',
          'sidebar content',
          'footer  footer'
        ]}>
          {notification.announcement &&
          <View gridArea="sidebar">
          <div className={styles.icon}>
          <BidRule/> 
          </div>
          </View>}
          <View gridArea="content" UNSAFE_className={addPointer}>
          <PrimeNotificationText
            notification={notification}
            redirectOverviewPage={redirectOverviewPage}
            openAnnouncement={props?.openAnnouncement}
            setAnnouncementOpen={props?.setAnnouncementOpen}
            setShowNotifications={props?.setShowNotifications}
            setAnnouncementData={props?.setAnnouncementData}
          />
        
        <div className={styles.notificationTime}>
          {modifyTime(messageTime, locale)} 
        </div>
        </View>
        </Grid>
        </div>
      </div>
    </li>
  );
};
export default PrimeNotificationItem;
