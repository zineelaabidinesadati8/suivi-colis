import { ConfirmModal } from './Modal.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useUsers } from '../../hooks/useUsers.js';
import { logOperation } from '../../services/journalService.js';

// Active ou désactive un compte (un compte désactivé ne peut plus se connecter)
export default function ToggleActiveModal({ account, entite, warning, onClose }) {
  const { user } = useAuth();
  const { setActive } = useUsers();
  const activer = account.actif === false;

  function confirm() {
    setActive(account.id, activer);
    logOperation({ par: user.nom, parId: user.id, entite, action: activer ? 'Activation' : 'Désactivation', cible: account.nom });
    onClose();
  }

  return (
    <ConfirmModal
      title={activer ? 'Activer le compte' : 'Désactiver le compte'}
      danger={!activer}
      confirmLabel={activer ? 'Activer' : 'Désactiver'}
      message={activer
        ? `Réactiver le compte de ${account.nom} ? Il pourra de nouveau se connecter.`
        : `Désactiver le compte de ${account.nom} ? Il ne pourra plus se connecter.${warning ? ` ${warning}` : ''}`}
      onConfirm={confirm}
      onClose={onClose}
    />
  );
}
