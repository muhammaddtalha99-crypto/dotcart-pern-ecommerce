// a decorative dot-matrix "screen": some dots glow and twinkle
const COLS = 14;
const ROWS = 9;

const AuthShell = ({ title, subtitle, children, footer }) => (
  <section className="container auth">
    <div className="auth-side" aria-hidden="true">
      <div className="auth-screen">
        {Array.from({ length: COLS * ROWS }).map((_, i) => {
          const lit = (i * 37 + 11) % 7 === 0;
          return <i key={i} className={lit ? 'on' : ''} style={lit ? { animationDelay: `${(i % 9) * 0.4}s` } : undefined} />;
        })}
      </div>
      <div>
        <h2 className="display auth-big">
          Build <span className="accent-text">something.</span>
        </h2>
        <ul className="auth-points">
          <li>Track every order from placed to delivered</li>
          <li>Reorder your favourite parts in one tap</li>
          <li>Checkout faster with saved details</li>
        </ul>
      </div>
    </div>

    <div className="card auth-card">
      <span className="tag">DOTCART ACCOUNT</span>
      <h1 className="display auth-title">{title}</h1>
      <p className="muted">{subtitle}</p>
      {children}
      <p className="auth-foot muted">{footer}</p>
    </div>
  </section>
);

export default AuthShell;