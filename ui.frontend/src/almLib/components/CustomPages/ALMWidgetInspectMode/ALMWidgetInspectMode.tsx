import React from 'react';
import styles from './ALMWidgetInspectMode.module.css';
import { PIXEL } from '../../../utils/constants';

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
          widget height: {widgetHeight ? widgetHeight + PIXEL : 'N/A'} widget width:{' '}
          {widgetWidth ? widgetWidth + PIXEL : 'N/A'}
        </span>
      </div>
      <div className={styles.widgetOverlay}></div>
    </>
  );
};

export default ALMWidgetInspectMode;
