import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import api from "../api/axios";
import { AuthContext } from "./auth";
import { resetUser, setUser } from "../features/user/userSlice";
import { resetConnections } from "../features/connections/connectionsSlice";
import { resetMessages } from "../features/messages/messagesSlice";
import { resetNotifications } from "../features/notifications/notificationsSlice";

const TOKEN_KEY = "pingup-token";

/**
 * Custom JWT authentication provider backed by /api/auth/*.
 */
export const AuthProvider = ({ children }) => {
  const dispatch = useDispatch();
  const reduxUser = useSelector((state) => state.user.value);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [isLoaded, setIsLoaded] = useState(
    () => !localStorage.getItem(TOKEN_KEY)
  );

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    dispatch(resetUser());
    dispatch(resetConnections());
    dispatch(resetMessages());
    dispatch(resetNotifications());
  }, [dispatch]);

  const getToken = useCallback(async () => {
    return localStorage.getItem(TOKEN_KEY);
  }, []);

  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_KEY);
    if (!savedToken) return;

    let active = true;
    const loadSession = async () => {
      try {
        const { data } = await api.get("/api/auth/me", {
          headers: { Authorization: `Bearer ${savedToken}` },
        });
        if (!active) return;

        if (data.success && data.user) {
          dispatch(setUser(data.user));
        } else {
          clearSession();
        }
      } catch (error) {
        if (!active) return;
        if (error.response?.status === 401 || error.response?.status === 404) {
          clearSession();
        }
      } finally {
        if (active) setIsLoaded(true);
      }
    };

    loadSession();
    return () => {
      active = false;
    };
  }, [dispatch, clearSession]);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
    };
    window.addEventListener("pingup:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("pingup:unauthorized", handleUnauthorized);
  }, [clearSession]);

  const login = async ({ identifier, password }) => {
    const { data } = await api.post("/api/auth/login", {
      identifier,
      password,
    });

    if (!data.success || !data.token) {
      throw new Error(data.message || "Sign in failed");
    }

    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    dispatch(setUser(data.user));
    setIsLoaded(true);
    return data.user;
  };

  const register = async ({
    full_name,
    username,
    email,
    password,
    confirmPassword,
  }) => {
    const { data } = await api.post("/api/auth/register", {
      full_name,
      username,
      email,
      password,
      confirmPassword,
    });

    if (!data.success || !data.token) {
      throw new Error(data.message || "Registration failed");
    }

    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    dispatch(setUser(data.user));
    setIsLoaded(true);
    return data.user;
  };

  const logout = useCallback(() => {
    api.post("/api/auth/logout").catch(() => {});
    clearSession();
  }, [clearSession]);

  return (
    <AuthContext.Provider
      value={{
        user: token ? reduxUser || { _id: "pending" } : null,
        token,
        isLoaded,
        getToken,
        login,
        register,
        logout,
        signOut: logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
