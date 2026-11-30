import { VILLES } from '../../utils/cities.js';

// Choix d'une ou plusieurs villes (cases à cocher). Utilisé pour les villes d'intervention d'un livreur.
export default function VillesPicker({ label, value, onChange, error, disabled = false }) {
  // Une ville déjà enregistrée mais absente de la liste reste visible
  const options = [...new Set([...VILLES, ...value])].sort((a, b) => a.localeCompare(b, 'fr'));
  const toutes = VILLES.every((v) => value.includes(v));

  const toggle = (ville) => onChange(value.includes(ville) ? value.filter((v) => v !== ville) : [...value, ville]);
  const toggleToutes = () => onChange(toutes ? [] : [...new Set([...VILLES, ...value])]);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-1">
        <span className="form-label mb-0">{label}</span>
        <button type="button" className="btn btn-soft btn-sm" onClick={toggleToutes} disabled={disabled}>
          {toutes ? 'Tout décocher' : 'Toutes les villes'}
        </button>
      </div>
      <div className={`villes-grid ${error ? 'is-invalid' : ''}`}>
        {options.map((ville) => (
          <label key={ville} className={`ville-chip ${value.includes(ville) ? 'on' : ''}`}>
            <input type="checkbox" className="form-check-input" checked={value.includes(ville)} disabled={disabled} onChange={() => toggle(ville)} />
            {ville}
          </label>
        ))}
      </div>
      {error && <div className="text-danger small mt-1">{error}</div>}
      <div className="muted small mt-1">
        {value.length ? `${value.length} ville(s) : ${value.join(', ')}` : 'Aucune ville choisie.'}
      </div>
    </div>
  );
}
