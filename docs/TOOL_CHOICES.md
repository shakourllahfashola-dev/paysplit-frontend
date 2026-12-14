# PaySplit — Tool, Sandbox, Platform & Architecture Choices (`paysplit-frontend`)

This required deliverable records and justifies every **language**, **framework**, **external sandbox**, **hosting/database platform**, and **developer tool** used to build and deploy **PaySplit** end to end across [`shakourllahfashola-dev/paysplit-frontend`](https://github.com/shakourllahfashola-dev/paysplit-frontend) and [`shakourllahfashola-dev/paysplit-backend`](https://github.com/shakourllahfashola-dev/paysplit-backend).

---

## 1. Languages

### TypeScript 5.8 (`strict: true`, `noUncheckedIndexedAccess: true`) — Frontend & BFF

- **Why chosen:** Financial UIs cannot tolerate implicit `any`, unchecked array indexing, or string/number coercion errors. Strict TypeScript catches nullable fields, missing status variants, and minor-unit (`kobo`) type mismatches at compile time before code reaches production.
- **Why over plain JavaScript / loose TypeScript:** Enables zero-cost compile-time verification against `src/lib/api/schema.d.ts` generated directly from the Go backend's OpenAPI 3.1 contract (`/openapi.yaml`).

### Go 1.25.1 — Backend Core, Double-Entry Ledger & Split Engine

- **Why chosen:** Compiles to a single static binary (`CGO_ENABLED=0`) with minimal memory footprint and sub-second container startup on 512 MB free-tier hosts, while offering explicit error propagation, goroutines, and overflow-safe integer minor-unit arithmetic (`int64` kobo + `int32` basis points via `math/big`).

### SQL (PostgreSQL) — Financial Ledger & Locking

- **Why chosen:** Double-entry accounting requires strict relational ACID guarantees, pessimistic row locking (`SELECT ... FOR UPDATE`), unique idempotency constraints, and database-enforced invariants (`CHECK` constraints on ledger entries and balances).

---

## 2. Frameworks & Core Libraries

### Next.js 16 (App Router, Turbopack) + React 19 — Web App & Same-Origin BFF

- **Why chosen:** Unifies the public marketing experience (`(marketing)`), customer auth & onboarding (`(auth)`, `(onboarding)`), customer salary-splitting app (`(dashboard)`), isolated admin operations console (`(admin)`), server-side portal guard (`src/proxy.ts`), and same-origin BFF cookie proxy (`/api/proxy/[...path]`) inside a single Vercel-native deployment.
- **Why the `/api/proxy/*` BFF pattern was chosen over direct browser-to-Koyeb calls:**
  1. Vercel (`app-paysplit.vercel.app`) and Koyeb (`app-paysplit-api.cloud.mistral.run`) are cross-site origins; modern browsers block cross-site cookies, while storing JWTs in `localStorage` exposes financial sessions to XSS.
  2. Our Next.js Route Handlers store tokens exclusively in same-origin `HttpOnly; SameSite=Lax` cookies (`Secure` in production) with strict portal isolation (`ps_session`/`ps_refresh` for Customers vs. `ps_admin_session`/`ps_admin_refresh` for Admins) and strip raw tokens in `src/server/bff/auth-route.ts`.
  3. The BFF handles transparent token refresh on `401`, enforces 45-second upstream timeouts (`maxDuration = 60`), retries transient `GET` `502`/`503`/`504` responses once (`2.5s` delay) during free-tier wake-ups, and normalizes gateway timeouts into structured RFC 9457 `BACKEND_WAKEUP` `ProblemDetail` payloads.

### Tailwind CSS v4 + Radix UI + Lucide + Sileo

- **Why chosen:** Tailwind v4's CSS-first `@theme` directive maps design tokens directly from the PaySplit Figma file (`lvhOGOmnrBQYJDRNdbIP9D`) with zero runtime CSS-in-JS bundle cost. Radix UI primitives (`@radix-ui/react-dialog`, `@radix-ui/react-checkbox`, `@radix-ui/react-slot`) provide accessible modal dialogs, keyboard navigation, and ARIA wiring for WCAG 2.2 AA compliance, paired with custom pure-SVG financial charts, `ResponsiveDataView` (desktop table -> mobile card adaptation), and Sileo notifications + inline `<ErrorBanner>` alerts.

### TanStack Query v5 + React Hook Form + Zod v4

- **Why chosen:** TanStack Query manages server-state caching, deterministic invalidation across balances, wallets, beneficiaries, split rules, and transaction tables, and failure retry handling. React Hook Form + Zod v4 enforce client-side schema validation and exact Naira-to-kobo integer conversion (`parseMajorToMinor` / `parsePercentToBps`) without floating-point drift.

### `chi/v5` + `pgx/v5` + Embedded SQL Migrations + `go-pdf/fpdf` (Backend)

- **Why chosen:** `go-chi/chi/v5` stays idiomatically aligned with Go's `net/http` standard library, `jackc/pgx/v5` (`pgxpool`) gives direct control over ACID transactions and sorted-UUID `SELECT ... FOR UPDATE` row locking without ORM overhead, and embedded sequential SQL migrations (`migrations/000001..000007`) keep schemas deterministic across local Docker and Supabase production. Pure-Go `go-pdf/fpdf`, `golang.org/x/time/rate`, and PostgreSQL advisory locks (`pg_try_advisory_xact_lock`) eliminate external Redis and headless Chromium dependencies on free-tier hosting.

---

## 3. External Sandboxes & Integrations

All third-party integrations sit behind vendor-agnostic Go domain interfaces (`PaymentGateway`, `KYCVerifier`, `EmailSender`) in `paysplit-backend` so core financial logic never depends directly on vendor HTTP details.

- **Paystack (Test Mode Sandbox):** Chosen because PaySplit's core Nigerian salary-splitting flow requires Dedicated Virtual Accounts (DVA) for salary inflow, Nigerian bank list & 10-digit NUBAN account-name resolution, idempotent outward bank transfers (`PENDING_PAYOUT` -> `COMPLETED`/`REVERSED`), and HMAC-SHA512 signed webhook ingestion (`webhook_events`).
- **Dojah (Sandbox):** Chosen for Nigerian identity verification (`BVN` and `NIN`) and selfie/liveness checks via `RegionRouter`, paired with SHA-256 deduplication hashes, masked PII storage, built-in one-click sandbox test credentials on `/onboarding/kyc`, and an International Passport/Driver's License fallback routed to Admin compliance review.
- **Brevo (Free Tier HTTPS Transactional Email) + Resend Fallback:** Cloud free tiers block raw SMTP ports, and Resend's unverified-domain sandbox only delivers to the account owner's email address. Brevo's `/v3/smtp/email` HTTPS REST API lets a verified sender address deliver real branded OTP, password-reset, payday-reminder, and split-summary emails to **any reviewer's inbox** without purchasing a custom domain, while Resend remains supported behind `RoutingSender`.

---

## 4. Hosting & Database Platforms (Free Tier)

- **Vercel Free Tier (`https://app-paysplit.vercel.app`):** Chosen for zero-cost global CDN delivery, native Next.js 16 App Router & `src/proxy.ts` support, automatic preview/production deployments, and serverless BFF Route Handlers (`maxDuration = 60`).
- **Koyeb Free Tier (`https://app-paysplit-api.cloud.mistral.run`):** Chosen to host the containerized Go 1.25 API binary for free with custom domain TLS and `/healthz` / `/readyz` health probes. Our multi-stage `Dockerfile` builds a statically linked Go binary (`CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w"`) inside `gcr.io/distroless/static-debian12:nonroot`, keeping memory and container size tiny inside the 512 MB RAM ceiling.
- **Supabase Free Tier (PostgreSQL via Supavisor IPv4 Session Pooler `:5432`):** Chosen for managed PostgreSQL persistence (`eu-west-1`). We connect strictly via **Session Pooler (`:5432`)** rather than Transaction Pooler (`:6543`) because embedded advisory-locked SQL migrations and `pg_try_advisory_xact_lock` background jobs require session-level PostgreSQL connection state.

---

## 5. Developer, Design, Contract & Testing Tools

- **OpenAPI 3.1 (`openapi.yaml`) + `openapi-typescript`:** Generates `src/lib/api/schema.d.ts` directly from `/openapi.yaml` (`pnpm api:types`), guaranteeing end-to-end API contract sync between Go and TypeScript.
- **Figma + Composio MCP:** Used to inspect frames, typography, spacing, and tokens directly from the PaySplit Figma file (`lvhOGOmnrBQYJDRNdbIP9D`), verified in [`docs/VISUAL_VERIFICATION_CHECKLIST.md`](VISUAL_VERIFICATION_CHECKLIST.md).
- **Vitest + React Testing Library + Playwright + `@axe-core/playwright`:** Verifies unit kobo math, Zod v4 validation, BFF cookie stripping, RFC 9457 error parsing, full customer & admin E2E journeys against the compiled Go binary + PostgreSQL, and automated WCAG 2.2 AA accessibility compliance at desktop (`1440px`) and mobile (`390px`) ([`docs/SECURITY_AND_QA_REPORT.md`](SECURITY_AND_QA_REPORT.md)).
- **`pnpm` + ESLint 9 + Go `go vet` / `go test -race` + Docker Compose:** Enforces deterministic package management, strict TypeScript/ESLint gates, race-free Go unit & live PostgreSQL integration tests, and one-command local PostgreSQL 16 provisioning.

See [`shakourllahfashola-dev/paysplit-backend/docs/TOOL_CHOICES.md`](https://github.com/shakourllahfashola-dev/paysplit-backend/blob/main/docs/TOOL_CHOICES.md) and [`shakourllahfashola-dev/paysplit-backend/docs/ARCHITECTURE.md`](https://github.com/shakourllahfashola-dev/paysplit-backend/blob/main/docs/ARCHITECTURE.md) for the companion backend documentation.
