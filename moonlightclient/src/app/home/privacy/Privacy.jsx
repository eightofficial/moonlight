"use client";
import React, { useEffect, useRef, useState } from "react";
import './privacy.scss'
/**
 * This policy describes the personal data handled by Moonlight Machinery.
 * It should be reviewed by an Indian data-protection lawyer before launch.
 */

const SECTIONS = [
  { id: "intro", label: "Introduction" },
  { id: "collect", label: "Information we collect" },
  { id: "use", label: "How we use it" },
  { id: "cookies", label: "Cookies & tracking" },
  { id: "sharing", label: "Sharing your information" },
  { id: "retention", label: "Data retention" },
  { id: "rights", label: "Your rights" },
  { id: "children", label: "Children's privacy" },
  { id: "security", label: "Data security" },
  { id: "transfers", label: "International transfers" },
  { id: "changes", label: "Changes to this policy" },
  { id: "contact", label: "Contact us" },
];

export default function PrivacyPolicy() {
  const [activeId, setActiveId] = useState(SECTIONS[0].id);
  const sectionRefs = useRef({});

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: "-20% 0px -70% 0px" }
    );

    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="pv-root">


      <div className="pv-head">
        <div className="pv-eyebrow pv-mono">Legal</div>
        <h1 className="pv-title">Privacy policy</h1>
        <p className="pv-updated pv-mono">Last updated: 18/12/2026</p>
      </div>

      <div className="pv-layout">
        <nav className="pv-toc" aria-label="Table of contents">
          <div className="pv-toc-title pv-mono">On this page</div>
          <div className="pv-toc-list">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className={`pv-toc-link ${activeId === s.id ? "active" : ""}`}
              >
                {s.label}
              </a>
            ))}
          </div>
        </nav>

        <div className="pv-content">
          <section className="pv-section" id="intro">
            <h2 className="pv-section-title">Introduction</h2>
            <p>
              Moonlight Machinery (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) operates
              moonlightmachinery.com (the &quot;Site&quot;). This policy explains what
              personal data we collect, why we collect it, how long we keep it,
              and your choices. Using the Site does not itself constitute consent
              to marketing.
            </p>
            <p>
              This policy applies to visitors and customers. It does not apply to
              third-party websites linked from our Site.
            </p>
          </section>

          <section className="pv-section" id="collect">
            <h2 className="pv-section-title">Information we collect</h2>
            <div className="pv-subhead">Information you give us</div>
            <ul>
              <li>Name and phone number submitted through the query popup</li>
              <li>Your query or requested machine information</li>
              <li>Email address, shipping address, and account details if you choose to provide them elsewhere on the Site</li>
              <li>Messages you send through contact forms, WhatsApp, or email</li>
            </ul>
            <div className="pv-subhead">Information collected automatically</div>
            <ul>
              <li>Browser and device information needed to operate and secure the Site</li>
              <li>Pages visited and interaction information for essential site operation and, where consented, analytics</li>
              <li>Cookies and similar tracking technologies (see below)</li>
            </ul>
          </section>

          <section className="pv-section" id="use">
            <h2 className="pv-section-title">How we use it</h2>
            <p>We use the information we collect to:</p>
            <ul>
              <li>Respond to your query and contact you about the requested machine</li>
              <li>Process and fulfill orders where you place one</li>
              <li>Improve the Site, our products, and our customer service</li>
              <li>Send order updates and, only where separately opted in, marketing communications</li>
              <li>Detect and prevent fraud, abuse, and security incidents</li>
              <li>Comply with legal obligations</li>
            </ul>
          </section>

          <section className="pv-section" id="cookies">
            <h2 className="pv-section-title">Cookies & tracking</h2>
            <p>
              We use cookies and similar technologies for essential site function.
              Analytics and marketing technologies are used only where consent is
              required and has been given.
            </p>
            <table className="pv-table">
              <thead>
                <tr><th>Category</th><th>Purpose</th><th>Consent required</th></tr>
              </thead>
              <tbody>
                <tr><td>Necessary</td><td>Login, cart, security</td><td>No — always active</td></tr>
                <tr><td>Functional</td><td>Preferences, recently viewed</td><td>Yes</td></tr>
                <tr><td>Analytics</td><td>Understand site usage</td><td>Yes</td></tr>
                <tr><td>Marketing</td><td>Ad targeting, campaign measurement</td><td>Yes</td></tr>
              </tbody>
            </table>
            <div className="pv-cookie-note">
              <strong>Managing your preferences:</strong> you can change your cookie choices anytime via
              the &quot;Cookie settings&quot; control on the site, or by clearing cookies in your browser.
            </div>
          </section>

          <section className="pv-section" id="sharing">
            <h2 className="pv-section-title">Sharing your information</h2>
            <p>
              We do not sell, rent, trade, or advertise your personal data. We
              share it only with:
            </p>
            <ul>
              <li><strong>Service providers</strong> — hosting, database, email, and security providers that process data only for our documented purposes and under contractual confidentiality duties</li>
              <li><strong>Legal requirements</strong> — where required by law, court order, or to protect our rights and safety</li>
              <li><strong>Business transfers</strong> — in connection with a merger, acquisition, or sale of assets, with notice to you</li>
            </ul>
          </section>

          <section className="pv-section" id="retention">
            <h2 className="pv-section-title">Data retention</h2>
            <p>
              Global-query phone details are retained for up to 180 days after
              submission, unless a longer period is needed to respond to your
              request or comply with law. We delete or anonymize data when the
              purpose is complete. Order, tax, and account records are kept only
              for the period required by applicable law.
            </p>
          </section>

          <section className="pv-section" id="rights">
            <h2 className="pv-section-title">Your rights</h2>
            <p>
              Subject to applicable Indian law, including the Digital Personal
              Data Protection Act, 2023 and its rules, you may request:
            </p>
            <ul>
              <li><strong>Access</strong> — request a copy of the personal information we hold about you</li>
              <li><strong>Correction</strong> — ask us to correct inaccurate or incomplete information</li>
              <li><strong>Deletion</strong> — request that we delete your personal information, subject to legal exceptions</li>
              <li><strong>Portability</strong> — request your data in a portable format</li>
              <li><strong>Objection / opt-out</strong> — object to processing or opt out of marketing communications</li>
              <li><strong>Withdraw consent</strong> — where processing is based on consent (e.g., marketing cookies), withdraw it at any time</li>
            </ul>
            <p>
              To exercise any of these rights, contact us using the details below. We may need to verify
              your identity before processing certain requests.
            </p>
          </section>

          <section className="pv-section" id="children">
            <h2 className="pv-section-title">Children&apos;s privacy</h2>
            <p>
              The Site is not directed at children. We do not knowingly collect
              personal data from a child. If you believe a child has provided
              personal data, contact us and we will take steps to delete it.
            </p>
          </section>

          <section className="pv-section" id="security">
            <h2 className="pv-section-title">Data security</h2>
            <p>
              We use reasonable technical and organizational measures, including
              encryption in transit, restricted admin access, validated inputs,
              password-protected services, and access logging. No method of
              transmission or storage is completely secure, and we cannot promise
              absolute security.
            </p>
          </section>

          <section className="pv-section" id="transfers">
            <h2 className="pv-section-title">International transfers</h2>
            <p>
              Your information may be processed by hosting, database, or email
              providers outside India. Where required, we use appropriate
              contractual and security safeguards and process the information only
              for the purposes described here.
            </p>
          </section>

          <section className="pv-section" id="changes">
            <h2 className="pv-section-title">Changes to this policy</h2>
            <p>
              We may update this policy from time to time. Material changes will be indicated by updating
              the &quot;Last updated&quot; date above, and — where required by law — we will provide additional notice
              or seek renewed consent.
            </p>
          </section>

          <section className="pv-section" id="contact">
            <h2 className="pv-section-title">Contact us</h2>
            <p>Questions about this policy or your data can be directed to:</p>
            <div className="pv-contact-box">
              <div className="pv-contact-row">
                <span className="pv-contact-label pv-mono">Email</span>
                <span className="pv-contact-value pv-mono">sales@moonlightmachinery.com</span>
              </div>
              {/* <div className="pv-contact-row">
                <span className="pv-contact-label pv-mono">Phone</span>
                <span className="pv-contact-value pv-mono"><span className="pv-placeholder">[business phone]</span></span>
              </div> */}
              <div className="pv-contact-row">
                <span className="pv-contact-label pv-mono">Address</span>
                <span className="pv-contact-value">Plot -13, Ram Vihar, Dhanwapur Road, Sector-104, Gurgaon-122001, Haryana, India</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}