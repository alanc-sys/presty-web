# Presty Design System (`DESIGN.md`)

**Source of Truth** synchronized between **Google Stitch** (`projects/4884756322731316090`, Design System `assets/1bf575bd1fd2460ea8527152494fa508`) and **`alanc-sys/presty-web`**.

---

## 1. Brand Essence

- **Product:** Presty — Personal Lending Operations & Cross-Lender Credit Profile Platform (Argentina, `ARS`, `America/Argentina/Buenos_Aires`).
- **Tagline:** *Crédito personal con reglas claras, cuentas exactas y reputación real.*
- **Visual Direction:** Institutional Light Fintech — crisp bright surfaces (`#f8f9ff` / `#ffffff`), authoritative obsidian-navy primary ink (`#0b1c30` / `#0f172a`), and trustworthy emerald accents (`#006c49` / `#10b981` / `#059669`). Calm precision, zero visual clutter, tabular-nums financial clarity.

---

## 2. Color Tokens

| Semantic Token | Hex | Usage |
| :--- | :--- | :--- |
| `background` / `surface` | `#f8f9ff` | Main application canvas |
| `surface_container_lowest` | `#ffffff` | Primary cards, tables, modals, auth surfaces |
| `surface_container_low` | `#eff4ff` | Subtle secondary panels, sidebar active hover, summary boxes |
| `surface_container` | `#e5eeff` | Soft tinted callouts, table headers |
| `surface_container_high` | `#dce9ff` | Elevated badges, interactive pill fills |
| `on_background` / `on_surface` | `#0b1c30` | Primary body & heading ink |
| `on_surface_variant` | `#45464d` | Secondary metadata, labels, subtitles |
| `outline` | `#76777d` | Input focus / secondary icon strokes |
| `outline_variant` | `#c6c6cd` | 1px hairline card & table dividers |
| `primary` / `overridePrimaryColor` | `#0f172a` | High-authority primary buttons, active tabs, navigation headings |
| `primary_container` | `#131b2e` | Dark brand callouts, hero contrast panels |
| `secondary` | `#006c49` | Institutional emerald actions, confirmed states, on-time score factors |
| `overrideSecondaryColor` | `#10b981` | Positive indicators, progress fills, score gauges (`GOOD` / `EXCELLENT`) |
| `overrideTertiaryColor` | `#059669` | Emerald hover & verified KYC badges |
| `secondary_container` | `#6cf8bb` | High-emphasis positive pill highlights |
| `error` | `#ba1a1a` | Delinquency (`DELINQUENT` / `OVERDUE`), `422` overpayment alerts, blocks |
| `error_container` | `#ffdad6` | Soft error alert backgrounds |
| `warning` | `#b45309` | Pending verification (`PENDING_VERIFICATION`), BCRA degradation (`UNAVAILABLE`), `RISKY` score |
| `warning_container` | `#fef3c7` | Pending review banners |

---

## 3. Typography

- **Display / Headlines / Numeric KPIs:** `Plus Jakarta Sans` (`600`, `700`)
- **Body / Tables / UI Labels:** `Inter` (`400`, `500`, `600`)
- **Financial & Ledger Identifiers:** System monospace (`ui-monospace`, `SFMono-Regular`, `Menlo`) with mandatory `font-variant-numeric: tabular-nums`.

| Scale Token | Font Family | Size | Line Height | Weight | Tracking |
| :--- | :--- | :---: | :---: | :---: | :---: |
| `display-lg` | Plus Jakarta Sans | `3.5rem` (mobile `2.25rem`) | `4rem` | `700` | `-0.03em` |
| `numeric-stat` | Plus Jakarta Sans | `2.5rem` | `3rem` | `700` | `-0.02em` |
| `headline-lg` | Plus Jakarta Sans | `2rem` (mobile `1.5rem`) | `2.5rem` | `600` | `-0.02em` |
| `headline-sm` | Plus Jakarta Sans | `1.25rem` | `1.75rem` | `600` | `-0.01em` |
| `body-lg` | Inter | `1.125rem` | `1.75rem` | `400` | `-0.01em` |
| `body-md` | Inter | `1rem` | `1.5rem` | `400` | `0` |
| `body-sm` | Inter | `0.875rem` | `1.25rem` | `400` | `0` |
| `label-lg` | Inter | `0.875rem` | `1.25rem` | `600` | `0.01em` |
| `label-sm` | Inter | `0.75rem` | `1rem` | `500` | `0.02em` |

---

## 4. Layout, Spacing & Radii

- **Spacing Scale:** `xs: 0.25rem`, `sm: 0.5rem`, `md: 1rem`, `lg: 1.5rem`, `xl: 2.5rem`
- **Grid Gutters:** `1.5rem` desktop (`1rem` mobile); Page margins `3rem` desktop (`1.25rem` mobile)
- **Roundness:**
  - Buttons, status pills, filter chips, avatars: `9999px` (`ROUND_FULL`)
  - Primary cards & tables: `16px` (`1rem`)
  - Inputs & inner summary tiles: `10px` (`0.625rem`)

---

## 5. Financial UX & Component Rules

1. **ARS Formatting:** Always format currency as `$ 120.400,00` (`es-AR`, 2 decimal places, `tabular-nums`), right-aligned in every financial table column.
2. **Immutable Ledger Transparency:** Ledger views clearly distinguish debits (`DISBURSEMENT`, `INTEREST_SCHEDULED`, `LATE_FEE_ACCRUED`, `REVERSAL_*`) from credits (`PAYMENT_*`, `LATE_FEE_WAIVED`) with running `balanceAfter`.
3. **Explicit Protection States:**
   - Overpayments render inline `HTTP 422 OVERPAYMENT_NOT_ALLOWED` with exact `payoffBalance`.
   - External BCRA failures (`UNAVAILABLE` / `NOT_FOUND`) render a calm neutral/amber card and never block profile viewing or modify the internal Presty score (`0–1000`).
   - Privacy boundaries are explicit: cross-lender credit metrics never reveal other lenders' names or IDs.
4. **Responsive Patterns:** Desktop uses a fixed left sidebar (`260px`) + fluid workspace + slide-over detail drawers (`520px`); mobile (`< 768px`) switches to a compact top header + slide-in nav drawer or bottom navigation bar for borrowers.
