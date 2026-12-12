import { useEffect, useState } from 'react';
import { getPosterUrl, fallbackPoster } from '../utils/formatters';

export default function PosterImage({ src, alt, className = '', loading = 'lazy' }) {
  const resolved = getPosterUrl(src);
  const [imgSrc, setImgSrc] = useState(resolved);

  useEffect(() => {
    setImgSrc(getPosterUrl(src));
  }, [src]);

  const handleError = () => {
    if (imgSrc !== fallbackPoster) {
      setImgSrc(fallbackPoster);
    }
  };

  return (
    <img
      src={imgSrc}
      alt={alt || 'Movie poster'}
      loading={loading}
      onError={handleError}
      className={className}
    />
  );
}
