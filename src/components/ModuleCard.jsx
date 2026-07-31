export default function ModuleCard({ sealChar, moduleNum, title, subtitle, children, hideBadge = false }) {
  return (
    <div className="bg-card border border-line border-t-[3px] border-t-indigo px-8 py-7 relative">
      {/* Hanko seal */}
      <div className="absolute top-5 right-6 w-11 h-11 rounded-full border-2 border-hanko flex items-center justify-center opacity-50">
        <span className="font-display text-[11px] font-bold text-hanko">{sealChar}</span>
      </div>

      {/* Header */}
      <p className="font-body text-[10px] font-bold tracking-[0.18em] uppercase text-ink-faint mb-2">
        Module {moduleNum}
      </p>
      <h2 className="font-display font-bold text-xl text-ink mb-1">{title}</h2>
      <p className="font-body text-[13px] text-ink-soft mb-6">{subtitle}</p>

      {/* Divider */}
      <div className="border-t border-line border-b border-line-soft -mx-8 mb-6" />

      {/* Context fields */}
      {children}

      {!hideBadge && (
        <div className="mt-6 inline-flex items-center gap-1.5 bg-jade-pale text-jade text-[11px] font-bold tracking-[0.1em] uppercase px-2.5 py-1 border border-jade">
          ⟳ coming soon
        </div>
      )}
    </div>
  );
}

export function FieldRow({ fields }) {
  return (
    <div className="flex flex-wrap gap-6 mb-6">
      {fields.map(({ label, value }) => (
        <div key={label} className="flex-1 min-w-[100px]">
          <p className="font-body text-[10px] font-bold tracking-[0.14em] uppercase text-ink-faint mb-1">
            {label}
          </p>
          <p className="font-mono text-lg font-medium text-ink">{value}</p>
        </div>
      ))}
    </div>
  );
}

export function LedgerRow({ label, value, subdued = false, danger = false }) {
  return (
    <div className={`flex items-baseline justify-between py-2 border-b border-line-soft ${subdued ? 'opacity-60' : ''}`}>
      <span className="font-body text-[12px] tracking-wide text-ink-soft">{label}</span>
      <span className={`font-mono text-sm ${danger ? 'text-hanko font-bold' : 'text-ink'}`}>{value}</span>
    </div>
  );
}

export function SectionLabel({ label }) {
  return (
    <p className="font-body text-[10px] font-bold tracking-[0.18em] uppercase text-ink-faint mt-5 mb-1">
      {label}
    </p>
  );
}
