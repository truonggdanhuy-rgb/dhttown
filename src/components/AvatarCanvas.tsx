import React, { useEffect, useRef } from 'react';
import {
  BASE2_SIDE_PAD,
  BASE2_TOP_PAD,
  renderBase2ToCanvas,
} from '../engine/base2Renderer';
import {
  drawMountPreviewEffects,
  getMountWorldTransform,
} from '../engine/mountEffects';
import { AvatarConfig, CharacterAction } from '../types/avatar';

interface AvatarCanvasProps {
  config: AvatarConfig;
  scale?: number;
  action?: CharacterAction;
  className?: string;
}

const COMPACT_W = 96;
const COMPACT_H = 144;

export const AvatarCanvas: React.FC<AvatarCanvasProps> = ({
  config,
  scale = 2,
  action = 'idle',
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fullCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const startRef = useRef<number>(performance.now());

  useEffect(() => {
    let rafId = 0;

    const frame = (now: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        if (!fullCanvasRef.current) {
          fullCanvasRef.current = document.createElement('canvas');
        }
        const fullCanvas = fullCanvasRef.current;
        const tick = now - startRef.current;
        renderBase2ToCanvas(fullCanvas, config, scale, {
          action,
          tick,
        });

        const outW = Math.round(COMPACT_W * scale);
        const outH = Math.round(COMPACT_H * scale);
        if (canvas.width !== outW || canvas.height !== outH) {
          canvas.width = outW;
          canvas.height = outH;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          ctx.clearRect(0, 0, outW, outH);
          const sx = Math.round(BASE2_SIDE_PAD * scale);
          const sy = Math.round((BASE2_TOP_PAD - 32) * scale);
          const mt = getMountWorldTransform(config.mountId, action, tick);
          const dx = Math.round(mt.offsetX * scale);
          const dy = Math.round(mt.offsetY * scale);
          ctx.drawImage(
            fullCanvas,
            sx,
            sy,
            outW,
            outH,
            dx,
            dy,
            outW,
            outH
          );
          drawMountPreviewEffects(ctx, config, -sx, -sy, tick, scale, action);
        }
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
        width: COMPACT_W * scale,
        height: COMPACT_H * scale,
      }}
    />
  );
};
