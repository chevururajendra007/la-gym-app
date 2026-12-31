# La Gym

Phone-first gym app for **La Gym**, beside Extramart and Gopal Reddy Statue. Members get a 10-day trial, workouts on the gym’s real machines, a coach, PhonePe payments, and **Sharvai Kitchen** orders. Staff get a desk for members, fees, appointments and kitchen orders.

English and Telugu. Dark charcoal and gold. Installable on Android (manifest, service worker, install prompt).

## Demo logins

| Who | Email | Phone | Password |
| --- | --- | --- | --- |
| Admin (Prasanna Kumar) | admin@lagym.in | 8374833118 | `lagym-admin` |
| Member, active plan | ravi@lagym.in | 9000001101 | `lagym-member` |
| Member, trial finished | kiran@lagym.in | 9000001102 | `lagym-member` |

These passwords are for the demo only.

## Demo mode

If no Postgres URL is set, the app uses a seeded SQLite demo database. The public pages, demo logins, member app, and admin desk work without Postgres. Demo writes live in `/tmp` and reset when the server restarts. Attach Postgres for persistent gym data. The app reads `DATABASE_URL`, or `LA_GYM_APP_DATABASE_URL` when the Neon integration uses that prefix. Migrations use the matching unpooled URL.

`npm install` and `npm run build` create that demo database. To recreate it: `npm run demo:setup`.

## Local setup

PostgreSQL is required for persistent data. Example:

```bash
createdb lagym
cp .env.example .env
# set DATABASE_URL and SESSION_SECRET
npm install
npm run db:setup
npm run dev
```

`npm run db:setup` creates the tables and loads members, dues, appointments, check-ins, equipment photos and the three default weeks.

Open http://localhost:3000. The login page repeats the demo accounts.

## Environment

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string. On Vercel use a pooled URL (Neon or similar). Optional for the seeded demo; required for persistent data. If the Neon integration prefixes names, `LA_GYM_APP_DATABASE_URL` is used when `DATABASE_URL` is absent. |
| `DATABASE_URL_UNPOOLED` | Direct Postgres URL for `prisma db push`. `LA_GYM_APP_DATABASE_URL_UNPOOLED` is accepted the same way. |
| `SESSION_SECRET` | Long random string. Required in production once `DATABASE_URL` is set. Demo mode signs cookies with a built-in secret until then. |
| `QWEN_BASE_URL` | OpenAI-compatible base, including `/v1`. |
| `QWEN_API_KEY` | API key. Leave empty to use the built-in coach. |
| `QWEN_MODEL` | Model name, for example `qwen2.5:7b`. |

### Local Qwen (Ollama)

The coach does not use Azure. Point the same variables at any Qwen-compatible server:

```bash
ollama pull qwen2.5:7b
```

```
QWEN_BASE_URL="http://127.0.0.1:11434/v1"
QWEN_API_KEY="ollama"
QWEN_MODEL="qwen2.5:7b"
```

On Vercel, set those three to a hosted Qwen-compatible endpoint. If `QWEN_API_KEY` is empty, chat still answers from this gym’s plans, machines, hours and member tools. It will not crash.

The coach confirms before it books, cancels, or records a “I have paid” claim. It will not diagnose injuries.

## PhonePe

UPI ID defaults to `8374833118@ybl` (payee **La Gym** / Prasanna Kumar). The pay screen builds:

`upi://pay?pa=8374833118@ybl&pn=La%20Gym&am=<amount>&cu=INR`

and a QR code. Change the ID under Admin → Settings. “I have paid” creates a pending payment for the desk to confirm. There is no PhonePe merchant API in this version.

## Sharvai Kitchen

Menu, protein notes and offers are taken from the three posters in `assets/kitchen/`. Ordering opens WhatsApp to 8639201994 and also lands in the admin kitchen list. Pay cash or PhonePe when the food arrives. This is not a medical diet.

## Deploy on Vercel

1. Push this repo to GitHub (or connect the Origin remote).
2. Create a Vercel project from that repo. Framework: Next.js. Root directory: repository root. Build command: `npm run build`. Output: Next.js default.
3. Deploy once with no database. The build seeds a demo database, and the demo logins work immediately.
4. For persistent data, connect Neon (or set `DATABASE_URL`) and keep `SESSION_SECRET`, then redeploy. A prefixed Neon URL such as `LA_GYM_APP_DATABASE_URL` is enough.
5. Set the `QWEN_*` variables only if you want the hosted model.
6. The Vercel build runs `prisma db push` and the safe ensure-live path when a Postgres URL is present. That adds tables, the La Gym tenant, catalogue rows, and missing demo-flagged logins. It does not delete existing members and it does not run the destructive seed.
7. Do not run `npm run db:seed` on the live database. Seed wipes and reloads demo rows. Use it only for a fresh local database.
8. Set `CRON_SECRET` in production. Vercel Cron calls `/api/cron/reminders` once a day. Email and WhatsApp stay off until their keys are set.

Demo logins, all flagged Demo:

| Role | Email | Password |
| --- | --- | --- |
| Super Admin | super@lagym.in | `lagym-super` |
| Gym Admin | admin@lagym.in | `lagym-admin` |
| Trainer | trainer@lagym.in | `lagym-trainer` |
| Member | ravi@lagym.in | `lagym-member` |
| Member, trial over | kiran@lagym.in | `lagym-member` |

The app is ready for a later Play Store wrapper (Trusted Web Activity): `public/manifest.webmanifest`, icons, and `public/sw.js` are already in place.

## Scripts

- `npm run dev` — local app
- `npm run db:setup` — push schema and seed
- `npm run db:seed` — seed again
- `npm run build` — production build, including the demo database
- `npm run demo:setup` — recreate the seeded demo database
- `npm run lint` — Next.js lint
