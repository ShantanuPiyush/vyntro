import { readTenantAuth } from "../auth/tenantAuth.js";

/*
  Backend base URL (same variable as the Super Admin module).
  - Default: http://localhost:8081
  - Vite dev proxy: set  VITE_API_BASE_URL=  (empty) in .env
*/
const BASE = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8081").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export async function tenantApi(path, { method = "GET", body, params, auth = true } = {}) {
  const url = new URL(BASE + path, window.location.origin);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
    });
  }

  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const a = readTenantAuth();
    if (a?.accessToken) headers.Authorization = `${a.tokenType || "Bearer"} ${a.accessToken}`;
  }

  let res;
  try {
    res = await fetch(url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError(
      "Unable to reach the server. Please check your connection and try again.",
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
    if (res.status === 401 && auth) window.dispatchEvent(new Event("vyntro:tenant-unauthorized"));
    const msg =
      (data && typeof data === "object" && (data.message || data.error || data.detail)) ||
      (typeof data === "string" && data) ||
      "";
    throw new ApiError(msg, res.status, data);
  }
  return data;
}

/*
  POST /api/v1/platform/auth/tenant/login
  Body: { email, password } - the tenant admin credentials created from the Super Admin portal.
*/
export const loginTenant = (identifier, password) =>
  tenantApi("/api/v1/platform/auth/tenant/login", {
    method: "POST",
    auth: false,
    body: { email: identifier, password },
  });
