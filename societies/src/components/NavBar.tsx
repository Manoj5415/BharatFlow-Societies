export function NavBar({ view, setView, user, logout }: { view: string; setView: (v: string) => void; user: any; logout: () => void }) {
  return (
    <header className="topbar">
      <button className="brand" onClick={() => setView("site")} aria-label="BharatFlow Societies home">
        <img src={`${import.meta.env.BASE_URL}logo-mark.png`} alt="" className="brand-mark" />
        <span className="brand-text">
          <span className="wordmark">
            Bharat<em>Flow</em>
          </span>
          <span className="brand-sub">SOCIETIES</span>
        </span>
      </button>
      <nav className="topnav">
        {view === "site" ? (
          <>
            <a className="navlink" href="#services">Services</a>
            <a className="navlink" href="#how">How it works</a>
            <a className="navlink" href="#pilot">Society pilot</a>
          </>
        ) : (
          <button className="navlink" onClick={() => setView("site")}>Website</button>
        )}
        <span className="nav-user">
          <span className="user-name">{user?.name || user?.email}</span>
          <span className="user-role">{user?.role}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => { logout(); window.location.href = "/login"; }}>
            Sign Out
          </button>
        </span>
        <button className="btn btn-primary btn-sm" onClick={() => setView("portal")}>
          Open shop portal
        </button>
      </nav>
    </header>
  );
}