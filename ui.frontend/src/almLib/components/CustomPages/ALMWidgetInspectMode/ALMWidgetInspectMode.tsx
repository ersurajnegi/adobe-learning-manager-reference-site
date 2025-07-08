import React, { forwardRef } from 'react';
import styles from './ALMWidgetInspectMode.module.css';
import { NOT_APPLICABLE, PIXEL_SYMBOL } from '../../../utils/constants';
import { GetTranslation } from '../../../utils/translationService';
import { WidgetType } from '../../../utils/widgets/common';

interface ALMWidgetInspectModeProps {
  widget: any;
  widgetWidth: number | undefined;
  widgetHeight: number | undefined;
}

const ALMWidgetInspectMode: React.FC<ALMWidgetInspectModeProps> = ({
  widget,
  widgetWidth,
  widgetHeight,
}) => {
  const getWidgetType = () => {
    const widgetTypeMap = new Map([
      [WidgetType.CATEGORY, GetTranslation('alm.widget.inspect.mode.CategoriesWidget')],
      [WidgetType.COURSES_AND_PATHS, GetTranslation('alm.widget.inspect.mode.CoursesAndPathsWidget')],
      [WidgetType.MYLEARNING, GetTranslation('alm.widget.inspect.mode.MyLearningWidget')],
      [WidgetType.SOCIAL, GetTranslation('alm.widget.inspect.mode.SocialWidget')],
      [WidgetType.COMPLIANCE, GetTranslation('alm.widget.inspect.mode.ComplianceWidget')],
      [WidgetType.GAMIFICATION, GetTranslation('alm.widget.inspect.mode.GamificationWidget')],
      [WidgetType.HTML_WIDGET, GetTranslation('alm.widget.inspect.mode.HTMLWidget')],
      [WidgetType.CUSTOM_CONTENT_BOX, GetTranslation('alm.widget.inspect.mode.CustomContentBoxWidget')],
      [WidgetType.IFRAME, GetTranslation('alm.widget.inspect.mode.IFrameWidget')],
      [WidgetType.CALENDAR, GetTranslation('alm.widget.inspect.mode.CalendarWidget')],
    ]);

    return widgetTypeMap.get(widget.widgetRef);
  };

  const widgetType = getWidgetType();


  const renderWidgetDimension = (dimension: number | undefined, label: string, automationId: string) => (
    <span className={styles.widgetDimensions} data-automationid={automationId}>
      {label}
      <span className={styles.widgetDimensionsValue}>
        {dimension ? dimension + PIXEL_SYMBOL : NOT_APPLICABLE}
      </span>
    </span>
  );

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
        {renderWidgetDimension(
          widgetHeight,
          GetTranslation('alm.widget.inspect.mode.widgetHeight'),
          `height-${widgetType}`
        )}
        {renderWidgetDimension(
          widgetWidth,
          GetTranslation('alm.widget.inspect.mode.widgetWidth'),
          `width-${widgetType}`
        )}
      </div>
      <div className={styles.widgetOverlay}></div>
    </div>
  );
};

ALMWidgetInspectMode.displayName = 'ALMWidgetInspectMode';

export default ALMWidgetInspectMode;
