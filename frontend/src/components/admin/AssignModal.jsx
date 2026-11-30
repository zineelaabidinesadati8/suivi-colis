import { useState } from 'react';
import Modal from './Modal.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useColis } from '../../hooks/useColis.js';
import { useUsers } from '../../hooks/useUsers.js';
import { isTermine } from '../../utils/status.js';
import { dansSaVille } from '../../utils/tournee.js';
import { villesOf } from '../../utils/cities.js';

// Assigne un ou plusieurs colis (numeros) à un livreur actif
export default function AssignModal({ numeros, onClose }) {
  const { user } = useAuth();
  const { colis, assignColis } = useColis();
  const { livreurs } = useUsers();
  const cibles = colis.filter((c) => numeros.includes(c.numero));
  // Livreurs actifs qui interviennent dans la ville de destination de tous les colis choisis
  const eligibles = livreurs.filter((l) => l.actif !== false && cibles.every((c) => dansSaVille(villesOf(l), c)));
  const villes = [...new Set(cibles.map((c) => c.ville))];
  const [livreurId, setLivreurId] = useState(() => {
    const actuel = numeros.length === 1 ? cibles[0]?.livreurId : null;
    return actuel && eligibles.some((l) => l.id === actuel) ? String(actuel) : '';
  });
  const [error, setError] = useState('');

  const charge = (id) => colis.filter((c) => c.livreurId === id && !isTermine(c.statut)).length;

  function submit(e) {
    e.preventDefault();
    try {
      assignColis(numeros, livreurId ? livreurs.find((l) => l.id === Number(livreurId)) : null, user);
      onClose();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Modal
      title={numeros.length === 1 ? `Assigner le colis ${numeros[0]}` : `Assigner ${numeros.length} colis`}
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="btn btn-soft" onClick={onClose}>Annuler</button>
          <button type="submit" form="assign-form" className="btn btn-primary">Enregistrer</button>
        </>
      )}
    >
      <form id="assign-form" onSubmit={submit} className="form-column">
        {error && <div className="alert alert-danger mb-0" role="alert">{error}</div>}
        <div>
          <label className="form-label" htmlFor="livreurId">Livreur</label>
          <select id="livreurId" className="form-select" value={livreurId} onChange={(e) => { setLivreurId(e.target.value); setError(''); }}>
            <option value="">{numeros.length === 1 ? 'Non assigné' : 'Choisir un livreur'}</option>
            {eligibles.map((l) => <option key={l.id} value={l.id}>{l.nom} ({villesOf(l).join(', ')}) — {charge(l.id)} colis en cours</option>)}
          </select>
        </div>
        {villes.length > 1 && <div className="alert alert-warning mb-0">Ces colis ont des villes de destination différentes : assignez-les ville par ville.</div>}
        {villes.length === 1 && eligibles.length === 0 && <div className="alert alert-warning mb-0">Aucun livreur actif n'intervient à {villes[0]}. Définissez la ville d'intervention d'un livreur dans « Livreurs ».</div>}
        <p className="muted small mb-0">Seuls les livreurs de la ville de destination sont proposés. Un colis « En attente » passe automatiquement à « Confirmé » lorsqu'il est assigné.</p>
      </form>
    </Modal>
  );
}
