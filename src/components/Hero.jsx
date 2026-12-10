import React from "react";
import { Eyebrow } from "./Brand.jsx";

export default function Hero() {
  return (
    <>
      <section className="hero" id="home">
        <div className="hero-copy">
          <Eyebrow>CARE THAT MOVES WITH YOU</Eyebrow>
          <h1>Feel better.<br /><em>Move better.</em></h1>
          <p className="hero-description">
            Thoughtful physiotherapy for real life. We’ll listen, find what’s holding you back, and help you get back to what you love.
          </p>
          <div className="hero-actions">
            <a className="button button-dark" href="#appointment">Start your recovery <span aria-hidden="true">↗</span></a>
            <a className="text-link" href="#services">Explore our care <span aria-hidden="true">↓</span></a>
          </div>
          <div className="hero-proof">
            <div className="avatar-stack" aria-hidden="true"><span>✦</span><span>✿</span><span>✧</span></div>
            <p><strong>A little more you, every day.</strong><br />Personal care. Practical progress.</p>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-image" role="img" aria-label="A physiotherapist guiding a patient through a gentle movement exercise" />
          <div className="image-note">
            <span className="note-icon" aria-hidden="true">✳</span>
            <span><strong>Your body, your pace.</strong><small>One step at a time.</small></span>
          </div>
          <div className="hero-stamp" aria-hidden="true">
            <svg viewBox="0 0 120 120">
              <defs><path id="stamp-circle" d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0" /></defs>
              <text><textPath href="#stamp-circle">PERSONALISED CARE • GENTLE PROGRESS • </textPath></text>
              <path d="M60 39c2.2 10.2 8.3 16.3 18.5 18.5C68.3 59.7 62.2 65.8 60 76c-2.2-10.2-8.3-16.3-18.5-18.5C51.7 55.3 57.8 49.2 60 39Z" />
            </svg>
          </div>
        </div>
        <div className="hero-bottom">
          <span>01 / CARE FOR YOUR EVERYDAY</span>
          <span className="scroll-hint">SCROLL TO FEEL THE DIFFERENCE <span aria-hidden="true">↓</span></span>
        </div>
      </section>
      <section className="intro-strip" aria-label="Clinic philosophy">
        <p>Good care starts with <em>being heard.</em></p>
        <span>Evidence-informed · People-first · Progress at your pace</span>
      </section>
    </>
  );
}
