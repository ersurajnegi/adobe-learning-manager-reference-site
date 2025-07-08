import {
  AssetValue,
  CustomContentBoxWidgetAttributes,
  CustomWidget,
  ElementAlignmentValues,
} from '../../../models';
import styles from './ALMCustomContentBox.module.css';
import { GetTranslation } from '../../../utils/translationService';
import ALMWidgetInspectMode from '../../CustomPages/ALMWidgetInspectMode/ALMWidgetInspectMode';
import { useRef, useState } from 'react';
import { useSafeCustomPageContext } from '../../../contextProviders/ALMCustomPageProvider';
import { getIsCustomPage } from '../../../utils/widgets/utils';

interface ALMCustomContentBoxProps {
  widget: CustomWidget;
  assets?: {
    [key: string]: AssetValue;
  };
  disableLinks?: boolean;
}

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
  } = attributes as CustomContentBoxWidgetAttributes;
  const conatinerClass = `${styles.container} ${assets.backgroundImage?.contentUrl ? styles.hasImage : ''}`;

  const title = GetTranslation(`${widget.id}.title`);
  const description = GetTranslation(`${widget.id}.description`);
  const actionText = GetTranslation(`${widget.id}.actionText`);
  const widgetSection = useRef<HTMLElement>(null);
  const { clientHeight, clientWidth } = widgetSection.current || {};
  const { isInspectMode: contextIsInspectMode } = useSafeCustomPageContext();
  const [isHovered, setIsHovered] = useState(false);

  const changeHoverState = () => {
    setIsHovered(!isHovered);
  };

  const altText = GetTranslation(`${widget.id}.backgroundAltText`) || '';
  return (
    <section
      ref={widgetSection}
      id={widget.id}
      className={conatinerClass}
      style={{ height: `${height}px`, backgroundColor: bgColor }}
      onMouseEnter={changeHoverState}
      onMouseLeave={changeHoverState}
    >
      {contextIsInspectMode && isHovered && (
        <ALMWidgetInspectMode
          widget={widget}
          widgetWidth={clientWidth}
          widgetHeight={clientHeight}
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
        {title && <h1 className={styles.title}>{title}</h1>}
        {description && <p className={styles.description}>{description}</p>}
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
