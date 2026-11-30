// Petit indicateur (valeur + libellé) pour les bandeaux de performance
export default function StatBlock({ label, value, hint, tone }) {
  return (
    <div className="stat-block">
      <span className="overline">{label}</span>
      <div className={`stat-value ${tone ?? ''}`}>{value}</div>
      {hint && <div className="muted small">{hint}</div>}
    </div>
  );
}
