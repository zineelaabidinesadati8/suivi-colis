import { statusTone } from '../../utils/status.js';

export default function StatusBadge({ statut }) {
  return <span className={`badge-status ${statusTone(statut)}`}>{statut}</span>;
}
