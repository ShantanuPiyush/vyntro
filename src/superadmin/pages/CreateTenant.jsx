import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ApiError, INDUSTRIES, PLANS, createTenant, fieldErrorsFrom } from "../api.js";
import { useBase } from "../context.jsx";
import { I } from "../icons.jsx";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DOMAIN_RE = /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i;
const PHONE_RE = /^\+?[\d\s\-()]{7,20}$/;

const initial = {
  tenantName: "", contactEmail: "", domain: "", contactPhone: "", industry: "", plan: "",
  address: "", notes: "", status: "ACTIVE",
  adminFirstName: "", adminLastName: "", adminEmail: "", adminPassword: "",
};

const cap = (s) => s.charAt(0) + s.slice(1).toLowerCase();

function validate(f) {
  const e = {};
  if (!f.tenantName.trim()) e.tenantName = "Tenant name is required.";
  if (!f.contactEmail.trim()) e.contactEmail = "Contact email is required.";
  else if (!EMAIL_RE.test(f.contactEmail.trim())) e.contactEmail = "Enter a valid email address.";
  if (!f.domain.trim()) e.domain = "Domain is required.";
  else if (!DOMAIN_RE.test(f.domain.trim())) e.domain = "Enter a valid domain, e.g. company.com.";
  if (f.contactPhone.trim() && !PHONE_RE.test(f.contactPhone.trim())) e.contactPhone = "Enter a valid phone number.";
  if (!f.industry) e.industry = "Select an industry.";
  if (!f.plan) e.plan = "Select a plan.";
  if (!f.adminFirstName.trim()) e.adminFirstName = "First name is required.";
  if (!f.adminLastName.trim()) e.adminLastName = "Last name is required.";
  if (!f.adminEmail.trim()) e.adminEmail = "Login email is required.";
  else if (!EMAIL_RE.test(f.adminEmail.trim())) e.adminEmail = "Enter a valid email address.";
  if (!f.adminPassword) e.adminPassword = "Password is required.";
  else if (f.adminPassword.length < 8) e.adminPassword = "Password must be at least 8 characters.";
  return e;
}

/* ---------- small building blocks ---------- */
function Field({ label, required, optional, error, children, className = "" }) {
  return (
    <div className={`sa-fg ${className}`}>
      <label className="sa-flabel">
        {label}
        {required && <em>*</em>}
        {optional && <small> (Optional)</small>}
      </label>
      {children}
      {error && <span className="sa-ferr" role="alert">{error}</span>}
    </div>
  );
}

function Control({ icon, error, children, tall }) {
  return <div className={`sa-ctl ${error ? "err" : ""} ${tall ? "tall" : ""}`}>{icon && <span className="ico">{icon}</span>}{children}</div>;
}

export default function CreateTenant() {
  const base = useBase();
  const navigate = useNavigate();
  const [f, setF] = useState(initial);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => {
    const v = e.target.value;
    setF((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
  };

  useEffect(() => {
    if (formError) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [formError]);

  const submit = async (e) => {
    e.preventDefault();
    setFormError("");
    const v = validate(f);
    setErrors(v);
    if (Object.keys(v).length) {
      setFormError("Please correct the highlighted fields and try again.");
      return;
    }

    // Optional fields are omitted when empty
    const opt = (x) => (x.trim() ? x.trim() : undefined);
    const payload = {
      tenantName: f.tenantName.trim(),
      contactEmail: f.contactEmail.trim(),
      domain: f.domain.trim().toLowerCase(),
      contactPhone: opt(f.contactPhone),
      industry: f.industry,
      plan: f.plan,
      address: opt(f.address),
      notes: opt(f.notes),
      status: f.status,
      adminFirstName: f.adminFirstName.trim(),
      adminLastName: f.adminLastName.trim(),
      adminEmail: f.adminEmail.trim(),
      adminPassword: f.adminPassword,
    };

    setSaving(true);
    try {
      const created = await createTenant(payload);
      const label = created?.tenantName || payload.tenantName;
      navigate(`${base}/tenants`, { replace: true, state: { toast: `Tenant "${label}" was created successfully.` } });
    } catch (err) {
      const fe = err instanceof ApiError ? fieldErrorsFrom(err.data) : {};
      if (Object.keys(fe).length) setErrors((p) => ({ ...p, ...fe }));
      setFormError(err.message || "Unable to create the tenant. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const isActive = f.status === "ACTIVE";

  return (
    <form className="sa-page" onSubmit={submit} noValidate>
      <div className="sa-crumb">
        {I.home}{I.chevR}
        <span>Platform Management</span>{I.chevR}
        <Link className="link" to={`${base}/tenants`}>Tenants</Link>{I.chevR}
        <b>Create Tenant</b>
      </div>

      <div className="sa-head">
        <div>
          <h1>Create Tenant</h1>
          <p>Add a new tenant (factory / business group) and set up their platform access.</p>
        </div>
      </div>

      {formError && <div className="sa-alert big" role="alert">{I.warn}<span>{formError}</span></div>}

      <div className="sa-cols">
        {/* ---------- left: tenant details ---------- */}
        <section className="sa-panel">
          <header className="sa-phead">
            <span className="sa-pico">{I.buildingBig}</span>
            <div><h2>Tenant Details</h2><p>Basic information about the tenant.</p></div>
          </header>

          <div className="sa-pgrid">
            <Field label="Tenant Name" required error={errors.tenantName}>
              <Control icon={I.bank} error={errors.tenantName}>
                <input value={f.tenantName} onChange={set("tenantName")} placeholder="e.g. ABC Group" autoFocus />
              </Control>
            </Field>

            <Field label="Tenant Code">
              <Control icon={I.hash}>
                <input value="" placeholder="Generated automatically" disabled />
              </Control>
            </Field>

            <Field label="Contact Email" required error={errors.contactEmail}>
              <Control icon={I.mailBig} error={errors.contactEmail}>
                <input type="email" value={f.contactEmail} onChange={set("contactEmail")} placeholder="contact@company.com" />
              </Control>
            </Field>

            <Field label="Domain" required error={errors.domain}>
              <Control icon={I.globe} error={errors.domain}>
                <input value={f.domain} onChange={set("domain")} placeholder="company.com" />
              </Control>
            </Field>

            <Field label="Contact Phone" optional error={errors.contactPhone}>
              <Control icon={I.phone} error={errors.contactPhone}>
                <input value={f.contactPhone} onChange={set("contactPhone")} placeholder="+91 98765 43210" />
              </Control>
            </Field>

            <Field label="Industry / Business Type" required error={errors.industry}>
              <Control icon={I.briefcase} error={errors.industry}>
                <select value={f.industry} onChange={set("industry")}>
                  <option value="" disabled>Select industry</option>
                  {INDUSTRIES.map((x) => <option key={x} value={x}>{x}</option>)}
                </select>
                <span className="chev">{I.chevDown}</span>
              </Control>
            </Field>

            <Field label="Plan" required error={errors.plan}>
              <Control icon={I.stack} error={errors.plan}>
                <select value={f.plan} onChange={set("plan")}>
                  <option value="" disabled>Select plan</option>
                  {PLANS.map((x) => <option key={x} value={x}>{cap(x)}</option>)}
                </select>
                <span className="chev">{I.chevDown}</span>
              </Control>
            </Field>
          </div>

          <Field label="Address" optional error={errors.address} className="full">
            <Control icon={I.pin} tall error={errors.address}>
              <textarea rows={2} value={f.address} onChange={set("address")} placeholder="Street, city, state and postal code" />
            </Control>
          </Field>

          <Field label="Notes" optional error={errors.notes} className="full">
            <Control icon={I.doc} tall error={errors.notes}>
              <textarea rows={2} value={f.notes} onChange={set("notes")} placeholder="Internal notes about this tenant" />
            </Control>
          </Field>
        </section>

        {/* ---------- right ---------- */}
        <div className="sa-side">
          <section className="sa-panel">
            <header className="sa-phead">
              <span className="sa-pico">{I.userBig}</span>
              <div><h2>Login &amp; Access Setup</h2><p>Create the tenant's admin login credentials.</p></div>
            </header>

            <div className="sa-pgrid two">
              <Field label="Admin First Name" required error={errors.adminFirstName}>
                <Control icon={I.user} error={errors.adminFirstName}>
                  <input value={f.adminFirstName} onChange={set("adminFirstName")} placeholder="First name" autoComplete="off" />
                </Control>
              </Field>
              <Field label="Admin Last Name" required error={errors.adminLastName}>
                <Control icon={I.user} error={errors.adminLastName}>
                  <input value={f.adminLastName} onChange={set("adminLastName")} placeholder="Last name" autoComplete="off" />
                </Control>
              </Field>
            </div>

            <Field label="Login Email / Username" required error={errors.adminEmail}>
              <Control icon={I.mailBig} error={errors.adminEmail}>
                <input type="email" value={f.adminEmail} onChange={set("adminEmail")} placeholder="admin@company.com" autoComplete="off" />
              </Control>
            </Field>

            <Field label="Password" required error={errors.adminPassword}>
              <Control icon={I.lock} error={errors.adminPassword}>
                <input type={showPw ? "text" : "password"} value={f.adminPassword} onChange={set("adminPassword")}
                  placeholder="Minimum 8 characters" autoComplete="new-password" />
                <button type="button" className="eye" onClick={() => setShowPw(!showPw)} aria-label={showPw ? "Hide password" : "Show password"}>
                  {showPw ? I.eye : I.eyeOff}
                </button>
              </Control>
            </Field>
          </section>

          <section className="sa-panel">
            <header className="sa-phead">
              <span className="sa-pico">{I.userBig}</span>
              <div><h2>Tenant Status</h2><p>Active tenants can log in and set up their companies.</p></div>
            </header>
            <div className="sa-statusrow">
              <button type="button" role="switch" aria-checked={isActive}
                className={`sa-switch ${isActive ? "on" : ""}`}
                onClick={() => setF((p) => ({ ...p, status: isActive ? "INACTIVE" : "ACTIVE" }))}>
                <i />
              </button>
              <b>{isActive ? "Active" : "Inactive"}</b>
            </div>
          </section>
        </div>
      </div>

      <div className="sa-formfoot">
        <button type="button" className="sa-btn sa-btn-outline plain" onClick={() => navigate(`${base}/tenants`)} disabled={saving}>Cancel</button>
        <button type="submit" className="sa-btn sa-btn-primary" disabled={saving}>
          {saving ? "Creating..." : <>{I.plus} Create Tenant</>}
        </button>
      </div>
    </form>
  );
}
