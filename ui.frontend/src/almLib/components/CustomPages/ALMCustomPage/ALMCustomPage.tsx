import { useCallback, useMemo, useState } from "react";
import { CalendarWidget } from "../../CalendarWidget";
import { Column, CustomPage, Row, WidgetMap } from "../../../models";
import { RenderWidget } from "../ALMLayout/ALMLayoutContextProvider";
import { withSuspense } from "../../Portal/portal";
import ALMLayout from "../ALMLayout/ALMLayout";

interface ALMCustomPageProps {
  config: CustomPage;
}

const ALMCustomPage: React.FC<ALMCustomPageProps> = ({ config }) => {
  const [layout, setLayout] = useState<Row[]>( [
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
                  componentToLoad: "CATALOG-row1-col1-row1",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "row2",
      columns: [
        {
          id: "row2-col1",
          colSpan: 12,
          rows: [
            {
              id: "row2-col1-row1",
              columns: [
                {
                  id: "row2-col1-row1-inner",
                  colSpan: 12,
                  componentToLoad: "CUSTOM_HTML-row2-col1-row1",
                },
              ],
            },
          ],
        },
      ],
      fullWidth: true,
    },
    {
      id: "row3",
      columns: [
        {
          id: "row3-col1",
          colSpan: 4,
          rows: [
            {
              id: "row3-col1-row1",
              columns: [
                {
                  id: "row3-col1-row1-inner",
                  colSpan: 12,
                  componentToLoad: "CALENDAR-row3-col1-row1",
                },
              ],
            },
          ],
        },
        {
          id: "row3-col2",
          colSpan: 4,
          rows: [
            {
              id: "row3-col2-row1",
              columns: [
                {
                  id: "row3-col2-row1-inner",
                  colSpan: 12,
                  componentToLoad: "COMPLIANCE-row3-col2-row1",
                },
              ],
            },
          ],
        },
        {
          id: "row3-col3",
          colSpan: 4,
          rows: [
            {
              id: "row3-col3-row1",
              columns: [
                {
                  id: "row3-col3-row1-inner",
                  colSpan: 12,
                  componentToLoad: "LEADERBOARD-row3-col3-row1",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "row4",
      columns: [
        {
          id: "row4-col1",
          colSpan: 12,
          fullWidth: true,
          rows: [
            {
              id: "row4-col1-row1",
              columns: [
                {
                  id: "row4-col1-row1-inner",
                  colSpan: 12,
                  componentToLoad: "CUSTOM_HTML-row4-col1-row1",
                },
              ],
            },
          ],
        },
      ],
      fullWidth: true,
    },
  ]);

  const WidgetComponents = useMemo(() => {
    return {
      "com.adobe.captivateprime.calendar": CalendarWidget,
    };
  }, []);

  const renderWidget: RenderWidget = useCallback(
    ({ componentToLoad, id }: Column, componentConfig: WidgetMap) => {
      if (!componentToLoad || !componentConfig) {
        console.error(`No component to load for column: ${id}`);
        return null;
      }
      const componentProps = componentConfig[componentToLoad];
      if (!componentProps) {
        console.error(`No component props found for column: ${id}`);
        return null;
      }
      const component = WidgetComponents[componentProps.widgetRef as keyof typeof WidgetComponents];
      if (!component) {
        console.error(`Unsupported component(${componentToLoad}) : ${componentProps.widgetRef}`);
        return null;
      }
      return withSuspense(component)({ widget: componentProps });
    },
    [WidgetComponents]
  );
  //this is the main component that will get the layout configuration and render the layout
  return <ALMLayout config={config} renderWidget={renderWidget} layout={layout}/>;
};

export default ALMCustomPage;
