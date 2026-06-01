// Structured request logging: method, path, status, duration.
// Never logs request bodies — those carry base64 image data and must stay out
// of logs (size + privacy). The API key is never in a body or URL, so it's safe.
export function requestLogger(req, res, start = process.hrtime.bigint()) {
  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    const line = {
      ts: new Date().toISOString(),
      method: req.method,
      path: req.originalUrl.split("?")[0],
      status: res.statusCode,
      durationMs: Math.round(durationMs),
    };
    console.log(JSON.stringify(line));
  });
  return res;
}

// Express-shaped wrapper.
export default function logger(req, res, next) {
  const start = process.hrtime.bigint();
  requestLogger(req, res, start);
  next();
}
