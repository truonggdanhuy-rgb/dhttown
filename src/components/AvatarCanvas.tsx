import React, { useEffect, useRef } from 'react';
import {
  BASE2_SIDE_PAD,
  BASE2_TOP_PAD,
  renderBase2ToCanvas,
} from '../engine/base2Renderer';
import {
  drawMountPreviewBackEffects,
  drawMountPreviewEffects,
  getMountFlightLeanAngle,
  getMountWorldTransform,
} from '../engine/mountEffects';
import { drawPremiumAvatarEffects } from '../engine/premiumEffects';
import { subscribePackLoaded } from '../engine/packLoader';
import {
  computeThuongQuanCastFrame,
  THUONG_QUAN_CAST_DURATION_MS,
} from '../engine/thuongQuanVfx';
import {
  computePhucThanCastFrame,
  PHUC_THAN_CAST_DURATION_MS,
} from '../engine/phucThanVfx';
import {
  AKATSUKI_CAST_DURATION_MS,
  computeAkatsukiCastFrame,
} from '../engine/akatsukiVfx';
import {
  computeHoaThanCastFrame,
  getHoaThanCastDurationMs,
} from '../engine/upgradeVfx';
import {
  computeRitaEscanorCastFrame,
  getRitaEscanorCastDurationMs,
  getRitaEscanorLevelFromHandId,
} from '../engine/ritaEscanorVfx';
import {
  getTargetFrameIntervalMs,
  isConstrainedPerfMode,
  isLowQualityMode,
  releaseCanvasMemory,
} from '../engine/performanceSettings';
import { AvatarConfig, CharacterAction } from '../types/avatar';

interface AvatarCanvasProps {
  config: AvatarConfig;
  scale?: number;
  action?: CharacterAction;
  className?: string;
}

const COMPACT_W = 96;
const COMPACT_H = 144;

function getPreviewQuantizedFrame(
  config: AvatarConfig,
  action: CharacterAction,
  tick: number
): { pFrame: number; pSampleTick: number; castElapsed?: number } {
  if (action === 'hoa_than_cast') {
    const tier: 1 | 2 | 3 =
      config.handId === 'hoa_than_lv3'
        ? 3
        : config.handId === 'hoa_than_lv2'
          ? 2
          : 1;
    const dur = getHoaThanCastDurationMs(tier);
    const elapsed = tick % dur;
    const info = computeHoaThanCastFrame(elapsed, tier);
    return { pFrame: info.pFrame, pSampleTick: info.pSampleTick, castElapsed: elapsed };
  }
  if (action === 'thuong_quan_cast') {
    const elapsed = tick % THUONG_QUAN_CAST_DURATION_MS;
    const info = computeThuongQuanCastFrame(elapsed);
    return { pFrame: info.pFrame, pSampleTick: info.pSampleTick, castElapsed: elapsed };
  }
  if (action === 'phuc_than_cast') {
    const elapsed = tick % PHUC_THAN_CAST_DURATION_MS;
    const info = computePhucThanCastFrame(elapsed);
    return { pFrame: info.pFrame, pSampleTick: info.pSampleTick, castElapsed: elapsed };
  }
  if (action === 'akatsuki_cast') {
    const elapsed = tick % AKATSUKI_CAST_DURATION_MS;
    const info = computeAkatsukiCastFrame(elapsed);
    return { pFrame: info.pFrame, pSampleTick: info.pSampleTick, castElapsed: elapsed };
  }
  if (action === 'rita_escanor_cast') {
    const ritaTier = getRitaEscanorLevelFromHandId(config.handId);
    const dur = getRitaEscanorCastDurationMs(ritaTier);
    const elapsed = tick % dur;
    const info = computeRitaEscanorCastFrame(elapsed, ritaTier);
    return { pFrame: info.pFrame, pSampleTick: info.pSampleTick, castElapsed: elapsed };
  }
  const isHoverMount =
    config.mountId === 'jet_hoverboard' ||
    config.mountId === 'dandelion_mount' ||
    config.mountId === 'spring_broom' ||
    config.mountId === 'cuu_kiem_hoang_kim' ||
    config.mountId === 'crystal_flower' ||
    config.mountId === 'lung_nguyet_toa';
  const isSkateMount = config.mountId === 'roller_skates';
  if (action === 'walk' || action === 'serve_cloche') {
    if (isHoverMount) {
      const f = Math.floor(((tick % 560) / 560) * 8);
      return { pFrame: f, pSampleTick: f * 70 + 20 };
    }
    if (isSkateMount) {
      const f = Math.floor(((tick % 640) / 640) * 8);
      return { pFrame: f, pSampleTick: f * 80 + 20 };
    }
    const f = Math.floor(((tick % 640) / 640) * 6);
    return { pFrame: f, pSampleTick: f * 107 + 30 };
  }
  if (
    (isHoverMount || config.backId === 'spider_legs' || config.backId === 'spider_legs_white') &&
    action === 'idle'
  ) {
    const f = Math.floor(((tick % 960) / 960) * 8);
    return { pFrame: f, pSampleTick: f * 120 + 20 };
  }
  if (action === 'wave') {
    const f = Math.floor(((tick % 942) / 942) * 4);
    return { pFrame: f, pSampleTick: f * 235 + 40 };
  }
  if (action === 'jump') {
    const f = Math.floor(((tick % 680) / 680) * 5);
    return { pFrame: f, pSampleTick: f * 136 + 20 };
  }
  if (action === 'cry') {
    const f = Math.floor(((tick % 840) / 840) * 4);
    return { pFrame: f, pSampleTick: f * 210 + 20 };
  }
  const f = Math.floor(tick / 350) % 2;
  return { pFrame: f, pSampleTick: f * 650 + 20 };
}

export const AvatarCanvas: React.FC<AvatarCanvasProps> = ({
  config,
  scale = 2,
  action = 'idle',
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameCacheRef = useRef<Map<number, HTMLCanvasElement>>(new Map());
  const startRef = useRef<number>(performance.now());

  useEffect(() => {
    frameCacheRef.current.forEach((c) => releaseCanvasMemory(c));
    frameCacheRef.current.clear();
    const unsubPack = subscribePackLoaded(() => {
      frameCacheRef.current.forEach((c) => releaseCanvasMemory(c));
      frameCacheRef.current.clear();
    });
    let rafId = 0;
    let lastDrawAt = 0;

    const frame = (now: number) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(frame);
        return;
      }
      const previewMinInterval = isLowQualityMode()
        ? 85
        : isConstrainedPerfMode()
          ? Math.max(45, getTargetFrameIntervalMs())
          : 0;
      if (previewMinInterval > 0 && now - lastDrawAt < previewMinInterval - 1) {
        rafId = requestAnimationFrame(frame);
        return;
      }
      lastDrawAt = now;
      const canvas = canvasRef.current;
      if (canvas) {
        const tick = now - startRef.current;
        const { pFrame, pSampleTick, castElapsed } = getPreviewQuantizedFrame(
          config,
          action,
          tick
        );

        let fullCanvas = frameCacheRef.current.get(pFrame);
        if (!fullCanvas) {
          fullCanvas = document.createElement('canvas');
          renderBase2ToCanvas(fullCanvas, config, scale, {
            action,
            tick: pSampleTick,
            skipEffects: true,
          });
          if (frameCacheRef.current.size >= 16) {
            frameCacheRef.current.forEach((c) => releaseCanvasMemory(c));
            frameCacheRef.current.clear();
          }
          frameCacheRef.current.set(pFrame, fullCanvas);
        }

        const outW = Math.round(COMPACT_W * scale);
        const outH = Math.round(COMPACT_H * scale);
        if (canvas.width !== outW || canvas.height !== outH) {
          canvas.width = outW;
          canvas.height = outH;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, outW, outH);
          const mt = getMountWorldTransform(config.mountId, action, tick);
          const flightLean = getMountFlightLeanAngle(
            config.mountId,
            action,
            action === 'walk' || action === 'serve_cloche' ? 1 : 0,
            tick
          );

          if (
            config.mountId === 'crystal_flower' ||
            config.mountId === 'lung_nguyet_toa'
          ) {
            const isLunar = config.mountId === 'lung_nguyet_toa';
            const srcWLog = isLunar ? 128 : 136;
            const srcHLog = isLunar ? 148 : 184;
            const syTop = isLunar ? 44 : 76;
            const sxLog = BASE2_SIDE_PAD - (isLunar ? 16 : 20);
            const syLog = BASE2_TOP_PAD - syTop;
            const sx = Math.round(sxLog * scale);
            const sy = Math.round(syLog * scale);
            const sw = Math.round(srcWLog * scale);
            const sh = Math.round(srcHLog * scale);
            const fit = Math.min(COMPACT_W / srcWLog, COMPACT_H / srcHLog);
            const drawW = Math.round(srcWLog * scale * fit);
            const drawH = Math.round(srcHLog * scale * fit);
            const dx = Math.round((outW - drawW) / 2 + mt.offsetX * scale * fit);
            const dy = Math.round((outH - drawH) / 2 + mt.offsetY * scale * fit);
            const effScale = scale * fit;
            const originX = dx - sxLog * effScale;
            const originY = dy - syLog * effScale;

            if (flightLean !== 0) {
              const pivotX = originX + (48 + BASE2_SIDE_PAD) * effScale;
              const pivotY = originY + (62 + BASE2_TOP_PAD) * effScale;
              ctx.save();
              ctx.translate(pivotX, pivotY);
              ctx.rotate(flightLean);
              ctx.translate(-pivotX, -pivotY);
            }
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(fullCanvas, sx, sy, sw, sh, dx, dy, drawW, drawH);
            drawPremiumAvatarEffects(
              ctx,
              config,
              originX,
              originY,
              tick,
              effScale,
              action,
              castElapsed,
              true
            );
            drawMountPreviewEffects(ctx, config, originX, originY, tick, effScale, action);
            if (flightLean !== 0) {
              ctx.restore();
            }
          } else {
            ctx.imageSmoothingEnabled = false;
            const sxOff = config.mountId === 'dandelion_mount' ? 8 : 0;
            const syTop =
              config.mountId === 'dandelion_mount'
                ? 42
                : config.mountId === 'cuu_kiem_hoang_kim'
                  ? 46
                  : 32;
            const sx = Math.round((BASE2_SIDE_PAD + sxOff) * scale);
            const sy = Math.round((BASE2_TOP_PAD - syTop) * scale);
            const dx = Math.round(mt.offsetX * scale);
            const dy = Math.round(mt.offsetY * scale);
            if (flightLean !== 0) {
              const pivotX = dx + (48 - sxOff) * scale;
              const pivotY = dy + (62 + syTop) * scale;
              ctx.save();
              ctx.translate(pivotX, pivotY);
              ctx.rotate(flightLean);
              ctx.translate(-pivotX, -pivotY);
            }
            drawMountPreviewBackEffects(ctx, config, dx - sx, dy - sy, tick, scale, action);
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
            drawPremiumAvatarEffects(
              ctx,
              config,
              dx - sx,
              dy - sy,
              tick,
              scale,
              action,
              castElapsed,
              true
            );
            drawMountPreviewEffects(ctx, config, dx - sx, dy - sy, tick, scale, action);
            if (flightLean !== 0) {
              ctx.restore();
            }
          }
        }
      }
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      unsubPack();
      frameCacheRef.current.forEach((c) => releaseCanvasMemory(c));
      frameCacheRef.current.clear();
      releaseCanvasMemory(canvasRef.current);
    };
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
