import { useSelector } from 'react-redux';
import { dismissToast, runToastAction } from '../utils/toast';
import Icon from './Icon';

const ICONS = { success: 'check', error: 'alert', info: 'info' };

const ToastHost = () => {
  const toasts = useSelector((s) => s.ui.toasts);

  return (
    <div className="toast-host" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`} style={{ '--dur': `${t.duration}ms` }}>
          <span className="toast-icon">
            <Icon name={ICONS[t.type]} size={18} />
          </span>
          <p className="toast-msg">{t.message}</p>
          {t.actionLabel && (
            <button className="toast-action" onClick={() => runToastAction(t.id)}>
              {t.actionLabel}
            </button>
          )}
          <button className="toast-x" onClick={() => dismissToast(t.id)} aria-label="Close">
            <Icon name="x" size={16} />
          </button>
          <span className="toast-bar" />
        </div>
      ))}
    </div>
  );
};

export default ToastHost;