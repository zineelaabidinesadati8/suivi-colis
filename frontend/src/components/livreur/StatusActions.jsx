import { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { useColis } from '../../hooks/useColis.js';
import { LIVREUR_TRANSITIONS } from '../../utils/status.js';

const RECEVEURS = ['Destinataire', 'Membre de la famille', 'Voisin ou gardien', 'Accueil ou collègue'];
const MOTIFS = ['Destinataire absent', 'Adresse introuvable ou incorrecte', 'Destinataire injoignable', 'Colis refusé', 'Autre motif'];

// Boutons de changement de statut d'un colis.
// "Livré" exige une confirmation de remise, "Échec" exige un motif.
export default function StatusActions({ colis }) {
  const { user } = useAuth();
  const { changeStatus } = useColis();
  const [mode, setMode] = useState(null); // null | 'livre' | 'echec'
  const [receveur, setReceveur] = useState({ nom: '', lien: RECEVEURS[0], confirme: false });
  const [echec, setEchec] = useState({ motif: MOTIFS[0], commentaire: '' });
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  const suivants = LIVREUR_TRANSITIONS[colis.statut] ?? [];
  if (suivants.length === 0) {
    return <p className="muted small mb-0">Aucun changement de statut possible pour ce colis.</p>;
  }

  function apply(statut, detail = '') {
    try {
      changeStatus(colis.numero, statut, user, detail);
      setError('');
      setMode(null);
      setDone(`Statut mis à jour : ${statut}.`);
    } catch (err) {
      setError(err.message);
    }
  }

  function confirmLivraison(e) {
    e.preventDefault();
    if (receveur.nom.trim().length < 2) return setError('Indiquez le nom de la personne qui a reçu le colis.');
    if (!receveur.confirme) return setError('Cochez la case pour confirmer la remise du colis.');
    apply('Livré', `Remis à : ${receveur.nom.trim()} (${receveur.lien})`);
  }

  function confirmEchec(e) {
    e.preventDefault();
    const commentaire = echec.commentaire.trim();
    if (echec.motif === 'Autre motif' && commentaire.length < 5) {
      return setError('Précisez le motif dans le commentaire.');
    }
    apply('Échec de livraison', `Motif : ${echec.motif}${commentaire ? `. Commentaire : ${commentaire}` : ''}`);
  }

  const open = (next) => { setMode(next); setError(''); setDone(''); };

  return (
    <div className="d-flex flex-column gap-2">
      <div className="d-flex gap-2 flex-wrap">
        {suivants.map((statut) => {
          if (statut === 'Livré') {
            return <button key={statut} type="button" className="btn btn-primary btn-sm" onClick={() => open('livre')}><CheckCircle2 size={15} /> Marquer livré</button>;
          }
          if (statut === 'Échec de livraison') {
            return <button key={statut} type="button" className="btn btn-outline-danger btn-sm" onClick={() => open('echec')}><XCircle size={15} /> Signaler un échec</button>;
          }
          return <button key={statut} type="button" className="btn btn-primary btn-sm" onClick={() => apply(statut)}>Marquer « {statut} »</button>;
        })}
      </div>

      {mode === 'livre' && (
        <form className="action-form" onSubmit={confirmLivraison} noValidate>
          <strong>Confirmation de livraison</strong>
          <div>
            <label className="form-label" htmlFor={`receveur-${colis.numero}`}>Nom de la personne qui a reçu le colis</label>
            <input id={`receveur-${colis.numero}`} className="form-control" value={receveur.nom}
              onChange={(e) => setReceveur((r) => ({ ...r, nom: e.target.value }))} />
          </div>
          <div>
            <label className="form-label" htmlFor={`lien-${colis.numero}`}>Qualité</label>
            <select id={`lien-${colis.numero}`} className="form-select" value={receveur.lien}
              onChange={(e) => setReceveur((r) => ({ ...r, lien: e.target.value }))}>
              {RECEVEURS.map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
          <label className="d-flex gap-2 align-items-start">
            <input type="checkbox" className="form-check-input mt-1" checked={receveur.confirme}
              onChange={(e) => setReceveur((r) => ({ ...r, confirme: e.target.checked }))} />
            <span>Je confirme que le colis a bien été remis.</span>
          </label>
          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-primary btn-sm">Confirmer la livraison</button>
            <button type="button" className="btn btn-soft btn-sm" onClick={() => setMode(null)}>Annuler</button>
          </div>
        </form>
      )}

      {mode === 'echec' && (
        <form className="action-form" onSubmit={confirmEchec} noValidate>
          <strong>Échec de livraison</strong>
          <div>
            <label className="form-label" htmlFor={`motif-${colis.numero}`}>Motif</label>
            <select id={`motif-${colis.numero}`} className="form-select" value={echec.motif}
              onChange={(e) => setEchec((f) => ({ ...f, motif: e.target.value }))}>
              {MOTIFS.map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor={`commentaire-${colis.numero}`}>
              Commentaire{echec.motif === 'Autre motif' ? '' : ' (facultatif)'}
            </label>
            <textarea id={`commentaire-${colis.numero}`} rows="2" className="form-control" value={echec.commentaire}
              onChange={(e) => setEchec((f) => ({ ...f, commentaire: e.target.value }))} />
          </div>
          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-danger btn-sm">Enregistrer l'échec</button>
            <button type="button" className="btn btn-soft btn-sm" onClick={() => setMode(null)}>Annuler</button>
          </div>
        </form>
      )}

      {error && <div className="alert alert-danger py-2 mb-0" role="alert">{error}</div>}
      {done && <div className="alert alert-success py-2 mb-0" role="status">{done}</div>}
    </div>
  );
}
