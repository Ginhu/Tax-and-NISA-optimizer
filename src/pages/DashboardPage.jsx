import ModuleCard, { LedgerRow, SectionLabel } from '../components/ModuleCard';
import { useCalculator } from '../context/CalculatorContext';
import { translations } from '../lib/translations';
import { fmtYen } from '../lib/format';
import {
  computeIncomeTax,
  furusatoCap,
  furusatoBreakdown,
  simulateNisa,
  TAXABLE_GAINS_TAX,
  NISA_LIFETIME_LIMIT,
} from '../lib/calculations';

export default function DashboardPage() {
  const { state } = useCalculator();
  const t = translations[state.lang];
  const d = t.dashboard;
  const m = t.modules.dashboard;

  // Module 1 — Income & Tax
  const income = computeIncomeTax(state.gross, state.marital, state.dependents);

  // Module 2 — Furusato
  const cap = furusatoCap(income);
  const bd  = furusatoBreakdown(state.furusatoDonation, cap, income);

  // Module 3 — NISA
  const totalMonths = state.nisaMonthly > 0 ? Math.ceil(NISA_LIFETIME_LIMIT / state.nisaMonthly) : 0;
  const yearsToFill = state.nisaMonthly > 0 ? Math.ceil(totalMonths / 12) : 0;
  const yearsForSim = yearsToFill + state.nisaYears;
  const chartData   = state.nisaMonthly > 0
    ? simulateNisa(state.nisaMonthly, state.nisaReturn, yearsForSim)
    : [];
  const final = chartData[chartData.length - 1] ?? {
    nisaBalance: 0, totalContributed: 0, nisaGains: 0,
  };

  const nisaTaxSaving = Math.round(final.nisaGains * TAXABLE_GAINS_TAX);
  const totalBenefit  = bd.effectiveSaving + nisaTaxSaving;

  return (
    <ModuleCard sealChar="総" moduleNum={4} title={m.title} subtitle={m.subtitle} hideBadge>

      {/* ── Block 1: Income & Tax ── */}
      <SectionLabel label={`算 · ${d.calcSection}`} />
      <p className="font-body text-[10px] tracking-wide text-ink-soft mb-1">
        {d.takeHome} · Take-Home Pay
      </p>
      <p className="font-mono text-2xl font-bold text-jade mb-3">
        {fmtYen(income.takeHome)}
      </p>
      <LedgerRow label={`${d.siTotal} · Social Insurance`} value={fmtYen(income.si.total)} />
      <LedgerRow label={`${d.natTax} · National Tax`}      value={fmtYen(income.natTax)} />
      <LedgerRow label={`${d.resTax} · Resident Tax`}      value={fmtYen(income.resTax)} />

      {/* ── Block 2: Furusato ── */}
      <div className="border-t border-line mt-6 pt-5">
        <SectionLabel label={`納 · ${d.furusatoSection}`} />
        <p className="font-body text-[10px] tracking-wide text-ink-soft mb-1">
          {d.cap} · Deduction Cap
        </p>
        <p className="font-mono text-2xl font-bold text-indigo mb-3">
          {fmtYen(cap)}
        </p>
        <LedgerRow label={`${d.effectiveSaving} · Effective Saving`} value={fmtYen(bd.effectiveSaving)} />
        <LedgerRow label={`${d.giftReturn} · Est. Gift Return`}      value={fmtYen(bd.giftReturnValue)} />
        <LedgerRow label={`${d.netCost} · Net Cost`}                  value={fmtYen(bd.netCost)} danger />
      </div>

      {/* ── Block 3: NISA ── */}
      <div className="border-t border-line mt-6 pt-5">
        <SectionLabel label={`資 · ${d.nisaSection}`} />
        <p className="font-body text-[10px] tracking-wide text-ink-soft mb-1">
          {d.nisaBalance} · NISA Final Balance
        </p>
        <p className="font-mono text-2xl font-bold text-jade mb-3">
          {fmtYen(final.nisaBalance)}
        </p>
        <LedgerRow label={`${d.totalInvested} · Total Invested`}  value={fmtYen(final.totalContributed)} />
        <LedgerRow label={`${d.nisaGains} · NISA Gains`}          value={fmtYen(final.nisaGains)} />
        <LedgerRow label={`${d.nisaAdvantage} · NISA Tax Saving`} value={fmtYen(nisaTaxSaving)} />
      </div>

      {/* ── Combined total bar ── */}
      <div className="border-t-2 border-indigo -mx-8 px-8 pt-5 pb-2 mt-6">
        <p className="font-body text-[10px] font-bold tracking-[0.18em] uppercase text-indigo mb-1">
          {d.totalBenefit} · Total Household Benefit
        </p>
        <p className="font-mono text-3xl font-bold tracking-tight text-jade">
          {fmtYen(totalBenefit)}
        </p>
        <p className="font-body text-[10px] italic text-ink-faint mt-0.5">
          {d.totalBenefitNote}
        </p>
      </div>

    </ModuleCard>
  );
}
