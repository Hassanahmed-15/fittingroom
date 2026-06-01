// Smoke test for the FASHN try-on backend.
//
// Hits POST /api/tryon twice with a known-good public person + garment image:
//   1) first call exercises the full FASHN submit->poll flow
//   2) second call should hit the in-memory cache and return ~instantly
//
// It prints the result image URL and the `cached` flag for each call, and
// exits non-zero with a clear message if either call fails or times out.
//
// This script needs NO API key — it relies on the already-running backend
// having FASHN_API_KEY set in its own environment.
//
// Usage:
//   node scripts/smoke-test.js [modelImageUrl] [garmentImageUrl]
//   API_URL=http://localhost:3000 node scripts/smoke-test.js
//   npm run smoke

const API_URL = process.env.API_URL || "http://localhost:3000";

// Defaults: FASHN's own public sample images (a model photo + a t-shirt),
// the pair used in their API examples. Override via CLI args.
const DEFAULT_MODEL_IMAGE =
  "https://v3.fal.media/files/panda/jRavCEb1D4OpZBjZKxaH7_image_2024-12-08_18-37-27%20Large.jpeg";
const DEFAULT_GARMENT_IMAGE =
  "https://v3.fal.media/files/elephant/qXMQpeM6fVOlg7bZs0dEh_fashn-tshirt-2.png";

const [, , modelArg, garmentArg] = process.argv;
const modelImage = modelArg || DEFAULT_MODEL_IMAGE;
const garmentImage = garmentArg || DEFAULT_GARMENT_IMAGE;

// Generous client timeout: the backend polls FASHN up to ~60s, so allow margin.
const REQUEST_TIMEOUT_MS = 75_000;

function fail(message) {
  console.error(`\n✗ SMOKE TEST FAILED: ${message}`);
  process.exit(1);
}

async function callTryOn(label) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const startedAt = process.hrtime.bigint();

  let res;
  try {
    res = await fetch(`${API_URL}/api/tryon`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model_image: modelImage, garment_image: garmentImage }),
      signal: controller.signal,
    });
  } catch (err) {
    if (err.name === "AbortError") {
      fail(`${label}: request timed out after ${REQUEST_TIMEOUT_MS / 1000}s.`);
    }
    fail(`${label}: could not reach backend at ${API_URL} (${err.message}). Is it running?`);
  } finally {
    clearTimeout(timer);
  }

  const elapsedMs = Math.round(Number(process.hrtime.bigint() - startedAt) / 1e6);

  let data;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const detail = data?.error || `HTTP ${res.status}`;
    const extra = Array.isArray(data?.details) ? ` ${data.details.join(" ")}` : "";
    fail(`${label}: backend returned ${res.status} — ${detail}${extra}`);
  }

  if (!data?.imageUrl) {
    fail(`${label}: response had no imageUrl. Got: ${JSON.stringify(data)}`);
  }

  console.log(`  ${label}: ${elapsedMs}ms  cached=${Boolean(data.cached)}`);
  console.log(`    imageUrl: ${data.imageUrl}`);
  return { ...data, elapsedMs };
}

async function main() {
  console.log(`Backend:  ${API_URL}`);
  console.log(`Model:    ${modelImage}`);
  console.log(`Garment:  ${garmentImage}\n`);

  // 0) Quick health check for a friendlier failure if the backend is down.
  try {
    const health = await fetch(`${API_URL}/api/health`);
    if (!health.ok) fail(`health check returned HTTP ${health.status}.`);
  } catch (err) {
    fail(`backend not reachable at ${API_URL} (${err.message}). Start it with: npm run dev`);
  }

  console.log("First call (expect a full FASHN run, 5-17s typical):");
  const first = await callTryOn("call #1");

  console.log("\nSecond call (expect cache hit, near-instant):");
  const second = await callTryOn("call #2");

  // Validate the cache actually kicked in on the repeat request.
  if (!second.cached) {
    fail("second call was not served from cache (cached=false). Cache may be broken.");
  }
  if (second.imageUrl !== first.imageUrl) {
    fail("cached result URL did not match the first call's URL.");
  }

  console.log(
    `\n✓ SMOKE TEST PASSED — first ${first.elapsedMs}ms, cached ${second.elapsedMs}ms.`
  );
  process.exit(0);
}

main();
