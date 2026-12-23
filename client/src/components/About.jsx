import Terminal from "./ui/Terminal.jsx";

export default function About({ profile }) {
  const paragraphs = String(profile?.about || "").split(/\n\n+/).filter(Boolean);
  return (
    <section className="section" id="about">
      <div className="container">
        <div className="section-label reveal">
          <span className="idx">01 /</span>
          <span className="dot" />
          <span>About</span>
        </div>

        <div className="about-grid">
          <div>
            <h2 className="section-title reveal">
              <span className="title-mask"><span className="title-inner">
                Building software and <span className="lime">Intelligent systems.</span>
              </span></span>
            </h2>
            <p className="section-lead reveal" style={{ "--delay": "80ms" }}>
              I build software applications and AI-powered systems that are practical, reliable, and ready for real-world use.
            </p>
          </div>

          <div className="about-copy reveal" style={{ "--delay": "120ms" }}>
            <Terminal title="maharshi@portfolio: ~/about">
              <div className="terminal-line">
                <span className="terminal-prompt">$</span>
                <span className="terminal-cmd">cat about.txt</span>
              </div>
              <div className="terminal-output">
                {paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              <div className="terminal-line terminal-line-current">
                <span className="terminal-prompt">$</span>
                <span className="terminal-cursor" aria-hidden="true" />
              </div>
            </Terminal>
          </div>
        </div>
      </div>
    </section>
  );
}
