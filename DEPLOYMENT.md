# Wanderlust portfolio demo
This is an **independent educational project**, not an actual travel marketplace. The default public deployment is intentionally fictional and does not handle real reservations, payments, personal accounts, or data submissions to a server.

## Run locally
Use Node 22.x. Run `npm ci`, then `npm test`, then `npm start`. Open `http://localhost:8080/listings`.
- Default `APP_MODE=demo`: six fictional sample stays, search/category filtering, demo identity, local image preview, listing CRUD, review CRUD, reset, and refresh persistence. Edits stay in browser localStorage only; no real account credentials and no third-party network calls. Illustrations are explicitly labeled.
- `APP_MODE=full`: original EJS/Express, MongoDB-backed listings/users/reviews and session store, Cloudinary image upload, optional configured geocoding and Leaflet maps. It is disabled until its own resource configuration is provided. Missing config fails closed with HTTP 503.

## Vercel
Use the **owner's own** authenticated Vercel account and an explicitly selected tested branch; do not import untested main. Vercel detects the exported Express app in `app.js` and static assets under `public/`. Do not create a paid resource or link another owner's account. The public demo requires no secrets, database, storage, paid APIs, or map providers. Select `APP_MODE=demo` explicitly for the portfolio environment. Verify the branch, project, team, preview behavior and production branch policy before assigning a public URL.

## Full-mode opt-in (live integration pending)
Server-backed fictional listings, reviews and invited synthetic accounts use an isolated real MongoDB database. Configure **only** the owner's Vercel protected environment variables:
- `APP_MODE=full`, `DB_NAME=wanderlust_portfolio`; all application and session collections use that exact database.
- `MONGODB_URI` (or legacy `ATLASDB_URL`) — scoped database-only credentials, TLS from owner-controlled Atlas. Do not reuse another app's database.
- `SESSION_SECRET`, `SESSION_STORE_SECRET`, `DEMO_SIGNUP_SECRET` — three different freshly generated cryptographic secrets, at least 32 characters each. Never commit or display values. Sessions are signed in cookies and encrypted in MongoDB.
- `ENABLE_IMAGE_UPLOAD=false` (default): choose bundled original illustrations. Optional existing Cloudinary workflow requires explicit true and Princy-owned `CLOUD_NAME`, `CLOUD_API_KEY`, `CLOUD_API_SECRET`. No Cloudinary request when disabled. Images, when enabled, use owned folder-prefixed public IDs, max 3MiB; attempt cleanup of replaced/deleted/failed-save uploads. Check orphan assets manually if cleanup fails.
- `GEOCODER_URL` unset by default. Enter illustrative coordinates manually; no live tiles or geocoder calls. An explicitly approved quota-managed HTTPS Nominatim-compatible provider is optional, not the public Nominatim service.

No real accounts, travel bookings, or payments. Creating a synthetic account requires the private invitation, a lowercase `demo-` username and a unique test password (minimum 12 characters), and generates an `example.invalid` email. Public browsing is read-only without an invited account. Mutations are origin checked and rate limited with MongoDB counters; listings/reviews have practical data caps. Do not enter personal details, actual travel inventory, real prices or real credentials. Use protected preview during live integration. Legacy seed script remains disabled; do not import old data. For initial fictional data only, run `npm run seed:portfolio` with explicit `SEED_PORTFOLIO=1` and approved full-mode configuration; it upserts six deterministic fictional records, never drops any collection. It has not been run here.

## Test scope
`npm test` checks localhost configuration, fail-closed isolation, local demo browser JS, synthetic-account guard, bundled images and offline Cloudinary state. Real MongoDB, encrypted session and optional storage behavior need live isolated integration tests before public deployment; no real services were accessed here. `/health` remains configuration-only and reports `databaseVerified:false`. Do not represent it as DB connection evidence. No booking/payment endpoints.
