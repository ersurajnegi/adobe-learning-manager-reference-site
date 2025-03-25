import React, { useContext } from "react";
import { Column, CustomPage, WidgetMap } from "../../../models";

type LayoutContextProps = {
  config: CustomPage;
  renderWidget: RenderWidget;
};

type RenderWidget = (col: Column, config: WidgetMap) => React.ReactNode;

const LayoutContext = React.createContext<LayoutContextProps | undefined>(undefined);

const LayoutProvider: React.FC<{ value: LayoutContextProps }> = ({ value, children }) => (
  <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>
);
const useLayoutContextProvider = () => useContext(LayoutContext);

export { type LayoutContextProps, type RenderWidget, LayoutProvider, useLayoutContextProvider };
