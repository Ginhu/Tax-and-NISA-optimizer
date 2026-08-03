import { NavLink } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { useCalculator } from '../context/CalculatorContext';
import { translations } from '../lib/translations';

const tabs = [
  { to: '/calculator',     key: 'calculator', icon: '🧮' },
  { to: '/furusato',       key: 'furusato',   icon: '🏡' },
  { to: '/nisa-simulator', key: 'nisa',       icon: '📈' },
  { to: '/dashboard',      key: 'dashboard',  icon: '📊' },
];

const LANGS = [
  { code: 'jp', label: '日本語', sub: 'Japanese' },
  { code: 'en', label: 'English', sub: 'English' },
  { code: 'pt', label: 'Português', sub: 'Portuguese' },
];

function LangDropdown({ lang, onSelect }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-[5px] border border-white/30 px-2 py-[3px] hover:border-white/55 transition-colors"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select language"
      >
        <span className="text-[10px] font-bold tracking-wide text-white">{lang.toUpperCase()}</span>
        <span className={`text-[8px] text-white/50 transition-transform ${open ? 'rotate-180' : ''}`}>▼</span>
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute right-0 top-full mt-[6px] bg-indigo border border-white/20 shadow-lg z-50 min-w-[130px]"
        >
          {LANGS.map(({ code, label, sub }) => (
            <button
              key={code}
              role="option"
              aria-selected={lang === code}
              onClick={() => { onSelect(code); setOpen(false); }}
              className={[
                'w-full text-left px-3 py-[7px] flex items-center justify-between gap-3',
                'transition-colors hover:bg-white/10',
                lang === code ? 'bg-white/10' : '',
              ].join(' ')}
            >
              <span className="font-body text-[12px] text-white">{label}</span>
              <span className="font-mono text-[9px] text-white/40 tracking-wide">{code.toUpperCase()}</span>
              {lang === code && <span className="text-hanko text-[10px] leading-none">●</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TabNav() {
  const { state, dispatch } = useCalculator();
  const t = translations[state.lang];

  function setLang(lang) {
    dispatch({ type: 'SET_LANG', lang });
  }

  return (
    <>
      {/* ── Desktop: masthead + top tab nav (md and up) ── */}
      <header className="hidden md:block bg-indigo border-t-[3px] border-gold shadow-md">
        <div className="max-w-[860px] mx-auto px-6 pt-[18px] pb-[14px] flex items-baseline justify-between gap-4">
          <div className="flex items-baseline gap-4">
            <span className="font-display font-extrabold text-[22px] tracking-[0.08em] text-white">
              家計最適化帳
            </span>
            <span className="font-body text-[11px] tracking-[0.12em] uppercase text-white/40">
              Household Optimization Ledger
            </span>
          </div>
          <LangDropdown lang={state.lang} onSelect={setLang} />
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
          <LangDropdown lang={state.lang} onSelect={setLang} />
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
