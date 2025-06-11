import { useEffect, useState } from 'react';
import { Column, CustomPageConfig, PrimePage, Row, WidgetMap } from '../../../models';
import ALMLayout from '../ALMLayout/ALMLayout';
import { CustomPageProvider } from '../../../contextProviders/ALMCustomPageProvider';
import ALMCustomWidgetRenderer from '../ALMCustomWidgetRenderer/ALMCustomWidgetRenderer';
import { useDeviceTypeContext } from '../../../contextProviders/DeviceContextProvider';
import { lightTheme, Provider } from '@adobe/react-spectrum';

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
  const { isDesktop } = useDeviceTypeContext();
  const [layout, setLayout] = useState<Row[]>([]);
  useEffect(() => {
    setLayout(pageConfig.desktop || []);
  }, [isDesktop, pageConfig]);
  //Negi TODO: need to switch between layouts based on screen size
  const renderWidget = (column: Column, widgets: WidgetMap) => {
    return <ALMCustomWidgetRenderer column={column} widgets={widgets} />;
  };

  if (layout.length === 0) {
    return null;
  }

  const pageId = `page-${pageConfig.pageId}`;
  return (
    <Provider theme={lightTheme} colorScheme={'light'}>
      <CustomPageProvider value={{ pageConfig, renderWidget, disableLinks }}>
        <div id={pageId}>
          <ALMLayout layout={layout} />
        </div>
      </CustomPageProvider>
    </Provider>
  );
};

export default ALMCustomPage;
