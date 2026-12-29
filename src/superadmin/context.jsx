import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { clearAuth, readAuth, saveAuth } from "./storage.js";

/* ---- base path (the URL prefix this module is mounted on) ---- */
const BaseCtx = createContext("/super-admin");
export const BaseProvider = BaseCtx.Provider;
export const useBase = () => useContext(BaseCtx);

/* ---- auth ---- */
const AuthCtx = createContext(null);

export function SAAuthProvider({ children }) {
  const [auth, setAuth] = useState(readAuth);

  const login = useCallback((d, remember) => {
    const a = {
      accessToken: d.accessToken,
      tokenType: d.tokenType || "Bearer",
      userId: d.userId,
      email: d.email,
      firstName: d.firstName,
      lastName: d.lastName,
      tenantId: d.tenantId ?? null,
      userType: d.userType,
    };
    saveAuth(a, remember);
    setAuth(a);
    return a;
  }, []);

  const logout = useCallback(() => {
    clearAuth();
    setAuth(null);
  }, []);

  // api.js dispatches this event on a 401 (expired or invalid token)
  useEffect(() => {
    window.addEventListener("vyntro:sa-unauthorized", logout);
    return () => window.removeEventListener("vyntro:sa-unauthorized", logout);
  }, [logout]);

  const value = useMemo(() => ({ auth, login, logout }), [auth, login, logout]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export const useSA = () => useContext(AuthCtx);
