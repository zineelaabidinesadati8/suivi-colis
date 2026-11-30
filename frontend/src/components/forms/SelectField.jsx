export default function SelectField({ label, name, value, onChange, error, options, disabled = false }) {
  return (
    <div>
      <label className="form-label" htmlFor={name}>{label}</label>
      <select id={name} name={name} className={`form-select ${error ? 'is-invalid' : ''}`} value={value} onChange={onChange} disabled={disabled}>
        <option value="">Choisir une ville</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}
