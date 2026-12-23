import { formatRange } from "../utils/format.js";

export default function Experience({ items = [] }) {
  return (
    <section className="section" id="experience">
      <div className="container">
        <div className="section-label reveal">
          <span className="idx">02 /</span>
          <span className="dot" />
          <span>Experience</span>
        </div>
        <h2 className="section-title reveal">
          <span className="title-mask"><span className="title-inner">Where research meets <span className="lime">real systems.</span></span></span>
        </h2>
        <p className="section-lead reveal" style={{ "--delay": "80ms" }}>
          Building intelligent products and reasoning systems across research and production environments.
        </p>

        <div className="timeline">
          {items.map((item, i) => (
            <article className="timeline-item reveal" key={item.id || i} style={{ "--delay": `${i * 100}ms` }}>
              <div className="timeline-meta">
                <div className="timeline-date">{formatRange(item.start_date, item.end_date, item.is_current)}</div>
                {item.location ? <div className="timeline-location">{item.location}</div> : null}
              </div>

              <div className="timeline-rail" aria-hidden="true">
                <span className="timeline-dot" />
              </div>

              <div className="timeline-card">
                <div className="card-top">
                  <div>
                    <h3 className="role">{item.role}</h3>
                    <div className="company">{item.company}</div>
                  </div>
                  {item.is_current ? <span className="badge">Present</span> : null}
                </div>

                {Array.isArray(item.highlights) && item.highlights.length > 0 && (
                  <ul className="bullets">
                    {item.highlights.map((h, idx) => (
                      <li key={idx}>{h}</li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
