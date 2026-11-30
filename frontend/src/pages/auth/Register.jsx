import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Truck, User } from 'lucide-react';
import Logo from '../../components/common/Logo.jsx';
import FormField from '../../components/forms/FormField.jsx';
import SelectField from '../../components/forms/SelectField.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useUsers } from '../../hooks/useUsers.js';
import { VILLES } from '../../utils/cities.js';
import { HOME_BY_ROLE, ROLES } from '../../utils/roles.js';
import { isEmail, isPhone } from '../../utils/validation.js';

const EMPTY = { nom: '', email: '', telephone: '', adresse: '', ville: '', password: '', confirmation: '' };

// Création de compte : on choisit d'abord si l'on est client ou livreur
export default function Register() {
  const { user, login } = useAuth();
  const { register } = useUsers();
  const navigate = useNavigate();
  const [role, setRole] = useState(null); // null : écran de choix du type de compte
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');

  // Déjà connecté : inutile de s'inscrire
  if (user) return <Navigate to={HOME_BY_ROLE[user.role]} replace />;

  const isLivreur = role === ROLES.LIVREUR;
  const change = (e) => { setForm((f) => ({ ...f, [e.target.name]: e.target.value })); setError(''); };
  const field = (name) => ({ name, value: form[name], onChange: change, error: errors[name] });

  async function submit(e) {
    e.preventDefault();
    const found = {};
    if (!form.nom.trim()) found.nom = 'Champ obligatoire.';
    if (!isEmail(form.email)) found.email = 'Adresse email invalide.';
    if (!form.telephone.trim() || !isPhone(form.telephone)) found.telephone = 'Numéro invalide.';
    if (!form.ville) found.ville = isLivreur ? "Choisissez votre ville d'intervention." : 'Choisissez votre ville.';
    if (form.password.length < 8) found.password = 'Au moins 8 caractères.';
    if (form.confirmation !== form.password) found.confirmation = 'La confirmation ne correspond pas.';
    setErrors(found);
    if (Object.keys(found).length) return;

    try {
      const { confirmation, ...base } = form;
      await register({ ...base, nom: form.nom.trim(), role });
      const created = await login(form.email, form.password); // connexion automatique
      navigate(HOME_BY_ROLE[created.role], { replace: true });
    } catch (err) {
      setError(err.message);
    }
  }

  // Étape 1 : choix du type de compte
  if (!role) {
    return (
      <div className="login-page">
        <div className="panel login-card register-card">
          <h1 className="text-center"><Logo large /></h1>
          <p className="text-center muted">Créer un compte : vous êtes…</p>
          <div className="role-choice">
            <button type="button" className="role-card" onClick={() => setRole(ROLES.CLIENT)}>
              <User size={30} />
              <strong>Client</strong>
              <span className="muted small">J'envoie et je suis mes colis.</span>
            </button>
            <button type="button" className="role-card" onClick={() => setRole(ROLES.LIVREUR)}>
              <Truck size={30} />
              <strong>Livreur</strong>
              <span className="muted small">Je livre les colis de ma ville.</span>
            </button>
          </div>
          <p className="text-center mt-3 mb-0 small">Déjà un compte ? <Link to="/login" className="brand fw-semibold">Se connecter</Link></p>
        </div>
      </div>
    );
  }

  // Étape 2 : formulaire adapté au type de compte
  return (
    <div className="login-page">
      <form className="panel login-card register-card" onSubmit={submit} noValidate>
        <h1 className="text-center"><Logo large /></h1>
        <p className="text-center muted">Compte {isLivreur ? 'livreur' : 'client'}</p>

        {error && <div className="alert alert-danger" role="alert">{error}</div>}

        <div className="form-column">
          <FormField label="Nom complet" autoComplete="name" {...field('nom')} />
          <FormField label="Adresse email" type="email" autoComplete="username" {...field('email')} />
          <FormField label="Téléphone" type="tel" autoComplete="tel" {...field('telephone')} />
          <FormField label="Adresse" autoComplete="street-address" {...field('adresse')} />
          <SelectField label={isLivreur ? "Ville d'intervention (une seule)" : 'Ville'} options={VILLES} {...field('ville')} />
          <FormField label="Mot de passe" type="password" autoComplete="new-password" {...field('password')} />
          <FormField label="Confirmer le mot de passe" type="password" autoComplete="new-password" {...field('confirmation')} />
          <button type="submit" className="btn btn-primary btn-lg w-100">Créer mon compte</button>
        </div>

        <div className="d-flex justify-content-between mt-3 small">
          <button type="button" className="btn btn-soft btn-sm" onClick={() => { setRole(null); setErrors({}); setError(''); }}><ArrowLeft size={14} /> Changer de type</button>
          <span className="align-self-center">Déjà un compte ? <Link to="/login" className="brand fw-semibold">Se connecter</Link></span>
        </div>
      </form>
    </div>
  );
}
