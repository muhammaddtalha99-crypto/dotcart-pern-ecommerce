import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setCartOpen } from '../features/ui/uiSlice';
import { clearCart, setQty } from '../features/cart/cartSlice';
import { refreshCartStock, removeFromCart } from '../features/cart/cartActions';
import { formatPKR, FREE_SHIPPING_OVER, SHIPPING_FEE } from '../utils/format';
import { stockState } from '../utils/stock';
import { toast } from '../utils/toast';
import Icon from './Icon';
import ProductImage from './ProductImage';
import QtyStepper from './QtyStepper';

const CartDrawer = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const open = useSelector((s) => s.ui.cartOpen);
  const items = useSelector((s) => s.cart.items);

  const count = items.reduce((n, i) => n + i.qty, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;
  const progress = Math.min(subtotal / FREE_SHIPPING_OVER, 1) * 100;

  const close = () => dispatch(setCartOpen(false));

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') dispatch(setCartOpen(false));
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, dispatch]);

  useEffect(() => {
    if (open) dispatch(refreshCartStock());
  }, [open, dispatch]);

  const goTo = (path) => {
    close();
    navigate(path);
  };

  return (
    <>
      <div className={`drawer-backdrop ${open ? 'show' : ''}`} onClick={close} />
      <aside className={`drawer ${open ? 'open' : ''}`} aria-hidden={!open} aria-label="Shopping cart">
        <div className="drawer-head">
          <h3>
            Your cart <span className="badge">{count}</span>
          </h3>
          <div className="drawer-head-actions">
            {items.length > 0 && (
              <button
                className="link-btn"
                onClick={() => {
                  dispatch(clearCart());
                  toast.info('Cart cleared');
                }}
              >
                Clear all
              </button>
            )}
            <button className="icon-btn" onClick={close} aria-label="Close cart">
              <Icon name="x" />
            </button>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="drawer-empty">
            <span className="empty-icon">
              <Icon name="cart" size={30} />
            </span>
            <h3>Your cart is empty</h3>
            <p className="muted">Add something from the lab shelf.</p>
            <button className="btn btn-primary" onClick={() => goTo('/shop')}>
              Browse products
            </button>
          </div>
        ) : (
          <>
            <div className="drawer-body">
              <div className={`ship-bar ${subtotal >= FREE_SHIPPING_OVER ? 'done' : ''}`}>
                <div className="ship-text">
                  <Icon name={subtotal >= FREE_SHIPPING_OVER ? 'check' : 'truck'} size={18} />
                  {subtotal >= FREE_SHIPPING_OVER ? (
                    <strong>Free shipping unlocked</strong>
                  ) : (
                    <span>
                      Add <strong>{formatPKR(FREE_SHIPPING_OVER - subtotal)}</strong> more for free shipping
                    </span>
                  )}
                </div>
                <div className="ship-track">
                  <div className="ship-fill" style={{ width: `${progress}%` }} />
                </div>
              </div>

              {items.map((item) => {
                const left = Math.max(item.stock - item.qty, 0); // still on the shelf after your quantity
                const state = stockState(item.stock);
                return (
                  <div key={item.id} className="ci">
                    <button className="ci-thumb" onClick={() => goTo(`/product/${item.slug}`)} aria-label={item.name}>
                      <ProductImage src={item.image} alt={item.name} category={item.category} accent={item.accent} />
                    </button>
                    <div className="ci-main">
                      <div className="ci-top">
                        <div>
                          <button className="ci-name" onClick={() => goTo(`/product/${item.slug}`)}>
                            {item.name}
                          </button>
                          <p className="tag">{item.sku}</p>
                        </div>
                        <button
                          className="ci-rm"
                          onClick={() => dispatch(removeFromCart(item.id))}
                          aria-label={`Remove ${item.name}`}
                        >
                          <Icon name="trash" size={18} />
                        </button>
                      </div>

                      <p className={`ci-stock ${state}`}>
                        <span className="stock-dot" />
                        {left === 0
                          ? `Max reached · all ${item.stock} are in your cart`
                          : state === 'low'
                            ? `Low stock · only ${left} more available`
                            : `${left} more available`}
                      </p>

                      <div className="ci-bottom">
                        <QtyStepper
                          value={item.qty}
                          max={item.stock}
                          onChange={(q) => dispatch(setQty({ id: item.id, qty: q }))}
                        />
                        <div className="ci-price">
                          <strong className="mono">{formatPKR(item.price * item.qty)}</strong>
                          {item.qty > 1 && <small className="muted mono">{formatPKR(item.price)} each</small>}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="drawer-foot">
              <div className="sum-row">
                <span className="muted">Subtotal</span>
                <span className="mono">{formatPKR(subtotal)}</span>
              </div>
              <div className="sum-row">
                <span className="muted">Shipping</span>
                <span className="mono">{shipping === 0 ? 'Free' : formatPKR(shipping)}</span>
              </div>
              <div className="sum-row total">
                <span>Total</span>
                <span className="mono">{formatPKR(subtotal + shipping)}</span>
              </div>
              <button className="btn btn-primary btn-lg" onClick={() => goTo('/checkout')}>
                Checkout · {formatPKR(subtotal + shipping)}
              </button>
              <p className="drawer-note">
                <Icon name="shield" size={14} /> No account needed. Pay cash on delivery.
              </p>
              <button className="btn btn-ghost" onClick={close}>
                Continue shopping
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
};

export default CartDrawer;