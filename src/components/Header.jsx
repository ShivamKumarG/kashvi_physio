import React, { useState } from "react";
import { Brand } from "./Brand.jsx";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <Brand />
      <button
        className="menu-toggle"
        type="button"
        aria-expanded={menuOpen}
        aria-controls="primary-nav"
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span />
        <span />
      </button>
      <nav className={`main-nav${menuOpen ? " is-open" : ""}`} id="primary-nav" aria-label="Main navigation">
        <a href="#services" onClick={closeMenu}>Our services</a>
        <a href="#about" onClick={closeMenu}>Our approach</a>
        <a href="#visit" onClick={closeMenu}>Visit us</a>
        <a className="nav-cta" href="#appointment" onClick={closeMenu}>
          Book a visit <span aria-hidden="true">↗</span>
        </a>
      </nav>
    </header>
  );
}
