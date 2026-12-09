import React, { useState, useEffect } from 'react';

export default function SafeEventImage({
  src,
  alt,
  className = '',
  fallbackClassName = 'bg-gradient-to-br from-violet-950/90 via-zinc-900 to-cyan-950/80',
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const positionClass = className.includes('absolute') ? '' : 'relative';

  return (
    <div className={`${positionClass} overflow-hidden ${fallbackClassName} ${className}`}>
      {src && !failed && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      )}
    </div>
  );
}
