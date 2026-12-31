import { tenantApi } from "../api/tenantApi";

const URL = "/api/v1/tenant/users";
const one = (r) => r?.data ?? r;
const clean = (b) => Object.fromEntries(Object.entries(b).filter(([, v]) => v !== "" && v !== null && v !== undefined));

export const listUsers = async () => {
  const d = one(await tenantApi(URL));
  return Array.isArray(d) ? d : d?.content ?? [];
};
export const getUser = async (id) => one(await tenantApi(`${URL}/${id}`));
export const createUser = async (b) => one(await tenantApi(URL, { method: "POST", body: clean(b) }));
export const updateUser = async (id, b) => one(await tenantApi(`${URL}/${id}`, { method: "PUT", body: clean(b) }));
