# FittingRoom Backend — FASHN Virtual Try-On API

A small Node + Express (ES modules) backend that wraps the [FASHN](https://fashn.ai)
virtual try-on API. It keeps your `FASHN_API_KEY` server-side, handles FASHN's
two-step async flow (submit → poll), caches identical requests, rate-limits to
control cost, and returns a result image URL to the frontend.

> Requires **Node >= 18** (uses the built-in global `fetch` — no extra HTTP libs).

## How it works

FASHN is a two-step async API (base URL `https://api.fashn.ai/v1`):

1. **Submit** — `POST /v1/run` with `Authorization: Bearer <key>` and
   `{ model_name: "tryon-v1.6", inputs: { model_image, garment_image } }` → returns a prediction `id`.
2. **Poll** — `GET /v1/status/<id>` every ~1.5s until `status === "completed"`
   (read the image URL from `output[0]`) or `failed`/`error`. Hard timeout ~60s.

`model_image` and `garment_image` may be **public URLs** or **base64 data URIs**.
The frontend sends base64 data URIs (the user's uploaded photo, and the product
image inlined client-side), so FASHN never needs to reach your dev server.

## Endpoints

| Method | Path | Description |
|---|---|---|
| `GET`  | `/api/health` | Health check. |
| `POST` | `/api/tryon` | **Primary.** Body `{ model_image, garment_image }`. Submits + polls to completion, returns `{ imageUrl, cached }`. |
| `POST` | `/api/tryon/start` | Async mode. Returns `{ id }` immediately. |
| `GET`  | `/api/tryon/status/:id` | Proxies FASHN status → `{ status, imageUrl?, error? }`. |

The frontend is wired to **`POST /api/tryon`** (long-poll). The `start`/`status`
pair is provided for clients that prefer to poll themselves.

### Error responses

JSON `{ "error": "..." }` with appropriate status codes:
`400` invalid input · `413` payload too large · `429` rate limited ·
`502` FASHN upstream failure · `504` FASHN timeout · `500` unexpected.

## Setup

```bash
cd backend
npm install
cp .env.example .env      # then edit .env and add your FASHN_API_KEY
```

`.env` keys:

| Var | Default | Notes |
|---|---|---|
| `FASHN_API_KEY` | — | **Required.** Server-only; never sent to the client or logged. |
| `PORT` | `3000` | Port to listen on. |
| `ALLOWED_ORIGIN` | `http://localhost:5173` | Comma-separated allowed CORS origins. Add your prod frontend origin. |

## Run

```bash
npm run dev    # auto-restart on changes (node --watch)
# or
npm start      # plain start
```

You should see:

```
FASHN try-on backend listening on http://localhost:3000
Allowed CORS origins: http://localhost:5173
```

## Test directly with curl

Health:

```bash
curl http://localhost:3000/api/health
```

Try-on with **public image URLs** (quickest way to confirm FASHN works before
touching the UI — uses FASHN's own sample-style inputs; swap in your own URLs):

```bash
curl -X POST http://localhost:3000/api/tryon \
  -H "Content-Type: application/json" \
  -d '{
    "model_image": "https://fashn-public-assets.s3.amazonaws.com/model.jpg",
    "garment_image": "https://fashn-public-assets.s3.amazonaws.com/garment.jpg"
  }'
```

> Replace the two URLs with any public person photo + garment image you have.
> Expect a ~5–17s wait, then `{ "imageUrl": "https://...", "cached": false }`.

### Smoke test

With the backend running (and `FASHN_API_KEY` set), run:

```bash
npm run smoke
```

It POSTs a known-good public person + garment image to `/api/tryon` twice,
prints each result `imageUrl` and `cached` flag, confirms the second call is a
near-instant cache hit, and exits non-zero with a clear message if either call
fails or times out. The script needs no API key of its own — it relies on the
running backend. Override the defaults with CLI args:

```bash
npm run smoke -- <model_image_url> <garment_image_url>
```

## Notes / TODOs

- **Cache** is in-memory (keyed by a hash of the two images) and **resets on
  restart**. Move to Redis for durability / multi-instance — see `src/services/fashn.js`.
- **Image storage**: v1 returns FASHN's URLs directly (they persist ~72h). To
  keep results longer, persist to S3/R2 and return that URL — see the `TODO`
  in `runTryOn()` in `src/services/fashn.js`.
- No database, no cloud storage by design — kept lean for v1.

## Structure

```
backend/
├── src/
│   ├── server.js                 # app + middleware wiring
│   ├── routes/tryon.js           # endpoints + rate limiting
│   ├── services/fashn.js         # FASHN calls, polling, in-memory cache
│   └── middleware/
│       ├── logger.js             # structured request logs (redacts bodies)
│       ├── validateImages.js     # input validation + size cap
│       └── errorHandler.js       # centralized errors, no key/stack leaks
├── .env.example
└── package.json
```
