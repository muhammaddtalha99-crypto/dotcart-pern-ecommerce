import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

// only logged-in users
export const RequireAuth = () => {
  const token = useSelector((s) => s.auth.token);
  const location = useLocation();
  if (!token) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
};

// only admins
export const RequireAdmin = () => {
  const token = useSelector((s) => s.auth.token);
  const user = useSelector((s) => s.auth.user);
  const location = useLocation();
  if (!token) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!user || user.role !== 'admin') return <Navigate to="/" replace />;
  return <Outlet />;
};

// login / register are hidden from logged-in users
export const GuestOnly = () => {
  const token = useSelector((s) => s.auth.token);
  const user = useSelector((s) => s.auth.user);
  const location = useLocation();
  // after login: back to where they came from, otherwise admins go to the dashboard and users to their account
  const home = user && user.role === 'admin' ? '/admin' : '/account';
  if (token) return <Navigate to={(location.state && location.state.from) || home} replace />;
  return <Outlet />;
};