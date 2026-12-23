import { useEffect, useState } from "react";
import GlyphMatrix from "./ui/GlyphMatrix.jsx";

export default function Loader({ onDone }) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState("loading"); // loading | exiting | done
  const reduceMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (reduceMotion) {
      setProgress(100);
      const t = setTimeout(() => {
        setPhase("exiting");
        setTimeout(() => { setPhase("done"); onDone?.(); }, 220);
      }, 250);
      return () => clearTimeout(t);
    }

    const start = performance.now();
    const minDuration = 2900;
    let raf = 0;
    let finished = false;
    let exitTimer = 0;
    let doneTimer = 0;

    const finish = () => {
      if (finished) return;
      finished = true;
      setProgress(100);
      exitTimer = window.setTimeout(() => {
        setPhase("exiting");
        doneTimer = window.setTimeout(() => {
          setPhase("done");
          onDone?.();
        }, 850);
      }, 220);
    };

    const tick = (now) => {
      const t = Math.min((now - start) / minDuration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = Math.min(99, Math.round(eased * 100));
      setProgress((p) => (value > p ? value : p));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        const waitLoad = () => {
          if (document.readyState === "complete") finish();
          else window.addEventListener("load", finish, { once: true });
        };
        waitLoad();
      }
    };

    raf = requestAnimationFrame(tick);
    const fallback = window.setTimeout(finish, 3500);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
      window.clearTimeout(fallback);
      window.removeEventListener("load", finish);
    };
  }, [onDone, reduceMotion]);

  if (phase === "done") return null;

  return (
    <div className={`loader ${phase === "exiting" ? "is-exiting" : ""}`} aria-hidden={phase === "exiting"} aria-label="Loading portfolio">
      <div className="loader-bg" aria-hidden="true">
        <GlyphMatrix
          glyphs="01·+*/<>[]{}AI"
          cellSize={18}
          mutationRate={0.03}
          interval={120}
          fadeBottom={0.15}
          color="rgba(184,255,60,0.28)"
        />
        <div className="loader-vignette" />
      </div>

      <div className="loader-center">
        <div className="loader-mark">
          <img src="/logo.webp" alt="" className="loader-logo" />
        </div>

        <div className="loader-eyebrow">
          <span className="loader-line" />
          <span>AI ENGINEER • SOFTWARE DEVELOPER • RESEARCH</span>
          <span className="loader-line" />
        </div>

        <h1 className="loader-name" aria-label="Maharshi Denuvakonda">
          <span className="loader-name-mask">
            <span className="loader-name-inner">MAHARSHI</span>
          </span>
          <span className="loader-name-mask">
            <span className="loader-name-inner loader-name-accent">DENUVAKONDA</span>
          </span>
        </h1>

        <p className="loader-sub">INITIALIZING INTELLIGENT SYSTEMS</p>

        <div className="loader-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
          <div className="loader-track">
            <div className="loader-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="loader-meta">
            <span className="loader-status">
              <span className="loader-dot" />
              {progress < 100 ? "LOADING" : "READY"}
            </span>
            <span className="loader-percent">{String(progress).padStart(2, "0")}%</span>
          </div>
        </div>
      </div>

      <div className="loader-corner loader-corner-tl" aria-hidden="true" />
      <div className="loader-corner loader-corner-br" aria-hidden="true" />
    </div>
  );
}
