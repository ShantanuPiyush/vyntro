import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createCompany, getCompany, updateCompany } from "./companyApi.js";
import { SECTIONS, EMPTY } from "./fields.js";
import { Head, Card, Icon, Badge, Logo } from "./ui.jsx";
import "./company.css";

const ICONS = { companyName: "building", industry: "case", companyWebsite: "globe", companyEmail: "mail", companyPhone: "phone", companyAddress: "pin", businessType: "case", companyCategory: "tag", yearOfEstablishment: "cal", primaryContactName: "user", designation: "case", contactEmail: "mail", contactPhone: "phone", alternatePhone: "phone", contactCountry: "globe", contactState: "pin", contactCity: "building" };
const META = [
  ["building", "Company Details", "Provide basic information about your company.", "Why Add Your Company?", ["Manage your company profile", "Get personalized experience", "Access advanced features"]],
  ["case", "Business Details", "Tell us more about your business.", "Why Add Business Details?", ["Help buyers find your company", "Get better business insights", "Unlock advanced features"]],
  ["phone", "Contact Information", "Provide contact details for your company.", "Contact Information Tips", ["Use official company contact details", "Provide a valid email address", "Add alternate phone for better communication"]],
  ["doc", "Review Your Details", "Please review all information carefully before creating the company.", "Ready to Create Company!", ["Once submitted, the company will be created."]],
];
const STEPS = [...SECTIONS.map((s) => s.title), "Review & Submit"];

export default function CompanyForm() {
  const { id } = useParams();
  const edit = Boolean(id);
  const nav = useNavigate();
  const [data, setData] = useState(EMPTY);
  const [step, setStep] = useState(0);
  const [tag, setTag] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setStep(0); setError(""); setReady(false); setData(EMPTY);
    if (!id) return setReady(true);
    let live = true;
    getCompany(id)
      .then((c) => {
        if (!live) return;
        const next = {};
        Object.keys(EMPTY).forEach((k) => (next[k] = c?.[k] ?? EMPTY[k]));
        setData(next); setReady(true);
      })
      .catch((e) => live && setError(e.message || "Company load nahi hui."));
    return () => { live = false; };
  }, [id]);

  const set = (k, v) => setData((d) => ({ ...d, [k]: v }));

  const addTag = () => {
    const t = tag.trim();
    if (t && !data.keyProductsServices.includes(t)) set("keyProductsServices", [...data.keyProductsServices, t]);
    setTag("");
  };

  const pickLogo = (file) => {
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type) || file.size > 2 * 1024 * 1024)
      return setError("Logo JPG ya PNG ho, max 2MB.");
    setError("");
    const r = new FileReader();
    r.onload = () => set("companyLogo", r.result);
    r.readAsDataURL(file);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    const needsTags = edit ? false : step === 1;
    if (needsTags && !data.keyProductsServices.length) return setError("Please add atleast on product/service.");
    if (!edit && step < 3) return setStep(step + 1);
    setBusy(true);
    try {
      const body = { ...data, yearOfEstablishment: data.yearOfEstablishment ? Number(data.yearOfEstablishment) : null };
      const saved = edit ? await updateCompany(id, body) : await createCompany(body);
      const newId = id || saved?.id || saved?.companyId;
      nav(newId ? `/company/${newId}` : "/company");
    } catch (err) {
      setError(err.message || "Something Went Wrong, Please try again.");
      setBusy(false);
    }
  };

  const input = ([key, label, type = "text", required, options]) => {
    const props = { value: data[key], required, onChange: (e) => set(key, e.target.value) };
    let control;
    if (type === "select") {
      const list = data[key] && !options.includes(data[key]) ? [data[key], ...options] : options;
      control = <select {...props}><option value="">Select</option>{list.map((o) => <option key={o}>{o}</option>)}</select>;
    } else if (type === "textarea") control = <textarea {...props} rows={3} maxLength={500} />;
    else if (type === "tags")
      return (
        <div className="co-field wide" key={key}>
          <span>{label}{required && <i> *</i>}</span>
          <div className="co-tags">
            {data[key].map((t) => (
              <button type="button" key={t} onClick={() => set(key, data[key].filter((x) => x !== t))}>{t} ×</button>
            ))}
            <input value={tag} placeholder="Type karke Enter" aria-label={label}
              onChange={(e) => setTag(e.target.value)} onBlur={addTag}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())} />
          </div>
        </div>
      );
    else if (type === "logo")
      return (
        <div className="co-field wide" key={key}>
          <span>{label}</span>
          <div className="co-row">
            <label className="co-drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pickLogo(e.dataTransfer.files[0]); }}>
              <Icon n="cloud" /><b>{data[key] ? "Change Logo" : "Click to upload or drag and drop"}</b><small>Supports: JPG, PNG (Max 2MB)</small>
              <input type="file" hidden accept="image/png,image/jpeg" onChange={(e) => pickLogo(e.target.files[0])} />
            </label>
            <Logo src={data[key]} />
            {data[key] && <button type="button" className="co-btn danger" onClick={() => set(key, "")}>Remove</button>}
          </div>
        </div>
      );
    else control = <input {...props} type={type} {...(type === "number" && { min: 1800, max: new Date().getFullYear() })} />;
    return (
      <label className={`co-field ${type === "textarea" ? "wide" : ""}`} key={key}>
        <span>{label}{required && <i> *</i>}</span>
        <div className="co-input">{!edit && <Icon n={ICONS[key]} />}{control}</div>
      </label>
    );
  };

  const section = (i) => (
    <Card key={i} icon={META[i][0]} title={edit && i === 0 ? "Company Information" : META[i][1]} sub={!edit && META[i][2]}>
      <div className="co-grid">{SECTIONS[i].fields.filter((f) => !edit || f[2] !== "logo").map(input)}</div>
    </Card>
  );

  return (
    <div className={`co ${edit ? "edit" : ""}`}>
      <Head crumbs={edit ? ["Companies", "Edit Company"] : ["Create Company"]} title={edit ? "Edit Company" : "Create Company"}
        sub={edit ? "Update the company information and keep your records up to date." : "Add your company details to start managing your business on VYNTRO."}>
        {edit && <button type="button" className="co-btn" onClick={() => nav(`/company/${id}`)}>← Back to Company Details</button>}
      </Head>
      {!edit && (
        <ol className="co-steps">
          {STEPS.map((t, i) => <li key={t} className={i === step ? "on" : i < step ? "done" : ""}><b>{i < step ? "✓" : i + 1}</b>{t}</li>)}
        </ol>
      )}
      {error && <p className="co-error" role="alert">{error}</p>}
      {!ready ? !error && <p>Loading…</p> : (
        <form onSubmit={submit}>
          {edit ? (
            <>
              <div className="co-card co-hero"><Logo src={data.companyLogo} /><div><h2>{data.companyName}</h2><p><Icon n="tag" /> {data.companyCategory}</p></div></div>
              <div className="co-two">
                <div className="co-stack">{section(0)}{section(1)}</div>
                <div className="co-stack"><Card icon="building" title="Company Logo">{input(SECTIONS[0].fields.find((f) => f[2] === "logo"))}</Card>{section(2)}</div>
              </div>
            </>
          ) : (
            <div className="co-wizard">
              {step < 3 ? section(step) : <Card icon="doc" title={META[3][1]} sub={META[3][2]}><Review data={data} /></Card>}
              <aside className="co-side">
                <h3>{META[step][3]}</h3>
                <ul>{META[step][4].map((t) => <li key={t}>{t}</li>)}</ul>
              </aside>
            </div>
          )}
          <div className="co-actions">
            {!edit && step > 0 && <button type="button" className="co-btn" onClick={() => setStep(step - 1)}>← Previous</button>}
            <button type="button" className="co-btn push" onClick={() => nav(edit ? `/company/${id}` : "/company")}>Cancel</button>
            <button className="co-btn primary" disabled={busy}>
              {busy ? "Saving…" : edit ? "Save Changes" : step < 3 ? `Next: ${STEPS[step + 1]} →` : "✓ Submit Company"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export function Review({ data }) {
  return (
    <div className="co-two">
      {SECTIONS.map((s, i) => (
        <Card key={s.title} icon={META[i][0]} title={i ? s.title : "Company Information"}>
          <dl>
            {s.fields.map(([k, label, type]) => (
              <div key={k}>
                <dt>{label}</dt>
                <dd>{type === "logo" ? <Logo src={data[k]} /> : [].concat(data[k] ?? []).join(", ") || "—"}</dd>
              </div>
            ))}
          </dl>
        </Card>
      ))}
    </div>
  );
}
