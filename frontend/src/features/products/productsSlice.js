import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../../api/client';

const clean = (params) =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null && v !== false)
  );

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (params, { rejectWithValue }) => {
    try {
      const qs = new URLSearchParams(clean(params)).toString();
      return await api.get(`/products?${qs}`);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchMeta = createAsyncThunk('products/fetchMeta', async (_, { rejectWithValue }) => {
  try {
    return await api.get('/products/meta');
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    total: 0,
    page: 1,
    pages: 1,
    status: 'idle', // idle | loading | succeeded | failed
    error: null,
    requestId: null,
    meta: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state, action) => {
        state.status = 'loading';
        state.error = null;
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.requestId) return; // ignore old, slower responses
        const { items, total, page, pages } = action.payload;
        state.status = 'succeeded';
        Object.assign(state, { items, total, page, pages });
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        if (action.meta.requestId !== state.requestId) return;
        state.status = 'failed';
        state.error = action.payload || 'Could not load products';
      })
      .addCase(fetchMeta.fulfilled, (state, action) => {
        state.meta = action.payload;
      });
  },
});

export default productsSlice.reducer;