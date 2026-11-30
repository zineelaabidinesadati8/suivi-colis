import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Logo from '../../components/common/Logo.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { HOME_BY_ROLE } from '../../utils/roles.js';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Déjà connecté : inutile d'afficher le formulaire
  if (user) return <Navigate to={HOME_BY_ROLE[user.role]} replace />;

  async function handleSubmit(event) {
    event.preventDefault(); // empêche le rechargement de la page
    setError('');

    // Validation du formulaire
    if (!email.trim() || !password) {
      setError('Veuillez remplir tous les champs.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Adresse email invalide.');
      return;
    }

    try {
      const loggedUser = await login(email, password);
      navigate(HOME_BY_ROLE[loggedUser.role], { replace: true });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="login-page">
      <form className="panel login-card" onSubmit={handleSubmit} noValidate>
        <h1 className="text-center"><Logo large /></h1>
        <p className="text-center muted">Connectez-vous à votre espace</p>

        {error && <div className="alert alert-danger" role="alert">{error}</div>}

        <label htmlFor="email" className="form-label">Adresse email</label>
        <input
          id="email"
          type="email"
          className="form-control mb-3"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="username"
        />

        <label htmlFor="password" className="form-label">Mot de passe</label>
        <input
          id="password"
          type="password"
          className="form-control mb-3"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />

        <button type="submit" className="btn btn-primary btn-lg w-100">Se connecter</button>

        <p className="text-center mt-3 mb-0 small">
          Pas encore de compte ? <Link to="/inscription" className="brand fw-semibold">Créer un compte</Link>
        </p>

      </form>
    </div>
  );
}
