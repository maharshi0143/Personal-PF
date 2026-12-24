export function errorHandler(err, req, res, next) {
  console.error(err);
  if (res.headersSent) return next(err);
  const status = Number(err.status) || 500;
  const message = status >= 500 ? "Internal server error" : err.message || "Request failed";
  res.status(status).json({ error: message });
}
