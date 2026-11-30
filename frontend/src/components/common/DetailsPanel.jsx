// Bloc "libellé / valeur" utilisé dans les pages de détails d'un colis
export default function DetailsPanel({ title, rows }) {
  return (
    <section className="panel">
      <h2 className="panel-title">{title}</h2>
      <dl className="details">
        {rows.map(([label, value]) => [<dt key={`t${label}`}>{label}</dt>, <dd key={`d${label}`}>{value}</dd>])}
      </dl>
    </section>
  );
}
