// Input validation for try-on requests. Rejects missing images and enforces a
// max size on base64 payloads (the express.json limit is the hard backstop;
// this gives a clean 400 with a useful message before we ever call FASHN).

// Max decoded-ish size we accept per base64 image. Base64 inflates bytes ~33%,
// so a ~10MB image is ~13.5MB of base64 string. We cap the string length.
const MAX_BASE64_CHARS = 14_000_000; // ~10.5 MB original image

function isHttpUrl(value) {
  return /^https?:\/\//i.test(value);
}

function isDataUri(value) {
  return /^data:image\/[a-zA-Z0-9.+-]+;base64,/.test(value);
}

// An image input is valid if it's a public http(s) URL OR a base64 image data URI.
function validateImageField(value, fieldName, errors) {
  if (typeof value !== "string" || value.trim() === "") {
    errors.push(`"${fieldName}" is required.`);
    return;
  }
  if (isHttpUrl(value)) return;
  if (isDataUri(value)) {
    if (value.length > MAX_BASE64_CHARS) {
      errors.push(`"${fieldName}" is too large. Max ~10MB per image.`);
    }
    return;
  }
  errors.push(`"${fieldName}" must be a public http(s) URL or a base64 image data URI.`);
}

export default function validateImages(req, res, next) {
  const { model_image, garment_image } = req.body ?? {};
  const errors = [];
  validateImageField(model_image, "model_image", errors);
  validateImageField(garment_image, "garment_image", errors);

  if (errors.length) {
    return res.status(400).json({ error: "Invalid input.", details: errors });
  }
  next();
}
