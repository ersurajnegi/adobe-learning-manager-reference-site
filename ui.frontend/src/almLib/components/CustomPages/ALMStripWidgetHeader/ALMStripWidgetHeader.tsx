import React from 'react';
import { GetTranslation } from '../../../utils/translationService';
import { LEFT_ARROW_SVG } from '../../../utils/inline_svg';
import styles from './ALMStripWidgetHeader.module.css';
import { SendLinkEvent } from '../../../utils/widgets/base/EventHandlingBase';

interface StripHeaderProps {
  heading: string;
  widgetId: string;
  widgetDescription?: string;
  isLeftNavIconDisabled: boolean;
  isRightNavIconDisabled: boolean;
  rollAPage: (right: boolean) => void;
  showNavIcons: boolean;
  icon?: React.ReactNode;
  showNewTag?: boolean;
  headerLinkText?: string;
  headerLink?: string;
}

const StripHeader: React.FC<StripHeaderProps> = StripHeaderProps => {
  const {
    heading,
    widgetId,
    widgetDescription,
    isLeftNavIconDisabled,
    isRightNavIconDisabled,
    rollAPage,
    showNavIcons,
    icon,
    showNewTag,
    headerLinkText,
    headerLink,
  } = StripHeaderProps;

  const leftArrowId = `cb-leftNav-${heading}`;
  const rightArrowId = `cb-rightNav-${heading}`;
  const widgetDescriptionId = `cb-description-${heading}`;
  const widgetTitleId = `cb-title-${heading}`;

  const getNavIcons = () => {
    return (
      <div className={styles.stripHeaderNavIcons}>
        <button
          id={leftArrowId}
          data-automationid={leftArrowId}
          disabled={isLeftNavIconDisabled}
          aria-label={`${heading}, ${GetTranslation('text.leftNavigation')}`}
          aria-disabled={isLeftNavIconDisabled}
          onClick={() => rollAPage(false)}
          className={`${styles.navIcon} ${styles.left}`}
        >
          {LEFT_ARROW_SVG()}
        </button>
        <button
          id={rightArrowId}
          data-automationid={rightArrowId}
          disabled={isRightNavIconDisabled}
          aria-label={`${heading}, ${GetTranslation('text.rightNavigation')}`}
          aria-disabled={isRightNavIconDisabled}
          onClick={() => rollAPage(true)}
          className={`${styles.navIcon}`}
        >
          {LEFT_ARROW_SVG()}
        </button>
      </div>
    );
  };

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, link: string) => {
    event && event.stopPropagation();
    event && event.preventDefault();
    SendLinkEvent(link);
  };

  const handleKeyDownEvent = (event: React.KeyboardEvent<HTMLAnchorElement>, link: string) => {
    if (event && (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar')) {
      event.stopPropagation();
      event.preventDefault();
      SendLinkEvent(link);
    }
  };

  const getHeaderLink = () => {
    return (
      headerLinkText && headerLink ? <a className={styles.stripHeaderLink}
        tabIndex={0}
        id={`cb-header-link-${heading}-${headerLinkText}`}
        data-automationdid={`cb-header-link-${heading}-${headerLinkText}`}
        aria-label={headerLinkText}
        onClick={event => handleLinkClick(event, headerLink)}
        onKeyDown={event => handleKeyDownEvent(event, headerLink)}
      >
        {headerLinkText}
      </a> : null
    );
  };

  if (!heading) return null;

  return (
    <div className={styles.stripHeaderContainer}>
      {icon ? <div className={styles.stripHeaderIcon}>{icon}</div> : null}
      <div className={styles.stripHeader}>
        <div className={styles.stripHeaderLeft}>
          <h2
            className={styles.stripContainerName}
            data-automationid={widgetTitleId}
            title={heading}
            dangerouslySetInnerHTML={{ __html: heading }}
            data-skip-link-target={widgetId}
            aria-label={heading}
            tabIndex={-1}
          />
          {showNewTag ? <div className={styles.stripHeaderNewTag}>{GetTranslation('alm.text.new')}</div> : null}
        </div>
        {widgetDescription && (
          <div
            className={styles.stripDescription}
            title={widgetDescription}
            data-automationid={widgetDescriptionId}
            aria-label={widgetDescription}
          >
            {widgetDescription}
          </div>
        )}
      </div>
      {getHeaderLink()}
      {showNavIcons ? <div className={styles.stripHeaderRight}>{getNavIcons()}</div> : null}
    </div>
  );
};

export default StripHeader;
