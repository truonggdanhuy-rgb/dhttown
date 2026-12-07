import React, { useMemo } from 'react';
import { renderMannequinPreview } from '../engine/base2Renderer';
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
  const src = useMemo(() => renderMannequinPreview(patch), [patch]);

  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      className={`pixelated block w-full h-full object-contain select-none ${className}`}
    />
  );
};
