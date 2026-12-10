import React, { useState } from "react";
import { appointmentReasons } from "../data/clinicContent.js";
import { Eyebrow } from "./Brand.jsx";

export default function BookingForm() {
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    setStatus("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          phone: formData.get("phone"),
          reason: formData.get("reason"),
          time: formData.get("time"),
          date: formData.get("date"),
          visitPreference: formData.has("visitPreference"),
        }),
      });
      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error("The clinic server returned an invalid response. Please try again later.");
      }

      if (!response.ok) {
        throw new Error(result.error || "Unable to submit your request. Please try again.");
      }

      setStatus("Your appointment request has been saved. The clinic can follow up to confirm availability.");
      form.reset();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to submit your request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="booking" id="appointment">
      <div className="booking-copy">
        <Eyebrow>BOOK AN APPOINTMENT</Eyebrow>
        <h2>Let’s start with<br /><em>a conversation.</em></h2>
        <p>Share what you’re looking for. The clinic can confirm appointment times and whether a home visit is available.</p>
        <div className="booking-note"><span aria-hidden="true">✳</span> Home visits are subject to clinic availability.</div>
      </div>
      <form className="booking-form" onSubmit={handleSubmit}>
        <div className="form-row">
          <label>
            Your name
            <input name="name" type="text" autoComplete="name" placeholder="e.g. Aanya Sharma" required />
          </label>
          <label>
            Phone number
            <input name="phone" type="tel" autoComplete="tel" placeholder="+91 00000 00000" required />
          </label>
        </div>
        <div className="form-row">
          <label>
            What would you like help with?
            <select name="reason" required defaultValue="">
              <option value="" disabled>Select a service</option>
              {appointmentReasons.map((reason) => <option key={reason}>{reason}</option>)}
            </select>
          </label>
          <label>
            Best time to reach you
            <select name="time" required defaultValue="">
              <option value="" disabled>Choose a time</option>
              <option>Morning (9 am – 12 pm)</option>
              <option>Afternoon (12 pm – 4 pm)</option>
              <option>Evening (4 pm – 7 pm)</option>
            </select>
          </label>
        </div>
        <label>
          Preferred appointment date
          <input name="date" type="date" min={new Date().toISOString().slice(0, 10)} required />
        </label>
        <label className="home-visit-option">
          <input name="visitPreference" type="checkbox" value="Home visit enquiry" />
          <span>I’d like to ask about a home visit (availability to be confirmed).</span>
        </label>
        <button className="button button-dark form-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Sending request..." : "Request an appointment"} <span aria-hidden="true">↗</span>
        </button>
        <p className="form-status" role="status" aria-live="polite" tabIndex="-1">{status}</p>
        <small className="form-privacy">Your name, phone, requested service, preferred time, and home-visit preference are saved for clinic follow-up. Please don’t send medical details through this form.</small>
      </form>
    </section>
  );
}
