import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, removeFromCart } from '../features/cart/cartActions';
import { setQty } from '../features/cart/cartSlice';
import { flyToCart } from '../utils/flyToCart';
import { formatPKR } from '../utils/format';
import { discountPct, isNew, stockState } from '../utils/stock';
import Icon from './Icon';
import ProductImage from './ProductImage';

const ProductCard = ({ product, index = 0 }) => {
  const dispatch = useDispatch();
  const ref = useRef(null);

  // how many of this product the visitor already has in the cart
  const inCart = useSelector((s) => s.cart.items.find((i) => i.id === product._id)?.qty || 0);

  // what is still available to add: shelf stock minus what is in your cart
  const available = Math.max(product.stock - inCart, 0);
  const state = stockState(available);
  const out = product.stock === 0;
  const off = discountPct(product.price, product.oldPrice);
  const pct = Math.min((available / 20) * 100, 100); // bar is full at 20 or more

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
    el.style.setProperty('--ry', `${(x / r.width - 0.5) * 8}deg`);
    el.style.setProperty('--rx', `${(0.5 - y / r.height) * 8}deg`);
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  const onAdd = (e) => {
    const btn = e.currentTarget;
    if (dispatch(addToCart(product, 1))) flyToCart(btn, product.accent);
  };

  const minus = () => (inCart <= 1 ? dispatch(removeFromCart(product._id)) : dispatch(setQty({ id: product._id, qty: inCart - 1 })));
  const plus = () => dispatch(addToCart(product, 1));

  return (
    <li className="pcard-wrap" style={{ '--i': index }}>
      <article
        ref={ref}
        className={`card pcard ${out ? 'out' : ''}`}
        style={{ '--c': product.accent }}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
      >
        <Link to={`/product/${product.slug}`} className="pcard-link">
          <div className="pcard-art">
            <div className="pcard-flags">
              {out && <span className="badge badge-err">Sold out</span>}
              {!out && off > 0 && <span className="badge badge-sale">-{off}%</span>}
              {!out && isNew(product.createdAt) && <span className="badge badge-accent">New</span>}
            </div>
            {inCart > 0 && (
              <span className="pcard-incart">
                <Icon name="cart" size={13} /> {inCart} in cart
              </span>
            )}
            <ProductImage src={product.image} alt={product.name} category={product.category} accent={product.accent} />
          </div>

          <div className="pcard-body">
            <div className="pcard-meta">
              <span className="tag">{product.category.toUpperCase()}</span>
              <span className="rating">
                <Icon name="star" size={13} />
                {product.rating.toFixed(1)}
                {product.sold > 0 && <em>· {product.sold} sold</em>}
              </span>
            </div>
            <h3 className="pcard-name">{product.name}</h3>
            <p className="pcard-tag">{product.tagline}</p>

            <div className={`pcard-stock ${state}`}>
              <div className="stock-line">
                <span className="stock-dot" />
                <strong>
                  {state === 'out' && (out ? 'Sold out' : 'All in your cart')}
                  {state === 'low' && `Only ${available} left`}
                  {state === 'ok' && `${available} in stock`}
                </strong>
                {state === 'low' && <span className="stock-note">Low stock</span>}
              </div>
              <div className="stock-bar" aria-hidden="true">
                <i style={{ width: `${pct}%` }} />
              </div>
            </div>
          </div>
        </Link>

        <div className="pcard-foot">
          <span className="price">
            {off > 0 && <s>{formatPKR(product.oldPrice)}</s>}
            {formatPKR(product.price)}
          </span>

          {inCart > 0 ? (
            <div className="mini-step" aria-label={`${product.name} quantity in cart`}>
              <button type="button" onClick={minus} aria-label="Remove one">
                <Icon name={inCart <= 1 ? 'trash' : 'minus'} size={15} />
              </button>
              <span className="mono">{inCart}</span>
              <button type="button" onClick={plus} disabled={available <= 0} aria-label="Add one more">
                <Icon name="plus" size={15} />
              </button>
            </div>
          ) : (
            <button className="btn btn-primary btn-sm" disabled={out} onClick={onAdd}>
              <Icon name="plus" size={16} />
              <span className="add-label">{out ? 'Sold out' : 'Add'}</span>
            </button>
          )}
        </div>
      </article>
    </li>
  );
};

export default ProductCard;
