import { useState } from 'react';
import Modal from './Modal.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useColis } from '../../hooks/useColis.js';
import { STATUTS, STATUTS_A_MOTIF, isTermine } from '../../utils/status.js';

// Changement ou correction du statut d'un colis (horodaté, avec le responsable)
export default function StatusModal({ colis, onClose }) {
  const { user } = useAuth();
  const { adminChangeStatus } = useColis();
  const options = STATUTS.filter((s) => s !== colis.statut);
  const [statut, setStatut] = useState(options[0] ?? '');
  const [motif, setMotif] = useState('');
  const [error, setError] = useState('');

  const motifRequis = isTermine(colis.statut) || STATUTS_A_MOTIF.includes(statut);

  function submit(e) {
    e.preventDefault();
    try {
      adminChangeStatus(colis.numero, statut, user, motif);
      onClose();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Modal
      title={`Statut du colis ${colis.numero}`}
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="btn btn-soft" onClick={onClose}>Annuler</button>
          <button type="submit" form="status-form" className="btn btn-primary" disabled={!statut}>Appliquer</button>
        </>
      )}
    >
      <form id="status-form" onSubmit={submit} className="form-column">
        {error && <div className="alert alert-danger mb-0" role="alert">{error}</div>}
        <div className="muted small">Statut actuel : <strong>{colis.statut}</strong></div>
        <div>
          <label className="form-label" htmlFor="nouveauStatut">Nouveau statut</label>
          <select id="nouveauStatut" className="form-select" value={statut} onChange={(e) => { setStatut(e.target.value); setError(''); }}>
            {options.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label" htmlFor="motif">Motif{motifRequis ? ' (obligatoire)' : ' (facultatif)'}</label>
          <textarea id="motif" rows="3" className="form-control" value={motif} onChange={(e) => { setMotif(e.target.value); setError(''); }} />
        </div>
        <p className="muted small mb-0">Le changement est enregistré avec la date, l'heure et votre nom.</p>
      </form>
    </Modal>
  );
}
