import { useRef, useMemo, useState } from 'react';
import { CustomWidget, HTMLWidgetAttributes } from '../../../models';
import { useStyleInjection } from '../../../hooks/widgets/useStyleInjection';
import { useScriptExecution } from '../../../hooks/widgets/useScriptExecution';
// @ts-ignore
import DOMPurify from 'dompurify';
import ALMWidgetInspectMode from '../ALMWidgetInspectMode/ALMWidgetInspectMode';
import { useCustomPageContextProvider } from '../../../contextProviders/ALMCustomPageProvider';
import styles from './ALMHtmlWidget.module.css';

type ALMHtmlWidgetProps = {
  widget: CustomWidget;
};

const ALMHtmlWidget: React.FC<ALMHtmlWidgetProps> = ({ widget }) => {
  const {
    html = '',
    css = '',
    javascript = '',
  } = (widget.attributes || {}) as HTMLWidgetAttributes;
  const hostRef = useRef<HTMLDivElement>(null);
  const widgetSection = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const changeHoverState = () => {
    setIsHovered(!isHovered);
  };

  const sanitizedHtml = useMemo(() => DOMPurify.sanitize(html), [html]);
  const { clientWidth, clientHeight } = widgetSection.current || {};
  const { isInspectMode: contextIsInspectMode } = useCustomPageContextProvider();
  useStyleInjection(css, widget.id);
  useScriptExecution(javascript, widget.id);

  return (
    <section
      ref={widgetSection}
      className={styles.htmlSection}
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
      <div ref={hostRef} id={widget.id} dangerouslySetInnerHTML={{ __html: sanitizedHtml }}></div>
    </section>
  );
};

export default ALMHtmlWidget;
