import { useCallback, useMemo, useState } from "react";
import { CalendarWidget } from "../../CalendarWidget";
import { Column, CustomPage, Row, WidgetMap } from "../../../models";
import { withSuspense } from "../../Portal/portal";
import ALMLayout from "../ALMLayout/ALMLayout";
import { CustomPageProvider, RenderWidget } from "../../../contextProviders/ALMCustomPageProvider";
import ALMCustomWidgetRenderer from "../ALMCustomWidgetRenderer";


interface ALMCustomPageProps {
  config: CustomPage;
}

const ALMCustomPage: React.FC<ALMCustomPageProps> = ({ config }) => {
  const [layout, setLayout] = useState<Row[]>(config.desktop || []);
  //Negi TODO: need to switch between layouts based on screen size
  const renderWidget = (column: Column, widgets: WidgetMap) => {
    return <ALMCustomWidgetRenderer column={column} widgets={widgets} />;
  };

  return (
    <CustomPageProvider value={{ config, renderWidget }}>
      <ALMLayout layout={layout} />;
    </CustomPageProvider>
  );
};

export default ALMCustomPage;
