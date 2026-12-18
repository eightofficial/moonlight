"use client";

import { useEffect, useState } from "react";
import "./global-query.scss";

const COMPLETED_KEY = "moonlight-global-query-completed";
const DELAY_MS = 30000;

function createSubmissionId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function GlobalQueryPopup() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    message: "",
    consent: false,
    website: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submissionId] = useState(createSubmissionId);

  useEffect(() => {
    if (window.localStorage.getItem(COMPLETED_KEY) === "true") {
      return;
    }

    const timer = window.setTimeout(() => setOpen(true), DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const digits = form.phone.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) {
      setError("Please enter a valid phone number.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/home/global-query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId,
          name: form.name,
          phone: form.phone,
          message: form.message,
          pageUrl: window.location.href,
          consent: form.consent,
          website: form.website,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result?.message || "Unable to submit your query.");
      }

      window.localStorage.setItem(COMPLETED_KEY, "true");
      setOpen(false);
    } catch (submitError) {
      setError(submitError.message || "Unable to submit your query.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) return null;

  return (
    <div className="gq-backdrop" role="presentation">
      <section
        className="gq-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="gq-title"
      >
        <span className="gq-label">QUICK QUERY</span>
        <h2 id="gq-title">Let us help you find the right machine</h2>
        <p className="gq-intro">
          Enter your phone number to continue browsing our products.
        </p>

        <form onSubmit={handleSubmit} className="gq-form">
          <label htmlFor="gq-name">Your name</label>
          <input
            id="gq-name"
            name="name"
            type="text"
            autoComplete="name"
            value={form.name}
            onChange={updateField}
            placeholder="Your name"
          />

          <label htmlFor="gq-phone">Phone number *</label>
          <input
            id="gq-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={updateField}
            placeholder="+91 98765 43210"
            required
            autoFocus
          />

          <label htmlFor="gq-message">What are you looking for?</label>
          <textarea
            id="gq-message"
            name="message"
            rows={3}
            value={form.message}
            onChange={updateField}
            placeholder="Tell us about your requirement"
          />

          <div className="gq-honeypot" aria-hidden="true">
            <label htmlFor="gq-website">Website</label>
            <input
              id="gq-website"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={updateField}
            />
          </div>

          <label className="gq-consent">
            <input
              type="checkbox"
              name="consent"
              checked={form.consent}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  consent: event.target.checked,
                }))
              }
              required
            />
            <span>
              I consent to Moonlight Machinery using my phone number and query
              only to respond to this request.{" "}
              <a href="/home/privacy" target="_blank" rel="noreferrer">
                Privacy policy
              </a>
            </span>
          </label>

          {error && <div className="gq-error">{error}</div>}

          <button type="submit" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit and continue"}
          </button>
        </form>
      </section>
    </div>
  );
}
