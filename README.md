# FittingRoom — Virtual Try-On Web App

A full-stack virtual try-on app. Users upload a photo, pick a garment from the
catalog, and get back an AI-generated image of themselves wearing it — powered
by the [FASHN](https://fashn.ai) virtual try-on API.

- **Frontend** — React 19 + Vite (JavaScript), Tailwind CSS. A storefront with
  product pages and a 3-step "fitting room" flow.
- **Backend** — Node + Express (ES modules) that wraps FASHN, keeps the API key
  server-side, handles FASHN's async submit→poll flow, caches results, and
  rate-limits to control cost.

```
fittingroom/
├── frontend/     # React + Vite app  (dev: http://localhost:5173)
└── backend/      # Express API        (dev: http://localhost:3000)
```

---

## Table of contents

1. [Architecture & data flow](#architecture--data-flow)
2. [Quick start](#quick-start)
3. [Configuration](#configuration)
4. [Backend reference](#backend-reference)
5. [Frontend reference](#frontend-reference)
6. [Testing without the UI](#testing-without-the-ui)
7. [Project structure](#project-structure)
8. [Design decisions & constraints](#design-decisions--constraints)
9. [Troubleshooting](#troubleshooting)
10. [Roadmap / TODOs](#roadmap--todos)

---

## Architecture & data flow

The browser never talks to FASHN directly — the `FASHN_API_KEY` lives **only**
on the backend. The backend is a thin, safe proxy around FASHN's two-step API.

```
┌──────────────┐   POST /api/tryon         ┌──────────────┐   POST /v1/run        ┌──────────┐
│              │   { model_image,          │              │   (Bearer key)        │          │
│   Frontend   │     garment_image }       │   Backend    │  ───────────────────▶ │  FASHN   │
│  (React/Vite)│ ────────────────────────▶ │  (Express)   │   ◀── { id } ───────── │   API    │
│              │                           │              │                       │          │
│              │                           │              │   GET /v1/status/:id  │          │
│              │   { imageUrl, cached }     │              │   (poll ~1.5s, ≤60s)  │          │
│              │ ◀──────────────────────── │              │  ───────────────────▶ │          │
└──────────────┘                           └──────────────┘   ◀ completed+output  └──────────┘
```

**Step by step:**

1. In the fitting room, the user uploads a photo → it becomes a base64 data URI
   (`FileReader.readAsDataURL`).
2. On **Generate Preview**, the frontend inlines the selected product image
   (a local `/public` asset) to base64 too, then `POST`s both to `/api/tryon`.
3. The backend submits to FASHN (`POST /v1/run`), gets a prediction `id`, and
   **polls** `GET /v1/status/<id>` every ~1.5s (hard timeout ~60s).
4. On `completed`, it returns `output[0]` as `{ imageUrl }`. The frontend renders
   it. Typical end-to-end time is **5–17 seconds**.

> **Why base64?** Product images are served from the frontend's `/public` folder
> (`/assets/products/x.png`) — URLs only your dev server can reach. FASHN's
> servers can't fetch `localhost`, so the frontend inlines images as base64
> before sending. The backend also accepts plain public URLs (future CDN-ready).

---

## Quick start

> Requires **Node >= 18** (the backend uses the built-in global `fetch`).

Open two terminals.

```bash
# Terminal 1 — backend
cd backend
npm install
cp .env.example .env          # then edit .env and set FASHN_API_KEY
npm run dev                   # → http://localhost:3000
```

```bash
# Terminal 2 — frontend
cd frontend
npm install
npm run dev                   # → http://localhost:5173
```

Then open <http://localhost:5173>, go to any product → **Try it now**, upload a
photo, add measurements, and hit **Generate Preview**.

> You need a real `FASHN_API_KEY` in `backend/.env` for generation to work.
> Without it the backend still starts (and warns), but try-on requests fail.

---

## Configuration

### Backend — `backend/.env`

| Var | Default | Notes |
|---|---|---|
| `FASHN_API_KEY` | — | **Required.** Server-only. Never sent to the client or logged. |
| `PORT` | `3000` | Port the API listens on. |
| `ALLOWED_ORIGIN` | `http://localhost:5173` | Comma-separated CORS allow-list. Add your prod frontend origin. |

### Frontend — `frontend/.env`

| Var | Default | Notes |
|---|---|---|
| `VITE_API_URL` | `http://localhost:3000` | Base URL of the backend. Set to your deployed backend in prod. |

Both `.env` files are gitignored; only `.env.example` is committed in each.
**No key is hardcoded anywhere.**

---

## Backend reference

| Method | Path | Body / Params | Returns |
|---|---|---|---|
| `GET`  | `/api/health` | — | `{ status: "ok", uptime }` |
| `POST` | `/api/tryon` | `{ model_image, garment_image }` | `{ imageUrl, cached }` — **primary; wired to the UI.** Submits + polls to completion. |
| `POST` | `/api/tryon/start` | `{ model_image, garment_image }` | `{ id }` — returns immediately (async mode). |
| `GET`  | `/api/tryon/status/:id` | — | `{ status, imageUrl? , error? }` — proxies FASHN status. |

`model_image` / `garment_image` accept a **public http(s) URL** or a **base64
image data URI**.

**Error responses** are JSON `{ "error": "..." }` with proper status codes:

| Code | Meaning |
|---|---|
| `400` | Invalid input (missing/malformed image, bad JSON). |
| `413` | Payload too large (base64 image over the size cap). |
| `429` | Rate limited (20 try-on requests / 15 min per IP). |
| `502` | FASHN upstream failure (unreachable, rejected, or prediction failed). |
| `504` | FASHN prediction timed out (~60s). |
| `500` | Unexpected server error. |

**Cross-cutting behavior:** CORS allow-list, structured request logging
(method/path/status/duration — **never** logs image bodies or the key),
in-memory result cache keyed by a hash of the two images (skips re-billing
identical requests; resets on restart), and centralized error handling that
never leaks the key or stack traces to the client.

---

## Frontend reference

- **Fitting room flow** — [`frontend/src/pages/FittingRoom.jsx`](frontend/src/pages/FittingRoom.jsx):
  a 3-step wizard (Upload → Measure → Preview). Step 2's **Generate Preview**
  button calls the backend, shows a **loading state** ("…takes 5–17 seconds"),
  handles **errors** inline, and renders the generated result image.
- **API client** — [`frontend/src/api/tryon.js`](frontend/src/api/tryon.js):
  reads `VITE_API_URL`, inlines local garment assets to base64 (`toDataUri`),
  and `POST`s to `/api/tryon`, normalizing error messages.
- **Catalog** — [`frontend/src/data/products.js`](frontend/src/data/products.js):
  static product data; images live in `frontend/public/assets/products/`.

The rest of the storefront (home, products, cart, checkout, etc.) is unchanged.

---

## Testing without the UI

Confirm FASHN works end-to-end before touching the frontend.

**Health:**

```bash
curl http://localhost:3000/api/health
```

**Try-on with public image URLs** (swap in any public person photo + garment):

```bash
curl -X POST http://localhost:3000/api/tryon \
  -H "Content-Type: application/json" \
  -d '{
    "model_image": "https://example.com/your-person-photo.jpg",
    "garment_image": "https://example.com/your-garment.jpg"
  }'
# → ~5–17s → {"imageUrl":"https://...","cached":false}
```

**Async mode:**

```bash
# 1) start → get an id
curl -X POST http://localhost:3000/api/tryon/start \
  -H "Content-Type: application/json" \
  -d '{"model_image":"https://.../person.jpg","garment_image":"https://.../garment.jpg"}'
# → {"id":"<prediction-id>"}

# 2) poll status
curl http://localhost:3000/api/tryon/status/<prediction-id>
# → {"status":"processing"}  ... then  {"status":"completed","imageUrl":"https://..."}
```

---

## Project structure

```
fittingroom/
├── README.md                       # ← this file (whole-project overview)
│
├── backend/
│   ├── README.md                   # backend-specific docs
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── server.js               # app + middleware wiring, CORS, health
│       ├── routes/tryon.js         # endpoints + rate limiting
│       ├── services/fashn.js       # FASHN calls, polling, in-memory cache
│       └── middleware/
│           ├── logger.js           # structured logs (redacts bodies)
│           ├── validateImages.js   # input validation + size cap
│           └── errorHandler.js     # centralized errors, no key/stack leaks
│
└── frontend/
    ├── .env.example
    ├── index.html
    ├── vite.config.js
    ├── package.json
    ├── public/assets/products/     # product images
    └── src/
        ├── App.jsx, main.jsx
        ├── api/tryon.js            # backend client
        ├── pages/FittingRoom.jsx   # try-on flow (loading/error/result)
        ├── pages/ …                # home, products, cart, checkout, etc.
        ├── components/ , context/ , data/ , utils/
        └── index.css
```

---

## Design decisions & constraints

- **API key isolation** — the key is read from `process.env` on the backend only,
  never exposed to the client and never logged.
- **Long-poll is the wired path** — `POST /api/tryon` holds one request open and
  returns the final URL, matching the single-button UX. The `start`/`status`
  pair exists for clients that prefer to poll themselves.
- **Base64 over public hosting** — keeps local dev working with zero cloud setup;
  the backend stays URL-compatible for when product images move to a CDN.
- **Lean v1** — no database, no cloud storage. FASHN's result URLs (which persist
  ~72h) are returned directly. The in-memory cache resets on restart.

---

## Deploying the frontend to Vercel

The frontend ships with [`frontend/vercel.json`](frontend/vercel.json) (Vite
preset + SPA rewrite so client-side routes don't 404 on refresh). Because the
app lives in a subfolder, point Vercel at it:

1. **Import the repo** into Vercel (New Project → import `fittingroom`).
2. **Set Root Directory to `frontend`** (Project Settings → General → Root
   Directory). Vercel then auto-detects Vite — build `npm run build`, output
   `dist`.
3. **Add an env var** `VITE_API_URL` = your deployed backend URL
   (Project Settings → Environment Variables). Without it the app falls back to
   `http://localhost:3000`, which won't exist in production.
4. **Deploy.**

> The backend is a long-running Express server and is **not** part of the Vercel
> deploy — host it separately (Render, Railway, Fly.io, a VM, etc.), set its
> `FASHN_API_KEY` and `ALLOWED_ORIGIN` (= your Vercel domain), then put that
> backend URL in `VITE_API_URL`.

Local production preview:

```bash
cd frontend && npm run build && npm run preview
```

---

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Backend logs `FASHN_API_KEY is not set` | Copy `backend/.env.example` → `backend/.env` and set the key. |
| Try-on returns `502 UnauthorizedAccess` | The `FASHN_API_KEY` is missing/invalid. |
| Browser CORS error | Frontend origin isn't in `ALLOWED_ORIGIN`. Add it (comma-separated) and restart the backend. |
| `504` timeout | FASHN took >60s (rare). Retry; check FASHN status. |
| Frontend can't reach backend | Confirm the backend is on `:3000` and `VITE_API_URL` matches. |
| `413 Payload too large` | The uploaded photo is too big (>~10MB). Use a smaller image. |

---

## Roadmap / TODOs

- **Redis cache** — replace the in-memory cache for durability / multi-instance
  (see `runTryOn()` in `backend/src/services/fashn.js`).
- **Persistent image storage** — save results to S3/R2 and return that URL so
  images outlive FASHN's ~72h retention (see the `TODO` in `fashn.js`).
- **Configurable rate limits / per-user quotas.**
- **Use uploaded measurements** to refine fit/size recommendations.
```
