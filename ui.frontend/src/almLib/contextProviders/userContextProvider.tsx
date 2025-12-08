import { ReactNode, createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { PrimeUser } from '../models';
import { getALMUser, updateALMUser } from '../utils/global';
import { PrimeEvent } from '../utils/widgets/common';

/**
 * User context value interface
 */
interface UserContextValue {
  user: PrimeUser | null;
  setUser: (user: PrimeUser | null) => void;
}

/**
 * User context provider props interface
 */
interface UserContextProviderProps {
  children: ReactNode;
  initialUser?: PrimeUser | null;
  shouldFetchUser?: boolean;
}

/**
 * Context for managing user state across the application
 */
const UserContext = createContext<UserContextValue | undefined>(undefined);

/**
 * Provider component for user context
 * 
 * @param props - Provider configuration
 * @param props.children - Child components to render
 * @param props.initialUser - Initial user data (for NL experience)
 * @param props.shouldFetchUser - Whether to fetch user data on mount
 */
const Provider = ({
  children,
  initialUser = null,
  shouldFetchUser = true,
}: UserContextProviderProps) => {
  const [user, setUser] = useState<PrimeUser | null>(initialUser);

  /**
   * Updates user profile when ALM_USER_PROFILE_UPDATED event is triggered
   */
  const updateUser = useCallback(async () => {
    const response = await updateALMUser();
    const updatedUser = response?.user;
    if (updatedUser) {
      setUser(updatedUser);
    }
  }, []);

  // Fetch user data on mount if needed
  useEffect(() => {
    if (initialUser === null && shouldFetchUser) {
      (async () => {
        const response = await getALMUser();
        const fetchedUser = response?.user;
        setUser(fetchedUser || null);
      })();
    }
  }, [initialUser, shouldFetchUser]);

  // Listen for user profile update events
  useEffect(() => {
    document.addEventListener(PrimeEvent.ALM_USER_PROFILE_UPDATED, updateUser);
    return () => {
      document.removeEventListener(PrimeEvent.ALM_USER_PROFILE_UPDATED, updateUser);
    };
  }, [updateUser]);

  // Check if user account details are available for NL experience, or wait for user in logged-in apps
  const nlAccountLoaded = initialUser?.account?.id;
  const shouldRenderChildren = nlAccountLoaded || user?.id;

  // Memoize context value to prevent unnecessary re-renders of consumers
  const contextValue = useMemo(() => ({ user, setUser }), [user, setUser]);

  return (
    <UserContext.Provider value={contextValue}>
      {shouldRenderChildren ? children : null}
    </UserContext.Provider>
  );
};

/**
 * Hook to access user context
 * 
 * @throws Error if used outside of UserContextProvider
 * @returns User context value containing user state and setter
 */
const useUserContext = (): UserContextValue => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUserContext must be used within a UserContextProvider');
  }
  return context;
};

export { Provider as UserContextProvider, useUserContext };
