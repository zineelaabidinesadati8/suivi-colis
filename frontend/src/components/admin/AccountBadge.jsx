export default function AccountBadge({ actif }) {
  return <span className={`badge-status ${actif === false ? 'danger' : 'success'}`}>{actif === false ? 'Désactivé' : 'Actif'}</span>;
}
