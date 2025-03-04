import React, { useEffect } from "react";
import styles from "./ALMPopup.module.css";
import {
  DeviceTypeContextType,
  useDeviceTypeContext,
} from "../../contextProviders/DeviceContextProvider";

interface ALMPopupProps {
  id: string;
  direction?: "top" | "bottom" | "left" | "right" | "center";
  height?: number;
  borderRadius?: "top" | "bottom" | "left" | "right" | "all";
  children: React.ReactNode;
}

export const ALMPopup: React.FC<ALMPopupProps> = ({
  id,
  direction,
  height,
  borderRadius = "all",
  children,
}) => {
  const deviceContext = useDeviceTypeContext();

  useEffect(() => {
    // Logic to control visibility can be added here
  }, []);

  const directionClasses: {
    [key: string]: string;
  } = {
    top: styles.almPopupTop,
    bottom: styles.almPopupBottom,
    left: styles.almPopupLeft,
    right: styles.almPopupRight,
    center: styles.almPopupCenter,
  };

  const borderRadiusClasses: {
    [key: string]: string;
  } = {
    top: styles.almPopupBorderRadiusTop,
    bottom: styles.almPopupBorderRadiusBottom,
    left: styles.almPopupBorderRadiusLeft,
    right: styles.almPopupBorderRadiusRight,
    all: styles.almPopupBorderRadiusAll,
  };

  const getDirectionClass = (
    direction?: "top" | "bottom" | "left" | "right" | "center",
    deviceContext?: DeviceTypeContextType
  ) => {
    if (direction) {
      return directionClasses[direction] || "";
    } else {
      if (deviceContext?.isDesktop || deviceContext?.isTablet) {
        return styles.almDialogCenter;
      } else {
        return styles.almDialogBottom;
      }
    }
  };

  const getBorderRadiusClass = (borderRadius: string) => {
    return borderRadiusClasses[borderRadius] || "";
  };

  const borderRadiusClass = getBorderRadiusClass(borderRadius);
  const directionClass = getDirectionClass(direction, deviceContext);

  return (
    <div
      className={`${styles.almPopup} ${directionClass} ${borderRadiusClass}`}
      style={{
        minHeight: `${height ? height : ""}vh`,
        maxHeight: `${height ? height : 50}vh`,
      }}
    >
      {children}
    </div>
  );
};

export const ALMPopupContent: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className={styles.almPopupContent}>{children}</div>
);
