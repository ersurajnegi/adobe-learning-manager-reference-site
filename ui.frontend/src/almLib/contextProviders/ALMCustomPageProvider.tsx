import React, { useContext, useMemo } from 'react';
import { CustomPageConfig, Column, WidgetMap } from '../models';
import { getIsCustomPage } from '../utils/widgets/utils';

/**
 * Props for the CustomPageContext
 */
type CustomPageContextProps = {
  /** Configuration for the custom page */
  pageConfig: CustomPageConfig;
  /** Function to render a widget based on column and configuration */
  renderWidget: RenderWidget;
  /** Whether to disable links in the page */
  disableLinks: boolean;
  /** Whether the page is in inspect mode */
  isInspectMode: boolean;
};

/**
 * Function type for rendering widgets
 * @param col - The column configuration
 * @param config - The widget configuration map
 * @returns React node to be rendered
 */
type RenderWidget = (col: Column, config: WidgetMap) => React.ReactNode;

const CustomPageContext = React.createContext<CustomPageContextProps | undefined>(undefined);

/**
 * Provider component for the CustomPage context
 */
const CustomPageProvider: React.FC<{
  value: CustomPageContextProps;
  children: React.ReactNode;
}> = ({ value, children }) => {
  // Memoize the context value to prevent unnecessary re-renders
  const memoizedValue = useMemo(() => value, [value]);

  return <CustomPageContext.Provider value={memoizedValue}>{children}</CustomPageContext.Provider>;
};

/**
 * Hook to access the CustomPage context
 * @throws {Error} If used outside of CustomPageProvider
 * @returns The CustomPage context value
 */
export const useCustomPageContextProvider = () => {
  const context = useContext(CustomPageContext);
  if (context === undefined) {
    throw new Error(
      'useCustomPageContextProvider must be used within a CustomPageProvider. ' +
        'Please wrap your component with CustomPageProvider.'
    );
  }

  return context;
};

/**
 * Safe hook to access the CustomPage context
 * This hook can be used in components that may or may not be within a CustomPageProvider
 * @returns The CustomPage context value or default values if not in custom page context
 */
export const useSafeCustomPageContext = () => {
  const isCustomPage = getIsCustomPage();

  if (!isCustomPage) {
    return { isInspectMode: false };
  }

  try {
    return useCustomPageContextProvider();
  } catch (error) {
    // If the hook is not available (not in custom page context), return default values
    return { isInspectMode: false };
  }
};

export { type CustomPageContextProps, type RenderWidget, CustomPageProvider };
