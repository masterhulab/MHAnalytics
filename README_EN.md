# MHAnalytics

<div align="center">

![MHAnalytics](https://socialify.git.ci/masterhulab/mhanalytics/image?description=1&font=Inter&language=1&name=1&owner=1&pattern=Circuit%20Board&theme=Auto)

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Cloudflare Pages](https://img.shields.io/badge/Cloudflare-Pages-orange.svg?logo=cloudflare)](https://pages.cloudflare.com)
[![D1 Database](https://img.shields.io/badge/Cloudflare-D1-orange.svg?logo=cloudflare)](https://developers.cloudflare.com/d1/)
[![Hono](https://img.shields.io/badge/Framework-Hono-E36002.svg?logo=hono)](https://hono.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg?logo=typescript)](https://www.typescriptlang.org/)

[English](README_EN.md) | [中文](README.md)

</div>

**MHAnalytics** is a lightweight, privacy-friendly web analytics platform built on **Cloudflare Pages Functions** and **D1 Database**.

Designed for effortless GitHub deployment: configure everything via environment variables or the built-in `/admin` panel without touching your codebase.

## Features

- **Serverless & Free-Tier Friendly**: Runs on Cloudflare's global edge network (Pages Functions + D1) with minimal latency and zero server maintenance.
- **Privacy-First**: Zero cookies and no persistent PII storage. Counts unique visitors using a server-derived daily rotating `SHA-256` session hash and honors `Do Not Track` (DNT).
- **Anti-Adblock Tracking**: Uses generic endpoints (`/api/event`, `/api/info`, `/tracker.js`, and `/main.js` alias) with a **zero-dependency** client script.
- **Rich Visual Dashboard**: Tracks Realtime online visitors, PV/UV, Bounce Rate, Pages/Visit, Avg. Duration with **period-over-period delta badges**, single-axis traffic trends, Top Pages, Channels, Referrers, localized Country names, **Custom Events**, Devices, OS, and Browsers across multiple domains and 7 time ranges, with a **CSV / JSON export menu** and quick tracking code modal. Dashboard UI uses Tailwind CSS, Chart.js, Inter font, and `flag-icons` CDN with compact inline SVG brand/UI icons.
- **Built-in Admin Panel (`/admin`)**: Manage site metadata, **UTC timezone selector**, CORS allowlist, 9 section visibility toggles (including Custom Events), **copyable integration snippets**, IP/path ignore filters, custom DB variables, **live DB overview metrics**, configurable retention cleanup (30/90/180/365 days), and `PRAGMA optimize` directly from the UI.
- **Bilingual & Synced Themes**: One-click English/Chinese switching and synchronized Light/Dark glassmorphism theme across both Dashboard and Admin pages.
- **D1 Performance**: Uses `db.batch()` single-roundtrip queries, in-memory TTL caching (settings & domain list), and non-blocking `waitUntil` ingestion.
- **Security Hardened**: Enforces strict CSP headers, constant-time API key checks, protocol/domain wildcard CORS matching, CSV formula injection neutralization, and requires an active `API_KEY` on destructive/export routes (`403` when unset).

## Quick Deployment (Cloudflare Pages + D1)

### 1. Fork & Connect Repository

1. **Fork** this repository to your GitHub account.
2. In the [Cloudflare Dashboard](https://dash.cloudflare.com/), go to **Workers & Pages** -> **Create** -> **Pages** -> **Connect to Git**.
3. Select your forked repository:
   - **Framework preset**: `None`
   - **Build command**: Leave empty
   - **Build output directory**: `.` (or `public`)
4. Click **Save and Deploy**.

### 2. Create & Bind D1 Database

1. Create a new database in **Storage & Databases** -> **D1 SQL Database** (e.g., `analytics-db`).
2. Go to your Pages project **Settings** -> **Bindings** (or **Functions**) and add a **D1 database** binding:
   - **Variable name**: `DB`
   - **D1 database**: Select your created database
3. Redeploy once so the binding takes effect.

### 3. Initialize Database Schema

Run Wrangler locally (or execute `schema.sql` in the Cloudflare D1 Console):

```bash
npx wrangler d1 execute analytics-db --remote --file=./schema.sql
```

### 4. Set an Access Key

Configure `API_KEY` via `/admin` (right after initial deploy) or in Cloudflare Pages environment variables to protect dashboard stats and administrative APIs.

## Configuration

Settings follow this precedence order: **Admin DB Setting (`/admin`) > Environment Variable > Default**.

| Variable          | Description                                                        | Example / Default                        |
| :---------------- | :----------------------------------------------------------------- | :--------------------------------------- |
| `API_KEY`         | **(Recommended)** Secret key protecting stats and admin endpoints. | `your-secret-key`                        |
| `ALLOWED_ORIGINS` | Allowed CORS origins (comma-separated; supports `*` and wildcards). | `https://example.com,https://*.blog.com` |
| `TZ_OFFSET`       | Timezone offset in hours (clamped between `-12` and `14`).         | `8` (Default: UTC+8)                     |
| `IGNORE_IPS`      | Comma-separated IPs to exclude from tracking.                      | `127.0.0.1, 192.168.1.1`                 |
| `IGNORE_PATHS`    | Comma-separated URL path prefixes to exclude.                      | `/admin, /preview`                       |
| `SITE_NAME`       | Application title shown in dashboard & admin headers.              | `MHAnalytics`                            |
| `AUTHOR_NAME`     | Author attribution shown in header/footer.                         | `masterhulab`                            |

> **Note**: Environment variable updates require a redeployment; settings saved in `/admin` take effect immediately on save or within the 60s cache window.

## Client Integration

### 1. Basic Tracking Script

Add the script tag to `<head>` or `<body>` (replace with your deployed Pages domain):

```html
<script defer src="https://your-analytics-project.pages.dev/tracker.js"></script>
```

To report to a custom domain/endpoint, add `data-endpoint`:

```html
<script
  defer
  src="https://your-analytics-project.pages.dev/tracker.js"
  data-endpoint="https://analytics.yourdomain.com/api/event">
</script>
```

SPA navigation (`pushState` / `replaceState` / `popstate`) and page-exit visit duration updates are handled automatically.

### 2. Custom Event Tracking

Track custom interactions anywhere after `tracker.js` loads:

```js
window.mh?.track('signup', { plan: 'pro' });
```

### 3. Public Visit Counters

Display live counters using `data-mh-stat` (both hyphenated and underscored keys such as `site-pv` and `site_pv` are supported):

```html
Page PV: <span data-mh-stat="pv">-</span>
Page UV: <span data-mh-stat="uv">-</span>
Today Page PV: <span data-mh-stat="page-today-pv">-</span>
Site Total PV: <span data-mh-stat="site-pv">-</span>
Site Total UV: <span data-mh-stat="site-uv">-</span>
Today Site PV: <span data-mh-stat="site-today-pv">-</span>
```

Legacy element IDs are also supported: `mh_page_pv`, `mh_page_uv`, `mh_site_pv`, `mh_site_uv`, `mh_today_pv`, `mh_today_uv`.

## API Reference

Protected endpoints accept `Authorization: Bearer <API_KEY>` (recommended) or `X-API-Key: <API_KEY>`.

| Endpoint                   | Method          | Auth Requirement        | Description                                            |
| :------------------------- | :-------------- | :---------------------- | :----------------------------------------------------- |
| `/api/event`               | `GET` / `POST`  | Public (CORS & filters) | Record visits, duration beacons, and custom events     |
| `/api/info?url=<URL>`      | `GET`           | Public                  | Get page and site PV/UV/today counts                   |
| `/api/stats`               | `GET`           | Required if key is set  | Fetch dashboard stats (`range`, `domain`)              |
| `/api/admin/settings`      | `GET` / `POST`  | Required if key is set  | Read or batch-update settings                          |
| `/api/admin/settings/:key` | `DELETE`        | Required if key is set  | Delete a single setting variable                       |
| `/api/admin/cleanOldData`  | `POST`          | **Key must be set**     | Delete visits older than `days` (minimum 7 days)       |
| `/api/admin/clearData`     | `POST`          | **Key must be set**     | Clear all rows from `visits`                           |
| `/api/admin/optimize`      | `POST`          | **Key must be set**     | Run `PRAGMA optimize` on D1                            |
| `/api/admin/export`        | `GET`           | **Key must be set**     | Export visits (`range`, `domain`, `format=csv\|json`)  |

> **Security Policy**: Destructive endpoints and data export return `403` (`API_KEY_NOT_CONFIGURED`) until an `API_KEY` is configured via `/admin` or environment variables, preventing unauthenticated data dumps or wipes on fresh deployments.

## Local Development & Testing

```bash
# 1. Install dependencies
npm install

# 2. Strict TypeScript check
npm run lint

# 3. Run unit + SQLite integration + SSR script tests (no Cloudflare account required)
npm test

# 4. Initialize local D1 schema & import 1,000 realistic sample visits (optional)
npm run seed

# 5. Start local dev server (default: http://localhost:8788)
npm run dev
```

## Project Structure

```text
├── .github/workflows/
│   └── ci.yml               # GitHub Actions CI workflow (lint & test)
├── functions/
│   └── [[path]].ts          # Cloudflare Pages Functions entry (Hono adapter)
├── scripts/
│   ├── generate_seed.js     # Generate sample visit seed data (seed.sql)
│   └── run_tests.js         # Cross-platform TypeScript build & test runner
├── src/
│   ├── admin.ts             # [View] Admin panel HTML renderer
│   ├── admin-css.ts         # [View] Admin panel styles
│   ├── admin-js.ts          # [View] Admin panel client logic
│   ├── analytics.ts         # [Service] D1 batch queries, migrations, and caching
│   ├── controllers.ts       # [Controller] Validation, auth guards, and handlers
│   ├── dashboard.ts         # [View] Dashboard HTML renderer
│   ├── dashboard-css.ts     # [View] Dashboard styles
│   ├── dashboard-js.ts      # [View] Dashboard Chart.js and UI interactions
│   ├── icons.ts             # Compact inline SVG icon set
│   ├── index.ts             # [Router] Hono app entry, CSP, DI, and CORS middleware
│   ├── tracker.ts           # Zero-dependency client tracker script (tracker.js)
│   ├── types.ts             # TypeScript definitions
│   └── utils.ts             # Constant-time checks, CORS/URL sanitization, parsers
├── tests/
│   └── app.test.js          # Unit, SQLite integration, and SSR script tests
├── schema.sql               # D1 database tables and indexes
├── wrangler.toml            # Wrangler configuration
├── tsconfig.json            # Strict TypeScript compiler config
├── tsconfig.test.json       # Test compilation config
└── package.json             # Scripts and dependencies
```

## License

[MIT License](LICENSE) © 2026 [masterhulab](https://github.com/masterhulab)
