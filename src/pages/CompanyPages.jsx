import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getCompany, listCompanies } from "./companyApi.js";
import { Review } from "./CompanyForm.jsx";
import { Head, Icon, Badge, Logo } from "./ui.jsx";
import "./company.css";

function useLoad(fn, key) {
  const [state, setState] = useState({});
  useEffect(() => {
    let live = true;
    setState({});
    fn().then((data) => live && setState({ data }))
      .catch((e) => live && setState({ error: e.message || "Data load nahi hua." }));
    return () => { live = false; };
  }, [key]);
  return state;
}

const SIZE = 6;
const idOf = (c) => c.id ?? c.companyId;
const statusOf = (c) => String(c.status ?? "").toLowerCase();

function exportCsv(rows) {
  const cols = ["companyName", "companyCode", "businessType", "companyCategory", "primaryContactName", "status"];
  const cell = (v) => `"${String(v ?? "").replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
  const csv = [cols, ...rows.map((r) => cols.map((c) => r[c]))].map((r) => r.map(cell).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "companies.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}

export function CompanyList() {
  const { data, error } = useLoad(listCompanies, "list");
  const [f, setF] = useState({ q: "", status: "", businessType: "", companyCategory: "" });
  const [page, setPage] = useState(1);
  const [grid, setGrid] = useState(false);
  const all = data ?? [];
  const rows = all.filter((c) =>
    `${c.companyName} ${c.companyCode} ${c.companyEmail}`.toLowerCase().includes(f.q.toLowerCase()) &&
    (!f.status || statusOf(c) === f.status) &&
    ["businessType", "companyCategory"].every((k) => !f[k] || c[k] === f[k]));
  const pages = Math.max(1, Math.ceil(rows.length / SIZE));
  const shown = rows.slice((page - 1) * SIZE, page * SIZE);
  const select = (k, label, options) => (
    <select value={f[k]} aria-label={label} onChange={(e) => { setF({ ...f, [k]: e.target.value }); setPage(1); }}>
      <option value="">{label}</option>{options.filter(Boolean).map((o) => <option key={o}>{o}</option>)}
    </select>
  );
  const unique = (k) => [...new Set(all.map((c) => c[k]))];
  const actions = (c) => (
    <details className="co-menu">
      <summary aria-label="Actions">•••</summary>
      <div><Link to={`/company/${idOf(c)}`}>View Details</Link><Link to={`/company/${idOf(c)}/edit`}>Edit Company</Link></div>
    </details>
  );
  const count = (s) => all.filter((c) => statusOf(c) === s).length;

  return (
    <div className="co">
      <Head crumbs={["Companies"]} title="Companies" sub="Manage all companies under this tenant. Create, edit, view and control company access.">
        <Link className="co-btn primary" to="/company/new">+ Create Company</Link>
      </Head>
      <div className="co-stats">
        {[["Total Companies", all.length, "building", ""], ["Active Companies", count("active"), "user", "active"], ["Inactive Company", count("inactive"), "cal", "inactive"], ["Deleted Company", count("deleted"), "doc", "deleted"]].map(([t, n, i, c]) => (
          <div className="co-card" key={t}><span className={`co-badge ${c}`}><Icon n={i} /></span><div><h2>{n}</h2>{t}</div></div>
        ))}
      </div>
      <div className="co-row co-filters">
        <input placeholder="Search company (name, code, email...)" value={f.q} onChange={(e) => { setF({ ...f, q: e.target.value }); setPage(1); }} />
        {select("status", "All Status", ["active", "inactive", "deleted"])}
        {select("businessType", "All Business Type", unique("businessType"))}
        {select("companyCategory", "All Category", unique("companyCategory"))}
        <button className="co-btn push" onClick={() => setGrid(!grid)}>{grid ? "☰ List" : "▦ Grid"}</button>
        <button className="co-btn" onClick={() => exportCsv(rows)}>⭳ Export</button>
      </div>
      {error ? <p className="co-error">{error}</p> : !data ? <p>Loading…</p> : !rows.length ? <p>Koi company nahi mili.</p> : grid ? (
        <div className="co-stats">{shown.map((c) => <div className="co-card" key={idOf(c)}><Logo src={c.companyLogo} /><div><b>{c.companyName}</b><p>{c.businessType}</p></div>{actions(c)}</div>)}</div>
      ) : (
        <div className="co-card co-scroll">
          <table>
            <thead><tr>{["#", "Company Name", "Company Code", "Business Type", "Category", "Contact Person", "Status", "Actions"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {shown.map((c, i) => (
                <tr key={idOf(c)}>
                  <td>{(page - 1) * SIZE + i + 1}</td>
                  <td><div className="co-row"><Logo src={c.companyLogo} /><b>{c.companyName}</b></div></td>
                  <td>{c.companyCode || "—"}</td><td><span className="co-badge">{c.businessType}</span></td><td>{c.companyCategory}</td>
                  <td>{c.primaryContactName}</td><td><Badge s={c.status} /></td><td>{actions(c)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="co-row co-pager">
        <span>Showing {shown.length} of {rows.length} companies</span>
        <button className="co-btn push" disabled={page === 1} onClick={() => setPage(page - 1)}>‹</button>
        <b>{page} / {pages}</b>
        <button className="co-btn" disabled={page >= pages} onClick={() => setPage(page + 1)}>›</button>
      </div>
    </div>
  );
}

export function CompanyDetails() {
  const { id } = useParams();
  const { data, error } = useLoad(() => getCompany(id), id);
  return (
    <div className="co">
      <Head crumbs={["Companies", "Company Details"]} title="Company Details" sub="View complete information about the company.">
        <Link className="co-btn" to="/company">← Back to Companies</Link>
        <Link className="co-btn primary" to={`/company/${id}/edit`}>✎ Edit Company</Link>
      </Head>
      {error ? <p className="co-error">{error}</p> : !data ? <p>Loading…</p> : (
        <>
          <div className="co-card co-hero">
            <Logo src={data.companyLogo} />
            <div><h2>{data.companyName}</h2><p>{data.companyCode}</p><p><Icon n="tag" /> {data.companyCategory}</p></div>
            <span className="push"><Badge s={data.status} /></span>
            {[["case", "Business Type", data.businessType], ["cal", "Est. Year", data.yearOfEstablishment], ["doc", "GST Number", data.gstin]].map(([i, t, v]) => (
              <div className="co-fact" key={t}><Icon n={i} /><small>{t}</small><b>{v || "—"}</b></div>
            ))}
          </div>
          <Review data={data} />
        </>
      )}
    </div>
  );
}
