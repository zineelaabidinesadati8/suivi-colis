import { Link } from 'react-router-dom';

// percent facultatif ; to : la carte devient un lien (ex. vers la liste filtrée)
export default function KpiCard({ icon: Icon, value, label, percent, tone, to }) {
  const content = (
    <>
      <div className="d-flex justify-content-between align-items-center">
        <span className={`kpi-icon ${tone}`}><Icon size={16} /></span>
        {percent != null && <span className={`badge-status ${tone}`}>{percent}%</span>}
      </div>
      <div className="kpi-value">{value}</div>
      <div className="muted small">{label}</div>
    </>
  );
  return to
    ? <Link to={to} className="panel kpi kpi-link">{content}</Link>
    : <div className="panel kpi">{content}</div>;
}
