import {useEffect, useState} from 'react';
import {Column, CustomPageConfig, PrimePage, Row, WidgetMap} from '../../../models';
import ALMLayout from '../ALMLayout/ALMLayout';
import {CustomPageProvider} from '../../../contextProviders/ALMCustomPageProvider';
import ALMCustomWidgetRenderer from '../ALMCustomWidgetRenderer';
import {useDeviceTypeContext} from '../../../contextProviders/DeviceContextProvider';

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
  const {isDesktop} = useDeviceTypeContext();
  const [layout, setLayout] = useState<Row[]>([]);
  useEffect(() => {
    if(isDesktop){
      setLayout(pageConfig.desktop || []);
    } else{
      setLayout(pageConfig.mobile || []);
    }
  },[isDesktop,pageConfig])
  //Negi TODO: need to switch between layouts based on screen size
  const renderWidget = (column: Column, widgets: WidgetMap) => {
    return <ALMCustomWidgetRenderer column={column} widgets={widgets} />;
  };

  if(layout.length === 0){
    return null;
  }
  return (
    <CustomPageProvider value={{pageConfig, renderWidget, disableLinks}}>
      <ALMLayout layout={layout} />;
    </CustomPageProvider>
  );
};

export default ALMCustomPage;
