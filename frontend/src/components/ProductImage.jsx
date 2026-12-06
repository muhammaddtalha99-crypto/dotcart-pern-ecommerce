import { useState } from 'react';
import PixelArt from './PixelArt';

// shows the real product photo; if there is no photo (or it fails to load) it falls back to the pixel icon
const Img = ({ src, alt, category, accent }) => {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <PixelArt category={category} accent={accent} />;
  return (
    <img
      className="prod-img"
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
};

// key on src so a new photo gets a fresh "failed" state
const ProductImage = (props) => <Img key={props.src || 'none'} {...props} />;

export default ProductImage;
