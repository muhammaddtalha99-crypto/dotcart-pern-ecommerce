import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import store from './app/store';
import { restoreSession } from './features/auth/authSlice';
import { toast } from './utils/toast';
import App from './App';
import './styles/theme.css';
import './styles/ui.css';
import './styles/layout.css';
import './styles/shop.css';
import './styles/search.css';
import './styles/cart.css';
import './styles/checkout.css';
import './styles/auth.css';
import './styles/admin.css';
import './styles/polish.css';
import './styles/gold.css';

if (store.getState().auth.token) {
  store.dispatch(restoreSession()).then((action) => {
    if (restoreSession.rejected.match(action) && !store.getState().auth.token) {
      toast.info('Your session expired. Please log in again.');
    }
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
        <App />
    </Provider>
  </StrictMode>
);