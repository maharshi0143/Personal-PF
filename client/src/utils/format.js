export function formatRange(start, end, isCurrent) {
  const fmt = (v) => {
    if (!v) return "";
    const [y, m] = String(v).split("-");
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    if (!m) return y;
    return `${months[Math.max(0, parseInt(m, 10) - 1)]} ${y}`;
  };
  const s = fmt(start);
  const e = isCurrent ? "Present" : fmt(end);
  if (!s && !e) return "";
  if (!s) return e;
  return `${s} — ${e}`;
}
