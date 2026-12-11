import React, { useEffect, useMemo, useState } from 'react';
import { renderMannequinPreview } from '../engine/base2Renderer';
import { subscribePackLoaded } from '../engine/packLoader';
import { AvatarConfig } from '../types/avatar';

interface MannequinThumbProps {
  patch: Partial<AvatarConfig>;
  alt: string;
  className?: string;
}

export const MannequinThumb: React.FC<MannequinThumbProps> = ({
  patch,
  alt,
  className = '',
}) => {
  const [packRev, setPackRev] = useState(0);

  useEffect(() => {
    return subscribePackLoaded(() => {
      setPackRev((v) => v + 1);
    });
  }, []);

  const src = useMemo(() => renderMannequinPreview(patch), [patch, packRev]);

  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      className={`pixelated block w-full h-full object-contain select-none ${className}`}
    />
  );
};
