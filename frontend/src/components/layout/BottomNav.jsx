import { Link, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { NAVIGATION, isItemActive } from '../../routes/navigation.js';

// Barre de navigation en bas (mobile uniquement)
export default function BottomNav({ onMenu }) {
  const { user } = useAuth();
  const { pathname } = useLocation();

  return (
    <nav className="bottom-nav">
      {NAVIGATION[user.role].filter((item) => !item.hideOnBottom).map((item) => (
        <Link key={item.to} to={item.to} className={`bottom-link ${isItemActive(item, pathname) ? 'active' : ''}`}>
          <item.icon size={22} />
          <span>{item.label}</span>
        </Link>
      ))}
      <button type="button" className="bottom-link" onClick={onMenu}>
        <Menu size={22} />
        <span>Menu</span>
      </button>
    </nav>
  );
}
