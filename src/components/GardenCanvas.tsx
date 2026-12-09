import React, { useEffect, useRef, useState } from 'react';
import {
  FarmAnimalState,
  FarmStationId,
  FarmStationStock,
  LivestockGroup,
} from '../data/farmCatalog';
import { FISH_STAMINA_MAX, FishSpeciesMeta } from '../data/fishingCatalog';
import { PetId } from '../data/petCatalog';
import {
  PLANT_BY_ID,
  PlantedCropState,
} from '../data/plantCatalog';
import { getEffectiveGrowMs, PotId } from '../data/potCatalog';
import { blitViewportSmooth } from '../engine/antiShimmerBlit';
import { BASE2_CENTER_X, BASE2_TOP_PAD, renderBase2ToCanvas } from '../engine/base2Renderer';
import {
  createPetFollowerState,
  drawPetFollower,
  PetFollowerState,
  updatePetFollower,
} from '../engine/petRenderer';
import { drawPremiumAvatarEffects } from '../engine/premiumEffects';
import {
  createFishingSession,
  detectFishingSpot,
  drawActiveFishingWorld,
  FishingHudState,
  FishingSession,
  getFishingHudSnapshot,
  pullFishingLine,
  startFishingCast,
  updateFishingSession,
} from '../engine/fishingEngine';
import {
  drawDuckPondRipples,
  drawLightweightKitchenSmoke,
  FarmBakedAssets,
  getFarmBakedAssets,
  subscribeFarmAssetsReady,
} from '../engine/farmAssets';
import {
  FARM_BUILDINGS,
  FARM_PASTURE_ZONES,
  FARM_STATIONS,
  FarmBuildingId,
  findGardenPath,
  GARDEN_BASE_VIEW_H,
  GARDEN_H,
  GARDEN_SLOTS,
  GARDEN_SPAWN,
  GARDEN_W,
  GardenHitResult,
  hitTestFarmBuilding,
  hitTestFarmStation,
  hitTestGardenPot,
  isGardenWalkable,
} from '../engine/gardenWorld';
import {
  drawFarmStation,
  drawLivestockStatusIcon,
  getLivestockBounds,
  getLivestockSprite,
} from '../engine/livestockSpriteRenderer';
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
import {
  playHoaThanBurstSound,
  playHoaThanFireballLaunchSound,
} from '../engine/miningAudio';
import {
  computeHoaThanCastFrame,
  computeHoaThanMultiSpots,
  createHoaThanIdleAuraState,
  createHoaThanSpiritFlyState,
  createHoaThanSpiritState,
  drawHoaThanGroundFire,
  drawHoaThanGroundShadow,
  drawHoaThanLv3GroundCircle,
  drawHoaThanLv3Spirit,
  drawHoaThanSpiritFirePedestal,
  drawHoaThanSpiritMistAura,
  getHoaThanCastDurationMs,
  HOA_THAN_IMPACT_MS,
  HOA_THAN_LV3_CHARGE_MS,
  HoaThanCastState,
  HoaThanFireball,
  HoaThanGroundFire,
  HoaThanIdleAuraState,
  HoaThanSpiritFlyState,
  HoaThanSpiritState,
  HoaThanTrailEmber,
  spawnHoaThanFireballs,
  spawnHoaThanTrailEmber,
  startHoaThanSpiritFly,
  updateAndDrawHoaThanFireballs,
  updateAndDrawHoaThanTrail,
  updateHoaThanIdleAura,
  updateHoaThanSpirit,
  updateHoaThanSpiritFly,
} from '../engine/upgradeVfx';
import { AvatarConfig, CharacterAction } from '../types/avatar';
import { FishingHudControl } from './FishingHudControl';
import { GardenDragTool } from './PlantRadialMenu';

export interface FarmFeedEvent {
  id: number;
  group: LivestockGroup;
  targetAnimalIds: string[];
  triggeredAt: number;
}

interface GardenCanvasProps {
  config: AvatarConfig;
  manualAction: CharacterAction | null;
  onClearManualAction: () => void;
  gardenPots: PotId[];
  gardenPlants: (PlantedCropState | null)[];
  animals: FarmAnimalState[];
  stationStock: FarmStationStock;
  kitchenReadyCount?: number;
  feedEvent: FarmFeedEvent | null;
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
  onInteractStation: (stationId: FarmStationId) => void;
  onInteractAnimal: (animalId: string) => void;
  onClearSlotSelection: () => void;
  onCatchFish?: (fish: FishSpeciesMeta) => void;
  fishingStamina: number;
  fishingStaminaUpdatedAt: number;
  onSpendFishingStamina: () => void;
  hoaThanCastTrigger?: { seq: number; tier: 1 | 2 | 3 } | null;
  hoaThanSpiritFlyTrigger?: { seq: number } | null;
  equippedPetId?: PetId | null;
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

interface AnimalAgent {
  x: number;
  y: number;
  tx: number;
  ty: number;
  waitUntil: number;
  facingLeft: boolean;
  rushFeedUntil: number;
}

interface FeedParticle {
  sx: number;
  sy: number;
  ex: number;
  ey: number;
  delayMs: number;
  color: string;
}

export const GardenCanvas: React.FC<GardenCanvasProps> = ({
  config,
  manualAction,
  onClearManualAction,
  gardenPots,
  gardenPlants,
  animals,
  stationStock,
  kitchenReadyCount = 0,
  feedEvent,
  zoom,
  onZoomChange,
  dragTool,
  onDragToolMove,
  onDragToolEnd,
  onInteractSlot,
  onInteractBuilding,
  onInteractStation,
  onInteractAnimal,
  onClearSlotSelection,
  onCatchFish,
  fishingStamina,
  fishingStaminaUpdatedAt,
  onSpendFishingStamina,
  hoaThanCastTrigger = null,
  hoaThanSpiritFlyTrigger = null,
  equippedPetId = null,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewBufRef = useRef<HTMLCanvasElement | null>(null);
  const upBufRef = useRef<HTMLCanvasElement | null>(null);
  const farmAssetsRef = useRef<FarmBakedAssets | null>(null);
  const playerCacheRef = useRef<Map<string, HTMLCanvasElement>>(new Map());
  const hoverHitRef = useRef<GardenHitResult | null>(null);
  const hoverBuildingRef = useRef<FarmBuildingId | null>(null);
  const hoverStationRef = useRef<FarmStationId | null>(null);
  const hoverAnimalIdRef = useRef<string | null>(null);
  const equippedPetIdRef = useRef<PetId | null>(equippedPetId);
  const lastPetIdRef = useRef<PetId | null>(equippedPetId);
  equippedPetIdRef.current = equippedPetId;
  const petStateRef = useRef<PetFollowerState>(
    createPetFollowerState(GARDEN_SPAWN.x - 36, GARDEN_SPAWN.y + 4)
  );

  const fishingSessionRef = useRef<FishingSession>(createFishingSession());
  const nearbySpotRef = useRef<ReturnType<typeof detectFishingSpot>>(null);
  const [fishingHud, setFishingHud] = useState<FishingHudState>({
    visible: false,
    phase: 'idle',
    canCast: false,
    biteProgress: 0,
    stamina: fishingStamina,
    maxStamina: FISH_STAMINA_MAX,
    regenSecLeft: 0,
    cooldownSecLeft: 0,
  });
  const lastHudSyncRef = useRef<{ sig: string; at: number }>({ sig: '', at: 0 });

  const animalAgentsRef = useRef<Map<string, AnimalAgent>>(new Map());
  const activeFeedRef = useRef<{
    id: number;
    group: LivestockGroup;
    startNow: number;
    animEndNow: number;
    pileEndNow: number;
    pileX: number;
    pileY: number;
    particles: FeedParticle[];
  } | null>(null);
  const lastFeedEventIdRef = useRef<number>(0);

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
  const animalsRef = useRef(animals);
  animalsRef.current = animals;
  const stationStockRef = useRef(stationStock);
  stationStockRef.current = stationStock;
  const kitchenReadyCountRef = useRef(kitchenReadyCount);
  kitchenReadyCountRef.current = kitchenReadyCount;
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
  const onInteractStationRef = useRef(onInteractStation);
  onInteractStationRef.current = onInteractStation;
  const onInteractAnimalRef = useRef(onInteractAnimal);
  onInteractAnimalRef.current = onInteractAnimal;
  const onClearSlotSelectionRef = useRef(onClearSlotSelection);
  onClearSlotSelectionRef.current = onClearSlotSelection;
  const onCatchFishRef = useRef(onCatchFish);
  onCatchFishRef.current = onCatchFish;
  const fishingStaminaRef = useRef(fishingStamina);
  fishingStaminaRef.current = fishingStamina;
  const fishingStaminaUpdatedAtRef = useRef(fishingStaminaUpdatedAt);
  fishingStaminaUpdatedAtRef.current = fishingStaminaUpdatedAt;
  const onSpendFishingStaminaRef = useRef(onSpendFishingStamina);
  onSpendFishingStaminaRef.current = onSpendFishingStamina;

  const hoaThanCastRef = useRef<HoaThanCastState>({
    active: false,
    startedAt: 0,
    tier: 1,
    impactSpawned: false,
  });
  const hoaThanFiresRef = useRef<HoaThanGroundFire[]>([]);
  const hoaThanFireballsRef = useRef<HoaThanFireball[]>([]);
  const fireballBurstStampRef = useRef<number>(0);
  const hoaThanTrailRef = useRef<HoaThanTrailEmber[]>([]);
  const lastTrailAtRef = useRef<number>(0);
  const hoaThanIdleAuraRef = useRef<HoaThanIdleAuraState>(createHoaThanIdleAuraState());
  const hoaThanSpiritRef = useRef<HoaThanSpiritState>(createHoaThanSpiritState());
  const hoaThanSpiritFlyRef = useRef<HoaThanSpiritFlyState>(createHoaThanSpiritFlyState());
  const lastCastSeqRef = useRef<number>(hoaThanCastTrigger?.seq ?? 0);
  const lastSpiritFlySeqRef = useRef<number>(hoaThanSpiritFlyTrigger?.seq ?? 0);

  useEffect(() => {
    if (!manualAction || manualAction === 'idle') return;
    stateRef.current.waypoints = [];
    fishingSessionRef.current.phase = 'idle';
    activeFeedRef.current = null;
    hoaThanCastRef.current.active = false;
    hoaThanSpiritFlyRef.current.active = false;
  }, [manualAction]);

  useEffect(() => {
    if (!hoaThanCastTrigger || hoaThanCastTrigger.seq === lastCastSeqRef.current) return;
    lastCastSeqRef.current = hoaThanCastTrigger.seq;
    stateRef.current.waypoints = [];
    fishingSessionRef.current.phase = 'idle';
    activeFeedRef.current = null;
    hoaThanSpiritFlyRef.current.active = false;
    hoaThanCastRef.current = {
      active: true,
      startedAt: performance.now(),
      tier: hoaThanCastTrigger.tier,
      impactSpawned: false,
    };
  }, [hoaThanCastTrigger]);

  useEffect(() => {
    if (
      !hoaThanSpiritFlyTrigger ||
      hoaThanSpiritFlyTrigger.seq === lastSpiritFlySeqRef.current
    ) {
      return;
    }
    lastSpiritFlySeqRef.current = hoaThanSpiritFlyTrigger.seq;
    stateRef.current.waypoints = [];
    fishingSessionRef.current.phase = 'idle';
    activeFeedRef.current = null;
    hoaThanCastRef.current.active = false;
    hoaThanIdleAuraRef.current.stillMs = Math.max(
      hoaThanIdleAuraRef.current.stillMs,
      2000
    );
    startHoaThanSpiritFly(
      hoaThanSpiritFlyRef.current,
      hoaThanSpiritRef.current.x,
      hoaThanSpiritRef.current.y,
      performance.now()
    );
  }, [hoaThanSpiritFlyTrigger]);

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
    dirX: number;
    dirY: number;
    waypoints: Point2D[];
    keys: Set<string>;
    clickMarker: { x: number; y: number; until: number } | null;
    aspect: number;
  }>({
    x: GARDEN_SPAWN.x,
    y: GARDEN_SPAWN.y,
    view: config.view,
    dirX: 0,
    dirY: config.view === 'back' ? -1 : 1,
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
    stateRef.current.dirX = 0;
    stateRef.current.dirY = config.view === 'back' ? -1 : 1;
  }, [config.view]);

  useEffect(() => {
    playerCacheRef.current.clear();
  }, [config]);

  const handleCastFishing = () => {
    if (configRef.current.handId !== 'bamboo_rod') return;
    const spot = nearbySpotRef.current;
    if (!spot) return;
    stateRef.current.waypoints = [];
    if (manualActionRef.current) onClearActionRef.current();
    startFishingCast(
      fishingSessionRef.current,
      spot,
      performance.now(),
      fishingStaminaRef.current
    );
  };

  const handlePullFishing = () => {
    pullFishingLine(fishingSessionRef.current, performance.now(), (fish) => {
      onCatchFishRef.current?.(fish);
    });
  };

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

  // Trigger scatter feed animation & animal rush whenever feedEvent increments
  useEffect(() => {
    if (!feedEvent || feedEvent.id === lastFeedEventIdRef.current) return;
    lastFeedEventIdRef.current = feedEvent.id;

    const s = stateRef.current;
    s.waypoints = [];
    const now = performance.now();
    const pileX = Math.max(100, Math.min(GARDEN_W - 110, s.x + 12));
    const pileY = Math.max(190, Math.min(GARDEN_H - 80, s.y + 22));
    const palette =
      feedEvent.group === 'poultry'
        ? ['#FACC15', '#FDE047', '#F59E0B', '#FEF08A']
        : ['#4ADE80', '#86EFAC', '#FACC15', '#A3E635'];

    const particles: FeedParticle[] = [];
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2 + (i % 3) * 0.4;
      const rad = 5 + (i % 5) * 4.5;
      particles.push({
        sx: s.x + 14,
        sy: s.y - 34,
        ex: Math.round(pileX + Math.cos(ang) * rad),
        ey: Math.round(pileY + Math.sin(ang) * (rad * 0.48)),
        delayMs: (i % 6) * 140,
        color: palette[i % palette.length],
      });
    }

    activeFeedRef.current = {
      id: feedEvent.id,
      group: feedEvent.group,
      startNow: now,
      animEndNow: now + 1500,
      pileEndNow: now + 4200,
      pileX,
      pileY,
      particles,
    };

    const targetSet = new Set(feedEvent.targetAnimalIds);
    const animalById = new Map(animalsRef.current.map((a) => [a.id, a]));
    for (const [id, agent] of animalAgentsRef.current.entries()) {
      if (targetSet.has(id)) {
        const idx = Array.from(targetSet).indexOf(id);
        const offsetAng = (idx / Math.max(1, targetSet.size)) * Math.PI * 2;
        const animalMeta = animalById.get(id);
        if (animalMeta?.species === 'duck') {
          const dz = FARM_PASTURE_ZONES.duck;
          agent.tx = Math.max(dz.x1, Math.min(dz.x2, 1825 + Math.cos(offsetAng) * 28));
          agent.ty = Math.max(dz.y1, Math.min(dz.y2, 870 + Math.sin(offsetAng) * 24));
        } else {
          agent.tx = pileX + Math.cos(offsetAng) * 26;
          agent.ty = pileY + Math.sin(offsetAng) * 16;
        }
        agent.rushFeedUntil = now + 4000;
        agent.waitUntil = 0;
      }
    }
  }, [feedEvent]);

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
      } else if (k === ' ') {
        const sess = fishingSessionRef.current;
        if (sess.phase === 'biting') {
          e.preventDefault();
          handlePullFishing();
        } else if (
          (sess.phase === 'idle' || sess.phase === 'caught' || sess.phase === 'escaped') &&
          nearbySpotRef.current &&
          configRef.current.handId === 'bamboo_rod'
        ) {
          e.preventDefault();
          handleCastFishing();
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
    if (!upBufRef.current) {
      upBufRef.current = document.createElement('canvas');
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

    const onOrientation = () => {
      resize();
      window.setTimeout(resize, 120);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', onOrientation);
    window.visualViewport?.addEventListener('resize', resize);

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
        const dirLen = Math.hypot(vx, vy);
        if (dirLen > 0.001) {
          s.dirX = vx / dirLen;
          s.dirY = vy / dirLen;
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

        if (dist > 0.5) {
          s.dirX = dx / dist;
          s.dirY = dy / dist;
        }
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
      const feedState = activeFeedRef.current;
      const isFeedingAnim = Boolean(feedState && now < feedState.animEndNow);

      // Update roaming / eating AI for all animals smoothly
      const currentAnimals = animalsRef.current;
      const agents = animalAgentsRef.current;
      const activeIds = new Set(currentAnimals.map((a) => a.id));
      for (const id of agents.keys()) {
        if (!activeIds.has(id)) agents.delete(id);
      }
      for (const a of currentAnimals) {
        let ag = agents.get(a.id);
        if (!ag) {
          ag = {
            x: a.x,
            y: a.y,
            tx: a.x,
            ty: a.y,
            waitUntil: now + 800 + Math.random() * 2000,
            facingLeft: false,
            rushFeedUntil: 0,
          };
          agents.set(a.id, ag);
        }
        const rushing = ag.rushFeedUntil > now;
        const speed = rushing ? 115 : 26;
        const dx = ag.tx - ag.x;
        const dy = ag.ty - ag.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 3) {
          const step = Math.min(dist, speed * dt);
          ag.x += (dx / dist) * step;
          ag.y += (dy / dist) * step;
          if (Math.abs(dx) > 1) ag.facingLeft = dx < 0;
        } else if (!rushing && now >= ag.waitUntil) {
          const zone = FARM_PASTURE_ZONES[a.species];
          ag.tx = zone.x1 + Math.random() * (zone.x2 - zone.x1);
          ag.ty = zone.y1 + Math.random() * (zone.y2 - zone.y1);
          ag.waitUntil = now + 2200 + Math.random() * 3400;
        }
      }

      const hasRodEquipped = configRef.current.handId === 'bamboo_rod';
      const fishSess = fishingSessionRef.current;
      updateFishingSession(fishSess, now, moving || isFeedingAnim, hasRodEquipped, () => {
        onSpendFishingStaminaRef.current();
      });
      const nearbySpot =
        !moving && !isFeedingAnim && hasRodEquipped
          ? detectFishingSpot('garden', s.x, s.y, s.view, s.dirX, s.dirY)
          : null;
      nearbySpotRef.current = nearbySpot;

      const hudSnap = getFishingHudSnapshot(
        fishSess,
        nearbySpot,
        hasRodEquipped,
        now,
        fishingStaminaRef.current,
        fishingStaminaUpdatedAtRef.current,
        Date.now()
      );
      const hudSig = `${hudSnap.visible}|${hudSnap.phase}|${hudSnap.canCast}|${hudSnap.stamina}|${hudSnap.regenSecLeft}|${hudSnap.cooldownSecLeft}|${hudSnap.caughtFish?.id ?? ''}`;
      if (
        hudSig !== lastHudSyncRef.current.sig ||
        (hudSnap.phase === 'biting' && now - lastHudSyncRef.current.at > 60)
      ) {
        lastHudSyncRef.current = { sig: hudSig, at: now };
        setFishingHud(hudSnap);
      }

      const isFishingWaitPose =
        fishSess.phase === 'casting' ||
        fishSess.phase === 'waiting_shadow' ||
        fishSess.phase === 'shadow_ready' ||
        fishSess.phase === 'nibbling';
      const isFishingBitePose = fishSess.phase === 'biting';

      const hoaCast = hoaThanCastRef.current;
      if (hoaCast.active) {
        const castElapsed = now - hoaCast.startedAt;
        if (hoaCast.tier >= 2) {
          const castLevel: 2 | 3 = hoaCast.tier === 3 ? 3 : 2;
          if (!hoaCast.impactSpawned && castElapsed >= HOA_THAN_LV3_CHARGE_MS) {
            hoaCast.impactSpawned = true;
            playHoaThanFireballLaunchSound(castLevel);
            const spawned = spawnHoaThanFireballs(
              s.x,
              s.y,
              s.dirX,
              s.dirY,
              s.view,
              now,
              castLevel
            );
            hoaThanFireballsRef.current.push(...spawned);
          }
          if (castElapsed >= getHoaThanCastDurationMs(castLevel)) {
            hoaCast.active = false;
          }
        } else {
          if (!hoaCast.impactSpawned && castElapsed >= HOA_THAN_IMPACT_MS) {
            hoaCast.impactSpawned = true;
            playHoaThanBurstSound(1);
            const spots = computeHoaThanMultiSpots(
              s.x,
              s.y,
              s.dirX,
              s.dirY,
              s.view,
              1
            );
            for (const spot of spots) {
              hoaThanFiresRef.current.push({
                id: now + Math.random(),
                x: spot.x,
                y: spot.y,
                level: 1,
                createdAt: now,
                expiresAt: now + 3000,
              });
            }
          }
          if (castElapsed >= getHoaThanCastDurationMs(1)) {
            hoaCast.active = false;
          }
        }
      }
      if (hoaThanFiresRef.current.length > 0) {
        hoaThanFiresRef.current = hoaThanFiresRef.current.filter((f) => f.expiresAt > now);
      }
      const handId = configRef.current.handId;
      if (moving && (handId === 'hoa_than_lv2' || handId === 'hoa_than_lv3')) {
        if (now - lastTrailAtRef.current >= 60) {
          lastTrailAtRef.current = now;
          spawnHoaThanTrailEmber(
            hoaThanTrailRef.current,
            s.x,
            s.y,
            handId === 'hoa_than_lv3' ? 3 : 2,
            s.dirX,
            s.dirY
          );
        }
      }

      const flyRes = updateHoaThanSpiritFly(
        hoaThanSpiritFlyRef.current,
        dt,
        now,
        handId === 'hoa_than_lv3',
        moving ||
          isFeedingAnim ||
          hoaCast.active ||
          isFishingWaitPose ||
          isFishingBitePose ||
          (manualActionRef.current !== null && manualActionRef.current !== 'idle')
      );

      const activeAction: CharacterAction = hoaCast.active
        ? 'hoa_than_cast'
        : flyRes.isRaising
          ? 'hoa_than_spirit_fly'
          : isFeedingAnim
            ? 'feed'
            : moving
              ? 'walk'
              : isFishingBitePose
                ? 'fish_bite'
                : isFishingWaitPose
                  ? 'fish_wait'
                  : manualActionRef.current ?? 'idle';

      const isStandingStill =
        !moving && activeAction !== 'hoa_than_cast' && activeAction !== 'jump';
      const scepterAuraLevel: 2 | 3 = handId === 'hoa_than_lv3' ? 3 : 2;
      const lv3IdleAlpha = updateHoaThanIdleAura(
        hoaThanIdleAuraRef.current,
        dt,
        handId === 'hoa_than_lv2' || handId === 'hoa_than_lv3',
        !moving && (isStandingStill || flyRes.isLevitating)
      );
      updateHoaThanSpirit(
        hoaThanSpiritRef.current,
        dt,
        s.x,
        s.y,
        s.view,
        handId === 'hoa_than_lv3',
        isStandingStill,
        {
          active: flyRes.isLevitating,
          mergeProgress: flyRes.mergeProgress,
          liftY: flyRes.liftY,
        }
      );

      const curPetId = equippedPetIdRef.current;
      if (curPetId) {
        const snapNow = lastPetIdRef.current !== curPetId;
        updatePetFollower(
          petStateRef.current,
          dt,
          s.x,
          s.y,
          s.dirX,
          moving,
          snapNow
        );
      }
      lastPetIdRef.current = curPetId;

      const z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoomRef.current));
      const baseViewH =
        s.aspect < 1
          ? Math.min(
              920,
              Math.round(GARDEN_BASE_VIEW_H / Math.max(0.78, s.aspect * 1.02))
            )
          : GARDEN_BASE_VIEW_H;
      const rawViewH = baseViewH / z;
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

      const bufW = Math.max(1, Math.ceil(cam.viewW) + 2);
      const bufH = Math.max(1, Math.ceil(cam.viewH) + 2);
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

        // Draw scattered food particles in front of player when feeding livestock/poultry
        if (feedState && now < feedState.pileEndNow) {
          const elapsed = now - feedState.startNow;
          const fadeOut =
            now > feedState.pileEndNow - 600
              ? Math.max(0, (feedState.pileEndNow - now) / 600)
              : 1;
          vCtx.save();
          vCtx.globalAlpha = fadeOut;
          for (const p of feedState.particles) {
            const pt = elapsed - p.delayMs;
            if (pt < 0) continue;
            const dur = 380;
            const prog = Math.min(1, pt / dur);
            const arc = Math.sin(prog * Math.PI) * 18;
            const px = Math.round(p.sx + (p.ex - p.sx) * prog);
            const py = Math.round(p.sy + (p.ey - p.sy) * prog - arc);
            vCtx.fillStyle = '#3F2718';
            vCtx.fillRect(px - 1, py - 1, 5, 4);
            vCtx.fillStyle = p.color;
            vCtx.fillRect(px, py, 3, 2);
          }
          vCtx.restore();
        } else if (feedState && now >= feedState.pileEndNow) {
          activeFeedRef.current = null;
        }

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

        const hideHandDuringFishing =
          fishSess.phase === 'casting' ||
          fishSess.phase === 'waiting_shadow' ||
          fishSess.phase === 'shadow_ready' ||
          fishSess.phase === 'nibbling' ||
          fishSess.phase === 'biting' ||
          fishSess.phase === 'caught';

        const castElapsedNow = hoaCast.active ? now - hoaCast.startedAt : undefined;
        const castFrameInfo = hoaCast.active
          ? computeHoaThanCastFrame(castElapsedNow!, hoaCast.tier)
          : null;

        // Cached player frame
        const pFrame =
          activeAction === 'hoa_than_cast' && castFrameInfo
            ? castFrameInfo.pFrame
            : activeAction === 'walk'
              ? Math.floor(((tick % 640) / 640) * 6)
              : activeAction === 'fish_bite'
                ? Math.floor(tick / 120) % 2
                : activeAction === 'feed'
                  ? Math.floor(((tick % 480) / 480) * 4)
                  : activeAction === 'wave'
                    ? Math.floor(((tick % 942) / 942) * 4)
                    : activeAction === 'jump'
                      ? Math.floor(((tick % 680) / 680) * 5)
                      : activeAction === 'cry'
                        ? Math.floor(((tick % 840) / 840) * 4)
                        : Math.floor(tick / 350) % 2;
        const pSampleTick =
          activeAction === 'hoa_than_cast' && castFrameInfo
            ? castFrameInfo.pSampleTick
            : activeAction === 'walk'
              ? pFrame * 107 + 30
              : activeAction === 'fish_bite'
                ? pFrame * 120 + 20
                : activeAction === 'feed'
                  ? pFrame * 120 + 20
                  : activeAction === 'wave'
                    ? pFrame * 235 + 40
                    : activeAction === 'jump'
                      ? pFrame * 136 + 20
                      : activeAction === 'cry'
                        ? pFrame * 210 + 20
                        : pFrame * 650 + 20;
        const hideShadow = flyRes.liftY > 0.5;
        const pKey = `${s.view}|${activeAction}|${hideHandDuringFishing ? 1 : 0}|${hideShadow ? 1 : 0}|${pFrame}`;
        let playerFrameCanvas = playerCacheRef.current.get(pKey);
        if (!playerFrameCanvas) {
          playerFrameCanvas = document.createElement('canvas');
          renderBase2ToCanvas(
            playerFrameCanvas,
            { ...configRef.current, view: s.view },
            1,
            {
              action: activeAction,
              tick: pSampleTick,
              hideHandItem: hideHandDuringFishing,
              skipEffects: true,
              hideShadow,
            }
          );
          playerCacheRef.current.set(pKey, playerFrameCanvas);
        }

        // Y-sort farm buildings, stations, animals, 30 pots, and player cleanly
        const pots = gardenPotsRef.current;
        const plants = gardenPlantsRef.current;
        const wallClockNow = Date.now();
        const hovered = hoverHitRef.current;
        const hoveredBuilding = hoverBuildingRef.current;
        const hoveredStation = hoverStationRef.current;
        const hoveredAnimalId = hoverAnimalIdRef.current;
        const stStock = stationStockRef.current;

        hoaThanTrailRef.current = updateAndDrawHoaThanTrail(
          vCtx,
          hoaThanTrailRef.current,
          dt
        );

        type Entry =
          | { kind: 'pot'; groundY: number; slotIndex: number }
          | { kind: 'building'; groundY: number; buildingId: FarmBuildingId }
          | { kind: 'station'; groundY: number; stationId: FarmStationId }
          | { kind: 'animal'; groundY: number; animal: FarmAnimalState; agent: AnimalAgent }
          | { kind: 'fire'; groundY: number; fire: HoaThanGroundFire }
          | { kind: 'pet'; groundY: number; petId: PetId }
          | { kind: 'player'; groundY: number };

        const entries: Entry[] = [
          { kind: 'player', groundY: s.y },
          { kind: 'building', groundY: FARM_BUILDINGS.kitchen.groundY, buildingId: 'kitchen' },
          { kind: 'building', groundY: FARM_BUILDINGS.warehouse.groundY, buildingId: 'warehouse' },
          { kind: 'building', groundY: FARM_BUILDINGS.bus_shop.groundY, buildingId: 'bus_shop' },
          { kind: 'station', groundY: FARM_STATIONS.egg_nest_1.groundY, stationId: 'egg_nest_1' },
          { kind: 'station', groundY: FARM_STATIONS.egg_nest_2.groundY, stationId: 'egg_nest_2' },
          { kind: 'station', groundY: FARM_STATIONS.feather_tray.groundY, stationId: 'feather_tray' },
          { kind: 'station', groundY: FARM_STATIONS.meat_freezer.groundY, stationId: 'meat_freezer' },
          { kind: 'station', groundY: FARM_STATIONS.milk_fridge.groundY, stationId: 'milk_fridge' },
        ];
        if (curPetId) {
          entries.push({
            kind: 'pet',
            groundY: petStateRef.current.y,
            petId: curPetId,
          });
        }
        for (const f of hoaThanFiresRef.current) {
          entries.push({ kind: 'fire', groundY: f.y, fire: f });
        }
        for (const animal of currentAnimals) {
          const agent = agents.get(animal.id);
          if (agent) {
            entries.push({ kind: 'animal', groundY: agent.y, animal, agent });
          }
        }
        for (const slot of GARDEN_SLOTS) {
          entries.push({
            kind: 'pot',
            groundY: slot.baseY,
            slotIndex: slot.slotIndex,
          });
        }
        entries.sort((a, b) => a.groundY - b.groundY);

        for (const entry of entries) {
          if (entry.kind === 'fire') {
            drawHoaThanGroundFire(vCtx, entry.fire, now, tick);
          } else if (entry.kind === 'pet') {
            drawPetFollower(vCtx, entry.petId, petStateRef.current, tick);
          } else if (entry.kind === 'player') {
            const liveConfig = { ...configRef.current, view: s.view };
            const charLift = Math.round(flyRes.liftY);
            if (lv3IdleAlpha > 0.03) {
              drawHoaThanLv3GroundCircle(
                vCtx,
                s.x,
                s.y,
                tick,
                lv3IdleAlpha,
                'back',
                scepterAuraLevel
              );
            }
            if (flyRes.liftY > 0.5) {
              drawHoaThanGroundShadow(vCtx, s.x, s.y, flyRes.liftY);
            }
            if (flyRes.mistAlpha > 0.04) {
              drawHoaThanSpiritMistAura(
                vCtx,
                s.x,
                s.y,
                flyRes.liftY,
                tick,
                flyRes.mistAlpha,
                'back'
              );
            }
            if (flyRes.liftY > 0.8) {
              drawHoaThanSpiritFirePedestal(
                vCtx,
                s.x,
                s.y,
                flyRes.liftY,
                tick,
                'back'
              );
            }
            if (fishSess.phase === 'biting' && fishSess.spot) {
              const leanAngle = fishSess.spot.dirX >= 0 ? -0.075 : 0.075;
              vCtx.save();
              vCtx.translate(Math.round(s.x), Math.round(s.y - charLift));
              vCtx.rotate(leanAngle);
              vCtx.drawImage(
                playerFrameCanvas,
                -BASE2_CENTER_X,
                -(98 + BASE2_TOP_PAD) - 1
              );
              drawPremiumAvatarEffects(
                vCtx,
                liveConfig,
                -BASE2_CENTER_X,
                -(98 + BASE2_TOP_PAD) - 1,
                tick,
                1,
                activeAction,
                castElapsedNow
              );
              vCtx.restore();
            } else {
              const drawX = Math.round(s.x - BASE2_CENTER_X);
              const drawY = Math.round(s.y - charLift - (98 + BASE2_TOP_PAD));
              vCtx.drawImage(playerFrameCanvas, drawX, drawY);
              drawPremiumAvatarEffects(
                vCtx,
                liveConfig,
                drawX,
                drawY,
                tick,
                1,
                activeAction,
                castElapsedNow
              );
            }
            if (flyRes.liftY > 0.8) {
              drawHoaThanSpiritFirePedestal(
                vCtx,
                s.x,
                s.y,
                flyRes.liftY,
                tick,
                'front'
              );
            }
            if (flyRes.mistAlpha > 0.04) {
              drawHoaThanSpiritMistAura(
                vCtx,
                s.x,
                s.y,
                flyRes.liftY,
                tick,
                flyRes.mistAlpha,
                'front'
              );
            }
            if (lv3IdleAlpha > 0.03) {
              drawHoaThanLv3GroundCircle(
                vCtx,
                s.x,
                s.y,
                tick,
                lv3IdleAlpha,
                'front',
                scepterAuraLevel
              );
            }
            if (hoaThanSpiritRef.current.alpha > 0.04) {
              drawHoaThanLv3Spirit(vCtx, hoaThanSpiritRef.current, tick);
            }
          } else if (entry.kind === 'station') {
            drawFarmStation(
              vCtx,
              entry.stationId,
              stStock[entry.stationId] ?? 0,
              hoveredStation === entry.stationId,
              tick
            );
          } else if (entry.kind === 'animal') {
            const { animal, agent } = entry;
            const movingAnimal = Math.hypot(agent.tx - agent.x, agent.ty - agent.y) > 3;
            const walkFrame = movingAnimal
              ? (Math.floor(tick / 170) % 2 === 0 ? 1 : 2)
              : 0;
            const sprite = getLivestockSprite(animal.species, animal.stage, walkFrame);
            const bounds = getLivestockBounds(animal.species, animal.stage);
            const dx = Math.round(agent.x - bounds.w / 2);
            const dy = Math.round(agent.y - bounds.footY);

            vCtx.save();
            vCtx.imageSmoothingEnabled = false;
            if (hoveredAnimalId === animal.id) {
              vCtx.strokeStyle = 'rgba(250, 204, 21, 0.9)';
              vCtx.lineWidth = 2;
              vCtx.beginPath();
              vCtx.ellipse(agent.x, agent.y - 2, bounds.w * 0.42, 7, 0, 0, Math.PI * 2);
              vCtx.stroke();
            }
            if (agent.facingLeft) {
              vCtx.translate(Math.round(agent.x * 2), 0);
              vCtx.scale(-1, 1);
              vCtx.drawImage(sprite, Math.round(agent.x - bounds.w / 2), dy);
            } else {
              vCtx.drawImage(sprite, dx, dy);
            }
            vCtx.restore();

            drawLivestockStatusIcon(
              vCtx,
              Math.round(agent.x),
              dy,
              animal.isSick,
              animal.hungerRemainingMs <= 0,
              tick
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
              const readyCnt = kitchenReadyCountRef.current;
              if (readyCnt > 0) {
                const bob = Math.round(Math.sin(tick * 0.006) * 2);
                const bx = Math.round(bSpec.x + bSpec.w / 2);
                const by = Math.max(18, bSpec.y + 8 + bob);
                vCtx.save();
                vCtx.fillStyle = '#059669';
                vCtx.strokeStyle = '#FFFFFF';
                vCtx.lineWidth = 2;
                const w = 66;
                const h = 18;
                vCtx.beginPath();
                vCtx.roundRect(bx - w / 2, by - h / 2, w, h, 7);
                vCtx.fill();
                vCtx.stroke();
                vCtx.font = 'bold 10px "Plus Jakarta Sans", Arial, sans-serif';
                vCtx.fillStyle = '#FFFFFF';
                vCtx.textAlign = 'center';
                vCtx.textBaseline = 'middle';
                vCtx.fillText(`+${readyCnt} Xong!`, bx, by + 0.5);
                vCtx.restore();
              }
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
              const plantMeta = PLANT_BY_ID[planted.plantId];
              const effectiveGrowMs = getEffectiveGrowMs(plantMeta.growMs, potId);
              const elapsed = Math.max(0, wallClockNow - planted.plantedAt);
              const isMature = elapsed >= effectiveGrowMs;
              const plantCanvas = isMature
                ? getMaturePlantSprite(planted.plantId)
                : getSproutSprite(elapsed < effectiveGrowMs * 0.5 ? 'baby' : 'mid');
              const potRect = getPotDrawRect(potId);
              const soilScreenY = drawY + potRect.soilY;
              const px = Math.round(slot.cx - PLANT_SPRITE_W / 2);
              const py = Math.round(soilScreenY - PLANT_SOIL_Y);
              vCtx.drawImage(plantCanvas, px, py);

              if (isMature) {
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

        hoaThanFireballsRef.current = updateAndDrawHoaThanFireballs(
          vCtx,
          hoaThanFireballsRef.current,
          now,
          tick,
          (fb) => {
            if (now - fireballBurstStampRef.current > 250) {
              fireballBurstStampRef.current = now;
              playHoaThanBurstSound(fb.level);
            }
            hoaThanFiresRef.current.push({
              id: now + Math.random(),
              x: fb.tx,
              y: fb.ty,
              level: fb.level,
              createdAt: now,
              expiresAt: now + (fb.level === 3 ? 6000 : 5000),
            });
          }
        );

        drawActiveFishingWorld(vCtx, fishSess, s.x, s.y, s.view, now, tick);

        vCtx.restore();

        const subOffX = cam.camX - ixCamX;
        const subOffY = cam.camY - ixCamY;
        blitViewportSmooth(
          dispCtx,
          canvas.width,
          canvas.height,
          viewBuf,
          subOffX,
          subOffY,
          cam.viewW,
          cam.viewH,
          upBufRef.current!
        );
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', onOrientation);
      window.visualViewport?.removeEventListener('resize', resize);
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

    const findHoveredAnimalId = (wx: number, wy: number): string | null => {
      const sorted = [...animalsRef.current].sort((a, b) => {
        const ay = animalAgentsRef.current.get(a.id)?.y ?? a.y;
        const by = animalAgentsRef.current.get(b.id)?.y ?? b.y;
        return by - ay;
      });
      for (const a of sorted) {
        const ag = animalAgentsRef.current.get(a.id);
        const ax = ag ? ag.x : a.x;
        const ay = ag ? ag.y : a.y;
        const b = getLivestockBounds(a.species, a.stage);
        if (
          wx >= ax - b.w / 2 - 6 &&
          wx <= ax + b.w / 2 + 6 &&
          wy >= ay - b.footY - 12 &&
          wy <= ay + 8
        ) {
          return a.id;
        }
      }
      return null;
    };

    const { wx, wy } = pointerToWorld(e.clientX, e.clientY);

    // 1. Click any animal anywhere on the farm -> open animal quick-action panel immediately
    const hitAnimalId = findHoveredAnimalId(wx, wy);
    if (hitAnimalId) {
      onClearSlotSelectionRef.current();
      onInteractAnimalRef.current(hitAnimalId);
      return;
    }

    // 2. Click pot/plant
    const hit = hitTestGardenPot(wx, wy);
    if (hit) {
      const slot = GARDEN_SLOTS[hit.slotIndex];
      const anchor = worldToScreen(slot.cx, slot.baseY - POT_WORLD_H + 8);
      onInteractSlotRef.current(hit.slotIndex, hit.zone, anchor);
      return;
    }

    // 3. Click Farm Station (Egg Nest 1/2, Meat Freezer, Milk Fridge)
    const stationHit = hitTestFarmStation(wx, wy);
    if (stationHit) {
      onClearSlotSelectionRef.current();
      const s = stateRef.current;
      const { target, waypoints } = findGardenPath(
        s.x,
        s.y,
        stationHit.interactSpot.x,
        stationHit.interactSpot.y
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 800 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      onInteractStationRef.current(stationHit.id);
      return;
    }

    // 4. Click Farm Building (Kitchen, Warehouse, Mobile Bus)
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

    let hitAnimal: string | null = null;
    if (!hit) {
      const sorted = [...animalsRef.current].sort((a, b) => {
        const ay = animalAgentsRef.current.get(a.id)?.y ?? a.y;
        const by = animalAgentsRef.current.get(b.id)?.y ?? b.y;
        return by - ay;
      });
      for (const a of sorted) {
        const ag = animalAgentsRef.current.get(a.id);
        const ax = ag ? ag.x : a.x;
        const ay = ag ? ag.y : a.y;
        const b = getLivestockBounds(a.species, a.stage);
        if (
          wx >= ax - b.w / 2 - 6 &&
          wx <= ax + b.w / 2 + 6 &&
          wy >= ay - b.footY - 12 &&
          wy <= ay + 8
        ) {
          hitAnimal = a.id;
          break;
        }
      }
    }
    hoverAnimalIdRef.current = hitAnimal;

    const stationHit = hit || hitAnimal ? null : hitTestFarmStation(wx, wy);
    hoverStationRef.current = stationHit ? stationHit.id : null;

    const buildingHit =
      hit || hitAnimal || stationHit ? null : hitTestFarmBuilding(wx, wy);
    hoverBuildingRef.current = buildingHit ? buildingHit.id : null;

    if (canvasRef.current) {
      canvasRef.current.style.cursor =
        hit || hitAnimal || stationHit || buildingHit ? 'pointer' : 'default';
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
    <>
      <canvas
        ref={canvasRef}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="block w-full h-full touch-none"
      />
      <FishingHudControl
        hud={fishingHud}
        onCast={handleCastFishing}
        onPull={handlePullFishing}
      />
    </>
  );
};
