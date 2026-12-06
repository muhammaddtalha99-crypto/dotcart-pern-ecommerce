import Brand from './Brand';
import { Link } from 'react-router-dom';

const GITHUB_URL = 'https://github.com/muhammaddtalha99-crypto/dotcart-pern-ecommerce';
const EMAIL = 'muhammaddtalha99@.com'; 

const GithubIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
  </svg>
);

const MailIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
       strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-col footer-about">
          <Brand />
          <p className="muted footer-text">
            Tiny tech for big ideas. A full stack store built with React 19,
            Redux Toolkit, Express and PostgreSQL.
          </p>
          <div className="footer-social">
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer"
               className="social-btn" aria-label="DotCart on GitHub">
              <GithubIcon />
            </a>
            <a href={`mailto:${EMAIL}`} className="social-btn" aria-label="Send an email">
              <MailIcon />
            </a>
          </div>
        </div>

        <nav className="footer-col" aria-label="Shop links">
          <h4 className="footer-title">Shop</h4>
          <Link to="/" className="footer-link">Home</Link>
          <Link to="/shop" className="footer-link">All products</Link>
          <Link to="/track" className="footer-link">Track order</Link>
        </nav>

        <nav className="footer-col" aria-label="Account links">
          <h4 className="footer-title">Account</h4>
          <Link to="/login" className="footer-link">Login</Link>
          <Link to="/register" className="footer-link">Register</Link>
          <Link to="/account" className="footer-link">My orders</Link>
        </nav>

        <div className="footer-col">
          <h4 className="footer-title">Project</h4>
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="footer-link">
            Source code
          </a>
          <a href={`mailto:${EMAIL}`} className="footer-link">{EMAIL}</a>
          <span className="badge">
            <span className="dot pulse-dot" /> All systems online
          </span>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span className="muted">
            © {year} DotCart. Built by Muhammad Talha for Web Engineering (OEL).
          </span>
          <span className="muted">React · Redux Toolkit · Express · PostgreSQL</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;