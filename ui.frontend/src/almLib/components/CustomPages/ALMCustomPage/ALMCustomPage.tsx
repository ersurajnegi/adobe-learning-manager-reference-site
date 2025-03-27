import { useState } from "react";
import { Column, CustomPageConfig, PrimePage, Row, WidgetMap } from "../../../models";
import ALMLayout from "../ALMLayout/ALMLayout";
import { CustomPageProvider } from "../../../contextProviders/ALMCustomPageProvider";
import ALMCustomWidgetRenderer from "../ALMCustomWidgetRenderer";

interface ALMCustomPageProps {
  pageConfig: CustomPageConfig;
  disableLinks?: boolean;
  pageData: PrimePage;
}

const ALMCustomPage: React.FC<ALMCustomPageProps> = ({
  pageConfig,
  pageData,
  disableLinks = false,
}) => {
  const [layout, setLayout] = useState<Row[]>(pageConfig.desktop || []);
  //Negi TODO: need to switch between layouts based on screen size
  const renderWidget = (column: Column, widgets: WidgetMap) => {
    return <ALMCustomWidgetRenderer column={column} widgets={widgets} />;
  };

  return (
    <CustomPageProvider value={{ pageConfig, renderWidget, disableLinks }}>
      <ALMLayout layout={layout} />;
    </CustomPageProvider>
  );
};

export default ALMCustomPage;
