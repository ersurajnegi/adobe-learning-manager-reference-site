import { useEffect } from 'react';

export const useStyleInjection = (css: string, elementId: string): void => {
  useEffect(() => {
    if (!css) {
      console.warn(`No CSS code provided for widget ${elementId}`);
    }
    
    const styleId = `${elementId}-style`;
    const styleTag = document.createElement("style");
    styleTag.textContent = css;
    styleTag.id = styleId;
    document.head.appendChild(styleTag);

    return () => {
      const existingStyleTag = document.getElementById(styleId);
      if (existingStyleTag) existingStyleTag.remove();
    };
  }, [css, elementId]);
}; 