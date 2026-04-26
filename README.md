# Fire Dept Inventory

Inventory management for fire department supplies. Tracks expiry dates, low-stock thresholds, location, and an audit log of who added/removed what.

## Stack

- **Next.js 15** (App Router, TypeScript, Server Actions)
- **Tailwind + shadcn/ui** for the UI
- **Prisma 7 + SQLite** for the database (swap to Postgres for production)
- **NextAuth (Auth.js v5)** with email + password
- **Papa Parse** for CSV import

## Quick start

```bash
npm install
npx prisma migrate dev          # creates dev.db
npx tsx prisma/seed.ts          # seeds 42 demo items + 2 users
npm run dev
```

Open http://localhost:3000.

### Demo accounts

- Admin: `admin@firedept.local` / `admin123`
- Member: `member@firedept.local` / `member123`

Members can do everything except create/manage users and run CSV imports.

## Features

- **Dashboard** — counts of low/out-of-stock and expiring items, plus recent activity
- **Items** — searchable list filterable by location, category, and status
- **Item detail** — quick-adjust panel and full transaction history per item
- **Add / Remove** — global quick-entry form, every change logged with user + timestamp
- **Locations** — per-location report of what's where, with issue flags
- **Audit Log** — chronological list of every transaction (last 200)
- **Users (admin)** — create accounts, reset passwords, disable users
- **CSV Import (admin)** — bulk-load items from a spreadsheet

## CSV format

```
sku,name,description,unit,quantity,minQuantity,expiryDate,category,location
MED-100,Trauma Dressing,5x9 sterile,each,24,12,2027-06-30,Medical Supplies,Engine 1
```

`sku` and `name` are required. Categories and locations are auto-created. Existing SKUs are updated; quantity changes are logged as transactions.

## Status logic

- **Low stock** — `quantity < minQuantity`
- **Out** — `quantity == 0`
- **Expiring** — expiry date within 60 days (configurable in `src/lib/inventory.ts`)
- **Expired** — expiry date in the past

## Switch to Postgres

1. In `prisma/schema.prisma`, change `provider = "sqlite"` to `"postgresql"`.
2. Update `DATABASE_URL` in `.env` to a Postgres connection string.
3. Replace `@prisma/adapter-better-sqlite3` with `@prisma/adapter-pg` in `src/lib/db.ts` and `prisma/seed.ts`.
4. Run `npx prisma migrate dev`.

## Deploy

Drop in any Node host (Railway, Vercel, Fly). Make sure to set:

- `DATABASE_URL` — Postgres connection string in production
- `AUTH_SECRET` — random string (`openssl rand -base64 32`)
- `AUTH_URL` — your public URL

## Working in Manus

This repo is structured to drop straight into Manus or a similar visual builder. Pages live under `src/app/(app)/` (authed) and `src/app/login/`. UI components are in `src/components/` — all use shadcn/ui primitives so theming is centralized in `src/app/globals.css`.
