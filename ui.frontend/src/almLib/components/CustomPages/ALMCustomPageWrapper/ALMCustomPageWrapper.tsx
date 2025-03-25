import { useCallback, useMemo, useState } from "react";
import { CalendarWidget } from "../../CalendarWidget";
import { Column, CustomPage, Row, WidgetMap } from "../../../models";
import { withSuspense } from "../../Portal/portal";
import ALMLayout from "../ALMLayout/ALMLayout";
import ALMCustomPage from "../ALMCustomPage/ALMCustomPage";
const test: CustomPage = {
  pageId: 123,
  assets: {
    //only images will be updated here for custom content box
    widgetId_1: {
      backgroundImage: {
        sourceUrl: "S3URL",
        contentUrl: "/protected/accountId/123/pageId/56677/widget/uuid",
      },
    },
  },
  translations: {
    en: {
      widgetId_1: {
        ttitle: "widget_id_123 English title",
        desc: "widget_id_123 English desc",
      },
    },
    fr: {
      widgetId_1: {
        ttitle: "widget_id_1234 FR title",
        desc: "widget_id_1234 FR desc",
      },
    },
    de: {
      widgetId_1: {
        ttitle: "widget_id_123 DE title",
        desc: "widget_id_123 DE desc",
      },
    },
  },
  desktop: [
    {
      id: "row1",
      columns: [
        {
          id: "row1-col1",
          colSpan: 12,
          rows: [
            {
              id: "row1-col1-row1",
              columns: [
                {
                  id: "row1-col1-row1-inner",
                  colSpan: 12,
                  componentToLoad: "widgetId_1",
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  mobile: [
    {
      id: "row1",
      columns: [
        {
          id: "row1-col1",
          colSpan: 12,
          rows: [
            {
              id: "row1-col1-row1",
              columns: [
                {
                  id: "row1-col1-row1-inner",
                  colSpan: 12,
                  componentToLoad: "widgetId_1",
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  widgets: {
    widgetId_1: {
      id: "widgetId_1",
      widgetRef: "com.adobe.captivateprime.calendar",
      attributes: {
        html: "<div>HTML</div>",
      },
    },
  },
};
interface ALMCustomPageWrapperProps {
  pageConfigUrl?: string;
}
//this is the main component that will get the layout configuration and render the layout
const ALMCustomPageWrapper: React.FC<ALMCustomPageWrapperProps> = ({ pageConfigUrl }) => {
  //Negi TODO: Need a useffect which will download pageConfigUrl json and pass it to AlmCustomPage
  return (
    <>
      <ALMCustomPage config={test} />
    </>
  );
};

export default ALMCustomPageWrapper;
