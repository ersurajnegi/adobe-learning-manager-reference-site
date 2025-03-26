import { useCallback, useMemo, useState } from "react";
import { CalendarWidget } from "../../CalendarWidget";
import { Column, CustomPage, Row, WidgetMap } from "../../../models";
import { withSuspense } from "../../Portal/portal";
import ALMLayout from "../ALMLayout/ALMLayout";
import ALMCustomPage from "../ALMCustomPage/ALMCustomPage";

interface ALMCustomPageWrapperProps {
  pageConfigUrl?: string;
}
//this is the main component that will get the layout configuration and render the layout
const ALMCustomPageWrapper: React.FC<ALMCustomPageWrapperProps> = ({ pageConfigUrl }) => {
  //Negi TODO: Need a useffect which will download pageConfigUrl json and pass it to AlmCustomPage
  return (
    <>
      <ALMCustomPage config={{} as CustomPage} />
    </>
  );
};

export default ALMCustomPageWrapper;
