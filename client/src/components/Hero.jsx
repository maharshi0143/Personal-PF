import GlyphMatrix from "./ui/GlyphMatrix.jsx";
import SpinningText from "./ui/SpinningText.jsx";
import MatrixButton from "./ui/MatrixButton.jsx";

export default function Hero({ profile }) {
  const resumeHref = profile?.resume_url || "#contact";
  const resumeExternal = Boolean(profile?.resume_url);

  return (
    <section className="hero" id="top">
      <div className="hero-bg" aria-hidden="true">
        <GlyphMatrix
          glyphs={"01\u00B7+*/<>[]{}AI"}
          cellSize={16}
          mutationRate={0.018}
          interval={140}
          fadeBottom={0.72}
          color="rgba(184,255,60,0.55)"
        />
        <div className="hero-bg-vignette" />
      </div>
      <div className="hero-spin-corner reveal" style={{ "--delay": "260ms" }}>
        <SpinningText
          text={"AI ENGINEER \u2022 SOFTWARE DEVELOPER \u2022 SYSTEMS ENGINEER \u2022 "}
          radius={62}
          duration={16}
        />
      </div>
      <div className="hero-grid">
        <div className="hero-left">
          <div className="hero-eyebrow reveal">
            <span className="line" />
            <span>AI Engineer - Software Developer - Research Collaborator</span>
          </div>

          <h1 className="hero-title" aria-label="I Engineer Intelligent Systems.">
            {[
              { text: "I Engineer", d: 0.12 },
              { text: "Intelligent", d: 0.28 },
              { text: "Systems.", d: 0.44, accent: true },
            ].map((line, li) => (
              <span className={`line${line.accent ? " accent" : ""}`} key={li}>
                {Array.from(line.text).map((ch, i) => (
                  <span
                    key={i}
                    className="char"
                    style={{ "--d": `${line.d}s`, "--i": i }}
                    aria-hidden="true"
                  >
                    {ch === " " ? "\u00A0" : ch}
                  </span>
                ))}
              </span>
            ))}
          </h1>

          <p className="hero-sub reveal" style={{ "--delay": "120ms" }}>
            I build AI-powered products and full-stack software systems from intelligent workflows
            to production-ready applications.
          </p>

          <div className="hero-actions reveal" style={{ "--delay": "200ms" }}>
            <MatrixButton
              as="a"
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                const target = document.getElementById("projects");
                if (window.lenis && target) window.lenis.scrollTo(target, { offset: -80 });
                else target?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              View My Work <span aria-hidden="true">-&gt;</span>
            </MatrixButton>
            <MatrixButton
              as="a"
              variant="outline"
              href={resumeHref}
              target={resumeExternal ? "_blank" : undefined}
              rel={resumeExternal ? "noreferrer" : undefined}
            >
              Download CV <span aria-hidden="true">-&gt;</span>
            </MatrixButton>
          </div>


        </div>

        <div className="hero-visual reveal" style={{ "--delay": "180ms" }} aria-hidden="true">
          <svg className="visual-svg" viewBox="0 0 620 420" xmlns="http://www.w3.org/2000/svg" role="presentation">
            <defs>
              <radialGradient id="radarAmbient" cx="50%" cy="50%" r="55%">
                <stop offset="0%" stopColor="#B8FF3C" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#B8FF3C" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#D6FF7A" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#B8FF3C" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="polyFill" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#B8FF3C" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#B8FF3C" stopOpacity="0.04" />
              </linearGradient>
              <filter id="softGlow">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="lineGlow">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <ellipse cx="310" cy="214" rx="220" ry="170" fill="url(#radarAmbient)" />

            <g stroke="#F2F5F2" fill="none">
              <circle cx="310" cy="210" r="158" strokeOpacity="0.07" />
              <circle cx="310" cy="210" r="126" strokeOpacity="0.06" strokeDasharray="3 7" />
              <circle cx="310" cy="210" r="95" strokeOpacity="0.07" />
              <circle cx="310" cy="210" r="63" strokeOpacity="0.06" strokeDasharray="3 7" />
              <circle cx="310" cy="210" r="32" strokeOpacity="0.08" />
            </g>

            <g stroke="#F2F5F2" strokeOpacity="0.1" strokeWidth="1">
              <line x1="310" y1="52" x2="310" y2="368" />
              <line x1="447" y1="131" x2="173" y2="289" />
              <line x1="447" y1="289" x2="173" y2="131" />
            </g>

            <g stroke="#B8FF3C" strokeOpacity="0.22" strokeWidth="1" fill="none">
              <polygon points="310,52 447,131 447,289 310,368 173,289 173,131" />
              <polygon points="310,84 412,151 412,269 310,336 208,269 208,151" />
              <polygon points="310,115 378,171 378,249 310,305 242,249 242,171" />
              <polygon points="310,147 344,190 344,230 310,273 276,230 276,190" />
            </g>

            <g className="radar-breathe">
              <polygon
                points="310,70 425,144 412,269 310,320 192,278 201,147"
                fill="url(#polyFill)"
                stroke="#B8FF3C"
                strokeOpacity="0.95"
                strokeWidth="1.8"
                strokeLinejoin="round"
                filter="url(#lineGlow)"
              />
              <polygon
                points="310,70 425,144 412,269 310,320 192,278 201,147"
                fill="none"
                stroke="#D6FF7A"
                strokeOpacity="0.35"
                strokeWidth="1"
                strokeLinejoin="round"
              />
            </g>

            <circle cx="310" cy="210" r="110" fill="none" stroke="#B8FF3C" strokeOpacity="0.12" strokeWidth="1" strokeDasharray="10 18" />

            <g fill="#B8FF3C">
              <g className="radar-blip"><circle cx="310" cy="70" r="8" fillOpacity="0.08" /><circle cx="310" cy="70" r="3.5" fillOpacity="1" /></g>
              <g className="radar-blip radar-blip-d1"><circle cx="425" cy="144" r="8" fillOpacity="0.08" /><circle cx="425" cy="144" r="3.5" fillOpacity="1" /></g>
              <g className="radar-blip radar-blip-d2"><circle cx="412" cy="269" r="8" fillOpacity="0.08" /><circle cx="412" cy="269" r="3.5" fillOpacity="1" /></g>
              <g className="radar-blip radar-blip-d3"><circle cx="310" cy="320" r="8" fillOpacity="0.08" /><circle cx="310" cy="320" r="3.5" fillOpacity="1" /></g>
              <g className="radar-blip radar-blip-d4"><circle cx="192" cy="278" r="8" fillOpacity="0.08" /><circle cx="192" cy="278" r="3.5" fillOpacity="1" /></g>
              <g className="radar-blip radar-blip-d5"><circle cx="201" cy="147" r="8" fillOpacity="0.08" /><circle cx="201" cy="147" r="3.5" fillOpacity="1" /></g>
            </g>

            <g fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#9AA3A0" letterSpacing="1.2">
              <text x="310" y="34" textAnchor="middle" fill="#F2F5F2">AI SYSTEMS</text>
              <text x="468" y="126" textAnchor="start">LLM / RAG</text>
              <text x="468" y="302" textAnchor="start">AGENTIC AI</text>
              <text x="310" y="392" textAnchor="middle">BACKEND</text>
              <text x="152" y="302" textAnchor="end">FRONTEND</text>
              <text x="152" y="126" textAnchor="end">RESEARCH</text>
            </g>

            <g filter="url(#softGlow)">
              <circle cx="310" cy="210" r="30" fill="#0B0D0F" stroke="#B8FF3C" strokeOpacity="0.85" strokeWidth="1.2" />
              <circle cx="310" cy="210" r="22" fill="url(#coreGlow)" className="pulse" />
              <circle cx="310" cy="210" r="4" fill="#B8FF3C" />
              <circle cx="310" cy="210" r="38" fill="none" stroke="#B8FF3C" strokeOpacity="0.18" strokeWidth="1" strokeDasharray="2 6" />
            </g>
            <text x="310" y="206" textAnchor="middle" fill="#F2F5F2" fontSize="9" fontFamily="IBM Plex Mono, monospace" letterSpacing="2">CORE</text>
            <text x="310" y="221" textAnchor="middle" fill="#B8FF3C" fontSize="7" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.5">ENGINE</text>
          </svg>
        </div>
      </div>

      <div className="scroll-cue">
        <span className="line" />
        <span>Scroll</span>
      </div>
    </section>
  );
}