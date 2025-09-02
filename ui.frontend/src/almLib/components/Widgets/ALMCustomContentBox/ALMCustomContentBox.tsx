import {
  AssetValue,
  CustomContentBoxWidgetAttributes,
  CustomWidget,
  ElementAlignmentValues,
} from '../../../models';
import styles from './ALMCustomContentBox.module.css';
import { GetTranslation } from '../../../utils/translationService';
import ALMWidgetInspectMode from '../../CustomPages/ALMWidgetInspectMode/ALMWidgetInspectMode';
import { useWidgetInspectMode } from '../../../hooks/customPages/useALMInspectMode';
import { useRef } from 'react';
import { useCustomPageContextProvider } from '../../../contextProviders/ALMCustomPageProvider';

interface ALMCustomContentBoxProps {
  widget: CustomWidget;
  assets?: {
    [key: string]: AssetValue;
  };
  disableLinks?: boolean;
}

const DEFAULT_TEXT_COLOR = '#ffffff';

const ALMCustomContentBox: React.FC<ALMCustomContentBoxProps> = ({
  widget,
  assets = {},
  disableLinks = false,
}) => {
  const { attributes } = widget;
  const {
    pageUrl,
    alignment = ElementAlignmentValues.LEFT,
    showGradient,
    height,
    bgColor,
    titleColor = DEFAULT_TEXT_COLOR,
    descriptionColor = DEFAULT_TEXT_COLOR,
  } = attributes as CustomContentBoxWidgetAttributes;
  const conatinerClass = `${styles.container} ${assets.backgroundImage?.contentUrl ? styles.hasImage : ''}`;

  const title = GetTranslation(`${widget.id}.title`);
  const description = GetTranslation(`${widget.id}.description`);
  const actionText = GetTranslation(`${widget.id}.actionText`);
  const widgetSectionRef = useRef<HTMLElement>(null);
  const { isInspectMode } = useCustomPageContextProvider();
  const { isHovered, widgetContainerWidth, widgetContainerHeight, changeHoverState } =
    useWidgetInspectMode({
      sectionRef: widgetSectionRef,
    });

  const altText = GetTranslation(`${widget.id}.backgroundAltText`) || '';
  return (
    <section
      ref={widgetSectionRef}
      id={widget.id}
      className={conatinerClass}
      style={{ height: `${height}px`, backgroundColor: bgColor }}
      onMouseEnter={changeHoverState}
      onMouseLeave={changeHoverState}
      data-skip-link-target={widget.id}
      tabIndex={0}
    >
      {isInspectMode && isHovered && (
        <ALMWidgetInspectMode
          widget={widget}
          widgetWidth={widgetContainerWidth}
          widgetHeight={widgetContainerHeight}
        />
      )}
      {assets.backgroundImage?.contentUrl && (
        <img
          src={assets.backgroundImage.contentUrl}
          alt={altText}
          className={styles.backgroundImage}
          aria-hidden="false"
        />
      )}
      {showGradient && <div className={styles.gradient} />}
      <div className={`${styles.contents} ${styles[alignment]}`}>
        {title && (
          <h2 className={styles.title} style={{ color: titleColor }}>
            {title}
          </h2>
        )}
        {description && (
          <p className={styles.description} style={{ color: descriptionColor }}>
            {description}
          </p>
        )}
        {actionText && (
          <a
            href={pageUrl}
            target="_blank"
            rel="noreferrer"
            className={`almButton primary ${styles.buttonLink} ${disableLinks ? styles.disabled : ''}`}
            aria-disabled={disableLinks}
            tabIndex={disableLinks ? -1 : 0}
          >
            {actionText}
          </a>
        )}
      </div>
    </section>
  );
};

export default ALMCustomContentBox;
