import React from "react";
import { Eyebrow } from "./Brand.jsx";

export default function Approach() {
  return (
    <section className="approach" id="about">
    <h2>Meet Your Physiotherapist</h2>
      <div className="approach-image">
        <img src="/images/clinic-physiotherapist.jpeg" alt="Dr. Shubham Gupta, physiotherapist" />
        <div className="physiotherapist-caption">
          <strong>Dr. Shubham Gupta</strong>
          <span>PT (BPT)</span>
        </div>
      </div>
      <div className="approach-copy">
        <Eyebrow>MEET YOUR PHYSIOTHERAPIST</Eyebrow>
        <h2>Not just a treatment.<br /><em>A team in your corner.</em></h2>
        <p className="approach-description">
          <strong className="physiotherapist-name">Dr. Shubham Gupta <span>PT (BPT)</span></strong>
          You know your body best. Dr. Shubham brings thoughtful physiotherapy care, clear guidance, and encouragement to help you understand your body and move forward.
        </p>
        <div className="approach-points">
          <div><span>01</span><p><strong>We listen first</strong><small>Your story shapes your care from day one.</small></p></div>
          <div><span>02</span><p><strong>A plan that fits real life</strong><small>Clear next steps, built around your goals.</small></p></div>
          <div><span>03</span><p><strong>Progress, together</strong><small>We’re here to guide and adjust as you go.</small></p></div>
        </div>
        <a className="button button-dark" href="#appointment">Meet your care team <span aria-hidden="true">↗</span></a>
      </div>
    </section>
  );
}
