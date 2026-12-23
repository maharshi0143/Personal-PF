import { useState } from "react";
import { api } from "../api/client.js";
import { GithubIcon, LinkedinIcon, MailIcon } from "./icons.jsx";
import WarpBackground from "./ui/WarpBackground.jsx";
import MatrixButton from "./ui/MatrixButton.jsx";

export default function Contact({ profile }) {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState({ type: "", msg: "" });
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", msg: "" });
    setLoading(true);
    try {
      await api("/api/contact", { method: "POST", body: JSON.stringify(form) });
      setStatus({ type: "success", msg: "Message sent. I’ll get back to you soon." });
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      setStatus({ type: "error", msg: err.message || "Something went wrong. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section" id="contact">
      <div className="container">
        <div className="section-label reveal">
          <span className="idx">07 /</span>
          <span className="dot" />
          <span>Contact</span>
        </div>
        <h2 className="section-title reveal">
          <span className="title-mask"><span className="title-inner">Let’s build something <span className="lime">that matters.</span></span></span>
        </h2>
        <div className="contact-grid">
          <div className="contact-left reveal" style={{ "--delay": "120ms" }}>
            <p className="contact-kicker">
              Open to AI engineering roles, research collaborations, and meaningful product work.
            </p>
            <p className="contact-note">
              Whether it’s an AI system, a full-stack product, or a research problem worth
              solving — I’d love to hear about it.
            </p>

            <ul className="contact-channels">
              <li>
                <span className="channel-label">Email</span>
                <span className="channel-value">
                  <a href={`mailto:${profile?.email}`}>{profile?.email}</a>
                </span>
              </li>
              <li>
                <span className="channel-label">Phone</span>
                <span className="channel-value">
                  <a href={`tel:${profile?.phone}`}>{profile?.phone}</a>
                </span>
              </li>
              <li>
                <span className="channel-label">Location</span>
                <span className="channel-value">{profile?.location}</span>
              </li>
            </ul>

            <div className="contact-socials">
              <a className="icon-link" href={profile?.github_url} target="_blank" rel="noreferrer" aria-label="GitHub">
                <GithubIcon />
              </a>
              <a className="icon-link" href={profile?.linkedin_url} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <LinkedinIcon />
              </a>
              <a className="icon-link" href={`mailto:${profile?.email}`} aria-label="Email">
                <MailIcon />
              </a>
            </div>
          </div>

          <WarpBackground className="contact-form-warp reveal" style={{ "--delay": "160ms" }}>
            <form className="contact-form" onSubmit={onSubmit}>
              <div className="field">
                <label htmlFor="name">Name</label>
                <input id="name" name="name" value={form.name} onChange={onChange} required maxLength={120} placeholder="Your name" />
              </div>
              <div className="field">
                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email" value={form.email} onChange={onChange} required maxLength={200} placeholder="you@example.com" />
              </div>
              <div className="field">
                <label htmlFor="subject">Subject</label>
                <input id="subject" name="subject" value={form.subject} onChange={onChange} required maxLength={200} placeholder="What’s this about?" />
              </div>
              <div className="field">
                <label htmlFor="message">Message</label>
                <textarea id="message" name="message" value={form.message} onChange={onChange} required maxLength={5000} placeholder="Tell me about the project, role, or idea..." />
              </div>
              <div className="form-actions">
                <MatrixButton type="submit" disabled={loading} className="matrix-btn-sm">
                  {loading ? "Sending..." : "Send Message"} <span aria-hidden="true">-&gt;</span>
                </MatrixButton>
                <span className="form-hint">I’ll reply to the email you provide.</span>
              </div>
              {status.msg && (
                <p className={`form-status ${status.type}`} role="status" aria-live="polite">
                  {status.msg}
                </p>
              )}
            </form>
          </WarpBackground>
        </div>
      </div>
    </section>
  );
}
