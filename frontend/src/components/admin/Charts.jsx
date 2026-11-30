// Graphiques légers dessinés sans bibliothèque (même style que AreaChart).
// Chaque graphique a une légende ou des étiquettes : la couleur n'est jamais seule.

export const COULEURS = {
  attente: '#f59e0b',
  transit: '#818cf8',
  livraison: '#4338ca',
  livres: '#059669',
  echecs: '#dc2626',
  annule: '#94a3b8',
  vert: '#059669',
  vertClair: '#34d399',
};

// Anneau + légende
export function Donut({ slices, centerValue, centerLabel }) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  let acc = 0;
  const stops = slices.filter((s) => s.value > 0).map((s) => {
    const from = (acc / total) * 100;
    acc += s.value;
    return `${s.color} ${from}% ${(acc / total) * 100}%`;
  });
  const background = total ? `conic-gradient(${stops.join(', ')})` : 'var(--border)';
  return (
    <div className="d-flex align-items-center gap-3 flex-wrap">
      <div className="donut" style={{ background }} role="img" aria-label="Répartition par statut">
        <div><strong>{centerValue}</strong><span className="mono muted">{centerLabel}</span></div>
      </div>
      <ul className="legend">
        {slices.map((s) => <li key={s.label}><i style={{ background: s.color }} />{s.label}<b>{s.value}</b></li>)}
      </ul>
    </div>
  );
}

// Barres horizontales : items = [{ label, value, note? }]
export function BarList({ items, format = (v) => v, color = COULEURS.vert, empty = 'Aucune donnée.' }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  if (!items.length) return <p className="muted mb-0">{empty}</p>;
  return (
    <div>
      {items.map((i) => (
        <div key={i.label} className="mb-2">
          <div className="d-flex justify-content-between small">
            <span>{i.label}</span>
            <span className="mono">{format(i.value)}{i.note ? ` ${i.note}` : ''}</span>
          </div>
          <div className="bar"><div style={{ width: `${(i.value / max) * 100}%`, background: color }} /></div>
        </div>
      ))}
    </div>
  );
}

// Barres divisées en deux parts : livrés / échecs. items = [{ label, a, b }]
export function SplitBars({ items, aLabel = 'Livrés', bLabel = 'Échecs', empty = 'Aucune donnée.' }) {
  const max = Math.max(1, ...items.map((i) => i.a + i.b));
  if (!items.length) return <p className="muted mb-0">{empty}</p>;
  return (
    <div>
      <div className="d-flex gap-3 small mb-2">
        <span><i className="dot-key" style={{ background: COULEURS.livres }} />{aLabel}</span>
        <span><i className="dot-key" style={{ background: COULEURS.echecs }} />{bLabel}</span>
      </div>
      {items.map((i) => (
        <div key={i.label} className="mb-2">
          <div className="d-flex justify-content-between small">
            <span>{i.label}</span>
            <span className="mono">{i.a} / {i.b}</span>
          </div>
          <div className="split-bar" role="img" aria-label={`${i.label} : ${i.a} ${aLabel.toLowerCase()}, ${i.b} ${bLabel.toLowerCase()}`}>
            <div style={{ width: `${(i.a / max) * 100}%`, background: COULEURS.livres }} />
            <div style={{ width: `${(i.b / max) * 100}%`, background: COULEURS.echecs }} />
          </div>
        </div>
      ))}
    </div>
  );
}

// Colonnes groupées : data = [{ label, values: [n, n] }], series = [{ name, color }]
export function ColumnChart({ data, series, ariaLabel }) {
  const W = 340; const H = 130; const top = 10; const bottom = 112;
  const max = Math.max(1, ...data.flatMap((d) => d.values));
  const slot = (W - 20) / data.length;
  const barW = Math.max(2, Math.min(14, (slot - 4) / series.length));
  const every = Math.ceil(data.length / 7); // étiquettes de l'axe : une sur `every`
  const empty = data.every((d) => d.values.every((v) => v === 0));

  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-100" role="img" aria-label={ariaLabel}>
        {[top, (top + bottom) / 2, bottom].map((y) => <line key={y} x1="0" x2={W} y1={y} y2={y} className="grid-line" />)}
        {data.map((d, i) => {
          const x0 = 10 + i * slot + (slot - barW * series.length) / 2;
          return (
            <g key={d.label + i}>
              {d.values.map((v, k) => {
                const h = (v / max) * (bottom - top);
                return (
                  <rect key={series[k].name} x={x0 + k * barW} y={bottom - h} width={Math.max(1, barW - 1)} height={h} rx="2" fill={series[k].color}>
                    <title>{`${d.label} — ${series[k].name} : ${v}`}</title>
                  </rect>
                );
              })}
              {i % every === 0 && <text x={10 + i * slot + slot / 2} y={H - 2} textAnchor="middle" className="axis-text">{d.label}</text>}
            </g>
          );
        })}
      </svg>
      {empty && <p className="muted small text-center mb-0">Aucune activité sur cette période.</p>}
      <div className="d-flex gap-3 small mt-1">
        {series.map((s) => <span key={s.name}><i className="dot-key" style={{ background: s.color }} />{s.name}</span>)}
      </div>
    </>
  );
}
