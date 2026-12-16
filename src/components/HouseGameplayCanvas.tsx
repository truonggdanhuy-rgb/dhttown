import React, { useEffect, useRef } from 'react';
import { FURNITURE_CATALOG } from '../data/catalog';
import { getMountSpeedMultiplier } from '../data/mountCatalog';
import { BASE2_CENTER_X, BASE2_TOP_PAD, renderBase2ToCanvas } from '../engine/base2Renderer';
import { getFurnitureSprite } from '../engine/furnitureRenderer';
import {
  createMountVfxController,
  drawMountGroundVfx,
  getMountFlightLeanAngle,
  getMountWorldTransform,
  MountVfxController,
  updateMountVfxController,
} from '../engine/mountEffects';
import { isActionSuspendingHandItem } from '../engine/mountRenderer';
import { drawPremiumAvatarEffects } from '../engine/premiumEffects';
import {
  BASE_WORLD_H,
  buildHouseLayout,
  buildPathToClick,
  canStackOnParent,
  getRoomIdAt,
  HOUSE_CELL_H,
  HOUSE_CELL_W,
  HouseLayout,
  isPointWalkable,
  Point2D,
  resolveAllPlacedItems,
  ResolvedItemPos,
  RoomId,
  screenPosToPlacementTarget,
} from '../engine/houseWorld';
import {
  BakedOrthogonalHouse,
  buildOrthogonalPixelHouse,
  drawPixelTargetRing,
  releaseOrthogonalPixelHouse,
} from '../engine/pixelHouseRenderer';
import {
  blitViewportSmooth,
  getEffectiveDpr,
  getEffectiveHouseHdScale,
  getPlayerSpriteCacheLimit,
  getTargetFrameIntervalMs,
  isLowQualityMode,
  notifyMapTransitionWarmup,
  releaseCanvasMemory,
  reportFrameRenderDuration,
  shouldUseSmoothBlit,
  subscribePerformanceMode,
} from '../engine/performanceSettings';
import {
  playHoaThanBurstSound,
  playHoaThanFireballLaunchSound,
} from '../engine/miningAudio';
import { PetId } from '../data/petCatalog';
import {
  createPetFollowerState,
  drawPetFollower,
  PetFollowerState,
  updatePetFollower,
} from '../engine/petRenderer';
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
import {
  isAkatsukiFullSetEquipped,
  isPhucThanFullSetEquipped,
  isThuongQuanFullSetEquipped,
} from '../engine/unifiedOutfitEngine';
import {
  computeThuongQuanCastFrame,
  drawThuongQuanCourtDesk,
  drawThuongQuanFloorAndBackBailiffs,
  drawThuongQuanFrontBailiffs,
  drawThuongQuanScrollAndTally,
  THUONG_QUAN_CAST_DURATION_MS,
  ThuongQuanCastState,
} from '../engine/thuongQuanVfx';
import {
  computePhucThanCastFrame,
  drawPhucThanBackEffects,
  drawPhucThanFrontEffects,
  PHUC_THAN_CAST_DURATION_MS,
  PhucThanCastState,
} from '../engine/phucThanVfx';
import {
  AKATSUKI_CAST_DURATION_MS,
  AkatsukiCastState,
  computeAkatsukiCastFrame,
  drawAkatsukiBackEffects,
  drawAkatsukiFrontEffects,
} from '../engine/akatsukiVfx';
import {
  computeRitaEscanorCastFrame,
  drawRitaEscanorBackEffects,
  drawRitaEscanorFrontEffects,
  getRitaEscanorCastDurationMs,
  RitaEscanorCastState,
} from '../engine/ritaEscanorVfx';
import {
  drawAllOverheadNameplatesOnScreen,
  getAvatarNameplateOffsetY,
  NameplateDrawItem,
} from '../engine/playerNameplateRenderer';
import {
  AvatarConfig,
  CharacterAction,
  FurnitureCatalogItem,
  HouseThemeMap,
  PlacedFurnitureItem,
} from '../types/avatar';

interface HouseGameplayCanvasProps {
  config: AvatarConfig;
  manualAction: CharacterAction | null;
  onClearManualAction: () => void;
  houseThemes: HouseThemeMap;
  onActiveRoomChange: (roomId: RoomId) => void;
  placedItems: PlacedFurnitureItem[];
  isEditMode: boolean;
  selectedInstanceId: string | null;
  onSelectInstance: (instanceId: string | null) => void;
  onMoveInstance: (
    instanceId: string,
    roomId: RoomId,
    rx: number,
    ry: number,
    supportInstanceId?: string
  ) => void;
  sittingInstanceId: string | null;
  onSitOnChair: (instanceId: string | null) => void;
  zoom: number;
  onZoomChange: (nextZoom: number) => void;
  hoaThanCastTrigger?: { seq: number; tier: 1 | 2 | 3 } | null;
  hoaThanSpiritFlyTrigger?: { seq: number } | null;
  thuongQuanCastTrigger?: { seq: number } | null;
  phucThanCastTrigger?: { seq: number } | null;
  akatsukiCastTrigger?: { seq: number } | null;
  ritaEscanorCastTrigger?: { seq: number; tier: 1 | 2 | 3 } | null;
  equippedPetId?: PetId | null;
  characterName?: string;
}

const CATALOG_MAP = new Map<string, FurnitureCatalogItem>(
  FURNITURE_CATALOG.map((c) => [c.id, c])
);

function drawSelectionHighlight(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const rx = Math.round(x) - 2;
  const ry = Math.round(y) - 2;
  const rw = w + 4;
  const rh = h + 4;

  ctx.fillStyle = 'rgba(250, 204, 21, 0.14)';
  ctx.fillRect(rx, ry, rw, rh);

  ctx.fillStyle = '#F59E0B';
  for (let px = rx; px < rx + rw; px += 4) {
    ctx.fillRect(px, ry, Math.min(2, rx + rw - px), 1);
    ctx.fillRect(px, ry + rh - 1, Math.min(2, rx + rw - px), 1);
  }
  for (let py = ry; py < ry + rh; py += 4) {
    ctx.fillRect(rx, py, 1, Math.min(2, ry + rh - py));
    ctx.fillRect(rx + rw - 1, py, 1, Math.min(2, ry + rh - py));
  }

  ctx.fillStyle = '#FFFFFF';
  for (const [cx, cy] of [
    [rx - 1, ry - 1],
    [rx + rw - 2, ry - 1],
    [rx - 1, ry + rh - 2],
    [rx + rw - 2, ry + rh - 2],
  ]) {
    ctx.fillRect(cx, cy, 3, 3);
  }
}

export const HouseGameplayCanvas: React.FC<HouseGameplayCanvasProps> = ({
  config,
  manualAction,
  onClearManualAction,
  houseThemes,
  onActiveRoomChange,
  placedItems,
  isEditMode,
  selectedInstanceId,
  onSelectInstance,
  onMoveInstance,
  sittingInstanceId,
  onSitOnChair,
  zoom,
  onZoomChange,
  hoaThanCastTrigger = null,
  hoaThanSpiritFlyTrigger = null,
  thuongQuanCastTrigger = null,
  phucThanCastTrigger = null,
  akatsukiCastTrigger = null,
  ritaEscanorCastTrigger = null,
  equippedPetId = null,
  characterName = 'Nhân vật',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const worldBufRef = useRef<HTMLCanvasElement | null>(null);
  const upBufRef = useRef<HTMLCanvasElement | null>(null);
  const playerCacheRef = useRef<Map<string, HTMLCanvasElement>>(new Map());

  const configRef = useRef(config);
  configRef.current = config;
  const characterNameRef = useRef(characterName);
  characterNameRef.current = characterName;
  const manualActionRef = useRef(manualAction);
  manualActionRef.current = manualAction;
  const themesRef = useRef(houseThemes);
  themesRef.current = houseThemes;
  const onClearActionRef = useRef(onClearManualAction);
  onClearActionRef.current = onClearManualAction;
  const onRoomChangeRef = useRef(onActiveRoomChange);
  onRoomChangeRef.current = onActiveRoomChange;

  const placedItemsRef = useRef(placedItems);
  placedItemsRef.current = placedItems;
  const isEditModeRef = useRef(isEditMode);
  isEditModeRef.current = isEditMode;
  const selectedIdRef = useRef(selectedInstanceId);
  selectedIdRef.current = selectedInstanceId;
  const onSelectRef = useRef(onSelectInstance);
  onSelectRef.current = onSelectInstance;
  const onMoveRef = useRef(onMoveInstance);
  onMoveRef.current = onMoveInstance;
  const sittingIdRef = useRef(sittingInstanceId);
  sittingIdRef.current = sittingInstanceId;
  const onSitRef = useRef(onSitOnChair);
  onSitRef.current = onSitOnChair;
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const onZoomChangeRef = useRef(onZoomChange);
  onZoomChangeRef.current = onZoomChange;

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
  const thuongQuanCastRef = useRef<ThuongQuanCastState>({
    active: false,
    startedAt: 0,
    slamTriggered: false,
  });
  const phucThanCastRef = useRef<PhucThanCastState>({
    active: false,
    startedAt: 0,
  });
  const akatsukiCastRef = useRef<AkatsukiCastState>({
    active: false,
    startedAt: 0,
  });
  const ritaEscanorCastRef = useRef<RitaEscanorCastState>({
    active: false,
    startedAt: 0,
    tier: 1,
  });
  const mountVfxRef = useRef<MountVfxController>(createMountVfxController());
  const lastCastSeqRef = useRef<number>(hoaThanCastTrigger?.seq ?? 0);
  const lastSpiritFlySeqRef = useRef<number>(hoaThanSpiritFlyTrigger?.seq ?? 0);
  const lastThuongQuanSeqRef = useRef<number>(thuongQuanCastTrigger?.seq ?? 0);
  const lastPhucThanSeqRef = useRef<number>(phucThanCastTrigger?.seq ?? 0);
  const lastAkatsukiSeqRef = useRef<number>(akatsukiCastTrigger?.seq ?? 0);
  const lastRitaEscanorSeqRef = useRef<number>(ritaEscanorCastTrigger?.seq ?? 0);
  const equippedPetIdRef = useRef<PetId | null>(equippedPetId);
  equippedPetIdRef.current = equippedPetId;
  const petStateRef = useRef<PetFollowerState>(createPetFollowerState());
  const lastPetIdRef = useRef<PetId | null>(null);

  useEffect(() => {
    if (!manualAction || manualAction === 'idle') return;
    if (sittingIdRef.current) {
      onSitRef.current(null);
    }
    pendingSitChairRef.current = null;
    stateRef.current.waypoints = [];
    hoaThanCastRef.current.active = false;
    hoaThanSpiritFlyRef.current.active = false;
    thuongQuanCastRef.current.active = false;
    phucThanCastRef.current.active = false;
    akatsukiCastRef.current.active = false;
    ritaEscanorCastRef.current.active = false;
  }, [manualAction]);

  useEffect(() => {
    if (!hoaThanCastTrigger || hoaThanCastTrigger.seq === lastCastSeqRef.current) return;
    lastCastSeqRef.current = hoaThanCastTrigger.seq;
    if (sittingIdRef.current) {
      onSitRef.current(null);
    }
    pendingSitChairRef.current = null;
    stateRef.current.waypoints = [];
    hoaThanSpiritFlyRef.current.active = false;
    thuongQuanCastRef.current.active = false;
    phucThanCastRef.current.active = false;
    akatsukiCastRef.current.active = false;
    ritaEscanorCastRef.current.active = false;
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
    if (sittingIdRef.current) {
      onSitRef.current(null);
    }
    pendingSitChairRef.current = null;
    stateRef.current.waypoints = [];
    hoaThanCastRef.current.active = false;
    thuongQuanCastRef.current.active = false;
    phucThanCastRef.current.active = false;
    akatsukiCastRef.current.active = false;
    ritaEscanorCastRef.current.active = false;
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

  useEffect(() => {
    if (
      !thuongQuanCastTrigger ||
      thuongQuanCastTrigger.seq === lastThuongQuanSeqRef.current
    ) {
      return;
    }
    lastThuongQuanSeqRef.current = thuongQuanCastTrigger.seq;
    if (sittingIdRef.current) {
      onSitRef.current(null);
    }
    pendingSitChairRef.current = null;
    stateRef.current.waypoints = [];
    hoaThanCastRef.current.active = false;
    hoaThanSpiritFlyRef.current.active = false;
    phucThanCastRef.current.active = false;
    akatsukiCastRef.current.active = false;
    ritaEscanorCastRef.current.active = false;
    thuongQuanCastRef.current = {
      active: true,
      startedAt: performance.now(),
      slamTriggered: false,
    };
  }, [thuongQuanCastTrigger]);

  useEffect(() => {
    if (
      !phucThanCastTrigger ||
      phucThanCastTrigger.seq === lastPhucThanSeqRef.current
    ) {
      return;
    }
    lastPhucThanSeqRef.current = phucThanCastTrigger.seq;
    if (sittingIdRef.current) {
      onSitRef.current(null);
    }
    pendingSitChairRef.current = null;
    stateRef.current.waypoints = [];
    hoaThanCastRef.current.active = false;
    hoaThanSpiritFlyRef.current.active = false;
    thuongQuanCastRef.current.active = false;
    akatsukiCastRef.current.active = false;
    ritaEscanorCastRef.current.active = false;
    phucThanCastRef.current = {
      active: true,
      startedAt: performance.now(),
    };
  }, [phucThanCastTrigger]);

  useEffect(() => {
    if (
      !akatsukiCastTrigger ||
      akatsukiCastTrigger.seq === lastAkatsukiSeqRef.current
    ) {
      return;
    }
    lastAkatsukiSeqRef.current = akatsukiCastTrigger.seq;
    if (sittingIdRef.current) {
      onSitRef.current(null);
    }
    pendingSitChairRef.current = null;
    stateRef.current.waypoints = [];
    hoaThanCastRef.current.active = false;
    hoaThanSpiritFlyRef.current.active = false;
    thuongQuanCastRef.current.active = false;
    phucThanCastRef.current.active = false;
    ritaEscanorCastRef.current.active = false;
    akatsukiCastRef.current = {
      active: true,
      startedAt: performance.now(),
    };
  }, [akatsukiCastTrigger]);

  useEffect(() => {
    if (
      !ritaEscanorCastTrigger ||
      ritaEscanorCastTrigger.seq === lastRitaEscanorSeqRef.current
    ) {
      return;
    }
    lastRitaEscanorSeqRef.current = ritaEscanorCastTrigger.seq;
    if (sittingIdRef.current) {
      onSitRef.current(null);
    }
    pendingSitChairRef.current = null;
    stateRef.current.waypoints = [];
    hoaThanCastRef.current.active = false;
    hoaThanSpiritFlyRef.current.active = false;
    thuongQuanCastRef.current.active = false;
    phucThanCastRef.current.active = false;
    akatsukiCastRef.current.active = false;
    ritaEscanorCastRef.current = {
      active: true,
      startedAt: performance.now(),
      tier: ritaEscanorCastTrigger.tier,
    };
  }, [ritaEscanorCastTrigger]);

  useEffect(() => {
    playerCacheRef.current.clear();
  }, [config]);

  const dragRef = useRef<{
    instanceId: string;
    meta: FurnitureCatalogItem;
    offsetX: number;
    offsetY: number;
  } | null>(null);
  const panRef = useRef<{
    lastClientX: number;
    lastClientY: number;
  } | null>(null);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(
    new Map()
  );
  const pinchRef = useRef<{
    startDist: number;
    startZoom: number;
    lastMidX: number;
    lastMidY: number;
  } | null>(null);
  const pendingSitChairRef = useRef<string | null>(null);

  const bakedRef = useRef<{
    themes: HouseThemeMap;
    bufW: number;
    bufH: number;
    baked: BakedOrthogonalHouse;
  } | null>(null);

  const initLayout = buildHouseLayout(1138, BASE_WORLD_H);
  const initLiving = initLayout.rooms.find((r) => r.id === 'living')!;

  const stateRef = useRef<{
    x: number;
    y: number;
    initializedPos: boolean;
    view: AvatarConfig['view'];
    waypoints: Point2D[];
    keys: Set<string>;
    lastRoomId: RoomId;
    clickMarker: { x: number; y: number; until: number } | null;
    bufW: number;
    bufH: number;
    aspect: number;
    layout: HouseLayout;
  }>({
    x: Math.round((initLiving.x1 + initLiving.x2) * 0.45),
    y: Math.round((initLiving.floorTopY + initLiving.floorBottomY) * 0.55),
    initializedPos: false,
    view: config.view,
    waypoints: [],
    keys: new Set<string>(),
    lastRoomId: 'living',
    clickMarker: null,
    bufW: 1138,
    bufH: BASE_WORLD_H,
    aspect: 16 / 9,
    layout: initLayout,
  });

  const camRef = useRef({
    focusX: stateRef.current.x,
    focusY: stateRef.current.y - 24,
    camX: 0,
    camY: 0,
    viewW: 1138,
    viewH: BASE_WORLD_H,
  });

  useEffect(() => {
    stateRef.current.view = config.view;
  }, [config.view]);

  useEffect(() => {
    if (isEditMode) {
      pendingSitChairRef.current = null;
      if (sittingIdRef.current) {
        onSitRef.current(null);
      }
      stateRef.current.waypoints = [];
    } else {
      dragRef.current = null;
      panRef.current = null;
    }
  }, [isEditMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        ['INPUT', 'TEXTAREA'].includes(
          (e.target as HTMLElement | null)?.tagName ?? ''
        )
      ) {
        return;
      }
      if (isEditModeRef.current) return;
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
        if (sittingIdRef.current) {
          onSitRef.current(null);
          stateRef.current.y += 4;
        }
        pendingSitChairRef.current = null;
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
    notifyMapTransitionWarmup(2600);
    if (!worldBufRef.current) {
      worldBufRef.current = document.createElement('canvas');
    }
    if (!upBufRef.current) {
      upBufRef.current = document.createElement('canvas');
    }

    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const resize = () => {
      const vw = Math.max(320, window.innerWidth);
      const vh = Math.max(200, window.innerHeight);
      const dpr = getEffectiveDpr(vw);
      const hdScale = getEffectiveHouseHdScale();
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);

      const bufH = BASE_WORLD_H;
      const bufW = Math.max(760, Math.round(bufH * (vw / vh)));

      const worldBuf = worldBufRef.current!;
      worldBuf.width = bufW * hdScale;
      worldBuf.height = bufH * hdScale;

      const s = stateRef.current;
      const prevW = s.bufW || bufW;
      const prevH = s.bufH || bufH;
      const nextLayout = buildHouseLayout(bufW, bufH);

      if (!s.initializedPos) {
        const living = nextLayout.rooms.find((r) => r.id === 'living')!;
        s.x = Math.round((living.x1 + living.x2) * 0.45);
        s.y = Math.round((living.floorTopY + living.floorBottomY) * 0.58);
        s.initializedPos = true;
        camRef.current.focusX = s.x;
        camRef.current.focusY = s.y - 24;
      } else {
        const scaledX = (s.x / prevW) * bufW;
        const scaledY = (s.y / prevH) * bufH;
        if (isPointWalkable(nextLayout, scaledX, scaledY)) {
          s.x = scaledX;
          s.y = scaledY;
        } else {
          const fallbackRoom =
            nextLayout.rooms.find((r) => r.id === s.lastRoomId) ??
            nextLayout.rooms[3];
          s.x = Math.round((fallbackRoom.x1 + fallbackRoom.x2) / 2);
          s.y = Math.round(
            (fallbackRoom.floorTopY + fallbackRoom.floorBottomY) / 2
          );
        }
        s.waypoints = [];
      }

      s.bufW = bufW;
      s.bufH = bufH;
      s.aspect = vw / vh;
      s.layout = nextLayout;
      releaseOrthogonalPixelHouse(bakedRef.current?.baked);
      bakedRef.current = null;
    };

    const unsubPerf = subscribePerformanceMode(resize);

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
      if (isEditModeRef.current) return false;

      const speed = 175 * getMountSpeedMultiplier(configRef.current.mountId);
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

        if (isPointWalkable(s.layout, s.x + vx, s.y)) {
          s.x += vx;
          moving = true;
        }
        if (isPointWalkable(s.layout, s.x, s.y + vy)) {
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
          if (s.waypoints.length === 0) {
            if (pendingSitChairRef.current) {
              const targetChairId = pendingSitChairRef.current;
              pendingSitChairRef.current = null;
              const chairExists = placedItemsRef.current.some(
                (it) => it.instanceId === targetChairId
              );
              if (chairExists) {
                onSitRef.current(targetChairId);
              }
            }
          }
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

      const roomId = getRoomIdAt(s.layout, s.x, s.y);
      if (roomId !== s.lastRoomId) {
        s.lastRoomId = roomId;
        onRoomChangeRef.current(roomId);
      }

      return moving;
    };

    const frame = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        rafId = requestAnimationFrame(frame);
        return;
      }
      const minInterval = getTargetFrameIntervalMs();
      if (minInterval > 0 && now - lastTime < minInterval - 1) {
        rafId = requestAnimationFrame(frame);
        return;
      }
      const renderStart = performance.now();
      const dt = Math.min(0.06, (now - lastTime) / 1000);
      lastTime = now;
      const tick = now - startTime;
      const lowQ = isLowQualityMode();
      const hdScale = getEffectiveHouseHdScale();

      const prevX = stateRef.current.x;
      const prevY = stateRef.current.y;
      const moving = stepPhysics(dt);
      const s = stateRef.current;
      const moveDirX = s.x - prevX;
      const moveDirY = moving ? s.y - prevY : s.view === 'back' ? -1 : 1;

      if (
        !bakedRef.current ||
        bakedRef.current.themes !== themesRef.current ||
        bakedRef.current.bufW !== s.bufW ||
        bakedRef.current.bufH !== s.bufH
      ) {
        releaseOrthogonalPixelHouse(bakedRef.current?.baked);
        const baked = buildOrthogonalPixelHouse(s.layout, themesRef.current);
        bakedRef.current = {
          themes: themesRef.current,
          bufW: s.bufW,
          bufH: s.bufH,
          baked,
        };
      }

      const resolvedMap = resolveAllPlacedItems(
        s.layout,
        placedItemsRef.current,
        CATALOG_MAP
      );

      let sittingChairPos: ResolvedItemPos | null = null;
      if (sittingIdRef.current && !moving) {
        const chairEntry = resolvedMap.get(sittingIdRef.current);
        if (chairEntry) {
          sittingChairPos = chairEntry.pos;
          s.x = sittingChairPos.cx;
          s.y = sittingChairPos.groundY + 2;
          s.view = 'front';
        } else {
          onSitRef.current(null);
        }
      }

      // Smooth camera zoom & focus tracking (aspect-accurate so portrait/square never stretches)
      const z = Math.max(1, Math.min(2.5, zoomRef.current));
      const rawViewH = s.bufH / z;
      const rawViewW = rawViewH * s.aspect;
      const fitScale = Math.max(1, rawViewW / s.bufW, rawViewH / s.bufH);
      const cam = camRef.current;
      cam.viewW = rawViewW / fitScale;
      cam.viewH = rawViewH / fitScale;

      if (!isEditModeRef.current && !pinchRef.current) {
        const targetFX = s.x;
        const targetFY = s.y - 24;
        cam.focusX += (targetFX - cam.focusX) * Math.min(1, dt * 8);
        cam.focusY += (targetFY - cam.focusY) * Math.min(1, dt * 8);
      }
      cam.camX = Math.max(
        0,
        Math.min(s.bufW - cam.viewW, cam.focusX - cam.viewW / 2)
      );
      cam.camY = Math.max(
        0,
        Math.min(s.bufH - cam.viewH, cam.focusY - cam.viewH / 2)
      );
      cam.focusX = cam.camX + cam.viewW / 2;
      cam.focusY = cam.camY + cam.viewH / 2;

      const hoaCast = hoaThanCastRef.current;
      if (hoaCast.active) {
        const castElapsed = now - hoaCast.startedAt;
        const faceDirY = s.view === 'back' ? -1 : 1;
        if (hoaCast.tier >= 2) {
          const castLevel: 2 | 3 = hoaCast.tier === 3 ? 3 : 2;
          if (!hoaCast.impactSpawned && castElapsed >= HOA_THAN_LV3_CHARGE_MS) {
            hoaCast.impactSpawned = true;
            playHoaThanFireballLaunchSound(castLevel);
            const spawned = spawnHoaThanFireballs(
              s.x,
              s.y,
              0,
              faceDirY,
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
              0,
              faceDirY,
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
      if (
        !isEditModeRef.current &&
        moving &&
        configRef.current.mountId === 'none' &&
        (handId === 'hoa_than_lv2' || handId === 'hoa_than_lv3')
      ) {
        if (now - lastTrailAtRef.current >= 60) {
          lastTrailAtRef.current = now;
          spawnHoaThanTrailEmber(
            hoaThanTrailRef.current,
            s.x,
            s.y,
            handId === 'hoa_than_lv3' ? 3 : 2,
            moveDirX,
            moveDirY
          );
        }
      }

      const thuongCast = thuongQuanCastRef.current;
      if (thuongCast.active) {
        if (
          isEditModeRef.current ||
          moving ||
          Boolean(sittingChairPos) ||
          !isThuongQuanFullSetEquipped(configRef.current) ||
          now - thuongCast.startedAt >= THUONG_QUAN_CAST_DURATION_MS
        ) {
          thuongCast.active = false;
        }
      }

      const phucCast = phucThanCastRef.current;
      if (phucCast.active) {
        if (
          isEditModeRef.current ||
          moving ||
          Boolean(sittingChairPos) ||
          !isPhucThanFullSetEquipped(configRef.current) ||
          now - phucCast.startedAt >= PHUC_THAN_CAST_DURATION_MS
        ) {
          phucCast.active = false;
        }
      }

      const akatsukiCast = akatsukiCastRef.current;
      if (akatsukiCast.active) {
        if (
          isEditModeRef.current ||
          moving ||
          Boolean(sittingChairPos) ||
          !isAkatsukiFullSetEquipped(configRef.current) ||
          now - akatsukiCast.startedAt >= AKATSUKI_CAST_DURATION_MS
        ) {
          akatsukiCast.active = false;
        }
      }

      const ritaCast = ritaEscanorCastRef.current;
      if (ritaCast.active) {
        if (
          isEditModeRef.current ||
          moving ||
          Boolean(sittingChairPos) ||
          !configRef.current.handId.startsWith('rita_escanor_') ||
          now - ritaCast.startedAt >= getRitaEscanorCastDurationMs(ritaCast.tier)
        ) {
          ritaCast.active = false;
        }
      }

      const flyRes = updateHoaThanSpiritFly(
        hoaThanSpiritFlyRef.current,
        dt,
        now,
        handId === 'hoa_than_lv3' && configRef.current.mountId === 'none',
        isEditModeRef.current ||
          moving ||
          hoaCast.active ||
          thuongCast.active ||
          phucCast.active ||
          akatsukiCast.active ||
          ritaCast.active ||
          Boolean(sittingChairPos) ||
          (manualActionRef.current !== null && manualActionRef.current !== 'idle')
      );

      const activeAction: CharacterAction = hoaCast.active
        ? 'hoa_than_cast'
        : thuongCast.active
          ? 'thuong_quan_cast'
          : phucCast.active
            ? 'phuc_than_cast'
            : akatsukiCast.active
              ? 'akatsuki_cast'
              : ritaCast.active
                ? 'rita_escanor_cast'
                : flyRes.isRaising
                  ? 'hoa_than_spirit_fly'
                : moving
                  ? 'walk'
                  : sittingChairPos
                    ? 'sit'
                    : manualActionRef.current ?? 'idle';

      updateMountVfxController(
        mountVfxRef.current,
        dt,
        configRef.current.mountId,
        activeAction,
        s.x,
        s.y,
        moveDirX,
        moveDirY,
        tick,
        flyRes.liftY
      );

      const isHandItemSuspended = isActionSuspendingHandItem(
        activeAction,
        configRef.current.mountId
      );
      const isStandingStill =
        !isEditModeRef.current &&
        !moving &&
        !isHandItemSuspended &&
        activeAction !== 'hoa_than_cast';
      const scepterAuraLevel: 2 | 3 = handId === 'hoa_than_lv3' ? 3 : 2;
      const lv3IdleAlpha = updateHoaThanIdleAura(
        hoaThanIdleAuraRef.current,
        dt,
        (handId === 'hoa_than_lv2' || handId === 'hoa_than_lv3') && !isHandItemSuspended,
        !isEditModeRef.current && !moving && (isStandingStill || flyRes.isLevitating)
      );
      const anchorX = sittingChairPos ? sittingChairPos.cx : s.x;
      const anchorY = sittingChairPos ? sittingChairPos.groundY + 2 : s.y;
      updateHoaThanSpirit(
        hoaThanSpiritRef.current,
        dt,
        anchorX,
        anchorY,
        s.view,
        handId === 'hoa_than_lv3' && !isHandItemSuspended,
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
          anchorX,
          anchorY,
          moveDirX,
          moving && !sittingChairPos && !isEditModeRef.current,
          snapNow
        );
      }
      lastPetIdRef.current = curPetId;

      const worldBuf = worldBufRef.current!;
      const wCtx = worldBuf.getContext('2d');
      const dispCtx = canvas.getContext('2d');

      if (wCtx && dispCtx) {
        wCtx.setTransform(hdScale, 0, 0, hdScale, 0, 0);
        wCtx.imageSmoothingEnabled = false;

        // 1. Base layer: rooms, tall walls, doorway cutouts, upper wall caps
        wCtx.drawImage(bakedRef.current.baked.layerBase, 0, 0);

        // 1b. Subtle 1x1 house cell grid in Edit Mode
        if (isEditModeRef.current) {
          wCtx.fillStyle = 'rgba(71, 43, 22, 0.13)';
          for (const r of s.layout.rooms) {
            for (let gx = r.x1 + HOUSE_CELL_W; gx < r.x2; gx += HOUSE_CELL_W) {
              wCtx.fillRect(gx, r.wallTopY + 2, 1, r.floorBottomY - r.wallTopY - 2);
            }
            for (let gy = r.floorTopY + HOUSE_CELL_H; gy < r.floorBottomY; gy += HOUSE_CELL_H) {
              wCtx.fillRect(r.x1, gy, r.x2 - r.x1, 1);
            }
          }
        }

        // 2. Resolve visible furniture items (including stacked items)
        type DrawableEntry = {
          item: PlacedFurnitureItem;
          meta: FurnitureCatalogItem;
          pos: ResolvedItemPos;
        };
        const wallDrawables: DrawableEntry[] = [];
        const floorDrawables: DrawableEntry[] = [];

        for (const entry of resolvedMap.values()) {
          const isPaint =
            entry.meta.category === 'floor_paint' ||
            entry.meta.category === 'wall_paint';
          if (isPaint && !isEditModeRef.current) continue;

          if (entry.meta.category === 'wall') {
            wallDrawables.push(entry);
          } else {
            floorDrawables.push(entry);
          }
        }

        for (const entry of wallDrawables) {
          const spr = getFurnitureSprite(entry.item.itemId);
          wCtx.drawImage(
            spr,
            entry.pos.topLeftX,
            entry.pos.topLeftY,
            entry.meta.widthPx,
            entry.meta.heightPx
          );
        }

        // 3. Target walk ring in Play Mode
        if (!isEditModeRef.current && s.clickMarker && now < s.clickMarker.until) {
          drawPixelTargetRing(
            wCtx,
            s.clickMarker.x,
            s.clickMarker.y,
            10,
            5,
            '#0284C7'
          );
        }

        // 4. Zero-lag cached player sprite frame (96 x 144 with +32 headroom)
        const castElapsedNow = hoaCast.active ? now - hoaCast.startedAt : undefined;
        const castFrameInfo = hoaCast.active
          ? computeHoaThanCastFrame(castElapsedNow!, hoaCast.tier)
          : null;
        const thuongElapsedNow = thuongCast.active ? now - thuongCast.startedAt : undefined;
        const thuongFrameInfo = thuongCast.active
          ? computeThuongQuanCastFrame(thuongElapsedNow!)
          : null;
        const phucElapsedNow = phucCast.active ? now - phucCast.startedAt : undefined;
        const phucFrameInfo = phucCast.active
          ? computePhucThanCastFrame(phucElapsedNow!)
          : null;
        const akatsukiElapsedNow = akatsukiCast.active ? now - akatsukiCast.startedAt : undefined;
        const akatsukiFrameInfo = akatsukiCast.active
          ? computeAkatsukiCastFrame(akatsukiElapsedNow!)
          : null;
        const ritaElapsedNow = ritaCast.active ? now - ritaCast.startedAt : undefined;
        const ritaFrameInfo = ritaCast.active
          ? computeRitaEscanorCastFrame(ritaElapsedNow!, ritaCast.tier)
          : null;
        const effectCastElapsedNow =
          activeAction === 'hoa_than_cast'
            ? castElapsedNow
            : activeAction === 'thuong_quan_cast'
              ? thuongElapsedNow
              : activeAction === 'phuc_than_cast'
                ? phucElapsedNow
                : activeAction === 'akatsuki_cast'
                  ? akatsukiElapsedNow
                  : activeAction === 'rita_escanor_cast'
                    ? ritaElapsedNow
                    : undefined;

        const curMount = configRef.current.mountId;
        const isHoverMount =
          curMount === 'jet_hoverboard' ||
          curMount === 'dandelion_mount' ||
          curMount === 'spring_broom' ||
          curMount === 'cuu_kiem_hoang_kim' ||
          curMount === 'crystal_flower' ||
          curMount === 'lung_nguyet_toa';
        const isSkateMount = curMount === 'roller_skates';
        const pFrame =
          activeAction === 'hoa_than_cast' && castFrameInfo
            ? castFrameInfo.pFrame
            : activeAction === 'thuong_quan_cast' && thuongFrameInfo
              ? thuongFrameInfo.pFrame
              : activeAction === 'phuc_than_cast' && phucFrameInfo
                ? phucFrameInfo.pFrame
                : activeAction === 'akatsuki_cast' && akatsukiFrameInfo
                  ? akatsukiFrameInfo.pFrame
                  : activeAction === 'rita_escanor_cast' && ritaFrameInfo
                    ? ritaFrameInfo.pFrame
                    : activeAction === 'walk'
                    ? isHoverMount
                      ? Math.floor(((tick % 560) / 560) * 8)
                      : isSkateMount
                        ? Math.floor(((tick % 640) / 640) * 8)
                        : Math.floor(((tick % 640) / 640) * 6)
                    : (isHoverMount || configRef.current.backId === 'spider_legs' || configRef.current.backId === 'spider_legs_white') && activeAction === 'idle'
                      ? Math.floor(((tick % 960) / 960) * 8)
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
            : activeAction === 'thuong_quan_cast' && thuongFrameInfo
              ? thuongFrameInfo.pSampleTick
              : activeAction === 'phuc_than_cast' && phucFrameInfo
                ? phucFrameInfo.pSampleTick
                : activeAction === 'akatsuki_cast' && akatsukiFrameInfo
                  ? akatsukiFrameInfo.pSampleTick
                  : activeAction === 'rita_escanor_cast' && ritaFrameInfo
                    ? ritaFrameInfo.pSampleTick
                    : activeAction === 'walk'
                ? isHoverMount
                  ? pFrame * 70 + 20
                  : isSkateMount
                    ? pFrame * 80 + 20
                    : pFrame * 107 + 30
                : (isHoverMount || configRef.current.backId === 'spider_legs' || configRef.current.backId === 'spider_legs_white') && activeAction === 'idle'
                  ? pFrame * 120 + 20
                  : activeAction === 'wave'
                    ? pFrame * 235 + 40
                    : activeAction === 'jump'
                      ? pFrame * 136 + 20
                      : activeAction === 'cry'
                        ? pFrame * 210 + 20
                        : pFrame * 650 + 20;
        const hideShadow = flyRes.liftY > 0.5;
        const pKey = `${s.view}|${activeAction}|${hideShadow ? 1 : 0}|${pFrame}`;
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
              skipEffects: true,
              hideShadow,
            }
          );
          if (playerCacheRef.current.size >= getPlayerSpriteCacheLimit()) {
            playerCacheRef.current.forEach((c) => releaseCanvasMemory(c));
            playerCacheRef.current.clear();
          }
          playerCacheRef.current.set(pKey, playerFrameCanvas);
        }

        const nameplates: NameplateDrawItem[] = [];

        const drawCharacter = () => {
          const liveConfig = { ...configRef.current, view: s.view };
          const drawX = sittingChairPos ? sittingChairPos.cx : s.x;
          const drawY = sittingChairPos ? sittingChairPos.groundY + 2 : s.y;
          const charLift = Math.round(flyRes.liftY);
          if (lv3IdleAlpha > 0.03) {
            drawHoaThanLv3GroundCircle(
              wCtx,
              drawX,
              drawY,
              tick,
              lv3IdleAlpha,
              'back',
              scepterAuraLevel
            );
          }
          if (flyRes.liftY > 0.5) {
            drawHoaThanGroundShadow(wCtx, drawX, drawY, flyRes.liftY);
          }
          if (flyRes.mistAlpha > 0.04) {
            drawHoaThanSpiritMistAura(
              wCtx,
              drawX,
              drawY,
              flyRes.liftY,
              tick,
              flyRes.mistAlpha,
              'back'
            );
          }
          if (flyRes.liftY > 0.8) {
            drawHoaThanSpiritFirePedestal(
              wCtx,
              drawX,
              drawY,
              flyRes.liftY,
              tick,
              'back'
            );
          }
          drawMountGroundVfx(
            wCtx,
            mountVfxRef.current,
            liveConfig,
            drawX,
            drawY,
            activeAction,
            tick,
            flyRes.liftY
          );
          const mt = getMountWorldTransform(
            liveConfig.mountId,
            activeAction,
            tick,
            flyRes.liftY
          );
          const tCharX = Math.round(drawX + mt.offsetX);
          const tCharY = Math.round(drawY - charLift + mt.offsetY);
          if (thuongElapsedNow !== undefined) {
            drawThuongQuanFloorAndBackBailiffs(wCtx, tCharX, tCharY, s.view, thuongElapsedNow);
          }
          if (phucElapsedNow !== undefined) {
            drawPhucThanBackEffects(wCtx, tCharX, tCharY, phucElapsedNow);
          }
          if (akatsukiElapsedNow !== undefined) {
            drawAkatsukiBackEffects(wCtx, tCharX, tCharY, akatsukiElapsedNow);
          }
          if (ritaElapsedNow !== undefined) {
            drawRitaEscanorBackEffects(wCtx, tCharX, tCharY, s.view, ritaElapsedNow, ritaCast.tier);
          }
          const spriteX = Math.round(drawX + mt.offsetX - BASE2_CENTER_X);
          const spriteY = Math.round(drawY - charLift + mt.offsetY - (98 + BASE2_TOP_PAD));
          const flightLean =
            !sittingChairPos && flyRes.liftY <= 1.5
              ? getMountFlightLeanAngle(liveConfig.mountId, activeAction, moveDirX, tick)
              : 0;
          if (flightLean !== 0) {
            wCtx.save();
            wCtx.translate(tCharX, tCharY - 36);
            wCtx.rotate(flightLean);
            wCtx.translate(-tCharX, -(tCharY - 36));
          }
          wCtx.drawImage(playerFrameCanvas!, spriteX, spriteY);
          drawPremiumAvatarEffects(
            wCtx,
            liveConfig,
            spriteX,
            spriteY,
            tick,
            1,
            activeAction,
            effectCastElapsedNow,
            false,
            mountVfxRef.current
          );
          if (flightLean !== 0) {
            wCtx.restore();
          }
          if (thuongElapsedNow !== undefined) {
            drawThuongQuanCourtDesk(wCtx, tCharX, tCharY, s.view, thuongElapsedNow);
            drawThuongQuanScrollAndTally(wCtx, tCharX, tCharY, s.view, thuongElapsedNow);
            drawThuongQuanFrontBailiffs(wCtx, tCharX, tCharY, thuongElapsedNow);
          }
          if (phucElapsedNow !== undefined) {
            drawPhucThanFrontEffects(wCtx, tCharX, tCharY, phucElapsedNow);
          }
          if (akatsukiElapsedNow !== undefined) {
            drawAkatsukiFrontEffects(wCtx, tCharX, tCharY, akatsukiElapsedNow);
          }
          if (ritaElapsedNow !== undefined) {
            drawRitaEscanorFrontEffects(wCtx, tCharX, tCharY, s.view, ritaElapsedNow, ritaCast.tier);
          }
          if (flyRes.liftY > 0.8) {
            drawHoaThanSpiritFirePedestal(
              wCtx,
              drawX,
              drawY,
              flyRes.liftY,
              tick,
              'front'
            );
          }
          if (flyRes.mistAlpha > 0.04) {
            drawHoaThanSpiritMistAura(
              wCtx,
              drawX,
              drawY,
              flyRes.liftY,
              tick,
              flyRes.mistAlpha,
              'front'
            );
          }
          if (lv3IdleAlpha > 0.03) {
            drawHoaThanLv3GroundCircle(
              wCtx,
              drawX,
              drawY,
              tick,
              lv3IdleAlpha,
              'front',
              scepterAuraLevel
            );
          }
          if (hoaThanSpiritRef.current.alpha > 0.04) {
            drawHoaThanLv3Spirit(wCtx, hoaThanSpiritRef.current, tick);
          }
          nameplates.push({
            x: drawX + mt.offsetX,
            topY:
              drawY -
              charLift +
              mt.offsetY -
              getAvatarNameplateOffsetY(liveConfig, activeAction),
            name: characterNameRef.current,
            isLocal: true,
            stickerId: liveConfig.nameStickerId,
          });
        };

        const baseFloorItems = floorDrawables.filter(
          (d) => !d.item.supportInstanceId
        );
        const stackedByParent = new Map<string, DrawableEntry[]>();
        for (const d of floorDrawables) {
          if (!d.item.supportInstanceId) continue;
          const list = stackedByParent.get(d.item.supportInstanceId) ?? [];
          list.push(d);
          stackedByParent.set(d.item.supportInstanceId, list);
        }
        for (const list of stackedByParent.values()) {
          list.sort((a, b) => a.pos.groundY - b.pos.groundY);
        }

        const topFloorItems = baseFloorItems
          .filter((d) => d.pos.groundY < s.layout.midCapY2)
          .sort((a, b) => a.pos.groundY - b.pos.groundY);
        const botFloorItems = baseFloorItems
          .filter((d) => d.pos.groundY >= s.layout.midCapY2)
          .sort((a, b) => a.pos.groundY - b.pos.groundY);

        const topRugs = topFloorItems.filter((d) => d.meta.isFlatRug);
        const topSolids = topFloorItems.filter((d) => !d.meta.isFlatRug);
        const botRugs = botFloorItems.filter((d) => d.meta.isFlatRug);
        const botSolids = botFloorItems.filter((d) => !d.meta.isFlatRug);

        const charAnchorY = sittingChairPos ? sittingChairPos.groundY + 2 : s.y;
        const playerInTop = charAnchorY < s.layout.midCapY2;

        const draggedMeta = dragRef.current?.meta;

        const drawRugs = (rugs: DrawableEntry[]) => {
          for (const entry of rugs) {
            const spr = getFurnitureSprite(entry.item.itemId);
            wCtx.drawImage(
              spr,
              entry.pos.topLeftX,
              entry.pos.topLeftY,
              entry.meta.widthPx,
              entry.meta.heightPx
            );
          }
        };

        const topFires = hoaThanFiresRef.current
          .filter((f) => f.y < s.layout.midCapY2)
          .sort((a, b) => a.y - b.y);
        const botFires = hoaThanFiresRef.current
          .filter((f) => f.y >= s.layout.midCapY2)
          .sort((a, b) => a.y - b.y);

        const showPet = Boolean(curPetId) && !isEditModeRef.current;
        const petInTop = petStateRef.current.y < s.layout.midCapY2;

        const drawFloorGroup = (
          items: DrawableEntry[],
          fires: HoaThanGroundFire[],
          withPlayer: boolean,
          withPet: boolean
        ) => {
          let playerDrawn = !withPlayer;
          let petDrawn = !withPet || !curPetId;
          let fireIdx = 0;

          const flushFiresUpTo = (maxY: number) => {
            while (fireIdx < fires.length && fires[fireIdx].y <= maxY) {
              drawHoaThanGroundFire(wCtx, fires[fireIdx], now, tick);
              fireIdx++;
            }
          };

          const drawPetIfReady = () => {
            if (!petDrawn && curPetId) {
              flushFiresUpTo(petStateRef.current.y);
              drawPetFollower(wCtx, curPetId, petStateRef.current, tick);
              petDrawn = true;
            }
          };

          for (const entry of items) {
            const isSitChair =
              sittingChairPos &&
              entry.item.instanceId === sittingIdRef.current;

            if (!playerDrawn && !isSitChair && charAnchorY <= entry.pos.groundY) {
              if (!petDrawn && petStateRef.current.y <= charAnchorY) {
                drawPetIfReady();
              }
              flushFiresUpTo(charAnchorY);
              drawCharacter();
              playerDrawn = true;
            }

            if (!petDrawn && petStateRef.current.y <= entry.pos.groundY) {
              drawPetIfReady();
            }

            flushFiresUpTo(entry.pos.groundY);

            const spr = getFurnitureSprite(entry.item.itemId);
            wCtx.drawImage(
              spr,
              entry.pos.topLeftX,
              entry.pos.topLeftY,
              entry.meta.widthPx,
              entry.meta.heightPx
            );

            // Highlight compatible stacking surfaces when dragging a stackable decor item
            if (
              isEditModeRef.current &&
              draggedMeta &&
              canStackOnParent(draggedMeta, entry.meta)
            ) {
              const padX = entry.meta.surfacePadX ?? 4;
              const surfTop =
                entry.pos.topLeftY + (entry.meta.surfaceTopOffsetPx ?? 2);
              const surfBot =
                entry.pos.topLeftY + (entry.meta.surfaceBottomOffsetPx ?? 12);
              wCtx.fillStyle = 'rgba(16, 185, 129, 0.24)';
              wCtx.fillRect(
                entry.pos.topLeftX + padX,
                surfTop,
                entry.meta.widthPx - padX * 2,
                Math.max(4, surfBot - surfTop)
              );
            }

            // Draw items stacked directly on top of this surface
            const children = stackedByParent.get(entry.item.instanceId);
            if (children) {
              for (const child of children) {
                const cSpr = getFurnitureSprite(child.item.itemId);
                wCtx.drawImage(
                  cSpr,
                  child.pos.topLeftX,
                  child.pos.topLeftY,
                  child.meta.widthPx,
                  child.meta.heightPx
                );
              }
            }

            if (!playerDrawn && isSitChair) {
              drawCharacter();
              playerDrawn = true;
            }
          }
          if (!playerDrawn && !petDrawn) {
            if (petStateRef.current.y <= charAnchorY) {
              drawPetIfReady();
              flushFiresUpTo(charAnchorY);
              drawCharacter();
            } else {
              flushFiresUpTo(charAnchorY);
              drawCharacter();
              drawPetIfReady();
            }
          } else {
            if (!playerDrawn) {
              flushFiresUpTo(charAnchorY);
              drawCharacter();
            }
            drawPetIfReady();
          }
          flushFiresUpTo(Infinity);
        };

        // 5. Y-Sorted Top Row + Middle Divider Caps + Bottom Row (rugs always beneath)
        hoaThanTrailRef.current = updateAndDrawHoaThanTrail(
          wCtx,
          hoaThanTrailRef.current,
          dt
        );
        drawRugs(topRugs);
        drawFloorGroup(topSolids, topFires, playerInTop, showPet && petInTop);
        wCtx.drawImage(bakedRef.current.baked.layerMidCaps, 0, 0);
        drawRugs(botRugs);
        drawFloorGroup(botSolids, botFires, !playerInTop, showPet && !petInTop);

        hoaThanFireballsRef.current = updateAndDrawHoaThanFireballs(
          wCtx,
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

        // 6. Bottom foreground brown border cap
        wCtx.drawImage(bakedRef.current.baked.layerBottomCaps, 0, 0);

        // 7. Edit Mode selection highlight
        if (isEditModeRef.current && selectedIdRef.current) {
          const sel = resolvedMap.get(selectedIdRef.current);
          if (sel) {
            drawSelectionHighlight(
              wCtx,
              sel.pos.topLeftX,
              sel.pos.topLeftY,
              sel.meta.widthPx,
              sel.meta.heightPx
            );
          }
        }

        // 8. Smooth bandlimited blit zoomed viewport onto full-screen display canvas
        blitViewportSmooth(
          dispCtx,
          canvas.width,
          canvas.height,
          worldBuf,
          cam.camX * hdScale,
          cam.camY * hdScale,
          cam.viewW * hdScale,
          cam.viewH * hdScale,
          upBufRef.current!,
          !shouldUseSmoothBlit()
        );

        // 9. Top-most HD native-resolution layer: Player overhead name above walls, hats, hair, pets & VFX
        drawAllOverheadNameplatesOnScreen(
          dispCtx,
          nameplates,
          cam.camX,
          cam.camY,
          cam.viewW,
          cam.viewH,
          canvas.width,
          canvas.height
        );
      }

      void lowQ;
      reportFrameRenderDuration(performance.now() - renderStart);
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      unsubPerf();
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', onOrientation);
      window.visualViewport?.removeEventListener('resize', resize);
      releaseCanvasMemory(worldBufRef.current);
      releaseCanvasMemory(upBufRef.current);
      playerCacheRef.current.forEach((c) => releaseCanvasMemory(c));
      playerCacheRef.current.clear();
      releaseOrthogonalPixelHouse(bakedRef.current?.baked);
      bakedRef.current = null;
    };
  }, []);

  const pointerToBuf = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const cam = camRef.current;
    if (!canvas) return { bufX: 0, bufY: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      bufX: cam.camX + ((clientX - rect.left) / rect.width) * cam.viewW,
      bufY: cam.camY + ((clientY - rect.top) / rect.height) * cam.viewH,
    };
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    const delta = e.deltaY < 0 ? 0.16 : -0.16;
    const next = Math.max(
      1,
      Math.min(2.5, Number((zoomRef.current + delta).toFixed(2)))
    );
    if (next !== zoomRef.current) {
      onZoomChangeRef.current(next);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // Multi-touch hand pinch-to-zoom initialization
    if (activePointersRef.current.size === 2) {
      dragRef.current = null;
      panRef.current = null;
      pendingSitChairRef.current = null;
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
    const { bufX, bufY } = pointerToBuf(e.clientX, e.clientY);
    const resolvedMap = resolveAllPlacedItems(
      s.layout,
      placedItemsRef.current,
      CATALOG_MAP
    );

    if (isEditModeRef.current) {
      // Stacked items sort ahead of their parent surfaces; flat rugs sort last
      const resolved = Array.from(resolvedMap.values()).sort((a, b) => {
        const aStack = a.item.supportInstanceId ? 1 : 0;
        const bStack = b.item.supportInstanceId ? 1 : 0;
        if (aStack !== bStack) return bStack - aStack;
        const aRug = a.meta.isFlatRug ? -1 : 0;
        const bRug = b.meta.isFlatRug ? -1 : 0;
        if (aRug !== bRug) return bRug - aRug;
        return b.pos.groundY - a.pos.groundY;
      });

      const hit = resolved.find(({ meta, pos }) => {
        const pad = 5;
        return (
          bufX >= pos.topLeftX - pad &&
          bufX <= pos.topLeftX + meta.widthPx + pad &&
          bufY >= pos.topLeftY - pad &&
          bufY <= pos.topLeftY + meta.heightPx + pad
        );
      });

      if (hit) {
        onSelectRef.current(hit.item.instanceId);
        const anchorY =
          hit.meta.category === 'wall'
            ? hit.pos.topLeftY + hit.meta.heightPx / 2
            : hit.pos.topLeftY + hit.meta.heightPx;
        dragRef.current = {
          instanceId: hit.item.instanceId,
          meta: hit.meta,
          offsetX: bufX - hit.pos.cx,
          offsetY: bufY - anchorY,
        };
        canvas.setPointerCapture(e.pointerId);
      } else {
        onSelectRef.current(null);
        if (
          zoomRef.current > 1 ||
          camRef.current.viewW < s.bufW - 1 ||
          camRef.current.viewH < s.bufH - 1
        ) {
          panRef.current = { lastClientX: e.clientX, lastClientY: e.clientY };
          canvas.setPointerCapture(e.pointerId);
        }
      }
      return;
    }

    // Play Mode: check if player clicked a sittable chair
    const chairs = Array.from(resolvedMap.values())
      .filter(({ meta }) => Boolean(meta.sittable))
      .sort((a, b) => b.pos.groundY - a.pos.groundY);

    const clickedChair = chairs.find(({ meta, pos }) => {
      return (
        bufX >= pos.topLeftX - 4 &&
        bufX <= pos.topLeftX + meta.widthPx + 4 &&
        bufY >= pos.topLeftY - 6 &&
        bufY <= pos.topLeftY + meta.heightPx + 4
      );
    });

    if (clickedChair) {
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      if (sittingIdRef.current) {
        onSitRef.current(null);
        s.y += 4;
      }
      const targetX = clickedChair.pos.cx;
      const targetY = Math.min(
        clickedChair.pos.room.floorBottomY - 4,
        clickedChair.pos.groundY + 2
      );
      const waypoints = buildPathToClick(s.layout, s.x, s.y, targetX, targetY);
      if (waypoints.length > 0) {
        pendingSitChairRef.current = clickedChair.item.instanceId;
        s.waypoints = waypoints;
        s.clickMarker = {
          x: targetX,
          y: targetY,
          until: performance.now() + 480,
        };
      }
      return;
    }

    pendingSitChairRef.current = null;
    if (sittingIdRef.current) {
      onSitRef.current(null);
      s.y += 4;
    }

    const waypoints = buildPathToClick(s.layout, s.x, s.y, bufX, bufY);
    if (waypoints.length === 0) return;

    if (manualActionRef.current) {
      onClearActionRef.current();
    }

    s.waypoints = waypoints;
    const lastWp = waypoints[waypoints.length - 1];
    s.clickMarker = {
      x: lastWp.x,
      y: lastWp.y,
      until: performance.now() + 480,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY,
      });
    }

    // Two-finger hand pinch-to-zoom & pan
    if (pinchRef.current && activePointersRef.current.size >= 2 && canvas) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const nextZoom = Math.max(
        1,
        Math.min(
          2.5,
          Number(
            (
              pinchRef.current.startZoom *
              (dist / pinchRef.current.startDist)
            ).toFixed(2)
          )
        )
      );
      if (nextZoom !== zoomRef.current) {
        onZoomChangeRef.current(nextZoom);
      }

      const rect = canvas.getBoundingClientRect();
      const cam = camRef.current;
      cam.focusX -=
        ((midX - pinchRef.current.lastMidX) / rect.width) * cam.viewW;
      cam.focusY -=
        ((midY - pinchRef.current.lastMidY) / rect.height) * cam.viewH;
      pinchRef.current.lastMidX = midX;
      pinchRef.current.lastMidY = midY;
      return;
    }

    if (panRef.current && canvas && isEditModeRef.current) {
      const rect = canvas.getBoundingClientRect();
      const cam = camRef.current;
      const dx =
        ((e.clientX - panRef.current.lastClientX) / rect.width) * cam.viewW;
      const dy =
        ((e.clientY - panRef.current.lastClientY) / rect.height) * cam.viewH;
      cam.focusX -= dx;
      cam.focusY -= dy;
      panRef.current.lastClientX = e.clientX;
      panRef.current.lastClientY = e.clientY;
      return;
    }

    const drag = dragRef.current;
    if (!drag || !isEditModeRef.current) return;
    const s = stateRef.current;
    const { bufX, bufY } = pointerToBuf(e.clientX, e.clientY);

    const next = screenPosToPlacementTarget(
      s.layout,
      drag.instanceId,
      drag.meta,
      bufX - drag.offsetX,
      bufY - drag.offsetY,
      s.lastRoomId,
      placedItemsRef.current,
      CATALOG_MAP
    );
    onMoveRef.current(
      drag.instanceId,
      next.roomId,
      next.rx,
      next.ry,
      next.supportInstanceId
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchRef.current = null;
    }

    const canvas = canvasRef.current;
    if (
      (dragRef.current || panRef.current) &&
      canvas &&
      canvas.hasPointerCapture(e.pointerId)
    ) {
      canvas.releasePointerCapture(e.pointerId);
    }
    dragRef.current = null;
    panRef.current = null;
  };

  return (
    <canvas
      ref={canvasRef}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`block w-full h-full touch-none select-none ${
        isEditMode ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
      }`}
    />
  );
};
