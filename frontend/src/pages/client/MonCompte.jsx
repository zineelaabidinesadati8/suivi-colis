import { useState } from 'react';
import FormField from '../../components/forms/FormField.jsx';
import SelectField from '../../components/forms/SelectField.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useColis } from '../../hooks/useColis.js';
import { useUsers } from '../../hooks/useUsers.js';
import { VILLES, villeOf } from '../../utils/cities.js';
import { isTermine } from '../../utils/status.js';
import { ROLES } from '../../utils/roles.js';
import { isEmail, isPhone } from '../../utils/validation.js';

const NO_PASSWORD = { actuel: '', nouveau: '', confirmation: '' };

function Message({ value }) {
  if (!value) return null;
  return <div className={`alert alert-${value.type} mb-0`} role="status">{value.text}</div>;
}

export default function MonCompte() {
  const { user, updateProfile, changePassword } = useAuth();
  const { colis } = useColis();
  const { refresh } = useUsers();
  const isClient = user.role === ROLES.CLIENT;
  const isLivreur = user.role === ROLES.LIVREUR;

  const [profile, setProfile] = useState({
    nom: user.nom, email: user.email, telephone: user.telephone ?? '',
    adresse: user.adresse ?? '', ville: villeOf(user), preremplir: user.preremplir ?? false,
  });
  const [errors, setErrors] = useState({});
  const [profileMessage, setProfileMessage] = useState(null);

  const [passwords, setPasswords] = useState(NO_PASSWORD);
  const [passwordMessage, setPasswordMessage] = useState(null);

  function editProfile(e) {
    const { name, value, type, checked } = e.target;
    setProfile((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
    setProfileMessage(null);
  }

  async function saveProfile(e) {
    e.preventDefault();
    const found = {};
    if (!profile.nom.trim()) found.nom = 'Champ obligatoire.';
    if (!isEmail(profile.email)) found.email = 'Adresse email invalide.';
    if (profile.telephone.trim() && !isPhone(profile.telephone)) found.telephone = 'Numéro invalide.';
    if (isLivreur) {
      if (!profile.ville) found.ville = "Choisissez votre ville d'intervention.";
      else if (profile.ville !== villeOf(user)) {
        const restants = colis.filter((c) => c.livreurId === user.id && !isTermine(c.statut) && c.ville !== profile.ville).length;
        if (restants) found.ville = `${restants} colis en cours ne sont pas destinés à ${profile.ville} : terminez-les d'abord ou demandez leur réassignation.`;
      }
    }
    setErrors(found);
    if (Object.keys(found).length) return;
    try {
      await updateProfile(profile);
      refresh(); // la liste des comptes (utilisée par l'espace livreur et l'administration) est mise à jour
      setProfileMessage({ type: 'success', text: 'Informations enregistrées.' });
    } catch (err) {
      setProfileMessage({ type: 'danger', text: err.message });
    }
  }

  async function savePassword(e) {
    e.preventDefault();
    const fail = (text) => setPasswordMessage({ type: 'danger', text });
    if (passwords.nouveau.length < 8) return fail('Le nouveau mot de passe doit contenir au moins 8 caractères.');
    if (passwords.nouveau !== passwords.confirmation) return fail('La confirmation ne correspond pas.');
    try {
      await changePassword(passwords.actuel, passwords.nouveau);
      setPasswords(NO_PASSWORD);
      setPasswordMessage({ type: 'success', text: 'Mot de passe modifié.' });
    } catch (err) {
      fail(err.message);
    }
  }

  const field = (name) => ({ name, value: profile[name], onChange: editProfile, error: errors[name] });
  const secret = (name) => ({
    name, type: 'password', value: passwords[name],
    onChange: (e) => { setPasswords((p) => ({ ...p, [name]: e.target.value })); setPasswordMessage(null); },
  });

  // Téléphone, adresse et ville : le livreur choisit sa (seule) ville d'intervention.
  const contact = (
    <>
      <FormField label="Téléphone" type="tel" {...field('telephone')} />
      <FormField label="Adresse" {...field('adresse')} />
      <SelectField label={isLivreur ? "Ville d'intervention" : 'Ville'} options={VILLES} {...field('ville')} />
    </>
  );

  return (
    <div className="form-page">
      <h1 className="page-title mb-3">Mon compte</h1>

      <form className="form-column mb-3" onSubmit={saveProfile} noValidate>
        <section className="panel">
          <h2 className="panel-title">Informations personnelles</h2>
          <FormField label="Nom complet" {...field('nom')} />
          <FormField label="Adresse email" type="email" {...field('email')} />
          {isClient && contact}
        </section>
        {isLivreur && (
          <section className="panel">
            <h2 className="panel-title">Coordonnées</h2>
            {contact}
          </section>
        )}
        {isClient && (
          <section className="panel">
            <h2 className="panel-title">Paramètres du compte</h2>
            <label className="check-row">
              <span>Préremplir l'expéditeur lors de l'ajout d'un colis</span>
              <input type="checkbox" className="form-check-input" name="preremplir" checked={profile.preremplir} onChange={editProfile} />
            </label>
          </section>
        )}
        <Message value={profileMessage} />
        <button type="submit" className="btn btn-primary">Enregistrer</button>
      </form>

      <form className="form-column" onSubmit={savePassword} noValidate>
        <section className="panel">
          <h2 className="panel-title">Mot de passe</h2>
          <FormField label="Mot de passe actuel" autoComplete="current-password" {...secret('actuel')} />
          <FormField label="Nouveau mot de passe" autoComplete="new-password" {...secret('nouveau')} />
          <FormField label="Confirmer le nouveau mot de passe" autoComplete="new-password" {...secret('confirmation')} />
          <Message value={passwordMessage} />
          <button type="submit" className="btn btn-primary">Modifier le mot de passe</button>
        </section>
      </form>
    </div>
  );
}
