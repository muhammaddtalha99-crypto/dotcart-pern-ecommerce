import { NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setSearchOpen, setCartOpen } from '../features/ui/uiSlice';
import { selectCartCount } from '../features/cart/cartSlice';
import Icon from './Icon';

const BottomNav = () => {
  const dispatch = useDispatch();
  const cartCount = useSelector(selectCartCount);
  const loggedIn = useSelector((s) => Boolean(s.auth.token));
  const linkClass = ({ isActive }) => `bn-item ${isActive ? 'active' : ''}`;

  return (
    <nav className="bottom-nav" aria-label="Mobile navigation">
      <NavLink to="/" end className={linkClass}>
        <Icon name="home" />
        <span>Home</span>
      </NavLink>
      <NavLink to="/shop" className={linkClass}>
        <Icon name="grid" />
        <span>Shop</span>
      </NavLink>
      <button className="bn-item" onClick={() => dispatch(setSearchOpen(true))}>
        <Icon name="search" />
        <span>Search</span>
      </button>
      <button className="bn-item" data-cart-target onClick={() => dispatch(setCartOpen(true))}>
        <Icon name="cart" />
        <span>Cart</span>
        {cartCount > 0 && (
          <span key={cartCount} className="bn-badge">
            {cartCount}
          </span>
        )}
      </button>
      <NavLink to={loggedIn ? '/account' : '/login'} className={linkClass}>
        <Icon name="user" />
        <span>{loggedIn ? 'Account' : 'Log in'}</span>
      </NavLink>
    </nav>
  );
};

export default BottomNav;