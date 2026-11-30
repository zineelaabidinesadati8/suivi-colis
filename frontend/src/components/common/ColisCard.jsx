import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Eye } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';
import { formatDate, formatPrice } from '../../utils/format.js';

export default function ColisCard({ colis, showDetails = false }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(colis.numero);
    setCopied(true);
  }

  return (
    <article className="panel colis-card">
      <div className="d-flex justify-content-between align-items-center gap-2">
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <span className="mono fw-bold">{colis.numero}</span>
          <button type="button" className="icon-btn small-btn" onClick={copy} aria-label="Copier le numéro">
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
          <span className="tag">{colis.fragile ? 'Fragile' : 'Non fragile'} • {colis.poids} kg</span>
        </div>
        <StatusBadge statut={colis.statut} />
      </div>

      <div className="route-box">
        <div>
          <span className="overline">Expéditeur</span>
          <div className="fw-semibold">{colis.expediteur}</div>
          <div className="muted small">{colis.villeDepart}</div>
        </div>
        <div className="text-end">
          <span className="overline">Destinataire</span>
          <div className="fw-semibold">{colis.destinataire}</div>
          <div className="muted small">{colis.ville}</div>
        </div>
      </div>

      <div className="d-flex gap-2 align-items-center">
        <strong>{formatPrice(colis.prix)}</strong>
        <span className="mono muted ms-auto">{formatDate(colis.date)}</span>
      </div>

      {showDetails && (
        <Link to={`/colis/${colis.numero}`} className="btn btn-soft btn-sm">
          <Eye size={14} /> Voir les détails
        </Link>
      )}
    </article>
  );
}
