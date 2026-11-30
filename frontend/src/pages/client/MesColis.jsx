import ColisList from '../../components/common/ColisList.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useColis } from '../../hooks/useColis.js';

export default function MesColis() {
  const { user } = useAuth();
  const { colis } = useColis();
  return (
    <>
      <h1 className="page-title mb-3">Mes colis</h1>
      <ColisList items={colis.filter((c) => c.clientId === user.id)} />
    </>
  );
}
