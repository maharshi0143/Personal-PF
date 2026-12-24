import { useEffect, useRef, useState } from "react";


const iconMap = {
  python: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg",
  pytorch: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/pytorch/pytorch-original.svg",
  tensorflow: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tensorflow/tensorflow-original.svg",
  deeplearning: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/keras/keras-original.svg",
  llm: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/huggingface/huggingface-original.svg",
  langchain: "https://cdn.simpleicons.org/langchain/B8FF3C",
  agentic: "https://cdn.simpleicons.org/probot/B8FF3C",
  faiss: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/elasticsearch/elasticsearch-original.svg",
  html: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg",
  css: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg",
  javascript: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg",
  postgresql: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postgresql/postgresql-original.svg",
  express: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/express/express-original.svg",
  react: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg",
  nodejs: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg",
  fastapi: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/fastapi/fastapi-original.svg",
  git: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/git/git-original.svg",
  github: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/github/github-original.svg",
  docker: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/docker/docker-original.svg",
};

function SkillIcon({ iconKey, name }) {
  const [failed, setFailed] = useState(false);
  const src = iconMap[iconKey];
  const initials = String(name || "")
    .split(/[\s/]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  if (!src || failed) {
    return (
      <div className="skill-icon">
        <span className="fallback">{initials}</span>
      </div>
    );
  }

  return (
    <div className="skill-icon">
      <img
        src={src}
        alt=""
        loading="lazy"
        onError={() => setFailed(true)}
        style={
          iconKey === "express" || iconKey === "github"
            ? { filter: "invert(1) brightness(1.8)" }
            : undefined
        }
      />
    </div>
  );
}

function Row({ items, reverse = false, label }) {
  const wrapRef = useRef(null);
  const groupRef = useRef(null);
  const [duration, setDuration] = useState(24);
  const [shift, setShift] = useState(0);
  const [short, setShort] = useState(false);

  useEffect(() => {
    const measure = () => {
      const wrap = wrapRef.current;
      const group = groupRef.current;
      if (!wrap || !group || items.length === 0) return;

      const groupWidth = group.scrollWidth || group.getBoundingClientRect().width;
      if (!groupWidth) return;

      const gap = 16; // must match --marquee-gap
      const fits = groupWidth <= wrap.clientWidth;
      setShort(fits);
      if (fits) {
        const drift = Math.min(48, Math.max(16, wrap.clientWidth - groupWidth));
        setShift(drift);
        setDuration(Math.max(8, Math.round(drift / 14)));
      } else {
        const distance = groupWidth + gap;
        setShift(distance);
        // ~42px/sec for smooth, readable motion
        setDuration(Math.max(12, Math.round(distance / 42)));
      }
    };

    const raf = requestAnimationFrame(measure);
    const ro = new ResizeObserver(() => requestAnimationFrame(measure));
    if (wrapRef.current) ro.observe(wrapRef.current);
    if (groupRef.current) ro.observe(groupRef.current);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [items]);

  return (
    <div className="marquee" aria-label={`${label} skills`} ref={wrapRef}>
      <div
        className={`marquee-track ${reverse ? "reverse" : ""} ${short ? "is-pingpong" : "is-animated"}`}
        style={{
          "--marquee-duration": `${duration}s`,
          "--marquee-shift": `-${shift}px`,
        }}
      >
        {(short ? [0] : [0, 1]).map((copy) => (
          <div
            className="marquee-group"
            key={copy}
            aria-hidden={copy === 1}
            ref={copy === 0 ? groupRef : undefined}
          >
            {items.map((s, i) => (
              <div className="skill-pill" key={`${copy}-${s.id || s.icon_key || s.name}-${i}`}>
                <SkillIcon iconKey={s.icon_key} name={s.name} />
                <div>
                  <div className="skill-name">{s.name}</div>
                  <div className="skill-cat">{s.category}</div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function normalizeSkillName(name) {
  return String(name || "").trim().replace(/\s+/g, " ").toLowerCase();
}

export default function Skills({ items = [] }) {
  const groups = items.reduce((acc, s) => {
    if (s?.is_visible === false) return acc;
    const k = s.category || "General";
    const nameKey = normalizeSkillName(s.name);
    (acc[k] = acc[k] || []);
    // Deduplicate same skill name within a category (prevents real duplicates)
    if (!acc[k].some((x) => normalizeSkillName(x.name) === nameKey)) {
      acc[k].push(s);
    }
    return acc;
  }, {});
  const order = ["AI / ML", "Web / PERN", "Tools"];
  const keys = [...order.filter((k) => groups[k]), ...Object.keys(groups).filter((k) => !order.includes(k))];

  return (
    <section className="section" id="skills">
      <div className="container">
        <div className="section-label reveal">
          <span className="idx">04 /</span>
          <span className="dot" />
          <span>Skills</span>
        </div>
        <h2 className="section-title reveal">
          <span className="title-mask"><span className="title-inner">The stack behind <span className="lime">the systems.</span></span></span>
        </h2>
        <p className="section-lead reveal" style={{ "--delay": "80ms" }}>
          From AI models and intelligent workflows to production-grade web systems.
        </p>

        <div className="skills-wrap">
          {keys.map((k, idx) => (
            <div key={k} className="reveal" style={{ "--delay": `${idx * 100}ms` }}>
              <div className="skills-group-label">{k}</div>
              <Row items={groups[k]} reverse={idx % 2 === 1} label={k} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
