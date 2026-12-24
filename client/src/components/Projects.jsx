import { GithubIcon, ExternalIcon } from "./icons.jsx";

export default function Projects({ items = [] }) {
  const visible = items.filter((p) => p.is_visible !== false);

  return (
    <section className="section" id="projects">
      <div className="container">
        <div className="section-label reveal">
          <span className="idx">03 /</span>
          <span className="dot" />
          <span>Projects</span>
        </div>
        <h2 className="section-title reveal">
          <span className="title-mask"><span className="title-inner">Selected work. <span className="lime">Real Impact.</span></span></span>
        </h2>
        <p className="section-lead reveal" style={{ "--delay": "80ms" }}>
          A growing collection of systems, experiments, and products.
        </p>

        {visible.length === 0 ? (
          <div className="empty-state reveal" style={{ "--delay": "120ms" }}>
            <div>
              <h3 className="empty-title">Projects coming soon.</h3>
              <p className="empty-text">
                Selected projects will appear here soon.
              </p>
            </div>
          </div>
        ) : (
          <div className="projects-grid" style={{ "--project-cols": Math.min(visible.length, 3) }}>
            {visible.map((p, i) => {
              const desc = p.description || p.tagline || "";
              const tags = Array.isArray(p.tech_tags) ? p.tech_tags : Array.isArray(p.tech_stack) ? p.tech_stack : [];
              return (
                <article className="project-card reveal" key={p.id || i} style={{ "--delay": `${i * 100}ms` }}>
                  <div className="project-index">{p.featured ? "FEATURED" : "PROJECT"}</div>
                  <h3 className="project-title">{p.title}</h3>
                  {desc ? <p className="project-desc">{desc}</p> : null}
                  {tags.length > 0 && (
                    <div className="tag-row">
                      {tags.map((t) => (
                        <span className="tag" key={t}>{t}</span>
                      ))}
                    </div>
                  )}
                  {(p.github_url || p.live_url) ? (
                    <div className="project-links">
                      {p.github_url && (
                        <a className="icon-link" href={p.github_url} target="_blank" rel="noreferrer" aria-label="GitHub">
                          <GithubIcon />
                          <span>Code</span>
                        </a>
                      )}
                      {p.live_url && (
                        <a className="icon-link" href={p.live_url} target="_blank" rel="noreferrer" aria-label="Live demo">
                          <ExternalIcon />
                          <span>Live</span>
                        </a>
                      )}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
