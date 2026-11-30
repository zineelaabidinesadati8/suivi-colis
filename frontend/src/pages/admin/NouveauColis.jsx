import ColisForm from '../../components/forms/ColisForm.jsx';

export default function NouveauColis() {
  return (
    <div className="form-page">
      <h1 className="page-title">Nouveau colis</h1>
      <p className="muted">Enregistrement d'un colis, avec client et livreur facultatifs.</p>
      <ColisForm admin />
    </div>
  );
}
