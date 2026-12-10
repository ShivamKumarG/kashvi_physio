import React from "react";
import { conditions, services, treatments } from "../data/clinicContent.js";
import { Eyebrow } from "./Brand.jsx";

function ServiceCards() {
  return (
    <div className="service-grid">
      {services.map((service, index) => (
        <article className={`service-card${service.featured ? " service-card-featured" : ""}`} key={service.title}>
          <span className="service-number">{String(index + 1).padStart(2, "0")}</span>
          <div className="service-icon" aria-hidden="true">{service.icon}</div>
          <h3>{service.title}</h3>
          <p>{service.description}</p>
          <a href="#appointment" aria-label={`Book an appointment for ${service.title}`}>
            Find your way forward <span>↗</span>
          </a>
        </article>
      ))}
    </div>
  );
}

function CareDirectory() {
  return (
    <div className="care-directory">
      <div className="care-directory-heading">
        <Eyebrow>MORE WAYS WE CARE</Eyebrow>
        <h3>Support for every<br /><em>step forward.</em></h3>
      </div>
      <div className="care-panel">
        <span className="care-kicker">CONDITIONS &amp; RECOVERY</span>
        <h4>What brings you here?</h4>
        <p>We can discuss a personalised physiotherapy assessment for concerns such as:</p>
        <ul className="care-tags">
          {conditions.map((condition) => <li key={condition}>{condition}</li>)}
        </ul>
      </div>
      <div className="care-panel care-panel-tint">
        <span className="care-kicker">TREATMENT APPROACHES</span>
        <h4>A plan made for you.</h4>
        <p>Your physiotherapist may recommend appropriate options after assessing your needs:</p>
        <ul className="care-list">
          {treatments.map((treatment) => <li key={treatment}><span>↗</span> {treatment}</li>)}
        </ul>
      </div>
      <div className="care-panel neuro-panel">
        <span className="care-kicker">NEURO &amp; EVERYDAY MOBILITY</span>
        <h4>Build confidence in movement.</h4>
        <p>Ask us about rehabilitation focused on strength, balance, coordination, and day-to-day independence. Suitability and available care are confirmed individually.</p>
        <a className="care-link" href="#appointment">Talk with the clinic <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  );
}

export default function Services() {
  return (
    <section className="services section-wrap" id="services">
      <div className="section-heading">
        <div>
          <Eyebrow>HOW WE CAN HELP</Eyebrow>
          <h2>Care for the way<br />you <em>want to live.</em></h2>
        </div>
        <p className="section-lead">From everyday aches to recovery after an injury or operation, care starts with your goals and an individual assessment.</p>
      </div>
      <ServiceCards />
      <CareDirectory />
    </section>
  );
}
