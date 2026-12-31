import { Link } from "react-router-dom";
const P = {
  home: "M3 11l9-8 9 8M5 10v11h14V10", building: "M4 21V4h10v17M14 9h6v12M2 21h20M8 8h2M8 12h2M8 16h2",
  case: "M3 7h18v13H3zM8 7V4h8v3M3 12h18", phone: "M5 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c-9 2-18-7-16-16",
  doc: "M6 3h9l4 4v14H6zM9 11h7M9 15h7", mail: "M3 5h18v14H3zM3 6l9 7 9-7", user: "M12 4a4 4 0 100 8 4 4 0 000-8M4 21c1-8 15-8 16 0",
  globe: "M12 3a9 9 0 100 18 9 9 0 000-18M3 12h18M12 3c4 4 4 14 0 18-4-4-4-14 0-18", pin: "M12 21s7-6 7-12a7 7 0 00-14 0c0 6 7 12 7 12M12 7v4",
  cal: "M4 5h16v16H4zM4 10h16M8 3v4M16 3v4", lock: "M5 11h14v10H5zM8 11V7a4 4 0 018 0v4", shield: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8 12l3 3 5-5", tag: "M3 3h8l10 10-8 8L3 11zM7 7h1", cloud: "M7 18H6a4 4 0 010-8 6 6 0 0112 0 4 4 0 010 8h-1M12 20v-9M9 14l3-3 3 3",
};
export const Icon = ({ n }) => (
  <svg className="co-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n] || P.doc} /></svg>
);
export const Head = ({ crumbs, title, sub, children, section = "Company Management", to = "/company" }) => (
  <header className="co-head">
    <div>
      <nav className="co-crumb"><Link to="/dashboard" aria-label="Home"><Icon n="home" /></Link>› <Link to={to}>{section}</Link>{crumbs.map((c) => <span key={c}>› <b>{c}</b></span>)}</nav>
      <h1>{title}</h1><p>{sub}</p>
    </div>
    <div className="co-row">{children}</div>
  </header>
);
export const Card = ({ icon, title, sub, children }) => (
  <section className="co-card">
    <div className={sub ? "co-title big" : "co-title"}><span><Icon n={icon} /></span><div><h2>{title}</h2>{sub && <p>{sub}</p>}</div></div>
    {children}
  </section>
);
export const Badge = ({ s }) => <span className={`co-badge ${String(s || "").toLowerCase()}`}>● {s || "—"}</span>;
export const Logo = ({ src }) => (src ? <img className="co-logo" src={src} alt="Company logo" /> : <span className="co-logo"><Icon n="building" /></span>);
