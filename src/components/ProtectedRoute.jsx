import { useEffect, useReducer } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { clearTenantAuth, isTenantLoggedIn } from "../auth/tenantAuth.js";

export default function ProtectedRoute() {
  const location = useLocation();
  const [, forceUpdate] = useReducer((n) => n + 1, 0);

  // An API call returned 401 (expired or invalid token) -> sign the user out
  useEffect(() => {
    const onUnauthorized = () => {
      clearTenantAuth();
      forceUpdate();
    };
    window.addEventListener("vyntro:tenant-unauthorized", onUnauthorized);
    return () => window.removeEventListener("vyntro:tenant-unauthorized", onUnauthorized);
  }, []);

  if (!isTenantLoggedIn()) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Outlet />;
}
