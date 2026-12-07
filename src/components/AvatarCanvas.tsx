import React, { useEffect, useRef } from 'react';
import {
  BASE2_HEIGHT,
  BASE2_WIDTH,
  renderBase2ToCanvas,
} from '../engine/base2Renderer';
import { AvatarConfig, CharacterAction } from '../types/avatar';

interface AvatarCanvasProps {
  config: AvatarConfig;
  scale?: number;
  action?: CharacterAction;
  className?: string;
}

export const AvatarCanvas: React.FC<AvatarCanvasProps> = ({
  config,
  scale = 2,
  action = 'idle',
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const startRef = useRef<number>(performance.now());

  useEffect(() => {
    let rafId = 0;

    const frame = (now: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const tick = now - startRef.current;
        renderBase2ToCanvas(canvas, config, scale, {
          action,
          tick,
        });
      }
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [config, scale, action]);

  return (
    <canvas
      ref={canvasRef}
      className={`pixelated block select-none ${className}`}
      style={{
        width: BASE2_WIDTH * scale,
        height: BASE2_HEIGHT * scale,
      }}
    />
  );
};
