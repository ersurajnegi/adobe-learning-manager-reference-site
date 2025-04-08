import React, { useMemo } from "react";
import { Column, CustomWidget, WidgetMap } from "../../models";
import { withSuspense } from "../Portal/portal";
import { CalendarWidget } from "../CalendarWidget";
import { ALMCustomContentBox } from "../Widgets/ALMCustomContentBox";
import { useCustomPageContextProvider } from "../../contextProviders/ALMCustomPageProvider";
import { WidgetType } from "../../utils/widgets/common";
import ALMHtmlWidget from "./ALMHtmlWidget/ALMHtmlWidget";
import ALMStripRenderer from "./ALMStripRenderer";

import { useUserContext } from "../../contextProviders/userContextProvider";
import { ALMPrimeStripV2 } from "../Widgets";

interface ALMCustomWidgetRendererProps {
  column: Column;
  widgets: WidgetMap;
}

const ALMCustomWidgetRenderer: React.FC<ALMCustomWidgetRendererProps> = ({ column, widgets }) => {
  const { pageConfig,disableLinks } = useCustomPageContextProvider();
  const WidgetComponents = useMemo(() => {
    return {
      [WidgetType.HTML_WIDGET]: ALMHtmlWidget,
      [WidgetType.CUSTOM_CONTENT_BOX]: ALMCustomContentBox,
      "com.adobe.captivateprime.category" : ALMStripRenderer({
        WrappedComponent: ALMPrimeStripV2,
      }),
      
    };
  }, []);

  const { widgetId, id } = column;


  let user = useUserContext();
  if (!widgetId || !widgets) {
    console.error(`Error: componentToLoad or widgets is undefined for column: ${id}`);
    return null;
  }

  const componentProps = widgets[widgetId];
  if (!componentProps) {
    console.error(`Error: No component props found for column: ${id}`);
    return null;
  }

  const component = WidgetComponents[componentProps.widgetRef as keyof typeof WidgetComponents];
  if (!component) {
    console.error(`Error: Unsupported component(${widgetId}) : ${componentProps.widgetRef}`);
    return null;
  }

  try {
    // Extract assets if available
    const assets = pageConfig.assets?.[componentProps.id] || {};
    return withSuspense(component)({ widget: componentProps as CustomWidget, assets, disableLinks });
  } catch (error) {
    console.error(`Error rendering component ${widgetId}:`, error);
    return null;
  }
};

export default ALMCustomWidgetRenderer;
