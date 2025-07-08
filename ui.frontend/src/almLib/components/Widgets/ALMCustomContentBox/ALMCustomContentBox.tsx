import {
  AssetValue,
  CustomContentBoxWidgetAttributes,
  CustomWidget,
  ElementAlignmentValues,
} from '../../../models';
import styles from './ALMCustomContentBox.module.css';
import { GetTranslation } from '../../../utils/translationService';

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
  const altText = GetTranslation(`${widget.id}.backgroundAltText`) || '';
  return (
    <section
      id={widget.id}
      className={conatinerClass}
      style={{ height: `${height}px`, backgroundColor: bgColor }}
    >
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
