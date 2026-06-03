import { Router } from "express";
import rateLimit from "express-rate-limit";
import validateImages from "../middleware/validateImages.js";
import { runTryOn, submitPrediction, getStatus } from "../services/fashn.js";

const router = Router();

// Rate limit the (billable) try-on endpoints to prevent runaway cost / abuse.
// 20 requests / 15 min per IP. Tune via env in a real deployment.
const tryonLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many try-on requests. Please slow down and try again shortly." },
});

// Wrap async handlers so rejected promises reach the error middleware.
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function getApiKey() {
  const apiKey = process.env.FASHN_API_KEY;
  if (!apiKey) {
    // Configuration error — surfaced as 500 by the error handler, never leaks the value.
    const err = new Error("Server is missing FASHN_API_KEY configuration.");
    throw err;
  }
  return apiKey;
}

function getTryOnOptions(body) {
  const { category, garment_photo_type, mode } = body;
  return Object.fromEntries(
    Object.entries({ category, garment_photo_type, mode }).filter(([, value]) => value)
  );
}

// --- Primary: synchronous long-poll -----------------------------------------
// POST /api/tryon
// Body: { model_image, garment_image }  (URLs or base64 data URIs)
// Submits to FASHN, polls to completion, returns the result image URL.
router.post(
  "/tryon",
  tryonLimiter,
  validateImages,
  asyncHandler(async (req, res) => {
    const apiKey = getApiKey();
    const { model_image, garment_image } = req.body;
    const { imageUrl, cached } = await runTryOn({
      apiKey,
      modelImage: model_image,
      garmentImage: garment_image,
      options: getTryOnOptions(req.body),
    });
    res.json({ imageUrl, cached });
  })
);

// --- Optional: async mode ----------------------------------------------------
// POST /api/tryon/start -> { id }  (returns immediately)
router.post(
  "/tryon/start",
  tryonLimiter,
  validateImages,
  asyncHandler(async (req, res) => {
    const apiKey = getApiKey();
    const { model_image, garment_image } = req.body;
    const id = await submitPrediction({
      apiKey,
      modelImage: model_image,
      garmentImage: garment_image,
      options: getTryOnOptions(req.body),
    });
    res.json({ id });
  })
);

// GET /api/tryon/status/:id -> proxies FASHN status in a normalized shape.
// { status, imageUrl?, error? }
router.get(
  "/tryon/status/:id",
  asyncHandler(async (req, res) => {
    const apiKey = getApiKey();
    const data = await getStatus({ apiKey, id: req.params.id });
    const status = data?.status ?? "unknown";

    if (status === "completed") {
      const imageUrl = Array.isArray(data.output) ? data.output[0] : undefined;
      return res.json({ status, imageUrl });
    }
    if (status === "failed" || status === "error") {
      const e = data?.error;
      const message = typeof e === "string" ? e : e?.message || "FASHN prediction failed.";
      return res.json({ status, error: message });
    }
    return res.json({ status });
  })
);

export default router;
