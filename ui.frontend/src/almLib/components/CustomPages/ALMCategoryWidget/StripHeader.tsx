import React from 'react';
import { GetTranslation } from "../../../utils/translationService";
import { handleLinkClick } from "../../../utils/widgets/utils";
import { LEFT_ARROW_SVG } from "../../../utils/inline_svg";
import styles from "./StripHeader.module.css";

const nameId = "cb-name";
const leftArrowId = "cb-leftNav";
const rightArrowId = "cb-rightNav";

interface StripHeaderProps {
  heading: string;
  widgetId: string;
  widgetDescription?: string;
  isLeftNavIconDisabled: boolean;
  isRightNavIconDisabled: boolean;
  rollAPage: (right: boolean) => void;
}

const StripHeader: React.FC<StripHeaderProps> = ({
  heading,
  widgetId,
  widgetDescription,
  isLeftNavIconDisabled,
  isRightNavIconDisabled,
  rollAPage,
}) => {
  const getNavIcons = () => {
    if (isRightNavIconDisabled && isLeftNavIconDisabled) return null;
    return (
      <div>
        <button
          id={leftArrowId}
          data-automationid={leftArrowId}
          disabled={isLeftNavIconDisabled}
          aria-label={GetTranslation("text.leftNavigation")}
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
          aria-label={GetTranslation("text.rightNavigation")}
          aria-disabled={isRightNavIconDisabled}
          onClick={() => rollAPage(true)}
          className={`${styles.navIcon}`}
        >
          {LEFT_ARROW_SVG()}
        </button>
      </div>
    );
  };

  if (!heading) return null;

  return (
    <>
    <div className={styles.stripHeader}>
      <div className={styles.stripHeaderLeft}>
        <h2>
          <a
            href="javascript:void(0)"
            className={`${styles.stripContainerName} ${heading}`}
            role="heading"
            id={nameId}
            data-automationid={heading}
            title={heading}
            dangerouslySetInnerHTML={{ __html: heading }}
            data-skip-link-target={widgetId}
          />
        </h2>
      </div>
      <div className={styles.stripHeaderRight}>
        {getNavIcons()}
      </div>
    </div>
    {widgetDescription && (
      <div className={styles.stripDescription}>
        {widgetDescription}
      </div>
    )}
    </>
  );
};

export default StripHeader; 