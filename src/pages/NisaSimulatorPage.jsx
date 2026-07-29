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
