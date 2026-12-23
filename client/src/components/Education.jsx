import { formatRange } from "../utils/format.js";

export default function Education({ items = [] }) {
  return (
    <section className="section" id="education">
      <div className="container">
        <div className="section-label reveal">
          <span className="idx">05 /</span>
          <span className="dot" />
          <span>Education</span>
        </div>
        <h2 className="section-title reveal">
          <span className="title-mask"><span className="title-inner">Foundation in <span className="lime">AI & Engineering.</span></span></span>
        </h2>

        <div className="edu-grid">
          {items.map((ed, i) => (
            <article className="edu-card reveal" key={ed.id || i} style={{ "--delay": `${i * 100}ms` }}>
              <div>
                <h3 className="edu-degree">{ed.degree}</h3>
                <div className="edu-school">{ed.institution}</div>
                {ed.field ? <div className="edu-field">{ed.field}</div> : null}
              </div>
              <div className="edu-date">{formatRange(ed.start_date, ed.end_date, false)}</div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
