export default function NotFound() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "48px 24px", background: "#0b0d0f", color: "#f2f5f2", fontFamily: "DM Sans, sans-serif" }}>
      <div style={{ maxWidth: 560, textAlign: "center" }}>
        <p style={{ margin: 0, fontFamily: "IBM Plex Mono, monospace", fontSize: 12, letterSpacing: "0.2em", color: "#b8ff3c" }}>404 / PAGE NOT FOUND</p>
        <h1 style={{ margin: "16px 0 12px", fontFamily: "Space Grotesk, sans-serif", fontSize: "clamp(2rem, 6vw, 3.5rem)", lineHeight: 1 }}>This page does not exist.</h1>
        <p style={{ margin: "0 0 28px", color: "#9aa3a0", lineHeight: 1.8 }}>The link may be broken or the page may have been moved.</p>
        <a href="/" style={{ display: "inline-block", padding: "12px 20px", border: "1px solid rgba(184,255,60,0.35)", color: "#b8ff3c", textDecoration: "none", fontSize: 14 }}>Back to home</a>
      </div>
    </main>
  );
}
