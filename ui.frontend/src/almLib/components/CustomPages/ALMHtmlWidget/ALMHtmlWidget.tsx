import { useEffect, useRef } from "react";
import { CustomWidget, HTMLWidgetAttributes } from "../../../models";

type ALMHtmlWidgetProps = {
  widget: CustomWidget;
};

const ALMHtmlWidget: React.FC<ALMHtmlWidgetProps> = ({ widget }) => {
  const { html = "", css = "", javascript = "" } = (widget.attributes || {}) as HTMLWidgetAttributes;
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const styleId = `${widget.id}-style`;

    // Inject CSS
    if (css) {
      const styleTag = document.createElement("style");
      styleTag.textContent = css;
      styleTag.id = styleId;
      document.head.appendChild(styleTag);

      // Cleanup CSS on unmount
      return () => {
        const existingStyleTag = document.getElementById(styleId);
        if (existingStyleTag) existingStyleTag.remove();
      };
    }
  }, [css, widget.id]);

  useEffect(() => {
    // Inject and execute JavaScript
    if (javascript) {
      try {
        const scriptFunction = new Function("document", javascript);
        scriptFunction(document);
      } catch (error) {
        console.error(`Error executing JavaScript for widget ${widget.id}:`, error);
      }
    }
  }, [javascript, widget.id]);

  return (
    <div ref={hostRef} id={widget.id}>
      <div dangerouslySetInnerHTML={{ __html: html }}></div>
    </div>
  );
};

export default ALMHtmlWidget;