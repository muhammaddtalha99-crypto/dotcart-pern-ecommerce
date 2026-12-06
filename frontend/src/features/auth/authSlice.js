import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../../api/client';

const KEY = 'dc-auth';
const EMPTY = { token: null, user: null };

const load = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    return raw && raw.token ? raw : EMPTY;
  } catch (e) {
    return EMPTY;
  }
};

export const login = createAsyncThunk('auth/login', async (body, { rejectWithValue }) => {
  try {
    return await api.post('/auth/login', body);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const register = createAsyncThunk('auth/register', async (body, { rejectWithValue }) => {
  try {
    return await api.post('/auth/register', body);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

// on page load: ask the server if the saved token is still valid
export const restoreSession = createAsyncThunk('auth/restore', async (_, { getState, rejectWithValue }) => {
  try {
    return await api.get('/auth/me', getState().auth.token);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const setAuth = (state, action) => {
  state.status = 'idle';
  state.token = action.payload.token;
  state.user = action.payload.user;
};

const authSlice = createSlice({
  name: 'auth',
  initialState: { ...load(), status: 'idle' },
  reducers: {
      logout: (state) => {
      state.token = null;
      state.user = null;
      try { localStorage.removeItem('dc-checkout-guest'); } catch (e) { /* ignore */ }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(login.fulfilled, setAuth)
      .addCase(login.rejected, (state) => {
        state.status = 'failed';
      })
      .addCase(register.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(register.fulfilled, (state) => {
        state.status = 'idle'; // no auto login: the user goes to the login page
      })
      .addCase(register.rejected, (state) => {
        state.status = 'failed';
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload.user;
      })
      .addCase(restoreSession.rejected, (state, action) => {
        // log out only when the server says the token is bad (not when we are just offline)
        if (/log in|expired|no longer exists/i.test(action.payload || '')) {
          state.token = null;
          state.user = null;
        }
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;