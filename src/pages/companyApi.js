import { tenantApi } from "../api/tenantApi";

const URL = "/api/v1/tenant/companies";
const one = (r) => r?.data ?? r;

export const listCompanies = async () => {
  const r = await tenantApi(URL);
  const d = r?.data ?? r;
  return Array.isArray(d) ? d : d?.content ?? [];
};
export const getCompany = async (id) => one(await tenantApi(`${URL}/${id}`));
export const createCompany = async (body) => {
  const clean = Object.fromEntries(Object.entries(body).filter(([, v]) => v !== "" && v !== null));
  return one(await tenantApi(URL, { method: "POST", body: clean }));
};
export const updateCompany = async (id, body) => one(await tenantApi(`${URL}/${id}`, { method: "PUT", body }));
