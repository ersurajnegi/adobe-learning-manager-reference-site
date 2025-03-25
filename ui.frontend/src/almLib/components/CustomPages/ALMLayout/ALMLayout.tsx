import React, { useEffect, useMemo, useRef, useCallback } from "react";
import styles from "./ALMLayout.module.css";

import {
  LayoutContextProps,
  LayoutProvider,
  useLayoutContextProvider,
  RenderWidget,
} from "./ALMLayoutContextProvider";
import { Column, CustomPage, Row } from "../../../models";

const ColumnRenderer: React.FC<{ column: Column }> = React.memo(({ column }) => {
  const context = useLayoutContextProvider();
  if (!context) return null;

  const {
    config: { widgets },
    renderWidget,
  } = context;

  const classes = `${styles.almLayoutColumn} ${styles[`almLayoutColumn${column.colSpan}`]}`;

  const renderContent = useMemo(() => {
    if (column.rows?.length) {
      return column.rows.map((row: Row) => <RowRenderer key={row.id} row={row} />);
    }

    try {
      return <>{renderWidget(column, widgets!)}</>;
    } catch (error) {
      console.error(`Error rendering widget for column ${column.id}:`, error);
      return <div>Error rendering widget.</div>; // Fallback component
    }
  }, [column, widgets, renderWidget]); // Include column in dependencies

  return (
    <div key={column.id} className={classes}>
      <div className={styles.box}>{renderContent}</div>
    </div>
  );
});

const RowRenderer: React.FC<{ row: Row }> = React.memo(({ row }) => {
  const { columns, fullWidth } = row;
  const ref = useRef<HTMLDivElement>(null);

  const rowClasses = `${styles.almLayoutRow} ${fullWidth ? styles.almLayoutRowFullWidth : ""}`;

  return (
    <div className={rowClasses} ref={ref}>
      {columns.map((column: Column) => (
        <ColumnRenderer key={column.id} column={column} />
      ))}
    </div>
  );
});

interface ALMLayoutProps {
  config: CustomPage;
  layout: Row[];
  renderWidget: RenderWidget;
}
const ALMLayout: React.FC<ALMLayoutProps> = React.memo(({ config, renderWidget, layout }) => {
  if (!layout) return null;

  return (
    <LayoutProvider value={{ config, renderWidget }}>
      <div className={styles.almLayoutContainer}>
        {layout.map((row: Row) => (
          <RowRenderer key={row.id} row={row} />
        ))}
      </div>
    </LayoutProvider>
  );
});

export default ALMLayout;