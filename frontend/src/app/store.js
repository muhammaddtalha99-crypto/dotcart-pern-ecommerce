import { configureStore } from '@reduxjs/toolkit';
import uiReducer from '../features/ui/uiSlice';
import productsReducer from '../features/products/productsSlice';
import cartReducer from '../features/cart/cartSlice';
import authReducer from '../features/auth/authSlice';

const store = configureStore({
  reducer: {
    ui: uiReducer,
    products: productsReducer,
    cart: cartReducer,
    auth: authReducer,
  },
});

// save the cart and the login whenever they change
const save = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    /* storage blocked, ignore */
  }
};

let lastItems = store.getState().cart.items;
let lastToken = store.getState().auth.token;
let lastUser = store.getState().auth.user;

store.subscribe(() => {
  const { cart, auth } = store.getState();
  if (cart.items !== lastItems) {
    lastItems = cart.items;
    save('dc-cart', cart.items);
  }
  if (auth.token !== lastToken || auth.user !== lastUser) {
    lastToken = auth.token;
    lastUser = auth.user;
    save('dc-auth', { token: auth.token, user: auth.user });
  }
});

export default store;