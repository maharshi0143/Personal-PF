# Portfolio — Maharshi Denuvakonda

Personal portfolio for Maharshi Denuvakonda (AI Engineer & Research Collaborator), built with a React + Vite frontend, an Express + Postgres API, a JWT-protected admin dashboard, and Brevo-powered contact notifications.

## Structure

```
.
├── client/                 React + Vite SPA
│   ├── public/             favicon.svg, logo.webp
│   ├── src/
│   │   ├── api/            fetch wrapper + token helpers
│   │   ├── components/     sections, admin UI, visual effects
│   │   ├── hooks/          scroll reveal observer
│   │   ├── pages/          Home, AdminLogin, AdminDashboard
│   │   ├── styles/         global.css
│   │   ├── App.jsx         routes
│   │   └── main.jsx        entry
│   ├── .env / .env.example VITE_API_URL
│   └── index.html
└── server/                 Express 5 API
    ├── migrations/         001_init.sql
    ├── src/
    │   ├── db/             pool.js (pg Pool + query), queries.js (sequential reads)
    │   ├── middleware/     auth.js (JWT), util.js (error handler)
    │   ├── routes/         public.js, auth.js, admin.js
    │   ├── scripts/        migrate.js, seed.js
    │   └── services/       brevo.js (email notification)
    └── .env / .env.example
```

## Tech stack

- **Frontend:** React 19, Vite 7, react-router-dom 7 (`BrowserRouter`), plain CSS, Lenis smooth scroll, WebGL2/Canvas 2D button effects, React Bits GooeyNav, React Bits WarpBackground (contact form).
- **Backend:** Express 5, `pg` 8, Neon Postgres, `jsonwebtoken`, `dotenv`, `helmet`, `cors`, `express-rate-limit`, Brevo SMTP API (`fetch`).
- **Build:** `npm run build` in `client/` outputs `client/dist/`.

## Prerequisites

- Node.js 18+ and npm
- A Postgres database (Neon is used in this project)
- A Brevo account for contact-form email notifications (optional locally; required for production email alerts)

## Backend setup

```bash
cd server
npm install
cp .env.example .env
# fill in the variables below
npm run migrate
npm run seed
npm run dev
```

`server/.env` variables:

| Variable | Purpose |
|---|---|
| `PORT` | API port (default `5000`) |
| `CLIENT_URL` | Comma-separated allowed frontend origins for CORS (exact origin match) |
| `DATABASE_URL` | Postgres connection string (Neon pooled URL, `?sslmode=require`) |
| `JWT_SECRET` | Long random secret used to sign admin tokens |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Dashboard login credentials |
| `BREVO_API_KEY` | Brevo API key for contact notifications; leave empty to skip email locally |
| `BREVO_SENDER_EMAIL` | Brevo-verified "From" address |
| `BREVO_SENDER_NAME` | Display name for the "From" address |
| `CONTACT_TO_EMAIL` | Inbox that receives contact-form notifications |

`server/.env` is gitignored — never commit it or share `BREVO_API_KEY` / `JWT_SECRET`.

## Frontend setup

```bash
cd client
npm install
cp .env.example .env
# local dev: VITE_API_URL=http://localhost:5000
npm run dev
```

`client/.env` variables:

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Base URL of the API (baked into the production bundle at build time) |

Build for production:

```bash
cd client
npm run build
```

## API reference

### Public (`/api`)

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/health` | Health check (`{"ok":true}`) |
| `GET` | `/api/content` | Single JSON payload with `profile`, `experiences`, `projects` (visible only), `skills`, `education`, `certifications` |
| `POST` | `/api/contact` | Validates and stores a contact message, then sends a Brevo notification |

`GET /api/content` calls `getContent()` in `server/src/db/queries.js`, which runs plain sequential `SELECT` statements on one pooled connection. Keeping everything on one connection avoids opening multiple new TLS connections when Neon resumes from an idle suspension. `query()` in `server/src/db/pool.js` retries read-only queries on `ECONNRESET`, `08P01`, and `ETIMEDOUT`.

### Admin (`/api/admin`)

All routes except `/api/admin/login` require `Authorization: Bearer <token>` (`requireAdmin` in `server/src/middleware/auth.js`).

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/admin/login` | Email/password → `{ token, email }` |
| `GET` | `/api/admin/all` | All collections in one request (adds `messages` to public content) |
| `GET`, `PUT` | `/api/admin/profile` | Singleton profile row (`id = 1`) |
| `GET`, `POST` | `/api/admin/{experiences,projects,skills,education,certifications,messages}` | List / create |
| `PUT`, `DELETE` | `/api/admin/{experiences,projects,skills,education,certifications,messages}/:id` | Update / delete |
| `PATCH` | `/api/admin/messages/:id/read` | Mark a message as read |

The dashboard (`client/src/pages/AdminDashboard.jsx`) loads everything through the single `/api/admin/all` endpoint to avoid a burst of parallel connections on cold starts.

## Contact form & Brevo email integration

`server/src/services/brevo.js` posts to Brevo's `POST https://api.brevo.com/v3/smtp/email` with:
- **From:** `BREVO_SENDER_EMAIL` / `BREVO_SENDER_NAME`
- **To:** `CONTACT_TO_EMAIL`
- **Reply-To:** the visitor's name and email from the form (so you can reply directly to them)
- **Subject:** `[Portfolio] <subject> - <name>`
- **Body:** HTML-escaped name, email, subject, and message

### Enable Brevo emails

1. Create an account at brevo.com and verify your account email.
2. **Settings → SMTP & API → API Keys → Generate a new API key**, and copy it (shown once).
3. **Settings → Senders & IP → Add a sender**, add `BREVO_SENDER_EMAIL`, and confirm the verification email. Brevo requires a verified sender or domain.
4. **Security → Authorised IPs:** if IP restriction is enabled, add the outbound IP of the machine/server running the API (or disable the restriction). Otherwise Brevo returns `401 unrecognised IP address`.
5. Set `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME`, and `CONTACT_TO_EMAIL` in `server/.env`, then restart the server.

Without `BREVO_API_KEY`, the API still stores messages in `contact_messages` and logs `BREVO_API_KEY not set; skipping email notification.`

The message is inserted into Postgres **before** the Brevo call. If the email fails, the server logs the error and still returns `201` (`notification: { ok: false, ... }`) so the visitor gets a success response and the message remains available in Admin → Messages.

## Admin dashboard

- Login: `/admin/login`
- Dashboard: `/admin`
- Credentials come from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `server/.env`; JWT is stored in `localStorage` (`admin_token`).
- Edit profile (name, headline, subtext, about, contact details, social links, CV link), experiences, projects, skills, education, certifications, and read/delete contact messages.

The CV buttons use the profile's `resume_url`. Add a real PDF/drive link in Admin → Profile (or in `server/src/scripts/seed.js`) if it is empty.

Projects and certifications intentionally start empty and show "coming soon" states until items are added in the dashboard.

## Deployment (Vercel)

1. Deploy the API (Express) to a host reachable over HTTPS, with `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `BREVO_*`, `CONTACT_TO_EMAIL`, and `CLIENT_URL` set in its environment.
2. Set `CLIENT_URL` on the API to the exact frontend origin (including scheme; `localhost` vs `127.0.0.1` differs). CORS blocks mismatched origins.
3. Deploy `client/` to Vercel with `VITE_API_URL` set to the deployed API URL **before** building, because Vite inlines `import.meta.env.VITE_API_URL` at build time.
4. Add SPA rewrite-all to `index.html` on the frontend host so refreshing `/admin/login` or `/admin` works.
5. Add the same four `BREVO_*` / `CONTACT_TO_EMAIL` variables to the API's production environment, and ensure the API host's outbound IP is authorized in Brevo.
6. Add `noindex, nofollow` on `/admin/login` and `/admin`, and disallow `/admin` in `robots.txt`.

> Note: `https://portfolio-sepia-iota-29.vercel.app` points to an older build of the portfolio; the current obsidian/lime version is not deployed there yet.

### Neon note

Neon's free tier suspends idle compute, so the first request after suspension can take several seconds. The API uses one pooled connection per page load (`getContent` / `getAdminAll`), a 20s connection timeout, keep-alive, `max: 3` pool size, and short retries on transient read errors.

## SEO & indexing status

Current state of the obsidian/lime build:
- `client/index.html` has `lang="en"`, viewport, title, meta description, and `/logo.webp` favicon/apple-touch-icon links. `client/public/favicon.svg` exists but is not yet linked.
- Not yet added (pending approval): per-route titles/descriptions, canonical URLs, Open Graph/Twitter tags, a 1200×630 preview image, JSON-LD (`WebSite`, `ProfilePage`, `Person`), `noindex` on admin routes, a 404 page, `robots.txt`, `sitemap.xml`, and hosting rewrite config.
- The app is a client-side-rendered SPA: all section content loads from `GET /api/content` after JavaScript runs. Google renders JS, but a static prerender of `/` is recommended for reliable indexing and social previews.

After deployment: verify HTTPS, one preferred domain with redirects, `robots.txt`, `sitemap.xml`, canonical URLs, and no accidental `noindex`; then submit the sitemap in Google Search Console and request indexing for `/`.

## Verification evidence

Checks run locally (no browser/Lighthouse available in this environment):

- `client`: `npm run build` passes.
- `server`: all `src/**/*.js` files pass `node --check`.
- API smoke tests: `GET /api/content` and authenticated `GET /api/admin/all` return `200` with all sections; admin auth guard returns `401` without a token, `403` for a non-admin token, and `200` for an admin token.
- Contact flow: `POST /api/contact` returns `201` with `notification: {"ok": true}`; Brevo key validated via `GET /v3/account`, and end-to-end email delivery tested to `CONTACT_TO_EMAIL`.
- Not verified locally: Lighthouse/LCP/INP/CLS scores, full 360px–1440px responsive sweep, and production HTTPS/redirect behavior.
