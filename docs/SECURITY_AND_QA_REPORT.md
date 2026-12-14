# Security, Accessibility & Quality Assurance Report — PaySplit

## 1. Automated Verification Summary
- **Unit & Integration Tests (`pnpm test` / Vitest + RTL):**
  - Covers money minor-unit & basis-points math (`src/lib/__tests__/money.test.ts`), RFC 9457 ProblemDetail error parsing (`src/lib/api/__tests__/problem.test.ts`), BFF upstream timeout/retry mapping (`src/server/bff/__tests__/upstream.test.ts`), BFF `HttpOnly` auth cookie routes & token stripping (`src/server/bff/__tests__/auth-route.test.ts`), route-guard portal isolation (`src/__tests__/proxy.test.ts`), Zod v4 validation (`src/modules/validation/__tests__/schemas.test.ts`), UI design primitives (`src/ui/primitives/__tests__/primitives.test.tsx`), and live DTO screen rendering (`src/modules/__tests__/screens.test.tsx`).
- **End-to-End Browser Verification (`pnpm exec playwright test`):**
  - Audited against the compiled Go backend (`bin/paysplit-api`), live Docker PostgreSQL 16 database, and Next.js 16 production server across both desktop (`1440x900`) and mobile (`390x844`) viewports.
  - Full-stack journey covers customer registration, email OTP capture & verification, 3-step KYC onboarding + DVA provisioning, expected salary schedule configuration, internal wallet creation, NUBAN beneficiary verification, priority split rule creation, portal boundary redirects, admin authentication, Admin Test Pay-In (`₦850,000.00` with `triggerAutoSplit: true`), and post-split ledger verification (`₦255,000.00` allocated).

## 2. WCAG 2.2 AA Accessibility Audit (`@axe-core/playwright`)
- Tested tags: `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` on every public, onboarding, customer dashboard, destinations, split-rules, transactions, settings, and admin portal view.
- **Defects Identified & Fixed During Phase 6:**
  1. **Color Contrast (`color-contrast`):** Upgraded muted text on `#FFFFFF` / `#FBFBFB` surfaces from `#7C7C7C` (`4.17:1`) to `#5F5F5F` (`text-gray-700`, `>= 6.1:1`), meeting the WCAG 2.2 AA `4.5:1` threshold across all pages and components.
  2. **Accessible Label Matching (`label-content-name-mismatch`):** Aligned the header account link `aria-label` in `src/ui/shells/top-nav.tsx` so its accessible name begins directly with the visible user name.
  3. **Post-Fix Status:** Zero `critical` or `serious` axe-core violations across all audited desktop and mobile screens.

## 3. Security & Privacy Review
- **Session Isolation (`HttpOnly` Cookies):** Customer (`ps_session`, `ps_refresh`) and Admin (`ps_admin_session`, `ps_admin_refresh`) credentials are stored strictly in `HttpOnly; SameSite=Lax` cookies managed by the Next.js BFF (`/api/auth/*`, `/api/admin/auth/*`, `/api/proxy/[...path]`). BFF login/verify routes strip raw JWTs and refresh tokens before returning JSON to client JavaScript. Verified via E2E that `document.cookie`, `localStorage`, and `sessionStorage` never expose session tokens.
- **Portal Route Enforcement:** `src/proxy.ts` enforces fail-closed redirects for unauthenticated requests (`/dashboard` → `/login`, `/admin` → `/admin/login`), and E2E verifies customer sessions cannot access `/admin` while admin sessions cannot cross into customer portals.
- **Security Headers (`next.config.ts`):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(self), microphone=(), geolocation=()`, and `poweredByHeader: false`.
- **PII & Data Integrity:** National identity values (BVN/NIN) are submitted over HTTPS/BFF, masked in UI previews and responses, and NUBAN bank accounts display masked formats (`****6789`) on destination lists.

## 4. Responsive Layout & Error Handling
- Verified zero horizontal scroll overflow (`scrollWidth <= innerWidth + 1`) at both `1440px` desktop and `390px` mobile viewports, with responsive card stacks replacing desktop tables on mobile (`< md`) and a persistent mobile bottom pill bar.
- Upstream gateway failures (`502`/`503`/`504`) trigger a controlled BFF cold-start wake-up retry once and surface typed RFC 9457 `ProblemDetail` alerts with user-actionable retry controls.

## 5. Known Limitations (Local / Free-Tier Environment)
- **Sandbox Provider Fallback:** In local development without live Paystack/Dojah/Brevo API keys, the Go backend routes to deterministic sandbox adapters (and structured log/HTTP-sink email fallback). Real provider keys should be injected before production deployment.
- **Selfie Capture Simulation:** Onboarding biometric liveness sends an encoded frame payload through the live `/api/proxy/v1/kyc/liveness` flow rather than requiring hardware webcam permissions during automated CI runs.
