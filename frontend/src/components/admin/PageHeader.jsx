// En-tête de page de l'administration : titre, description et actions
export default function PageHeader({ title, subtitle, actions, children }) {
  return (
    <div className="page-header">
      <div>
        <h1 className="page-title">{title}{children}</h1>
        {subtitle && <p className="muted mb-0">{subtitle}</p>}
      </div>
      {actions && <div className="d-flex gap-2 flex-wrap">{actions}</div>}
    </div>
  );
}
