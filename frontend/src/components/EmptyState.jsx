import Icon from './Icon';

const EmptyState = ({ icon = 'box', title, text, actionLabel, onAction }) => (
  <div className="empty">
    <span className="empty-icon">
      <Icon name={icon} size={30} />
    </span>
    <h3>{title}</h3>
    <p className="muted">{text}</p>
    {actionLabel && (
      <button className="btn btn-primary" onClick={onAction}>
        {actionLabel}
      </button>
    )}
  </div>
);

export default EmptyState;