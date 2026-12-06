import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ErrorBoundary } from 'react-error-boundary';
import { toast } from '../utils/toast';
import Navbar from './Navbar';
import Footer from './Footer';
import BottomNav from './BottomNav';
import CartDrawer from './CartDrawer';
import SearchPalette from './SearchPalette';
import ToastHost from './ToastHost';
import ScrollTools from './ScrollTools';
import ErrorFallback from './ErrorFallback';

const TITLES = {
  '/shop': 'Shop',
  '/checkout': 'Checkout',
  '/login': 'Log in',
  '/register': 'Create account',
  '/account': 'My account',
  '/admin': 'Admin',
};

const getTitle = (pathname) => {
  if (pathname === '/') return 'DotCart | Tiny tech for big ideas';
  return `${TITLES[pathname] || 'Page not found'} | DotCart`;
};

const PageLoader = () => (
  <div className="page-loader">
    <span className="loader">
      <i />
      <i />
      <i />
    </span>
  </div>
);

const Layout = () => {
  const theme = useSelector((s) => s.ui.theme);
  const { pathname } = useLocation();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('dc-theme', theme);
    } catch (e) {
      /* storage blocked, ignore */
    }
  }, [theme]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    // the product page sets its own title once the product has loaded
    if (!pathname.startsWith('/product/')) document.title = getTitle(pathname);
  }, [pathname]);

  useEffect(() => {
    const goOffline = () => toast.error('You are offline. Some things may not load.');
    const goOnline = () => toast.success('Back online');
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <ScrollTools />
      <Navbar />
      <main id="main" className="page" key={pathname} tabIndex={-1}>
        <ErrorBoundary FallbackComponent={ErrorFallback} resetKeys={[pathname]}>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <BottomNav />
      <CartDrawer />
      <SearchPalette />
      <ToastHost />
    </>
  );
};

export default Layout;