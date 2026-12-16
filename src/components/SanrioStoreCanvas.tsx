import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { getMountSpeedMultiplier } from '../data/mountCatalog';
import { PetId } from '../data/petCatalog';
import { BASE2_CENTER_X, BASE2_TOP_PAD, renderBase2ToCanvas } from '../engine/base2Renderer';
import {
  createMountVfxController,
  drawMountGroundVfx,
  getMountFlightLeanAngle,
  getMountWorldTransform,
  MountVfxController,
  updateMountVfxController,
} from '../engine/mountEffects';
import { isActionSuspendingHandItem } from '../engine/mountRenderer';
import {
  playHoaThanBurstSound,
  playHoaThanFireballLaunchSound,
} from '../engine/miningAudio';
import {
  createPetFollowerState,
  drawPetFollower,
  PetFollowerState,
  updatePetFollower,
} from '../engine/petRenderer';
import { drawPixelTargetRing } from '../engine/pixelHouseRenderer';
import { drawPremiumAvatarEffects } from '../engine/premiumEffects';
import {
  BakedSanrioInteriorWorld,
  buildSanrioInteriorWorld,
  drawSanrioFloatingCounterLabelsOnScreen,
  drawSanrioKittyNpc,
  releaseSanrioInteriorWorld,
  stepSanrioInteriorWorldBuild,
} from '../engine/sanrioStoreRenderer';
import {
  blitViewportSmooth,
  getEffectiveDpr,
  getEffectiveHouseHdScale,
  getPlayerSpriteCacheLimit,
  getTargetFrameIntervalMs,
  isConstrainedPerfMode,
  isLowQualityMode,
  notifyMapTransitionWarmup,
  releaseCanvasMemory,
  reportFrameRenderDuration,
  shouldUseSmoothBlit,
  subscribePerformanceMode,
} from '../engine/performanceSettings';
import {
  clampSanrioWalkableTarget,
  findSanrioInteriorPath,
  isSanrioInteriorWalkable,
  SANRIO_COUNTERS,
  SANRIO_EXIT_DOOR,
  SANRIO_INTERIOR_BASE_VIEW_H,
  SANRIO_INTERIOR_DECOR,
  SANRIO_INTERIOR_H,
  SANRIO_INTERIOR_SPAWN,
  SANRIO_INTERIOR_W,
  SANRIO_KITTY_COUNTER,
  SanrioCounterId,
} from '../engine/sanrioStoreWorld';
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
import { Point2D } from '../engine/xomCuiWorld';
import {
  computeRemoteFanScreenPos,
  findRemotePlayerAtPoint,
  MultiplayerRoomManager,
  REMOTE_CLOSE_RADIUS,
  REMOTE_INTERACT_RADIUS,
  RemotePlayerEntity,
} from '../engine/multiplayerClient';
import { SelectedRemotePlayer } from './PlayerInteractOverlay';
import {
  drawAllOverheadNameplatesOnScreen,
  drawRemoteMultiplayerPlayer,
  getAvatarNameplateOffsetY,
  NameplateDrawItem,
} from '../engine/playerNameplateRenderer';
import { AvatarConfig, CharacterAction } from '../types/avatar';

interface SanrioStoreCanvasProps {
  config: AvatarConfig;
  manualAction: CharacterAction | null;
  onClearManualAction: () => void;
  zoom: number;
  onZoomChange: (nextZoom: number) => void;
  onExitToTown: () => void;
  onOpenCounterShop?: (counterId: SanrioCounterId) => void;
  equippedPetId?: PetId | null;
  hoaThanCastTrigger?: { seq: number; tier: 1 | 2 | 3 } | null;
  hoaThanSpiritFlyTrigger?: { seq: number } | null;
  thuongQuanCastTrigger?: { seq: number } | null;
  phucThanCastTrigger?: { seq: number } | null;
  akatsukiCastTrigger?: { seq: number } | null;
  ritaEscanorCastTrigger?: { seq: number; tier: 1 | 2 | 3 } | null;
  characterName?: string;
  accountCreatedAt?: number;
  multiplayerRoomRef?: React.MutableRefObject<MultiplayerRoomManager | null>;
  selectedRemotePid?: string | null;
  onSelectRemotePlayer?: (
    target: SelectedRemotePlayer | null,
    screenPos?: { x: number; y: number } | null
  ) => void;
  onUpdateSelectedRemoteScreenPos?: (
    pos: { x: number; y: number } | null
  ) => void;
}

type InteriorPopup =
  | { kind: 'kitty' }
  | {
      kind: 'decor';
      id: string;
      title: string;
      subtitle: string;
      counterAction?: SanrioCounterId;
    }
  | null;

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.5;

const KITTY_MESSAGES = [
  'Chào mừng bạn đến Sanrio Store! Cả 4 quầy: Nội thất, Quần áo, Phụ kiện và Thú cưng Sanrio chính hãng đều đã mở bán rồi nha ♥',
  'Ghé thử Quầy Pet đón bé Keroppi 1.000 Xu, ngắm đồ Melody & Set Pompompurin trên ma-nơ-canh, hoặc sắm bộ nội thất & sơn tường sàn Hello Kitty nhé ♥',
];

const COUNTER_LABELS: Record<SanrioCounterId, string> = {
  furniture: 'Mở Quầy Nội thất Sanrio',
  clothing: 'Mở Quầy Quần áo Sanrio',
  accessories: 'Mở Quầy Phụ kiện Sanrio',
  pet: 'Mở Quầy Thú cưng Sanrio',
};

function drawBoutiqueAmbientSparkles(
  ctx: CanvasRenderingContext2D,
  tick: number
) {
  // Center Sanrio Dream Fountain sparkling water droplets & ripples
  for (let w = 0; w < 10; w++) {
    const phase = ((tick * 0.0024 + w * 0.17) % 1);
    const angle = (w / 10) * Math.PI * 2 + tick * 0.0007;
    const rx = 920 + Math.cos(angle) * (10 + phase * 38);
    const ry = 632 - Math.sin(phase * Math.PI) * 26 + phase * 48;
    ctx.fillStyle = w % 2 === 0 ? '#E0F2FE' : '#FFFFFF';
    ctx.fillRect(Math.round(rx), Math.round(ry), 2, 2);
  }
  const ripplePulse = (Math.sin(tick * 0.005) + 1) * 0.5;
  ctx.fillStyle = ripplePulse > 0.5 ? '#BAE6FD' : '#E0F2FE';
  ctx.fillRect(916, 622 + Math.round(ripplePulse * 2), 8, 2);

  // Store-wide pastel sky-blue, sakura pink & starlight sparkles
  for (let i = 0; i < 34; i++) {
    const sx = 54 + ((i * 193 + Math.floor(tick * 0.016)) % (SANRIO_INTERIOR_W - 108));
    const sy = 160 + ((i * 127 + Math.floor(tick * 0.02)) % (SANRIO_INTERIOR_H - 210));
    const pulse = (Math.sin(tick * 0.004 + i * 1.35) + 1) * 0.5;
    if (pulse < 0.34) continue;
    ctx.fillStyle =
      i % 4 === 0
        ? '#7DD3FC'
        : i % 3 === 0
          ? '#F9A8D4'
          : i % 2 === 0
            ? '#FEF08A'
            : '#FFFFFF';
    ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
  }
}

export const SanrioStoreCanvas: React.FC<SanrioStoreCanvasProps> = ({
  config,
  manualAction,
  onClearManualAction,
  zoom,
  onZoomChange,
  onExitToTown,
  onOpenCounterShop,
  equippedPetId = null,
  hoaThanCastTrigger = null,
  hoaThanSpiritFlyTrigger = null,
  thuongQuanCastTrigger = null,
  phucThanCastTrigger = null,
  akatsukiCastTrigger = null,
  ritaEscanorCastTrigger = null,
  characterName = 'Nhân vật',
  accountCreatedAt,
  multiplayerRoomRef,
  selectedRemotePid = null,
  onSelectRemotePlayer,
  onUpdateSelectedRemoteScreenPos,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewBufRef = useRef<HTMLCanvasElement | null>(null);
  const upBufRef = useRef<HTMLCanvasElement | null>(null);
  const playerCacheRef = useRef<Map<string, HTMLCanvasElement>>(new Map());
  const bakedRef = useRef<BakedSanrioInteriorWorld | null>(null);

  const [popup, setPopup] = useState<InteriorPopup>(null);
  const [kittyMsgIdx, setKittyMsgIdx] = useState(0);

  const configRef = useRef(config);
  configRef.current = config;
  const characterNameRef = useRef(characterName);
  characterNameRef.current = characterName;
  const accountCreatedAtRef = useRef(accountCreatedAt);
  accountCreatedAtRef.current = accountCreatedAt;
  const selectedRemotePidRef = useRef<string | null>(selectedRemotePid);
  selectedRemotePidRef.current = selectedRemotePid;
  const onSelectRemotePlayerRef = useRef(onSelectRemotePlayer);
  onSelectRemotePlayerRef.current = onSelectRemotePlayer;
  const onUpdateSelectedRemoteScreenPosRef = useRef(onUpdateSelectedRemoteScreenPos);
  onUpdateSelectedRemoteScreenPosRef.current = onUpdateSelectedRemoteScreenPos;
  const pendingInteractRemotePidRef = useRef<string | null>(null);
  const manualActionRef = useRef(manualAction);
  manualActionRef.current = manualAction;
  const onClearActionRef = useRef(onClearManualAction);
  onClearActionRef.current = onClearManualAction;
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const onZoomChangeRef = useRef(onZoomChange);
  onZoomChangeRef.current = onZoomChange;
  const onExitToTownRef = useRef(onExitToTown);
  onExitToTownRef.current = onExitToTown;
  const onOpenCounterShopRef = useRef(onOpenCounterShop);
  onOpenCounterShopRef.current = onOpenCounterShop;
  const hoveredCounterIdRef = useRef<SanrioCounterId | null>(null);
  const sittingDecorIdRef = useRef<string | null>(null);
  const pendingSeatRef = useRef<{
    id: string;
    seatX: number;
    seatY: number;
    seatFacing: 'front' | 'back';
  } | null>(null);

  const exitTriggeredRef = useRef(false);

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
  const lastPetIdRef = useRef<PetId | null>(equippedPetId);
  equippedPetIdRef.current = equippedPetId;
  const petStateRef = useRef<PetFollowerState>(
    createPetFollowerState(
      SANRIO_INTERIOR_SPAWN.x - 32,
      SANRIO_INTERIOR_SPAWN.y + 6
    )
  );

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
    x: SANRIO_INTERIOR_SPAWN.x,
    y: SANRIO_INTERIOR_SPAWN.y,
    view: 'back',
    dirX: 0,
    dirY: -1,
    waypoints: [],
    keys: new Set<string>(),
    clickMarker: null,
    aspect: 16 / 9,
  });

  const camRef = useRef({
    focusX: SANRIO_INTERIOR_SPAWN.x,
    focusY: SANRIO_INTERIOR_SPAWN.y - 26,
    camX: 0,
    camY: 0,
    viewW: SANRIO_INTERIOR_W,
    viewH: SANRIO_INTERIOR_BASE_VIEW_H,
  });

  const standUpFromSeat = () => {
    const activeId = sittingDecorIdRef.current;
    if (!activeId) return;
    sittingDecorIdRef.current = null;
    const s = stateRef.current;
    if (!isSanrioInteriorWalkable(s.x, s.y)) {
      const seatDecor = SANRIO_INTERIOR_DECOR.find((d) => d.id === activeId);
      const exitPos =
        seatDecor && isSanrioInteriorWalkable(seatDecor.interactSpot.x, seatDecor.interactSpot.y)
          ? seatDecor.interactSpot
          : clampSanrioWalkableTarget(s.x, s.y);
      s.x = exitPos.x;
      s.y = exitPos.y;
    }
  };

  useEffect(() => {
    if (!manualAction || manualAction === 'idle') return;
    stateRef.current.waypoints = [];
    standUpFromSeat();
    pendingSeatRef.current = null;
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
    playerCacheRef.current.forEach((c) => releaseCanvasMemory(c));
    playerCacheRef.current.clear();
  }, [config]);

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
        standUpFromSeat();
        pendingSeatRef.current = null;
        if (manualActionRef.current) {
          onClearActionRef.current();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      stateRef.current.keys.delete(e.key.toLowerCase());
    };

    const onBlur = () => {
      stateRef.current.keys.clear();
      activePointersRef.current.clear();
      pinchRef.current = null;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    notifyMapTransitionWarmup(3200);
    if (!bakedRef.current) {
      bakedRef.current = buildSanrioInteriorWorld(getEffectiveHouseHdScale(), true);
    }

    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const resize = () => {
      const vw = Math.max(320, window.innerWidth);
      const vh = Math.max(200, window.innerHeight);
      const dpr = getEffectiveDpr(vw);
      const nextHd = getEffectiveHouseHdScale();
      if (bakedRef.current && bakedRef.current.hdScale !== nextHd) {
        releaseSanrioInteriorWorld(bakedRef.current);
        bakedRef.current = buildSanrioInteriorWorld(nextHd, true);
        notifyMapTransitionWarmup(2200);
      }
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      stateRef.current.aspect = vw / vh;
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
      const speed = 168 * getMountSpeedMultiplier(configRef.current.mountId);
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

        if (isSanrioInteriorWalkable(s.x + vx, s.y)) {
          s.x += vx;
          moving = true;
        }
        if (isSanrioInteriorWalkable(s.x, s.y + vy)) {
          s.y += vy;
          moving = true;
        }

        const dirLen = Math.hypot(vx, vy);
        if (dirLen > 0.001) {
          s.dirX = vx / dirLen;
          s.dirY = vy / dirLen;
        }
        if (vy < -0.05) s.view = 'back';
        else if (vy > 0.05) s.view = 'front';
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
          if (Math.abs(dy) > 1.2 && Math.abs(dy) >= Math.abs(dx) * 0.15) {
            s.view = dy < 0 ? 'back' : 'front';
          }
          moving = true;
        }
      }

      if (!moving && s.waypoints.length === 0 && pendingSeatRef.current) {
        const seat = pendingSeatRef.current;
        pendingSeatRef.current = null;
        s.x = seat.seatX;
        s.y = seat.seatY;
        s.view = seat.seatFacing;
        sittingDecorIdRef.current = seat.id;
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
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const tick = now - startTime;
      const lowQ = isLowQualityMode();
      const constrained = isConstrainedPerfMode();

      const s = stateRef.current;
      const prevX = s.x;
      const prevY = s.y;
      const moving = stepPhysics(dt);
      const vx = dt > 0.0005 ? (s.x - prevX) / dt : 0;
      const vy = dt > 0.0005 ? (s.y - prevY) / dt : 0;
      const baked = bakedRef.current!;
      if (baked.pendingTasks && baked.pendingTasks.length > 0) {
        stepSanrioInteriorWorldBuild(
          baked,
          constrained ? 4 : 7,
          constrained ? 3 : 5
        );
      }

      // Check exit door threshold trigger
      const er = SANRIO_EXIT_DOOR.triggerRect;
      const onExitMat =
        s.x >= er.x1 && s.x <= er.x2 && s.y >= er.y1 && s.y <= er.y2;
      const pressingDownOut =
        (s.keys.has('s') || s.keys.has('arrowdown')) &&
        s.x >= er.x1 - 8 &&
        s.x <= er.x2 + 8 &&
        s.y >= er.y1 - 8;
      if (!exitTriggeredRef.current && (onExitMat || pressingDownOut)) {
        exitTriggeredRef.current = true;
        s.waypoints = [];
        s.keys.clear();
        onExitToTownRef.current();
      }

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
        hoaThanFiresRef.current = hoaThanFiresRef.current.filter(
          (f) => f.expiresAt > now
        );
      }
      const handId = configRef.current.handId;
      if (
        !lowQ &&
        !constrained &&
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
            s.dirX,
            s.dirY
          );
        }
      }

      const thuongCast = thuongQuanCastRef.current;
      if (thuongCast.active) {
        if (
          moving ||
          !isThuongQuanFullSetEquipped(configRef.current) ||
          now - thuongCast.startedAt >= THUONG_QUAN_CAST_DURATION_MS
        ) {
          thuongCast.active = false;
        }
      }

      const phucCast = phucThanCastRef.current;
      if (phucCast.active) {
        if (
          moving ||
          !isPhucThanFullSetEquipped(configRef.current) ||
          now - phucCast.startedAt >= PHUC_THAN_CAST_DURATION_MS
        ) {
          phucCast.active = false;
        }
      }

      const akatsukiCast = akatsukiCastRef.current;
      if (akatsukiCast.active) {
        if (
          moving ||
          !isAkatsukiFullSetEquipped(configRef.current) ||
          now - akatsukiCast.startedAt >= AKATSUKI_CAST_DURATION_MS
        ) {
          akatsukiCast.active = false;
        }
      }

      const ritaCast = ritaEscanorCastRef.current;
      if (ritaCast.active) {
        if (
          moving ||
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
        moving ||
          hoaCast.active ||
          thuongCast.active ||
          phucCast.active ||
          akatsukiCast.active ||
          ritaCast.active ||
          (manualActionRef.current !== null && manualActionRef.current !== 'idle')
      );

      if (
        moving ||
        hoaCast.active ||
        thuongCast.active ||
        phucCast.active ||
        akatsukiCast.active ||
        ritaCast.active ||
        (manualActionRef.current !== null && manualActionRef.current !== 'idle')
      ) {
        standUpFromSeat();
      }

      const isSittingNow = Boolean(sittingDecorIdRef.current && !moving);
      if (isSittingNow) {
        const activeSeat = SANRIO_INTERIOR_DECOR.find(
          (d) => d.id === sittingDecorIdRef.current
        );
        if (activeSeat?.seatPos) {
          s.x = activeSeat.seatPos.x;
          s.y = activeSeat.seatPos.y;
          s.view = activeSeat.seatFacing ?? 'front';
        }
      }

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
                : isSittingNow
                  ? 'sit'
                  : moving
                    ? 'walk'
                    : manualActionRef.current ?? 'idle';

      updateMountVfxController(
        mountVfxRef.current,
        dt,
        configRef.current.mountId,
        activeAction,
        s.x,
        s.y,
        s.dirX,
        s.dirY,
        tick,
        flyRes.liftY
      );

      const isHandItemSuspended = isActionSuspendingHandItem(
        activeAction,
        configRef.current.mountId
      );
      const isStandingStill =
        !moving &&
        !isHandItemSuspended &&
        activeAction !== 'hoa_than_cast';
      const scepterAuraLevel: 2 | 3 = handId === 'hoa_than_lv3' ? 3 : 2;
      const lv3IdleAlpha = updateHoaThanIdleAura(
        hoaThanIdleAuraRef.current,
        dt,
        (handId === 'hoa_than_lv2' || handId === 'hoa_than_lv3') && !isHandItemSuspended,
        !moving && (isStandingStill || flyRes.isLevitating)
      );
      updateHoaThanSpirit(
        hoaThanSpiritRef.current,
        dt,
        s.x,
        s.y,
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
          s.x,
          s.y,
          s.dirX,
          moving,
          snapNow
        );
      }
      lastPetIdRef.current = curPetId;

      const mpRoom = multiplayerRoomRef?.current;
      if (mpRoom) {
        mpRoom.publishLocalSnapshot(
          {
            x: s.x,
            y: s.y,
            vx: moving ? vx : 0,
            vy: moving ? vy : 0,
            view: s.view,
            action: activeAction,
            sitting: isSittingNow,
            petId: curPetId,
            liftY: flyRes.liftY,
            config: configRef.current,
            characterName: characterNameRef.current,
            createdAt: accountCreatedAtRef.current,
          },
          now
        );
        mpRoom.step(dt, now, tick);
      }

      // Camera view sizing centered inside the grand 1840x1240 flagship interior
      const z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoomRef.current));
      const baseViewH = SANRIO_INTERIOR_BASE_VIEW_H;
      const rawViewH = baseViewH / z;
      const rawViewW = rawViewH * s.aspect;
      const fitScale = Math.max(
        1,
        rawViewW / SANRIO_INTERIOR_W,
        rawViewH / SANRIO_INTERIOR_H
      );
      const cam = camRef.current;
      cam.viewW = rawViewW / fitScale;
      cam.viewH = rawViewH / fitScale;

      if (!pinchRef.current) {
        const targetFX = s.x;
        const targetFY = s.y - 26;
        cam.focusX += (targetFX - cam.focusX) * Math.min(1, dt * 8);
        cam.focusY += (targetFY - cam.focusY) * Math.min(1, dt * 8);
      }

      cam.camX = Math.max(
        0,
        Math.min(SANRIO_INTERIOR_W - cam.viewW, cam.focusX - cam.viewW / 2)
      );
      cam.camY = Math.max(
        0,
        Math.min(SANRIO_INTERIOR_H - cam.viewH, cam.focusY - cam.viewH / 2)
      );
      cam.focusX = cam.camX + cam.viewW / 2;
      cam.focusY = cam.camY + cam.viewH / 2;

      if (mpRoom) {
        const remotesNow = mpRoom.getRemotePlayers();
        if (pendingInteractRemotePidRef.current) {
          const targetRp = remotesNow.find(
            (r) => r.pid === pendingInteractRemotePidRef.current
          );
          if (!targetRp) {
            pendingInteractRemotePidRef.current = null;
          } else if (
            Math.hypot(s.x - targetRp.x, s.y - targetRp.y) <=
            REMOTE_INTERACT_RADIUS - 6
          ) {
            s.waypoints = [];
            pendingInteractRemotePidRef.current = null;
            onSelectRemotePlayerRef.current?.(
              {
                pid: targetRp.pid,
                characterName: targetRp.characterName,
                createdAt: targetRp.createdAt,
                appearance: targetRp.appearance,
              },
              computeRemoteFanScreenPos(targetRp, cam, canvas)
            );
          }
        }
        if (selectedRemotePidRef.current) {
          const activeRp = remotesNow.find(
            (r) => r.pid === selectedRemotePidRef.current
          );
          if (
            !activeRp ||
            Math.hypot(s.x - activeRp.x, s.y - activeRp.y) > REMOTE_CLOSE_RADIUS
          ) {
            onSelectRemotePlayerRef.current?.(null, null);
          } else {
            onUpdateSelectedRemoteScreenPosRef.current?.(
              computeRemoteFanScreenPos(activeRp, cam, canvas)
            );
          }
        }
      }

      const dispCtx = canvas.getContext('2d');
      const hdScale = baked.hdScale;
      const ix0 = Math.max(0, Math.floor(cam.camX));
      const iy0 = Math.max(0, Math.floor(cam.camY));
      const ix1 = Math.min(SANRIO_INTERIOR_W, Math.ceil(cam.camX + cam.viewW) + 1);
      const iy1 = Math.min(SANRIO_INTERIOR_H, Math.ceil(cam.camY + cam.viewH) + 1);
      const bufW = Math.max(2, (ix1 - ix0) * hdScale);
      const bufH = Math.max(2, (iy1 - iy0) * hdScale);

      if (!viewBufRef.current) viewBufRef.current = document.createElement('canvas');
      if (!upBufRef.current) upBufRef.current = document.createElement('canvas');
      const viewBuf = viewBufRef.current;
      if (viewBuf.width !== bufW || viewBuf.height !== bufH) {
        viewBuf.width = bufW;
        viewBuf.height = bufH;
      }
      const vCtx = viewBuf.getContext('2d');

      if (dispCtx && vCtx) {
        vCtx.setTransform(1, 0, 0, 1, 0, 0);
        vCtx.imageSmoothingEnabled = false;
        vCtx.clearRect(0, 0, bufW, bufH);
        vCtx.drawImage(
          baked.floorAndWalls,
          ix0 * hdScale,
          iy0 * hdScale,
          bufW,
          bufH,
          0,
          0,
          bufW,
          bufH
        );

        vCtx.save();
        vCtx.setTransform(
          hdScale,
          0,
          0,
          hdScale,
          -ix0 * hdScale,
          -iy0 * hdScale
        );

        if (s.clickMarker && now < s.clickMarker.until) {
          drawPixelTargetRing(
            vCtx,
            s.clickMarker.x,
            s.clickMarker.y,
            10,
            5,
            '#0EA5E9'
          );
        }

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
          drawMountGroundVfx(
            vCtx,
            mountVfxRef.current,
            liveConfig,
            s.x,
            s.y,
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
          const tCharX = Math.round(s.x + mt.offsetX);
          const tCharY = Math.round(s.y - charLift + mt.offsetY);
          if (thuongElapsedNow !== undefined) {
            drawThuongQuanFloorAndBackBailiffs(vCtx, tCharX, tCharY, s.view, thuongElapsedNow);
          }
          if (phucElapsedNow !== undefined) {
            drawPhucThanBackEffects(vCtx, tCharX, tCharY, phucElapsedNow);
          }
          if (akatsukiElapsedNow !== undefined) {
            drawAkatsukiBackEffects(vCtx, tCharX, tCharY, akatsukiElapsedNow);
          }
          if (ritaElapsedNow !== undefined) {
            drawRitaEscanorBackEffects(vCtx, tCharX, tCharY, s.view, ritaElapsedNow, ritaCast.tier);
          }
          const drawX = Math.round(s.x + mt.offsetX - BASE2_CENTER_X);
          const drawY = Math.round(s.y - charLift + mt.offsetY - (98 + BASE2_TOP_PAD));
          const flightLean =
            flyRes.liftY <= 1.5
              ? getMountFlightLeanAngle(liveConfig.mountId, activeAction, s.dirX, tick)
              : 0;
          if (flightLean !== 0) {
            vCtx.save();
            vCtx.translate(tCharX, tCharY - 36);
            vCtx.rotate(flightLean);
            vCtx.translate(-tCharX, -(tCharY - 36));
          }
          vCtx.drawImage(playerFrameCanvas!, drawX, drawY);
          drawPremiumAvatarEffects(
            vCtx,
            liveConfig,
            drawX,
            drawY,
            tick,
            1,
            activeAction,
            effectCastElapsedNow,
            false,
            mountVfxRef.current
          );
          if (flightLean !== 0) {
            vCtx.restore();
          }
          if (thuongElapsedNow !== undefined) {
            drawThuongQuanCourtDesk(vCtx, tCharX, tCharY, s.view, thuongElapsedNow);
            drawThuongQuanScrollAndTally(vCtx, tCharX, tCharY, s.view, thuongElapsedNow);
            drawThuongQuanFrontBailiffs(vCtx, tCharX, tCharY, thuongElapsedNow);
          }
          if (phucElapsedNow !== undefined) {
            drawPhucThanFrontEffects(vCtx, tCharX, tCharY, phucElapsedNow);
          }
          if (akatsukiElapsedNow !== undefined) {
            drawAkatsukiFrontEffects(vCtx, tCharX, tCharY, akatsukiElapsedNow);
          }
          if (ritaElapsedNow !== undefined) {
            drawRitaEscanorFrontEffects(vCtx, tCharX, tCharY, s.view, ritaElapsedNow, ritaCast.tier);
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
          nameplates.push({
            x: s.x + mt.offsetX,
            topY:
              s.y -
              charLift +
              mt.offsetY -
              getAvatarNameplateOffsetY(liveConfig, activeAction),
            name: characterNameRef.current,
            isLocal: true,
            stickerId: liveConfig.nameStickerId,
          });
        };

        hoaThanTrailRef.current = updateAndDrawHoaThanTrail(
          vCtx,
          hoaThanTrailRef.current,
          dt
        );

        const distToKittyCounter = Math.hypot(
          s.x - SANRIO_KITTY_COUNTER.kittyX,
          s.y - SANRIO_KITTY_COUNTER.groundY
        );
        const playerNearCounter = distToKittyCounter <= 135;

        type RenderEntry =
          | { kind: 'prop'; groundY: number; prop: (typeof baked.props)[number] }
          | { kind: 'npc_kitty'; groundY: number }
          | { kind: 'fire'; groundY: number; fire: HoaThanGroundFire }
          | { kind: 'pet'; groundY: number; petId: PetId }
          | { kind: 'remote_pet'; groundY: number; rp: RemotePlayerEntity }
          | { kind: 'remote_player'; groundY: number; rp: RemotePlayerEntity }
          | { kind: 'player'; groundY: number };

        const activeSeatSpec = isSittingNow
          ? SANRIO_INTERIOR_DECOR.find((d) => d.id === sittingDecorIdRef.current)
          : undefined;
        const playerSortGroundY = activeSeatSpec
          ? Math.max(s.y, activeSeatSpec.groundY + 1)
          : s.y;

        const renderList: RenderEntry[] = [
          { kind: 'player', groundY: playerSortGroundY },
          { kind: 'npc_kitty', groundY: SANRIO_KITTY_COUNTER.kittyY },
        ];
        if (curPetId) {
          renderList.push({
            kind: 'pet',
            groundY: petStateRef.current.y,
            petId: curPetId,
          });
        }

        const minX = cam.camX - 180;
        const maxX = cam.camX + cam.viewW + 180;
        const minY = cam.camY - 180;
        const maxY = cam.camY + cam.viewH + 180;
        const remotePlayers = mpRoom ? mpRoom.getRemotePlayers() : [];
        for (const rp of remotePlayers) {
          if (
            rp.x + 120 >= minX &&
            rp.x - 120 <= maxX &&
            rp.y + 120 >= minY &&
            rp.y - 160 <= maxY
          ) {
            renderList.push({ kind: 'remote_player', groundY: rp.y, rp });
            if (rp.petId) {
              renderList.push({
                kind: 'remote_pet',
                groundY: rp.petState.y,
                rp,
              });
            }
          }
        }

        for (const f of hoaThanFiresRef.current) {
          renderList.push({ kind: 'fire', groundY: f.y, fire: f });
        }
        const propMinX = cam.camX - 60;
        const propMaxX = cam.camX + cam.viewW + 60;
        const propMinY = cam.camY - 60;
        const propMaxY = cam.camY + cam.viewH + 60;
        for (const prop of baked.props) {
          if (
            prop.x + prop.w >= propMinX &&
            prop.x <= propMaxX &&
            prop.y + prop.h >= propMinY &&
            prop.y <= propMaxY
          ) {
            renderList.push({ kind: 'prop', groundY: prop.groundY, prop });
          }
        }

        renderList.sort((a, b) => a.groundY - b.groundY);

        for (const entry of renderList) {
          if (entry.kind === 'prop') {
            vCtx.drawImage(
              entry.prop.canvas,
              entry.prop.x,
              entry.prop.y,
              entry.prop.w,
              entry.prop.h
            );
          } else if (entry.kind === 'npc_kitty') {
            drawSanrioKittyNpc(vCtx, tick, playerNearCounter);
          } else if (entry.kind === 'fire') {
            drawHoaThanGroundFire(vCtx, entry.fire, now, tick);
          } else if (entry.kind === 'pet') {
            drawPetFollower(vCtx, entry.petId, petStateRef.current, tick);
          } else if (entry.kind === 'remote_pet' && entry.rp.petId) {
            drawPetFollower(vCtx, entry.rp.petId, entry.rp.petState, tick);
          } else if (entry.kind === 'remote_player') {
            drawRemoteMultiplayerPlayer(
              vCtx,
              entry.rp,
              now,
              tick,
              nameplates,
              entry.rp.pid === selectedRemotePidRef.current
            );
          } else {
            drawCharacter();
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

        if (!lowQ && !constrained) {
          drawBoutiqueAmbientSparkles(vCtx, tick);
        }

        vCtx.restore();

        // Sharp-bilinear / bandlimited viewport blit eliminates zoom-out outline shimmer
        dispCtx.setTransform(1, 0, 0, 1, 0, 0);
        blitViewportSmooth(
          dispCtx,
          canvas.width,
          canvas.height,
          viewBuf,
          (cam.camX - ix0) * hdScale,
          (cam.camY - iy0) * hdScale,
          cam.viewW * hdScale,
          cam.viewH * hdScale,
          upBufRef.current,
          !shouldUseSmoothBlit()
        );

        // Native-HD bobbing counter labels ("chữ nhấp nhô chỗ quầy") above the 4 main counters
        drawSanrioFloatingCounterLabelsOnScreen(
          dispCtx,
          tick,
          hoveredCounterIdRef.current,
          cam.camX,
          cam.camY,
          cam.viewW,
          cam.viewH,
          canvas.width,
          canvas.height
        );

        // Top-most HD native-resolution layer: ALL player overhead names above hats, hair, pets & VFX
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
      playerCacheRef.current.forEach((c) => releaseCanvasMemory(c));
      playerCacheRef.current.clear();
      releaseCanvasMemory(viewBufRef.current);
      viewBufRef.current = null;
      releaseCanvasMemory(upBufRef.current);
      upBufRef.current = null;
      releaseSanrioInteriorWorld(bakedRef.current);
      bakedRef.current = null;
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

    // 0. Click on nearby remote player (or walk over to interact)
    const mpRoomNow = multiplayerRoomRef?.current;
    if (mpRoomNow) {
      const hitRemote = findRemotePlayerAtPoint(
        mpRoomNow.getRemotePlayers(),
        wx,
        wy
      );
      if (hitRemote) {
        setPopup(null);
        standUpFromSeat();
        pendingSeatRef.current = null;
        const dist = Math.hypot(s.x - hitRemote.x, s.y - hitRemote.y);
        if (dist <= REMOTE_INTERACT_RADIUS) {
          s.waypoints = [];
          pendingInteractRemotePidRef.current = null;
          if (selectedRemotePidRef.current === hitRemote.pid) {
            onSelectRemotePlayerRef.current?.(null, null);
          } else {
            onSelectRemotePlayerRef.current?.(
              {
                pid: hitRemote.pid,
                characterName: hitRemote.characterName,
                createdAt: hitRemote.createdAt,
                appearance: hitRemote.appearance,
              },
              computeRemoteFanScreenPos(hitRemote, camRef.current, canvas)
            );
          }
        } else {
          onSelectRemotePlayerRef.current?.(null, null);
          pendingInteractRemotePidRef.current = hitRemote.pid;
          const standX = hitRemote.x + (s.x >= hitRemote.x ? 42 : -42);
          const standY = hitRemote.y + 4;
          const { target, waypoints } = findSanrioInteriorPath(
            s.x,
            s.y,
            standX,
            standY
          );
          s.waypoints = waypoints;
          s.clickMarker = {
            x: target.x,
            y: target.y,
            until: performance.now() + 800,
          };
        }
        if (manualActionRef.current) {
          onClearActionRef.current();
        }
        return;
      }
    }
    pendingInteractRemotePidRef.current = null;
    if (selectedRemotePidRef.current) {
      onSelectRemotePlayerRef.current?.(null, null);
    }

    // 1. Click on Exit Glass Doors -> walk straight onto the "Lối ra" threshold
    const ed = SANRIO_EXIT_DOOR.hitRect;
    if (wx >= ed.x1 && wx <= ed.x2 && wy >= ed.y1 && wy <= ed.y2) {
      setPopup(null);
      standUpFromSeat();
      pendingSeatRef.current = null;
      const { target, waypoints } = findSanrioInteriorPath(
        s.x,
        s.y,
        SANRIO_EXIT_DOOR.interactSpot.x,
        SANRIO_EXIT_DOOR.interactSpot.y
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      return;
    }

    // 2. Click on NPC Kitty / Checkout Counter -> walk to counter & greet
    const kc = SANRIO_KITTY_COUNTER.hitRect;
    if (wx >= kc.x1 && wx <= kc.x2 && wy >= kc.y1 && wy <= kc.y2) {
      standUpFromSeat();
      pendingSeatRef.current = null;
      const { target, waypoints } = findSanrioInteriorPath(
        s.x,
        s.y,
        SANRIO_KITTY_COUNTER.interactSpot.x,
        SANRIO_KITTY_COUNTER.interactSpot.y
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      setKittyMsgIdx((prev) => (prev + 1) % KITTY_MESSAGES.length);
      s.keys.clear();
      setPopup({ kind: 'kitty' });
      return;
    }

    // 3. Click on any of the 4 Sanrio counters -> walk there & open the counter shop modal
    for (const counter of SANRIO_COUNTERS) {
      const hr = counter.hitRect;
      if (wx >= hr.x1 && wx <= hr.x2 && wy >= hr.y1 && wy <= hr.y2) {
        standUpFromSeat();
        pendingSeatRef.current = null;
        const { target, waypoints } = findSanrioInteriorPath(
          s.x,
          s.y,
          counter.interactSpot.x,
          counter.interactSpot.y
        );
        s.waypoints = waypoints;
        s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
        if (manualActionRef.current) {
          onClearActionRef.current();
        }
        s.keys.clear();
        setPopup(null);
        onOpenCounterShopRef.current?.(counter.id);
        return;
      }
    }

    // 4. Click on any Sanrio chair, bar stool, sofa, or showcase prop -> sit or inspect
    for (const decor of SANRIO_INTERIOR_DECOR) {
      const hr = decor.hitRect;
      if (wx >= hr.x1 && wx <= hr.x2 && wy >= hr.y1 && wy <= hr.y2) {
        standUpFromSeat();
        pendingSeatRef.current = decor.seatPos
          ? {
              id: decor.id,
              seatX: decor.seatPos.x,
              seatY: decor.seatPos.y,
              seatFacing: decor.seatFacing ?? 'front',
            }
          : null;
        const { target, waypoints } = findSanrioInteriorPath(
          s.x,
          s.y,
          decor.interactSpot.x,
          decor.interactSpot.y
        );
        s.waypoints = waypoints;
        s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
        if (manualActionRef.current) {
          onClearActionRef.current();
        }
        if (decor.seatPos) {
          setPopup(null);
        } else {
          setPopup({
            kind: 'decor',
            id: decor.id,
            title: decor.label,
            subtitle: decor.subtitle,
            counterAction: decor.counterAction,
          });
        }
        return;
      }
    }

    // 5. General floor walk
    setPopup(null);
    standUpFromSeat();
    pendingSeatRef.current = null;
    const { target, waypoints } = findSanrioInteriorPath(s.x, s.y, wx, wy);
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

    const canvas = canvasRef.current;
    if (canvas) {
      const { wx, wy } = pointerToWorld(e.clientX, e.clientY);
      const ed = SANRIO_EXIT_DOOR.hitRect;
      const kc = SANRIO_KITTY_COUNTER.hitRect;
      const overExit = wx >= ed.x1 && wx <= ed.x2 && wy >= ed.y1 && wy <= ed.y2;
      const overKitty = wx >= kc.x1 && wx <= kc.x2 && wy >= kc.y1 && wy <= kc.y2;
      const hoveredCounter = SANRIO_COUNTERS.find(
        (c) =>
          wx >= c.hitRect.x1 &&
          wx <= c.hitRect.x2 &&
          wy >= c.hitRect.y1 &&
          wy <= c.hitRect.y2
      );
      hoveredCounterIdRef.current = hoveredCounter ? hoveredCounter.id : null;
      const overDecor = SANRIO_INTERIOR_DECOR.some(
        (d) =>
          wx >= d.hitRect.x1 &&
          wx <= d.hitRect.x2 &&
          wy >= d.hitRect.y1 &&
          wy <= d.hitRect.y2
      );
      const overRemotePlayer = Boolean(
        multiplayerRoomRef?.current &&
          findRemotePlayerAtPoint(
            multiplayerRoomRef.current.getRemotePlayers(),
            wx,
            wy
          )
      );
      canvas.style.cursor =
        overRemotePlayer || overExit || overKitty || hoveredCounter || overDecor
          ? 'pointer'
          : 'default';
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

  const triggerCounterShop = (counterId: SanrioCounterId) => {
    stateRef.current.keys.clear();
    if (manualActionRef.current) {
      onClearActionRef.current();
    }
    setPopup(null);
    onOpenCounterShopRef.current?.(counterId);
  };

  return (
    <div className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="block w-full h-full touch-none cursor-pointer"
      />

      {/* NPC Kitty & Sanrio Showcase Dialogue Card */}
      {popup && (
        <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 w-[min(92vw,440px)] rounded-2xl border-2 border-sky-400 bg-gradient-to-br from-sky-50 via-white to-pink-50 p-3 shadow-2xl">
          <div className="flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-pink-400 border border-sky-700 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs sm:text-sm font-extrabold text-sky-950 truncate">
                  {popup.kind === 'kitty'
                    ? 'NPC Kitty · Quầy Thu Ngân'
                    : popup.title}
                </h3>
                <button
                  type="button"
                  aria-label="Đóng thông báo"
                  onClick={() => setPopup(null)}
                  className="p-1 rounded-lg text-sky-600 hover:bg-sky-100 hover:text-sky-900 transition-colors shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="mt-1 text-[11px] sm:text-xs font-medium text-slate-700 leading-snug">
                {popup.kind === 'kitty'
                  ? KITTY_MESSAGES[kittyMsgIdx]
                  : popup.subtitle}
              </p>

              {popup.kind === 'kitty' && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => triggerCounterShop('furniture')}
                    className="px-2.5 py-1 rounded-lg border border-sky-500 bg-sky-100 text-sky-900 text-[11px] font-bold hover:bg-sky-200 transition-colors"
                  >
                    Nội thất
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerCounterShop('clothing')}
                    className="px-2.5 py-1 rounded-lg border border-pink-400 bg-pink-100 text-pink-900 text-[11px] font-bold hover:bg-pink-200 transition-colors"
                  >
                    Quần áo
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerCounterShop('accessories')}
                    className="px-2.5 py-1 rounded-lg border border-amber-400 bg-amber-100 text-amber-950 text-[11px] font-bold hover:bg-amber-200 transition-colors"
                  >
                    Phụ kiện
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerCounterShop('pet')}
                    className="px-2.5 py-1 rounded-lg border border-emerald-400 bg-emerald-100 text-emerald-900 text-[11px] font-bold hover:bg-emerald-200 transition-colors"
                  >
                    Thú cưng
                  </button>
                </div>
              )}

              {popup.kind === 'decor' && popup.counterAction && (
                <div className="mt-2">
                  <button
                    type="button"
                    onClick={() => triggerCounterShop(popup.counterAction!)}
                    className="px-3 py-1.5 rounded-lg border border-sky-600 bg-sky-500 text-white text-[11px] font-bold hover:bg-sky-600 shadow-sm transition-colors"
                  >
                    {COUNTER_LABELS[popup.counterAction]}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
