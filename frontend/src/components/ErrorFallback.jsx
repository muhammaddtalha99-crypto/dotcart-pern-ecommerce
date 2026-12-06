import { Link } from 'react-router-dom';
import Icon from './Icon';

const ErrorFallback = ({ error, resetErrorBoundary }) => (
  <section className="container section">
    <div className="empty">
      <span className="empty-icon">
        <Icon name="alert" size={30} />
      </span>
      <h3>Something went wrong on this page</h3>
      <p className="muted">Your cart and login are safe. Try again, or head back home.</p>
      <p className="mono small err-text">{error.message}</p>
      <div className="row" style={{ justifyContent: 'center', marginTop: 10 }}>
        <button className="btn btn-primary" onClick={resetErrorBoundary}>
          Try again
        </button>
        <Link className="btn btn-ghost" to="/">
          Back to home
        </Link>
      </div>
    </div>
  </section>
);

export default ErrorFallback;