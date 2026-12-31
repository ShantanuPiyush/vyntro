import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createUser, getUser, listUsers, updateUser } from "./userApi.js";
import { listCompanies } from "./companyApi.js";
import { Head, Card } from "./ui.jsx";
import "./company.css";
import "./users.css";

export const nameOf = (u) => [u?.firstName, u?.lastName].filter(Boolean).join(" ");
export const initials = (n) => String(n || "?").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
const EMPTY = { fullName: "", email: "", username: "", password: "", confirmPassword: "", mobile: "", designationId: "", departmentId: "", reportingToId: "", profilePhoto: "", remarks: "", companyIds: [] };

export default function UserForm() {
  const { id } = useParams();
  const edit = Boolean(id);
  const nav = useNavigate();
  const [data, setData] = useState(EMPTY);
  const [companies, setCompanies] = useState([]);
  const [users, setUsers] = useState([]);
  const [changePw, setChangePw] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(!edit);

  useEffect(() => {
    let live = true;
    setData(EMPTY); setReady(!id); setError(""); setChangePw(false);
    listCompanies().then((d) => live && setCompanies(d)).catch(() => live && setError("Company list load nahi hui."));
    listUsers().then((d) => live && setUsers(d)).catch(() => {});
    if (id) getUser(id).then((u) => {
      if (!live) return;
      const next = { ...EMPTY };
      ["email", "username", "mobile", "profilePhoto", "remarks"].forEach((k) => (next[k] = u[k] ?? ""));
      ["designation", "department", "reportingTo"].forEach((k) => (next[`${k}Id`] = u[`${k}Id`] ?? u[k]?.id ?? ""));
      next.fullName = nameOf(u);
      next.companyIds = u.companyIds ?? u.companies?.map((c) => c.id) ?? [];
      setData(next); setReady(true);
    }).catch((e) => live && setError(e.message || "User load nahi hua."));
    return () => { live = false; };
  }, [id]);

  const set = (k, v) => setData((d) => ({ ...d, [k]: v }));
  const needPw = !edit || changePw;

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!data.companyIds.length) return setError("Please select company.");
    if (needPw && data.password !== data.confirmPassword) return setError("Password didn't match.");
    setError(""); setBusy(true);
    const { fullName, password, confirmPassword, ...rest } = data;
    const [firstName, ...last] = fullName.trim().split(/\s+/);
    const num = (v) => (v === "" ? "" : Number(v));
    const body = {
      ...rest, firstName, lastName: last.join(" "),
      designationId: num(data.designationId), departmentId: num(data.departmentId), reportingToId: num(data.reportingToId),
      ...(needPw && { password, confirmPassword }),
    };
    try {
      const saved = edit ? await updateUser(id, body) : await createUser(body);
      const newId = id || saved?.id;
      nav(newId ? `/users/${newId}` : "/users");
    } catch (err) {
      setError(err.message || "Save nahi hua."); setBusy(false);
    }
  };

  const field = (k, label, required, props = {}) => (
    <label className="co-field">
      <span>{label}{required && <i> *</i>}</span>
      <input value={data[k]} required={required} onChange={(e) => set(k, e.target.value)} {...props} />
    </label>
  );
  const pw = { type: show ? "text" : "password", minLength: 8, autoComplete: "new-password" };

  return (
    <div className="co">
      <Head section="User Management" to="/users" crumbs={["Users", edit ? "Edit User" : "Create User"]} title={edit ? "Edit User" : "Create User"}
        sub={edit ? "Update the user information, access, role(s) and account details." : "Add a new user, assign company access and set their account details."}>
        <button type="button" className="co-btn" onClick={() => nav("/users")}>← Back to Users</button>
      </Head>
      {error && <p className="co-error" role="alert">{error}</p>}
      {!ready ? !error && <p>Loading…</p> : (
        <form onSubmit={submit}>
          <div className="co-user">
            <div className="co-stack">
              <Card icon="user" title="Basic Information">
                <div className="us-2">
                  {field("fullName", "Full Name", true)}{field("email", "Email Address", true, { type: "email" })}
                  {field("mobile", "Mobile Number", true, { type: "tel" })}{field("designationId", "Designation ID", false, { type: "number", min: 1 })}
                </div>
              </Card>
              <Card icon="lock" title="Login Details">
                {edit && <label className="co-row"><input type="checkbox" className="us-check" checked={changePw} onChange={(e) => setChangePw(e.target.checked)} />Change Password (Optional)</label>}
                <div className="us-3">
                  {field("username", "Username", true, { autoComplete: "off" })}
                  {needPw && <>{field("password", edit ? "New Password" : "Password", true, pw)}{field("confirmPassword", "Confirm Password", true, pw)}</>}
                </div>
                {needPw && <button type="button" className="co-btn us-show" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"} password</button>}
              </Card>
              <Card icon="doc" title="Additional Information">
                <div className="us-3">
                  <label className="co-field"><span>Employee ID</span><input disabled placeholder="No feild in api" /></label>
                  {field("departmentId", "Department ID", false, { type: "number", min: 1 })}
                  <label className="co-field"><span>Reporting To</span>
                    <select value={data.reportingToId} onChange={(e) => set("reportingToId", e.target.value)}>
                      <option value="">Select</option>
                      {users.filter((u) => String(u.id) !== id).map((u) => <option key={u.id} value={u.id}>{nameOf(u)}</option>)}
                    </select>
                  </label>
                </div>
                <label className="co-field"><span>Remarks</span><textarea rows={3} value={data.remarks} placeholder="Enter remarks (optional)" onChange={(e) => set("remarks", e.target.value)} /></label>
              </Card>
            </div>
            <div className="co-stack">
              <Card icon="user" title="Profile Photo">
                <div className="co-row"><span className="us-av big">{initials(data.fullName)}</span>
                  <div><button type="button" className="co-btn" disabled>⭱ Upload Photo</button><p><small>Desable until upload api</small></p></div>
                </div>
              </Card>
              <Card icon="building" title="Company Access *">
                <p>Select company(ies) the user can access.</p>
                <div className="co-tags">
                  {data.companyIds.map((c) => (
                    <button type="button" key={c} onClick={() => set("companyIds", data.companyIds.filter((x) => x !== c))}>{companies.find((x) => x.id === c)?.companyName || `#${c}`} ×</button>
                  ))}
                </div>
                <select value="" aria-label="Add company" onChange={(e) => set("companyIds", [...data.companyIds, Number(e.target.value)])}>
                  <option value="">Add company…</option>
                  {companies.filter((c) => !data.companyIds.includes(c.id)).map((c) => <option key={c.id} value={c.id}>{c.companyName}</option>)}
                </select>
              </Card>
              <Card icon="shield" title="Role Assignment"><select disabled aria-label="Roles"><option>Role Api Data</option></select></Card>
              <Card icon="user" title="Account Status"><label className="co-row"><input type="checkbox" className="us-check" disabled />Status API Data</label></Card>
            </div>
          </div>
          <div className="co-actions">
            <button type="button" className="co-btn push" onClick={() => nav("/users")}>Cancel</button>
            <button className="co-btn primary" disabled={busy}>{busy ? "Saving…" : edit ? "Save Changes" : "+ Create User"}</button>
          </div>
        </form>
      )}
    </div>
  );
}
