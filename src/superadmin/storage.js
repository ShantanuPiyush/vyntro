// The super admin session uses its own key so it never clashes with the tenant login.
export const AUTH_KEY = "vyntro_sa_auth";

function isExpired(token) {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return !!payload.exp && payload.exp * 1000 < Date.now();
  } catch {
    return false;
  }
}

export function readAuth() {
  for (const store of [localStorage, sessionStorage]) {
    try {
      const v = JSON.parse(store.getItem(AUTH_KEY));
      if (v?.accessToken && !isExpired(v.accessToken)) return v;
    } catch { /* ignore */ }
  }
  return null;
}

export function clearAuth() {
  localStorage.removeItem(AUTH_KEY);
  sessionStorage.removeItem(AUTH_KEY);
}

// remember = true  -> session survives a browser restart (localStorage)
// remember = false -> session ends when the tab closes (sessionStorage)
export function saveAuth(auth, remember) {
  clearAuth();
  (remember ? localStorage : sessionStorage).setItem(AUTH_KEY, JSON.stringify(auth));
}
