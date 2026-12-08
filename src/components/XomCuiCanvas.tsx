import React, { useEffect, useRef } from 'react';
import { BASE2_TOP_PAD, renderBase2ToCanvas } from '../engine/base2Renderer';
import { drawPixelTargetRing } from '../engine/pixelHouseRenderer';
import {
  BakedXomCuiWorld,
  buildXomCuiWorld,
  drawRiverOverlay,
  drawUtilityPoleWires,
} from '../engine/xomCuiRenderer';
import {
  findXomCuiPath,
  isXomCuiWalkable,
  Point2D,
  XOM_CUI_BASE_VIEW_H,
  XOM_CUI_H,
  XOM_CUI_SPAWN,
  XOM_CUI_W,
} from '../engine/xomCuiWorld';
import { AvatarConfig, CharacterAction } from '../types/avatar';

interface XomCuiCanvasProps {
  config: AvatarConfig;
  manualAction: CharacterAction | null;
  onClearManualAction: () => void;
  zoom: number;
  onZoomChange: (nextZoom: number) => void;
}

const MIN_ZOOM = 0.55;
const MAX_ZOOM = 2.5;

export const XomCuiCanvas: React.FC<XomCuiCanvasProps> = ({
  config,
  manualAction,
  onClearManualAction,
  zoom,
  onZoomChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewBufRef = useRef<HTMLCanvasElement | null>(null);
  const spriteCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bakedRef = useRef<BakedXomCuiWorld | null>(null);

  const configRef = useRef(config);
  configRef.current = config;
  const manualActionRef = useRef(manualAction);
  manualActionRef.current = manualAction;
  const onClearActionRef = useRef(onClearManualAction);
  onClearActionRef.current = onClearManualAction;
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const onZoomChangeRef = useRef(onZoomChange);
  onZoomChangeRef.current = onZoomChange;

  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(
    new Map()
  );
  const pinchRef = useRef<{
    startDist: number;
    startZoom: number;
    lastMidX: number;
    lastMidY: number;
  } | null>(null);

  const stateRef = useRef<{
    x: number;
    y: number;
    view: AvatarConfig['view'];
    waypoints: Point2D[];
    keys: Set<string>;
    clickMarker: { x: number; y: number; until: number } | null;
    aspect: number;
  }>({
    x: XOM_CUI_SPAWN.x,
    y: XOM_CUI_SPAWN.y,
    view: config.view,
    waypoints: [],
    keys: new Set<string>(),
    clickMarker: null,
    aspect: 16 / 9,
  });

  const camRef = useRef({
    focusX: XOM_CUI_SPAWN.x,
    focusY: XOM_CUI_SPAWN.y - 36,
    camX: 0,
    camY: 0,
    viewW: 1138,
    viewH: XOM_CUI_BASE_VIEW_H,
  });

  useEffect(() => {
    stateRef.current.view = config.view;
  }, [config.view]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        ['INPUT', 'TEXTAREA'].includes(
          (e.target as HTMLElement | null)?.tagName ?? ''
        )
      ) {
        return;
      }
      const k = e.key.toLowerCase();
      if (
        [
          'w',
          'a',
          's',
          'd',
          'arrowup',
          'arrowdown',
          'arrowleft',
          'arrowright',
        ].includes(k)
      ) {
        stateRef.current.keys.add(k);
        stateRef.current.waypoints = [];
        if (manualActionRef.current) {
          onClearActionRef.current();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      stateRef.current.keys.delete(e.key.toLowerCase());
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!viewBufRef.current) {
      viewBufRef.current = document.createElement('canvas');
    }
    if (!spriteCanvasRef.current) {
      spriteCanvasRef.current = document.createElement('canvas');
    }
    if (!bakedRef.current) {
      bakedRef.current = buildXomCuiWorld();
    }

    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = Math.max(320, window.innerWidth);
      const vh = Math.max(200, window.innerHeight);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      stateRef.current.aspect = vw / vh;
    };

    resize();
    window.addEventListener('resize', resize);

    const stepPhysics = (dt: number) => {
      const s = stateRef.current;
      const speed = 185;
      let moving = false;

      const left = s.keys.has('a') || s.keys.has('arrowleft');
      const right = s.keys.has('d') || s.keys.has('arrowright');
      const up = s.keys.has('w') || s.keys.has('arrowup');
      const down = s.keys.has('s') || s.keys.has('arrowdown');

      if (left || right || up || down) {
        let vx = (right ? 1 : 0) - (left ? 1 : 0);
        let vy = (down ? 1 : 0) - (up ? 1 : 0);
        const len = Math.hypot(vx, vy) || 1;
        vx = (vx / len) * speed * dt;
        vy = (vy / len) * speed * dt;

        if (isXomCuiWalkable(s.x + vx, s.y)) {
          s.x += vx;
          moving = true;
        }
        if (isXomCuiWalkable(s.x, s.y + vy)) {
          s.y += vy;
          moving = true;
        }

        if (vy < -0.05) {
          s.view = 'back';
        } else if (vy > 0.05) {
          s.view = 'front';
        }
      } else if (s.waypoints.length > 0) {
        const wp = s.waypoints[0];
        const dx = wp.x - s.x;
        const dy = wp.y - s.y;
        const dist = Math.hypot(dx, dy);
        const stepDist = speed * dt;

        if (dist <= stepDist + 0.5) {
          s.x = wp.x;
          s.y = wp.y;
          s.waypoints.shift();
        } else {
          s.x += (dx / dist) * stepDist;
          s.y += (dy / dist) * stepDist;
          if (dy < -0.5) {
            s.view = 'back';
          } else if (dy > 0.5) {
            s.view = 'front';
          }
          moving = true;
        }
      }

      return moving;
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const tick = now - startTime;

      const moving = stepPhysics(dt);
      const s = stateRef.current;
      const baked = bakedRef.current!;

      // Camera view sizing scaled cleanly with zoom and clamped to Xom Cui world bounds
      const z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoomRef.current));
      const rawViewH = XOM_CUI_BASE_VIEW_H / z;
      const rawViewW = rawViewH * s.aspect;
      const fitScale = Math.max(
        1,
        rawViewW / XOM_CUI_W,
        rawViewH / XOM_CUI_H
      );
      const cam = camRef.current;
      cam.viewW = rawViewW / fitScale;
      cam.viewH = rawViewH / fitScale;

      if (!pinchRef.current) {
        const targetFX = s.x;
        const targetFY = s.y - 34;
        cam.focusX += (targetFX - cam.focusX) * Math.min(1, dt * 8);
        cam.focusY += (targetFY - cam.focusY) * Math.min(1, dt * 8);
      }

      cam.camX = Math.max(
        0,
        Math.min(XOM_CUI_W - cam.viewW, cam.focusX - cam.viewW / 2)
      );
      cam.camY = Math.max(
        0,
        Math.min(XOM_CUI_H - cam.viewH, cam.focusY - cam.viewH / 2)
      );
      cam.focusX = cam.camX + cam.viewW / 2;
      cam.focusY = cam.camY + cam.viewH / 2;

      const bufW = Math.max(1, Math.ceil(cam.viewW));
      const bufH = Math.max(1, Math.ceil(cam.viewH));
      const viewBuf = viewBufRef.current!;
      if (viewBuf.width !== bufW || viewBuf.height !== bufH) {
        viewBuf.width = bufW;
        viewBuf.height = bufH;
      }

      const activeAction: CharacterAction = moving
        ? 'walk'
        : manualActionRef.current ?? 'idle';

      const vCtx = viewBuf.getContext('2d');
      const spriteCanvas = spriteCanvasRef.current!;
      const dispCtx = canvas.getContext('2d');

      if (vCtx && dispCtx) {
        vCtx.imageSmoothingEnabled = false;
        const ixCamX = Math.floor(cam.camX);
        const ixCamY = Math.floor(cam.camY);
        const srcW = Math.min(bufW, XOM_CUI_W - ixCamX);
        const srcH = Math.min(bufH, XOM_CUI_H - ixCamY);

        // 1. Draw visible crop of baked rural ground & river
        vCtx.drawImage(
          baked.layerGround,
          ixCamX,
          ixCamY,
          srcW,
          srcH,
          0,
          0,
          srcW,
          srcH
        );

        vCtx.save();
        vCtx.translate(-ixCamX, -ixCamY);

        // 2. Real-time river ripples & bobbing wooden sampans
        if (ixCamY + bufH >= 1020) {
          drawRiverOverlay(vCtx, tick, ixCamX, bufW);
        }

        // 3. Target walk ring
        if (s.clickMarker && now < s.clickMarker.until) {
          drawPixelTargetRing(
            vCtx,
            s.clickMarker.x,
            s.clickMarker.y,
            10,
            5,
            '#0284C7'
          );
        }

        // 4. Prepare character sprite (96x144 native 1:1 pixel ratio)
        renderBase2ToCanvas(
          spriteCanvas,
          { ...configRef.current, view: s.view },
          1,
          { action: activeAction, tick }
        );

        const drawCharacter = () => {
          vCtx.drawImage(
            spriteCanvas,
            Math.round(s.x - 48),
            Math.round(s.y - (98 + BASE2_TOP_PAD))
          );
        };

        // 5. Y-Sorted Village Props & Player (with viewport culling)
        const minX = ixCamX - 380;
        const maxX = ixCamX + bufW + 380;
        const minY = ixCamY - 280;
        const maxY = ixCamY + bufH + 280;

        let playerDrawn = false;
        for (const prop of baked.props) {
          if (
            prop.x + prop.canvas.width < minX ||
            prop.x > maxX ||
            prop.y + prop.canvas.height < minY ||
            prop.y > maxY
          ) {
            continue;
          }

          if (!playerDrawn && s.y <= prop.groundY) {
            drawCharacter();
            playerDrawn = true;
          }
          vCtx.drawImage(prop.canvas, prop.x, prop.y);
        }
        if (!playerDrawn) {
          drawCharacter();
        }

        // 6. Clean road-to-road overhead wires connecting wooden utility poles
        drawUtilityPoleWires(vCtx);

        vCtx.restore();

        // 6. Nearest-neighbor blit onto fullscreen display canvas
        dispCtx.imageSmoothingEnabled = false;
        dispCtx.clearRect(0, 0, canvas.width, canvas.height);
        const subOffX = cam.camX - ixCamX;
        const subOffY = cam.camY - ixCamY;
        dispCtx.drawImage(
          viewBuf,
          subOffX,
          subOffY,
          cam.viewW,
          cam.viewH,
          0,
          0,
          canvas.width,
          canvas.height
        );
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const pointerToWorld = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const cam = camRef.current;
    if (!canvas) return { wx: 0, wy: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      wx: cam.camX + ((clientX - rect.left) / rect.width) * cam.viewW,
      wy: cam.camY + ((clientY - rect.top) / rect.height) * cam.viewH,
    };
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    const delta = e.deltaY < 0 ? 0.16 : -0.16;
    const next = Math.max(
      MIN_ZOOM,
      Math.min(MAX_ZOOM, Number((zoomRef.current + delta).toFixed(2)))
    );
    if (next !== zoomRef.current) {
      onZoomChangeRef.current(next);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      pinchRef.current = {
        startDist: dist,
        startZoom: zoomRef.current,
        lastMidX: (pts[0].x + pts[1].x) / 2,
        lastMidY: (pts[0].y + pts[1].y) / 2,
      };
      return;
    }

    const s = stateRef.current;
    const { wx, wy } = pointerToWorld(e.clientX, e.clientY);
    const { target, waypoints } = findXomCuiPath(s.x, s.y, wx, wy);
    s.waypoints = waypoints;
    s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 950 };
    if (manualActionRef.current) {
      onClearActionRef.current();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY,
      });
    }

    if (pinchRef.current && activePointersRef.current.size >= 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      const ratio = dist / pinchRef.current.startDist;
      const nextZoom = Math.max(
        MIN_ZOOM,
        Math.min(MAX_ZOOM, Number((pinchRef.current.startZoom * ratio).toFixed(2)))
      );
      if (nextZoom !== zoomRef.current) {
        onZoomChangeRef.current(nextZoom);
      }

      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const cam = camRef.current;
        cam.focusX -= ((midX - pinchRef.current.lastMidX) / rect.width) * cam.viewW;
        cam.focusY -= ((midY - pinchRef.current.lastMidY) / rect.height) * cam.viewH;
      }
      pinchRef.current.lastMidX = midX;
      pinchRef.current.lastMidY = midY;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchRef.current = null;
    }
    const canvas = canvasRef.current;
    if (canvas && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="block w-full h-full touch-none cursor-pointer"
    />
  );
};
