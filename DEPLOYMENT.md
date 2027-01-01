# Wanderlust portfolio demo
This is an **independent educational project**, not an actual travel marketplace. The default public deployment is intentionally fictional and does not handle real reservations, payments, personal accounts, or data submissions to a server.

## Run locally
Use Node 22.x. Run `npm ci`, then `npm test`, then `npm start`. Open `http://localhost:8080/listings`.
- Default `APP_MODE=demo`: six fictional sample stays, search/category filtering, demo identity, local image preview, listing CRUD, review CRUD, reset, and refresh persistence. Edits stay in browser localStorage only; no real account credentials and no third-party network calls. Illustrations are explicitly labeled.
- `APP_MODE=full`: original EJS/Express, MongoDB-backed listings/users/reviews and session store, Cloudinary image upload, optional configured geocoding and Leaflet maps. It is disabled until its own resource configuration is provided. Missing config fails closed with HTTP 503.

## Vercel
Use the **owner's own** authenticated Vercel account and an explicitly selected tested branch; do not import untested main. Vercel detects the exported Express app in `app.js` and static assets under `public/`. Do not create a paid resource or link another owner's account. The public demo requires no secrets, database, storage, paid APIs, or map providers. Select `APP_MODE=demo` explicitly for the portfolio environment. Verify the branch, project, team, preview behavior and production branch policy before assigning a public URL.

## Full-mode opt-in (not deployed or integration-tested)
Use an isolated, authorized database and storage account; purchase/activation is not part of the demo. Configure names via the host's protected environment-variable controls, never commit values:
- `MONGODB_URI` (or legacy `ATLASDB_URL`) — dedicated database URI; not localhost when deployed
- `SESSION_SECRET` — a new random value of at least 32 characters; never reuse the original publicly committed literal
- `CLOUD_NAME`, `CLOUD_API_KEY`, `CLOUD_API_SECRET` — owner's Cloudinary account
- `GEOCODER_URL` — optional approved quota-managed HTTPS endpoint with Nominatim-compatible JSON output; otherwise enter valid latitude and longitude manually. Public Nominatim requests are deliberately disabled by default due its caching and global rate-limit requirements.

The old destructive seed script is disabled. Do not seed or migrate an existing database until its ownership, contents and backup policy are confirmed. Uploaded images are capped at 3 MiB for the hosted function. Full mode includes origin validation on mutations, owner/reviewer guards, same-site secure HTTP-only cookies and a Mongo session store. A real integration and security review is required before any use beyond the fictional portfolio demo.

## Test scope
`npm test` exercises localhost HTTP configuration and route behavior; the synthetic-DOM tests exercise the actual browser JavaScript including local persistence and no external API calls. No real DB, authentication account, image service, geocoder or public deployment was used. Graphical browser verification is a separate step before publishing a public URL.
