/*
  Tenant (main app) session storage.
  Kept separate from the Super Admin session so the two never interfere.
*/
const KEY = "vyntro_tenant_auth";
// Legacy flag used by the existing logout button (DashboardLayout removes it).
// Keeping it in sync means logout keeps working without any other change.
const LEGACY_FLAG = "isLoggedIn";

function isExpired(token) {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return !!payload.exp && payload.exp * 1000 < Date.now();
  } catch {
    return false;
  }
}

export function readTenantAuth() {
  for (const store of [localStorage, sessionStorage]) {
    try {
      const v = JSON.parse(store.getItem(KEY));
      if (v?.accessToken && !isExpired(v.accessToken)) return v;
    } catch { /* ignore */ }
  }
  return null;
}

export function clearTenantAuth() {
  localStorage.removeItem(KEY);
  sessionStorage.removeItem(KEY);
  localStorage.removeItem(LEGACY_FLAG);
}

// remember = true  -> persists across browser restarts (localStorage)
// remember = false -> cleared when the tab is closed (sessionStorage)
export function saveTenantAuth(d, remember) {
  clearTenantAuth();
  const auth = {
    accessToken: d.accessToken,
    tokenType: d.tokenType || "Bearer",
    userId: d.userId,
    email: d.email,
    firstName: d.firstName,
    lastName: d.lastName,
    tenantId: d.tenantId ?? null,
    userType: d.userType,
  };
  (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(auth));
  localStorage.setItem(LEGACY_FLAG, "true");
  return auth;
}

export function isTenantLoggedIn() {
  if (!readTenantAuth()) {
    localStorage.removeItem(LEGACY_FLAG);
    return false;
  }
  if (localStorage.getItem(LEGACY_FLAG) !== "true") {
    // logged out through the legacy flag -> drop the token as well
    clearTenantAuth();
    return false;
  }
  return true;
}
