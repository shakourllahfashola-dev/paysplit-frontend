# Visual Verification Checklist — PaySplit Web UI

Reference: PaySplit Figma (`lvhOGOmnrBQYJDRNdbIP9D`) and Design Tokens in `src/app/globals.css`.

## 1. Design Token & Typography Parity
- [x] Brand primary scale (`#33A7F5`, hover `#2986C4`, accessible text/CTA `#1F6493`, `#EBF6FE` tint) mapped in `@theme`.
- [x] Neutral surface hierarchy (`#FFFFFF`, `#FBFBFB`, `#F7F7F7`, `#EBEBEB`, `#D7D7D7`) applied across cards, tables, and form containers.
- [x] Status semantics paired for WCAG AA (`#15803D` on `#EBF9EE`, `#B45309` on `#FFF6EC`, `#C81E1E` on `#FFF0F0`).
- [x] `Inter` font with `tabular-money` (`tabular-nums lining-nums`) applied to all Naira/minor-unit amounts.

## 2. Screen & Layout Coverage (`1440px` Desktop & `390px` Mobile)
| Area | Routes | Desktop (`1440px`) | Mobile (`390px` / Pill Nav) | Interactive Modals & States |
| :--- | :--- | :--- | :--- | :--- |
| Marketing & Legal | `/`, `/privacy`, `/terms` | Hero radial glow + MacBook showcase grid | Stacked hero + Store badges | Blurred backdrop reused on Auth |
| Customer Auth | `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password` | Centered `#FFFFFF` rounded-[20px] modal card | Single-column padding + full-width CTAs | Password reveal, strength checklist, OTP resend cooldown |
| Onboarding & KYC | `/onboarding/profile`, `/onboarding/kyc`, `/onboarding/liveness` | 2-column blue-gradient stepper + `#FBFBFB` container | Stacked stepper & form panel | Masked BVN/NIN preview, `IdentityApprovedModal`, `SalarySetupModal` |
| Customer Dashboard | `/dashboard` | 4-column KPI cards + 8/4 CashFlow & Donut split | Single-column cards + bottom nav pill | `default`, `empty`, `loading`, `error` mode switcher + DVA copy |
| Destinations | `/wallets`, `/wallets/[id]`, `/beneficiaries`, `/beneficiaries/[id]` | 3-column Wallet/Beneficiary cards + detail ledger | Compact mobile stack | `WalletFormModal`, `MoveToSalaryModal`, `BeneficiaryFormModal`, `KycLockedState` |
| Split Rules & History | `/split-rules`, `/split-history` | Split allocation bar + priority cards | Full-width stacked controls | `SplitRuleFormModal` (with `PrioritySlider`), `RunNowModal`, `SplitExecutionDetailModal` |
| Transactions & Settings | `/transactions`, `/settings` | Desktop `DataTable` (`md:block`) + Tabbed settings | Compact card stack (`md:hidden`) | `TransactionReceiptModal`, CSV/PDF export actions, 6 notification toggles, GDPR JSON export |
| Isolated Admin Portal | `/admin/login`, `/admin/forgot-password`, `/admin/reset-password`, `/admin`, `/admin/users`, `/admin/users/[id]`, `/admin/transactions`, `/admin/pay-in`, `/admin/settings` | Dedicated Admin `TopNav` + tables + KPIs | Mobile Admin pill bar + cards | KYC decision actions, Freeze/Unfreeze toggle, Admin Test Pay-In, Audit log |

## 3. PRD Mandatory States Coverage
- [x] All 5 UI states implemented cleanly (`default`, `empty`, `loading`, `error`, `success`).
- [x] Expected Next Payday explicitly labeled **Expected** (never confirmed until settlement).
- [x] Internal Wallets distinguished clearly from External Beneficiaries (`Internal Wallet` vs `External Beneficiary` badges, masked beneficiary numbers `****6789`).
- [x] Returned wallet funds explicitly marked excluded from future automated splitting in `MoveToSalaryModal` and `RunNowModal`.
