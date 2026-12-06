import { lazy } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Layout from './components/Layout';
import { RequireAuth, RequireAdmin, GuestOnly } from './components/Guards';
import Home from './pages/Home';

const Shop = lazy(() => import('./pages/Shop'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Account = lazy(() => import('./pages/Account'));
const Admin = lazy(() => import('./pages/Admin'));
const NotFound = lazy(() => import('./pages/NotFound'));
const TrackOrder = lazy(() => import('./pages/TrackOrder'));

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'shop', element: <Shop /> },
      { path: 'product/:slug', element: <ProductDetail /> },
      { path: 'checkout', element: <Checkout /> },
      { path: 'track', element: <TrackOrder /> },

      // login and register are hidden from logged-in users
      {
        element: <GuestOnly />,
        children: [
          { path: 'login', element: <Login /> },
          { path: 'register', element: <Register /> },
        ],
      },

      // only logged-in users
      {
        element: <RequireAuth />,
        children: [{ path: 'account', element: <Account /> }],
      },

      // only admins
      {
        element: <RequireAdmin />,
        children: [{ path: 'admin', element: <Admin /> }],
      },

      { path: '*', element: <NotFound /> },
    ],
  },
]);

const App = () => <RouterProvider router={router} />;

export default App;