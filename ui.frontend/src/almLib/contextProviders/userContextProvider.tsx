import { createContext, useContext, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { State, initAccountUser } from '../store';
import { PrimeUser } from '../models';
import { getALMUser, updateALMUser } from '../utils/global';
import { PrimeEvent } from '../utils/widgets/common';

const UserContext = createContext<{
  user: PrimeUser | null;
  setUser: (user: PrimeUser | null) => void;
} | undefined>(undefined);

const Provider = (props: any) => {
  const { children, initialUser = null, shouldFetchUser = true } = props;
  const [user, setUser] = useState<PrimeUser | null>(initialUser);
  
  // Only fetch user if not explicitly provided and shouldFetchUser is true
  useEffect(() => {
    if (initialUser === null && shouldFetchUser) {
      (async () => {
        const response = await getALMUser();
        const user = response?.user;
        setUser(user || null);
      })();
    }
  }, [initialUser, shouldFetchUser]);
  
  useEffect(() => {
    document.addEventListener(PrimeEvent.ALM_USER_PROFILE_UPDATED, updateUser);
    return () => {
      document.removeEventListener(PrimeEvent.ALM_USER_PROFILE_UPDATED, updateUser);
    };
  }, []);

  const updateUser = async () => {
    const response = await updateALMUser();
    const user = response?.user;
    user && setUser(user);
  };

  // Check if user account details are available for NL experience, or wait for user in logged-in apps
  const nlAccountLoaded = initialUser?.account?.id;
  const shouldRenderChildren = nlAccountLoaded || user?.id;
  
  return (
    <UserContext.Provider value={{ user, setUser }}>
      {shouldRenderChildren ? children : null}
    </UserContext.Provider>
  );
};

// const useUserContext = () => useContext(UserContext);
const useUserContext = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUserContext must be used within a UserContextProvider');
  }
  return context;
};

export { Provider as UserContextProvider, useUserContext };
