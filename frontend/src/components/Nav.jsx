import React from "react";
import { useStore } from "../store.jsx";

export default function Nav() {
  const { user, logout, page, menuOpen, setMenuOpen, solid } = useStore();

  const headerClass =
    "nav" + (solid ? " solid" : "") + (menuOpen ? " open" : "");

  function linkClass(target) {
    return page === target ? "active" : undefined;
  }

  // data-auth visibility: client link shows for any signed-in user; admin link for admins
  const isAdmin = !!user && user.role === "admin";
  const showClient = !!user && !isAdmin; // admins only see the Dashboard
  const showAdmin = isAdmin;
  const showPublic = !isAdmin; // hide Overview/Pricing/Contact for admins

  return (
    <header className={headerClass} id="nav">
      <div className="wrap">
        <a className="brand" href="#home" data-link="">
          <img className="mark" src="/images/logo.png" alt="Aniket Farmhouse logo" />
          <span className="name">
            Aniket Farmhouse<small>Pool · Garden · Stay</small>
          </span>
        </a>
        <nav className="links" id="navLinks">
          <a href="#overview" data-link="" className={linkClass("overview")} style={showPublic ? undefined : { display: "none" }}>
            Overview
          </a>
          <a href="#pricing" data-link="" className={linkClass("pricing")} style={showPublic ? undefined : { display: "none" }}>
            Pricing &amp; Packages
          </a>
          <a href="#contact" data-link="" className={linkClass("contact")} style={showPublic ? undefined : { display: "none" }}>
            Contact
          </a>
          <a
            href="#book"
            data-link=""
            data-auth="client"
            className={linkClass("book")}
            style={showClient ? undefined : { display: "none" }}
          >
            Book a Stay
          </a>
          <a
            href="#admin"
            data-link=""
            data-auth="admin"
            className={linkClass("admin")}
            style={showAdmin ? undefined : { display: "none" }}
          >
            Dashboard
          </a>
        </nav>
        <div className="nav-auth" id="navAuth">
          {user ? (
            <>
              <span style={{ color: "rgba(246,241,230,.78)", fontSize: ".92rem", marginRight: ".3rem" }}>
                {(user.role === "admin" ? "Admin · " : "") + String(user.name).split(" ")[0]}
              </span>
              <button className="btn btn-ghost" onClick={logout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <a className="btn btn-ghost" href="#login" data-link="">
                Log in
              </a>
              <a className="btn btn-primary" href="#signup" data-link="">
                Sign up
              </a>
            </>
          )}
        </div>
        <button
          className="menu-toggle"
          id="menuToggle"
          aria-label="Menu"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </header>
  );
}
