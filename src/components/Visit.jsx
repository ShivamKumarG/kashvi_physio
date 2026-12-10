import React from "react";
import { Eyebrow } from "./Brand.jsx";

export default function Visit() {
  return (
    <section className="visit section-wrap" id="visit">
      <div className="visit-heading">
        <Eyebrow>YOUR NEXT STEP</Eyebrow>
        <h2>Let’s get you<br /><em>feeling like you.</em></h2>
      </div>
      <div className="visit-details">
        <p>Contact us about clinic appointments or home visits. Home-visit availability will be confirmed by the care team.</p>
        <a className="contact-row" href="tel:+917905506846">
          <span className="contact-icon" aria-hidden="true">↗</span>
          <span><small>PHONE</small><strong>+91 79055 06846</strong></span>
        </a>
        <a className="contact-row" href="mailto:kashvi.physiotherapy@gmail.com">
          <span className="contact-icon" aria-hidden="true">✉</span>
          <span><small>EMAIL</small><strong>kashvi.physiotherapy@gmail.com</strong></span>
        </a>
        <div className="contact-row clinic-address">
          <span className="contact-icon" aria-hidden="true">⌖</span>
          <span>
            <small>CLINIC ADDRESS</small>
            <strong>Sector 73, Noida, Uttar Pradesh 201307</strong>
            <a href="https://www.google.com/maps/search/?api=1&query=Sector+73%2C+Noida%2C+Uttar+Pradesh+201307" target="_blank" rel="noreferrer">
              Get directions <span aria-hidden="true">↗</span>
            </a>
          </span>
        </div>
        <div className="visit-hours">
          <span className="contact-icon" aria-hidden="true">◷</span>
          <span><small>VISIT OPTIONS</small><strong>Clinic appointments · Home visit enquiry</strong></span>
        </div>
      </div>
    </section>
  );
}
