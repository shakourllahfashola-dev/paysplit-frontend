# PaySplit Frontend (Next.js + TypeScript)

PaySplit's web application built independently with **Next.js 16 (App Router)**, **React 19**, strict **TypeScript** (`strict: true`, `noUncheckedIndexedAccess: true`), and **Tailwind CSS v4**, delivering the marketing site, customer authentication, 3-step KYC onboarding, customer salary-splitting dashboard, and an isolated Admin Operations Portal.

---

## 1. Architecture & Key Engineering Decisions

- **Same-Origin BFF Proxy & `HttpOnly` Cookie Isolation (`src/server/bff/`, `src/app/api/`):**
  - Customer sessions (`ps_session`, `ps_refresh`) and Admin sessions (`ps_admin_session`, `ps_admin_refresh`) are stored exclusively in `HttpOnly; SameSite=Lax` cookies (`Secure` in production).
  - Raw JWTs and refresh tokens are stripped in [auth-route.ts](src/server/bff/auth-route.ts) before responses reach the browser; client JavaScript, `localStorage`, and `sessionStorage` never hold tokens.
  - `/api/proxy/[...path]` automatically rotates expired access tokens using the portal's isolated refresh cookie and retries once on transient `502`/`503`/`504` gateway wake-up delays.
- **Route-Group & Middleware Isolation (`src/proxy.ts`):**
  - Unauthenticated access to customer portals (`/dashboard`, `/wallets`, `/beneficiaries`, `/split-rules`, `/split-history`, `/transactions`, `/settings`, `/onboarding`) redirects to `/login`.
  - Unauthenticated access to admin portals (`/admin/*`) redirects to `/admin/login`. Customer cookies cannot satisfy Admin routes and vice versa.
- **Strict Type Safety & OpenAPI Codegen:**
  - Zero `any`. TypeScript schema types in `src/lib/api/schema.d.ts` generate directly from the Go backend's `/openapi.yaml` via `pnpm api:types`.
- **Financial & Visual Fidelity:**
  - Integer minor-unit currency utilities (`kobo -> ₦`) and basis-point formatters live in `src/lib/money.ts`.
  - Design tokens (`@theme`) in `src/app/globals.css` follow the PaySplit Figma design palette with WCAG 2.2 AA contrast pairings (`>= 4.5:1`), `tabular-money` numerals, desktop tables adapting to compact mobile cards (`390px`), and full `loading`/`empty`/`error`/`success` states.

---

## 2. Technology Stack

- **Framework & UI:** Next.js `16.x` App Router, React `19.x`, TypeScript `5.x`, Tailwind CSS v4 (`@tailwindcss/postcss`), Radix UI (`@radix-ui/react-dialog`, `@radix-ui/react-slot`), `lucide-react`, `sileo`
- **Data & Forms:** `@tanstack/react-query` v5, `react-hook-form`, `zod` v4 (`@hookform/resolvers`), `openapi-typescript`
- **Testing & QA:** Vitest + React Testing Library (`@testing-library/react`), Playwright (`@playwright/test`), `@axe-core/playwright`

---

## 3. Folder Overview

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
├── docs/                       # ARCHITECTURE.md, REQUIREMENTS_ANALYSIS.md, VISUAL_VERIFICATION_CHECKLIST.md, SECURITY_AND_QA_REPORT.md
├── next.config.ts              # Security headers (nosniff, DENY, Referrer-Policy, Permissions-Policy)
└── .env.example
```

---

## 4. Prerequisites, Environment & Installation

- **Node.js:** `20+`
- **Package Manager:** `pnpm`
- **Backend:** Running PaySplit Go API (default `http://localhost:8080`)

```bash
cp .env.example .env.local
pnpm install
```

### Environment Variables (`.env.example`)

| Variable | Description |
| :--- | :--- |
| `BACKEND_API_URL` | Server-only URL of the PaySplit Go backend (`http://localhost:8080`) |
| `NEXT_PUBLIC_APP_URL` | Public browser origin (`http://localhost:3000`) |
| `OPENAPI_URL` | Backend OpenAPI 3.1 endpoint used by `pnpm api:types` (`http://localhost:8080/openapi.yaml`) |

---

## 5. Running the Application & Regenerating Types

Start the development server (requires the Go backend running on `:8080`):

```bash
pnpm dev
```

Or run the production build locally:

```bash
pnpm build
pnpm start
```

Regenerate TypeScript definitions from the running Go API:

```bash
pnpm api:types
```

---

## 6. Running Tests & Verification

```bash
# Static type safety, lint, unit tests, and Next.js production build
pnpm typecheck
pnpm lint
pnpm test
pnpm build

# Full-stack Playwright E2E + @axe-core/playwright (requires running Go API + Next.js server)
pnpm test:e2e
```

---

## 7. Supporting Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- [docs/REQUIREMENTS_ANALYSIS.md](docs/REQUIREMENTS_ANALYSIS.md)
- [docs/VISUAL_VERIFICATION_CHECKLIST.md](docs/VISUAL_VERIFICATION_CHECKLIST.md)
- [docs/SECURITY_AND_QA_REPORT.md](docs/SECURITY_AND_QA_REPORT.md)
