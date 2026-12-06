import { createSlice } from '@reduxjs/toolkit';

const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem('dc-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch (e) {
    /* storage blocked, ignore */
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    theme: getInitialTheme(),
    cartOpen: false,
    searchOpen: false,
    toasts: [],
  },
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
    },
    setCartOpen: (state, action) => {
      state.cartOpen = action.payload;
    },
    setSearchOpen: (state, action) => {
      state.searchOpen = action.payload;
    },
    pushToast: (state, action) => {
      state.toasts.push(action.payload);
      if (state.toasts.length > 4) state.toasts.shift();
    },
    removeToast: (state, action) => {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const { toggleTheme, setCartOpen, setSearchOpen, pushToast, removeToast } = uiSlice.actions;
export default uiSlice.reducer;