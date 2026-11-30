// Graphique dessiné en SVG, sans bibliothèque
export default function AreaChart({ data }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const points = data.map((d, i) => {
    const x = 10 + (i * 320) / (data.length - 1);
    const y = 110 - (d.value / max) * 90;
    return `${x},${y}`;
  });

  return (
    <>
      <svg viewBox="0 0 340 120" className="w-100" role="img" aria-label="Colis créés par jour">
        {[20, 65, 110].map((y) => <line key={y} x1="0" x2="340" y1={y} y2={y} className="grid-line" />)}
        <polygon points={`10,110 ${points.join(' ')} 330,110`} className="area" />
        <polyline points={points.join(' ')} className="line" />
        {points.map((p, i) => {
          const [x, y] = p.split(',');
          return <circle key={data[i].label} cx={x} cy={y} r="3.5" className="dot"><title>{`${data[i].label} : ${data[i].value}`}</title></circle>;
        })}
      </svg>
      <div className="d-flex justify-content-between mono muted">
        {data.map((d) => <span key={d.label}>{d.label}</span>)}
      </div>
    </>
  );
}
