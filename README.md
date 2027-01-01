# HealthyRecipe Converter

> **This project has moved to [Recipe Forge](https://github.com/drakeg/revitalized-recipe-forge).** It makes healthier versions of recipes, works out nutrition from USDA data, and adds a free 7-day meal planner, meal plans and shopping lists. This repository is no longer developed.

[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A522-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/) [![React](https://img.shields.io/badge/React-18-149ECA?logo=react&logoColor=white)](https://react.dev/) [![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/) [![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vite.dev/) [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-supported-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![CI](https://github.com/drakeg/healthyeats/actions/workflows/ci.yml/badge.svg)](https://github.com/drakeg/healthyeats/actions/workflows/ci.yml) [![License](https://img.shields.io/github/license/drakeg/healthyeats)](https://github.com/drakeg/healthyeats/blob/main/LICENSE) [![Issues](https://img.shields.io/github/issues/drakeg/healthyeats)](https://github.com/drakeg/healthyeats/issues) [![PRs](https://img.shields.io/github/issues-pr/drakeg/healthyeats)](https://github.com/drakeg/healthyeats/pulls)

Paste a recipe, get a version with healthier swaps, and save it to your own recipe book. React, TypeScript and Vite, with a small server and any PostgreSQL 15+.

> The nutrition comparison still shows the same sample numbers for every recipe. It isn't calculated yet.

## Run it

```bash
npm ci
cp .env.example .env.local   # point DATABASE_URL at an empty database
npm run dev                  # site and API on http://localhost:5173
```

The tables are created on the first request. Open `/setup` to create the admin account.

## Host it

- **Vercel (free plan works):** import the repo, add `DATABASE_URL` (a free [Neon](https://neon.tech) database works), deploy, then open `/setup` **straight away**. Whoever gets there first is the admin.
- **Any machine with Node 22+:** `npm ci && npm run build && DATABASE_URL=… npm start`.

## Accounts

Sign-in is this app's own code, from [madmallard-auth-starter](https://github.com/drakeg/madmallard-auth-starter): scrypt passwords, HttpOnly cookie sessions, attempt limits, and an admin area at `/admin`. No login company is involved. Set `SMTP_URL`, `MAIL_FROM` and `APP_URL` to confirm addresses and email password resets. Without them, make a one-time link:

```bash
DATABASE_URL=… npm run reset-link -- someone@example.com https://your-site.example
```

`server/`, `src/starter/`, `db/convert-supabase.sql` and the first two migrations come from the starter; keep app changes out of them. The one difference is in `server/migrate.js`, below. New tables go in a new file in `db/migrations/` and in `server.config.js`.

### If you have an old Supabase database

Accounts, passwords and recipes can move over in place. Back it up first (`pg_dump`), set `DATABASE_URL` to its *Transaction pooler* address plus `?sslmode=no-verify` and `CONVERT_SUPABASE_AUTH=yes`, then open `/api/health` once. It finishes completely or changes nothing. Remove `CONVERT_SUPABASE_AUTH` afterwards.

## Test

```bash
TEST_DATABASE_URL=postgres://postgres:postgres@localhost/scratch npm test   # wipes that database
```
