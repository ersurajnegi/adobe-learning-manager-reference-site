
import React, { useMemo } from "react";
import { Column, WidgetMap } from "../../models";
import { withSuspense } from "../Portal/portal";
import { CalendarWidget } from "../CalendarWidget";

interface ALMCustomWidgetRendererProps {
  column: Column;
  widgets: WidgetMap;
}

const ALMCustomWidgetRenderer: React.FC<ALMCustomWidgetRendererProps> = ({ column, widgets }) => {
  const WidgetComponents = useMemo(() => {
    return {
      "com.adobe.captivateprime.calendar": CalendarWidget,
      // Add other widget components here
    };
  }, []);

  const { componentToLoad, id } = column;

  if (!componentToLoad || !widgets) {
    console.error(`Error: componentToLoad or widgets is undefined for column: ${id}`);
    return null;
  }

  const componentProps = widgets[componentToLoad];
  if (!componentProps) {
    console.error(`Error: No component props found for column: ${id}`);
    return null;
  }

  const component = WidgetComponents[componentProps.widgetRef as keyof typeof WidgetComponents];
  if (!component) {
    console.error(`Error: Unsupported component(${componentToLoad}) : ${componentProps.widgetRef}`);
    return null;
  }

  try {
    return withSuspense(component)({ widget: componentProps as any });
  } catch (error) {
    console.error(`Error rendering component ${componentToLoad}:`, error);
    return null;
  }
};

export default ALMCustomWidgetRenderer;