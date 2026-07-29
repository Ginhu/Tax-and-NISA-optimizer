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
