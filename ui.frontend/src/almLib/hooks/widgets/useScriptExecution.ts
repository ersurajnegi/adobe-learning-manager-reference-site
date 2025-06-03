import { useEffect } from 'react';

export const useScriptExecution = (javascript: string, elementid: string): void => {
  useEffect(() => {
    if (!javascript) {
      console.warn(`No JavaScript code provided for widget ${elementid}`);
    } 

    try {
      const scriptFunction = new Function(
        'document',
        'window',
        `
        try {
          ${javascript}
        } catch (error) {
          console.error('Error in widget ${elementid}:', error);
        }
      `
      );
      scriptFunction(document, window);
    } catch (error) {
      console.error(`Error executing JavaScript for widget ${elementid}:`, error);
    }
  }, [javascript, elementid]);
}; 