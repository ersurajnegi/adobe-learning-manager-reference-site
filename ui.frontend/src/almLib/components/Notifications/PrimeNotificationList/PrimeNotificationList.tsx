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
import { useRef, useState, useEffect, useCallback } from "react";
import { useLoadMore } from "../../../hooks/loadMore";
import { useIntl } from "react-intl";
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
  const { locale, formatMessage } = useIntl();
  const [swipedNotificationId, setSwipedNotificationId] = useState<string | null>(null);
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  const [markingAsReadId, setMarkingAsReadId] = useState<string | null>(null);
  const [isSwipeActive, setIsSwipeActive] = useState(false);

  useLoadMore({
    items: notifications || [],
    callback: loadMoreNotifications,
    containerId: "notifications",
    elementRef,
  });

  useEffect(() => {
    if (markingAsReadId && notifications) {
      const notification = notifications.find(n => n.id === markingAsReadId);
      if (notification?.read) {
        // Delay to show the animation
        setTimeout(() => {
          setMarkingAsReadId(null);
          setSwipedNotificationId(null);
        }, 300);
      }
    }
  }, [notifications, markingAsReadId]);

  const handleTouchStart = useCallback(
    (e: React.TouchEvent, notification: PrimeUserNotification) => {
      // Only allow swiping for unread notifications and when not marking as read
      if (!notification.read && !markingAsReadId && !isSwipeActive) {
        setTouchStart({
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
        });
        setIsSwipeActive(false);
      }
    },
    [markingAsReadId, isSwipeActive]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent, notificationId: string) => {
      if (!touchStart) return;

      const currentTouch = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };

      const deltaX = touchStart.x - currentTouch.x;
      const deltaY = Math.abs(touchStart.y - currentTouch.y);

      // Only activate horizontal swipe if horizontal movement is greater than vertical
      if (Math.abs(deltaX) > deltaY && Math.abs(deltaX) > 10) {
        setIsSwipeActive(true);
        e.preventDefault(); // Prevent scrolling

        // Swipe left to reveal mark as read button
        if (deltaX > 50 && !markingAsReadId) {
          setSwipedNotificationId(notificationId);
        }
        // Swipe right to hide mark as read button
        else if (deltaX < -20) {
          setSwipedNotificationId(null);
        }
      }
    },
    [touchStart, markingAsReadId]
  );

  const handleTouchEnd = useCallback(() => {
    setTouchStart(null);
    // Small delay to prevent immediate click after swipe
    if (isSwipeActive) {
      setTimeout(() => setIsSwipeActive(false), 100);
    }
  }, [isSwipeActive]);

  const handleNotificationClick = useCallback(
    (notification: PrimeUserNotification, e: React.MouseEvent) => {
      // Prevent click if we just finished swiping
      if (isSwipeActive) {
        e.preventDefault();
        return;
      }

      if (notification.announcement) {
        setAnnouncementOpen?.(true);
        setShowNotifications?.(false);
        setAnnouncementData?.(notification.announcement);
      } else if (notification.modelIds?.[0]) {
        redirectOverviewPage(notification);
      }
    },
    [
      isSwipeActive,
      setAnnouncementOpen,
      setShowNotifications,
      setAnnouncementData,
      redirectOverviewPage,
    ]
  );

  const formatNotificationDate = useCallback(
    (dateString: string) => {
      return modifyTime(dateString, locale);
    },
    [locale]
  );

  const handleMarkAsRead = useCallback(
    async (e: React.MouseEvent, notification: PrimeUserNotification) => {
      e.stopPropagation();
      e.preventDefault();

      if (!markNotificationAsRead || notification.read || markingAsReadId) return;

      try {
        setMarkingAsReadId(notification.id);

        // Update UI state immediately for smooth transition
        notification.read = true;

        // Make API call
        await markNotificationAsRead(notification.id);

        // Reset states after successful mark as read with a delay for animation
        setTimeout(() => {
          setSwipedNotificationId(null);
          setMarkingAsReadId(null);
          setIsSwipeActive(false);
        }, 300);
      } catch (error) {
        console.error("Error marking notification as read:", error);
        // Revert UI state on error
        notification.read = false;
        setMarkingAsReadId(null);
        setIsSwipeActive(false);
      }
    },
    [markNotificationAsRead, markingAsReadId]
  );

  const renderNotification = useCallback(
    (notification: PrimeUserNotification) => {
      const formattedDate = formatNotificationDate(notification.dateCreated);
      const isSwiped = swipedNotificationId === notification.id;
      const isMarking = markingAsReadId === notification.id;
      const isUnread = !notification.read;

      return (
        <button
          key={notification.id}
          className={`${styles.notificationItem} 
          ${isUnread ? styles.unread : ""} 
          ${isSwiped ? styles.swiped : ""}
          ${isMarking ? styles.marking : ""}`}
          onTouchStart={e => handleTouchStart(e, notification)}
          onTouchMove={e => handleTouchMove(e, notification.id)}
          onTouchEnd={handleTouchEnd}
          onClick={e => handleNotificationClick(notification, e)}
          style={{
            touchAction: isUnread && !isMarking ? "pan-y" : "auto",
            pointerEvents: isMarking ? "none" : "auto",
          }}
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
              style={{
                pointerEvents: isMarking ? "none" : "auto",
              }}
            >
              <CheckmarkCircleOutline />
              <span>{isMarking ? "Marking..." : "Mark as Read"}</span>
            </button>
          )}
        </button>
      );
    },
    [
      swipedNotificationId,
      markingAsReadId,
      formatNotificationDate,
      handleTouchStart,
      handleTouchMove,
      handleTouchEnd,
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
          {formatMessage({
            id: "alm.notification.empty",
            defaultMessage: "No notifications available",
          })}
        </div>
      )}
    </div>
  );
};

export default PrimeNotificationsList;
