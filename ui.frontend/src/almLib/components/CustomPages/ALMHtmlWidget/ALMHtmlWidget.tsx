import { useRef, useMemo, useState } from 'react';
import { CustomWidget, HTMLWidgetAttributes } from '../../../models';
import { useStyleInjection } from '../../../hooks/widgets/useStyleInjection';
import { useScriptExecution } from '../../../hooks/widgets/useScriptExecution';
// @ts-ignore
import DOMPurify from 'dompurify';
import ALMWidgetInspectMode from '../ALMWidgetInspectMode/ALMWidgetInspectMode';
import styles from './ALMHtmlWidget.module.css';
import { useWidgetInspectMode } from '../../../hooks/customPages/useALMInspectMode';

type ALMHtmlWidgetProps = {
  widget: CustomWidget;
  isInspectMode?: boolean;
};

const ALMHtmlWidget: React.FC<ALMHtmlWidgetProps> = ({ widget, isInspectMode = false }) => {
  const {
    html = '',
    css = '',
    javascript = '',
  } = (widget.attributes || {}) as HTMLWidgetAttributes;
  const hostRef = useRef<HTMLDivElement>(null);
  const widgetSection = useRef<HTMLDivElement>(null);
  const { isHovered, widgetContainerWidth, widgetContainerHeight, changeHoverState } =
    useWidgetInspectMode({
      sectionRef: widgetSection,
    });

  const sanitizedHtml = useMemo(() => DOMPurify.sanitize(html), [html]);
  const { clientWidth, clientHeight } = widgetSection.current || {};
  useStyleInjection(css, widget.id);
  useScriptExecution(javascript, widget.id);

  return (
    <section
      ref={widgetSection}
      className={styles.htmlSection}
      onMouseEnter={changeHoverState}
      onMouseLeave={changeHoverState}
    >
      {isInspectMode && isHovered && (
        <ALMWidgetInspectMode
          widget={widget}
          widgetWidth={widgetContainerWidth}
          widgetHeight={widgetContainerHeight}
        />
      )}
      <div ref={hostRef} id={widget.id} dangerouslySetInnerHTML={{ __html: sanitizedHtml }}></div>
    </section>
  );
};

export default ALMHtmlWidget;
