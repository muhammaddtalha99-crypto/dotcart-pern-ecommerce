import { api } from '../../api/client';
import { toast } from '../../utils/toast';
import { setCartOpen } from '../ui/uiSlice';
import { addItem, removeItem, restoreItem, syncStock } from './cartSlice';

// shared rule: never put more in the cart than the stock allows
const tryAdd = (dispatch, getState, product, qty) => {
  const have = getState().cart.items.find((i) => i.id === product._id)?.qty || 0;
  const room = product.stock - have;

  if (room <= 0) {
    toast.error(
      product.stock === 0 ? `${product.name} just sold out` : `You already have all ${product.stock} in your cart`
    );
    return false;
  }

  const add = Math.min(qty, room);
  dispatch(addItem({ product, qty: add }));
  toast.success(add < qty ? `Only ${add} added (stock limit)` : `${product.name} added to cart`, {
    action: { label: 'View cart', onClick: () => dispatch(setCartOpen(true)) },
  });
  return true;
};

// quick add from a product card (instant)
export const addToCart = (product, qty = 1) => (dispatch, getState) =>
  tryAdd(dispatch, getState, product, qty);

// add from the detail page: asks the server for fresh stock first
export const addToCartChecked = (product, qty = 1) => async (dispatch, getState) => {
  try {
    const { product: fresh } = await api.get(`/products/${product._id}`);
    return tryAdd(dispatch, getState, fresh, qty);
  } catch (err) {
    toast.error(err.message || 'Could not add to cart');
    return false;
  }
};

// remove with an Undo button in the toast
export const removeFromCart = (id) => (dispatch, getState) => {
  const items = getState().cart.items;
  const index = items.findIndex((i) => i.id === id);
  if (index < 0) return;
  const item = items[index];
  dispatch(removeItem(id));
  toast.info(`${item.name} removed`, {
    duration: 5000,
    action: { label: 'Undo', onClick: () => dispatch(restoreItem({ item, index })) },
  });
};

// ask the server for the real stock of everything in the cart (stock changes when other people order)
export const refreshCartStock = () => async (dispatch, getState) => {
  const before = getState().cart.items;
  if (before.length === 0) return;
  try {
    const live = await api.get(`/products/stock?ids=${before.map((i) => i.id).join(',')}`);
    dispatch(syncStock(live));
    const liveIds = new Set(live.filter((p) => p.stock > 0).map((p) => p._id));
    before.filter((i) => !liveIds.has(i.id)).forEach((i) => toast.error(`${i.name} is sold out and was removed from your cart`));
    const after = getState().cart.items;
    after.forEach((a) => {
      const b = before.find((i) => i.id === a.id);
      if (b && a.qty < b.qty) toast.info(`${a.name}: only ${a.stock} available, quantity updated`);
    });
  } catch (e) {
    /* offline: keep what we have, the server still checks at checkout */
  }
};
