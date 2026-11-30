import { Menu, User } from 'lucide-react';
import Logo from '../common/Logo.jsx';
import { useAuth } from '../../hooks/useAuth.js';

export default function Header({ onMenu }) {
  const { user } = useAuth();

  return (
    <header className="topbar">
      <div className="d-flex align-items-center gap-2">
        <button type="button" className="icon-btn mobile-only" onClick={onMenu} aria-label="Ouvrir le menu">
          <Menu size={22} />
        </button>
        <span className="mobile-only"><Logo /></span>
      </div>
      <div className="d-flex align-items-center gap-2">
        <span className="muted small d-none d-sm-inline">{user.nom}</span>
        <span className="avatar"><User size={16} /></span>
      </div>
    </header>
  );
}
