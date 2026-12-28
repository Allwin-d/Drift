import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import api from "../api/axios";

type AuthUser = { _id: string; name: string; email: string };
type AuthContextValue = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAccessToken: (token: string | null) => void;
  clearAuth: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"));
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(token));

  const setAccessToken = useCallback((nextToken: string | null) => {
    if (nextToken) localStorage.setItem("token", nextToken);
    else localStorage.removeItem("token");
    setToken(nextToken);
  }, []);

  const clearAuth = useCallback(() => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    let active = true;
    setIsLoading(true);
    api.get("/api/users/me")
      .then((response) => { if (active) setUser(response.data.data); })
      .catch(() => { if (active) clearAuth(); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [token, clearAuth]);

  useEffect(() => {
    const onFailure = () => clearAuth();
    window.addEventListener("drift:auth-failure", onFailure);
    return () => window.removeEventListener("drift:auth-failure", onFailure);
  }, [clearAuth]);

  const value = useMemo(() => ({
    user,
    isAuthenticated: Boolean(token && user),
    isLoading,
    setAccessToken,
    clearAuth,
  }), [user, token, isLoading, setAccessToken, clearAuth]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
};
