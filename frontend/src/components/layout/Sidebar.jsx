import { Link, useLocation } from 'react-router-dom';
import { LogOut, X } from 'lucide-react';
import Logo from '../common/Logo.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { NAVIGATION, isItemActive } from '../../routes/navigation.js';

// Menu latéral : fixe sur ordinateur, tiroir sur mobile
export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  return (
    <>
      {open && <div className="backdrop" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-head">
          <Logo />
          <button type="button" className="icon-btn mobile-only" onClick={onClose} aria-label="Fermer le menu">
            <X size={20} />
          </button>
        </div>
        <span className="overline">Navigation</span>
        {NAVIGATION[user.role].map((item) => (
          <Link key={item.to} to={item.to} className={`side-link ${isItemActive(item, pathname) ? 'active' : ''}`} onClick={onClose}>
            <item.icon size={18} /> {item.label}
          </Link>
        ))}
        <button type="button" className="side-link logout" onClick={logout}>
          <LogOut size={18} /> Déconnexion
        </button>
      </aside>
    </>
  );
}
