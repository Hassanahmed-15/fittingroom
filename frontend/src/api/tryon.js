// Frontend client for the FASHN try-on backend.
//
// Base URL comes from VITE_API_URL (set in .env), defaulting to the local
// backend. In production, set VITE_API_URL to your deployed backend origin.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

// Convert any same-origin image path/URL (e.g. a /public product asset like
// "/assets/products/x.png") into a base64 data URI.
//
// We do this because FASHN's servers can't fetch our local/dev URLs — they
// need a public URL or base64. The user's uploaded photo is already a data URI
// (FileReader.readAsDataURL); product images are local paths, so we inline them.
export async function toDataUri(src) {
  // Already a data URI — nothing to do.
  if (typeof src === "string" && src.startsWith("data:")) return src;

  const res = await fetch(src);
  if (!res.ok) throw new Error(`Could not load garment image (${res.status}).`);
  const blob = await res.blob();
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Failed to read garment image."));
    reader.readAsDataURL(blob);
  });
}

/**
 * Run a virtual try-on.
 * @param {string} modelImage   - person photo (base64 data URI or public URL)
 * @param {string} garmentImage - garment image (path/URL/data URI)
 * @returns {Promise<string>} the generated result image URL
 */
export async function requestTryOn({
  modelImage,
  garmentImage,
  category = "auto",
  garmentPhotoType = "auto",
  mode = "balanced",
}) {
  const garment = await toDataUri(garmentImage);

  const res = await fetch(`${API_URL}/api/tryon`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model_image: modelImage,
      garment_image: garment,
      category,
      garment_photo_type: garmentPhotoType,
      mode,
    }),
  });

  let data;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const message = data?.error || `Try-on failed (HTTP ${res.status}).`;
    const details = Array.isArray(data?.details) ? ` ${data.details.join(" ")}` : "";
    throw new Error(message + details);
  }

  if (!data?.imageUrl) throw new Error("Backend returned no image URL.");
  return data.imageUrl;
}
