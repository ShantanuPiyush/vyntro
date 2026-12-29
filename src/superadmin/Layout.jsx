import { useEffect, useRef, useState } from "react";
import { NavLink, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useBase, useSA } from "./context.jsx";
import { Brand, I, LogoMark } from "./icons.jsx";
import "./superadmin.css";

/* ---------- route guard ---------- */
export function Guard() {
  const { auth } = useSA();
  const base = useBase();
  const location = useLocation();
  if (auth?.userType !== "SUPER_ADMIN") {
    return <Navigate to={`${base}/login`} replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

/* ---------- sidebar menu (path nahi = page abhi nahi bana, route khali hai) ---------- */
const links = [
  { label: "Tenants", icon: I.building, to: "/tenants" },
  { label: "Companies", icon: I.building, to: "/companies" },
  { label: "Users", icon: I.users, to: "/users" },
  { label: "Roles", icon: I.shield, to: "/roles" },
  { label: "Permissions", icon: I.gear, to: "/permissions" },
  { label: "User Role Assignment", icon: I.users, to: "/user-role-assignment" },
];

function Sidebar({ open, onClose }) {
  const base = useBase();
  const [groupOpen, setGroupOpen] = useState(true);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <>
      <div className={`sa-backdrop ${open ? "show" : ""}`} onClick={onClose} />
      <aside className={`sa-sb ${open ? "open" : ""}`}>
        <div className="sa-sb-head">
          <Brand size={32} text={24} />
          <button type="button" className="sa-sb-close" onClick={onClose} aria-label="Close menu">{I.collapse}</button>
        </div>
        <div className="sa-sb-badge"><span>Super Admin</span></div>

        <nav className="sa-sb-nav">
          <NavLink to={`${base}/dashboard`} onClick={onClose}
            className={({ isActive }) => `sa-sb-link ${isActive ? "active" : ""}`}>
            {I.home}<span>Dashboard</span>
          </NavLink>

          <div className="sa-sb-sep" />

          <button type="button" className="sa-sb-group" onClick={() => setGroupOpen(!groupOpen)}>
            <span>Platform Management</span>
            <i className={groupOpen ? "" : "closed"}>{I.chevUp}</i>
          </button>

          {groupOpen && links.map((l) => (
            <NavLink key={l.to} to={`${base}${l.to}`} onClick={onClose}
              className={({ isActive }) => `sa-sb-link ${isActive ? "active" : ""}`}>
              {l.icon}<span>{l.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sa-sb-foot">
          <span className="sa-sb-foot-ico"><LogoMark size={22} /></span>
          <div><b>VYNTRO Platform</b><small>System Administration</small></div>
        </div>
      </aside>
    </>
  );
}

/* ---------- layout + header ---------- */
export default function Layout() {
  const base = useBase();
  const navigate = useNavigate();
  const { auth, logout } = useSA();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const name = [auth?.firstName, auth?.lastName].filter(Boolean).join(" ") || auth?.email || "Super Admin";
  const initials = ((auth?.firstName?.[0] || "") + (auth?.lastName?.[0] || "") || name.slice(0, 2)).toUpperCase();

  const doLogout = () => {
    logout();
    navigate(`${base}/login`, { replace: true });
  };

  return (
    <div className="sa-app">
      <Sidebar open={open} onClose={() => setOpen(false)} />

      <div className="sa-main">
        <header className="sa-top">
          <button className="sa-menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">{I.menu}</button>

          <div className="sa-search">
            {I.search}
            <input ref={searchRef} placeholder="Search tenants, companies, users, roles..." />
            <kbd>Ctrl + K</kbd>
          </div>

          <div className="sa-top-right">
            <button className="sa-icon-btn" aria-label="Notifications">{I.bell}<i className="sa-dot" /></button>

            <div className="sa-user-wrap">
              <button className="sa-user" onClick={() => setMenu(!menu)}>
                <span className="sa-avatar">{initials}</span>
                <span className="sa-user-text"><b>{name}</b><small>Super Admin</small></span>
                {I.chevDown}
              </button>
              {menu && (
                <>
                  <div className="sa-menu-backdrop" onClick={() => setMenu(false)} />
                  <div className="sa-dropdown">
                    <button onClick={doLogout}>{I.logout} Logout</button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="sa-content"><Outlet /></main>
      </div>
    </div>
  );
}
