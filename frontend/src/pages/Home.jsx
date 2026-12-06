import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { api } from '../api/client';
import { fetchMeta } from '../features/products/productsSlice';
import Reveal from '../components/Reveal';
import PixelArt from '../components/PixelArt';
import ProductCard from '../components/ProductCard';
import ProductSkeleton from '../components/ProductSkeleton';
import { setSearchOpen } from '../features/ui/uiSlice';
import { formatPKR } from '../utils/format';

const pad = (n) => String(n).padStart(2, '0');

const CAT_COLORS = {
  Boards: '#ff5a1f',
  Sensors: '#00c2a8',
  Desk: '#7c5cff',
  Audio: '#ff3d81',
  Carry: '#f5b700',
};

const PERKS = [
  { title: 'Free shipping', text: `On orders over ${formatPKR(15000)}` },
  { title: 'Cash on delivery', text: 'Pay when it arrives at your door' },
  { title: '1-year warranty', text: 'Every product is bench tested' },
];

const LiveClock = () => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="lcd" aria-label="Live clock">
      {pad(now.getHours())}
      <span className="colon">:</span>
      {pad(now.getMinutes())}
    </div>
  );
};

const Home = () => {
  const dispatch = useDispatch();
  const meta = useSelector((s) => s.products.meta);
  const [featured, setFeatured] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    dispatch(fetchMeta());
    api
      .get('/products?featured=true&limit=4')
      .then((data) => setFeatured(data.items))
      .catch(() => setFailed(true));
  }, [dispatch]);

  return (
    <>
      <section className="container hero">
        <div className="hero-copy">
          <span className="badge badge-accent">
            <span className="dot pulse-dot" /> New drop · Maker gear
          </span>
          <h1 className="display hero-title">
            Tiny tech for <span className="accent-text">big ideas.</span>
          </h1>
          <p className="muted hero-sub">
            Sensors, boards and desk gadgets picked for people who like to build. Simple names, real
            parts, fast delivery.
          </p>
          <div className="hero-actions">
            <Link to="/shop" className="btn btn-primary btn-lg">
              Shop the lab
            </Link>
            <button className="btn btn-ghost btn-lg" onClick={() => dispatch(setSearchOpen(true))}>
              Search the lab <span className="kbd">/</span>
            </button>
          </div>
          <div className="hero-stats mono">
            <span>{meta ? meta.categories.reduce((s, c) => s + c.count, 0) : 20} products</span>
            <span>·</span>
            <span>Free shipping over {formatPKR(15000)}</span>
          </div>
        </div>

        <div className="device">
          <div className="device-top">
            <span className="tag">DC-D01</span>
            <span className="badge badge-ok">
              <span className="dot" /> In stock
            </span>
          </div>
          <LiveClock />
          <div className="device-bottom">
            <div>
              <strong>Dot Clock</strong>
              <p className="muted small">Dot-matrix desk clock</p>
            </div>
            <strong className="mono">{formatPKR(11900)}</strong>
          </div>
        </div>
      </section>

      <section className="container section">
        <Reveal>
          <div className="section-head">
            <span className="tag">BROWSE</span>
            <h2 className="display section-title">Shop by category</h2>
          </div>
        </Reveal>
        <div className="cat-grid">
          {(meta ? meta.categories : Array.from({ length: 5 })).map((c, i) => (
            <Reveal key={c ? c.name : i} delay={i * 70}>
              {c ? (
                <Link
                  to={`/shop?category=${c.name}`}
                  className="card card-hover cat-tile"
                  style={{ '--c': CAT_COLORS[c.name] }}
                >
                  <div className="cat-art">
                    <PixelArt category={c.name} accent={CAT_COLORS[c.name]} />
                  </div>
                  <strong>{c.name}</strong>
                  <span className="tag">{c.count} items</span>
                </Link>
              ) : (
                <div className="card cat-tile">
                  <div className="skeleton" style={{ height: 90, marginBottom: 12 }} />
                  <div className="skeleton" style={{ height: 16, width: '60%' }} />
                </div>
              )}
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container section">
        <Reveal>
          <div className="section-head section-head-row">
            <div>
              <span className="tag">HAND PICKED</span>
              <h2 className="display section-title">Featured gear</h2>
            </div>
            <Link to="/shop" className="btn btn-ghost btn-sm">
              View all
            </Link>
          </div>
        </Reveal>
        {failed ? (
          <p className="muted">Could not load featured products. Is the backend running?</p>
        ) : (
          <ul className="grid">
            {featured
              ? featured.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)
              : Array.from({ length: 4 }).map((_, i) => <ProductSkeleton key={i} index={i} />)}
          </ul>
        )}
      </section>

      <section className="container section">
        <div className="perks">
          {PERKS.map((p, i) => (
            <Reveal key={p.title} delay={i * 90}>
              <div className="perk">
                <span className="perk-dot" />
                <div>
                  <strong>{p.title}</strong>
                  <p className="muted small">{p.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
};

export default Home;