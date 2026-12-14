# PaySplit Frontend (`shakourllahfashola-dev/paysplit-frontend`)

Production-grade **Next.js 16 + React 19 + TypeScript** web application for **PaySplit** — a personal-finance fintech platform that automatically splits incoming salary deposits across internal savings wallets and external bank beneficiaries according to user-defined priority rules, backed by an immutable double-entry ledger.

This repository delivers the public marketing site, Customer onboarding & KYC flow, Customer salary-splitting dashboard, same-origin Backend-for-Frontend (BFF) cookie proxy, and isolated Admin operations console. It integrates directly with the Go + PostgreSQL backend at [`shakourllahfashola-dev/paysplit-backend`](https://github.com/shakourllahfashola-dev/paysplit-backend).

---

## Submission Deliverables & Live Links

| Deliverable Criterion | Resource / Link |
| :--- | :--- |
| **Live Web App (Free Host — Vercel)** | [https://app-paysplit.vercel.app](https://app-paysplit.vercel.app) |
| **Live Admin Console (Free Host — Vercel)** | [https://app-paysplit.vercel.app/admin/login](https://app-paysplit.vercel.app/admin/login) |
| **Live Backend API (Free Host — Koyeb)** | [https://app-paysplit-api.cloud.mistral.run](https://app-paysplit-api.cloud.mistral.run) ([Health Check](https://app-paysplit-api.cloud.mistral.run/api/v1/system/health)) |
| **Live OpenAPI 3.1 Specification** | [https://app-paysplit-api.cloud.mistral.run/openapi.yaml](https://app-paysplit-api.cloud.mistral.run/openapi.yaml) |
| **Product Demo Video (4m 51s, 1080p)** | [Watch Walkthrough on Google Drive](https://drive.google.com/file/d/12-0r16XvsKaj0m5oVlmeMfrR2RqZvpxo/view?usp=sharing) |
| **Public Frontend Repository** | [`https://github.com/shakourllahfashola-dev/paysplit-frontend`](https://github.com/shakourllahfashola-dev/paysplit-frontend) |
| **Public Backend Repository** | [`https://github.com/shakourllahfashola-dev/paysplit-backend`](https://github.com/shakourllahfashola-dev/paysplit-backend) |
| **Overview of Approach** | [Overview of Approach & Architecture](#overview-of-approach--architecture) & [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) |
| **Setup & How to Run** | [Local Setup & How to Run](#local-setup--how-to-run) |
| **Tool-Choice Writeup (Required)** | [Tool-Choice Writeup](#tool-choice-writeup-languages-frameworks-sandboxes-platforms--tools) & [`docs/TOOL_CHOICES.md`](docs/TOOL_CHOICES.md) |
| **Security, A11y & Visual QA Reports** | [`docs/SECURITY_AND_QA_REPORT.md`](docs/SECURITY_AND_QA_REPORT.md) & [`docs/VISUAL_VERIFICATION_CHECKLIST.md`](docs/VISUAL_VERIFICATION_CHECKLIST.md) |

### Live Reviewer Demo Credentials (Admin Console)

- **Admin Console URL:** [https://app-paysplit.vercel.app/admin/login](https://app-paysplit.vercel.app/admin/login)
- **Email:** `admin@paysplit.ng`
- **Password:** `PsAdmin!7fdb09592754fab19A`
- **Note:** Shared live reviewer admin account — please do not change this password so other reviewers can test.

> **Note on Free-Tier Cold Starts:** The Go backend runs as a static distroless binary on Koyeb's free tier (`512 MB` RAM), which sleeps after idle periods. Because it is a compiled Go binary (no JVM warm-up), wake-up typically completes within a few seconds, and the Next.js BFF (`/api/proxy/*`) extends upstream timeouts (`45s`), retries transient `GET` `502`/`503`/`504` wake-up responses once (`2.5s` delay), and maps gateway delays to structured RFC 9457 `BACKEND_WAKEUP` alerts rather than raw errors.

---

## Overview of Approach & Architecture

PaySplit was engineered end-to-end around four core principles: **zero-token-exposure security**, **integer-exact financial accounting**, **strict frontend-backend contract safety**, and **accessible Figma fidelity**.

```text
┌──────────────────────────────────────────────────┐
│          Browser (Customer & Admin UI)           │
└────────────────────────┬─────────────────────────┘
                         │ Same-Origin HTTPS
                         │ HttpOnly Session Cookies
                         ▼
┌──────────────────────────────────────────────────┐
│       Next.js 16 Guard & BFF (Vercel Free)       │
│       src/proxy.ts  •  /api/proxy/[...path]      │
└────────────────────────┬─────────────────────────┘
                         │ Bearer JWT +
                         │ Idempotency-Key
                         ▼
┌──────────────────────────────────────────────────┐
│    Go 1.25 Modular Monolith (chi/v5, Koyeb)      │
│    Auth • KYC • Split Engine • Ledger • Admin    │
└───────────┬──────────────────────────┬───────────┘
            │                          │
  SELECT FOR UPDATE              Hexagonal Ports
 Double-Entry Ledger             & Signed Webhooks
            │                          │
            ▼                          ▼
┌───────────────────────┐  ┌───────────────────────┐
│   PostgreSQL (pgx/v5) │  │  External Sandboxes   │
│  Supabase Pool :5432  │  │ Paystack•Dojah•Brevo  │
└───────────────────────┘  └───────────────────────┘
```

### 1. Same-Origin BFF Auth & Portal Isolation

- **Why a BFF Proxy:** Vercel (`app-paysplit.vercel.app`) and Koyeb (`app-paysplit-api.cloud.mistral.run`) live on separate origins. Storing raw JWTs in `localStorage` exposes financial sessions to XSS, while cross-site third-party cookies are blocked by modern browsers.
- **How It Works:** All authenticated browser requests target same-origin Next.js Route Handlers under `/api/proxy/[...path]` (`src/app/api/proxy/[...path]/route.ts`) and `/api/auth/*` / `/api/admin/auth/*` (`src/server/bff/auth-route.ts`). The BFF translates `HttpOnly; SameSite=Lax` (`Secure` in production) cookies into upstream `Authorization: Bearer` headers, strips raw tokens before returning JSON to the browser, transparently rotates expired 15-minute access tokens on `401`, and enforces zero secrets in `NEXT_PUBLIC_*` variables.
- **Strict Customer vs. Admin Separation:** Customer sessions (`ps_session` / `ps_refresh`) and Admin sessions (`ps_admin_session` / `ps_admin_refresh`) use isolated cookies, separate route groups (`(dashboard)` vs. `(admin)`), server-side navigation guards in [`src/proxy.ts`](src/proxy.ts), and Go backend RBAC middleware (`RoleCustomer` vs. `RoleAdmin`).

### 2. Integer Minor-Unit Money Math, Priority Splits & Returned-Funds Exclusion

- **Zero Floating-Point Drift:** Every monetary value across forms, API payloads, and [`src/lib/money.ts`](src/lib/money.ts) is represented in integer minor units (`kobo`, where `₦1.00 = 100 kobo`), and percentage rules use integer basis points (`1–10,000 bps`, where `10,000 bps = 100.00%`) with deterministic floor division on the backend.
- **Priority Rules (`1`–`10`) & Clear Destination Semantics:** Users configure fixed-amount or percentage split rules across **Internal Savings Wallets** (instant ledger allocation) and **External Bank Beneficiaries** (NUBAN-verified Paystack bank transfers), ordered from Priority `1` (highest) to `10` (lowest). Any unallocated remainder stays safely in the user's Available Salary balance.
- **Returned-Funds Exclusion & Idempotency:** Recalling funds from an internal Wallet back to Available Salary via **Move to Salary** preserves spendable liquidity while excluding recalled amounts from automatic or manual `Run Now` re-splitting. High-impact financial mutations attach `Idempotency-Key` headers so retries or double-clicks never duplicate movements.

### 3. Compile-Time Contract Safety & Cold-Start Resilience

- **OpenAPI Single Source of Truth:** Frontend DTO types ([`src/lib/api/schema.d.ts`](src/lib/api/schema.d.ts)) are generated directly from the Go backend's OpenAPI 3.1 specification (`/openapi.yaml`) via `openapi-typescript`, paired with TypeScript `strict: true` and `noUncheckedIndexedAccess: true` (zero `any`).
- **RFC 9457 Error Handling:** Upstream validation, domain, rate-limit, and cold-start errors are parsed as structured RFC 9457 `ProblemDetail` payloads (`ApiError`) and rendered via accessible inline `<ErrorBanner>` alerts and Sileo toast notifications.

### 4. Design System Fidelity, Complete Financial States & WCAG 2.2 AA

- **Figma Parity + Accessible Contrast:** Tailwind CSS v4 `@theme` tokens in [`src/app/globals.css`](src/app/globals.css) map directly from the PaySplit Figma file (`lvhOGOmnrBQYJDRNdbIP9D`), pairing brand accents (`#33A7F5`) with WCAG 2.2 AA compliant primary CTA/text pairings (`#1F6493`, `#5F5F5F` muted text `>= 6.1:1`) and `.tabular-money` numeric alignment.
- **5 Complete UI States & Responsive Views:** Every screen implements `default`, `empty`, `loading`, `error`, and `success` states, distinguishes _expected payday dates_ from _confirmed salary receipts_, and adapts desktop financial tables (`1440px`) into compact mobile card lists (`390px`) with zero horizontal overflow (`>= 44px` touch targets, automated `@axe-core/playwright` WCAG 2.2 AA scans).

---

## Implemented Routes & Folder Overview

- **Public Marketing, Legal & Customer Auth:** `/`, `/terms`, `/privacy`, `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password`
- **Customer Onboarding & KYC:** `/onboarding/profile`, `/onboarding/kyc` (Nigeria BVN/NIN via Dojah Sandbox + International Passport/Driver's License), `/onboarding/liveness`
- **Customer Portal:** `/dashboard`, `/wallets`, `/wallets/[id]`, `/beneficiaries`, `/beneficiaries/[id]`, `/split-rules`, `/split-history`, `/transactions` (CSV/PDF statement & pure-Go PDF receipt export), `/settings`
- **Isolated Admin Operations Console:** `/admin/login`, `/admin/forgot-password`, `/admin/reset-password`, `/admin`, `/admin/users`, `/admin/users/[id]`, `/admin/transactions`, `/admin/pay-in` (Test Pay-In simulator), `/admin/settings`

```text
paysplit-frontend/
├── src/
│   ├── app/
│   │   ├── (marketing)/        # /, /privacy, /terms
│   │   ├── (auth)/             # /login, /register, /verify-email, /forgot-password, /reset-password
│   │   ├── (onboarding)/       # /onboarding/{profile,kyc,liveness}
│   │   ├── (dashboard)/        # /dashboard, /wallets*, /beneficiaries*, /split-rules, /split-history, /transactions, /settings
│   │   ├── (admin)/            # /admin/login, /admin/forgot-password, /admin/reset-password, /admin, /admin/users*, /admin/transactions, /admin/pay-in, /admin/settings
│   │   └── api/                # Same-origin BFF /api/auth/*, /api/admin/auth/*, /api/proxy/[...path]
│   ├── proxy.ts                # Server edge/middleware session & portal guard
│   ├── server/bff/             # Cookies, upstream fetch + retry, auth route helpers
│   ├── lib/                    # apiFetch, RFC 9457 ProblemDetail parser, queryKeys, money math, OpenAPI schema.d.ts
│   ├── ui/                     # Design primitives (ui/primitives) and shells (ui/shells)
│   └── modules/                # Feature hooks (modules/api), Zod schemas, contracts, charts, modals
├── e2e/                        # Playwright E2E + @axe-core/playwright WCAG 2.2 AA specs
├── docs/                       # ARCHITECTURE.md, TOOL_CHOICES.md, SECURITY_AND_QA_REPORT.md, VISUAL_VERIFICATION_CHECKLIST.md
├── next.config.ts              # Security headers (nosniff, DENY, Referrer-Policy, Permissions-Policy)
└── .env.example
```

---

## Local Setup & How to Run

### Prerequisites

- **Node.js** `>= 20.9.0`
- **pnpm** `9.x` (`corepack enable`)
- **Running Backend API:** Either run [`paysplit-backend`](https://github.com/shakourllahfashola-dev/paysplit-backend) locally on `http://localhost:8080` (recommended for full local development) or point `BACKEND_API_URL` to `https://app-paysplit-api.cloud.mistral.run`.

### Environment Variables (`.env.local`)

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

| Variable | Scope | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `BACKEND_API_URL` | Server-only (BFF) | `http://localhost:8080` | Upstream Go API origin consumed exclusively by `/api/proxy/*` and auth routes |
| `NEXT_PUBLIC_APP_URL` | Client-safe | `http://localhost:3000` | Public frontend base URL (never store secrets in `NEXT_PUBLIC_*`) |
| `OPENAPI_URL` | CLI-only (`api:types`) | `http://localhost:8080/openapi.yaml` | OpenAPI 3.1 YAML endpoint used to regenerate `src/lib/api/schema.d.ts` |

### Step-by-Step Startup

1. **Clone and install dependencies:**
   ```bash
   git clone https://github.com/shakourllahfashola-dev/paysplit-frontend.git
   cd paysplit-frontend
   pnpm install
   ```
2. **Configure `.env.local`:**
   ```bash
   cp .env.example .env.local
   ```
3. **Start the development server (Turbopack on `http://localhost:3000`):**
   ```bash
   pnpm dev
   ```
4. **(Optional) Build and run the production bundle locally:**
   ```bash
   pnpm build && pnpm start
   ```
5. **(Optional) Sync TypeScript types against a running Go backend:**
   ```bash
   pnpm api:types
   ```

### Reviewer End-to-End Walkthrough & Sandbox Test Data

1. **Register & Verify Email (`/register` -> `/verify-email`):** Sign up with a real email address to receive the 6-digit OTP via Brevo transactional email (or structured backend logs when running locally without email provider keys).
2. **Complete Profile & Sandbox KYC (`/onboarding/profile` -> `/onboarding/kyc` -> `/onboarding/liveness`):**
   - On `/onboarding/kyc`, click one of the built-in **Dojah Sandbox** test credentials (`BVN: 22222222222` or `NIN: 70123456789`) to auto-fill and test Nigeria identity verification, then complete the biometric liveness step to provision your dedicated virtual salary account.
3. **Create Destinations (`/wallets` & `/beneficiaries`):**
   - Create internal savings wallets (e.g., _Emergency Savings_ with a target amount) and external Nigerian bank beneficiaries (resolved via Paystack NUBAN lookup).
4. **Define Priority Split Rules (`/split-rules`):**
   - Add percentage and fixed-amount rules ordered by priority `1`–`10` (for example, on a `₦600,000` salary: `10%` to investments, `₦100,000` to Mother, `₦50,000` to Brother, and `₦200,000` to Savings).
5. **Simulate Salary Inflow & Automatic Split (`/admin/pay-in`, `/admin/users/[id]`, or `/split-rules`):**
   - Log in at [`/admin/login`](https://app-paysplit.vercel.app/admin/login) using the live reviewer credentials (`admin@paysplit.ng` / `PsAdmin!7fdb09592754fab19A`; when running locally with `SEED_ADMIN_ENABLED=true`, `.env.example` defaults to `admin@paysplit.ng` / `AdminPaySplit123!`) and trigger a **Simulate Salary Pay-In** to the customer's virtual account — or click **Run Now** on `/split-rules` when available salary balance is present.
6. **Audit Movements, Recall Funds & Exports (`/split-history`, `/transactions`, `/wallets/[id]`):**
   - Inspect per-rule execution outcomes, double-entry transaction records, downloadable **PDF receipts**, **CSV / PDF account statements**, and instant **Move to Salary** wallet recalls.

### Verification & Test Commands

```bash
pnpm typecheck   # Strict TypeScript check (tsc --noEmit)
pnpm lint        # ESLint 9 flat-config check
pnpm test        # Vitest + React Testing Library unit & component suite
pnpm build       # Production Next.js 16 build verification
pnpm test:e2e    # Playwright E2E + @axe-core/playwright WCAG 2.2 AA audits (requires running Go API + Next.js)
```

---

## Tool-Choice Writeup: Languages, Frameworks, Sandboxes, Platforms & Tools

> Full cross-stack architectural rationales and trade-offs are also documented in [`docs/TOOL_CHOICES.md`](docs/TOOL_CHOICES.md) and [`paysplit-backend/docs/TOOL_CHOICES.md`](https://github.com/shakourllahfashola-dev/paysplit-backend/blob/main/docs/TOOL_CHOICES.md).

### 1. Languages

| Choice | Why We Chose It |
| :--- | :--- |
| **TypeScript 5.8 (`strict: true`, `noUncheckedIndexedAccess: true`)** | Eliminates runtime `undefined` property bugs, prevents floating-point/string money confusion, and enforces 1:1 compile-time alignment with OpenAPI-generated backend DTOs without `any` casts. |
| **Go 1.25.1** _(Backend)_ | Delivers fast native static binaries, low idle/steady-state memory usage inside 512 MB free-tier containers, explicit error handling, goroutine concurrency, and deterministic `int64` kobo / `int32` basis-point math. |
| **SQL / PostgreSQL** _(Persistence)_ | Enforces relational ACID constraints, `SELECT ... FOR UPDATE` row-level locks, unique idempotency indexes, and `CHECK` double-entry ledger invariants (`SUM(DEBIT) == SUM(CREDIT)`) directly inside the database engine. |

### 2. Frameworks & Core Libraries

| Choice | Why We Chose It |
| :--- | :--- |
| **Next.js 16 (App Router, Turbopack) + React 19** | Combines fast server-rendered marketing/layout shells, isolated route groups (`(marketing)`, `(auth)`, `(onboarding)`, `(dashboard)`, `(admin)`), `src/proxy.ts` server-side auth guarding, and built-in Route Handlers for the `/api/proxy/*` BFF cookie layer in one deployable unit. |
| **Tailwind CSS v4 + Radix UI + Lucide + Sileo** | CSS-first `@theme` tokens map Figma design variables cleanly without runtime CSS-in-JS overhead; Radix UI primitives provide accessible focus traps, keyboard navigation, and ARIA semantics for WCAG 2.2 AA compliance. |
| **TanStack Query v5 + React Hook Form + Zod v4** | TanStack Query provides deterministic cache invalidation across balances, wallets, split rules, and transactions after mutations; React Hook Form + Zod validate Naira-to-kobo amounts, 11-digit BVN/NIN inputs, and 10-digit NUBAN numbers before network submission. |
| **`chi/v5` + `pgx/v5` + Embedded SQL Migrations** _(Backend)_ | Lightweight standard-library-compatible HTTP routing, high-performance PostgreSQL pooling (`pgxpool`), and embedded sequential SQL migrations (`migrations/000001..000007`) without heavy ORM magic or reflection overhead. |
| **PostgreSQL Advisory Locks + `go-pdf/fpdf` + `golang.org/x/time/rate`** _(Backend)_ | Replaces external Redis and headless Chromium with zero-cost, low-memory equivalents so multi-instance job coordination (`pg_try_advisory_xact_lock`), per-key rate limiting, and PDF receipt/statement generation run comfortably inside a single 512 MB container. |

### 3. External Sandboxes & Integrations

| Sandbox / Provider | Why We Chose It |
| :--- | :--- |
| **Paystack (Test Mode)** | Industry-standard Nigerian payment rail supporting Dedicated Virtual Accounts (DVA), Nigerian bank directory & 10-digit NUBAN account-name resolution, outward bank transfers, and HMAC-SHA512 signed webhooks behind the `PaymentGateway` domain port. |
| **Dojah (Sandbox)** | Purpose-built African KYC sandbox providing Nigerian BVN/NIN lookup and selfie liveness verification behind `KYCVerifier` + `RegionRouter`, paired with SHA-256 deduplication hashes, masked identifier storage, and an International document fallback path. |
| **Brevo (Free Tier HTTPS API) + Resend Fallback** | PaaS free tiers block outbound SMTP ports, and Resend's free sandbox restricts unverified-domain delivery to the account owner's email. Brevo's `/v3/smtp/email` HTTPS API delivers real OTP and split-notification emails from a verified sender address to any reviewer's inbox without requiring a paid custom domain, while keeping Resend wired behind the same `EmailSender` routing adapter. |

### 4. Hosting & Database Platforms (Free Tier)

| Platform | Why We Chose It |
| :--- | :--- |
| **Vercel Free Tier** _(Frontend + BFF)_ | Native Next.js 16 hosting for `https://app-paysplit.vercel.app` with zero-config preview/production deployments, global edge TLS, and serverless Function execution (`maxDuration = 60`) for our same-origin `/api/proxy/*` BFF. |
| **Koyeb Free Tier** _(Backend Distroless Container)_ | Hosts our static Go 1.25 API binary (`gcr.io/distroless/static-debian12:nonroot`) at `https://app-paysplit-api.cloud.mistral.run` for free, delivering sub-second container startup, tiny RAM footprint under the 512 MB limit, and `/healthz` / `/readyz` health probes. |
| **Supabase Free Tier** _(Managed PostgreSQL)_ | Provides managed PostgreSQL (`eu-west-1`) over IPv4 via **Supavisor Session Pooler (`:5432`)** — chosen specifically over Transaction Pooler (`:6543`) because advisory-locked migrations and background worker locks (`pg_try_advisory_xact_lock`) require session-level connection stability. |

### 5. Developer, Contract, Design & Quality Tools

| Tool | Why We Chose It |
| :--- | :--- |
| **OpenAPI 3.1 (`openapi.yaml`) + `openapi-typescript`** | Eliminates hand-coded DTO drift by generating frontend TypeScript contracts (`src/lib/api/schema.d.ts`) directly from the Go backend's live `/openapi.yaml` specification. |
| **Figma + Composio MCP** | Enabled direct programmatic extraction of color tokens, typography scales, spacing, and frame hierarchies from the official PaySplit Figma file (`lvhOGOmnrBQYJDRNdbIP9D`). |
| **Vitest + React Testing Library + Playwright + `@axe-core/playwright`** | Combines fast unit tests for kobo math, Zod schemas, BFF cookie/retry behavior, and RFC 9457 error handling with browser E2E journeys and automated axe-core WCAG 2.2 AA accessibility scans across desktop (`1440px`) and mobile (`390px`). |
| **Go `go test -race` / `go vet` + `pnpm` + Docker Compose** | Guarantees race-free Go concurrency verification against real PostgreSQL 16 (`docker-compose.yml`), reproducible frontend dependencies, and one-command local startup. |
