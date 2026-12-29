import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { listTenants, setTenantStatus } from "../api.js";
import { useBase } from "../context.jsx";
import { I } from "../icons.jsx";

/* Maps an API tenant to the shape used by this screen. */
const norm = (t) => ({
  raw: t,
  id: t.id,
  name: t.tenantName ?? t.name ?? "—",
  code: t.tenantCode ?? t.code ?? "—",
  email: t.contactEmail ?? t.email ?? "—",
  plan: t.plan ?? "",
  status: (t.status ?? "").toString().toUpperCase(),
  createdAt: t.createdAt,
  companies: t.companyCount ?? t.companiesCount ?? t.totalCompanies ?? (Array.isArray(t.companies) ? t.companies.length : null),
});

const cap = (s) => (s ? s.charAt(0) + s.slice(1).toLowerCase() : "—");
const fmtDate = (d) => {
  if (!d) return "—";
  const x = new Date(d);
  return isNaN(x) ? "—" : x.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const TILES = [
  { bg: "#f1e9ff", fg: "#7c3aed" }, { bg: "#e0efff", fg: "#2563eb" }, { bg: "#ffeedd", fg: "#f97316" },
  { bg: "#ffe3ef", fg: "#ec4899" }, { bg: "#e5e9ff", fg: "#4f46e5" },
];

const PlanPill = ({ plan }) => {
  const p = (plan || "").toUpperCase();
  const icon = p === "ENTERPRISE" ? I.crown : p === "STARTER" ? I.rocket : I.layers;
  return <span className={`sa-plan ${p.toLowerCase()}`}>{plan ? icon : null}{cap(plan)}</span>;
};

const StatusPill = ({ status }) => {
  const cls = status === "ACTIVE" ? "active" : status === "INACTIVE" ? "inactive" : "other";
  return <span className={`sa-status ${cls}`}><i />{cap(status)}</span>;
};

export default function Tenants() {
  const base = useBase();
  const navigate = useNavigate();
  const location = useLocation();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("ALL");
  const [plan, setPlan] = useState("ALL");
  const [view, setView] = useState("list");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(5);
  const [menuId, setMenuId] = useState(null);
  const [busy, setBusy] = useState(null);
  const [toast, setToast] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setItems((await listTenants()).map(norm));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  // Success message passed from the Create Tenant screen
  useEffect(() => {
    if (location.state?.toast) {
      setToast(location.state.toast);
      navigate(location.pathname, { replace: true, state: null });
      const id = setTimeout(() => setToast(""), 3500);
      return () => clearTimeout(id);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setPage(1); }, [q, status, plan, size]);

  const showToast = (m) => { setToast(m); setTimeout(() => setToast(""), 2600); };

  const planOptions = useMemo(() => [...new Set(items.map((t) => t.plan).filter(Boolean))], [items]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items.filter((t) => {
      if (status !== "ALL" && t.status !== status) return false;
      if (plan !== "ALL" && t.plan !== plan) return false;
      if (s && !`${t.name} ${t.code} ${t.email}`.toLowerCase().includes(s)) return false;
      return true;
    });
  }, [items, q, status, plan]);

  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / size));
  const cur = Math.min(page, pages);
  const start = (cur - 1) * size;
  const rows = filtered.slice(start, start + size);

  const active = items.filter((t) => t.status === "ACTIVE").length;
  const inactive = items.filter((t) => t.status === "INACTIVE").length;
  const hasCompanies = items.some((t) => t.companies !== null);
  const companiesTotal = hasCompanies ? items.reduce((n, t) => n + (t.companies || 0), 0) : "—";

  const toggleStatus = async (t) => {
    const next = t.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    setBusy(t.id);
    setMenuId(null);
    try {
      const res = await setTenantStatus(t.id, next);
      const updated = res && typeof res === "object" && res.id ? norm(res) : { ...t, status: next };
      setItems((prev) => prev.map((x) => (x.id === t.id ? { ...x, ...updated } : x)));
      showToast(`${t.name} has been ${next === "ACTIVE" ? "activated" : "deactivated"}.`);
    } catch (e) {
      showToast(e.message);
    } finally {
      setBusy(null);
    }
  };

  const pageNums = (() => {
    const n = [];
    const from = Math.max(1, Math.min(cur - 1, pages - 2));
    for (let i = from; i <= Math.min(pages, from + 2); i++) n.push(i);
    return n;
  })();

  const Actions = ({ t }) => (
    <div className="sa-acts">
      <button className="sa-pencil" aria-label="Edit tenant" onClick={() => navigate(`${base}/tenants/${t.id}/edit`)}>{I.pencil}</button>
      <div className="sa-more-wrap">
        <button className="sa-more" aria-label="More actions" onClick={() => setMenuId(menuId === t.id ? null : t.id)}>{I.dots}</button>
        {menuId === t.id && (
          <>
            <div className="sa-menu-backdrop" onClick={() => setMenuId(null)} />
            <div className="sa-dropdown sa-rowmenu">
              <button onClick={() => navigate(`${base}/tenants/${t.id}/edit`)}>{I.pencil} Edit Tenant</button>
              <button onClick={() => toggleStatus(t)}>
                {t.status === "ACTIVE" ? I.pause : I.check} {t.status === "ACTIVE" ? "Deactivate" : "Activate"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className="sa-page">
      <div className="sa-crumb">
        {I.home}{I.chevR}<span className="link">Platform Management</span>{I.chevR}<b>Tenants</b>
      </div>

      <div className="sa-head">
        <div>
          <h1>Tenant Management</h1>
          <p>Create and manage tenants (factories / business groups) on the VYNTRO platform.</p>
        </div>
        <Link className="sa-btn sa-btn-primary" to={`${base}/tenants/new`}>{I.plus} Create Tenant</Link>
      </div>

      {/* KPIs */}
      <div className="sa-kpis">
        <div className="sa-kpi purple"><span className="ico">{I.building}</span><div><small>Total Tenants</small><strong>{items.length}</strong></div></div>
        <div className="sa-kpi green"><span className="ico">{I.check}</span><div><small>Active Tenants</small><strong>{active}</strong></div></div>
        <div className="sa-kpi orange"><span className="ico">{I.pause}</span><div><small>Inactive Tenants</small><strong>{inactive}</strong></div></div>
        <div className="sa-kpi blue"><span className="ico">{I.users}</span><div><small>Total Companies</small><strong>{companiesTotal}</strong></div></div>
      </div>

      {/* toolbar */}
      <div className="sa-toolbar">
        <label className="sa-tsearch">
          {I.search}
          <input placeholder="Search by tenant name, code or email..." value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <label className="sa-select">
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="ALL">Status: All</option>
            <option value="ACTIVE">Status: Active</option>
            <option value="INACTIVE">Status: Inactive</option>
          </select>{I.chevDown}
        </label>
        <label className="sa-select">
          <select value={plan} onChange={(e) => setPlan(e.target.value)}>
            <option value="ALL">Plan: All</option>
            {planOptions.map((p) => <option key={p} value={p}>Plan: {cap(p)}</option>)}
          </select>{I.chevDown}
        </label>
        <div className="sa-toggle">
          <button className={view === "list" ? "on" : ""} onClick={() => setView("list")} aria-label="List view">{I.list}</button>
          <button className={view === "grid" ? "on" : ""} onClick={() => setView("grid")} aria-label="Grid view">{I.grid}</button>
        </div>
      </div>

      {error && (
        <div className="sa-alert big" role="alert">
          {I.warn}<span>{error}</span>
          <button className="sa-btn sa-btn-outline" onClick={load}>{I.refresh} Retry</button>
        </div>
      )}

      {loading && <div className="sa-card sa-state">Loading tenants...</div>}

      {!loading && !error && total === 0 && (
        <div className="sa-card sa-state">
          {items.length ? (
            <p>No tenants match your search or filters.</p>
          ) : (
            <>
              <h3>No tenants yet</h3>
              <p>Create your first tenant to get started.</p>
              <Link className="sa-btn sa-btn-primary" to={`${base}/tenants/new`}>{I.plus} Create Tenant</Link>
            </>
          )}
        </div>
      )}

      {/* list */}
      {!loading && !error && total > 0 && view === "list" && (
        <div className="sa-card sa-table-wrap">
          <table className="sa-table">
            <thead>
              <tr><th>#</th><th>Tenant Name</th><th>Tenant Code</th><th>Contact Email</th><th>Companies</th><th>Plan</th><th>Status</th><th>Created On</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {rows.map((t, i) => {
                const tile = TILES[(start + i) % TILES.length];
                return (
                  <tr key={t.id ?? i} className={busy === t.id ? "busy" : ""}>
                    <td>{start + i + 1}</td>
                    <td><div className="sa-tname"><span style={{ background: tile.bg, color: tile.fg }}>{I.building}</span><b>{t.name}</b></div></td>
                    <td><span className="sa-code">{t.code}</span></td>
                    <td><span className="sa-mail">{I.mail}{t.email}</span></td>
                    <td>{t.companies ?? "—"}</td>
                    <td><PlanPill plan={t.plan} /></td>
                    <td><StatusPill status={t.status} /></td>
                    <td><span className="sa-mail">{I.calendar}{fmtDate(t.createdAt)}</span></td>
                    <td><Actions t={t} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* grid */}
      {!loading && !error && total > 0 && view === "grid" && (
        <div className="sa-grid">
          {rows.map((t, i) => {
            const tile = TILES[(start + i) % TILES.length];
            return (
              <div className="sa-gcard" key={t.id ?? i}>
                <div className="sa-gtop">
                  <span className="sa-gico" style={{ background: tile.bg, color: tile.fg }}>{I.building}</span>
                  <Actions t={t} />
                </div>
                <h3>{t.name}</h3>
                <span className="sa-code">{t.code}</span>
                <div className="sa-mail">{I.mail}{t.email}</div>
                <div className="sa-gfoot"><PlanPill plan={t.plan} /><StatusPill status={t.status} /></div>
                <small>Created {fmtDate(t.createdAt)}</small>
              </div>
            );
          })}
        </div>
      )}

      {!loading && !error && total > 0 && (
        <div className="sa-foot">
          <span>Showing {start + 1} – {Math.min(start + size, total)} of {total} tenants</span>
          <div className="sa-pager">
            <button disabled={cur === 1} onClick={() => setPage(cur - 1)} aria-label="Previous page">{I.chevL}</button>
            {pageNums.map((n) => (
              <button key={n} className={n === cur ? "on" : ""} onClick={() => setPage(n)}>{n}</button>
            ))}
            <button disabled={cur === pages} onClick={() => setPage(cur + 1)} aria-label="Next page">{I.chevR}</button>
            <label className="sa-select sm">
              <select value={size} onChange={(e) => setSize(Number(e.target.value))}>
                {[5, 10, 20, 50].map((n) => <option key={n} value={n}>{n} / page</option>)}
              </select>{I.chevDown}
            </label>
          </div>
        </div>
      )}

      {toast && <div className="sa-toast">{toast}</div>}
    </div>
  );
}
