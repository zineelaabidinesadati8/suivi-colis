import { Link } from 'react-router-dom';
import { Eye, MapPin, Phone } from 'lucide-react';
import StatusBadge from '../common/StatusBadge.jsx';
import { formatDay } from '../../utils/format.js';
import { infosLivraison } from '../../utils/tournee.js';

// Carte d'un colis assigné au livreur (aucun prix affiché)
export default function LivreurColisCard({ colis }) {
  const livraison = infosLivraison(colis);

  return (
    <article className="panel colis-card">
      <div className="d-flex justify-content-between align-items-center gap-2">
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <span className="mono fw-bold">{colis.numero}</span>
          <span className="tag">{colis.fragile ? 'Fragile' : 'Non fragile'} • {colis.poids} kg</span>
        </div>
        <StatusBadge statut={colis.statut} />
      </div>

      <div className="route-box">
        <div>
          <span className="overline">Destinataire</span>
          <div className="fw-semibold">{colis.destinataire}</div>
          <a href={`tel:${colis.telDestinataire.replace(/\s/g, '')}`} className="small brand text-decoration-none">
            <Phone size={12} /> {colis.telDestinataire}
          </a>
        </div>
        <div className="text-end">
          <span className="overline">Destination</span>
          <div className="fw-semibold">{colis.ville}</div>
          <div className="muted small"><MapPin size={12} /> {colis.adresse}</div>
        </div>
      </div>

      <div className="d-flex gap-2 align-items-center">
        <span className="muted small">{livraison.label} {formatDay(livraison.date)}</span>
        <Link to={`/livreur/colis/${colis.numero}`} className="btn btn-soft btn-sm ms-auto">
          <Eye size={14} /> Détails
        </Link>
      </div>
    </article>
  );
}
