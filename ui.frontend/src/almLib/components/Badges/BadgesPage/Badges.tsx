import { useRef } from "react";
import styles from "./Badges.module.css";
import { useBadges } from "../../../hooks/badges";
import { useLoadMore } from "../../../hooks/loadMore";
import { ALMLoader } from "../../Common/ALMLoader";
import { BadgeList } from "../BadgeList";
import { useIntl } from "react-intl";
import { Badgr } from "../Badgr";
import { Provider, lightTheme } from "@adobe/react-spectrum";

const Badges = (props: any) => {
  const { badges, loadMoreBadge, isLoading } = useBadges();
  const { formatMessage } = useIntl();
  const elementRef = useRef(null);
  useLoadMore({
    items: badges,
    callback: loadMoreBadge,
    containerId: "badges",
    elementRef,
  });

  return (
    <Provider theme={lightTheme} colorScheme="light">
      <div className={styles.dashboardcontainer} id="badges">
        <div className={styles.pagecontainer}>
          <div className={styles.heading}>
            <h1>{formatMessage({ id: "alm.badges.header" })}</h1>
            <div className={styles.text}>
              {formatMessage({ id: "alm.badges.summary" })}
            </div>
          </div>

          <div className={styles.badgebody}>
            <div className={styles.badgecontainer}>
              {isLoading ? (
                <ALMLoader classes={styles.loader} />
              ) : (
                <>
                  <BadgeList badges={badges} />
                </>
              )}
              <div ref={elementRef}></div>
            </div>
          </div>
        </div>
      </div>
    </Provider>
  );
};

export default Badges;
