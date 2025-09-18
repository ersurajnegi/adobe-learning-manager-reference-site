import React from 'react';
import styles from './ALMWidgetInspectMode.module.css';
import { NOT_APPLICABLE, PIXEL_SYMBOL } from '../../../utils/constants';
import { WidgetType } from '../../../utils/widgets/common';
import { GetTranslation } from '../../../utils/translationService';

interface ALMWidgetInspectModeProps {
  widget: any;
  widgetWidth: number | undefined;
  widgetHeight: number | undefined;
}

const getWidgetTypeMap = () =>
  new Map([
    [WidgetType.CATEGORY, GetTranslation('alm.widget.inspect.mode.categoriesWidget')],
    [
      WidgetType.COURSES_AND_PATHS,
      GetTranslation('alm.widget.inspect.mode.coursesAndPathsWidget', true),
    ],
    [WidgetType.MYLEARNING, GetTranslation('alm.widget.inspect.mode.myLearningWidget', true)],
    [WidgetType.SOCIAL, GetTranslation('alm.widget.inspect.mode.socialLearningWidget', true)],
    [WidgetType.COMPLIANCE, GetTranslation('alm.widget.inspect.mode.complianceWidget')],
    [WidgetType.GAMIFICATION, GetTranslation('alm.widget.inspect.mode.gamificationWidget')],
    [WidgetType.HTML_WIDGET, GetTranslation('alm.widget.inspect.mode.htmlWidget')],
    [
      WidgetType.CUSTOM_CONTENT_BOX,
      GetTranslation('alm.widget.inspect.mode.customContentBoxWidget'),
    ],
    [WidgetType.IFRAME, GetTranslation('alm.widget.inspect.mode.iframeWidget')],
    [WidgetType.CALENDAR, GetTranslation('alm.widget.inspect.mode.calendarWidget')],
  ]);

const getWidgetType = (widgetRef: any) => {
  const widgetTypeMap = getWidgetTypeMap();
  return widgetTypeMap.get(widgetRef);
};

const ALMWidgetInspectMode: React.FC<ALMWidgetInspectModeProps> = ({
  widget,
  widgetWidth,
  widgetHeight,
}) => {
  const widgetType = getWidgetType(widget.widgetRef);

  const renderWidgetDimension = (
    dimension: number | undefined,
    label: string,
    automationId: string
  ) => (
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
        <span className={styles.widgetType} data-automationid={`widget-type-${widgetType}`}>
          {widgetType}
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
