import React, { useEffect, useRef } from 'react';
import {
  PLANT_BY_ID,
  PLANT_GROW_MS,
  PlantedCropState,
} from '../data/plantCatalog';
import { PotId } from '../data/potCatalog';
import { BASE2_TOP_PAD, renderBase2ToCanvas } from '../engine/base2Renderer';
import {
  drawDuckPondRipples,
  drawLightweightKitchenSmoke,
  FarmBakedAssets,
  getFarmBakedAssets,
  subscribeFarmAssetsReady,
} from '../engine/farmAssets';
import {
  FARM_BUILDINGS,
  FarmBuildingId,
  findGardenPath,
  GARDEN_BASE_VIEW_H,
  GARDEN_H,
  GARDEN_SLOTS,
  GARDEN_SPAWN,
  GARDEN_W,
  GardenHitResult,
  hitTestFarmBuilding,
  hitTestGardenPot,
  isGardenWalkable,
} from '../engine/gardenWorld';
import { drawPixelTargetRing } from '../engine/pixelHouseRenderer';
import {
  getMaturePlantSprite,
  getSproutSprite,
  PLANT_SOIL_Y,
  PLANT_SPRITE_W,
  warmPlantSprites,
} from '../engine/plantSpriteRenderer';
import {
  drawPotBackEffect,
  drawPotFrontEffect,
} from '../engine/potEffectRenderer';
import {
  getPotDrawRect,
  getPotWorldSprite,
  POT_WORLD_H,
  POT_WORLD_W,
  subscribePotSheetReady,
} from '../engine/potSpriteLoader';
import { Point2D } from '../engine/xomCuiWorld';
import { AvatarConfig, CharacterAction } from '../types/avatar';
import { GardenDragTool } from './PlantRadialMenu';

interface GardenCanvasProps {
  config: AvatarConfig;
  manualAction: CharacterAction | null;
  onClearManualAction: () => void;
  gardenPots: PotId[];
  gardenPlants: (PlantedCropState | null)[];
  zoom: number;
  onZoomChange: (nextZoom: number) => void;
  dragTool: GardenDragTool | null;
  onDragToolMove: (
    clientX: number,
    clientY: number,
    hitSlotIndex: number | null
  ) => void;
  onDragToolEnd: () => void;
  onInteractSlot: (
    slotIndex: number,
    mode: 'pot' | 'plant',
    anchor: { x: number; y: number }
  ) => void;
  onInteractBuilding: (buildingId: FarmBuildingId) => void;
  onClearSlotSelection: () => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.5;

// Farm background & building sprites are loaded and baked via ../engine/farmAssets

function drawPlantSparkles(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  colors: [string, string],
  tick: number,
  seed: number
) {
  for (let i = 0; i < 3; i++) {
    const phase = (tick * 0.0028 + seed * 1.37 + i * 2.1) % (Math.PI * 2);
    const pulse = 0.5 + 0.5 * Math.sin(phase);
    if (pulse < 0.25) continue;

    const ox = Math.round(
      Math.cos(seed * 1.9 + i * 2.2) * 20 + Math.sin(tick * 0.0016 + i) * 3
    );
    const oy = Math.round(-12 - i * 13 - pulse * 7);
    const sx = cx + ox;
    const sy = topY + oy;

    ctx.save();
    ctx.globalAlpha = Math.min(0.85, pulse * 0.85);
    ctx.fillStyle = i % 2 === 0 ? colors[0] : colors[1];
    if (pulse > 0.68) {
      // Crisp 4-point pixel star
      ctx.fillRect(sx - 2, sy, 5, 1);
      ctx.fillRect(sx, sy - 2, 1, 5);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(sx, sy, 1, 1);
    } else {
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.restore();
  }
}

export const GardenCanvas: React.FC<GardenCanvasProps> = ({
  config,
  manualAction,
  onClearManualAction,
  gardenPots,
  gardenPlants,
  zoom,
  onZoomChange,
  dragTool,
  onDragToolMove,
  onDragToolEnd,
  onInteractSlot,
  onInteractBuilding,
  onClearSlotSelection,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewBufRef = useRef<HTMLCanvasElement | null>(null);
  const farmAssetsRef = useRef<FarmBakedAssets | null>(null);
  const playerCacheRef = useRef<Map<string, HTMLCanvasElement>>(new Map());
  const hoverHitRef = useRef<GardenHitResult | null>(null);
  const hoverBuildingRef = useRef<FarmBuildingId | null>(null);

  const configRef = useRef(config);
  configRef.current = config;
  const manualActionRef = useRef(manualAction);
  manualActionRef.current = manualAction;
  const onClearActionRef = useRef(onClearManualAction);
  onClearActionRef.current = onClearManualAction;
  const gardenPotsRef = useRef(gardenPots);
  gardenPotsRef.current = gardenPots;
  const gardenPlantsRef = useRef(gardenPlants);
  gardenPlantsRef.current = gardenPlants;
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const onZoomChangeRef = useRef(onZoomChange);
  onZoomChangeRef.current = onZoomChange;
  const dragToolRef = useRef(dragTool);
  dragToolRef.current = dragTool;
  const onDragToolMoveRef = useRef(onDragToolMove);
  onDragToolMoveRef.current = onDragToolMove;
  const onDragToolEndRef = useRef(onDragToolEnd);
  onDragToolEndRef.current = onDragToolEnd;
  const onInteractSlotRef = useRef(onInteractSlot);
  onInteractSlotRef.current = onInteractSlot;
  const onInteractBuildingRef = useRef(onInteractBuilding);
  onInteractBuildingRef.current = onInteractBuilding;
  const onClearSlotSelectionRef = useRef(onClearSlotSelection);
  onClearSlotSelectionRef.current = onClearSlotSelection;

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
    x: GARDEN_SPAWN.x,
    y: GARDEN_SPAWN.y,
    view: config.view,
    waypoints: [],
    keys: new Set<string>(),
    clickMarker: null,
    aspect: 16 / 9,
  });

  const camRef = useRef({
    focusX: GARDEN_SPAWN.x - 180,
    focusY: GARDEN_SPAWN.y - 24,
    camX: 0,
    camY: 0,
    viewW: 1173,
    viewH: GARDEN_BASE_VIEW_H,
  });

  useEffect(() => {
    stateRef.current.view = config.view;
  }, [config.view]);

  useEffect(() => {
    playerCacheRef.current.clear();
  }, [config]);

  useEffect(() => {
    warmPlantSprites();
    const unsubPot = subscribePotSheetReady(() => {
      // Pot sprites load into potSpriteLoader cache automatically
    });
    farmAssetsRef.current = getFarmBakedAssets();
    const unsubFarm = subscribeFarmAssetsReady(() => {
      farmAssetsRef.current = getFarmBakedAssets();
    });
    return () => {
      unsubPot();
      unsubFarm();
    };
  }, []);

  const isDraggingTool = Boolean(dragTool);
  useEffect(() => {
    if (!isDraggingTool) return;

    const canvas = canvasRef.current;
    const cam = camRef.current;
    const resolveHitSlot = (clientX: number, clientY: number) => {
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      const wx = cam.camX + ((clientX - rect.left) / rect.width) * cam.viewW;
      const wy = cam.camY + ((clientY - rect.top) / rect.height) * cam.viewH;
      const hit = hitTestGardenPot(wx, wy);
      hoverHitRef.current = hit;
      return hit ? hit.slotIndex : null;
    };

    if (dragToolRef.current && !dragToolRef.current.sweepActivated) {
      const initHit = resolveHitSlot(
        dragToolRef.current.clientX,
        dragToolRef.current.clientY
      );
      if (initHit === dragToolRef.current.originSlotIndex) {
        onDragToolMoveRef.current(
          dragToolRef.current.clientX,
          dragToolRef.current.clientY,
          initHit
        );
      }
    }

    const handleWindowMove = (e: PointerEvent) => {
      const hitSlot = resolveHitSlot(e.clientX, e.clientY);
      onDragToolMoveRef.current(e.clientX, e.clientY, hitSlot);
    };

    const handleWindowUp = () => {
      hoverHitRef.current = null;
      onDragToolEndRef.current();
    };

    window.addEventListener('pointermove', handleWindowMove);
    window.addEventListener('pointerup', handleWindowUp);
    window.addEventListener('pointercancel', handleWindowUp);
    return () => {
      window.removeEventListener('pointermove', handleWindowMove);
      window.removeEventListener('pointerup', handleWindowUp);
      window.removeEventListener('pointercancel', handleWindowUp);
    };
  }, [isDraggingTool]);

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
    if (!farmAssetsRef.current) {
      farmAssetsRef.current = getFarmBakedAssets();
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
      const speed = 175;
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

        if (isGardenWalkable(s.x + vx, s.y)) {
          s.x += vx;
          moving = true;
        }
        if (isGardenWalkable(s.x, s.y + vy)) {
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
      const farmAssets = farmAssetsRef.current ?? getFarmBakedAssets();
      const ground = farmAssets.groundCanvas;

      const activeAction: CharacterAction = moving
        ? 'walk'
        : manualActionRef.current ?? 'idle';

      const z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoomRef.current));
      const rawViewH = GARDEN_BASE_VIEW_H / z;
      const rawViewW = rawViewH * s.aspect;
      const fitScale = Math.max(1, rawViewW / GARDEN_W, rawViewH / GARDEN_H);
      const cam = camRef.current;
      cam.viewW = rawViewW / fitScale;
      cam.viewH = rawViewH / fitScale;

      if (!pinchRef.current) {
        const targetFX = s.x;
        const targetFY = s.y - 30;
        cam.focusX += (targetFX - cam.focusX) * Math.min(1, dt * 8);
        cam.focusY += (targetFY - cam.focusY) * Math.min(1, dt * 8);
      }

      cam.camX = Math.max(
        0,
        Math.min(GARDEN_W - cam.viewW, cam.focusX - cam.viewW / 2)
      );
      cam.camY = Math.max(
        0,
        Math.min(GARDEN_H - cam.viewH, cam.focusY - cam.viewH / 2)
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

      const vCtx = viewBuf.getContext('2d');
      const dispCtx = canvas.getContext('2d');

      if (vCtx && dispCtx) {
        vCtx.imageSmoothingEnabled = false;
        const ixCamX = Math.floor(cam.camX);
        const ixCamY = Math.floor(cam.camY);
        const srcW = Math.min(bufW, GARDEN_W - ixCamX);
        const srcH = Math.min(bufH, GARDEN_H - ixCamY);

        vCtx.drawImage(ground, ixCamX, ixCamY, srcW, srcH, 0, 0, srcW, srcH);

        vCtx.save();
        vCtx.translate(-ixCamX, -ixCamY);

        drawDuckPondRipples(vCtx, tick, ixCamX, bufW);

        if (s.clickMarker && now < s.clickMarker.until) {
          drawPixelTargetRing(
            vCtx,
            s.clickMarker.x,
            s.clickMarker.y,
            9,
            4,
            '#0284C7'
          );
        }

        // Cached player frame
        const pFrame =
          activeAction === 'walk'
            ? Math.floor(((tick % 640) / 640) * 6)
            : activeAction === 'wave'
              ? Math.floor(((tick % 942) / 942) * 4)
              : activeAction === 'jump'
                ? Math.floor(((tick % 680) / 680) * 5)
                : activeAction === 'cry'
                  ? Math.floor(((tick % 840) / 840) * 4)
                  : Math.floor(tick / 350) % 2;
        const pSampleTick =
          activeAction === 'walk'
            ? pFrame * 107 + 30
            : activeAction === 'wave'
              ? pFrame * 235 + 40
              : activeAction === 'jump'
                ? pFrame * 136 + 20
                : activeAction === 'cry'
                  ? pFrame * 210 + 20
                  : pFrame * 650 + 20;
        const pKey = `${s.view}|${activeAction}|${pFrame}`;
        let playerFrameCanvas = playerCacheRef.current.get(pKey);
        if (!playerFrameCanvas) {
          playerFrameCanvas = document.createElement('canvas');
          renderBase2ToCanvas(
            playerFrameCanvas,
            { ...configRef.current, view: s.view },
            1,
            { action: activeAction, tick: pSampleTick }
          );
          playerCacheRef.current.set(pKey, playerFrameCanvas);
        }

        // Y-sort farm buildings, 30 pots (+ plants & sparkles), and player cleanly
        const pots = gardenPotsRef.current;
        const plants = gardenPlantsRef.current;
        const wallClockNow = Date.now();
        const hovered = hoverHitRef.current;
        const hoveredBuilding = hoverBuildingRef.current;
        type Entry =
          | { kind: 'pot'; groundY: number; slotIndex: number }
          | { kind: 'building'; groundY: number; buildingId: FarmBuildingId }
          | { kind: 'player'; groundY: number };

        const entries: Entry[] = [
          { kind: 'player', groundY: s.y },
          { kind: 'building', groundY: FARM_BUILDINGS.kitchen.groundY, buildingId: 'kitchen' },
          { kind: 'building', groundY: FARM_BUILDINGS.warehouse.groundY, buildingId: 'warehouse' },
          { kind: 'building', groundY: FARM_BUILDINGS.bus_shop.groundY, buildingId: 'bus_shop' },
        ];
        for (const slot of GARDEN_SLOTS) {
          entries.push({
            kind: 'pot',
            groundY: slot.baseY,
            slotIndex: slot.slotIndex,
          });
        }
        entries.sort((a, b) => a.groundY - b.groundY);

        for (const entry of entries) {
          if (entry.kind === 'player') {
            vCtx.drawImage(
              playerFrameCanvas,
              Math.round(s.x - 48),
              Math.round(s.y - (98 + BASE2_TOP_PAD))
            );
          } else if (entry.kind === 'building') {
            const bSpec = FARM_BUILDINGS[entry.buildingId];
            const bImg =
              entry.buildingId === 'kitchen'
                ? farmAssets.kitchenCanvas
                : entry.buildingId === 'warehouse'
                  ? farmAssets.warehouseCanvas
                  : farmAssets.busCanvas;

            vCtx.drawImage(bImg, bSpec.x, bSpec.y);
            if (entry.buildingId === 'kitchen') {
              drawLightweightKitchenSmoke(vCtx, tick);
            }

            if (hoveredBuilding === entry.buildingId) {
              vCtx.save();
              vCtx.strokeStyle = 'rgba(250, 204, 21, 0.92)';
              vCtx.lineWidth = 2.5;
              vCtx.strokeRect(
                bSpec.hitRect.x1,
                bSpec.hitRect.y1,
                bSpec.hitRect.x2 - bSpec.hitRect.x1,
                bSpec.hitRect.y2 - bSpec.hitRect.y1
              );
              const badgeW = 124;
              const badgeH = 22;
              const bx = Math.round(bSpec.x + bSpec.w / 2 - badgeW / 2);
              const by = Math.max(8, bSpec.y - 26);
              vCtx.fillStyle = 'rgba(28, 25, 23, 0.85)';
              vCtx.fillRect(bx, by, badgeW, badgeH);
              vCtx.strokeStyle = '#FCD34D';
              vCtx.lineWidth = 1.5;
              vCtx.strokeRect(bx, by, badgeW, badgeH);
              vCtx.font = 'bold 11px "Plus Jakarta Sans", Arial, sans-serif';
              vCtx.fillStyle = '#FEF3C7';
              vCtx.textAlign = 'center';
              vCtx.textBaseline = 'middle';
              vCtx.fillText(bSpec.name, bx + badgeW / 2, by + badgeH / 2);
              vCtx.restore();
            }
          } else {
            const slot = GARDEN_SLOTS[entry.slotIndex];
            const potId = pots[entry.slotIndex] ?? 'dat_nung';
            const sprite = getPotWorldSprite(potId);
            const drawX = Math.round(slot.cx - POT_WORLD_W / 2);
            const drawY = Math.round(slot.baseY - POT_WORLD_H);

            drawPotBackEffect(
              vCtx,
              potId,
              drawX,
              drawY,
              tick,
              entry.slotIndex
            );

            if (sprite) {
              vCtx.drawImage(sprite, drawX, drawY);
            } else {
              // Crisp fallback before spritesheet loads
              vCtx.fillStyle = '#3B2010';
              vCtx.fillRect(drawX + 10, drawY + 12, 40, 42);
              vCtx.fillStyle = '#C96838';
              vCtx.fillRect(drawX + 12, drawY + 14, 36, 38);
            }

            drawPotFrontEffect(
              vCtx,
              potId,
              drawX,
              drawY,
              tick,
              entry.slotIndex
            );

            // Draw planted sprout / mature detailed crop emerging from pot's exact soil mouth
            const planted = plants[entry.slotIndex];
            if (planted) {
              const elapsed = Math.max(0, wallClockNow - planted.plantedAt);
              const isMature = elapsed >= PLANT_GROW_MS;
              const plantCanvas = isMature
                ? getMaturePlantSprite(planted.plantId)
                : getSproutSprite(elapsed < 5000 ? 'baby' : 'mid');
              const potRect = getPotDrawRect(potId);
              const soilScreenY = drawY + potRect.soilY;
              const px = Math.round(slot.cx - PLANT_SPRITE_W / 2);
              const py = Math.round(soilScreenY - PLANT_SOIL_Y);
              vCtx.drawImage(plantCanvas, px, py);

              if (isMature) {
                const plantMeta = PLANT_BY_ID[planted.plantId];
                drawPlantSparkles(
                  vCtx,
                  slot.cx,
                  soilScreenY - 6,
                  plantMeta.sparkleColors,
                  tick,
                  entry.slotIndex
                );
              }
            }

            // Highlight target pot cleanly depending on whether drag-sweep is active
            const activeTool = dragToolRef.current;
            if (activeTool && !activeTool.sweepActivated) {
              // Locked before touching origin pot: ONLY pulse the origin pot!
              if (entry.slotIndex === activeTool.originSlotIndex) {
                const pulse = 0.55 + 0.45 * Math.sin(tick * 0.01);
                const isSickle = activeTool.kind === 'sickle';
                vCtx.strokeStyle = isSickle
                  ? `rgba(245, 158, 11, ${pulse.toFixed(2)})`
                  : `rgba(16, 185, 129, ${pulse.toFixed(2)})`;
                vCtx.fillStyle = isSickle
                  ? 'rgba(245, 158, 11, 0.18)'
                  : 'rgba(16, 185, 129, 0.18)';
                vCtx.lineWidth = 2.5;
                vCtx.fillRect(
                  slot.plantZone.x1 + 2,
                  slot.plantZone.y1 + 2,
                  slot.plantZone.x2 - slot.plantZone.x1 - 4,
                  slot.potBodyZone.y2 - slot.plantZone.y1 - 4
                );
                vCtx.strokeRect(
                  slot.plantZone.x1 + 1,
                  slot.plantZone.y1 + 1,
                  slot.plantZone.x2 - slot.plantZone.x1 - 2,
                  slot.potBodyZone.y2 - slot.plantZone.y1 - 2
                );
              }
            } else if (activeTool && activeTool.sweepActivated) {
              if (hovered && hovered.slotIndex === entry.slotIndex) {
                const isSickle = activeTool.kind === 'sickle';
                vCtx.strokeStyle = isSickle
                  ? 'rgba(245, 158, 11, 0.95)'
                  : 'rgba(16, 185, 129, 0.95)';
                vCtx.fillStyle = isSickle
                  ? 'rgba(245, 158, 11, 0.16)'
                  : 'rgba(16, 185, 129, 0.16)';
                vCtx.lineWidth = 2;
                vCtx.fillRect(
                  slot.plantZone.x1 + 2,
                  slot.plantZone.y1 + 2,
                  slot.plantZone.x2 - slot.plantZone.x1 - 4,
                  slot.potBodyZone.y2 - slot.plantZone.y1 - 4
                );
                vCtx.strokeRect(
                  slot.plantZone.x1 + 1,
                  slot.plantZone.y1 + 1,
                  slot.plantZone.x2 - slot.plantZone.x1 - 2,
                  slot.potBodyZone.y2 - slot.plantZone.y1 - 2
                );
              }
            } else if (hovered && hovered.slotIndex === entry.slotIndex) {
              if (hovered.zone === 'plant') {
                vCtx.strokeStyle = 'rgba(16, 185, 129, 0.92)';
                vCtx.lineWidth = 2;
                vCtx.strokeRect(
                  slot.plantZone.x1 + 1,
                  slot.plantZone.y1 + 1,
                  slot.plantZone.x2 - slot.plantZone.x1 - 2,
                  slot.plantZone.y2 - slot.plantZone.y1 - 2
                );
                vCtx.fillStyle = 'rgba(16, 185, 129, 0.16)';
                vCtx.fillRect(
                  slot.plantZone.x1 + 2,
                  slot.plantZone.y1 + 2,
                  slot.plantZone.x2 - slot.plantZone.x1 - 4,
                  slot.plantZone.y2 - slot.plantZone.y1 - 4
                );
              } else {
                vCtx.strokeStyle = 'rgba(245, 158, 11, 0.95)';
                vCtx.lineWidth = 2;
                vCtx.strokeRect(
                  drawX + 3,
                  drawY + 21,
                  POT_WORLD_W - 6,
                  POT_WORLD_H - 21
                );
              }
            }
          }
        }

        vCtx.restore();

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

  const worldToScreen = (wx: number, wy: number) => {
    const canvas = canvasRef.current;
    const cam = camRef.current;
    if (!canvas) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: rect.left + ((wx - cam.camX) / cam.viewW) * rect.width,
      y: rect.top + ((wy - cam.camY) / cam.viewH) * rect.height,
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

    const { wx, wy } = pointerToWorld(e.clientX, e.clientY);
    const hit = hitTestGardenPot(wx, wy);
    if (hit) {
      const slot = GARDEN_SLOTS[hit.slotIndex];
      const anchor = worldToScreen(slot.cx, slot.baseY - POT_WORLD_H + 8);
      onInteractSlotRef.current(hit.slotIndex, hit.zone, anchor);
      return;
    }

    const buildingHit = hitTestFarmBuilding(wx, wy);
    if (buildingHit) {
      onClearSlotSelectionRef.current();
      const s = stateRef.current;
      const { target, waypoints } = findGardenPath(
        s.x,
        s.y,
        buildingHit.interactSpot.x,
        buildingHit.interactSpot.y
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 800 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      onInteractBuildingRef.current(buildingHit.id);
      return;
    }

    // Clicked empty ground/gap: clear active pot modal and walk there
    onClearSlotSelectionRef.current();
    const s = stateRef.current;
    const { target, waypoints } = findGardenPath(s.x, s.y, wx, wy);
    s.waypoints = waypoints;
    s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 900 };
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
      return;
    }

    const { wx, wy } = pointerToWorld(e.clientX, e.clientY);
    const hit = hitTestGardenPot(wx, wy);
    hoverHitRef.current = hit;
    const buildingHit = hit ? null : hitTestFarmBuilding(wx, wy);
    hoverBuildingRef.current = buildingHit ? buildingHit.id : null;
    if (canvasRef.current) {
      canvasRef.current.style.cursor = hit || buildingHit ? 'pointer' : 'default';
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
      className="block w-full h-full touch-none [image-rendering:pixelated]"
    />
  );
};
