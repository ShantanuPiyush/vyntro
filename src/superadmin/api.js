import { readAuth } from "./storage.js";

/*
  Backend ka address.
  - Default: http://localhost:8081
  - Badalna ho to project ki .env me:  VITE_API_BASE_URL=https://your-api.com
  - Vite proxy use karna ho to:        VITE_API_BASE_URL=      (khali)
*/
const BASE = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8081").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export async function api(path, { method = "GET", body, params, auth = true } = {}) {
  const url = new URL(BASE + path, window.location.origin);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
    });
  }

  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const a = readAuth();
    if (a?.accessToken) headers.Authorization = `${a.tokenType || "Bearer"} ${a.accessToken}`;
  }

  let res;
  try {
    res = await fetch(url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError(
      "Server se connect nahi ho paya. Backend (localhost:8081) chal raha hai? Agar chal raha hai to CORS allow karna padega ya Vite proxy lagana padega.",
      0,
      null
    );
  }

  let data = null;
  if (res.status !== 204) {
    const text = await res.text();
    if (text) {
      try { data = JSON.parse(text); } catch { data = text; }
    }
  }

  if (!res.ok) {
    if (res.status === 401 && auth) window.dispatchEvent(new Event("vyntro:sa-unauthorized"));
    const msg =
      (data && typeof data === "object" && (data.message || data.error || data.detail)) ||
      (typeof data === "string" && data) ||
      `Request fail ho gayi (${res.status})`;
    throw new ApiError(msg, res.status, data);
  }
  return data;
}

// List kabhi array aati hai, kabhi {content:[...]} (Spring page). Dono chalega.
export function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== "object") return [];
  return data.content || data.items || data.data || data.records || data.tenants || data.results || [];
}

/* ---------------- endpoints ---------------- */
export const loginSuperAdmin = (email, password) =>
  api("/api/v1/platform/auth/super-admin/login", { method: "POST", auth: false, body: { email, password } });

export const listTenants = async () =>
  normalizeList(await api("/api/v1/platform/tenants", { params: { page: 0, size: 500 } }));

/*
  Status badalne ki API ka request body abhi confirm nahi hai.
  Abhi  { status: "ACTIVE" | "INACTIVE" }  bhej rahe hain. Galat ho to yahin sahi kar dena.
*/
export const setTenantStatus = (id, status) =>
  api(`/api/v1/platform/tenants/${id}/status`, { method: "PATCH", body: { status } });
