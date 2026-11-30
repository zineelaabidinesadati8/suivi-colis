import { formatDate } from '../../utils/format.js';

export default function Timeline({ events }) {
  return (
    <ol className="timeline">
      {events.map((e) => (
        <li key={`${e.statut}-${e.date}`}>
          <div className="fw-semibold">{e.statut}</div>
          <div className="mono muted">{formatDate(e.date)} • {e.par}</div>
          {e.detail && <div className="small">{e.detail}</div>}
        </li>
      ))}
    </ol>
  );
}
