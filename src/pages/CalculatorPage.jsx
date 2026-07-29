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
