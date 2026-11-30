import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Timeline from '../../components/common/Timeline.jsx';
import Details from '../../components/common/DetailsPanel.jsx';
import { useClientColis } from '../../hooks/useClientColis.js';
import { formatDay, formatPrice } from '../../utils/format.js';
import { isTermine } from '../../utils/status.js';

export default function DetailsColis() {
  const { id } = useParams();
  // La recherche se limite aux colis du client connecté
  const colis = useClientColis().find((c) => c.numero === id);

  if (!colis) {
    return (
      <div className="panel">
        <p>Colis introuvable.</p>
        <Link to="/suivi" className="btn btn-primary">Retour au suivi</Link>
      </div>
    );
  }

  const derniere = colis.historique[colis.historique.length - 1];
  let livraison = ['Livraison estimée', formatDay(colis.dateEstimee)];
  if (colis.statut === 'Livré') livraison = ['Livré le', formatDay(derniere.date)];
  else if (isTermine(colis.statut)) livraison = ['Livraison estimée', 'Non applicable'];

  return (
    <>
      <Link to="/suivi" className="btn btn-soft btn-sm mb-3"><ArrowLeft size={14} /> Retour</Link>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h1 className="page-title">Colis {colis.numero}</h1>
        <StatusBadge statut={colis.statut} />
      </div>

      <div className="two-columns">
        <section className="panel">
          <h2 className="panel-title">Progression de la livraison</h2>
          <Timeline events={colis.historique} />
        </section>

        <div>
          <Details title="Envoi" rows={[
            ['N° de suivi', colis.numero],
            ['Destination', colis.ville],
            ['Poids', `${colis.poids} kg`],
            ['Type', colis.fragile ? 'Fragile' : 'Non fragile'],
            ['Prix', formatPrice(colis.prix)],
            livraison,
            ['Informations', colis.instructions || 'Aucune'],
          ]} />
          <Details title="Expéditeur" rows={[
            ['Nom', colis.expediteur],
            ['Téléphone', colis.telExpediteur],
            ['Adresse de ramassage', `${colis.adresseDepart}, ${colis.villeDepart}`],
          ]} />
          <Details title="Destinataire" rows={[
            ['Nom', colis.destinataire],
            ['Téléphone', colis.telDestinataire],
            ['Adresse de livraison', `${colis.adresse}, ${colis.ville}`],
          ]} />
        </div>
      </div>
    </>
  );
}
