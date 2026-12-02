import React from "react";

export default function Footer() {
  return (
    <footer className="site">
      <div className="wrap">
        <div className="foot-top">
          <div>
            <a className="brand" href="#home" data-link="" style={{ display: "inline-flex" }}>
              <img className="mark" src="/images/logo.png" alt="Aniket Farmhouse logo" />
              <span className="name">
                Aniket Farmhouse<small>Pool · Garden · Stay</small>
              </span>
            </a>
            <p>A green farmhouse with a pool — take the whole place for a day or a night.</p>
            <p style={{ fontSize: ".92rem" }}>
              <a
                href="https://www.instagram.com/aniket_farms/"
                target="_blank"
                rel="noopener"
                style={{ color: "var(--honey)" }}
              >
                @aniket_farms
              </a>
              &nbsp;·&nbsp;
              <a href="tel:+919309973567" style={{ color: "rgba(246,241,230,.8)" }}>
                +91 93099 73567
              </a>
            </p>
          </div>
          <div className="foot-col">
            <h5>Explore</h5>
            <a href="#overview" data-link="">Overview</a>
            <a href="#pricing" data-link="">Pricing &amp; Packages</a>
            <a href="#contact" data-link="">Contact</a>
          </div>
          <div className="foot-col">
            <h5>Your stay</h5>
            <a href="#login" data-link="">Sign in</a>
            <a href="#signup" data-link="">Create account</a>
            <a href="#book" data-link="">Book a stay</a>
          </div>
        </div>
        <div className="foot-bottom">
          <span>© 2026 Aniket Farmhouse.</span>
          <span>Contact: Aniket Patil · +91 93099 73567</span>
        </div>
      </div>
    </footer>
  );
}
