/***
 *
 * Please Do not use this Component.
 */

import { useRef } from 'react';
import styles from './Badges.module.css';
import { useBadges } from '../../../hooks/badges';
import { useLoadMore } from '../../../hooks/loadMore';
import { ALMLoader } from '../../Common/ALMLoader';
import { BadgeList } from '../BadgeList';
import { GetTranslation } from '../../../utils/translationService';
import { Provider, lightTheme } from '@adobe/react-spectrum';
import { EMPTY_STATE_CARD } from '../../../utils/inline_svg';
import { BADGES_EXL_URL } from '../../../utils/constants';

const Badges = (props: any) => {
  const { badges, loadMoreBadge, isLoading, handleDownloadPdfClick, handleDownloadImgClick } =
    useBadges();
  const elementRef = useRef(null);
  useLoadMore({
    items: badges,
    callback: loadMoreBadge,
    containerId: 'badges',
    elementRef,
  });

  return (
    <Provider theme={lightTheme} colorScheme="light">
      <div className={styles.dashboardcontainer} id="badges">
        <div className={styles.pagecontainer}>
          <div className={styles.headingContainer}>
            <h1 className={styles.heading}>{GetTranslation('alm.text.badges.header', true)}</h1>
            <div className={styles.text}>{GetTranslation('alm.text.badges.summary', true)}</div>
          </div>

          <div className={styles.badgebody}>
            <div className={styles.badgecontainer}>
              {isLoading ? (
                <ALMLoader classes={styles.loader} />
              ) : badges && badges.length > 0 ? (
                <>
                  <BadgeList
                    badges={badges}
                    handleDownloadPdfClick={handleDownloadPdfClick}
                    handleDownloadImgClick={handleDownloadImgClick}
                  />
                </>
              ) : (
                <div className={styles.emptyState}>
                  <div className={styles.emptyStateIcon}>{EMPTY_STATE_CARD()}</div>
                  <div className={styles.emptyStateText}>
                    {GetTranslation('alm.badges.empty.header', true)}
                  </div>
                  <div className={styles.emptyStateLink}>
                    <a
                      href={BADGES_EXL_URL}
                      className={styles.link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {GetTranslation('alm.badges.empty.link', true)}
                    </a>
                  </div>
                </div>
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
