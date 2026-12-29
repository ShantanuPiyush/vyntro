import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { loginTenant } from "../api/tenantApi.js";
import { isTenantLoggedIn, saveTenantAuth } from "../auth/tenantAuth.js";
import "./Login.css";
import "./LoginAuth.css";

/* ---------- small inline icons ---------- */
const Icon = ({ children, size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const UserIcon = () => (
  <Icon>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
  </Icon>
);
const LockIcon = () => (
  <Icon>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </Icon>
);
const EyeIcon = () => (
  <Icon>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
);
const EyeOffIcon = () => (
  <Icon>
    <path d="M3 3l18 18" />
    <path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 4.4-1" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </Icon>
);
const ArrowIcon = () => (
  <Icon>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
);
const ShieldIcon = () => (
  <Icon>
    <path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3z" />
    <path d="M9 12l2 2 4-4" />
  </Icon>
);
const BoxIcon = () => (
  <Icon size={30}>
    <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
    <path d="M4 7.5l8 4.5 8-4.5M12 12v9" />
  </Icon>
);
const LayersIcon = () => (
  <Icon size={30}>
    <path d="M12 3l9 5-9 5-9-5 9-5z" />
    <path d="M3 13l9 5 9-5M3 17.5l9 5 9-5" />
  </Icon>
);
const UsersIcon = () => (
  <Icon size={30}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6" />
    <path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.3c2.3.7 4 2.6 4 5.7" />
  </Icon>
);
const ChartIcon = () => (
  <Icon size={30}>
    <rect x="4" y="13" width="4" height="7" rx="1" />
    <rect x="10" y="8" width="4" height="12" rx="1" />
    <rect x="16" y="3" width="4" height="17" rx="1" />
  </Icon>
);

const Logo = () => (
  <div className="bb-logo">
    <span className="bb-logo-mark">V</span>
    <span className="bb-logo-text">Vyntro</span>
  </div>
);

const features = [
  { icon: <BoxIcon />, label: "Product Management" },
  { icon: <LayersIcon />, label: "Digital Catalogues" },
  { icon: <UsersIcon />, label: "Buyer Collaboration" },
  { icon: <ChartIcon />, label: "Business Insights" },
];

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Already signed in -> skip the login screen
  if (isTenantLoggedIn()) return <Navigate to="/dashboard" replace />;

  const handleLogin = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);
    try {
      const data = await loginTenant(username.trim(), password);
      if (!data?.accessToken) throw new Error("Sign in failed. Please try again.");
      if (data.userType === "SUPER_ADMIN") {
        throw new Error("Super Admin accounts must sign in from the Super Admin portal.");
      }
      saveTenantAuth(data, remember);

      const from = location.state?.from;
      navigate(from ? `${from.pathname}${from.search || ""}` : "/dashboard", { replace: true });
    } catch (err) {
      const friendly = err.status === 401 || err.status === 403 || err.status === 400
        ? err.message || "Invalid username or password."
        : err.message || "Sign in failed. Please try again.";
      setError(friendly);
      setLoading(false);
    }
  };

  return (
    <div className="bb-page">
      {/* ---------- Left: branding ---------- */}
      <section className="bb-left">
        <Logo />

        <div className="bb-hero">
          <span className="bb-tag">B2B TRADE &amp; PRODUCT PLATFORM</span>
          <h1>
            From Products to <span>Global Buyers</span>
          </h1>
          <p>
            Showcase catalogues, manage enquiries, and grow your business
            across trade fairs and global markets.
          </p>
        </div>

        {/* To use a real background image, replace .bb-globe with your own image */}
        <div className="bb-globe" aria-hidden="true" />

        <div className="bb-features">
          {features.map((f) => (
            <div className="bb-feature" key={f.label}>
              {f.icon}
              <span>{f.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Right: form ---------- */}
      <section className="bb-right">
        <form className="bb-form" onSubmit={handleLogin}>
          <h2>
            Welcome to <span>Vyntro</span>
          </h2>
          <p className="bb-sub">Sign in to access your business workspace.</p>

          {error && <div className="bb-alert" role="alert">{error}</div>}

          <label className="bb-label" htmlFor="username">
            Username / Email
          </label>
          <div className="bb-input">
            <UserIcon />
            <input
              id="username"
              type="text"
              placeholder="Enter username or email"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="bb-label-row">
            <label className="bb-label" htmlFor="password">
              Password
            </label>
            <a
              href="#"
              className="bb-link"
              onClick={(e) => e.preventDefault()}
            >
              Forgot Password?
            </a>
          </div>
          <div className="bb-input">
            <LockIcon />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="bb-eye"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeIcon /> : <EyeOffIcon />}
            </button>
          </div>

          <label className="bb-check">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <span>Remember me</span>
          </label>

          <button type="submit" className="bb-submit" disabled={loading}>
            {loading ? "Signing in..." : <>Sign In <ArrowIcon /></>}
          </button>

          <p className="bb-secure">
            <ShieldIcon /> Secure • Reliable • Business Focused
          </p>
        </form>
      </section>
    </div>
  );
}
