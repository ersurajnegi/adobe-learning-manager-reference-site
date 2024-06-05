import { createContext, useContext, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { State, initAccountUser } from "../store";
import { PrimeUser } from "../models";
import { getALMUser } from "../utils/global";

const UserContext = createContext<any | undefined>(undefined);
const Provider = (props: any) => {
  const { children } = props;
  //   const user = useSelector((state: State) => state.user);
  const [user, setUser] = useState({} as PrimeUser); // [1
  useEffect(() => {
    (async () => {
      const response = await getALMUser();
      const user = response?.user;
      setUser(user || ({} as PrimeUser));
    })();
  }, []);
  //   const dispatch = useDispatch();

  //   const initAccountUserUpdater = (payload: any) => dispatch(initAccountUser(payload));

  //   const contextValue = { user};
  return <UserContext.Provider value={user}>{children}</UserContext.Provider>;
};

const useUserContext = () => useContext(UserContext);

export { Provider as UserContextProvider, useUserContext };
