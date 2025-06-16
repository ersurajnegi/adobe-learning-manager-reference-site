import { useEffect, useRef, useState, useCallback } from 'react';
import { Column, CustomPageConfig, PrimePage, Row, WidgetMap } from '../../../models';
import ALMLayout from '../ALMLayout/ALMLayout';
import { CustomPageProvider } from '../../../contextProviders/ALMCustomPageProvider';
import ALMCustomWidgetRenderer from '../ALMCustomWidgetRenderer/ALMCustomWidgetRenderer';
import { useDeviceTypeContext } from '../../../contextProviders/DeviceContextProvider';
import { lightTheme, Provider } from '@adobe/react-spectrum';
import { useLoadMore } from '../../../hooks';
import { ALMWidgetLoader } from '../ALMWidgetLoader';
import { Options } from '../../../hooks/loadMore/useLoadMore';

interface ALMCustomPageProps {
  pageConfig: CustomPageConfig;
  disableLinks?: boolean;
  pageData: PrimePage;
}

const options: Options = {
  threshold: 0.1,
};

const BATCH_SIZE = 4;
const ALMCustomPage: React.FC<ALMCustomPageProps> = ({
  pageConfig,
  disableLinks = false,
}) => {
  const { isDesktop } = useDeviceTypeContext();
  const [layout, setLayout] = useState<Row[]>([]);
  const [visibleRows, setVisibleRows] = useState<Row[]>([]);
  const loaderContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    //Negi TODO: need to switch between layouts based on screen size
    const initialRows = (pageConfig.desktop || []).slice(0, BATCH_SIZE);
    setLayout(pageConfig.desktop || []);
    setVisibleRows(initialRows);
  }, [isDesktop, pageConfig]);

  const loadMore = () => {
    setVisibleRows(prev => {
      const nextRows = layout.slice(prev.length, prev.length + BATCH_SIZE);
      return [...prev, ...nextRows];
    });
  };

  useLoadMore({
    items: layout,
    callback: loadMore,
    elementRef: loaderContainerRef,
    options
  });

  // Memoize renderWidget to avoid unnecessary re-renders
  const renderWidget = useCallback((column: Column, widgets: WidgetMap) => {
    return <ALMCustomWidgetRenderer column={column} widgets={widgets} />;
  }, []);

  if (layout.length === 0) {
    return null;
  }

  const pageId = `page-${pageConfig.pageId}`;
  return (
    <Provider theme={lightTheme} colorScheme={'light'}>
      <CustomPageProvider value={{ pageConfig, renderWidget, disableLinks }}>
        <div id={pageId}>
          <ALMLayout layout={visibleRows} />
          {visibleRows.length < layout.length && (
            <div ref={loaderContainerRef} className="relative">
              <ALMWidgetLoader />
            </div>
          )}
        </div>
      </CustomPageProvider>
    </Provider>
  );
};

export default ALMCustomPage;
