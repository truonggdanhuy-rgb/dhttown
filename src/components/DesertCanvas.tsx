import React, { useEffect, useRef, useState } from 'react';
import { FossilId, FossilInventoryMap, FossilMeta, OreId, OreMeta, pickRandomFossil, getMountSpeedMultiplier } from '../data/activityCatalogs';
import { getFossilThumbUrl, getGiantShovelCanvas } from '../engine/itemSpriteRenderer';
import { PetId } from '../data/petCatalog';
import { BASE2_CENTER_X, BASE2_TOP_PAD, renderBase2ToCanvas } from '../engine/base2Renderer';
import { createMountVfxController, drawMountGroundVfx, getMountFlightLeanAngle, getMountWorldTransform, MountVfxController, updateMountVfxController } from '../engine/mountEffects';
import { isActionSuspendingHandItem } from '../engine/mountRenderer';
import { createPetFollowerState, drawPetFollower, PetFollowerState, updatePetFollower } from '../engine/petRenderer';
import { BakedDesertWorld, buildDesertWorld, drawDesertMerchantNpc, drawDesertOreNode, drawOasisAnimatedWater, releaseDesertWorld } from '../engine/desertRenderer';
import { blitViewportSmooth, getEffectiveDpr, getPlayerSpriteCacheLimit, getTargetFrameIntervalMs, isLowQualityMode, notifyMapTransitionWarmup, releaseCanvasMemory, reportFrameRenderDuration, shouldUseSmoothBlit, subscribePerformanceMode } from '../engine/displaySettings';
import { DESERT_BASE_VIEW_H, DESERT_H, DESERT_MERCHANT_NPC, DESERT_ORE_NODES, DESERT_SPAWN, DESERT_W, findDesertPath, isDesertWalkable, OreNodeSpec } from '../engine/desertWorld';
import { playHoaThanBurstSound, playHoaThanFireballLaunchSound, playOreDropSound, playPickaxeBreakSound, playPickaxeStrikeSound, unlockMiningAudio } from '../engine/gameAudio';
import { drawPixelTargetRing } from '../engine/pixelHouseRenderer';
import { drawPremiumAvatarEffects } from '../engine/premiumEffects';
import { computeHoaThanCastFrame, computeHoaThanMultiSpots, createHoaThanIdleAuraState, createHoaThanSpiritFlyState, createHoaThanSpiritState, drawHoaThanGroundFire, drawHoaThanGroundShadow, drawHoaThanLv3GroundCircle, drawHoaThanLv3Spirit, drawHoaThanSpiritFirePedestal, drawHoaThanSpiritMistAura, getHoaThanCastDurationMs, HOA_THAN_IMPACT_MS, HOA_THAN_LV3_CHARGE_MS, HoaThanCastState, HoaThanFireball, HoaThanGroundFire, HoaThanIdleAuraState, HoaThanSpiritFlyState, HoaThanSpiritState, HoaThanTrailEmber, spawnHoaThanFireballs, spawnHoaThanTrailEmber, startHoaThanSpiritFly, updateAndDrawHoaThanFireballs, updateAndDrawHoaThanTrail, updateHoaThanIdleAura, updateHoaThanSpirit, updateHoaThanSpiritFly, computeRitaEscanorCastFrame, drawRitaEscanorBackEffects, drawRitaEscanorFrontEffects, getRitaEscanorCastDurationMs, RitaEscanorCastState } from '../engine/specialVfx';
import { isAkatsukiFullSetEquipped, isPhucThanFullSetEquipped, isThuongQuanFullSetEquipped } from '../engine/unifiedOutfitEngine';
import { computeThuongQuanCastFrame, drawThuongQuanCourtDesk, drawThuongQuanFloorAndBackBailiffs, drawThuongQuanFrontBailiffs, drawThuongQuanScrollAndTally, THUONG_QUAN_CAST_DURATION_MS, ThuongQuanCastState, computePhucThanCastFrame, drawPhucThanBackEffects, drawPhucThanFrontEffects, PHUC_THAN_CAST_DURATION_MS, PhucThanCastState, AKATSUKI_CAST_DURATION_MS, AkatsukiCastState, computeAkatsukiCastFrame, drawAkatsukiBackEffects, drawAkatsukiFrontEffects } from '../engine/outfitVfx';
import { Point2D } from '../engine/xomCuiWorld';
import { computeRemoteFanScreenPos, findRemotePlayerAtPoint, MultiplayerRoomManager, REMOTE_CLOSE_RADIUS, REMOTE_INTERACT_RADIUS, RemotePlayerEntity } from '../engine/multiplayerClient';
import { SelectedRemotePlayer } from './PlayerInteractOverlay';
import { drawAllOverheadNameplatesOnScreen, drawRemoteMultiplayerPlayer, getAvatarNameplateOffsetY, NameplateDrawItem } from '../engine/playerNameplateRenderer';
import { AvatarConfig, CharacterAction } from '../types/avatar';
import { BrokenPickaxePrompt, MiningDropNotice, MiningHudControl } from './ActivityHudControls';
import { DesertMerchantModal } from './CraftAndTradeModals';

interface DesertCanvasProps {
  config: AvatarConfig;
  manualAction: CharacterAction | null;
  onClearManualAction: () => void;
  zoom: number;
  onZoomChange: (nextZoom: number) => void;
  coins: number;
  ownsPickaxe: boolean;
  pickaxeDurability: number;
  onEquipPickaxe: () => void;
  onRepairPickaxe: () => boolean;
  ownsMetalDetector?: boolean;
  archaeologyBadges?: number;
  fossils?: FossilInventoryMap;
  fossilActionTrigger?: { seq: number } | null;
  onFossilProximityChange?: (tier: 'idle' | 'far' | 'near' | 'closer' | 'dig') => void;
  onDigFossilSuccess?: (fossil: FossilMeta) => void;
  onExchangeFossil?: (fossilId: FossilId) => void;
  onExchangeAllFossils?: () => void;
  onBuyMetalDetector?: () => void;
  onToggleMetalDetector?: () => void;
  onMineOreSuccess: (affinity?: OreId) => {
    ore: OreMeta;
    durabilityAfter: number;
  } | null;
  onGoToXomCui: () => void;
  hoaThanCastTrigger?: { seq: number; tier: 1 | 2 | 3 } | null;
  hoaThanSpiritFlyTrigger?: { seq: number } | null;
  thuongQuanCastTrigger?: { seq: number } | null;
  phucThanCastTrigger?: { seq: number } | null;
  akatsukiCastTrigger?: { seq: number } | null;
  ritaEscanorCastTrigger?: { seq: number; tier: 1 | 2 | 3 } | null;
  equippedPetId?: PetId | null;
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

interface MineSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.5;
const MINING_DURATION_MS = 1500; // 3 full pickaxe strikes (500ms each)
const ORE_RESPAWN_MS = 12_000;

const FOSSIL_SPOT_COUNT = 5;
const FOSSIL_NEAR_DIST = 480;
const FOSSIL_CLOSER_DIST = 230;
const FOSSIL_DIG_DIST = 82;
const FOSSIL_SCAN_DURATION_MS = 1650;
const FOSSIL_DIG_DURATION_MS = 1420;

interface FossilRadarWave {
  x: number;
  y: number;
  startedAt: number;
  maxRadius: number;
}

interface FossilDigAnim {
  active: boolean;
  x: number;
  y: number;
  startedAt: number;
  impactFired: boolean;
  rewardFired: boolean;
  fossil: FossilMeta;
}

function playFossilSonarSound(tier: 'far' | 'near' | 'closer' | 'dig') {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = tier === 'dig' ? 'triangle' : 'sine';
    const baseFreq =
      tier === 'dig' ? 880 : tier === 'closer' ? 660 : tier === 'near' ? 520 : 390;
    osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
    window.setTimeout(() => void ctx.close(), 420);
  } catch {
    // Ignore audio errors on restricted devices
  }
}

function playShovelImpactSound() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const t = ctx.currentTime;
    // Deep earth thump
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(165, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.22);
    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.28);
    // Shimmer reward chime
    const chime = ctx.createOscillator();
    const cGain = ctx.createGain();
    chime.type = 'triangle';
    chime.frequency.setValueAtTime(660, t + 0.16);
    chime.frequency.exponentialRampToValueAtTime(990, t + 0.38);
    cGain.gain.setValueAtTime(0.001, t + 0.14);
    cGain.gain.linearRampToValueAtTime(0.09, t + 0.19);
    cGain.gain.exponentialRampToValueAtTime(0.001, t + 0.56);
    chime.connect(cGain);
    cGain.connect(ctx.destination);
    chime.start(t + 0.14);
    chime.stop(t + 0.58);
    window.setTimeout(() => void ctx.close(), 700);
  } catch {
    // Ignore audio errors
  }
}

function spawnSafeFossilSpot(existing: Point2D[], playerPos?: Point2D): Point2D {
  for (let tries = 0; tries < 240; tries++) {
    const x = Math.round(240 + Math.random() * (DESERT_W - 480));
    const y = Math.round(410 + Math.random() * (DESERT_H - 540));
    if (!isDesertWalkable(x, y)) continue;
    // Keep clear of merchant pavilion
    if (Math.hypot(x - DESERT_MERCHANT_NPC.x, y - DESERT_MERCHANT_NPC.groundY) < 165) continue;
    // Keep clear of spawn center on initial generation
    if (playerPos && Math.hypot(x - playerPos.x, y - playerPos.y) < 170) continue;
    // Keep clear of ore nodes
    let blockedByOre = false;
    for (const node of DESERT_ORE_NODES) {
      if (Math.hypot(x - (node.x + node.w / 2), y - node.groundY) < 95) {
        blockedByOre = true;
        break;
      }
    }
    if (blockedByOre) continue;
    // Spread spots evenly across desert
    let tooClose = false;
    for (const pt of existing) {
      if (Math.hypot(x - pt.x, y - pt.y) < 280) {
        tooClose = true;
        break;
      }
    }
    if (tooClose) continue;
    return { x, y };
  }
  return { x: 880, y: 840 };
}

function generateInitialFossilSpots(): Point2D[] {
  const spots: Point2D[] = [];
  for (let i = 0; i < FOSSIL_SPOT_COUNT; i++) {
    spots.push(spawnSafeFossilSpot(spots, DESERT_SPAWN));
  }
  return spots;
}

export const DesertCanvas: React.FC<DesertCanvasProps> = ({
  config,
  manualAction,
  onClearManualAction,
  zoom,
  onZoomChange,
  coins,
  ownsPickaxe,
  pickaxeDurability,
  onEquipPickaxe,
  onRepairPickaxe,
  ownsMetalDetector = false,
  archaeologyBadges = 0,
  fossils,
  fossilActionTrigger = null,
  onFossilProximityChange,
  onDigFossilSuccess,
  onExchangeFossil,
  onExchangeAllFossils,
  onBuyMetalDetector,
  onToggleMetalDetector,
  onMineOreSuccess,
  onGoToXomCui,
  hoaThanCastTrigger = null,
  hoaThanSpiritFlyTrigger = null,
  thuongQuanCastTrigger = null,
  phucThanCastTrigger = null,
  akatsukiCastTrigger = null,
  ritaEscanorCastTrigger = null,
  equippedPetId = null,
  characterName = '',
  accountCreatedAt,
  multiplayerRoomRef,
  selectedRemotePid = null,
  onSelectRemotePlayer,
  onUpdateSelectedRemoteScreenPos,
}) => {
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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewBufRef = useRef<HTMLCanvasElement | null>(null);
  const upBufRef = useRef<HTMLCanvasElement | null>(null);
  const playerCacheRef = useRef<Map<string, HTMLCanvasElement>>(new Map());
  const bakedRef = useRef<BakedDesertWorld | null>(null);
  const equippedPetIdRef = useRef<PetId | null>(equippedPetId);
  const lastPetIdRef = useRef<PetId | null>(equippedPetId);
  equippedPetIdRef.current = equippedPetId;
  const petStateRef = useRef<PetFollowerState>(
    createPetFollowerState(DESERT_SPAWN.x - 36, DESERT_SPAWN.y + 4)
  );

  const [nearbyOreNode, setNearbyOreNode] = useState<OreNodeSpec | null>(null);
  const [merchantOpen, setMerchantOpen] = useState(false);
  const hoveredMerchantRef = useRef(false);
  const pendingMerchantRef = useRef(false);
  const [miningProgress, setMiningProgress] = useState<number>(0);
  const [isMiningUi, setIsMiningUi] = useState(false);
  const [dropNotice, setDropNotice] = useState<MiningDropNotice | null>(null);
  const [prompt, setPrompt] = useState<BrokenPickaxePrompt | null>(null);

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
  const ownsPickaxeRef = useRef(ownsPickaxe);
  ownsPickaxeRef.current = ownsPickaxe;
  const durabilityRef = useRef(pickaxeDurability);
  durabilityRef.current = pickaxeDurability;
  const onMineOreSuccessRef = useRef(onMineOreSuccess);
  onMineOreSuccessRef.current = onMineOreSuccess;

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

  // Fossil detector hidden spots, full-map radar wave & giant summoned shovel animation
  const fossilSpotsRef = useRef<Point2D[]>(generateInitialFossilSpots());
  const fossilRadarWavesRef = useRef<FossilRadarWave[]>([]);
  const fossilScanActiveRef = useRef<boolean>(false);
  const lastFossilTierRef = useRef<'idle' | 'far' | 'near' | 'closer' | 'dig'>('idle');
  const lastFossilActionSeqRef = useRef<number>(fossilActionTrigger?.seq ?? 0);
  const lastProximityReportAtRef = useRef<number>(0);
  const fossilImgCacheRef = useRef<Map<FossilId, HTMLImageElement>>(new Map());
  const fossilDigAnimRef = useRef<FossilDigAnim | null>(null);
  const onFossilProximityChangeRef = useRef(onFossilProximityChange);
  onFossilProximityChangeRef.current = onFossilProximityChange;
  const onDigFossilSuccessRef = useRef(onDigFossilSuccess);
  onDigFossilSuccessRef.current = onDigFossilSuccess;

  const getFossilImg = (fossilId: FossilId): HTMLImageElement | null => {
    const existing = fossilImgCacheRef.current.get(fossilId);
    if (existing) return existing;
    const img = new Image();
    img.src = getFossilThumbUrl(fossilId);
    fossilImgCacheRef.current.set(fossilId, img);
    return img;
  };

  useEffect(() => {
    return () => {
      onFossilProximityChangeRef.current?.('idle');
    };
  }, []);

  useEffect(() => {
    if (config.handId !== 'metal_detector') {
      fossilScanActiveRef.current = false;
      if (lastFossilTierRef.current !== 'idle') {
        lastFossilTierRef.current = 'idle';
        onFossilProximityChangeRef.current?.('idle');
      }
    }
  }, [config.handId]);

  useEffect(() => {
    if (!fossilActionTrigger || fossilActionTrigger.seq === lastFossilActionSeqRef.current) {
      return;
    }
    lastFossilActionSeqRef.current = fossilActionTrigger.seq;
    if (configRef.current.handId !== 'metal_detector') return;
    if (fossilDigAnimRef.current?.active) return;

    const now = performance.now();
    const s = stateRef.current;
    const spots = fossilSpotsRef.current;
    let nearestIdx = -1;
    let nearestDist = Infinity;
    for (let i = 0; i < spots.length; i++) {
      const d = Math.hypot(s.x - spots[i].x, s.y - spots[i].y);
      if (d < nearestDist) {
        nearestDist = d;
        nearestIdx = i;
      }
    }

    // If standing right on top of a hidden fossil -> EPIC Giant Summoned Shovel Dig!
    if (nearestIdx !== -1 && nearestDist <= FOSSIL_DIG_DIST) {
      const digSpot = spots[nearestIdx];
      s.waypoints = [];
      pendingTargetNodeRef.current = null;
      if (miningRef.current.active) {
        miningRef.current.active = false;
        miningRef.current.node = null;
        setIsMiningUi(false);
      }
      const fossil = pickRandomFossil();
      getFossilImg(fossil.id);
      fossilDigAnimRef.current = {
        active: true,
        x: Math.round(digSpot.x),
        y: Math.round(digSpot.y),
        startedAt: now,
        impactFired: false,
        rewardFired: false,
        fossil,
      };
      // Replace dug spot immediately with a new hidden spot elsewhere
      const others = spots.filter((_, i) => i !== nearestIdx);
      others.push(spawnSafeFossilSpot(others, { x: s.x, y: s.y }));
      fossilSpotsRef.current = others;
      fossilRadarWavesRef.current.push({
        x: s.x,
        y: s.y,
        startedAt: now,
        maxRadius: 260,
      });
      return;
    }

    // Otherwise unleash giant expanding full-map radar scan wave!
    fossilScanActiveRef.current = true;
    fossilRadarWavesRef.current.push({
      x: s.x,
      y: s.y,
      startedAt: now,
      maxRadius: 2800,
    });
    const tier: 'far' | 'near' | 'closer' =
      nearestDist <= FOSSIL_CLOSER_DIST
        ? 'closer'
        : nearestDist <= FOSSIL_NEAR_DIST
          ? 'near'
          : 'far';
    lastFossilTierRef.current = tier;
    onFossilProximityChangeRef.current?.(tier);
    playFossilSonarSound(tier);
  }, [fossilActionTrigger]);

  useEffect(() => {
    if (!manualAction || manualAction === 'idle') return;
    stateRef.current.waypoints = [];
    pendingTargetNodeRef.current = null;
    if (miningRef.current.active) {
      miningRef.current.active = false;
      miningRef.current.node = null;
      setIsMiningUi(false);
    }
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
    pendingTargetNodeRef.current = null;
    if (miningRef.current.active) {
      miningRef.current.active = false;
      miningRef.current.node = null;
      setIsMiningUi(false);
    }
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
    pendingTargetNodeRef.current = null;
    if (miningRef.current.active) {
      miningRef.current.active = false;
      miningRef.current.node = null;
      setIsMiningUi(false);
    }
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
    pendingTargetNodeRef.current = null;
    if (miningRef.current.active) {
      miningRef.current.active = false;
      miningRef.current.node = null;
      setIsMiningUi(false);
    }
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
    pendingTargetNodeRef.current = null;
    if (miningRef.current.active) {
      miningRef.current.active = false;
      miningRef.current.node = null;
      setIsMiningUi(false);
    }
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
    pendingTargetNodeRef.current = null;
    if (miningRef.current.active) {
      miningRef.current.active = false;
      miningRef.current.node = null;
      setIsMiningUi(false);
    }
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
    pendingTargetNodeRef.current = null;
    if (miningRef.current.active) {
      miningRef.current.active = false;
      miningRef.current.node = null;
      setIsMiningUi(false);
    }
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

  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(
    new Map()
  );
  const pinchRef = useRef<{
    startDist: number;
    startZoom: number;
    lastMidX: number;
    lastMidY: number;
  } | null>(null);

  const respawnMapRef = useRef<Map<string, number>>(new Map());
  const sparksRef = useRef<MineSpark[]>([]);
  const hoveredNodeIdRef = useRef<string | null>(null);
  const nearbyNodeRef = useRef<OreNodeSpec | null>(null);

  const miningRef = useRef<{
    active: boolean;
    node: OreNodeSpec | null;
    startedAt: number;
    lastHitIndex: number;
  }>({
    active: false,
    node: null,
    startedAt: 0,
    lastHitIndex: -1,
  });

  const pendingTargetNodeRef = useRef<OreNodeSpec | null>(null);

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
    x: DESERT_SPAWN.x,
    y: DESERT_SPAWN.y,
    view: config.view,
    dirX: 0,
    dirY: config.view === 'back' ? -1 : 1,
    waypoints: [],
    keys: new Set<string>(),
    clickMarker: null,
    aspect: 16 / 9,
  });

  const camRef = useRef({
    focusX: DESERT_SPAWN.x,
    focusY: DESERT_SPAWN.y - 36,
    camX: 0,
    camY: 0,
    viewW: 1138,
    viewH: DESERT_BASE_VIEW_H,
  });

  useEffect(() => {
    stateRef.current.view = config.view;
    stateRef.current.dirX = 0;
    stateRef.current.dirY = config.view === 'back' ? -1 : 1;
  }, [config.view]);

  useEffect(() => {
    playerCacheRef.current.forEach((c) => releaseCanvasMemory(c));
    playerCacheRef.current.clear();
  }, [config]);

  const spawnRockSparks = (node: OreNodeSpec) => {
    const cx = node.x + node.w * 0.5;
    const cy = node.y + node.h * 0.48;
    const palette = ['#FDE047', '#FB923C', '#C084FC', '#38BDF8', '#E7E5E4'];
    for (let i = 0; i < 8; i++) {
      const ang = -Math.PI + Math.random() * Math.PI * 2;
      const spd = 48 + Math.random() * 90;
      sparksRef.current.push({
        x: cx + (Math.random() - 0.5) * 18,
        y: cy + (Math.random() - 0.5) * 14,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.25,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    }
  };

  const beginMiningNode = (node: OreNodeSpec) => {
    unlockMiningAudio();
    const now = performance.now();
    const respawnAt = respawnMapRef.current.get(node.id) ?? 0;
    if (respawnAt > now) return;

    if (!ownsPickaxeRef.current) {
      setPrompt({ mode: 'unowned' });
      return;
    }
    if (durabilityRef.current <= 0) {
      playPickaxeBreakSound();
      setPrompt({ mode: 'broken' });
      return;
    }
    if (configRef.current.handId !== 'wooden_pickaxe') {
      setPrompt({ mode: 'unequipped' });
      return;
    }

    // Face the ore rock cleanly
    stateRef.current.view = node.groundY <= stateRef.current.y ? 'back' : 'front';
    stateRef.current.waypoints = [];
    if (manualActionRef.current) onClearActionRef.current();

    miningRef.current = {
      active: true,
      node,
      startedAt: now,
      lastHitIndex: -1,
    };
    setIsMiningUi(true);
    setMiningProgress(0);
  };

  const handleStartNearbyMining = () => {
    const node = nearbyNodeRef.current;
    if (!node || miningRef.current.active) return;
    beginMiningNode(node);
  };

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
        pendingTargetNodeRef.current = null;
        if (miningRef.current.active) {
          miningRef.current.active = false;
          miningRef.current.node = null;
          setIsMiningUi(false);
        }
        if (manualActionRef.current) {
          onClearActionRef.current();
        }
      } else if (k === ' ') {
        if (nearbyNodeRef.current && !miningRef.current.active) {
          e.preventDefault();
          beginMiningNode(nearbyNodeRef.current);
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
    notifyMapTransitionWarmup(2800);
    if (!viewBufRef.current) {
      viewBufRef.current = document.createElement('canvas');
    }
    if (!upBufRef.current) {
      upBufRef.current = document.createElement('canvas');
    }
    if (!bakedRef.current) {
      bakedRef.current = buildDesertWorld();
    }

    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;
    let lastNearbyCheckId: string | null = null;

    const resize = () => {
      const vw = Math.max(320, window.innerWidth);
      const vh = Math.max(200, window.innerHeight);
      const dpr = getEffectiveDpr(vw);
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
      const speed = 185 * getMountSpeedMultiplier(configRef.current.mountId);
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

        if (isDesertWalkable(s.x + vx, s.y)) {
          s.x += vx;
          moving = true;
        }
        if (isDesertWalkable(s.x, s.y + vy)) {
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

      const s = stateRef.current;
      const prevX = s.x;
      const prevY = s.y;
      const moving = stepPhysics(dt);
      const vx = dt > 0.0005 ? (s.x - prevX) / dt : 0;
      const vy = dt > 0.0005 ? (s.y - prevY) / dt : 0;
      const baked = bakedRef.current!;

      // Auto-trigger mining once player arrives at clicked ore rock
      if (!moving && pendingTargetNodeRef.current && !miningRef.current.active) {
        const targetNode = pendingTargetNodeRef.current;
        pendingTargetNodeRef.current = null;
        const d = Math.hypot(
          s.x - targetNode.interactSpot.x,
          s.y - targetNode.interactSpot.y
        );
        if (d < 54) {
          beginMiningNode(targetNode);
        }
      }
      if (!moving && pendingMerchantRef.current) {
        pendingMerchantRef.current = false;
        const dm = Math.hypot(
          s.x - DESERT_MERCHANT_NPC.interactSpot.x,
          s.y - DESERT_MERCHANT_NPC.interactSpot.y
        );
        if (dm < 76) {
          setMerchantOpen(true);
        }
      }

      // Advance active mining progress, swing SFX & particle bursts
      if (miningRef.current.active && miningRef.current.node) {
        const elapsed = now - miningRef.current.startedAt;
        const progress = Math.min(1, elapsed / MINING_DURATION_MS);
        setMiningProgress(progress);

        const hitStep = Math.floor((elapsed - 200) / 440);
        if (hitStep >= 0 && hitStep <= 2 && hitStep > miningRef.current.lastHitIndex) {
          miningRef.current.lastHitIndex = hitStep;
          playPickaxeStrikeSound(hitStep);
          spawnRockSparks(miningRef.current.node);
        }

        if (elapsed >= MINING_DURATION_MS) {
          const finishedNode = miningRef.current.node;
          miningRef.current.active = false;
          miningRef.current.node = null;
          setIsMiningUi(false);
          setMiningProgress(0);

          respawnMapRef.current.set(finishedNode.id, now + ORE_RESPAWN_MS);
          const outcome = onMineOreSuccessRef.current(finishedNode.affinity);
          if (outcome) {
            playOreDropSound(outcome.ore.rarity);
            if (outcome.durabilityAfter <= 0) {
              window.setTimeout(() => playPickaxeBreakSound(), 260);
            }
            const noticeId = Date.now();
            setDropNotice({
              id: noticeId,
              ore: outcome.ore,
              durabilityAfter: outcome.durabilityAfter,
            });
            window.setTimeout(() => {
              setDropNotice((cur) => (cur?.id === noticeId ? null : cur));
            }, 2600);
          }
        }
      }

      // Update spark particles
      if (sparksRef.current.length > 0) {
        sparksRef.current = sparksRef.current.filter((sp) => {
          sp.life += dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.vy += 260 * dt;
          return sp.life < sp.maxLife;
        });
      }

      // Detect nearest available ore node for HUD button
      let closest: OreNodeSpec | null = null;
      let closestDist = 104;
      if (!moving) {
        for (const node of DESERT_ORE_NODES) {
          if ((respawnMapRef.current.get(node.id) ?? 0) > now) continue;
          const d = Math.hypot(
            s.x - node.interactSpot.x,
            s.y - node.interactSpot.y
          );
          if (d < closestDist) {
            closestDist = d;
            closest = node;
          }
        }
      }
      nearbyNodeRef.current = closest;
      const closestId = closest?.id ?? null;
      if (closestId !== lastNearbyCheckId) {
        lastNearbyCheckId = closestId;
        setNearbyOreNode(closest);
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
        hoaThanFiresRef.current = hoaThanFiresRef.current.filter((f) => f.expiresAt > now);
      }
      const handId = configRef.current.handId;
      if (
        !lowQ &&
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
          miningRef.current.active ||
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
          miningRef.current.active ||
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
          miningRef.current.active ||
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
          miningRef.current.active ||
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
          miningRef.current.active ||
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
                  : miningRef.current.active
                    ? 'mine'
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
        activeAction !== 'hoa_than_cast' &&
        activeAction !== 'mine';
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
            sitting: false,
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

      // Camera view sizing scaled cleanly with zoom and clamped to Desert bounds
      const z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoomRef.current));
      const baseViewH =
        s.aspect < 1
          ? Math.min(
              920,
              Math.round(DESERT_BASE_VIEW_H / Math.max(0.78, s.aspect * 1.02))
            )
          : DESERT_BASE_VIEW_H;
      const rawViewH = baseViewH / z;
      const rawViewW = rawViewH * s.aspect;
      const fitScale = Math.max(1, rawViewW / DESERT_W, rawViewH / DESERT_H);
      const cam = camRef.current;
      cam.viewW = rawViewW / fitScale;
      cam.viewH = rawViewH / fitScale;

      if (!pinchRef.current) {
        const targetFX = s.x;
        const targetFY = s.y - 34;
        cam.focusX += (targetFX - cam.focusX) * Math.min(1, dt * 8);
        cam.focusY += (targetFY - cam.focusY) * Math.min(1, dt * 8);
      }

      cam.camX = Math.max(0, Math.min(DESERT_W - cam.viewW, cam.focusX - cam.viewW / 2));
      cam.camY = Math.max(0, Math.min(DESERT_H - cam.viewH, cam.focusY - cam.viewH / 2));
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
        const srcW = Math.min(bufW, DESERT_W - ixCamX);
        const srcH = Math.min(bufH, DESERT_H - ixCamY);

        for (const tile of baked.groundTiles) {
          const tLeft = tile.x;
          const tRight = tile.x + tile.canvas.width;
          const visLeft = Math.max(ixCamX, tLeft);
          const visRight = Math.min(ixCamX + srcW, tRight);
          if (visRight <= visLeft) continue;
          const sliceW = visRight - visLeft;
          vCtx.drawImage(
            tile.canvas,
            visLeft - tLeft,
            ixCamY,
            sliceW,
            srcH,
            visLeft - ixCamX,
            0,
            sliceW,
            srcH
          );
        }

        vCtx.save();
        vCtx.translate(-ixCamX, -ixCamY);

        // Oasis animated water glints rendered on top of baked ground BEFORE Y-sorted characters/props
        drawOasisAnimatedWater(vCtx, tick);

        // Live fossil proximity reporting (keeps hidden spots completely invisible!)
        if (configRef.current.handId === 'metal_detector' && fossilScanActiveRef.current) {
          if (now - lastProximityReportAtRef.current >= 120) {
            lastProximityReportAtRef.current = now;
            let bestDist = Infinity;
            for (const fp of fossilSpotsRef.current) {
              const d = Math.hypot(s.x - fp.x, s.y - fp.y);
              if (d < bestDist) bestDist = d;
            }
            const nextTier: 'far' | 'near' | 'closer' | 'dig' =
              bestDist <= FOSSIL_DIG_DIST
                ? 'dig'
                : bestDist <= FOSSIL_CLOSER_DIST
                  ? 'closer'
                  : bestDist <= FOSSIL_NEAR_DIST
                    ? 'near'
                    : 'far';
            if (nextTier !== lastFossilTierRef.current) {
              lastFossilTierRef.current = nextTier;
              onFossilProximityChangeRef.current?.(nextTier);
            }
          }
        }

        // Giant full-map expanding radar scan wave on top of sand!
        if (fossilRadarWavesRef.current.length > 0) {
          fossilRadarWavesRef.current = fossilRadarWavesRef.current.filter((wave) => {
            const elapsed = now - wave.startedAt;
            const t = elapsed / FOSSIL_SCAN_DURATION_MS;
            if (t >= 1) return false;
            const easeOut = 1 - Math.pow(1 - t, 2.2);
            const r = Math.max(12, easeOut * wave.maxRadius);
            const alpha = Math.max(0, (1 - t) * 0.82);

            vCtx.save();
            // Soft shimmering wide radar sweep band across entire desert
            vCtx.beginPath();
            vCtx.ellipse(wave.x, wave.y, r, r * 0.56, 0, 0, Math.PI * 2);
            vCtx.lineWidth = Math.max(4, 34 * (1 - t * 0.6));
            vCtx.strokeStyle = `rgba(45, 212, 191, ${alpha * 0.24})`;
            vCtx.stroke();

            // Crisp glowing cyan-gold outer sonar wave edge
            vCtx.beginPath();
            vCtx.ellipse(wave.x, wave.y, r, r * 0.56, 0, 0, Math.PI * 2);
            vCtx.lineWidth = 3.5;
            vCtx.strokeStyle = `rgba(254, 240, 138, ${alpha * 0.85})`;
            vCtx.stroke();

            // Secondary trailing inner echo ring
            if (r > 70) {
              vCtx.beginPath();
              vCtx.ellipse(wave.x, wave.y, r * 0.82, r * 0.82 * 0.56, 0, 0, Math.PI * 2);
              vCtx.lineWidth = 2.2;
              vCtx.strokeStyle = `rgba(52, 211, 153, ${alpha * 0.55})`;
              vCtx.stroke();
            }
            vCtx.restore();
            return true;
          });
        }

        // Camera micro-shake during giant summoned shovel slam!
        const digAnimNow = fossilDigAnimRef.current;
        if (digAnimNow?.active) {
          const el = now - digAnimNow.startedAt;
          if (el >= 540 && el <= 760) {
            const shakeP = 1 - (el - 540) / 220;
            const shakeMag = shakeP * 6.5;
            vCtx.translate(
              Math.round((Math.random() - 0.5) * shakeMag * 2),
              Math.round((Math.random() - 0.5) * shakeMag * 1.4)
            );
          }
        }

        if (s.clickMarker && now < s.clickMarker.until) {
          drawPixelTargetRing(vCtx, s.clickMarker.x, s.clickMarker.y, 10, 5, '#F59E0B');
        }

        const mineAnimTick = miningRef.current.active
          ? now - miningRef.current.startedAt
          : tick;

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
                      : activeAction === 'mine'
                        ? Math.floor(((mineAnimTick % 440) / 440) * 4)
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
                  : activeAction === 'mine'
                    ? pFrame * 110 + 40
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

        const minX = ixCamX - 300;
        const maxX = ixCamX + bufW + 300;
        const minY = ixCamY - 260;
        const maxY = ixCamY + bufH + 260;

        hoaThanTrailRef.current = updateAndDrawHoaThanTrail(
          vCtx,
          hoaThanTrailRef.current,
          dt
        );

        type RenderEntry =
          | { kind: 'prop'; groundY: number; prop: (typeof baked.props)[number] }
          | { kind: 'ore'; groundY: number; node: OreNodeSpec }
          | { kind: 'fire'; groundY: number; fire: HoaThanGroundFire }
          | { kind: 'pet'; groundY: number; petId: PetId }
          | { kind: 'remote_pet'; groundY: number; rp: RemotePlayerEntity }
          | { kind: 'remote_player'; groundY: number; rp: RemotePlayerEntity }
          | { kind: 'merchant_npc'; groundY: number }
          | { kind: 'player'; groundY: number };

        const renderList: RenderEntry[] = [
          { kind: 'player', groundY: s.y },
          { kind: 'merchant_npc', groundY: DESERT_MERCHANT_NPC.groundY },
        ];
        if (curPetId) {
          renderList.push({
            kind: 'pet',
            groundY: petStateRef.current.y,
            petId: curPetId,
          });
        }

        const remotePlayers = mpRoom ? mpRoom.getRemotePlayers() : [];
        for (const rp of remotePlayers) {
          if (
            rp.x + 140 >= minX &&
            rp.x - 140 <= maxX &&
            rp.y + 140 >= minY &&
            rp.y - 180 <= maxY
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

        for (const prop of baked.props) {
          if (
            prop.x + prop.canvas.width < minX ||
            prop.x > maxX ||
            prop.y + prop.canvas.height < minY ||
            prop.y > maxY
          ) {
            continue;
          }
          renderList.push({ kind: 'prop', groundY: prop.groundY, prop });
        }

        for (const node of DESERT_ORE_NODES) {
          if (
            node.x + node.w < minX ||
            node.x > maxX ||
            node.y + node.h < minY ||
            node.y > maxY
          ) {
            continue;
          }
          renderList.push({ kind: 'ore', groundY: node.groundY, node });
        }

        renderList.sort((a, b) => a.groundY - b.groundY);

        for (const entry of renderList) {
          if (entry.kind === 'prop') {
            vCtx.drawImage(entry.prop.canvas, entry.prop.x, entry.prop.y);
          } else if (entry.kind === 'ore') {
            const respawnAt = respawnMapRef.current.get(entry.node.id) ?? 0;
            const isMiningTarget =
              miningRef.current.active && miningRef.current.node?.id === entry.node.id;
            const isHovered = hoveredNodeIdRef.current === entry.node.id;
            drawDesertOreNode(
              vCtx,
              entry.node,
              baked,
              tick,
              now,
              respawnAt,
              isMiningTarget,
              isHovered
            );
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
          } else if (entry.kind === 'merchant_npc') {
            const dNpc = Math.hypot(
              s.x - DESERT_MERCHANT_NPC.interactSpot.x,
              s.y - DESERT_MERCHANT_NPC.interactSpot.y
            );
            drawDesertMerchantNpc(
              vCtx,
              tick,
              DESERT_MERCHANT_NPC.x,
              DESERT_MERCHANT_NPC.groundY,
              hoveredMerchantRef.current,
              dNpc < 92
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

        // Crisp flying pickaxe / shovel burst sparks
        for (const sp of sparksRef.current) {
          vCtx.fillStyle = sp.color;
          vCtx.fillRect(Math.round(sp.x), Math.round(sp.y), 3, 3);
        }

        // EPIC Overhead Summon Portal -> Giant Character-Tall Shovel Slam -> Unearthed Fossil Reveal!
        const dig = fossilDigAnimRef.current;
        if (dig?.active) {
          const el = now - dig.startedAt;
          if (el >= 540 && !dig.impactFired) {
            dig.impactFired = true;
            playShovelImpactSound();
            // Massive golden-sand explosion burst!
            for (let i = 0; i < 28; i++) {
              const ang = Math.random() * Math.PI * 2;
              const spd = 65 + Math.random() * 145;
              sparksRef.current.push({
                x: dig.x,
                y: dig.y - 4,
                vx: Math.cos(ang) * spd,
                vy: -Math.abs(Math.sin(ang) * spd) - 55,
                life: 0,
                maxLife: 0.45 + Math.random() * 0.35,
                color:
                  i % 4 === 0
                    ? '#FEF08A'
                    : i % 3 === 0
                      ? '#EAB308'
                      : i % 2 === 0
                        ? '#D6B17C'
                        : '#9A7243',
              });
            }
          }
          if (el >= 880 && !dig.rewardFired) {
            dig.rewardFired = true;
            onDigFossilSuccessRef.current?.(dig.fossil);
          }

          if (el >= FOSSIL_DIG_DURATION_MS) {
            dig.active = false;
            fossilDigAnimRef.current = null;
          } else {
            const portalCx = dig.x;
            const portalCy = dig.y - 134;
            const portalOpen =
              el < 240
                ? el / 240
                : el > 1060
                  ? Math.max(0, 1 - (el - 1060) / 340)
                  : 1;

            vCtx.save();

            // Vertical summoning light beam from portal to sand spot
            if (portalOpen > 0.05 && el < 980) {
              const beamAlpha = portalOpen * (el < 540 ? 0.3 : 0.16);
              const grad = vCtx.createLinearGradient(portalCx, portalCy, dig.x, dig.y);
              grad.addColorStop(0, `rgba(254, 240, 138, ${beamAlpha})`);
              grad.addColorStop(0.55, `rgba(45, 212, 191, ${beamAlpha * 0.75})`);
              grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
              vCtx.fillStyle = grad;
              vCtx.fillRect(dig.x - 24 * portalOpen, portalCy, 48 * portalOpen, dig.y - portalCy);
            }

            // Ground impact crater & shockwave ring right after shovel slams
            if (el >= 540) {
              const impT = Math.min(1, (el - 540) / 480);
              vCtx.fillStyle = 'rgba(72, 48, 22, 0.55)';
              vCtx.beginPath();
              vCtx.ellipse(dig.x, dig.y + 2, 18, 8, 0, 0, Math.PI * 2);
              vCtx.fill();

              vCtx.beginPath();
              vCtx.ellipse(dig.x, dig.y + 2, 16 + impT * 92, 8 + impT * 46, 0, 0, Math.PI * 2);
              vCtx.lineWidth = Math.max(1.5, 5 * (1 - impT));
              vCtx.strokeStyle = `rgba(254, 240, 138, ${(1 - impT) * 0.9})`;
              vCtx.stroke();
            }

            // Giant Character-Tall Relic Shovel emerging & plunging down!
            const shovelCanvas = getGiantShovelCanvas();
            const shovelDrawW = 48; // crisp ~1.1x native
            const shovelDrawH = 96; // as tall as the character!
            let shovelY = portalCy - 60;
            let shovelAlpha = 1;
            let shovelScaleY = 1;
            if (el < 240) {
              shovelAlpha = 0;
            } else if (el < 540) {
              // Emerges out of portal and accelerates straight down!
              const dropT = (el - 240) / 300;
              const accel = dropT * dropT * dropT;
              shovelY = portalCy - 45 + accel * (dig.y - (portalCy - 45) + 18);
              shovelScaleY = 0.92 + dropT * 0.14;
              // Crisp vertical speed streak behind falling shovel
              vCtx.fillStyle = 'rgba(254, 240, 138, 0.45)';
              vCtx.fillRect(dig.x - 10, Math.max(portalCy, shovelY - 120), 20, 40);
            } else if (el < 980) {
              // Buried upright in the sand with subtle recoil wobble!
              const wob = el < 680 ? Math.sin((el - 540) * 0.09) * (1 - (el - 540) / 140) * 4 : 0;
              shovelY = dig.y + 18 + wob * 0.4;
              shovelScaleY = 0.88;
            } else {
              // Dissolves skyward with golden fade
              const fT = (el - 980) / 440;
              shovelY = dig.y + 18 - fT * 28;
              shovelAlpha = Math.max(0, 1 - fT);
            }

            if (shovelAlpha > 0.02) {
              vCtx.globalAlpha = shovelAlpha;
              vCtx.drawImage(
                shovelCanvas,
                Math.round(dig.x - shovelDrawW / 2),
                Math.round(shovelY - shovelDrawH),
                shovelDrawW,
                Math.round(shovelDrawH * shovelScaleY)
              );
              vCtx.globalAlpha = 1;
            }

            // Overhead glowing arcane golden-cyan summon portal
            if (portalOpen > 0.02) {
              const rx = 44 * portalOpen;
              const ry = 14 * portalOpen;
              vCtx.fillStyle = 'rgba(13, 148, 136, 0.45)';
              vCtx.beginPath();
              vCtx.ellipse(portalCx, portalCy, rx + 8, ry + 5, 0, 0, Math.PI * 2);
              vCtx.fill();

              vCtx.fillStyle = 'rgba(254, 240, 138, 0.78)';
              vCtx.beginPath();
              vCtx.ellipse(portalCx, portalCy, rx, ry, 0, 0, Math.PI * 2);
              vCtx.fill();

              vCtx.fillStyle = 'rgba(255, 255, 255, 0.92)';
              vCtx.beginPath();
              vCtx.ellipse(portalCx, portalCy, rx * 0.62, ry * 0.56, 0, 0, Math.PI * 2);
              vCtx.fill();

              // Rotating pixel rune sparks orbiting portal rim
              for (let r = 0; r < 6; r++) {
                const a = tick * 0.006 + (r / 6) * Math.PI * 2;
                const px = portalCx + Math.cos(a) * rx * 1.1;
                const py = portalCy + Math.sin(a) * ry * 1.1;
                vCtx.fillStyle = r % 2 === 0 ? '#FEF08A' : '#67E8F9';
                vCtx.fillRect(Math.round(px) - 2, Math.round(py) - 2, 4, 4);
              }
            }

            // Unearthed Pixel HD Fossil floating overhead out of crater!
            if (el >= 700) {
              const popT = Math.min(1, (el - 700) / 560);
              const fArc = Math.sin(popT * Math.PI * 0.5) * 68;
              const fy = dig.y - 24 - fArc;
              const fAlpha = el > 1220 ? Math.max(0, 1 - (el - 1220) / 200) : 1;
              const isRare = dig.fossil.rarity === 'rare';
              const iconSize = isRare ? 50 : 42;

              // Radiant halo glow behind unearthed fossil
              vCtx.globalAlpha = fAlpha * (isRare ? 0.8 : 0.55);
              vCtx.fillStyle = isRare ? '#FDE047' : '#5EEAD4';
              vCtx.beginPath();
              vCtx.arc(dig.x, fy, iconSize * 0.62, 0, Math.PI * 2);
              vCtx.fill();

              const fImg = getFossilImg(dig.fossil.id);
              if (fImg && fImg.complete) {
                vCtx.globalAlpha = fAlpha;
                vCtx.imageSmoothingEnabled = false;
                vCtx.drawImage(
                  fImg,
                  Math.round(dig.x - iconSize / 2),
                  Math.round(fy - iconSize / 2),
                  iconSize,
                  iconSize
                );
              }
              vCtx.globalAlpha = 1;
            }

            vCtx.restore();
          }
        }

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
          upBufRef.current!,
          !shouldUseSmoothBlit()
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
      releaseCanvasMemory(viewBufRef.current);
      releaseCanvasMemory(upBufRef.current);
      playerCacheRef.current.forEach((c) => releaseCanvasMemory(c));
      playerCacheRef.current.clear();
      releaseDesertWorld(bakedRef.current);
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

  const findHitOreNode = (wx: number, wy: number): OreNodeSpec | null => {
    for (const node of DESERT_ORE_NODES) {
      if (
        wx >= node.x - 10 &&
        wx <= node.x + node.w + 10 &&
        wy >= node.y - 10 &&
        wy <= node.y + node.h + 10
      ) {
        return node;
      }
    }
    return null;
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
    unlockMiningAudio();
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

    if (miningRef.current.active) {
      miningRef.current.active = false;
      miningRef.current.node = null;
      setIsMiningUi(false);
    }

    const mpRoomNow = multiplayerRoomRef?.current;
    if (mpRoomNow) {
      const hitRemote = findRemotePlayerAtPoint(
        mpRoomNow.getRemotePlayers(),
        wx,
        wy
      );
      if (hitRemote) {
        pendingTargetNodeRef.current = null;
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
          const { target, waypoints } = findDesertPath(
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
        if (manualActionRef.current) onClearActionRef.current();
        return;
      }
    }
    pendingInteractRemotePidRef.current = null;
    if (selectedRemotePidRef.current) {
      onSelectRemotePlayerRef.current?.(null, null);
    }

    const mHit = DESERT_MERCHANT_NPC.hitRect;
    if (wx >= mHit.x1 && wx <= mHit.x2 && wy >= mHit.y1 && wy <= mHit.y2) {
      pendingTargetNodeRef.current = null;
      const dMerchant = Math.hypot(
        s.x - DESERT_MERCHANT_NPC.interactSpot.x,
        s.y - DESERT_MERCHANT_NPC.interactSpot.y
      );
      if (dMerchant < 78) {
        setMerchantOpen(true);
      } else {
        const { target, waypoints } = findDesertPath(
          s.x,
          s.y,
          DESERT_MERCHANT_NPC.interactSpot.x,
          DESERT_MERCHANT_NPC.interactSpot.y
        );
        s.waypoints = waypoints;
        s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 800 };
        pendingMerchantRef.current = true;
      }
      if (manualActionRef.current) onClearActionRef.current();
      return;
    }
    pendingMerchantRef.current = false;

    const hitNode = findHitOreNode(wx, wy);
    if (hitNode) {
      const respawnAt = respawnMapRef.current.get(hitNode.id) ?? 0;
      const now = performance.now();
      if (respawnAt > now) {
        // Still respawning: walk near it smoothly
        const { target, waypoints } = findDesertPath(
          s.x,
          s.y,
          hitNode.interactSpot.x,
          hitNode.interactSpot.y
        );
        s.waypoints = waypoints;
        s.clickMarker = { x: target.x, y: target.y, until: now + 700 };
        return;
      }

      const distToSpot = Math.hypot(
        s.x - hitNode.interactSpot.x,
        s.y - hitNode.interactSpot.y
      );
      if (distToSpot < 54) {
        beginMiningNode(hitNode);
      } else {
        const { target, waypoints } = findDesertPath(
          s.x,
          s.y,
          hitNode.interactSpot.x,
          hitNode.interactSpot.y
        );
        s.waypoints = waypoints;
        s.clickMarker = { x: target.x, y: target.y, until: now + 800 };
        pendingTargetNodeRef.current = hitNode;
      }
      if (manualActionRef.current) onClearActionRef.current();
      return;
    }

    pendingTargetNodeRef.current = null;
    const { target, waypoints } = findDesertPath(s.x, s.y, wx, wy);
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
      return;
    }

    const canvas = canvasRef.current;
    if (canvas) {
      const { wx, wy } = pointerToWorld(e.clientX, e.clientY);
      const hitNode = findHitOreNode(wx, wy);
      const overRemotePlayer = Boolean(
        multiplayerRoomRef?.current &&
          findRemotePlayerAtPoint(
            multiplayerRoomRef.current.getRemotePlayers(),
            wx,
            wy
          )
      );
      hoveredNodeIdRef.current = hitNode?.id ?? null;
      const mh = DESERT_MERCHANT_NPC.hitRect;
      const overMerchant = wx >= mh.x1 && wx <= mh.x2 && wy >= mh.y1 && wy <= mh.y2;
      hoveredMerchantRef.current = overMerchant;
      canvas.style.cursor = hitNode || overRemotePlayer || overMerchant ? 'pointer' : 'default';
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
        className="block w-full h-full touch-none cursor-pointer"
      />
      <MiningHudControl
        ownsPickaxe={ownsPickaxe}
        isHoldingPickaxe={config.handId === 'wooden_pickaxe'}
        pickaxeDurability={pickaxeDurability}
        coins={coins}
        nearbyOreLabel={nearbyOreNode?.label ?? null}
        isMining={isMiningUi}
        miningProgress={miningProgress}
        dropNotice={dropNotice}
        prompt={prompt}
        onStartMining={handleStartNearbyMining}
        onEquipPickaxe={onEquipPickaxe}
        onRepairPickaxe={onRepairPickaxe}
        onGoToXomCui={onGoToXomCui}
        onDismissPrompt={() => setPrompt(null)}
      />
      {merchantOpen && onBuyMetalDetector && onToggleMetalDetector && (
        <DesertMerchantModal
          coins={coins}
          archaeologyBadges={archaeologyBadges}
          fossils={
            fossils ?? {
              hoa_thach_oc_xoan: 0,
              hoa_thach_la_duong_xi: 0,
              hoa_thach_bo_ba_thuy: 0,
              hoa_thach_khung_long: 0,
              hoa_thach_ho_phach: 0,
            }
          }
          ownsMetalDetector={ownsMetalDetector}
          isHoldingMetalDetector={config.handId === 'metal_detector'}
          onBuyMetalDetector={onBuyMetalDetector}
          onToggleHoldMetalDetector={onToggleMetalDetector}
          onExchangeFossil={(fid) => onExchangeFossil?.(fid)}
          onExchangeAllFossils={() => onExchangeAllFossils?.()}
          onClose={() => setMerchantOpen(false)}
        />
      )}
    </>
  );
};
