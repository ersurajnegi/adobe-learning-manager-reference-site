import React, { useMemo } from "react";
import { Column, CustomWidget, WidgetMap } from "../../models";
import { withSuspense } from "../Portal/portal";
import { CalendarWidget } from "../CalendarWidget";
import { ALMCustomContentBox } from "../Widgets/ALMCustomContentBox";
import { useCustomPageContextProvider } from "../../contextProviders/ALMCustomPageProvider";
import ALMStripRenderer from "./ALMStripRenderer";

import { useUserContext } from "../../contextProviders/userContextProvider";
import { ALMPrimeStripV2 } from "../Widgets";

interface ALMCustomWidgetRendererProps {
  column: Column;
  widgets: WidgetMap;
}

const ALMCustomWidgetRenderer: React.FC<ALMCustomWidgetRendererProps> = ({ column, widgets }) => {
  const { config } = useCustomPageContextProvider();
  const WidgetComponents = useMemo(() => {
    return {
      "com.adobe.captivateprime.calendar": CalendarWidget,
      "com.adobe.captivateprime.custom.content.box": ALMCustomContentBox,
      "com.adobe.captivateprime.lostrip.category" : ALMStripRenderer({
        WrappedComponent: ALMPrimeStripV2,
      }),
      // Add other widget components here
      
    };
  }, []);

  const { componentToLoad, id } = column;
  let user = useUserContext();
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
    // Extract assets if available
    const assets = config.assets?.[componentProps.id] || {};
    return withSuspense(component)({ widget: componentProps as CustomWidget, assets, user, account: user.account });
  } catch (error) {
    console.error(`Error rendering component ${componentToLoad}:`, error);
    return null;
  }
};

export default ALMCustomWidgetRenderer;
