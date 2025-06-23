import { useEffect, useRef, useState, useCallback } from 'react';
import { Column, CustomPageConfig, PrimePage, Row, WidgetMap } from '../../../models';
import ALMLayout from '../ALMLayout/ALMLayout';
import { CustomPageProvider } from '../../../contextProviders/ALMCustomPageProvider';
import ALMCustomWidgetRenderer from '../ALMCustomWidgetRenderer/ALMCustomWidgetRenderer';
import { useDeviceTypeContext } from '../../../contextProviders/DeviceContextProvider';
import styles from './ALMCustomPage.module.css';
import { lightTheme, Provider } from '@adobe/react-spectrum';
import { useLoadMore } from '../../../hooks';
import { ALMWidgetLoader } from '../ALMWidgetLoader';
import { Options } from '../../../hooks/loadMore/useLoadMore';
import { setIsCustomPage } from '../../../utils/widgets/utils';

const BATCH_SIZE = 4;
const LOAD_MORE_OPTIONS: Options = { threshold: 0.1 };

interface ALMCustomPageProps {
  pageConfig: CustomPageConfig;
  disableLinks?: boolean;
  pageData: PrimePage;
}

const ALMCustomPage: React.FC<ALMCustomPageProps> = ({ pageConfig, disableLinks = false }) => {
  const [layout, setLayout] = useState<Row[]>([]);
  const [visibleRows, setVisibleRows] = useState<Row[]>([]);
  const loaderContainerRef = useRef<HTMLDivElement>(null);
  const [isInspectMode, setIsInspectMode] = useState(false);

  useEffect(() => {
    const desktopLayout = pageConfig.desktop || [];
    setLayout(desktopLayout);
    setVisibleRows(desktopLayout.slice(0, BATCH_SIZE));
    setIsCustomPage(true);
    return () => setIsCustomPage(false);
  }, [pageConfig]);

  const loadMore = useCallback(() => {
    setVisibleRows(prev => {
      const nextRows = layout.slice(prev.length, prev.length + BATCH_SIZE);
      return [...prev, ...nextRows];
    });
  }, [layout]);

  useLoadMore({
    items: layout,
    callback: loadMore,
    elementRef: loaderContainerRef,
    options: LOAD_MORE_OPTIONS,
  });

  const renderWidget = useCallback(
    (column: Column, widgets: WidgetMap) => (
      <ALMCustomWidgetRenderer column={column} widgets={widgets} />
    ),
    []
  );

  if (layout.length === 0) return null;

  const pageId = `page-${pageConfig.pageId}`;

  return (
    <Provider theme={lightTheme} colorScheme={'light'}>
      <CustomPageProvider value={{ pageConfig, renderWidget, disableLinks, isInspectMode }}>
        {!disableLinks && (
          <div className={styles.toggleContainer}>
            <span className={styles.toggleLabel}>Inspect mode</span>
            <label className={styles.switch}>
              <input
                type="checkbox"
                checked={isInspectMode}
                onChange={() => setIsInspectMode(prev => !prev)}
              />
              <span className={styles.slider}>
                <span className={styles.sliderCircle} />
              </span>
            </label>
            <span className={styles.toggleText}>{isInspectMode ? 'On' : 'Off'}</span>
          </div>
        )}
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
