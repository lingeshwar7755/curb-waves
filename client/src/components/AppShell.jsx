import { NavLink, Outlet } from "react-router-dom";

import { useAuth } from "../hooks/useAuth.jsx";

const navItems = [
  { label: "Market", to: "/market" },
  { label: "Wallet", to: "/wallet" },
  { label: "Court", to: "/court" },
  { label: "Roast", to: "/roast" },
  { label: "Profile", to: "/profile" },
];

export function AppShell() {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">The Living Stock Market of the English Language</p>
          <h1>CurbWave</h1>
        </div>
        <div className="topbar-actions">
          <div className="coin-pill">{user?.wordCoinsBalance ?? 0} WC</div>
          <button className="avatar-button" onClick={logout} type="button">
            {(user?.displayName || "A").slice(0, 1).toUpperCase()}
          </button>
        </div>
      </header>

      <main className="content">
        <Outlet />
      </main>

      <nav className="bottom-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
