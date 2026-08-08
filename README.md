# Restaurant QR Menu & Order Management

A lightweight micro-SaaS: **two QR codes** (dine-in + delivery) → mobile menu → online payment
via **UddoktaPay** → the paid order drops into the **admin order queue**, where the owner marks
it complete and it moves to the **Completed orders** section.

No POS. No waiter app. No kitchen display. No inventory.

## Order lifecycle

```
Customer scans QR → builds cart → pays (UddoktaPay)
        ↓
  Payment verified → order saved with status "new"
        ↓
  Admin → Active orders   [New] → [Preparing] → [Completed]
                                       ↓
                          Admin → Completed orders
```

Customers watch the same status live on their order page (auto-refreshing), and the admin
queue polls every 15 seconds so new paid orders appear without a manual reload.

---

## 1. Requirements

| Tool       | Version           |
| ---------- | ----------------- |
| Node.js    | **20 or newer** (22 recommended) |
| npm        | 10+               |
| PostgreSQL | **14 or newer**   |

Check what you have:

```bash
node -v      # v20+ / v22+
npm -v       # 10+
psql --version
```

> **Don't have PostgreSQL?**
> macOS: `brew install postgresql@16 && brew services start postgresql@16`
> Ubuntu/Debian: `sudo apt install postgresql && sudo service postgresql start`
> Windows: install from <https://www.postgresql.org/download/windows/>
> Or with Docker: `docker run --name qrdine-db -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:16`

---

## 2. Quick start (one command)

```bash
bash setup.sh
npm run dev
```

That installs packages, creates `.env`, creates the tables and seeds a demo restaurant.

---

## 3. Manual setup (step by step)

### Step 1 — Install all packages

```bash
npm install
```

<details>
<summary>What gets installed</summary>

**Runtime dependencies**

| Package        | Why                                              |
| -------------- | ------------------------------------------------ |
| `next`         | App Router framework (v16)                        |
| `react`, `react-dom` | UI runtime (v19)                            |
| `drizzle-orm`  | Type-safe SQL / ORM layer                         |
| `pg`           | PostgreSQL driver                                 |
| `zod`          | Form-request validation schemas                   |
| `qrcode`       | Generates the dine-in / delivery QR PNGs          |
| `jspdf`        | Branded A4 QR poster download                     |
| `lucide-react` | Icon set used across menu + admin                 |
| `dotenv`       | Loads `.env` for the seeder                       |
| `tsx`          | Runs the TypeScript seeder                        |

**Dev dependencies**: `typescript`, `drizzle-kit`, `tailwindcss`, `@tailwindcss/postcss`,
`postcss`, `eslint`, `eslint-config-next`, `@types/*`.

If you ever need to install them explicitly:

```bash
npm i next react react-dom drizzle-orm pg zod qrcode jspdf lucide-react dotenv tsx
npm i -D typescript drizzle-kit tailwindcss @tailwindcss/postcss postcss eslint eslint-config-next \
        @types/node @types/react @types/react-dom @types/pg @types/qrcode
```
</details>

### Step 2 — Create the database

```bash
createdb app_db
# or:  psql -U postgres -c "CREATE DATABASE app_db;"
```

### Step 3 — Configure environment

```bash
cp .env.example .env
```

Then edit `.env`:

```env
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db
APP_SECRET=<paste a long random string>
APP_URL=http://localhost:3000
ADMIN_PASSWORD=admin123
```

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Step 4 — Create the tables (migrations)

```bash
npx drizzle-kit push --config drizzle.config.json
```

> `drizzle.config.json` reads the same Postgres URL. Update its `url` if your
> credentials differ from the default.

### Step 5 — Seed demo data

```bash
npx tsx src/db/seed.ts
```

Creates the demo restaurant *Spice & Ember*, 5 categories, 9 dishes and the admin password.

### Step 6 — Run it

```bash
npm run dev            # http://localhost:3000
```

Production build:

```bash
npm run build
npm run start
```

---

## 4. URLs

| Page                | URL                                             |
| ------------------- | ----------------------------------------------- |
| Landing             | `http://localhost:3000/`                         |
| **Dine-in QR menu** | `http://localhost:3000/menu/dine-in?table=7`     |
| **Delivery QR menu**| `http://localhost:3000/menu/delivery`            |
| **Admin panel**     | `http://localhost:3000/admin` → password `admin123` |
| Health check        | `http://localhost:3000/api/health`               |

Change the admin password in **Admin → Restaurant → Security**.

---

## 5. Connecting UddoktaPay (real payments)

1. Go to **Admin → Payments**.
2. Toggle **Enable live UddoktaPay checkout**.
3. Paste your **API key** and **API base URL**
   (sandbox: `https://sandbox.uddoktapay.com`, live: your merchant panel URL).
4. Save.

Webhook URL to register in UddoktaPay:

```
{APP_URL}/api/webhooks/uddoktapay
```

While payments are disabled, a built-in **sandbox checkout simulator** mirrors the real
flow so you can test end-to-end without keys.

> For local webhook testing use a tunnel: `npx localtunnel --port 3000` or `ngrok http 3000`,
> then set `APP_URL` to the public HTTPS URL.

---

## 6. Managing orders

Open **Admin → Active orders**. Every paid order appears as a card with the table number or
delivery address, the itemised list with per-item cooking notes, and the amount paid.

| Action | Result |
| ------ | ------ |
| **Start preparing** | Moves `new → preparing` (kitchen has begun) |
| **Mark as complete** | Moves to `completed`, stamps `completed_at`, card leaves the active queue |
| **Cancel** | Moves to `cancelled` |
| **Reopen order** | Sends a completed/cancelled order back to `new` |

Tabs: **Active orders · Completed · Cancelled · All**, each with a live count. The sidebar shows
a red badge with the number of orders still waiting. Search by order number, customer name,
phone or table.

---

## 7. Project structure

```
src/
├── app/
│   ├── page.tsx                     Landing page
│   ├── menu/[mode]/                 Dine-in & delivery customer menu
│   ├── order/[id]/                  Order success + live status tracker
│   ├── pay/callback/                UddoktaPay return handler (verifies payment)
│   ├── pay/simulator/[id]/          Sandbox gateway when keys aren't set
│   ├── admin/
│   │   ├── login/                   Owner login
│   │   ├── actions.ts               Server actions (controllers)
│   │   └── (panel)/                 Dashboard, orders (active/completed/cancelled),
│   │                                categories, products, qr, delivery,
│   │                                payment, settings
│   └── api/
│       ├── checkout/                Creates order + starts payment
│       ├── webhooks/uddoktapay/     Server-to-server payment confirmation
│       ├── qr/                      PNG QR generator (brand coloured)
│       ├── uploads/ media/[id]/     Image upload + serving
│       └── health/
├── components/
│   ├── menu/                        Customer menu UI
│   ├── admin/                       Admin UI kit, sidebar, managers
│   └── order/                       Customer live status poller
├── db/
│   ├── schema.ts                    Tables (migrations source of truth)
│   ├── seed.ts                      Seeder
│   └── index.ts                     Drizzle client
└── lib/
    ├── repositories/                Repository pattern (settings, catalog, orders)
    ├── services/                    Service layer (order, payment)
    ├── validation.ts                Form-request schemas (zod)
    └── auth.ts                      Password hashing, session, admin policy
```

---

## 8. Useful commands

| Command                                        | What it does                    |
| ---------------------------------------------- | ------------------------------- |
| `npm run dev`                                   | Dev server with hot reload      |
| `npm run build` / `npm run start`               | Production build & serve        |
| `npm run typecheck`                             | TypeScript check                |
| `npm run lint`                                  | ESLint                          |
| `npx drizzle-kit push --config drizzle.config.json` | Apply schema changes        |
| `npx tsx src/db/seed.ts`                        | Seed demo data                  |

Reset everything:

```bash
psql "$DATABASE_URL" -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
npx drizzle-kit push --config drizzle.config.json
npx tsx src/db/seed.ts
```

---

## 9. Troubleshooting

| Problem | Fix |
| ------- | --- |
| `DATABASE_URL is required` | `.env` missing or not copied from `.env.example`. |
| `ECONNREFUSED 127.0.0.1:5432` | PostgreSQL isn't running, or wrong port/credentials. |
| `database "app_db" does not exist` | Run `createdb app_db`. |
| Admin login always fails | Run the seeder, or reset: `psql "$DATABASE_URL" -c "DELETE FROM settings;"` then reload `/admin` (recreates with `ADMIN_PASSWORD`). |
| QR points to `localhost` | Set `APP_URL` to your real domain/tunnel and regenerate. |
| Product images don't load | Remote images are allowed by `next.config.ts`; uploaded ones are served from `/api/media/:id`. |
