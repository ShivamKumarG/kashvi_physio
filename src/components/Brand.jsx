import React from "react";

export function Brand({ footer = false }) {
  return (
    <a className={`brand${footer ? " footer-brand" : ""}`} href="#home" aria-label="Kashvi Physiotherapy Clinic home">
      <span className="brand-mark" aria-hidden="true">
        <img src="/images/kashvi-logo.png" alt="" />
      </span>
      <span className="brand-copy">
        <strong>KASHVI</strong>
        <small>PHYSIOTHERAPY CLINIC</small>
      </span>
    </a>
  );
}

export function Eyebrow({ children }) {
  return (
    <p className="eyebrow">
      <span className="eyebrow-line" />
      {children}
    </p>
  );
}
