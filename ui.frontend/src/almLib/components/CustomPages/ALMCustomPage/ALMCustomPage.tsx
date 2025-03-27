import { useState } from "react";
import { Column, CustomPageConfig, Row, WidgetMap } from "../../../models";
import ALMLayout from "../ALMLayout/ALMLayout";
import { CustomPageProvider } from "../../../contextProviders/ALMCustomPageProvider";
import ALMCustomWidgetRenderer from "../ALMCustomWidgetRenderer";

interface ALMCustomPageProps {
  config: CustomPageConfig;
  disableLinks?: boolean;
}

const ALMCustomPage: React.FC<ALMCustomPageProps> = ({ config, disableLinks = false }) => {
  const [layout, setLayout] = useState<Row[]>(config.desktop || []);
  //Negi TODO: need to switch between layouts based on screen size
  const renderWidget = (column: Column, widgets: WidgetMap) => {
    return <ALMCustomWidgetRenderer column={column} widgets={widgets} />;
  };

  return (
    <CustomPageProvider value={{ config, renderWidget, disableLinks }}>
      <ALMLayout layout={layout} />;
    </CustomPageProvider>
  );
};

export default ALMCustomPage;
