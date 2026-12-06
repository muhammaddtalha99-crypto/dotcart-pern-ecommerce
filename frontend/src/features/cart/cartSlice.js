import { createSlice } from '@reduxjs/toolkit';

const KEY = 'dc-cart';

const load = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(raw) ? raw : [];
  } catch (e) {
    return [];
  }
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: load() },
  reducers: {
    addItem: (state, action) => {
      const { product: p, qty } = action.payload;
      const existing = state.items.find((i) => i.id === p._id);
      if (existing) {
        existing.stock = p.stock;
        existing.price = p.price;
        existing.qty = Math.min(existing.qty + qty, p.stock);
      } else {
        state.items.push({
          id: p._id,
          sku: p.sku,
          name: p.name,
          slug: p.slug,
          category: p.category,
          accent: p.accent,
          image: p.image,
          price: p.price,
          stock: p.stock,
          qty: Math.min(qty, p.stock),
        });
      }
    },
    setQty: (state, action) => {
      const item = state.items.find((i) => i.id === action.payload.id);
      if (item) item.qty = Math.max(1, Math.min(action.payload.qty, item.stock));
    },
    removeItem: (state, action) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
    restoreItem: (state, action) => {
      const { item, index } = action.payload;
      if (state.items.some((i) => i.id === item.id)) return;
      state.items.splice(Math.min(index, state.items.length), 0, item);
    },
    // refresh stock/price from the server; drop items that are gone or sold out
    syncStock: (state, action) => {
      const live = new Map(action.payload.map((p) => [p._id, p]));
      state.items = state.items
        .filter((i) => live.has(i.id) && live.get(i.id).stock > 0)
        .map((i) => {
          const p = live.get(i.id);
          return { ...i, stock: p.stock, price: p.price, qty: Math.min(i.qty, p.stock) };
        });
    },
    clearCart: (state) => {
      state.items = [];
    },
  },
});

export const { addItem, setQty, removeItem, restoreItem, syncStock, clearCart } = cartSlice.actions;

export const selectCartCount = (s) => s.cart.items.reduce((n, i) => n + i.qty, 0);
export const selectCartSubtotal = (s) => s.cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);

export default cartSlice.reducer;