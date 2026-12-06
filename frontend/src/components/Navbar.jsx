import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleTheme, setSearchOpen, setCartOpen } from '../features/ui/uiSlice';
import { selectCartCount } from '../features/cart/cartSlice';
import Brand from './Brand';
import Icon from './Icon';
import UserMenu from './UserMenu';

const Navbar = () => {
  const dispatch = useDispatch();
  const theme = useSelector((s) => s.ui.theme);
  const cartCount = useSelector(selectCartCount);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const linkClass = ({ isActive }) => (isActive ? 'active' : '');

  return (
    <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
      <div className="container nav-inner">
        <Brand />

        <nav className="nav-links">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/shop" className={linkClass}>
            Shop
          </NavLink>
        </nav>

        <button className="search-pill" onClick={() => dispatch(setSearchOpen(true))}>
          <Icon name="search" size={18} />
          <span>Search the lab…</span>
          <kbd className="kbd">/</kbd>
        </button>

        <div className="nav-actions">
          <button
            className="icon-btn"
            onClick={() => dispatch(toggleTheme())}
            aria-label="Toggle dark and light mode"
          >
            <span key={theme} className="spin-in">
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
            </span>
          </button>
          <button
            className="icon-btn nav-cart"
            data-cart-target
            onClick={() => dispatch(setCartOpen(true))}
            aria-label={`Open cart, ${cartCount} items`}
          >
            <Icon name="cart" />
            {cartCount > 0 && (
              <span key={cartCount} className="cart-count">
                {cartCount}
              </span>
            )}
          </button>
          <UserMenu />
        </div>
      </div>
    </header>
  );
};

export default Navbar;