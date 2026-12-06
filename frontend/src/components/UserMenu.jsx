import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../features/auth/authSlice';
import { toast } from '../utils/toast';
import Icon from './Icon';

const UserMenu = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!user) {
    return (
      <Link to="/login" className="btn btn-ghost btn-sm nav-login">
        Log in
      </Link>
    );
  }

  const onLogout = () => {
    setOpen(false);
    dispatch(logout());
    toast.info('You are logged out');
    navigate('/');
  };

  return (
    <div className="usermenu" ref={ref}>
      <button
        className="avatar"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
      >
        {user.name.charAt(0).toUpperCase()}
      </button>

      {open && (
        <div className="menu" role="menu">
          <div className="menu-head">
            <strong>{user.name}</strong>
            <small className="muted">{user.email}</small>
          </div>
          <Link to="/account" className="menu-item" onClick={() => setOpen(false)}>
            <Icon name="user" size={18} /> My account
          </Link>
          {user.role === 'admin' && (
            <Link to="/admin" className="menu-item" onClick={() => setOpen(false)}>
              <Icon name="grid" size={18} /> Admin dashboard
            </Link>
          )}
          <button className="menu-item danger" onClick={onLogout}>
            <Icon name="logout" size={18} /> Log out
          </button>
        </div>
      )}
    </div>
  );
};

export default UserMenu;