import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getUser, listUsers } from "./userApi.js";
import { Head, Card, Icon, Badge } from "./ui.jsx";
import { nameOf, initials } from "./UserForm.jsx";
import "./company.css";
import "./users.css";

function useLoad(fn, key) {
  const [state, setState] = useState({});
  useEffect(() => {
    let live = true;
    setState({});
    fn().then((data) => live && setState({ data })).catch((e) => live && setState({ error: e.message || "Data load nahi hua." }));
    return () => { live = false; };
  }, [key]);
  return state;
}
const statusOf = (u) => String(u.status ?? "").toLowerCase();
const companiesOf = (u) => u.companies?.map((c) => c.companyName) ?? u.companyNames ?? [];
const rolesOf = (u) => u.roles?.map((r) => r.name ?? r) ?? [];
const date = (v) => (v ? new Date(v).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—");
const chips = (a) => (a.length ? a.map((x) => <span className="co-badge" key={x}>{x}</span>) : "—");

export function UserList() {
  const { data, error } = useLoad(listUsers, "list");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [company, setCompany] = useState("");
  const [page, setPage] = useState(1);
  const all = data ?? [];
  const rows = all.filter((u) => `${nameOf(u)} ${u.email} ${u.mobile}`.toLowerCase().includes(q.toLowerCase()) &&
    (!status || statusOf(u) === status) && (!company || companiesOf(u).includes(company)));
  const pages = Math.max(1, Math.ceil(rows.length / 6));
  const count = (s) => all.filter((u) => statusOf(u) === s).length;
  const filter = (fn) => (e) => { fn(e.target.value); setPage(1); };

  const exportCsv = () => {
    const cell = (v) => `"${String(v ?? "").replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
    const csv = [["Name", "Email", "Mobile"], ...rows.map((u) => [nameOf(u), u.email, u.mobile])].map((r) => r.map(cell).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "users.csv";
    a.click();
  };

  return (
    <div className="co">
      <Head section="User Management" to="/users" crumbs={["Users"]} title="Users" sub="Manage all users under this tenant. Create, update, assign roles and company access.">
        <Link className="co-btn primary" to="/users/new">+ Create User</Link>
      </Head>
      <div className="co-stats">
        {[["Total Users", all.length, ""], ["Active Users", count("active"), "active"], ["Inactive Users", count("inactive"), "inactive"], ["Deleted Users", count("deleted"), "deleted"]].map(([t, n, c]) => (
          <div className="co-card" key={t}><span className={`co-badge ${c}`}><Icon n="user" /></span><div><h2>{n}</h2>{t}</div></div>
        ))}
      </div>
      <div className="co-row co-filters">
        <input placeholder="Search user (name, email, mobile)..." value={q} onChange={filter(setQ)} />
        <select value={status} onChange={filter(setStatus)} aria-label="Status"><option value="">All Status</option><option>active</option><option>inactive</option><option>deleted</option></select>
        <select value={company} onChange={filter(setCompany)} aria-label="Company"><option value="">All Companies</option>{[...new Set(all.flatMap(companiesOf))].map((c) => <option key={c}>{c}</option>)}</select>
        <button className="co-btn push" onClick={exportCsv}>⭳ Export</button>
      </div>
      {error ? <p className="co-error">{error}</p> : !data ? <p>Loading…</p> : !rows.length ? <p>Not found.</p> : (
        <div className="co-card co-scroll">
          <table>
            <thead><tr>{["#", "User Details", "Role", "Assigned Companies", "Status", "Last Login", "Actions"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {rows.slice((page - 1) * 6, page * 6).map((u, i) => (
                <tr key={u.id}>
                  <td>{(page - 1) * 6 + i + 1}</td>
                  <td><div className="co-row"><span className="us-av">{initials(nameOf(u))}</span><div><b>{nameOf(u)}</b><br /><small>{u.email}</small></div></div></td>
                  <td>{chips(rolesOf(u))}</td><td>{chips(companiesOf(u))}</td><td><Badge s={u.status} /></td><td>{date(u.lastLogin)}</td>
                  <td><details className="co-menu"><summary aria-label="Actions">•••</summary><div><Link to={`/users/${u.id}`}>View User</Link><Link to={`/users/${u.id}/edit`}>Edit User</Link></div></details></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="co-row co-pager">
        <span>Showing {rows.slice((page - 1) * 6, page * 6).length} of {rows.length} users</span>
        <button className="co-btn push" disabled={page === 1} onClick={() => setPage(page - 1)}>‹</button>
        <b>{page} / {pages}</b>
        <button className="co-btn" disabled={page >= pages} onClick={() => setPage(page + 1)}>›</button>
      </div>
    </div>
  );
}

export function UserDetails() {
  const { id } = useParams();
  const { data: u, error } = useLoad(() => getUser(id), id);
  const block = (icon, title, list) => (
    <Card icon={icon} title={title}><dl>{list.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || "—"}</dd></div>)}</dl></Card>
  );
  return (
    <div className="co">
      <Head section="User Management" to="/users" crumbs={["Users", "User Details"]} title="User Details" sub="View complete information of the user, including profile, access, roles and account status.">
        <Link className="co-btn" to="/users">← Back to Users</Link>
        <Link className="co-btn primary" to={`/users/${id}/edit`}>✎ Edit User</Link>
      </Head>
      {error ? <p className="co-error">{error}</p> : !u ? <p>Loading…</p> : (
        <div className="us-detail">
          <section className="co-card us-profile">
            <span className="us-av big">{initials(nameOf(u))}</span><h2>{nameOf(u)}</h2>{chips(rolesOf(u))}<Badge s={u.status} />
            {[["mail", u.email], ["phone", u.mobile], ["case", u.designationName ?? u.designation?.name], ["building", u.departmentName ?? u.department?.name]].map(([i, v]) => v && <p key={i}><Icon n={i} /> {v}</p>)}
          </section>
          <div className="co-stack">
            <div className="co-two">
              {block("user", "Basic Information", [["Full Name", nameOf(u)], ["Email Address", u.email], ["Mobile Number", u.mobile], ["Designation", u.designationName ?? u.designation?.name]])}
              {block("lock", "Login Information", [["Username", u.username], ["Password", "********"], ["Last Login", date(u.lastLogin)], ["Account Status", u.status]])}
              <Card icon="building" title="Company Access"><div className="co-row">{chips(companiesOf(u))}</div></Card>
              <Card icon="shield" title="Role Assignment"><div className="co-row">{chips(rolesOf(u))}</div></Card>
            </div>
            {block("doc", "Additional Information", [["Department", u.departmentName ?? u.department?.name], ["Reporting To", u.reportingToName ?? nameOf(u.reportingTo)], ["Remarks", u.remarks]])}
          </div>
        </div>
      )}
    </div>
  );
}
