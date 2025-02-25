import React, { useState, useEffect } from "react";
import { useDialog } from "../../contextProviders/ALMDialogContextProvider";
import { Heading, Content, Button, Flex } from "@adobe/react-spectrum";
import styles from "./ALMDialog.module.css";
import { useDeviceTypeContext } from "../../contextProviders/DeviceContextProvider";
import Close from "@spectrum-icons/workflow/Close";
import { getBorderRadiusClass, getDirectionClass, getAnimationClass } from "./ALMDialogHelper";

interface ALMDialogProps {
  id: string;
  direction?: "top" | "bottom" | "left" | "right" | "center";
  height?: number;
  stickyPosition?: boolean;
  overlayClose?: boolean;
  borderRadius?: "top" | "bottom" | "left" | "right" | "all";
  children: React.ReactNode;
}

interface ALMDialogHeaderProps {
  title?: string;
  showCloseButton?: boolean;
}

interface ALMDialogFooterProps {
  align?: "left" | "center" | "right";
}

export const ALMDialog: React.FC<ALMDialogProps> = ({
  id,
  direction,
  height = 50,
  stickyPosition = false,
  overlayClose = true,
  borderRadius = "all",
  children,
}) => {
  const deviceContext = useDeviceTypeContext();
  const { isOpen, openDialog, closeDialog } = useDialog();
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (!isOpen(id)) {
      setIsClosing(true);
      setTimeout(() => setIsClosing(false), 300); // Match the animation duration
    }
  }, [isOpen(id)]);

  useEffect(() => {
    document.body.classList.add("no-scroll");
    return () => {
      document.body.classList.remove("no-scroll");
    };
  }, []);

  if (!isOpen(id) && !isClosing) return null;

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (overlayClose) {
      closeDialog(id);
      setTimeout(() => {
        document.body.classList.remove("no-scroll");
      }, 300);
    }
  };

  const borderRadiusClass = getBorderRadiusClass(borderRadius);
  const directionClass = getDirectionClass(direction, deviceContext);
  const animationClass = getAnimationClass(direction, deviceContext, isClosing);

  return (
    <div className={styles.almDialogOverlay} onClick={handleOverlayClick}>
      <div
        className={`${styles.almDialog} ${directionClass} ${borderRadiusClass} ${animationClass}`}
        style={{
          minHeight: `${height}vh`,
          maxHeight: `${height}vh`,
          position: stickyPosition ? "sticky" : "relative",
        }}
        onClick={e => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
};

export const ALMDialogHeader: React.FC<ALMDialogHeaderProps> = ({
  title,
  showCloseButton = true,
}) => {
  const { openDialog, closeDialog, currentOpenDialogId } = useDialog();

  return (
    <Flex
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      UNSAFE_className={styles.almDialogHeader}
    >
      <div className={styles.almDialogNotch}></div>
      {title && (
        <Heading level={2} UNSAFE_className={styles.almDialogTitle}>
          {title}
        </Heading>
      )}
      {showCloseButton && (
        <Button
          UNSAFE_className={styles.almDialogClose}
          variant="primary"
          onPress={() => openDialog(currentOpenDialogId || "")}
        >
          <Close size="S" />
        </Button>
      )}
    </Flex>
  );
};

export const ALMDialogContent: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Content UNSAFE_className={styles.almDialogContent}>{children}</Content>
);

export const ALMDialogFooter: React.FC<ALMDialogFooterProps> = ({ children, align }) => {
  const deviceContext = useDeviceTypeContext();
  return (
    <Flex
      direction="row"
      justifyContent={align || (deviceContext.isMobile ? "space-around" : "right")}
      UNSAFE_className={styles.almDialogFooter}
    >
      {children}
    </Flex>
  );
};
