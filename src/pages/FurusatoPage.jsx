import ModuleCard, { LedgerRow, SectionLabel } from '../components/ModuleCard';
import { useCalculator } from '../context/CalculatorContext';
import { translations } from '../lib/translations';
import { fmtYen } from '../lib/format';
import { computeIncomeTax, furusatoCap, furusatoBreakdown } from '../lib/calculations';

const inputCls =
  'w-full px-2 py-1.5 font-mono text-sm text-ink bg-paper border border-line focus:outline-none focus:border-indigo';

const fmtGross = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const parseGross = s => Number(s.replace(/,/g, '')) || 0;

export default function FurusatoPage() {
  const { state, dispatch } = useCalculator();
  const t = translations[state.lang];
  const f = t.furusato;
  const m = t.modules.furusato;

  const set = (field, value) => dispatch({ type: 'SET_FIELD', field, value });

  const income = computeIncomeTax(state.gross, state.marital, state.dependents);
  const cap = furusatoCap(income);
  const donation = state.furusatoDonation;
  const bd = furusatoBreakdown(donation, cap, income);

  const sliderMax = Math.max(Math.round(cap * 1.5 / 10_000) * 10_000, 200_000);
  const headroom = cap - donation;
  const excess = donation - cap;

  return (
    <ModuleCard sealChar="納" moduleNum={2} title={m.title} subtitle={m.subtitle} hideBadge>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">

        {/* ── Left column: inputs ── */}
        <div>
          <SectionLabel label={`${f.cap} · Deduction Cap`} />

          <p className="font-mono text-[22px] font-bold text-indigo mb-2">
            {fmtYen(cap)}
          </p>

          <div className="flex items-center gap-3 mb-4">
            {bd.withinCap ? (
              <span className="inline-flex items-center bg-[#dfe6ee] border border-indigo text-indigo text-[11px] font-bold tracking-[0.06em] px-2.5 py-0.5">
                ▲ {fmtYen(headroom)} {f.headroom}
              </span>
            ) : (
              <span className="inline-flex items-center bg-[#f5e4e2] border border-hanko text-hanko text-[11px] font-bold tracking-[0.06em] px-2.5 py-0.5">
                ⚠ {f.overCapTag} {fmtYen(excess)}
              </span>
            )}
            <button
              onClick={() => set('furusatoDonation', cap)}
              className="font-body text-[11px] font-bold tracking-[0.08em] uppercase text-indigo border border-indigo px-2.5 py-0.5 hover:bg-[#dfe6ee] transition-colors"
            >
              ← Use cap
            </button>
          </div>

          <SectionLabel label={`${f.donation} · Donation Amount`} />

          <div className="relative mb-1">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-sm text-ink-soft select-none">¥</span>
            <input
              type="text"
              inputMode="numeric"
              value={fmtGross(donation)}
              onChange={e => set('furusatoDonation', parseGross(e.target.value))}
              className={`${inputCls} pl-6`}
            />
          </div>

          <input
            type="range"
            min="0"
            max={sliderMax}
            step="1000"
            value={donation}
            onChange={e => set('furusatoDonation', Number(e.target.value))}
            className="w-full mt-1 accent-indigo"
          />

          <div className="flex justify-between font-mono text-[10px] text-ink-faint mb-1">
            <span>¥0</span>
            <span>{fmtYen(sliderMax)}</span>
          </div>

          {bd.withinCap ? (
            <p className="text-[11px] font-bold tracking-[0.06em] text-jade">
              {f.withinCap} · within cap
            </p>
          ) : (
            <p className="text-[11px] font-bold tracking-[0.06em] text-hanko">
              {f.overCap} · over cap — {f.overCapNote}
            </p>
          )}
        </div>

        {/* ── Right column: breakdown ── */}
        <div>
          <SectionLabel label={`${f.breakdownSection} · Deduction Breakdown`} />
          <LedgerRow label={`${f.incomeTaxRed} · Income tax reduction`}    value={fmtYen(bd.incomeTaxReduction)} />
          <LedgerRow label={`${f.residentTaxRed} · Resident tax reduction`} value={fmtYen(bd.residentTaxReduction)} />
          <LedgerRow label={`${f.netCost} · Net cost`}                      value={fmtYen(bd.netCost)} danger />

          <SectionLabel label={`${f.giftSection} · Gift Return (30%)`} />
          <LedgerRow label={`${f.giftValue} · Est. gift value`} value={fmtYen(bd.giftReturnValue)} />

          <p className="font-body text-[11px] text-ink-faint italic mt-2 leading-snug">
            {f.giftDisclaimer}<br />
            Actual value varies by municipality
          </p>
        </div>
      </div>

      {/* ── Effective saving — full width ── */}
      <div className="border-t-2 border-indigo -mx-8 px-8 pt-5 pb-2 mt-4">
        <p className="font-body text-[10px] font-bold tracking-[0.18em] uppercase text-indigo mb-1">
          {f.effectiveSaving} · Effective Saving
        </p>
        <p className={`font-mono text-3xl font-bold tracking-tight ${bd.effectiveSaving < 0 ? 'text-hanko' : 'text-jade'}`}>
          {fmtYen(bd.effectiveSaving)}
        </p>
      </div>

    </ModuleCard>
  );
}
