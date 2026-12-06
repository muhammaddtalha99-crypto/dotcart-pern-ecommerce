const Field = ({ label, error, wide = false, children }) => (
  <label className={`field ${wide ? 'wide' : ''} ${error ? 'has-error' : ''}`}>
    <span className="field-label mono">{label}</span>
    {children}
    {error && <span className="field-error">{error}</span>}
  </label>
);

export default Field;