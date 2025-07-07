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

const ALMWidgetInspectMode = forwardRef<HTMLDivElement, ALMWidgetInspectModeProps>(
  ({ widget, widgetWidth, widgetHeight }) => {
    const getWidgetType = () => {
      switch (widget.widgetRef) {
        case WidgetType.CATEGORY:
          return GetTranslation('alm.widget.inspect.mode.CategoriesWidget');
        case WidgetType.COURSES_AND_PATHS:
          return GetTranslation('alm.widget.inspect.mode.CoursesAndPathsWidget');
        case WidgetType.MYLEARNING:
          return GetTranslation('alm.widget.inspect.mode.MyLearningWidget');
        case WidgetType.SOCIAL:
          return GetTranslation('alm.widget.inspect.mode.SocialWidget');
        case WidgetType.COMPLIANCE:
          return GetTranslation('alm.widget.inspect.mode.ComplianceWidget');
        case WidgetType.GAMIFICATION:
          return GetTranslation('alm.widget.inspect.mode.GamificationWidget');
        case WidgetType.HTML_WIDGET:
          return GetTranslation('alm.widget.inspect.mode.HTMLWidget');
        case WidgetType.CUSTOM_CONTENT_BOX:
          return GetTranslation('alm.widget.inspect.mode.CustomContentBoxWidget');
        case WidgetType.IFRAME:
          return GetTranslation('alm.widget.inspect.mode.IFrameWidget');
        case WidgetType.CALENDAR:
          return GetTranslation('alm.widget.inspect.mode.CalendarWidget');
      }
    };

    const widgetType = getWidgetType();

    return (
      <div>
        <div className={styles.tooltip}>
          <span className={styles.widgetType} data-automationid={`widget-type-${widgetType}`}>
            {widgetType}
          </span>
          <span className={styles.widgetDimensions} data-automationid={`height-${widgetType}`}>
            {GetTranslation('alm.widget.inspect.mode.widgetHeight')}
            <span className={styles.widgetDimensionsValue}>
              {widgetHeight ? widgetHeight + PIXEL_SYMBOL : NOT_APPLICABLE}
            </span>
          </span>
          <span className={styles.widgetDimensions} data-automationid={`width-${widgetType}`}>
            {GetTranslation('alm.widget.inspect.mode.widgetWidth')}
            <span className={styles.widgetDimensionsValue}>
              {widgetWidth ? widgetWidth + PIXEL_SYMBOL : NOT_APPLICABLE}
            </span>
          </span>
        </div>
        <div className={styles.widgetOverlay}></div>
      </div>
    );
  }
);

ALMWidgetInspectMode.displayName = 'ALMWidgetInspectMode';

export default ALMWidgetInspectMode;
