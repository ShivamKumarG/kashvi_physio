import React from "react";
import { Brand } from "./Brand.jsx";

export default function Footer() {
  return (
    <footer className="site-footer">
      <Brand footer />
      <div className="footer-details">
        <p className="footer-tagline">Feel better. Move better. Be more you.</p>
        <a
          className="footer-address"
          href="https://www.google.com/maps/search/?api=1&query=Sector+73%2C+Noida%2C+Uttar+Pradesh+201307"
          target="_blank"
          rel="noreferrer"
        >
          Sector 73, Noida, Uttar Pradesh 201307 <span aria-hidden="true">↗</span>
        </a>
        <a className="footer-phone" href="tel:+917905506846">+91 79055 06846</a>
        <a className="footer-email" href="mailto:kashvi.physiotherapy@gmail.com">kashvi.physiotherapy@gmail.com</a>
      </div>
      <a href="#home" className="back-top">BACK TO TOP ↑</a>
      <small className="copyright">© {new Date().getFullYear()} Kashvi Physiotherapy Clinic</small>
    </footer>
  );
}
