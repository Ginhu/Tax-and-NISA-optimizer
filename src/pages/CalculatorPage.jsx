import ModuleCard from '../components/ModuleCard';
import { useCalculator } from '../context/CalculatorContext';
import { translations } from '../lib/translations';
import { fmtYen } from '../lib/format';
import { computeIncomeTax } from '../lib/calculations';

function LedgerRow({ label, value, subdued = false }) {
  return (
    <div className={`flex items-baseline justify-between py-2 border-b border-line-soft ${subdued ? 'opacity-60' : ''}`}>
      <span className="font-body text-[12px] tracking-wide text-ink-soft">{label}</span>
      <span className="font-mono text-sm text-ink">{value}</span>
    </div>
  );
}

function SectionLabel({ label }) {
  return (
    <p className="font-body text-[10px] font-bold tracking-[0.18em] uppercase text-ink-faint mt-5 mb-1">
      {label}
    </p>
  );
}

const inputCls =
  'w-full px-2 py-1.5 font-mono text-sm text-ink bg-paper border border-line focus:outline-none focus:border-indigo';

export default function CalculatorPage() {
  const { state, dispatch } = useCalculator();
  const t = translations[state.lang];
  const m = t.modules.calculator;
  const c = t.calc;

  const set = (field, value) => dispatch({ type: 'SET_FIELD', field, value });
  const r = computeIncomeTax(state.gross, state.marital, state.dependents);

  return (
    <ModuleCard sealChar="計" moduleNum={1} title={m.title} subtitle={m.subtitle} hideBadge>

      {/* ── Inputs ── */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-4 mb-6 sm:grid-cols-4">

        {/* Gross salary */}
        <div className="col-span-2">
          <label className="block font-body text-[10px] font-bold tracking-[0.14em] uppercase text-ink-faint mb-1">
            {t.fields.gross}
          </label>
          <div className="relative">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-sm text-ink-soft select-none">¥</span>
            <input
              type="number"
              min="0"
              step="100000"
              value={state.gross}
              onChange={e => set('gross', Number(e.target.value))}
              className={`${inputCls} pl-6`}
            />
          </div>
        </div>

        {/* Marital status */}
        <div>
          <label className="block font-body text-[10px] font-bold tracking-[0.14em] uppercase text-ink-faint mb-1">
            {t.fields.marital}
          </label>
          <select
            value={state.marital}
            onChange={e => set('marital', e.target.value)}
            className="w-full px-2 py-1.5 font-body text-sm text-ink bg-paper border border-line focus:outline-none focus:border-indigo"
          >
            <option value="single">{t.maritalValues.single}</option>
            <option value="spouse">{t.maritalValues.spouse}</option>
          </select>
        </div>

        {/* Dependents */}
        <div>
          <label className="block font-body text-[10px] font-bold tracking-[0.14em] uppercase text-ink-faint mb-1">
            {t.fields.dependents}
          </label>
          <input
            type="number"
            min="0"
            max="10"
            step="1"
            value={state.dependents}
            onChange={e => set('dependents', Number(e.target.value))}
            className={inputCls}
          />
        </div>

        {/* Employment type */}
        <div>
          <label className="block font-body text-[10px] font-bold tracking-[0.14em] uppercase text-ink-faint mb-1">
            {t.fields.empType}
          </label>
          <select
            value={state.empType}
            onChange={e => set('empType', e.target.value)}
            className="w-full px-2 py-1.5 font-body text-sm text-ink bg-paper border border-line focus:outline-none focus:border-indigo"
          >
            <option value="employee">{t.empTypeValues.employee}</option>
          </select>
        </div>

      </div>

      <div className="border-t border-line -mx-8 mb-4" />

      {/* ── Breakdown ── */}
      <div className="mb-6">

        <SectionLabel label={c.siSection} />
        <LedgerRow label={c.health}     value={fmtYen(r.si.health)} />
        <LedgerRow label={c.pension}    value={fmtYen(r.si.pension)} />
        <LedgerRow label={c.employment} value={fmtYen(r.si.employment)} />
        <LedgerRow label={c.siTotal}    value={fmtYen(r.si.total)} />

        <SectionLabel label={c.eid} />
        <LedgerRow label={c.eid}       value={fmtYen(r.eid)} />
        <LedgerRow label={c.empIncome} value={fmtYen(r.empIncome)} />

        <SectionLabel label={c.deductionSection} />
        <LedgerRow label={c.natBasic} value={fmtYen(r.natBasic)} />
        <LedgerRow label={c.resBasic} value={fmtYen(r.resBasic)} subdued />
        {r.spousal.national > 0 && (
          <LedgerRow label={c.spousal}   value={fmtYen(r.spousal.national)} />
        )}
        {r.dependent.national > 0 && (
          <LedgerRow label={c.dependent} value={fmtYen(r.dependent.national)} />
        )}

        <SectionLabel label={c.taxSection} />
        <LedgerRow label={c.natTaxable} value={fmtYen(r.natTaxable)} />
        <LedgerRow label={c.natTax}     value={fmtYen(r.natTax)} />
        <LedgerRow label={c.resTaxable} value={fmtYen(r.resTaxable)} subdued />
        <LedgerRow label={c.resTax}     value={fmtYen(r.resTax)} />

      </div>

      {/* ── Take-home headline ── */}
      <div className="border-t-2 border-indigo -mx-8 px-8 pt-5 pb-2">
        <p className="font-body text-[10px] font-bold tracking-[0.18em] uppercase text-indigo mb-1">
          {c.takeHome}
        </p>
        <p className="font-mono text-3xl font-bold text-jade tracking-tight">
          {fmtYen(r.takeHome)}
        </p>
      </div>

    </ModuleCard>
  );
}
