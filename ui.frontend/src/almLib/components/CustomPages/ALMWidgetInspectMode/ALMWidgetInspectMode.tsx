import React from 'react';
import styles from './ALMWidgetInspectMode.module.css';
import { NOT_APPLICABLE, PIXEL_SYMBOL } from '../../../utils/constants';
import { GetTranslation } from '../../../utils/translationService';
import { WidgetType } from '../../../utils/widgets/common';

interface ALMWidgetInspectModeProps {
  isInspectMode: boolean;
  isHovered: boolean;
  widget: any;
  widgetWidth: number | undefined;
  widgetHeight: number | undefined;
}

const ALMWidgetInspectMode: React.FC<ALMWidgetInspectModeProps> = ({
  isInspectMode,
  isHovered,
  widget,
  widgetWidth,
  widgetHeight,
}) => {
  if (!isInspectMode || !isHovered) {
    return null;
  }

  const getWidgetType = () => {
    switch (widget.widgetRef) {
      case WidgetType.CATEGORY:
        return GetTranslation('alm.widget.inspect.mode.CategoriesWidget');
      case WidgetType.COURSES_AND_PATHS:
        return GetTranslation('alm.widget.inspect.mode.CoursesAndPathsWidget');
    }
  };

  const widgetType = getWidgetType();

  return (
    <div>
      <div className={styles.tooltip}>
        <span className={styles.widgetType} data-automationid={`widget-type-${widgetType}`} >{widgetType}</span>
        <span className={styles.widgetDimensions} data-autimationid={`height-${widgetType}`}>
          {GetTranslation('alm.widget.inspect.mode.widgetHeight')}{' '}
          {widgetHeight ? widgetHeight + PIXEL_SYMBOL : NOT_APPLICABLE}
        </span>
        <span className={styles.widgetDimensions} data-automationid={`width-${widgetType}`}>
          {GetTranslation('alm.widget.inspect.mode.widgetWidth')}{' '}
          {widgetWidth ? widgetWidth + PIXEL_SYMBOL : NOT_APPLICABLE}
        </span>
      </div>
      <div className={styles.widgetOverlay}></div>
    </div>
  );
};

export default ALMWidgetInspectMode;
