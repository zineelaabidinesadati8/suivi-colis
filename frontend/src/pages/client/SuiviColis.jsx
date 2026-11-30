import ColisList from '../../components/common/ColisList.jsx';
import { useClientColis } from '../../hooks/useClientColis.js';

export default function SuiviColis() {
  const colis = useClientColis();
  return (
    <>
      <h1 className="page-title">Suivi des colis</h1>
      <p className="muted">Recherchez un numéro de suivi ou ouvrez un colis.</p>
      <ColisList items={colis} showDetails />
    </>
  );
}
