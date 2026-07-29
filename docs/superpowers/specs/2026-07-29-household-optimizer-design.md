# 家計最適化帳 — MVP Scaffold Design Spec
**Date:** 2026-07-29  
**Scope:** Frontend scaffold only — no backend, no auth, no calculation logic

---

## 1. Project Overview

**App name:** 家計最適化帳 (Household Optimization Ledger)  
**Purpose:** Personal finance simulation tool for residents of Japan. Four calculator modules sharing a common state.  
**Phase:** MVP scaffold — architecture, routing, shared state, and empty-but-wired module screens. Calculation logic is added module-by-module in follow-up sessions.

---

## 2. Tech Stack

| Concern | Choice |
|---|---|
| Bundler | Vite |
| UI library | React 18 |
| Styling | Tailwind CSS v3 |
| Routing | react-router-dom v6 |
| State | React Context + useReducer (in-memory only) |
| i18n | Custom `translations.js` dictionary (no library) |
| Fonts | Google Fonts (Shippori Mincho, Zen Kaku Gothic New, JetBrains Mono) |

No backend. No persistence. No auth.

---

## 3. Routes

| Path | Page | Module |
|---|---|---|
| `/` | redirect → `/calculator` | — |
| `/calculator` | CalculatorPage | Income & Tax |
| `/furusato` | FurusatoPage | Hometown Tax |
| `/nisa-simulator` | NisaSimulatorPage | NISA Growth |
| `/dashboard` | DashboardPage | Integrated Summary |

---

## 4. Folder Structure

```
/src
  /components
    TabNav.jsx          — masthead + tab nav (desktop top / mobile bottom)
    Footer.jsx          — disclaimer footer
  /context
    CalculatorContext.jsx  — Context + useReducer + initialState
  /lib
    calculations.js     — stubbed function signatures (TODO bodies)
    format.js           — fmtYen / fmtYenSigned implemented
    translations.js     — { jp: {...}, en: {...} } string dictionary
  /pages
    CalculatorPage.jsx
    FurusatoPage.jsx
    NisaSimulatorPage.jsx
    DashboardPage.jsx
  App.jsx               — router, shell layout
  main.jsx
tailwind.config.js
index.html
```

---

## 5. Global State

Managed by `CalculatorContext.jsx` via `useReducer`. Held in memory only.

```js
const initialState = {
  // income module
  gross: 6000000,
  marital: 'single',      // 'single' | 'spouse'
  dependents: 0,
  empType: 'employee',
  // furusato module
  furusatoDonation: 0,
  // nisa module
  nisaMonthly: 50000,
  nisaReturn: 5.0,        // annual %
  nisaYears: 10,
  nisaSell: 0,
  // ui state
  lang: 'jp',             // 'jp' | 'en'
};
```

`lang` lives in the same reducer so all components re-render on toggle without prop drilling.

### Reducer action types (minimum set for scaffold)

```js
SET_FIELD    // { field, value } — generic field setter for any state key
SET_LANG     // { lang } — 'jp' | 'en'
```

Additional domain-specific actions (e.g. `SET_GROSS`, `SET_NISA_MONTHLY`) can be added per module in follow-up sessions. `SET_FIELD` keeps the scaffold thin.

### Context API

```js
// consumer usage
const { state, dispatch } = useCalculator();
dispatch({ type: 'SET_FIELD', field: 'gross', value: 7000000 });
dispatch({ type: 'SET_LANG', lang: 'en' });
```

---

## 6. i18n

`src/lib/translations.js` exports a nested object:

```js
export const translations = {
  jp: {
    nav: {
      calculator: '所得計算',
      furusato:   'ふるさと納税',
      nisa:       'NISAシミュレーター',
      dashboard:  'ダッシュボード',
    },
    fields: {
      gross:      '年収（額面）',
      marital:    '配偶者',
      dependents: '扶養人数',
      // ... expanded per module
    },
    modules: {
      calculator: { title: '所得・税額シミュレーター', subtitle: 'Smart Income & Tax Calculator' },
      furusato:   { title: 'ふるさと納税最適化', subtitle: 'Hometown Tax Optimizer' },
      nisa:       { title: 'NISA資産シミュレーター', subtitle: 'NISA Asset Growth Simulator' },
      dashboard:  { title: '総合サマリー', subtitle: 'Integrated Dashboard' },
    },
    comingSoon: '計算ロジック実装予定',
  },
  en: {
    nav: {
      calculator: 'Calculator',
      furusato:   'Furusato',
      nisa:       'NISA Simulator',
      dashboard:  'Dashboard',
    },
    fields: {
      gross:      'Gross Salary',
      marital:    'Marital Status',
      dependents: 'Dependents',
    },
    modules: {
      calculator: { title: 'Income & Tax Calculator', subtitle: 'Take-home pay from gross salary' },
      furusato:   { title: 'Furusato Nozei Optimizer', subtitle: 'Hometown tax donation cap tracker' },
      nisa:       { title: 'NISA Growth Simulator', subtitle: 'Monthly-compounding asset growth' },
      dashboard:  { title: 'Integrated Dashboard', subtitle: 'Summary from all modules' },
    },
    comingSoon: 'Calculation logic coming soon',
  },
};
```

Components access via: `const t = translations[state.lang];`

---

## 7. Component Design

### `TabNav.jsx`

- Reads `state.lang` and `dispatch` from context.
- Uses `useLocation()` from react-router-dom to derive active tab (no local toggle state).
- **Desktop (`md` and up):** horizontal tab row in masthead, hanko dot on active tab.
- **Mobile (below `md`):** fixed bottom bar, `pb-[env(safe-area-inset-bottom)]` for notch safety, hanko top-border accent on active tab.
- JP ⇄ EN toggle pill in masthead on both breakpoints.

### `Footer.jsx`

- Static. Always-visible disclaimer: `"This tool is not tax, legal, or financial advice."`
- Hidden on mobile (bottom nav occupies the footer zone). Visible on desktop above the bottom edge.

### Page components (all four follow identical pattern)

```jsx
export default function CalculatorPage() {
  const { state, dispatch } = useCalculator();
  const t = translations[state.lang];
  return (
    <div className="module-card">
      <h2>{t.modules.calculator.title}</h2>
      <p>{t.modules.calculator.subtitle}</p>
      {/* context fields displayed via fmtYen */}
      <p>{t.fields.gross}: {fmtYen(state.gross)}</p>
      {/* coming-soon badge */}
    </div>
  );
}
```

Each page reads a few relevant fields from context and displays them formatted with `fmtYen` to prove wiring. No calculation output yet.

---

## 8. Utility Functions

### `format.js` (implemented in scaffold)

```js
export function fmtYen(n) {
  return '¥' + Math.round(n).toLocaleString('ja-JP');
}

export function fmtYenSigned(n) {
  const abs = '¥' + Math.abs(Math.round(n)).toLocaleString('ja-JP');
  return n >= 0 ? '+' + abs : '−' + abs;
}
```

### `calculations.js` (stubbed, filled per module)

```js
export function socialInsurance(gross) { /* TODO */ }
export function employmentIncomeDeduction(gross) { /* TODO */ }
export function nationalBasicDeduction(netIncomeForBasic) { /* TODO */ }
export function residentBasicDeduction(netIncomeForBasic) { /* TODO */ }
export function nationalIncomeTax(taxable) { /* TODO */ }
export function simulateNisa(monthly, annualReturnPct, years) { /* TODO */ }
export function quotaUsageThisYear(monthly) { /* TODO */ }
```

---

## 9. Design System

### Colors (Tailwind theme extension)

```js
colors: {
  paper: '#e9e4d8',
  'paper-deep': '#ddd6c4',
  card: '#fbf9f4',
  ink: '#20241f',
  'ink-soft': '#5c5f52',
  'ink-faint': '#8b8d7f',
  indigo: { DEFAULT: '#243a56', soft: '#3d5878', pale: '#dfe6ee' },
  hanko: { DEFAULT: '#a83a2e', soft: '#c65a4a' },
  jade: { DEFAULT: '#3c6e5a', pale: '#dfeae4' },
  line: '#c7bfa9',
  'line-soft': '#dcd5c3',
  gold: '#a9822f',
}
```

### Border radius

`borderRadius: { DEFAULT: '2px' }` — mostly square corners throughout.

### Fonts

| Variable | Font | Weights | Use |
|---|---|---|---|
| `font-display` | Shippori Mincho | 500/700/800 | Headings, module titles |
| `font-body` | Zen Kaku Gothic New | 400/500/700 | Body, labels, nav |
| `font-mono` | JetBrains Mono | 400–700 | Numeric values |

Registered in `tailwind.config.js` under `theme.extend.fontFamily`. Linked in `index.html` via Google Fonts.

### Ledger-line background

Custom Tailwind utility via `@layer utilities`:

```css
.bg-ledger {
  background-image: repeating-linear-gradient(
    to bottom,
    transparent 0px,
    transparent 33px,
    theme('colors.line-soft') 33px,
    theme('colors.line-soft') 34px
  );
}
```

Applied to the root wrapper div in `App.jsx`.

### Masthead

- Background: `indigo`, top border: `3px solid gold`, bottom rule: `2px solid indigo-soft`
- Title: Shippori Mincho 800, tracked
- Double-rule: thin `<hr>` between title row and tab row using border-top + border-bottom

### Tab nav active state

- Desktop: `border-b-[3px] border-hanko` + small hanko dot `::before`
- Mobile bottom bar: `border-t-2 border-hanko` on active tab item

---

## 10. Responsive Strategy

| Breakpoint | Nav | Footer |
|---|---|---|
| `< md` (< 768px) | Fixed bottom tab bar | Hidden |
| `≥ md` | Top tab nav in masthead | Visible at page bottom |

Main content area: `max-w-[860px] mx-auto px-4 md:px-6`.

---

## 11. Out of Scope (this session)

- Calculation logic (all `/* TODO */` bodies)
- User accounts / persistence
- Backend / API calls
- Charts / data visualization
- Input forms (only read-only display of context values in placeholders)
- Error boundaries
- Tests

---

## 12. Open Questions / Future Decisions

- Persistence strategy: localStorage vs. server-side once accounts land
- Additional state fields as modules are built out (e.g. `municipalityCode` for furusato)
- Chart library selection for NISA simulator (Recharts vs. Chart.js vs. Nivo)
