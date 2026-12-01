import { createContext, useContext } from "react";

export const AuthContext = createContext({
  user: null,
  token: null,
  isLoaded: false,
  getToken: async () => null,
  login: async () => {},
  register: async () => {},
  logout: () => {},
  signOut: () => {},
});

export const useAuth = () => useContext(AuthContext);
