import React, { createContext, useContext, useState, ReactNode } from "react";

// Define the shape of the context
interface DialogContextType {
  isOpen: (id: string) => boolean;
  setIsOpen: (id: string, open: boolean) => void;
  currentOpenDialogId: string | null;
}

// Create contexts for Dialog state
const DialogContext = createContext<DialogContextType | undefined>(undefined);

interface DialogProviderProps {
  children: ReactNode;
}

// Dialog Root Component
export const DialogProvider: React.FC<DialogProviderProps> = ({ children }) => {
  const [openDialogs, setOpenDialogs] = useState<{ [key: string]: boolean }>({});
  const [currentOpenDialogId, setCurrentOpenDialogId] = useState<string | null>(null);

  const isOpen = (id: string) => !!openDialogs[id];

  const setIsOpen = (id: string, open: boolean) => {
    setOpenDialogs(prev => ({ ...prev, [id]: open }));
    if (open) {
      setCurrentOpenDialogId(id);
    } else if (currentOpenDialogId === id) {
      setCurrentOpenDialogId(null);
    }
  };

  return (
    <DialogContext.Provider value={{ isOpen, setIsOpen, currentOpenDialogId }}>
      {children}
    </DialogContext.Provider>
  );
};

// Hook to use Dialog context
export const useDialog = (): DialogContextType => {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error("useDialog must be used within a DialogProvider");
  }
  return context;
};
