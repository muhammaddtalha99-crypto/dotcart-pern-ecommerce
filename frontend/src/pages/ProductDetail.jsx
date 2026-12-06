import { useEffect, useOptimistic, useState, useTransition } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { api } from '../api/client';
import { addToCartChecked } from '../features/cart/cartActions';
import { setCartOpen } from '../features/ui/uiSlice';
import { flyToCart } from '../utils/flyToCart';
import { formatPKR } from '../utils/format';
import { stockState } from '../utils/stock';
import Icon from '../components/Icon';
import ProductImage from '../components/ProductImage';
import QtyStepper from '../components/QtyStepper';
import ProductCard from '../components/ProductCard';
import EmptyState from '../components/EmptyState';

const DetailSkeleton = () => (
  <section className="container pd">
    <div className="pd-grid">
      <div className="skeleton" style={{ aspectRatio: '1 / 1', borderRadius: 32 }} />
      <div className="pd-info">
        <div className="skeleton" style={{ height: 14, width: '30%' }} />
        <div className="skeleton" style={{ height: 46, width: '75%' }} />
        <div className="skeleton" style={{ height: 16, width: '60%' }} />
        <div className="skeleton" style={{ height: 36, width: '35%' }} />
        <div className="skeleton" style={{ height: 150 }} />
        <div className="skeleton" style={{ height: 54 }} />
      </div>
    </div>
  </section>
);

const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [tries, setTries] = useState(0);
  const [qty, setQty] = useState(1);

  const product = data ? data.product : null;
  const productId = product ? product._id : null;

  const inCartQty = useSelector((s) => s.cart.items.find((i) => i.id === productId)?.qty || 0);
  const [optimisticQty, addOptimistic] = useOptimistic(inCartQty, (current, added) => current + added);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let alive = true;
    api
      .get(`/products/${slug}`)
      .then((d) => {
        if (alive) setData(d);
      })
      .catch((e) => {
        if (alive) setError(e.message);
      });
    return () => {
      alive = false;
    };
  }, [slug, tries]);

  useEffect(() => {
    if (!product) return undefined;
    const prev = document.title;
    document.title = `${product.name} | DotCart`;
    return () => {
      document.title = prev;
    };
  }, [product]);

  const retry = () => {
    setError('');
    setData(null);
    setTries((t) => t + 1);
  };

  const onAdd = (e) => {
    const btn = e.currentTarget;
    startTransition(async () => {
      addOptimistic(qty); // the UI updates right now...
      flyToCart(btn, product.accent);
      await dispatch(addToCartChecked(product, qty)); // ...the server confirms in the background
    });
  };

  if (error) {
    const notFound = /not found/i.test(error);
    return (
      <section className="container section">
        <EmptyState
          icon={notFound ? 'box' : 'alert'}
          title={notFound ? 'Product not found' : 'Could not load this product'}
          text={notFound ? 'It may have been removed from the shelf.' : error}
          actionLabel={notFound ? 'Back to shop' : 'Try again'}
          onAction={notFound ? () => navigate('/shop') : retry}
        />
      </section>
    );
  }

  if (!product) return <DetailSkeleton />;

  const out = product.stock === 0;
  const state = stockState(product.stock);
  const available = Math.max(product.stock - optimisticQty, 0); // shelf stock minus what is in your cart

  return (
    <section className="container pd">
      <nav className="crumbs mono" aria-label="Breadcrumb">
        <Link to="/shop">Shop</Link>
        <span>/</span>
        <Link to={`/shop?category=${product.category}`}>{product.category}</Link>
        <span>/</span>
        <span className="crumb-now">{product.name}</span>
      </nav>

      <div className="pd-grid">
        <div className="pd-visual" style={{ '--c': product.accent }}>
          <span className="pd-corner tl" />
          <span className="pd-corner tr" />
          <span className="pd-corner bl" />
          <span className="pd-corner br" />
          <div className="pd-art">
            <ProductImage src={product.image} alt={product.name} category={product.category} accent={product.accent} />
          </div>
          <span className="tag pd-label">
            {product.sku} · {product.category.toUpperCase()}
          </span>
        </div>

        <div className="pd-info">
          <div className="row">
            {state === 'out' ? (
              <span className="badge badge-err">Sold out</span>
            ) : state === 'low' ? (
              <span className="badge badge-low">
                <span className="dot" /> Only {product.stock} left · Low stock
              </span>
            ) : (
              <span className="badge badge-ok">
                <span className="dot" /> {product.stock} in stock
              </span>
            )}
            <span className="rating">
              <Icon name="star" size={14} />
              {product.rating.toFixed(1)} · {product.sold} sold
            </span>
          </div>

          <h1 className="display pd-title">{product.name}</h1>
          <p className="muted pd-tagline">{product.tagline}</p>

          <div className="pd-price mono">
            {product.oldPrice > product.price && <s>{formatPKR(product.oldPrice)}</s>}
            {formatPKR(product.price)}
          </div>

          <p className="pd-desc">{product.description}</p>

          <div className="specs">
            <h4 className="f-title mono">SPEC SHEET</h4>
            {product.specs.map((s) => (
              <div key={s.k} className="spec-row">
                <span className="mono muted">{s.k}</span>
                <span>{s.v}</span>
              </div>
            ))}
          </div>

          <div className="pd-buy">
            <QtyStepper large value={qty} max={Math.max(available, 1)} onChange={setQty} />
            <button className="btn btn-primary btn-lg pd-add" disabled={out || available <= 0 || pending} onClick={onAdd}>
              {pending ? (
                <span className="loader btn-loader">
                  <i />
                  <i />
                  <i />
                </span>
              ) : (
                <Icon name="plus" size={18} />
              )}
              {out ? 'Sold out' : available <= 0 ? 'All in your cart' : `Add to cart · ${formatPKR(product.price * qty)}`}
            </button>
          </div>

          {optimisticQty > 0 && (
            <p key={optimisticQty} className={`in-cart mono ${pending ? 'pending' : ''}`}>
              <Icon name="check" size={16} />
              {optimisticQty} in your cart
              {pending ? ' · confirming stock…' : ''}
              {!pending && (
                <>
                  {' · '}
                  <button onClick={() => dispatch(setCartOpen(true))}>View cart</button>
                </>
              )}
            </p>
          )}

          <div className="pd-perks">
            <span>Cash on delivery</span>
            <span>·</span>
            <span>1-year warranty</span>
            <span>·</span>
            <span>Ships in 2 days</span>
          </div>
        </div>
      </div>

      {data.related.length > 0 && (
        <div className="pd-related">
          <span className="tag">KEEP LOOKING</span>
          <h2 className="display section-title">More in {product.category}</h2>
          <ul className="grid" style={{ marginTop: 20 }}>
            {data.related.map((p, i) => (
              <ProductCard key={p._id} product={p} index={i} />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};

export default ProductDetail;