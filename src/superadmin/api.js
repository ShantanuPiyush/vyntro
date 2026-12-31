import { readAuth } from "./storage.js";

/*
  Backend base URL.
  - Default: http://localhost:8081
  - Override in the project's .env:  VITE_API_BASE_URL=https://your-api.com
  - To use the Vite dev proxy, set an empty value:  VITE_API_BASE_URL=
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

if (BASE.includes(".ngrok-free.dev")) {
  headers["ngrok-skip-browser-warning"] = "true";
}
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
      "Unable to reach the server. Please make sure the backend is running and that CORS or the dev proxy is configured.",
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
      `Request failed with status ${res.status}.`;
    throw new ApiError(msg, res.status, data);
  }
  return data;
}

/* Extracts the list from either a plain array or a Spring page ({ content: [...] }). */
export function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== "object") return [];
  return data.content || data.items || data.data || data.records || data.results || [];
}

/* Maps backend validation errors to { fieldName: message }. Handles the common shapes. */
export function fieldErrorsFrom(data) {
  const out = {};
  if (!data || typeof data !== "object") return out;
  const list = data.errors || data.fieldErrors || data.violations;
  if (Array.isArray(list)) {
    list.forEach((e) => {
      const f = e.field || e.property || e.name;
      const m = e.message || e.defaultMessage;
      if (f && m) out[f] = m;
    });
  } else if (list && typeof list === "object") {
    Object.entries(list).forEach(([f, m]) => { out[f] = Array.isArray(m) ? m.join(", ") : String(m); });
  }
  return out;
}

/* ---------------- Auth ---------------- */
export const loginSuperAdmin = (email, password) =>
  api("/api/v1/platform/auth/super-admin/login", { method: "POST", auth: false, body: { email, password } });

/* ---------------- Tenants ---------------- */
export const PLANS = ["STARTER", "BUSINESS", "ENTERPRISE"];
export const INDUSTRIES = [
  "Furniture Manufacturing", "Handicrafts", "Home Decor", "Textiles", "Export House", "Other",
];

/*
  GET /api/v1/platform/tenants returns a Spring page:
  { content, totalPages, totalElements, number, size, ... }
  All pages are fetched here so the filters and KPIs always reflect the full data set.
*/
export async function listTenants() {
  const size = 100;
  const MAX_PAGES = 50;
  let page = 0;
  let totalPages = 1;
  let all = [];
  do {
    const data = await api("/api/v1/platform/tenants", { params: { page, size } });
    all = all.concat(normalizeList(data));
    totalPages = Array.isArray(data) ? 1 : data?.totalPages ?? 1;
    page += 1;
  } while (page < totalPages && page < MAX_PAGES);

  // newest first
  return all.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0) || (b.id || 0) - (a.id || 0));
}

/* POST /api/v1/platform/tenants -> returns the created tenant */
export const createTenant = (payload) => api("/api/v1/platform/tenants", { method: "POST", body: payload });

/*
  PATCH /api/v1/platform/tenants/{id}/status
  The request body is assumed to be { status: "ACTIVE" | "INACTIVE" }. Adjust here if the API differs.
*/
export const setTenantStatus = (id, status) =>
  api(`/api/v1/platform/tenants/${id}/status`, { method: "PATCH", body: { status } });
