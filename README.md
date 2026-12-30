<div align="center">
  <img src="assets/icons/attijariflare.png" width="112" height="112" alt="AttijariFlare App Icon" />
  <h1>AttijariFlare</h1>
  <p><strong>Personal finance clarity from your Attijariwafa bank PDF statements, in MAD</strong></p>
  <p>
    Upload monthly Attijariwafa PDF statements with zero bank credentials.<br />
    Every row is extracted with Workers AI, mathematically verified against your opening and closing balances, categorized with merchant-embedding kNN, and queried in plain language with SQL-computed totals.
  </p>
  <p>
    <img src="https://img.shields.io/badge/Cloudflare-Workers%20%2B%20D1%20%2B%20R2-111110?style=flat-square" alt="Cloudflare Stack" />
    <img src="https://img.shields.io/badge/Frontend-SolidJS%20%2B%20Tailwind%20v4-2C2C2E?style=flat-square" alt="SolidJS + Tailwind" />
    <img src="https://img.shields.io/badge/API-Hono%20%2B%20oRPC-2C2C2E?style=flat-square" alt="Hono + oRPC" />
    <img src="https://img.shields.io/badge/Data%20Residency-EU%20Jurisdiction-157A4E?style=flat-square" alt="EU Jurisdiction" />
  </p>
</div>

---

## Highlights

- **Zero bank credentials, built for Morocco:** No open-banking API required. Export your monthly PDF statement from the Attijari mobile app and drop it in — French and Arabic merchant labels are handled natively in MAD.
- **Balance-checked AI extraction:** Workers AI converts each PDF to markdown and extracts dates, descriptions, amounts, and running balances. Every statement is mathematically reconciled (`opening balance + sum(rows) == closing balance`); mismatches are flagged `Needs review` instead of silently distorting your ledger.
- **Self-learning categorization:** Merchant names are embedded (`bge-m3`) in Cloudflare Vectorize for kNN matching, with LLM fallback for unseen merchants. Correct one transaction and apply it across the merchant's history — the app remembers it next month.
- **Cash withdrawal splitting:** Break ATM withdrawals or any debit into categorized parts with notes, equal-split helpers, and fill-remainder shortcuts. Reports aggregate the allocated parts instead of opaque ATM totals.
- **SQL-backed financial chat:** Ask questions in plain language (_"what did I spend on food in October?"_) over a per-user `ChatAgent` Durable Object WebSocket. The model calls read-only SQL tools — totals, category bars, and monthly summaries are always computed by D1, never guessed by the LLM, and chat history is never persisted.
- **Built entirely on Cloudflare's free tier:** Provisioned end-to-end with Alchemy across Workers, D1, R2, Queues, Vectorize, Workers AI, and Durable Objects, with EU jurisdiction enforced on stored data.

---

## Quick Start

```bash
bun install
bun run db:generate   # generate Drizzle migrations
bun run dev           # web: localhost:3001, api: localhost:3000
```

Runtime database access uses the Cloudflare `DB` binding (`packages/infra/alchemy.*.ts`). A local `DATABASE_URL`, if present, is only for tooling. Alchemy provisions D1 and applies migrations on deploy.

---

## Self-Host on Your Own Cloudflare Account

Sign-ups on the hosted instance ([finance.ar7al.dev](https://finance.ar7al.dev)) are paused while the processing of personal financial data is declared with the CNDP under Moroccan law 09-08. You can run your own private instance on Cloudflare's free tier in minutes:

1. **Fork & clone** [AbdelilahOu/AttijariFlare](https://github.com/AbdelilahOu/AttijariFlare).
2. **Configure your domain:** Use a Cloudflare account on the free tier (Workers, D1, R2, Queues, Vectorize, and Workers AI all fit personal usage) with a zone for your domain. Replace `ar7al.dev` and the `finance*` hostnames in `packages/infra/alchemy.prod.ts` (and `alchemy.preview.ts`) with yours. D1, R2, and the queues use Cloudflare's `eu` jurisdiction by default — choose your jurisdiction before the first deploy, as changing it later requires migrating data.
3. **Connect Alchemy:** Locally run `packages/infra/node_modules/.bin/alchemy profile edit`; for CI, create an API token with the permissions listed under [Secrets](#secrets).
4. **Add GitHub secrets** to your fork: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `BETTER_AUTH_SECRET` (in a `production` environment), and `BETTER_AUTH_SECRET_PREVIEW` (for PR previews).
5. **Enable sign-ups for your account:** Set `SIGNUPS_ENABLED: "true"` in the `env` block of `.github/workflows/production.yml`. With the default `SINGLE_USER=true`, only the first account created (yours) is permitted.
6. **Push to `main`:** The Production workflow builds, tests, migrates D1, and deploys your instance.

> A self-hosted instance is operated independently by its owner. If you host other people's data, you carry the legal obligations that apply, including any CNDP declaration under Moroccan law 09-08.

---

## Cloudflare Architecture

Provisioned entirely by `packages/infra/alchemy.*.ts` — do not create resources manually via Wrangler or the Cloudflare dashboard.

| Binding            | Resource                              | Jurisdiction      | Purpose                                                 |
| ------------------ | ------------------------------------- | ----------------- | ------------------------------------------------------- |
| `DB`               | D1 database                           | `eu`              | All application data (Drizzle ORM)                      |
| `STATEMENTS`       | R2 bucket `statements`                | `eu`              | Original PDFs and temporary extraction artifacts        |
| `STATEMENT_INGEST` | Queue (+ DLQ)                         | `eu`              | Upload → Workers AI extraction                          |
| `TXN_ENRICH`       | Queue (+ DLQ)                         | `eu`              | Extraction → Vectorize kNN + LLM categorization         |
| `VECTORIZE`        | Index `merchants` (1024 dims, cosine) | none offered      | Merchant embeddings (`bge-m3`)                          |
| `AI`               | Workers AI                            | none offered      | `toMarkdown`, extraction, embeddings, chat              |
| `CHAT`             | Durable Object class `ChatAgent`      | `eu` (per object) | Per-user chat WebSocket & agent (stateless, no storage) |

Every new resource must specify `jurisdiction: "eu"` wherever Cloudflare supports it, in all three Alchemy entry files. Changing `jurisdiction` on an existing resource causes Alchemy to replace (delete and recreate) it, losing data: create the EU resource alongside the old one, copy the data, then switch the binding.

The server worker consumes both queues (batch 1, concurrency 1, 3 retries, then DLQ), dispatching on `*_QUEUE_NAME` since Alchemy assigns stage-suffixed physical names. DLQs have no consumer and can be inspected in the Cloudflare dashboard. Routers read bindings via `context.env`; queue handlers via their `env` argument.

### Free-Tier Notes

- **D1 limit:** 10 databases per account on the free plan — production plus open PR previews must stay within this budget (local dev uses local D1, and preview stages are destroyed automatically on PR close).
- **Stateless chat:** The chat opens a WebSocket to the user's `ChatAgent` Durable Object (`apps/server/src/adapters/chat-agent.ts`) using `ENV.CHAT.jurisdiction("eu")` and the AI SDK `WebSocketChatTransport` protocol. Nothing is persisted; the browser sends the last 10 text messages per turn.
- **Workers AI allowance:** 10,000 neurons/day free. A typical chat turn with `@cf/openai/gpt-oss-120b` uses ~60 neurons (~160 turns/day), rate-limited to 10 messages/minute per user (`CHAT_LIMIT`). Statement extraction shares the same daily allowance.

---

## Environment Configuration

Each app defines its own `.env.schema`; [Varlock](https://varlock.dev/guides/monorepos/) generates `src/env.ts` (`bun run env:generate` after editing a schema). Commit schemas and keep secrets out of git. Import the generated `ENV` accessor in app code — shared packages (`db`, `auth`) receive config as arguments rather than reading env directly.

Alchemy loads and validates deploy-time env via `varlock/auto-load`; Workers read native bindings at runtime. Bun's auto `.env` loading is disabled (`bunfig.toml`) so the server bootstrap loads Varlock explicitly. Run Varlock-based tools from their owning app directory.

---

## Deployment & Secrets

One Alchemy entry file per stage in `packages/infra` (deliberately duplicated — keep all three in sync when adding a resource). Stage names are baked into every physical resource name for full isolation:

| Stage        | Entry file           | Web                        | API                            | Trigger                            |
| ------------ | -------------------- | -------------------------- | ------------------------------ | ---------------------------------- |
| `dev_<user>` | `alchemy.dev.ts`     | `localhost:3001`           | `localhost:3000`               | `bun run dev` (local only)         |
| `pr-<n>`     | `alchemy.preview.ts` | `finance-pr-<n>.ar7al.dev` | `finance-pr-<n>-api.ar7al.dev` | `.github/workflows/preview.yml`    |
| `prod`       | `alchemy.prod.ts`    | `finance.ar7al.dev`        | `finance-api.ar7al.dev`        | `.github/workflows/production.yml` |

Hostnames stay one subdomain level deep (covered by free Universal SSL for `*.ar7al.dev`) using Workers custom domains. `CORS_ORIGIN`, `BETTER_AUTH_URL`, and `VITE_SERVER_URL` are derived automatically from stage hostnames.

- **Local dev:** `bun run dev` runs `alchemy dev` (never deploys, no custom domains) and reads `BETTER_AUTH_SECRET`, `CORS_ORIGIN`, `SINGLE_USER`, and `SIGNUPS_ENABLED` from `apps/server/.env`.
- **Previews:** `preview.yml` deploys `pr-<n>` on open/push/reopen (non-draft), posts preview URLs on the PR, and destroys the stage on close.
- **Production:** `production.yml` deploys `prod` on every push to `main` (queued, never cancelled) and applies D1 migrations. `alchemy.prod.ts` refuses to run outside GitHub Actions.
- **CI gates:** Both workflows run `bun run check` and `bun run test` before deploying.
- **State:** `Cloudflare.state()` stores Alchemy state in a Cloudflare-hosted Worker shared between CI and local runs.

### Secrets

Pipe secrets into `gh secret set` so values are never printed:

| Secret                       | Scope                    | Value                        |
| ---------------------------- | ------------------------ | ---------------------------- |
| `CLOUDFLARE_API_TOKEN`       | Repository               | Cloudflare API token (below) |
| `CLOUDFLARE_ACCOUNT_ID`      | Repository               | Cloudflare account ID        |
| `BETTER_AUTH_SECRET_PREVIEW` | Repository               | Shared across PR previews    |
| `BETTER_AUTH_SECRET`         | `production` environment | Production only              |

```bash
openssl rand -base64 48 | tr -d '\n' | gh secret set BETTER_AUTH_SECRET_PREVIEW
openssl rand -base64 48 | tr -d '\n' | gh secret set BETTER_AUTH_SECRET --env production
gh secret set CLOUDFLARE_ACCOUNT_ID
gh secret set CLOUDFLARE_API_TOKEN
```

**Cloudflare API token permissions:**

- **Account:** Workers Scripts, D1, R2, Queues, Vectorize, Secrets Store (`Edit`); Workers AI, Account Settings (`Read`)
- **Zone (`ar7al.dev` only):** Workers Routes, DNS (`Edit`); Zone (`Read`)

### Sign-Up Switch

`SIGNUPS_ENABLED` controls account creation (`false` on `prod`/`pr-<n>`, `true` in local dev). When disabled, Better-Auth rejects email sign-ups (`emailAndPassword.disableSignUp`), a database hook blocks user creation, and the UI displays a paused-sign-ups notice while allowing existing accounts to sign in. When enabled, `SINGLE_USER` (default `true`) restricts creation to the first owner account.

---

## Project Structure

```text
AttijariFlare/
├── assets/
│   └── icons/               # Brand mark (SVG) & high-res app icon (PNG)
├── apps/
│   ├── web/                 # Frontend (SolidJS, SSR, Tailwind v4)
│   │   ├── public/          # Favicon, OpenGraph banner, CSP _headers, robots/sitemap
│   │   └── src/
│   │       ├── routes/      # Thin filesystem route wrappers
│   │       ├── features/    # auth, categories, chat, landing, privacy, statements, transactions, withdrawals
│   │       └── components/  # Shared UI, BrandMark, dialogs, and app-shell/
│   └── server/              # Backend (Hono, oRPC, queue consumers, ChatAgent Durable Object)
│       ├── src/http/        # Hono app, context, middleware, HTTP routes
│       ├── src/jobs/        # Queue router and consumers (ingest, enrich)
│       └── src/adapters/    # Cloudflare runtime adapters (ChatAgent DO, account deletion)
├── packages/
│   ├── api/
│   │   ├── src/routers/     # Root appRouter mounting every module router
│   │   └── src/modules/     # account, allocations, categories, categorization, chat, extraction, reports, statements, transactions
│   ├── auth/                # Better-Auth configuration & sign-up guards
│   ├── db/
│   │   └── queries/         # Drizzle schema & entity query modules
│   └── infra/               # Alchemy stage definitions (dev, preview, prod)
└── docs/                    # Privacy audit & CNDP preparation notes
```

---

## Development & Verification

```bash
bun run check        # Format + lint + typecheck across all workspaces
bun run test         # Run unit & security header tests (Vite+)
bun run build        # Production build across all apps
bun run dev:web      # Run web app only
bun run dev:server   # Run server worker only
bun run format       # Format with Vite+
bun run hooks:setup  # Install Vite+ native git hooks
```

---

## Privacy & Security

Bank statements are sensitive personal financial data.

- [PRIVACY.md](PRIVACY.md) — what is stored, where it is processed, retention periods, and deletion guarantees.
- [SECURITY.md](SECURITY.md) — security architecture, strict CSP/headers, and vulnerability reporting.
- [docs/privacy-audit.md](docs/privacy-audit.md) & [docs/cndp-preparation.md](docs/cndp-preparation.md) — code audit and Moroccan law 09-08 CNDP preparation notes (not legal advice).

Self-hosters can set `DO_NOT_TRACK=1` to disable Alchemy CLI telemetry; AttijariFlare itself sends no telemetry. The hosted instance uses cookie-free Cloudflare Web Analytics as disclosed in [PRIVACY.md](PRIVACY.md).
