# 家計最適化帳 — NisaOptmizer

A personal finance simulation tool for residents of Japan. Helps you understand your real take-home pay, optimize Furusato Nozei donations, and project long-term NISA investment growth — all in one place.

> **Disclaimer:** This is a planning and simulation tool, not tax or financial advice. Always verify figures with a qualified professional.

---

## Features

| Module | Route | Description |
|---|---|---|
| Income & Tax Calculator | `/calculator` | Social insurance, income deduction, national + resident tax, take-home pay |
| Furusato Nozei Optimizer | `/furusato` | Donation cap formula, gift-return value, effective saving breakdown |
| NISA Growth Simulator | `/nisa-simulator` | Monthly-compounding growth chart, ¥18M lifetime cap tracking, NISA tax advantage |
| Integrated Dashboard | `/dashboard` | Read-only summary of all three modules with combined household benefit |

Supports three languages: **日本語 / English / Português** — toggled in the top nav.

---

## Tech Stack

- **React 18** + **Vite**
- **Tailwind CSS** — custom design system (Japanese ledger aesthetic)
- **react-router-dom** — client-side routing
- **React Context + useReducer** — shared calculator state
- **Recharts** — NISA growth chart
- **Vitest** — unit tests for all calculation functions

---

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Other commands

```bash
npm run build    # production build
npm run preview  # preview production build locally
npm test         # run unit tests (Vitest)
npm run lint     # ESLint
```

---

## Project Structure

```
src/
├── components/
│   ├── ModuleCard.jsx     # shared card wrapper, LedgerRow, SectionLabel
│   ├── TabNav.jsx         # desktop masthead + tab nav + mobile bottom nav + lang toggle
│   └── Footer.jsx         # disclaimer footer
├── context/
│   └── CalculatorContext.jsx  # useReducer state shared across all modules
├── lib/
│   ├── calculations.js    # all pure calculation functions (testable, no React)
│   ├── calculations.test.js
│   ├── translations.js    # jp / en / pt string tables
│   └── format.js          # fmtYen, fmtYenSigned
└── pages/
    ├── CalculatorPage.jsx
    ├── FurusatoPage.jsx
    ├── NisaSimulatorPage.jsx
    └── DashboardPage.jsx
```

---

## Calculation Notes

All calculation logic lives in `src/lib/calculations.js` as pure functions. Known simplifications:

- Social insurance uses flat rates (not the actual sliding-scale tables).
- Spousal deduction assumes standard tier only (taxpayer income ≤ ¥9M, spouse income ≤ ¥1.33M).
- Dependent deduction uses the general rate (¥380k national / ¥330k resident) for every dependent — does not distinguish specific dependents (age 19–22) or elderly (70+).
- National income tax does **not** include the 2.1% reconstruction surtax (though the Furusato cap formula does include it, per standard JP practice).
- Resident tax is a flat 10% and omits the ~¥5,000 per-capita levy. Treated as same-year income for simulation simplicity.
- NISA model: contributions stop at the ¥18M lifetime cap; balance continues compounding after cap. NISA Advantage = gains × 20.315%.

---

## Status

Frontend MVP is feature-complete. Future phases (not yet started): Node.js/Express API, PostgreSQL via Prisma, user accounts with JWT-cookie auth, and persistence of saved scenarios.
