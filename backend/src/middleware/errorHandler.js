import { FashnError } from "../services/fashn.js";

// Centralized error handler. Maps known errors to clean JSON + status codes.
// Never leaks the API key or stack traces to the client; stacks go to the
// server log only.
export default function errorHandler(err, req, res, _next) {
  // Body-parser payload-too-large (from express.json limit).
  if (err?.type === "entity.too.large") {
    return res.status(413).json({ error: "Payload too large. Reduce image size." });
  }

  // Malformed JSON body.
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON body." });
  }

  if (err instanceof FashnError) {
    // Log full detail server-side (incl. cause) but only send the message.
    console.error(JSON.stringify({
      ts: new Date().toISOString(),
      level: "error",
      kind: "FashnError",
      status: err.status,
      message: err.message,
      cause: err.cause?.message,
    }));
    return res.status(err.status).json({ error: err.message });
  }

  // Unknown / unexpected error: log the stack, return a generic message.
  console.error(JSON.stringify({
    ts: new Date().toISOString(),
    level: "error",
    kind: "Unhandled",
    message: err?.message,
  }));
  if (err?.stack) console.error(err.stack);

  res.status(500).json({ error: "Internal server error." });
}
