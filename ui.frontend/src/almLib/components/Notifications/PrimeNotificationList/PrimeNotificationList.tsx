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
import { useRef, useState, useCallback } from "react";
import { useLoadMore } from "../../../hooks/loadMore";
import { GetTranslation } from "../../../utils/translationService";
import { getALMConfig } from "../../../utils/global";
import { ALMLoader } from "../../Common/ALMLoader";
import CheckmarkCircleOutline from "@spectrum-icons/workflow/CheckmarkCircleOutline";
import styles from "./PrimeNotificationList.module.css";
import { PrimeUserNotification } from "../../../models/PrimeModels";
import { PrimeNotificationText } from "../PrimeNotificationText";
import { modifyTime } from "../../../utils/dateTime";

interface PrimeNotificationsListProps {
  notifications: PrimeUserNotification[] | null;
  unreadCount: number;
  loadMoreNotifications: () => void;
  redirectOverviewPage: (notification: any) => void;
  isLoading: boolean;
  setAnnouncementOpen?: (open: boolean) => void;
  setShowNotifications?: (show: boolean) => void;
  setAnnouncementData?: (data: any) => void;
  markNotificationAsRead?: (notificationId: string) => Promise<void>;
}

const PrimeNotificationsList = ({
  notifications,
  loadMoreNotifications,
  redirectOverviewPage,
  isLoading,
  setAnnouncementOpen,
  setShowNotifications,
  setAnnouncementData,
  markNotificationAsRead,
}: PrimeNotificationsListProps) => {
  const elementRef = useRef(null);
  const [markingAsReadId, setMarkingAsReadId] = useState<string | null>(null);

  useLoadMore({
    items: notifications || [],
    callback: loadMoreNotifications,
    containerId: "notifications",
    elementRef,
  });

  const handleNotificationClick = useCallback(
    (notification: PrimeUserNotification) => {
      if (notification.announcement) {
        setAnnouncementOpen?.(true);
        setShowNotifications?.(false);
        setAnnouncementData?.(notification.announcement);
      } else if (notification.modelIds?.[0]) {
        redirectOverviewPage(notification);
      }
    },
    [setAnnouncementOpen, setShowNotifications, setAnnouncementData, redirectOverviewPage]
  );

  const formatNotificationDate = useCallback(
    (dateString: string) => {
      return modifyTime(dateString, getALMConfig().locale);
    },
    []
  );

  const handleMarkAsRead = useCallback(
    async (e: React.MouseEvent, notification: PrimeUserNotification) => {
      e.stopPropagation();
      e.preventDefault();

      if (!markNotificationAsRead || notification.read || markingAsReadId){
         return;
      }

      try {
        setMarkingAsReadId(notification.id);
        await markNotificationAsRead(notification.id);
        notification.read = true;
        
        setTimeout(() => {
          setMarkingAsReadId(null);
        }, 300);
      } catch (error) {
        console.error("Error marking notification as read:", error);
        setMarkingAsReadId(null);
      }
    },
    [markNotificationAsRead, markingAsReadId]
  );

  const renderNotification = useCallback(
    (notification: PrimeUserNotification) => {
      const formattedDate = formatNotificationDate(notification.dateCreated);
      const isMarking = markingAsReadId === notification.id;
      const isUnread = !notification.read;

      return (
        <div
          key={notification.id}
          className={`${styles.notificationItem} ${isUnread ? styles.unread : ""} ${isMarking ? styles.marking : ""}`}
          onClick={() => handleNotificationClick(notification)}
        >
          <div className={styles.notificationContent}>
            <PrimeNotificationText
              notification={notification}
              redirectOverviewPage={redirectOverviewPage}
              setAnnouncementOpen={setAnnouncementOpen}
              setShowNotifications={setShowNotifications}
              setAnnouncementData={setAnnouncementData}
            />
            <div className={styles.notificationTime}>{formattedDate}</div>
          </div>

          {isUnread && (
            <button
              className={styles.markAsReadButton}
              onClick={e => handleMarkAsRead(e, notification)}
              aria-label="Mark as read"
              disabled={isMarking}
            >
              <CheckmarkCircleOutline />
              <span>{isMarking ? "Marking..." : "Mark as Read"}</span>
            </button>
          )}
        </div>
      );
    },
    [
      markingAsReadId,
      formatNotificationDate,
      handleNotificationClick,
      handleMarkAsRead,
      redirectOverviewPage,
      setAnnouncementOpen,
      setShowNotifications,
      setAnnouncementData,
    ]
  );

  if (isLoading) {
    return (
      <div className={styles.notificationListBox} id="notifications">
        <div className={styles.notificationLoaderWrapper}>
          <ALMLoader />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.notificationListBox} id="notifications">
      {notifications && notifications.length > 0 ? (
        <>
          <div className={styles.notificationList}>{notifications.map(renderNotification)}</div>
          <div ref={elementRef} className={styles.loadMoreTrigger} />
        </>
      ) : (
        <div className={styles.notificationEmpty}>
          {GetTranslation("alm.notification.empty")}
        </div>
      )}
    </div>
  );
};

export default PrimeNotificationsList;
