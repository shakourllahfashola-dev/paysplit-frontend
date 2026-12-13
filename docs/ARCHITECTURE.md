# PaySplit Next.js Frontend Architecture

## 1. Core Design Principles
1. **Strict Figma Fidelity (`lvhOGOmnrBQYJDRNdbIP9D`):** Design tokens in `src/app/globals.css` (`@theme`) map directly from the PaySplit Figma file, preserving brand colors (`#33A7F5`, `#1F6493` WCAG AA primary CTA/links), typography (`Inter` + `.tabular-money`), double-nested card surfaces (`#FBFBFB` -> `#FFFFFF`), and responsive layout proportions (`1440px` desktop -> `390px` mobile).
2. **Zero-Token-Exposure BFF Security:** Browser JavaScript never touches JWTs or refresh tokens (`localStorage` / `sessionStorage` are forbidden). All authenticated requests flow through same-origin `/api/proxy/*` Route Handlers translating `HttpOnly; Secure; SameSite=Lax` cookies (`ps_session`/`ps_refresh` for customers, `ps_admin_session`/`ps_admin_refresh` for admins).
3. **Portal Isolation:** Customer and Admin portals maintain separate route groups, cookie pairs, auth endpoints, and `src/proxy.ts` navigation guards.
4. **Integer Minor-Unit Precision:** All financial quantities use integer minor units (`kobo`) and basis points (`1..10,000 bps`) parsed/formatted deterministically without floating-point arithmetic (`src/lib/money.ts`).

## 2. Folder Organization
- `src/app/`: Next.js 16 App Router pages, route groups, global styles, and BFF Route Handlers (`/api/proxy/[...path]`).
- `src/server/bff/`: Server-only cookie management and upstream fetch resilience (timeout, transient gateway retry, RFC 9457 `503 BACKEND_WAKEUP` normalization).
- `src/ui/`: Reusable Figma-aligned design system primitives, layout shells, and providers.
- `src/modules/`: Domain modules (`auth`, `onboarding`, `dashboard`, `destinations`, `splits`, `transactions`, `settings`, `admin`).
- `src/lib/`: Shared utilities (`money.ts`, `cn.ts`, `api/problem.ts`, `api/client.ts`, OpenAPI generated types).
- `e2e/`: Playwright end-to-end journeys and `@axe-core/playwright` WCAG 2.2 AA audits.
