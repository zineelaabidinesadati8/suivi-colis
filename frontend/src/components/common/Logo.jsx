import logo from '../../assets/logo.png';
import { useSettings } from '../../hooks/useSettings.js';

// Logo Livrego + nom de la plateforme. « large » : page de connexion.
export default function Logo({ large = false }) {
  const { settings } = useSettings();
  return (
    <span className={`logo ${large ? 'logo-lg' : ''}`}>
      <img src={logo} alt="" className="logo-img" />
      {settings.nomPlateforme}
    </span>
  );
}
