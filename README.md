# Presty Web (`presty-web`)

Frontend web application for **Presty** (*Crédito personal con reglas claras, cuentas exactas y reputación real*), designed with **Google Stitch MCP** (`DESIGN.md` synced to Stitch project `4884756322731316090`) and built with **React 18**, **TypeScript**, and **Vite**.

## Screens & Features

- **Public:** Landing page (`/`) and split-screen Institutional Login & Register (`/auth`) supporting both **Live Backend Mode** (`http://localhost:8080`) and **Interactive Demo Mode**.
- **Lender Portal:**
  - `/lender/portfolio` — Ledger-reconciled KPIs, capital recovery bar, and upcoming/overdue installments.
  - `/lender/loans` — Loans table, slide-over **Immutable Ledger (`ledger_entries`)** + installments view, and live **Simulador y Nuevo Préstamo** (`FRENCH_AMORTIZATION` vs `FLAT_SIMPLE`, `MONTHLY`/`BIWEEKLY`/`WEEKLY`).
  - `/lender/payments` — Reported payments review with async **OCR AI** extraction badges, deterministic waterfall confirmation (`Late Fee → Interest → Principal`), direct payment recording with `422 OVERPAYMENT_NOT_ALLOWED` guard, and strict **LIFO Reversal**.
  - `/lender/borrowers` — Invite code management, per-lender KYC verification, local blocks, and relationship-scoped **Cross-Lender Credit Profile (`0–1000`) + BCRA cache** drawer.
- **Borrower Portal (Desktop + Mobile-First Bottom Bar):**
  - `/borrower/loans` — Debt overview, next due installment spotlight, and 1-tap **Reportar Pago** with OCR pipeline feedback.
  - `/borrower/credit-profile` — Transparent `0–1000` gauge, factor breakdown, and decoupled BCRA Central de Deudores report.
  - `/borrower/bridge` — Opt-in Bridge lender directory and private join-by-code flow.

## Design System (`DESIGN.md`)

All colors, typography (`Plus Jakarta Sans` + `Inter`), spacing, and `ROUND_FULL` pill geometry are documented in [`DESIGN.md`](DESIGN.md) and synchronized with Google Stitch.

## Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

To connect directly to the Spring Boot backend (`alanc-sys/presty`), start the backend on port `8080` and switch the toggle on `/auth` to **Live API** (or set `VITE_DEMO_MODE=false` in `.env`).

## Production Build

```bash
npm run build
```
