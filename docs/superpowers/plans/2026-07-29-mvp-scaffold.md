# 家計最適化帳 MVP Scaffold Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold a Vite + React + Tailwind frontend with four routed module pages, shared Context/reducer state, bilingual JP/EN tab nav, and the Japanese ledger aesthetic — no calculation logic yet.

**Architecture:** `CalculatorContext` (React Context + useReducer) holds all shared state including `lang`. `translations.js` drives all UI strings. `TabNav` uses `useLocation()` for active state and renders as a top bar on desktop (`≥md`) and a fixed bottom bar on mobile. All four module pages are placeholders that read from context and display values via `fmtYen`.

**Tech Stack:** Vite, React 18, react-router-dom v6, Tailwind CSS v3, Vitest, Google Fonts (Shippori Mincho / Zen Kaku Gothic New / JetBrains Mono)

---

### Task 1: Init Vite project and install all dependencies

**Files:**
- Creates: `package.json`, `vite.config.js`, `eslint.config.js`, `.gitignore`, `index.html`, `src/main.jsx`, `src/App.jsx`, `src/index.css`

- [ ] **Step 1: Run Vite scaffolder in the project directory**

```bash
cd "C:/Users/Sergio Beppu/OneDrive/Área de Trabalho/Coding/NisaOptmizer"
npm create vite@latest . -- --template react
```

When prompted `"Current directory is not empty. Please choose how to proceed"`, select **"Ignore files and continue"** (not the destructive remove option).

- [ ] **Step 2: Install base dependencies**

```bash
npm install
npm install react-router-dom
```

- [ ] **Step 3: Install Tailwind CSS v3 and peer packages**

```bash
npm install -D tailwindcss@3 postcss autoprefixer
npx tailwindcss init -p
```

Expected output from init: Creates `tailwind.config.js` and `postcss.config.js`.

- [ ] **Step 4: Install Vitest**

```bash
npm install -D vitest
```

- [ ] **Step 5: Add test script to package.json**

Open `package.json`, locate the `"scripts"` block, and add the `test` entry:

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "eslint .",
  "preview": "vite preview",
  "test": "vitest run"
}
```

- [ ] **Step 6: Delete auto-generated files we will replace**

```bash
rm src/App.css src/assets/react.svg public/vite.svg
```

- [ ] **Step 7: Commit**

```bash
git init
git add .
git commit -m "chore: init Vite React project with Tailwind and Vitest"
```

---

### Task 2: Configure Tailwind

**Files:**
- Modify: `tailwind.config.js`

- [ ] **Step 1: Replace the generated config with the full design system**

Replace the entire contents of `tailwind.config.js` with:

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        paper: '#e9e4d8',
        'paper-deep': '#ddd6c4',
        card: '#fbf9f4',
        ink: '#20241f',
        'ink-soft': '#5c5f52',
        'ink-faint': '#8b8d7f',
        indigo: {
          DEFAULT: '#243a56',
          soft: '#3d5878',
          pale: '#dfe6ee',
        },
        hanko: {
          DEFAULT: '#a83a2e',
          soft: '#c65a4a',
        },
        jade: {
          DEFAULT: '#3c6e5a',
          pale: '#dfeae4',
        },
        line: '#c7bfa9',
        'line-soft': '#dcd5c3',
        gold: '#a9822f',
      },
      borderRadius: {
        DEFAULT: '2px',
      },
      fontFamily: {
        display: ['"Shippori Mincho"', 'serif'],
        body: ['"Zen Kaku Gothic New"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
```

- [ ] **Step 2: Commit**

```bash
git add tailwind.config.js
git commit -m "chore: configure Tailwind design system tokens"
```

---

### Task 3: Configure index.html

**Files:**
- Modify: `index.html`

- [ ] **Step 1: Replace index.html**

Replace the entire file with:

```html
<!doctype html>
<html lang="ja">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>家計最適化帳</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500;700;800&family=Zen+Kaku+Gothic+New:wght@400;500;700&family=JetBrains+Mono:wght@400;500;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- [ ] **Step 2: Commit**

```bash
git add index.html
git commit -m "chore: configure index.html with Google Fonts and Japanese title"
```

---

### Task 4: Global CSS — Tailwind directives, ledger utility, base styles

**Files:**
- Modify: `src/index.css`

- [ ] **Step 1: Replace src/index.css**

Replace the entire file with:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply font-body text-ink;
  }
}

@layer utilities {
  .bg-ledger {
    background-image: repeating-linear-gradient(
      to bottom,
      transparent 0px,
      transparent 33px,
      #dcd5c3 33px,
      #dcd5c3 34px
    );
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add src/index.css
git commit -m "chore: add Tailwind directives, ledger utility, base font"
```

---

### Task 5: format.js — implement and test

**Files:**
- Create: `src/lib/format.js`
- Create: `src/lib/format.test.js`

- [ ] **Step 1: Write the failing tests**

Create `src/lib/format.test.js`:

```js
import { describe, it, expect } from 'vitest';
import { fmtYen, fmtYenSigned } from './format';

describe('fmtYen', () => {
  it('formats a round number with yen sign and commas', () => {
    expect(fmtYen(6000000)).toBe('¥6,000,000');
  });
  it('rounds decimals before formatting', () => {
    expect(fmtYen(1000.7)).toBe('¥1,001');
    expect(fmtYen(1000.4)).toBe('¥1,000');
  });
  it('formats zero', () => {
    expect(fmtYen(0)).toBe('¥0');
  });
  it('formats small numbers', () => {
    expect(fmtYen(500)).toBe('¥500');
  });
});

describe('fmtYenSigned', () => {
  it('prefixes positive values with +', () => {
    expect(fmtYenSigned(50000)).toBe('+¥50,000');
  });
  it('prefixes negative values with Unicode minus −', () => {
    expect(fmtYenSigned(-30000)).toBe('−¥30,000');
  });
  it('treats zero as positive', () => {
    expect(fmtYenSigned(0)).toBe('+¥0');
  });
});
```

- [ ] **Step 2: Run tests to confirm they fail**

```bash
npm test
```

Expected: FAIL — `Cannot find module './format'`

- [ ] **Step 3: Implement format.js**

Create `src/lib/format.js`:

```js
export function fmtYen(n) {
  return '¥' + Math.round(n).toLocaleString('ja-JP');
}

export function fmtYenSigned(n) {
  const abs = '¥' + Math.abs(Math.round(n)).toLocaleString('ja-JP');
  return n >= 0 ? '+' + abs : '−' + abs;
}
```

- [ ] **Step 4: Run tests to confirm they pass**

```bash
npm test
```

Expected: All 7 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/format.js src/lib/format.test.js
git commit -m "feat: implement fmtYen and fmtYenSigned with tests"
```

---

### Task 6: calculations.js — stub all signatures

**Files:**
- Create: `src/lib/calculations.js`

- [ ] **Step 1: Create the file with stubbed signatures**

Create `src/lib/calculations.js`:

```js
export function socialInsurance(gross) { /* TODO */ }
export function employmentIncomeDeduction(gross) { /* TODO */ }
export function nationalBasicDeduction(netIncomeForBasic) { /* TODO */ }
export function residentBasicDeduction(netIncomeForBasic) { /* TODO */ }
export function nationalIncomeTax(taxable) { /* TODO */ }
export function simulateNisa(monthly, annualReturnPct, years) { /* TODO */ }
export function quotaUsageThisYear(monthly) { /* TODO */ }
```

- [ ] **Step 2: Commit**

```bash
git add src/lib/calculations.js
git commit -m "feat: stub calculation function signatures"
```

---

### Task 7: translations.js — JP / EN string dictionary

**Files:**
- Create: `src/lib/translations.js`

- [ ] **Step 1: Create the dictionary**

Create `src/lib/translations.js`:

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
      gross:            '年収（額面）',
      marital:          '配偶者',
      dependents:       '扶養人数',
      empType:          '雇用形態',
      furusatoDonation: '寄附金額',
      nisaMonthly:      'NISA月額',
      nisaReturn:       '年利回り',
      nisaYears:        '運用期間',
    },
    modules: {
      calculator: {
        title:    '所得・税額シミュレーター',
        subtitle: 'Smart Income & Tax Calculator',
      },
      furusato: {
        title:    'ふるさと納税最適化',
        subtitle: 'Hometown Tax Optimizer',
      },
      nisa: {
        title:    'NISA資産シミュレーター',
        subtitle: 'NISA Asset Growth Simulator',
      },
      dashboard: {
        title:    '総合サマリー',
        subtitle: 'Integrated Dashboard',
      },
    },
    comingSoon: '計算ロジック実装予定',
    maritalValues: { single: '未婚', spouse: '配偶者あり' },
    empTypeValues: { employee: '会社員' },
    years: '年',
    pct: '%',
  },
  en: {
    nav: {
      calculator: 'Calculator',
      furusato:   'Furusato',
      nisa:       'NISA Simulator',
      dashboard:  'Dashboard',
    },
    fields: {
      gross:            'Gross Salary',
      marital:          'Marital Status',
      dependents:       'Dependents',
      empType:          'Employment',
      furusatoDonation: 'Donation',
      nisaMonthly:      'Monthly NISA',
      nisaReturn:       'Annual Return',
      nisaYears:        'Years',
    },
    modules: {
      calculator: {
        title:    'Income & Tax Calculator',
        subtitle: 'Take-home pay from gross salary',
      },
      furusato: {
        title:    'Furusato Nozei Optimizer',
        subtitle: 'Hometown tax donation cap tracker',
      },
      nisa: {
        title:    'NISA Growth Simulator',
        subtitle: 'Monthly-compounding asset growth',
      },
      dashboard: {
        title:    'Integrated Dashboard',
        subtitle: 'Summary from all modules',
      },
    },
    comingSoon: 'Calculation logic coming soon',
    maritalValues: { single: 'Single', spouse: 'Married' },
    empTypeValues: { employee: 'Employee' },
    years: 'yr',
    pct: '%',
  },
};
```

- [ ] **Step 2: Commit**

```bash
git add src/lib/translations.js
git commit -m "feat: add JP/EN translations dictionary"
```

---

### Task 8: CalculatorContext — Context, reducer, and useCalculator hook

**Files:**
- Create: `src/context/CalculatorContext.jsx`

- [ ] **Step 1: Create the context file**

Create `src/context/CalculatorContext.jsx`:

```jsx
import { createContext, useContext, useReducer } from 'react';

const initialState = {
  gross: 6000000,
  marital: 'single',
  dependents: 0,
  empType: 'employee',
  furusatoDonation: 0,
  nisaMonthly: 50000,
  nisaReturn: 5.0,
  nisaYears: 10,
  nisaSell: 0,
  lang: 'jp',
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_FIELD':
      return { ...state, [action.field]: action.value };
    case 'SET_LANG':
      return { ...state, lang: action.lang };
    default:
      return state;
  }
}

const CalculatorContext = createContext(null);

export function CalculatorProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <CalculatorContext.Provider value={{ state, dispatch }}>
      {children}
    </CalculatorContext.Provider>
  );
}

export function useCalculator() {
  const ctx = useContext(CalculatorContext);
  if (!ctx) throw new Error('useCalculator must be used inside CalculatorProvider');
  return ctx;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/context/CalculatorContext.jsx
git commit -m "feat: add CalculatorContext with useReducer and useCalculator hook"
```

---

### Task 9: Footer.jsx

**Files:**
- Create: `src/components/Footer.jsx`

- [ ] **Step 1: Create Footer**

Create `src/components/Footer.jsx`:

```jsx
export default function Footer() {
  return (
    <footer className="hidden md:block border-t border-line bg-paper-deep text-center py-3 px-6">
      <p className="text-[11px] text-ink-faint tracking-[0.04em]">
        This tool is not tax, legal, or financial advice.
      </p>
    </footer>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/Footer.jsx
git commit -m "feat: add Footer disclaimer component"
```

---

### Task 10: TabNav.jsx — masthead, top nav, mobile bottom bar, lang toggle

**Files:**
- Create: `src/components/TabNav.jsx`

- [ ] **Step 1: Create TabNav**

Create `src/components/TabNav.jsx`:

```jsx
import { NavLink } from 'react-router-dom';
import { useCalculator } from '../context/CalculatorContext';
import { translations } from '../lib/translations';

const tabs = [
  { to: '/calculator',     key: 'calculator', icon: '🧮' },
  { to: '/furusato',       key: 'furusato',   icon: '🏡' },
  { to: '/nisa-simulator', key: 'nisa',        icon: '📈' },
  { to: '/dashboard',      key: 'dashboard',   icon: '📊' },
];

function LangToggle({ lang, onToggle }) {
  return (
    <button
      onClick={onToggle}
      className="flex border border-white/30 overflow-hidden"
      aria-label="Toggle language"
    >
      <span className={`text-[10px] font-bold tracking-wide px-2 py-[3px] transition-colors ${lang === 'jp' ? 'bg-white/15 text-white' : 'text-white/45'}`}>
        JP
      </span>
      <span className={`text-[10px] font-bold tracking-wide px-2 py-[3px] transition-colors ${lang === 'en' ? 'bg-white/15 text-white' : 'text-white/45'}`}>
        EN
      </span>
    </button>
  );
}

export default function TabNav() {
  const { state, dispatch } = useCalculator();
  const t = translations[state.lang];

  function toggleLang() {
    dispatch({ type: 'SET_LANG', lang: state.lang === 'jp' ? 'en' : 'jp' });
  }

  return (
    <>
      {/* ── Desktop: masthead + top tab nav (md and up) ── */}
      <header className="hidden md:block bg-indigo border-t-[3px] border-gold shadow-md">
        {/* Title row */}
        <div className="max-w-[860px] mx-auto px-6 pt-[18px] pb-[14px] flex items-baseline justify-between gap-4">
          <div className="flex items-baseline gap-4">
            <span className="font-display font-extrabold text-[22px] tracking-[0.08em] text-white">
              家計最適化帳
            </span>
            <span className="font-body text-[11px] tracking-[0.12em] uppercase text-white/40">
              Household Optimization Ledger
            </span>
          </div>
          <LangToggle lang={state.lang} onToggle={toggleLang} />
        </div>

        {/* Double rule */}
        <div className="mx-6 border-t border-white/10 border-b border-white/5" />

        {/* Tab row */}
        <nav className="max-w-[860px] mx-auto px-6 flex border-b-[3px] border-indigo-soft">
          {tabs.map(({ to, key }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                [
                  'flex items-center gap-[7px]',
                  'font-body text-[12.5px] font-medium tracking-[0.06em]',
                  'px-5 py-[10px]',
                  'border-b-[3px] -mb-[3px]',
                  'transition-colors',
                  isActive
                    ? 'text-white border-hanko'
                    : 'text-white/55 border-transparent hover:text-white/85',
                ].join(' ')
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="inline-block w-[7px] h-[7px] rounded-full bg-hanko flex-shrink-0" />
                  )}
                  {t.nav[key]}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </header>

      {/* ── Mobile: compact masthead (below md) ── */}
      <header className="md:hidden bg-indigo border-t-[3px] border-gold">
        <div className="flex items-center justify-between px-4 pt-[10px] pb-[8px]">
          <span className="font-display font-extrabold text-[16px] tracking-[0.05em] text-white">
            家計最適化帳
          </span>
          <LangToggle lang={state.lang} onToggle={toggleLang} />
        </div>
      </header>

      {/* ── Mobile: fixed bottom tab bar (below md) ── */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-indigo border-t-2 border-gold flex"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {tabs.map(({ to, key, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              [
                'flex-1 flex flex-col items-center gap-[2px] pt-[8px] pb-[7px]',
                'border-t-2',
                isActive ? 'border-hanko' : 'border-transparent',
              ].join(' ')
            }
          >
            {({ isActive }) => (
              <>
                <span className={`text-[14px] leading-none ${isActive ? 'opacity-100' : 'opacity-45'}`}>
                  {icon}
                </span>
                <span className={`font-body text-[7.5px] font-bold tracking-[0.04em] ${isActive ? 'text-white' : 'text-white/45'}`}>
                  {t.nav[key]}
                </span>
                <span className={`font-body text-[6.5px] tracking-[0.04em] ${isActive ? 'text-white/50' : 'text-white/25'}`}>
                  {translations.en.nav[key]}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/TabNav.jsx
git commit -m "feat: add TabNav with desktop top nav, mobile bottom bar, and lang toggle"
```

---

### Task 11: App.jsx — router, CalculatorProvider, shell layout

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/main.jsx`

- [ ] **Step 1: Replace src/App.jsx**

```jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CalculatorProvider } from './context/CalculatorContext';
import TabNav from './components/TabNav';
import Footer from './components/Footer';
import CalculatorPage from './pages/CalculatorPage';
import FurusatoPage from './pages/FurusatoPage';
import NisaSimulatorPage from './pages/NisaSimulatorPage';
import DashboardPage from './pages/DashboardPage';

export default function App() {
  return (
    <CalculatorProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-paper bg-ledger">
          <TabNav />
          <main className="flex-1 max-w-[860px] w-full mx-auto px-4 md:px-6 py-8 pb-28 md:pb-8">
            <Routes>
              <Route path="/" element={<Navigate to="/calculator" replace />} />
              <Route path="/calculator"     element={<CalculatorPage />} />
              <Route path="/furusato"       element={<FurusatoPage />} />
              <Route path="/nisa-simulator" element={<NisaSimulatorPage />} />
              <Route path="/dashboard"      element={<DashboardPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </CalculatorProvider>
  );
}
```

- [ ] **Step 2: Replace src/main.jsx**

```jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

- [ ] **Step 3: Commit**

```bash
git add src/App.jsx src/main.jsx
git commit -m "feat: wire up router, CalculatorProvider, and app shell layout"
```

---

### Task 12: Shared module card component

**Files:**
- Create: `src/components/ModuleCard.jsx`

Each placeholder page uses an identical card shell. Define it once here.

- [ ] **Step 1: Create ModuleCard**

Create `src/components/ModuleCard.jsx`:

```jsx
export default function ModuleCard({ sealChar, moduleNum, title, subtitle, children }) {
  return (
    <div className="bg-card border border-line border-t-[3px] border-t-indigo px-8 py-7 relative">
      {/* Hanko seal */}
      <div className="absolute top-5 right-6 w-11 h-11 rounded-full border-2 border-hanko flex items-center justify-center opacity-50">
        <span className="font-display text-[11px] font-bold text-hanko">{sealChar}</span>
      </div>

      {/* Header */}
      <p className="font-body text-[10px] font-bold tracking-[0.18em] uppercase text-ink-faint mb-2">
        Module {moduleNum}
      </p>
      <h2 className="font-display font-bold text-xl text-ink mb-1">{title}</h2>
      <p className="font-body text-[13px] text-ink-soft mb-6">{subtitle}</p>

      {/* Divider */}
      <div className="border-t border-line border-b border-line-soft -mx-8 mb-6" />

      {/* Context fields */}
      {children}

      {/* Coming soon badge */}
      <div className="mt-6 inline-flex items-center gap-1.5 bg-jade-pale text-jade text-[11px] font-bold tracking-[0.1em] uppercase px-2.5 py-1 border border-jade">
        ⟳ coming soon
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create shared FieldRow helper**

Add to the same file, below `ModuleCard`:

```jsx
export function FieldRow({ fields }) {
  return (
    <div className="flex flex-wrap gap-6 mb-6">
      {fields.map(({ label, value }) => (
        <div key={label} className="flex-1 min-w-[100px]">
          <p className="font-body text-[10px] font-bold tracking-[0.14em] uppercase text-ink-faint mb-1">
            {label}
          </p>
          <p className="font-mono text-lg font-medium text-ink">{value}</p>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/ModuleCard.jsx
git commit -m "feat: add reusable ModuleCard and FieldRow placeholder components"
```

---

### Task 13: CalculatorPage.jsx

**Files:**
- Modify: `src/pages/CalculatorPage.jsx` (or create if not present)

- [ ] **Step 1: Write the page**

```jsx
import ModuleCard, { FieldRow } from '../components/ModuleCard';
import { useCalculator } from '../context/CalculatorContext';
import { translations } from '../lib/translations';
import { fmtYen } from '../lib/format';

export default function CalculatorPage() {
  const { state } = useCalculator();
  const t = translations[state.lang];
  const m = t.modules.calculator;

  return (
    <ModuleCard sealChar="計" moduleNum={1} title={m.title} subtitle={m.subtitle}>
      <FieldRow
        fields={[
          { label: t.fields.gross,      value: fmtYen(state.gross) },
          { label: t.fields.marital,    value: t.maritalValues[state.marital] },
          { label: t.fields.dependents, value: String(state.dependents) },
          { label: t.fields.empType,    value: t.empTypeValues[state.empType] },
        ]}
      />
    </ModuleCard>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/CalculatorPage.jsx
git commit -m "feat: add CalculatorPage placeholder wired to context"
```

---

### Task 14: FurusatoPage.jsx

**Files:**
- Create: `src/pages/FurusatoPage.jsx`

- [ ] **Step 1: Write the page**

```jsx
import ModuleCard, { FieldRow } from '../components/ModuleCard';
import { useCalculator } from '../context/CalculatorContext';
import { translations } from '../lib/translations';
import { fmtYen } from '../lib/format';

export default function FurusatoPage() {
  const { state } = useCalculator();
  const t = translations[state.lang];
  const m = t.modules.furusato;

  return (
    <ModuleCard sealChar="納" moduleNum={2} title={m.title} subtitle={m.subtitle}>
      <FieldRow
        fields={[
          { label: t.fields.gross,            value: fmtYen(state.gross) },
          { label: t.fields.furusatoDonation, value: fmtYen(state.furusatoDonation) },
        ]}
      />
    </ModuleCard>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/FurusatoPage.jsx
git commit -m "feat: add FurusatoPage placeholder wired to context"
```

---

### Task 15: NisaSimulatorPage.jsx

**Files:**
- Create: `src/pages/NisaSimulatorPage.jsx`

- [ ] **Step 1: Write the page**

```jsx
import ModuleCard, { FieldRow } from '../components/ModuleCard';
import { useCalculator } from '../context/CalculatorContext';
import { translations } from '../lib/translations';
import { fmtYen } from '../lib/format';

export default function NisaSimulatorPage() {
  const { state } = useCalculator();
  const t = translations[state.lang];
  const m = t.modules.nisa;

  return (
    <ModuleCard sealChar="資" moduleNum={3} title={m.title} subtitle={m.subtitle}>
      <FieldRow
        fields={[
          { label: t.fields.nisaMonthly, value: fmtYen(state.nisaMonthly) },
          { label: t.fields.nisaReturn,  value: `${state.nisaReturn}${t.pct}` },
          { label: t.fields.nisaYears,   value: `${state.nisaYears}${t.years}` },
        ]}
      />
    </ModuleCard>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/NisaSimulatorPage.jsx
git commit -m "feat: add NisaSimulatorPage placeholder wired to context"
```

---

### Task 16: DashboardPage.jsx

**Files:**
- Create: `src/pages/DashboardPage.jsx`

- [ ] **Step 1: Write the page**

```jsx
import ModuleCard, { FieldRow } from '../components/ModuleCard';
import { useCalculator } from '../context/CalculatorContext';
import { translations } from '../lib/translations';
import { fmtYen } from '../lib/format';

export default function DashboardPage() {
  const { state } = useCalculator();
  const t = translations[state.lang];
  const m = t.modules.dashboard;

  return (
    <ModuleCard sealChar="総" moduleNum={4} title={m.title} subtitle={m.subtitle}>
      <FieldRow
        fields={[
          { label: t.fields.gross,            value: fmtYen(state.gross) },
          { label: t.fields.furusatoDonation, value: fmtYen(state.furusatoDonation) },
          { label: t.fields.nisaMonthly,      value: fmtYen(state.nisaMonthly) },
          { label: t.fields.nisaReturn,       value: `${state.nisaReturn}${t.pct}` },
        ]}
      />
    </ModuleCard>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/DashboardPage.jsx
git commit -m "feat: add DashboardPage placeholder wired to context"
```

---

### Task 17: Smoke test — run dev server and verify all routes

- [ ] **Step 1: Run the dev server**

```bash
npm run dev
```

Expected output includes a `Local: http://localhost:5173/` line (port may vary).

- [ ] **Step 2: Verify in browser**

Open the dev URL. Check each of these manually:

| Check | Expected |
|---|---|
| `/` redirects to `/calculator` | ✅ CalculatorPage loads |
| `/calculator` shows gross `¥6,000,000` | ✅ |
| `/furusato` shows gross + `¥0` donation | ✅ |
| `/nisa-simulator` shows `¥50,000` / `5%` / `10yr` | ✅ |
| `/dashboard` shows all four fields | ✅ |
| JP ⇄ EN toggle in masthead switches all tab labels | ✅ |
| Desktop: active tab has hanko dot + red underline | ✅ |
| Mobile (resize to < 768px): bottom tab bar appears, top nav hides | ✅ |
| Mobile: active tab has gold top border accent | ✅ |
| Ledger horizontal lines visible on paper background | ✅ |
| Footer visible on desktop, hidden on mobile | ✅ |

- [ ] **Step 3: Run tests one final time**

```bash
npm test
```

Expected: 7 tests PASS, 0 failures.

- [ ] **Step 4: Final commit**

```bash
git add -A
git commit -m "feat: complete MVP scaffold — four routed modules wired to shared context"
```

---

## Self-Review

**Spec coverage check:**

| Spec requirement | Task covering it |
|---|---|
| Vite + React + Tailwind | Task 1, 2 |
| react-router-dom, 4 routes + redirect | Task 11 |
| Context + useReducer + initialState | Task 8 |
| `lang` in state, SET_LANG action | Task 8 |
| format.js fmtYen / fmtYenSigned | Task 5 |
| calculations.js stubs | Task 6 |
| translations.js JP/EN | Task 7 |
| TabNav — desktop top, hanko active | Task 10 |
| TabNav — mobile bottom bar | Task 10 |
| JP⇄EN toggle in masthead | Task 10 |
| Default language JP | Task 8 (initialState.lang = 'jp') |
| Ledger-line background | Task 4 |
| Paper/indigo/hanko/gold/jade/line colors | Task 2 |
| Shippori Mincho / Zen Kaku / JetBrains Mono | Task 2, 3 |
| Double-rule masthead | Task 10 |
| ModuleCard placeholder per page | Task 12 |
| Each page reads + displays context via fmtYen | Tasks 13–16 |
| Footer disclaimer, hidden on mobile | Task 9 |
| `pb-28` clearance for mobile bottom nav | Task 11 |

All spec requirements accounted for. No gaps found.
