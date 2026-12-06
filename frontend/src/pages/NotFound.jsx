import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setSearchOpen } from '../features/ui/uiSlice';
import { CATEGORIES } from '../utils/categories';

const NotFound = () => {
  const dispatch = useDispatch();

  return (
    <section className="container section not-found">
      <div className="display nf-code">
        4<span className="colon">0</span>4
      </div>
      <h2>This page isn't in the lab.</h2>
      <p className="muted">The link might be broken, or the page moved.</p>

      <div className="row" style={{ justifyContent: 'center', marginTop: 20 }}>
        <Link to="/" className="btn btn-primary">
          Back to home
        </Link>
        <button className="btn btn-ghost" onClick={() => dispatch(setSearchOpen(true))}>
          Search the lab
        </button>
      </div>

      <div className="nf-cats">
        {CATEGORIES.map((c) => (
          <Link key={c} to={`/shop?category=${c}`} className="filter-chip">
            {c}
          </Link>
        ))}
      </div>
    </section>
  );
};

export default NotFound;