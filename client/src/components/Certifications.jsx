import { ExternalIcon } from "./icons.jsx";

export default function Certifications({ items = [] }) {
  return (
    <section className="section" id="certifications">
      <div className="container">
        <div className="section-label reveal">
          <span className="idx">06 /</span>
          <span className="dot" />
          <span>Certifications</span>
        </div>
        <h2 className="section-title reveal">
          <span className="title-mask"><span className="title-inner">Credentials & <span className="lime">Learning.</span></span></span>
        </h2>
        <p className="section-lead reveal" style={{ "--delay": "80ms" }}>
          Professional certifications and course credentials.
        </p>

        {items.length === 0 ? (
          <div className="empty-state reveal" style={{ "--delay": "120ms" }}>
            <div>
              <h3 className="empty-title">Certifications coming soon.</h3>
              <p className="empty-text">
                Professional credentials and certifications will appear here soon.
              </p>
            </div>
          </div>
        ) : (
          <div className="certs-grid">
            {items.map((c, i) => (
              <article className="cert-card reveal" key={c.id || i} style={{ "--delay": `${i * 80}ms` }}>
                <div>
                  <h3 className="cert-title">{c.title}</h3>
                  {c.issuer ? <div className="cert-issuer">{c.issuer}</div> : null}
                </div>
                {c.credential_url ? (
                  <a className="cert-link" href={c.credential_url} target="_blank" rel="noreferrer">
                    View Credential <ExternalIcon />
                  </a>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
