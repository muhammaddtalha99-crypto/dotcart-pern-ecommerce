import { Link } from 'react-router-dom';

const Brand = () => (
  <Link to="/" className="brand" aria-label="DotCart home">
    <span className="logo-mark" aria-hidden="true">D</span>
    <span className="brand-name">
      Dot<em>Cart</em>
    </span>
  </Link>
);

export default Brand;
