import Icon from './Icon';

const StepBar = ({ steps, current }) => (
  <ol className="steps">
    {steps.map((label, i) => (
      <li key={label} className={`step ${i < current ? 'done' : ''} ${i === current ? 'now' : ''}`}>
        <span className="step-dot">{i < current ? <Icon name="check" size={14} /> : i + 1}</span>
        <span className="step-label">{label}</span>
      </li>
    ))}
  </ol>
);

export default StepBar;