import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { loginSuperAdmin } from "./api.js";
import { useBase, useSA } from "./context.jsx";
import { Brand, I } from "./icons.jsx";
import "./superadmin.css";

const features = [
  { icon: I.catalog, label: "Digital\nCatalogues" },
  { icon: I.users, label: "Enquiry\nManagement" },
  { icon: I.chart, label: "Order &\nBusiness Growth" },
];

export default function SuperAdminLogin() {
  const base = useBase();
  const navigate = useNavigate();
  const location = useLocation();
  const { auth, login } = useSA();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // already signed in -> go straight to the app
  if (auth?.userType === "SUPER_ADMIN") return <Navigate to={`${base}/tenants`} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await loginSuperAdmin(email.trim(), password);
      if (data.userType !== "SUPER_ADMIN") {
        throw new Error("This account does not have Super Admin access.");
      }
      login(data, remember);
      navigate(location.state?.from || `${base}/tenants`, { replace: true });
    } catch (err) {
      setError(err.message || "Sign in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sa-login">
      {/* ---------- left ---------- */}
      <section className="sa-login-left">
        <Brand size={34} text={26} />
        <h1>Trade Fair Business Management Platform</h1>
        <p>Manage catalogues, enquiries, quotations, orders and grow your business globally.</p>

        <div className="sa-booth" aria-hidden="true">
          <div className="sa-booth-sign"><Brand size={22} text={16} /></div>
          <div className="sa-booth-room">
            <span>🪑</span><span>💡</span><span>🛋️</span>
          </div>
        </div>

        <div className="sa-feats">
          {features.map((f) => (
            <div key={f.label}>
              <span>{f.icon}</span>
              <small>{f.label}</small>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- right ---------- */}
      <section className="sa-login-right">
        <div className="sa-login-top"><Brand size={40} color="#17133a" text={30} /></div>

        <form className="sa-login-card" onSubmit={submit}>
          <h2>Super Admin Login</h2>
          <p className="sa-login-sub">Sign in to the VYNTRO platform administration</p>

          {error && <div className="sa-alert" role="alert">{I.warn}<span>{error}</span></div>}

          <label className="sa-field">
            <span className="sa-fico">{I.mailBig}</span>
            <span className="sa-fbody">
              <small>Email</small>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                autoComplete="username" required autoFocus />
            </span>
          </label>

          <label className="sa-field">
            <span className="sa-fico">{I.lock}</span>
            <span className="sa-fbody">
              <small>Password</small>
              <input type={show ? "text" : "password"} value={password}
                onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
            </span>
            <button type="button" className="sa-eyebtn" onClick={() => setShow(!show)}
              aria-label={show ? "Hide password" : "Show password"}>
              {show ? I.eye : I.eyeOff}
            </button>
          </label>

          <div className="sa-login-row">
            <label className="sa-check">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              Remember me
            </label>
            <a href="#" onClick={(e) => e.preventDefault()}>Forgot Password?</a>
          </div>

          <button type="submit" className="sa-btn sa-btn-primary sa-signin" disabled={loading}>
            {loading ? "Signing in..." : <>Sign In {I.chevR}</>}
          </button>

          <div className="sa-or"><span>New to VYNTRO?</span></div>
          <button type="button" className="sa-btn sa-btn-outline sa-support">
            {I.headset} Contact VYNTRO Support
          </button>
        </form>
      </section>
    </div>
  );
}
