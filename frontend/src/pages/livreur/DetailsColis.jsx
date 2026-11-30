import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Phone } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Timeline from '../../components/common/Timeline.jsx';
import Details from '../../components/common/DetailsPanel.jsx';
import StatusActions from '../../components/livreur/StatusActions.jsx';
import { useLivreurColis } from '../../hooks/useLivreurColis.js';
import { formatDay } from '../../utils/format.js';
import { infosLivraison, mapsUrl } from '../../utils/tournee.js';

const Tel = ({ value }) => (
  <a href={`tel:${value.replace(/\s/g, '')}`} className="brand text-decoration-none"><Phone size={12} /> {value}</a>
);
const Adresse = ({ adresse, ville }) => (
  <a href={mapsUrl(adresse, ville)} target="_blank" rel="noopener noreferrer" className="brand text-decoration-none">
    <MapPin size={12} /> {adresse}, {ville}
  </a>
);

export default function DetailsColisLivreur() {
  const { id } = useParams();
  // La recherche se limite aux colis assignés au livreur connecté
  const colis = useLivreurColis().find((c) => c.numero === id);

  if (!colis) {
    return (
      <div className="panel">
        <p>Colis introuvable ou non assigné à votre compte.</p>
        <Link to="/livreur/colis" className="btn btn-primary">Retour à mes colis</Link>
      </div>
    );
  }

  const livraison = infosLivraison(colis);

  return (
    <>
      <Link to="/livreur/colis" className="btn btn-soft btn-sm mb-3"><ArrowLeft size={14} /> Retour</Link>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h1 className="page-title">Colis {colis.numero}</h1>
        <StatusBadge statut={colis.statut} />
      </div>

      <section className="panel">
        <h2 className="panel-title mb-2">Gestion de la livraison</h2>
        <StatusActions colis={colis} />
      </section>

      <div className="two-columns">
        <section className="panel">
          <h2 className="panel-title">Historique des statuts</h2>
          <Timeline events={colis.historique} />
        </section>

        <div>
          <Details title="Colis" rows={[
            ['N° de suivi', colis.numero],
            ['Poids', `${colis.poids} kg`],
            ['Type', colis.fragile ? 'Fragile' : 'Non fragile'],
            [livraison.label, formatDay(livraison.date)],
            ['Informations', colis.instructions || 'Aucune'],
          ]} />
          <Details title="Destinataire (livraison)" rows={[
            ['Nom', colis.destinataire],
            ['Téléphone', <Tel key="t" value={colis.telDestinataire} />],
            ['Adresse', <Adresse key="a" adresse={colis.adresse} ville={colis.ville} />],
          ]} />
          <Details title="Expéditeur (ramassage)" rows={[
            ['Nom', colis.expediteur],
            ['Téléphone', <Tel key="t" value={colis.telExpediteur} />],
            ['Adresse', <Adresse key="a" adresse={colis.adresseDepart} ville={colis.villeDepart} />],
          ]} />
        </div>
      </div>
    </>
  );
}
