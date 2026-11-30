import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Box, CheckCircle2, MapPin, Package, PlaneTakeoff, ShieldAlert, UserCheck } from 'lucide-react';
import FormField from './FormField.jsx';
import SelectField from './SelectField.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useColis } from '../../hooks/useColis.js';
import { useUsers } from '../../hooks/useUsers.js';
import { computePrice, villesActives } from '../../utils/pricing.js';
import { formatPrice } from '../../utils/format.js';
import { isPhone } from '../../utils/validation.js';
import { villesOf } from '../../utils/cities.js';

const EMPTY = {
  expediteur: '', adresseDepart: '', villeDepart: '', telExpediteur: '',
  destinataire: '', telDestinataire: '', adresse: '', ville: '', instructions: '',
  poids: '1', fragile: false,
};

const REQUIRED = ['expediteur', 'adresseDepart', 'villeDepart', 'telExpediteur', 'destinataire', 'telDestinataire', 'adresse', 'ville'];
const FIELDS = [...REQUIRED, 'instructions', 'poids', 'fragile'];

// Formulaire de colis, utilisé par le client (clientId), par l'administrateur (admin)
// et pour modifier un colis existant (colis, administrateur seulement).
export default function ColisForm({ clientId = null, admin = false, colis = null }) {
  const { user } = useAuth();
  const { addColis, addColisAdmin, updateColis } = useColis();
  const { clients, livreurs } = useUsers();
  const navigate = useNavigate();

  // Le client peut préremplir l'expéditeur avec les informations de son compte
  const initial = () => {
    if (colis) {
      return { ...EMPTY, ...Object.fromEntries(FIELDS.map((k) => [k, colis[k]])), poids: String(colis.poids) };
    }
    return clientId && user.preremplir
      ? { ...EMPTY, expediteur: user.nom, telExpediteur: user.telephone ?? '', adresseDepart: user.adresse ?? '', villeDepart: user.ville ?? '' }
      : EMPTY;
  };

  const [form, setForm] = useState(initial);
  const [owner, setOwner] = useState(colis?.clientId ? String(colis.clientId) : '');
  const [livreurId, setLivreurId] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [created, setCreated] = useState(null);

  // Villes proposées, plus celle déjà choisie sur un colis existant
  const villesAvec = (current) => [...new Set([...villesActives(), ...(current ? [current] : [])])];

  // Livreurs proposés : actifs et intervenant dans la ville de destination du colis
  const livreursDispo = livreurs.filter((l) => l.actif !== false && form.ville && villesOf(l).includes(form.ville));
  const livreurChoisi = livreursDispo.some((l) => String(l.id) === livreurId) ? livreurId : '';

  // Le prix est calculé dès que les villes et le poids sont connus
  const price = form.villeDepart && form.ville && Number(form.poids) > 0
    ? computePrice(form.poids, form.villeDepart, form.ville)
    : null;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setCreated(null);
    setFormError('');
  }

  // Administrateur : choisir un client préremplit l'expéditeur
  function chooseOwner(e) {
    const id = e.target.value;
    setOwner(id);
    const client = clients.find((c) => c.id === Number(id));
    if (client) {
      setForm((f) => ({
        ...f, expediteur: client.nom, telExpediteur: client.telephone ?? f.telExpediteur,
        adresseDepart: client.adresse ?? f.adresseDepart, villeDepart: client.ville ?? f.villeDepart,
      }));
    }
  }

  function validate() {
    const found = {};
    REQUIRED.forEach((key) => { if (!form[key].trim()) found[key] = 'Champ obligatoire.'; });
    ['telExpediteur', 'telDestinataire'].forEach((key) => {
      if (form[key].trim() && !isPhone(form[key])) found[key] = 'Numéro invalide.';
    });
    if (!(Number(form.poids) > 0)) found.poids = 'Le poids doit être positif.';
    return found;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;
    const data = { ...form, poids: Number(form.poids) };
    try {
      if (colis) {
        updateColis(colis.numero, { ...data, clientId: owner ? Number(owner) : null }, user);
        navigate(`/admin/colis/${colis.numero}`);
        return;
      }
      if (admin) {
        const livreur = livreurs.find((l) => l.id === Number(livreurChoisi)) ?? null;
        setCreated(addColisAdmin({ ...data, clientId: owner ? Number(owner) : null }, user, livreur));
        setOwner('');
        setLivreurId('');
      } else {
        setCreated(addColis({ ...data, clientId }, user.nom));
      }
    } catch (err) {
      setFormError(err.message);
      return;
    }
    setForm(initial());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Évite de répéter les mêmes props pour chaque champ
  const field = (name) => ({ name, value: form[name], onChange: handleChange, error: errors[name] });

  const submitLabel = colis ? 'Enregistrer les modifications' : "Confirmer l'envoi";

  return (
    <form onSubmit={handleSubmit} noValidate className="form-column">
      {created && (
        <div className="panel success-box" role="status">
          <CheckCircle2 size={20} />
          <div>
            Colis enregistré. N° de suivi : <strong className="mono">{created.numero}</strong>
            {clientId && <div><Link to={`/colis/${created.numero}`} className="brand fw-semibold">Voir les détails</Link></div>}
            {admin && <div><Link to={`/admin/colis/${created.numero}`} className="brand fw-semibold">Voir la fiche du colis</Link></div>}
          </div>
        </div>
      )}
      {formError && <div className="alert alert-danger" role="alert">{formError}</div>}
      {Object.keys(errors).length > 0 && <div className="alert alert-danger">Veuillez corriger les champs signalés.</div>}

      {admin && (
        <section className="panel">
          <div className="section-head">
            <span className="kpi-icon success"><UserCheck size={16} /></span>
            <div><span className="overline">Affectation</span><h2 className="panel-title">Client et livreur</h2></div>
          </div>
          <div>
            <label className="form-label" htmlFor="client">Client (facultatif)</label>
            <select id="client" className="form-select" value={owner} onChange={chooseOwner}>
              <option value="">Aucun compte client</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.nom} — {c.email}</option>)}
            </select>
          </div>
          {!colis && (
            <div>
              <label className="form-label" htmlFor="livreur">Livreur (facultatif)</label>
              <select id="livreur" className="form-select" value={livreurChoisi} onChange={(e) => setLivreurId(e.target.value)} disabled={!form.ville}>
                <option value="">Non assigné</option>
                {livreursDispo.map((l) => <option key={l.id} value={l.id}>{l.nom} — {villesOf(l).join(', ')}</option>)}
              </select>
              <div className="muted small mt-1">
                {!form.ville ? 'Choisissez d\'abord la ville de destination.'
                  : livreursDispo.length ? `Livreurs de ${form.ville}.` : `Aucun livreur actif n'intervient à ${form.ville}.`}
              </div>
            </div>
          )}
        </section>
      )}

      <section className="panel">
        <div className="section-head">
          <span className="kpi-icon success"><PlaneTakeoff size={16} /></span>
          <div><span className="overline">Ramassage</span><h2 className="panel-title">Expéditeur</h2></div>
        </div>
        <FormField label="Nom ou société" {...field('expediteur')} />
        <FormField label="Téléphone" type="tel" {...field('telExpediteur')} />
        <FormField label="Adresse de ramassage" {...field('adresseDepart')} />
        <SelectField label="Ville de ramassage" options={villesAvec(form.villeDepart)} {...field('villeDepart')} />
      </section>

      <section className="panel">
        <div className="section-head">
          <span className="kpi-icon success"><MapPin size={16} /></span>
          <div><span className="overline">Livraison</span><h2 className="panel-title">Destinataire</h2></div>
        </div>
        <div className="field-row">
          <FormField label="Nom complet" {...field('destinataire')} />
          <FormField label="Téléphone" type="tel" {...field('telDestinataire')} />
        </div>
        <FormField label="Adresse de livraison" {...field('adresse')} />
        <SelectField label="Ville de destination" options={villesAvec(form.ville)} {...field('ville')} />
      </section>

      <section className="panel">
        <div className="section-head">
          <span className="kpi-icon success"><Box size={16} /></span>
          <div><span className="overline">Colis</span><h2 className="panel-title">Caractéristiques</h2></div>
        </div>
        <FormField label="Poids (kg)" type="number" min="0.1" step="0.1" {...field('poids')} />
        <div className="service-grid">
          {[[false, 'Non fragile', Package], [true, 'Fragile', ShieldAlert]].map(([value, label, Icon]) => (
            <label key={label} className={`service-card ${form.fragile === value ? 'active' : ''}`}>
              <input type="radio" name="fragile" checked={form.fragile === value}
                onChange={() => { setForm((f) => ({ ...f, fragile: value })); setCreated(null); }} />
              <Icon size={22} />
              <strong>{label}</strong>
            </label>
          ))}
        </div>
        <div>
          <label className="form-label" htmlFor="instructions">Informations complémentaires (facultatif)</label>
          <textarea id="instructions" name="instructions" rows="3" className="form-control" value={form.instructions} onChange={handleChange} />
        </div>
      </section>

      <section className="panel" aria-live="polite">
        <h2 className="panel-title mb-2">Prix de la livraison</h2>
        {price ? (
          <>
            <dl className="price-lines">
              <dt>{price.memeVille ? 'Même ville' : 'Entre deux villes'} (jusqu'à {price.palierMax} kg)</dt><dd>{formatPrice(price.base)}</dd>
              {price.kgSupp > 0 && <><dt>Supplément poids ({price.kgSupp} kg)</dt><dd>{formatPrice(price.supplement)}</dd></>}
              <dt>Délai estimé</dt><dd>{price.delaiJours} jour(s)</dd>
            </dl>
            <div className="total-box">
              <span className="overline">{colis ? 'Nouveau prix' : 'Total à payer'}</span>
              <span className="metric brand">{formatPrice(price.total)}</span>
            </div>
            {colis && colis.prix !== price.total && <p className="muted small mt-2 mb-0">Prix actuel : {formatPrice(colis.prix)}. Le prix sera recalculé avec les tarifs en vigueur.</p>}
          </>
        ) : (
          <p className="muted mb-0">Choisissez les deux villes et le poids pour voir le prix.</p>
        )}
      </section>

      <button type="submit" className="btn btn-primary btn-lg w-100">
        {submitLabel}{price ? ` (${formatPrice(price.total)})` : ''}
      </button>
      <button type="button" className="btn btn-soft w-100" onClick={() => { setForm(initial()); setErrors({}); setCreated(null); setFormError(''); }}>
        {colis ? 'Annuler les modifications' : 'Effacer'}
      </button>
    </form>
  );
}
