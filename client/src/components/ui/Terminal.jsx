export default function Terminal({ title = "about.sh", children, className = "" }) {
  return (
    <div className={`terminal ${className}`.trim()}>
      <div className="terminal-header">
        <div className="terminal-dots" aria-hidden="true">
          <span className="terminal-dot red" />
          <span className="terminal-dot yellow" />
          <span className="terminal-dot green" />
        </div>
        <div className="terminal-title">{title}</div>
        <div className="terminal-header-spacer" aria-hidden="true" />
      </div>
      <div className="terminal-body">{children}</div>
    </div>
  );
}
