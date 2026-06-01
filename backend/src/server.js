import "dotenv/config";
import express from "express";
import cors from "cors";
import logger from "./middleware/logger.js";
import errorHandler from "./middleware/errorHandler.js";
import tryonRouter from "./routes/tryon.js";

const app = express();
const PORT = process.env.PORT || 3000;

// --- CORS -------------------------------------------------------------------
// Allow the Vite dev origin plus any configured production origin(s).
// ALLOWED_ORIGIN is a comma-separated list.
const allowedOrigins = (process.env.ALLOWED_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser clients (curl, server-to-server) with no Origin header.
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
  })
);

// --- Body parsing -----------------------------------------------------------
// Generous limit because base64 images are large; validateImages enforces the
// real per-image cap, and errorHandler maps "entity.too.large" -> 413.
app.use(express.json({ limit: "30mb" }));

// --- Logging ----------------------------------------------------------------
app.use(logger);

// --- Routes -----------------------------------------------------------------
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

app.use("/api", tryonRouter);

// 404 for anything else under the API.
app.use((req, res) => {
  res.status(404).json({ error: "Not found." });
});

// --- Centralized error handling (must be last) ------------------------------
app.use(errorHandler);

app.listen(PORT, () => {
  if (!process.env.FASHN_API_KEY) {
    console.warn(
      "[warn] FASHN_API_KEY is not set. Copy .env.example to .env and add your key."
    );
  }
  console.log(`FASHN try-on backend listening on http://localhost:${PORT}`);
  console.log(`Allowed CORS origins: ${allowedOrigins.join(", ")}`);
});

export default app;
