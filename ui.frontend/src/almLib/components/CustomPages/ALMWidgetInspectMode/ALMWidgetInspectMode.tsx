import React from 'react';
import styles from './ALMWidgetInspectMode.module.css';
import { NOT_APPLICABLE, PIXEL_SYMBOL } from '../../../utils/constants';
import { GetTranslation } from '../../../utils/translationService';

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

  return (
    <>
      <div className={styles.tooltip}>
        <span className={styles.widgetType}>Categories |</span>
        <span className={styles.widgetDimensions}>
          {GetTranslation('alm.widget.inspect.mode.widgetHeight')}{' '}
          {widgetHeight ? widgetHeight + PIXEL_SYMBOL : NOT_APPLICABLE}
        </span>
        <span className={styles.widgetDimensions}>
          {GetTranslation('alm.widget.inspect.mode.widgetWidth')}{' '}
          {widgetWidth ? widgetWidth + PIXEL_SYMBOL : NOT_APPLICABLE}
        </span>
      </div>
      <div className={styles.widgetOverlay}></div>
    </>
  );
};

export default ALMWidgetInspectMode;
