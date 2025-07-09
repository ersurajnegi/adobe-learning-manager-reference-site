import { useEffect, useRef, useState, useCallback } from 'react';
import { Column, CustomPageConfig, PrimePage, Row, WidgetMap } from '../../../models';
import ALMLayout from '../ALMLayout/ALMLayout';
import { CustomPageProvider } from '../../../contextProviders/ALMCustomPageProvider';
import ALMCustomWidgetRenderer from '../ALMCustomWidgetRenderer/ALMCustomWidgetRenderer';
import styles from './ALMCustomPage.module.css';
import { lightTheme, Provider, Switch } from '@adobe/react-spectrum';
import { useLoadMore } from '../../../hooks';
import { ALMWidgetLoader } from '../ALMWidgetLoader';
import { Options } from '../../../hooks/loadMore/useLoadMore';
import { setIsCustomPage } from '../../../utils/widgets/utils';
import { GetTranslation } from '../../../utils/translationService';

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
  const isWidgetInCustomPage = layout.length > 0;

  return (
    <Provider theme={lightTheme} colorScheme={'light'}>
      <CustomPageProvider value={{ pageConfig, renderWidget, disableLinks, isInspectMode }}>
        {!disableLinks && isWidgetInCustomPage && (
          <div className={styles.toggleContainer} data-automationid={`inspect-mode-toggle`}>
            <span className={styles.toggleLabel}>
              {GetTranslation('alm.widget.inspect.mode.inspectMode')}
            </span>
            <Switch
              isSelected={isInspectMode}
              onChange={setIsInspectMode}
              UNSAFE_className={styles.customSwitch}
              isEmphasized={true}
              data-automationid={`inspect-mode-toggle-switch`}
            />
            <span className={styles.toggleText} data-automationid={`inspect-mode-toggle-text`}>
              {isInspectMode
                ? GetTranslation('alm.widget.inspect.mode.on')
                : GetTranslation('alm.widget.inspect.mode.off')}
            </span>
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
