import React, { useContext } from "react";
import { CustomPageConfig, Column, WidgetMap } from "../models";

type CustomPageContextProps = {
  pageConfig: CustomPageConfig;
  renderWidget: RenderWidget;
  disableLinks:boolean;
};

type RenderWidget = (col: Column, config: WidgetMap) => React.ReactNode;

const CustomPageContext = React.createContext<CustomPageContextProps | undefined>(undefined);

const CustomPageProvider: React.FC<{ value: CustomPageContextProps; children: React.ReactNode }> = ({ value, children }) => (
  <CustomPageContext.Provider value={value}>{children}</CustomPageContext.Provider>
);
export const useCustomPageContextProvider = () => {
  const context = useContext(CustomPageContext);
  if (context === undefined) {
    throw new Error("useCustomPageContextProvider must be used within a CustomPageContextProvider");
  }

  return context;
};

export { type CustomPageContextProps, type RenderWidget, CustomPageProvider };
