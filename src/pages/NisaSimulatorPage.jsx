import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import ModuleCard, { SectionLabel } from '../components/ModuleCard';
import { useCalculator } from '../context/CalculatorContext';
import { translations } from '../lib/translations';
import { fmtYen } from '../lib/format';
import {
  simulateNisa,
  quotaUsageThisYear,
  TAXABLE_GAINS_TAX,
  NISA_LIFETIME_LIMIT,
} from '../lib/calculations';

const inputCls =
  'w-full px-2 py-1.5 font-mono text-sm text-ink bg-paper border border-line focus:outline-none focus:border-indigo';

const fmtComma = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const parseComma = s => Number(s.replace(/,/g, '')) || 0;

export default function NisaSimulatorPage() {
  const { state, dispatch } = useCalculator();
  const t = translations[state.lang];
  const n = t.nisa;
  const m = t.modules.nisa;

  const set = (field, value) => dispatch({ type: 'SET_FIELD', field, value });

  const { nisaMonthly, nisaReturn } = state;

  // Derive simulation period from monthly contribution: how many months to fill ¥18M cap
  const totalMonths   = nisaMonthly > 0 ? Math.ceil(NISA_LIFETIME_LIMIT / nisaMonthly) : 0;
  const yearsForSim   = nisaMonthly > 0 ? Math.ceil(totalMonths / 12) : 1;
  const displayYears  = Math.floor(totalMonths / 12);
  const displayMonths = totalMonths % 12;

  const quota     = quotaUsageThisYear(nisaMonthly);
  const chartData = nisaMonthly > 0 ? simulateNisa(nisaMonthly, nisaReturn, yearsForSim) : [];
  const final     = chartData[chartData.length - 1] ?? {
    nisaBalance: 0, taxableBalance: 0,
    totalContributed: 0, nisaContributed: 0, taxableContributed: 0,
    nisaGains: 0, taxableGains: 0,
  };

  const nisaTaxSaving = Math.round(final.nisaGains * TAXABLE_GAINS_TAX);
  const taxOwed       = Math.round(final.taxableGains * TAXABLE_GAINS_TAX);
  const hasOverflow   = final.taxableContributed > 0;

  return (
    <ModuleCard sealChar="資" moduleNum={3} title={m.title} subtitle={m.subtitle} hideBadge>

      {/* ── Inputs ── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 mb-5">

        {/* Monthly */}
        <div>
          <SectionLabel label={`${n.monthly} · Monthly`} />
          <div className="relative mb-1">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-sm text-ink-soft select-none">¥</span>
            <input
              type="text"
              inputMode="numeric"
              value={fmtComma(nisaMonthly)}
              onChange={e => set('nisaMonthly', parseComma(e.target.value))}
              className={`${inputCls} pl-6`}
            />
          </div>
          <input
            type="range"
            min="0"
            max="300000"
            step="5000"
            value={nisaMonthly}
            onChange={e => set('nisaMonthly', Number(e.target.value))}
            className="w-full accent-indigo"
          />
          <div className="flex justify-between font-mono text-[10px] text-ink-faint">
            <span>¥0</span>
            <span>¥300,000</span>
          </div>
        </div>

        {/* Annual Return */}
        <div>
          <SectionLabel label={`${n.return} · Annual Return`} />
          <div className="relative mb-1">
            <input
              type="text"
              inputMode="numeric"
              value={nisaReturn}
              onChange={e => set('nisaReturn', parseFloat(e.target.value) || 0)}
              className={`${inputCls} pr-6`}
            />
            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-sm text-ink-soft select-none">%</span>
          </div>
          <input
            type="range"
            min="0"
            max="15"
            step="0.1"
            value={nisaReturn}
            onChange={e => set('nisaReturn', Number(e.target.value))}
            className="w-full accent-indigo"
          />
        </div>
      </div>

      {/* ── Time to full display ── */}
      <div className="flex items-baseline justify-between mb-5 border border-line px-4 py-3">
        <p className="font-body text-[10px] font-bold tracking-[0.18em] uppercase text-ink-faint">
          {n.timeToFull} · Time to full
        </p>
        {nisaMonthly > 0 ? (
          <p className="font-mono text-lg font-bold text-indigo">
            {displayYears > 0 && <span>{displayYears}{t.years} </span>}
            {displayMonths > 0 && <span>{displayMonths}ヶ月</span>}
            {displayYears === 0 && displayMonths === 0 && <span>—</span>}
          </p>
        ) : (
          <p className="font-mono text-sm text-ink-faint">{n.noContribution}</p>
        )}
      </div>

      {/* ── Quota bar ── */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-1">
          <p className="font-body text-[10px] font-bold tracking-[0.18em] uppercase text-ink-faint">
            {n.quotaSection} · Annual Quota
          </p>
          <span className="font-mono text-[11px] text-ink-soft">
            ¥{fmtComma(quota.annual)} / ¥3,600,000
          </span>
        </div>
        <div className="w-full h-2 bg-line overflow-hidden">
          <div
            className={`h-full transition-all ${quota.overLimit ? 'bg-hanko' : 'bg-indigo'}`}
            style={{ width: `${quota.pct * 100}%` }}
          />
        </div>
        {quota.overLimit && (
          <p className="font-body text-[11px] font-bold text-hanko mt-1">
            ⚠ {n.quotaOver} · over limit
          </p>
        )}
      </div>

      {/* ── Chart ── */}
      {nisaMonthly > 0 ? (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <p className="font-body text-[10px] font-bold tracking-[0.18em] uppercase text-ink-faint">
              {n.chartSection} · Growth Projection
            </p>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1 font-body text-[11px] text-ink-soft">
                <span className="inline-block w-3 h-3 bg-[#243a56] opacity-80" />
                {n.nisaLine}
              </span>
              {hasOverflow && (
                <span className="flex items-center gap-1 font-body text-[11px] text-ink-soft">
                  <span className="inline-block w-3 h-3 bg-[#c4963a] opacity-80" />
                  {n.taxableLine}
                </span>
              )}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <XAxis dataKey="year" tick={{ fontFamily: 'JetBrains Mono', fontSize: 11 }} />
              <YAxis
                tickFormatter={v => `¥${(v / 1_000_000).toFixed(0)}M`}
                tick={{ fontFamily: 'JetBrains Mono', fontSize: 11 }}
                width={48}
              />
              <Tooltip formatter={(v, name) => [fmtYen(v), name]} />
              <Area
                type="monotone"
                dataKey="nisaBalance"
                name="NISA"
                stroke="#243a56"
                fill="#243a56"
                fillOpacity={0.15}
                strokeWidth={2}
              />
              {hasOverflow && (
                <Area
                  type="monotone"
                  dataKey="taxableBalance"
                  name="Taxable"
                  stroke="#c4963a"
                  fill="#c4963a"
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex items-center justify-center h-[220px] mb-6 border border-line">
          <p className="font-body text-sm text-ink-faint">{n.noContribution}</p>
        </div>
      )}

      {/* ── Summary stats ── */}
      <div className="grid grid-cols-3 gap-3 mb-3">
        <div className="border border-line p-3">
          <p className="font-body text-[10px] font-bold tracking-[0.14em] uppercase text-ink-faint mb-1">
            {n.totalInvested} · Total Invested
          </p>
          <p className="font-mono text-sm font-bold text-ink">{fmtYen(final.totalContributed)}</p>
        </div>
        <div className="border border-line p-3">
          <p className="font-body text-[10px] font-bold tracking-[0.14em] uppercase text-ink-faint mb-1">
            {n.nisaBalance} · NISA Balance
          </p>
          <p className="font-mono text-sm font-bold text-jade">{fmtYen(final.nisaBalance)}</p>
        </div>
        <div className="border border-line p-3">
          <p className="font-body text-[10px] font-bold tracking-[0.14em] uppercase text-ink-faint mb-1">
            {n.nisaGains} · NISA Gains
          </p>
          <p className="font-mono text-sm font-bold text-jade">{fmtYen(final.nisaGains)}</p>
        </div>
      </div>

      {/* ── Overflow stats (only when lifetime cap exceeded mid-year rounding) ── */}
      {hasOverflow && (
        <div className="grid grid-cols-3 gap-3 mb-3">
          <div className="border border-line p-3">
            <p className="font-body text-[10px] font-bold tracking-[0.14em] uppercase text-ink-faint mb-1">
              {n.taxableBalance} · Taxable Balance
            </p>
            <p className="font-mono text-sm font-bold text-ink">{fmtYen(final.taxableBalance)}</p>
            <p className="font-body text-[10px] italic text-hanko mt-0.5">{n.lifetimeCapHit}</p>
          </div>
          <div className="border border-line p-3">
            <p className="font-body text-[10px] font-bold tracking-[0.14em] uppercase text-ink-faint mb-1">
              {n.taxableGains} · Taxable Gains
            </p>
            <p className="font-mono text-sm font-bold text-ink">{fmtYen(final.taxableGains)}</p>
          </div>
          <div className="border border-line p-3">
            <p className="font-body text-[10px] font-bold tracking-[0.14em] uppercase text-ink-faint mb-1">
              {n.taxOwed} · Est. Tax Owed
            </p>
            <p className="font-mono text-sm font-bold text-hanko">{fmtYen(taxOwed)}</p>
            <p className="font-body text-[10px] italic text-ink-faint mt-0.5">{n.taxSavingNote}</p>
          </div>
        </div>
      )}

      {/* ── NISA advantage bar ── */}
      <div className="border-t-2 border-indigo -mx-8 px-8 pt-5 pb-2">
        <p className="font-body text-[10px] font-bold tracking-[0.18em] uppercase text-indigo mb-1">
          {n.advantage} · NISA Advantage
        </p>
        <p className="font-mono text-3xl font-bold tracking-tight text-jade">
          {fmtYen(nisaTaxSaving)}
        </p>
        <p className="font-body text-[10px] italic text-ink-faint mt-0.5">
          {n.taxSavingNote}
        </p>
      </div>

    </ModuleCard>
  );
}
