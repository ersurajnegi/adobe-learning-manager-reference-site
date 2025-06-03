import { useRef, useMemo } from "react";
import { CustomWidget, HTMLWidgetAttributes } from "../../../models";
import { useStyleInjection } from "../../../hooks/widgets/useStyleInjection";
import { useScriptExecution } from "../../../hooks/widgets/useScriptExecution";
// @ts-ignore
import DOMPurify from "dompurify";

type ALMHtmlWidgetProps = {
  widget: CustomWidget;
};

const ALMHtmlWidget: React.FC<ALMHtmlWidgetProps> = ({ widget }) => {
  const {
    html = "",
    css = "",
    javascript = "",
  } = (widget.attributes || {}) as HTMLWidgetAttributes;
  const hostRef = useRef<HTMLDivElement>(null);

  const sanitizedHtml = useMemo(() => DOMPurify.sanitize(html), [html]);

  useStyleInjection(css, widget.id);
  useScriptExecution(javascript, widget.id);

  return (
    <div ref={hostRef} id={widget.id} dangerouslySetInnerHTML={{ __html: sanitizedHtml }}></div>
  );
};

export default ALMHtmlWidget;
