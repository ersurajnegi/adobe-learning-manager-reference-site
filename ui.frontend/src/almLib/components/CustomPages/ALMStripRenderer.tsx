import React, { useRef, useEffect, useState } from "react";
import styles from "./ALMLayout/ALMLayout.module.css";

import { Widget } from "../../utils/widgets/common";
import { WIDGET_REF_TO_TYPE } from "../../utils/widgets/common";

interface ALMStripRendererProps {
  WrappedComponent: any;
}
const ALMStripRenderer: React.FC<ALMStripRendererProps> = ({ WrappedComponent }) => {
  let stripRenderer: any = (props: any) => {
    const { widget } = props;
    const containerRef = useRef<HTMLDivElement>(null);

    const [state, setState] = useState({
      containerWidth: 0,
      widgetConfig: widget as Widget,
    });

    useEffect(() => {
      let debounceTimeout: NodeJS.Timeout | undefined;

      const handleResize = (entries: ResizeObserverEntry[]) => {
        clearTimeout(debounceTimeout);

        debounceTimeout = setTimeout(() => {
          if (state.containerWidth === entries[0].contentRect.width) return;
          for (const entry of entries) {
            const { width } = entry.contentRect;
            setState(prevState => ({
              containerWidth: width,

              widgetConfig: {
                ...prevState.widgetConfig,
                type: WIDGET_REF_TO_TYPE[
                  prevState.widgetConfig.widgetRef as keyof typeof WIDGET_REF_TO_TYPE
                ],
                layoutAttributes: {
                  ...prevState.widgetConfig.layoutAttributes,
                  parentContainerWidth: `${width}px`
                },
              },
            }));
          }
        }, 300); // Adjust debounce delay
      };

      const resizeObserver = new ResizeObserver(handleResize);

      if (containerRef.current) {
        resizeObserver.observe(containerRef.current);
      }

      return () => {
        clearTimeout(debounceTimeout);
        if (containerRef.current) {
          resizeObserver.unobserve(containerRef.current);
        }
        resizeObserver.disconnect();
      };
    }, [state.containerWidth]);
    console.log("state.widgetConfig", state.widgetConfig, state.containerWidth);
    return (
      <section ref={containerRef} className={styles.stripContainer}>
        <WrappedComponent {...props} widget={state.widgetConfig} />
      </section>
    );
  };

  stripRenderer.displayName = `withSuspense(${WrappedComponent.displayName || WrappedComponent.name})`;
  return stripRenderer;
};

export default ALMStripRenderer;
