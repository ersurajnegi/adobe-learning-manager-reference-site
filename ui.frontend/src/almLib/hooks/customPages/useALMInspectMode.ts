import { useState } from 'react';

interface UseWidgetInspectModeProps {
  sectionRef: React.RefObject<HTMLElement>;
}

interface UseWidgetInspectModeReturn {
  isHovered: boolean;
  widgetContainerWidth: number | undefined;
  widgetContainerHeight: number | undefined;
  changeHoverState: () => void;
}

/**
 * Custom hook to handle common widget inspect mode, hover state, and dimensions
 * @param sectionRef - Reference to the widget's section element
 * @returns Object containing inspect mode state, hover state, dimensions, and hover handler
 */
export const useWidgetInspectMode = ({
  sectionRef,
}: UseWidgetInspectModeProps): UseWidgetInspectModeReturn => {
  const [isHovered, setIsHovered] = useState(false);
  const { clientWidth, clientHeight } = sectionRef.current || {};

  const changeHoverState = () => {
    setIsHovered(!isHovered);
  };

  return {
    isHovered,
    widgetContainerWidth: clientWidth,
    widgetContainerHeight: clientHeight,
    changeHoverState,
  };
};
