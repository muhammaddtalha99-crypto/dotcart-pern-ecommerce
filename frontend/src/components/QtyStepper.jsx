import Icon from './Icon';

const QtyStepper = ({ value, max, onChange, large = false }) => (
  <div className={`stepper ${large ? 'lg' : ''}`}>
    <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
      <Icon name="minus" size={16} />
    </button>
    <span key={value} className="mono">
      {value}
    </span>
    <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
      <Icon name="plus" size={16} />
    </button>
  </div>
);

export default QtyStepper;