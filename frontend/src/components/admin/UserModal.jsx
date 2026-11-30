import { useState } from 'react';
import Modal from './Modal.jsx';
import FormField from '../forms/FormField.jsx';
import SelectField from '../forms/SelectField.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useUsers } from '../../hooks/useUsers.js';
import { useColis } from '../../hooks/useColis.js';
import { villesActives } from '../../utils/pricing.js';
import { isTermine } from '../../utils/status.js';
import { ROLES } from '../../utils/roles.js';
import { villeOf } from '../../utils/cities.js';
import { isEmail, isPhone } from '../../utils/validation.js';
import { logOperation } from '../../services/journalService.js';

// Ajout ou modification d'un livreur ou d'un client (user = compte à modifier, sinon création)
export default function UserModal({ role, user: edited = null, onClose, onSaved }) {
  const { user: admin } = useAuth();
  const { addUser, editUser } = useUsers();
  const { colis } = useColis();
  const isLivreur = role === ROLES.LIVREUR;
  const entite = isLivreur ? 'Livreur' : 'Client';

  const [form, setForm] = useState({
    nom: edited?.nom ?? '', email: edited?.email ?? '', telephone: edited?.telephone ?? '',
    adresse: edited?.adresse ?? '', ville: villeOf(edited), password: '',
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');

  const change = (e) => { setForm((f) => ({ ...f, [e.target.name]: e.target.value })); setError(''); };
  const field = (name) => ({ name, value: form[name], onChange: change, error: errors[name] });
  // Une ville absente de la liste reste visible pour les comptes qui l'utilisent déjà
  const villes = [...new Set([...villesActives(), ...(form.ville ? [form.ville] : [])])];

  async function submit(e) {
    e.preventDefault();
    const found = {};
    if (!form.nom.trim()) found.nom = 'Champ obligatoire.';
    if (!isEmail(form.email)) found.email = 'Adresse email invalide.';
    if (form.telephone.trim() && !isPhone(form.telephone)) found.telephone = 'Numéro invalide.';
    if (isLivreur && !form.ville) found.ville = "Choisissez la ville d'intervention.";
    if (!edited && form.password.length < 8) found.password = 'Au moins 8 caractères.';
    if (edited && form.password && form.password.length < 8) found.password = 'Au moins 8 caractères.';
    setErrors(found);
    if (Object.keys(found).length) return;
    // Changer la ville d'un livreur ne doit pas lui laisser des colis en cours destinés à une autre ville
    if (isLivreur && edited && form.ville !== villeOf(edited)) {
      const restants = colis.filter((c) => c.livreurId === edited.id && !isTermine(c.statut) && c.ville !== form.ville).length;
      if (restants) {
        setError(`${restants} colis en cours ne sont pas destinés à ${form.ville} : réassignez-les avant de changer la ville d'intervention.`);
        return;
      }
    }
    try {
      const data = { ...form, nom: form.nom.trim() };
      const saved = edited
        ? await editUser(edited.id, data)
        : await addUser({ ...data, role });
      logOperation({
        par: admin.nom, parId: admin.id, entite, action: edited ? 'Modification' : 'Création', cible: saved.nom,
        detail: edited && form.password ? 'Mot de passe réinitialisé' : '',
      });
      onSaved?.(saved);
      onClose();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Modal
      title={`${edited ? 'Modifier' : 'Ajouter'} ${isLivreur ? 'un livreur' : 'un client'}`}
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="btn btn-soft" onClick={onClose}>Annuler</button>
          <button type="submit" form="user-form" className="btn btn-primary">Enregistrer</button>
        </>
      )}
    >
      <form id="user-form" onSubmit={submit} noValidate className="form-column">
        {error && <div className="alert alert-danger mb-0" role="alert">{error}</div>}
        <FormField label="Nom complet" {...field('nom')} />
        <FormField label="Adresse email" type="email" {...field('email')} />
        <FormField label="Téléphone" type="tel" {...field('telephone')} />
        <FormField label="Adresse" {...field('adresse')} />
        <SelectField label={isLivreur ? "Ville d'intervention" : 'Ville'} options={villes} {...field('ville')} />
        <FormField
          label={edited ? 'Nouveau mot de passe (laisser vide pour ne pas changer)' : 'Mot de passe initial'}
          type="password" autoComplete="new-password" {...field('password')}
        />
      </form>
    </Modal>
  );
}
