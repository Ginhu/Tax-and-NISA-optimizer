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
