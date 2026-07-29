import { NavLink } from 'react-router-dom';
import { useCalculator } from '../context/CalculatorContext';
import { translations } from '../lib/translations';

const tabs = [
  { to: '/calculator',     key: 'calculator', icon: '🧮' },
  { to: '/furusato',       key: 'furusato',   icon: '🏡' },
  { to: '/nisa-simulator', key: 'nisa',       icon: '📈' },
  { to: '/dashboard',      key: 'dashboard',  icon: '📊' },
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
