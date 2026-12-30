import React, { useEffect, useRef, useState } from 'react';
import { FISH_STAMINA_MAX, FishSpeciesMeta, getMountSpeedMultiplier } from '../data/activityCatalogs';
import { canFeedEggPet, EGG_FEED_COSTS, EggPetId, getEggPetDisplayLevel, OwnedEggPet, PetId } from '../data/petCatalog';
import { BASE2_CENTER_X, BASE2_TOP_PAD, renderBase2ToCanvas } from '../engine/base2Renderer';
import { createMountVfxController, drawMountGroundVfx, getMountFlightLeanAngle, getMountWorldTransform, MountVfxController, updateMountVfxController } from '../engine/mountEffects';
import { isActionSuspendingHandItem } from '../engine/mountRenderer';
import { createEggPetFollowerState, createPetFollowerState, drawEggPetFollower, drawPetFollower, EggPetFollowerState, getEggPetWorldHitRect, PetFollowerState, triggerEggPetGiftRain, updateEggPetFollower, updatePetFollower } from '../engine/petRenderer';
import { drawPremiumAvatarEffects } from '../engine/premiumEffects';
import { createFishingSession, detectFishingSpot, drawActiveFishingWorld, FishingHudState, FishingSession, getFishingHudSnapshot, pullFishingLine, startFishingCast, updateFishingSession } from '../engine/fishingEngine';
import { computeRemoteFanScreenPos, findRemotePlayerAtPoint, MultiplayerRoomManager, REMOTE_CLOSE_RADIUS, REMOTE_INTERACT_RADIUS, RemotePlayerEntity } from '../engine/multiplayerClient';
import { SelectedRemotePlayer } from './PlayerInteractOverlay';
import { drawAllOverheadNameplatesOnScreen, drawRemoteMultiplayerPlayer, getAvatarNameplateOffsetY, NameplateDrawItem } from '../engine/playerNameplateRenderer';
import { drawPixelTargetRing } from '../engine/pixelHouseRenderer';
import { BakedXomCuiWorld, buildXomCuiWorld, drawRiverOverlay, releaseXomCuiWorld } from '../engine/xomCuiRenderer';
import { drawShopAnimatedAccent } from '../engine/xomCuiTownProps';
import { drawLot6HarborWater, drawLot6ThousandSunnyShip, drawRestaurantDoorAndWelcomeOverlay, drawSanrioDoorAndWelcomeOverlay, LOT6_HARBOR_ARCH_HIT_RECT, LOT6_HARBOR_HIT_RECT, LOT6_HARBOR_RENDER_RECT, LOT6_INTERACT_SPOT, LOT6_SHIP_RENDER, LOT6_WATER_RECT } from '../engine/xomCuiLotProps';
import { clearNpcFrameCache, createXomCuiNpcs, drawVillageNpc, updateXomCuiNpcs, VillageNpc } from '../engine/xomCuiNpcs';
import { blitViewportSmooth, getEffectiveDpr, getPlayerSpriteCacheLimit, getTargetFrameIntervalMs, isLowQualityMode, notifyMapTransitionWarmup, releaseCanvasMemory, reportFrameRenderDuration, shouldUseSmoothBlit, subscribePerformanceMode } from '../engine/displaySettings';
import { EGG_STATION_STALL, findXomCuiPath, FORGE_STALL, FURNITURE_STORE_STALL, HAIR_SALON_SEAT, isXomCuiWalkable, PARK_GATE_INTERACT, Point2D, RESTAURANT_STALL, RIVER_TOP_Y, SANRIO_STORE_STALL, SHOWROOM_STALL, UPGRADE_STALL, XOM_CUI_BASE_VIEW_H, XOM_CUI_BUILDING_BODIES, XOM_CUI_H, XOM_CUI_ORDER_BOARD, XOM_CUI_OXCART, XOM_CUI_SHOPS, XOM_CUI_SPAWN, XOM_CUI_W } from '../engine/xomCuiWorld';
import { playHoaThanBurstSound, playHoaThanFireballLaunchSound } from '../engine/gameAudio';
import { computeHoaThanCastFrame, computeHoaThanMultiSpots, createHoaThanIdleAuraState, createHoaThanSpiritFlyState, createHoaThanSpiritState, drawHoaThanGroundFire, drawHoaThanGroundShadow, drawHoaThanLv3GroundCircle, drawHoaThanLv3Spirit, drawHoaThanSpiritFirePedestal, drawHoaThanSpiritMistAura, getHoaThanCastDurationMs, HOA_THAN_IMPACT_MS, HOA_THAN_LV3_CHARGE_MS, HoaThanCastState, HoaThanFireball, HoaThanGroundFire, HoaThanIdleAuraState, HoaThanSpiritFlyState, HoaThanSpiritState, HoaThanTrailEmber, spawnHoaThanFireballs, spawnHoaThanTrailEmber, startHoaThanSpiritFly, updateAndDrawHoaThanFireballs, updateAndDrawHoaThanTrail, updateHoaThanIdleAura, updateHoaThanSpirit, updateHoaThanSpiritFly, computeRitaEscanorCastFrame, drawRitaEscanorBackEffects, drawRitaEscanorFrontEffects, getRitaEscanorCastDurationMs, RitaEscanorCastState } from '../engine/specialVfx';
import { isAkatsukiFullSetEquipped, isPhucThanFullSetEquipped, isThuongQuanFullSetEquipped } from '../engine/unifiedOutfitEngine';
import { computeThuongQuanCastFrame, drawThuongQuanCourtDesk, drawThuongQuanFloorAndBackBailiffs, drawThuongQuanFrontBailiffs, drawThuongQuanScrollAndTally, THUONG_QUAN_CAST_DURATION_MS, ThuongQuanCastState, computePhucThanCastFrame, drawPhucThanBackEffects, drawPhucThanFrontEffects, PHUC_THAN_CAST_DURATION_MS, PhucThanCastState, AKATSUKI_CAST_DURATION_MS, AkatsukiCastState, computeAkatsukiCastFrame, drawAkatsukiBackEffects, drawAkatsukiFrontEffects } from '../engine/outfitVfx';
import { AvatarConfig, CharacterAction } from '../types/avatar';
import { FishingHudControl } from './ActivityHudControls';

interface XomCuiCanvasProps {
  config: AvatarConfig;
  manualAction: CharacterAction | null;
  onClearManualAction: () => void;
  zoom: number;
  onZoomChange: (nextZoom: number) => void;
  onOpenForge?: () => void;
  onOpenUpgradeStall?: () => void;
  onOpenFishingStall?: () => void;
  onOpenOrderBoard?: () => void;
  onOpenOxcart?: () => void;
  onOpenHairSalon?: () => void;
  onOpenBoutiqueShop?: () => void;
  onOpenPetStation?: () => void;
  onOpenEggStation?: () => void;
  onOpenClinic?: () => void;
  onOpenToyShop?: () => void;
  onOpenShowroom?: () => void;
  onOpenFurnitureStore?: () => void;
  onOpenCollectionShop?: () => void;
  onEnterSanrioStore?: () => void;
  onEnterRestaurant?: () => void;
  initialSpawn?: Point2D | null;
  equippedPetId?: PetId | null;
  equippedEggPet?: OwnedEggPet | null;
  coins?: number;
  onFeedEggPet?: (eggId: EggPetId) => void;
  onCatchFish?: (fish: FishSpeciesMeta) => void;
  fishingStamina: number;
  fishingStaminaUpdatedAt: number;
  onSpendFishingStamina: () => void;
  hoaThanCastTrigger?: { seq: number; tier: 1 | 2 | 3 } | null;
  hoaThanSpiritFlyTrigger?: { seq: number } | null;
  thuongQuanCastTrigger?: { seq: number } | null;
  phucThanCastTrigger?: { seq: number } | null;
  akatsukiCastTrigger?: { seq: number } | null;
  ritaEscanorCastTrigger?: { seq: number; tier: 1 | 2 | 3 } | null;
  eggGiftRainTrigger?: { seq: number } | null;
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

function playSanrioDoorChime() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    const notes = [880, 1174.66];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.045, now + idx * 0.09 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.09 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.26);
    });
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 650);
  } catch {
    // Ignore audio context errors
  }
}

const FISHING_STALL_SPEC = XOM_CUI_SHOPS.find((s) => s.id === 'quay_can_cau')!;
const HAIR_SALON_SPEC = XOM_CUI_SHOPS.find((s) => s.id === 'tiem_toc_chi_hai')!;
const BOUTIQUE_SHOP_SPEC = XOM_CUI_SHOPS.find((s) => s.id === 'sai_gon_tan_thoi')!;
const PET_STATION_SPEC = XOM_CUI_SHOPS.find((s) => s.id === 'tram_thu_cung')!;
const TOY_SHOP_SPEC = XOM_CUI_SHOPS.find((s) => s.id === 'tiem_do_choi')!;
const CLINIC_SPEC = XOM_CUI_SHOPS.find((s) => s.id === 'tram_y_te')!;

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.5;

export const XomCuiCanvas: React.FC<XomCuiCanvasProps> = ({
  config,
  manualAction,
  onClearManualAction,
  zoom,
  onZoomChange,
  onOpenForge,
  onOpenUpgradeStall,
  onOpenFishingStall,
  onOpenOrderBoard,
  onOpenOxcart,
  onOpenHairSalon,
  onOpenBoutiqueShop,
  onOpenPetStation,
  onOpenEggStation,
  onOpenClinic,
  onOpenToyShop,
  onOpenShowroom,
  onOpenFurnitureStore,
  onOpenCollectionShop,
  onEnterSanrioStore,
  onEnterRestaurant,
  initialSpawn = null,
  equippedPetId = null,
  equippedEggPet = null,
  coins = 0,
  onFeedEggPet,
  onCatchFish,
  fishingStamina,
  fishingStaminaUpdatedAt,
  onSpendFishingStamina,
  hoaThanCastTrigger = null,
  hoaThanSpiritFlyTrigger = null,
  thuongQuanCastTrigger = null,
  phucThanCastTrigger = null,
  akatsukiCastTrigger = null,
  ritaEscanorCastTrigger = null,
  eggGiftRainTrigger = null,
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
  const bakedRef = useRef<BakedXomCuiWorld | null>(null);
  const npcsRef = useRef<VillageNpc[] | null>(null);
  const fishingSessionRef = useRef<FishingSession>(createFishingSession());
  const nearbySpotRef = useRef<ReturnType<typeof detectFishingSpot>>(null);
  const sittingTargetRef = useRef<{ pending: boolean; active: boolean }>({
    pending: false,
    active: false,
  });
  const [fishingHud, setFishingHud] = useState<FishingHudState>({
    visible: false,
    phase: 'idle',
    canCast: false,
    biteProgress: 0,
    reelProgress: 0,
    stamina: fishingStamina,
    maxStamina: FISH_STAMINA_MAX,
    regenSecLeft: 0,
    cooldownSecLeft: 0,
  });
  const lastHudSyncRef = useRef<{ sig: string; at: number }>({ sig: '', at: 0 });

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
  const onOpenForgeRef = useRef(onOpenForge);
  onOpenForgeRef.current = onOpenForge;
  const onOpenUpgradeStallRef = useRef(onOpenUpgradeStall);
  onOpenUpgradeStallRef.current = onOpenUpgradeStall;
  const onOpenFishingStallRef = useRef(onOpenFishingStall);
  onOpenFishingStallRef.current = onOpenFishingStall;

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
  const lastEggGiftRainSeqRef = useRef<number>(eggGiftRainTrigger?.seq ?? 0);

  useEffect(() => {
    if (!manualAction || manualAction === 'idle') return;
    stateRef.current.waypoints = [];
    sittingTargetRef.current = { pending: false, active: false };
    fishingSessionRef.current.phase = 'idle';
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
    sittingTargetRef.current = { pending: false, active: false };
    fishingSessionRef.current.phase = 'idle';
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
    sittingTargetRef.current = { pending: false, active: false };
    fishingSessionRef.current.phase = 'idle';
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
    sittingTargetRef.current = { pending: false, active: false };
    fishingSessionRef.current.phase = 'idle';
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
    sittingTargetRef.current = { pending: false, active: false };
    fishingSessionRef.current.phase = 'idle';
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
    sittingTargetRef.current = { pending: false, active: false };
    fishingSessionRef.current.phase = 'idle';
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
      !eggGiftRainTrigger ||
      eggGiftRainTrigger.seq === lastEggGiftRainSeqRef.current
    ) {
      return;
    }
    lastEggGiftRainSeqRef.current = eggGiftRainTrigger.seq;
    const curEgg = equippedEggPetRef.current;
    if (!curEgg || curEgg.id !== 'tieu_le_vat' || curEgg.level < 3) return;
    triggerEggPetGiftRain(
      eggPetStateRef.current,
      stateRef.current.x,
      stateRef.current.y,
      Boolean(curEgg.buffed)
    );
  }, [eggGiftRainTrigger]);

  useEffect(() => {
    if (
      !ritaEscanorCastTrigger ||
      ritaEscanorCastTrigger.seq === lastRitaEscanorSeqRef.current
    ) {
      return;
    }
    lastRitaEscanorSeqRef.current = ritaEscanorCastTrigger.seq;
    stateRef.current.waypoints = [];
    sittingTargetRef.current = { pending: false, active: false };
    fishingSessionRef.current.phase = 'idle';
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
  const onOpenOrderBoardRef = useRef(onOpenOrderBoard);
  onOpenOrderBoardRef.current = onOpenOrderBoard;
  const onOpenOxcartRef = useRef(onOpenOxcart);
  onOpenOxcartRef.current = onOpenOxcart;
  const onOpenHairSalonRef = useRef(onOpenHairSalon);
  onOpenHairSalonRef.current = onOpenHairSalon;
  const onOpenBoutiqueShopRef = useRef(onOpenBoutiqueShop);
  onOpenBoutiqueShopRef.current = onOpenBoutiqueShop;
  const onOpenPetStationRef = useRef(onOpenPetStation);
  onOpenPetStationRef.current = onOpenPetStation;
  const onOpenEggStationRef = useRef(onOpenEggStation);
  onOpenEggStationRef.current = onOpenEggStation;
  const onOpenClinicRef = useRef(onOpenClinic);
  onOpenClinicRef.current = onOpenClinic;
  const onOpenToyShopRef = useRef(onOpenToyShop);
  onOpenToyShopRef.current = onOpenToyShop;
  const onOpenShowroomRef = useRef(onOpenShowroom);
  onOpenShowroomRef.current = onOpenShowroom;
  const onOpenFurnitureStoreRef = useRef(onOpenFurnitureStore);
  onOpenFurnitureStoreRef.current = onOpenFurnitureStore;
  const onOpenCollectionShopRef = useRef(onOpenCollectionShop);
  onOpenCollectionShopRef.current = onOpenCollectionShop;
  const hoveringLot6ShipRef = useRef(false);
  const onEnterSanrioStoreRef = useRef(onEnterSanrioStore);
  onEnterSanrioStoreRef.current = onEnterSanrioStore;
  const onEnterRestaurantRef = useRef(onEnterRestaurant);
  onEnterRestaurantRef.current = onEnterRestaurant;
  const sanrioDoorOpenRef = useRef(0);
  const sanrioChimePlayedRef = useRef(false);
  const sanrioEnterTriggeredRef = useRef(false);
  const restaurantDoorOpenRef = useRef(0);
  const restaurantChimePlayedRef = useRef(false);
  const restaurantEnterTriggeredRef = useRef(false);
  const nearParkGateRef = useRef(false);
  const hoveringParkGateRef = useRef(false);
  const [parkComingSoonOpen, setParkComingSoonOpen] = useState(false);
  const [eggPopupPos, setEggPopupPos] = useState<{ x: number; y: number } | null>(null);
  const eggPopupOpenRef = useRef(false);
  const startSpawn = initialSpawn ?? XOM_CUI_SPAWN;
  const equippedPetIdRef = useRef<PetId | null>(equippedPetId);
  const lastPetIdRef = useRef<PetId | null>(equippedPetId);
  equippedPetIdRef.current = equippedPetId;
  const petStateRef = useRef<PetFollowerState>(
    createPetFollowerState(startSpawn.x - 36, startSpawn.y + 4)
  );
  const equippedEggPetRef = useRef<OwnedEggPet | null>(equippedEggPet);
  const lastEggPetIdRef = useRef<EggPetId | null>(equippedEggPet?.id ?? null);
  equippedEggPetRef.current = equippedEggPet;
  const eggPetStateRef = useRef<EggPetFollowerState>(
    createEggPetFollowerState(startSpawn.x + 48, startSpawn.y + 4)
  );
  const onFeedEggPetRef = useRef(onFeedEggPet);
  onFeedEggPetRef.current = onFeedEggPet;
  const onCatchFishRef = useRef(onCatchFish);
  onCatchFishRef.current = onCatchFish;
  const fishingStaminaRef = useRef(fishingStamina);
  fishingStaminaRef.current = fishingStamina;
  const fishingStaminaUpdatedAtRef = useRef(fishingStaminaUpdatedAt);
  fishingStaminaUpdatedAtRef.current = fishingStaminaUpdatedAt;
  const onSpendFishingStaminaRef = useRef(onSpendFishingStamina);
  onSpendFishingStaminaRef.current = onSpendFishingStamina;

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
    x: startSpawn.x,
    y: startSpawn.y,
    view: config.view,
    dirX: 0,
    dirY: config.view === 'back' ? -1 : 1,
    waypoints: [],
    keys: new Set<string>(),
    clickMarker: null,
    aspect: 16 / 9,
  });

  const camRef = useRef({
    focusX: startSpawn.x,
    focusY: startSpawn.y - 36,
    camX: 0,
    camY: 0,
    viewW: 1138,
    viewH: XOM_CUI_BASE_VIEW_H,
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
    sittingTargetRef.current = { pending: false, active: false };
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
        sittingTargetRef.current = { pending: false, active: false };
        if (manualActionRef.current) {
          onClearActionRef.current();
        }
      } else if (k === ' ') {
        const sess = fishingSessionRef.current;
        if (
          sess.phase === 'biting' ||
          sess.phase === 'reeling' ||
          sess.phase === 'waiting_shadow' ||
          sess.phase === 'shadow_ready' ||
          sess.phase === 'nibbling'
        ) {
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
    notifyMapTransitionWarmup(2800);
    if (!viewBufRef.current) {
      viewBufRef.current = document.createElement('canvas');
    }
    if (!upBufRef.current) {
      upBufRef.current = document.createElement('canvas');
    }
    if (!bakedRef.current) {
      bakedRef.current = buildXomCuiWorld();
    }
    if (!npcsRef.current) {
      npcsRef.current = createXomCuiNpcs();
    }

    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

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

        if (isXomCuiWalkable(s.x + vx, s.y)) {
          s.x += vx;
          moving = true;
        }
        if (isXomCuiWalkable(s.x, s.y + vy)) {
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
      const npcs = npcsRef.current!;

      // Sanrio Store cute proximity door-opening & walk-in entrance trigger
      const distToSanrioDoor = Math.hypot(
        s.x - SANRIO_STORE_STALL.doorCenterX,
        s.y - SANRIO_STORE_STALL.doorY
      );
      const nearSanrioDoor = distToSanrioDoor <= 112;
      if (nearSanrioDoor) {
        sanrioDoorOpenRef.current = Math.min(1, sanrioDoorOpenRef.current + dt * 4.8);
        if (!sanrioChimePlayedRef.current && sanrioDoorOpenRef.current > 0.16) {
          sanrioChimePlayedRef.current = true;
          playSanrioDoorChime();
        }
      } else {
        sanrioDoorOpenRef.current = Math.max(0, sanrioDoorOpenRef.current - dt * 4.2);
        if (sanrioDoorOpenRef.current <= 0.05) {
          sanrioChimePlayedRef.current = false;
        }
      }

      const dtRect = SANRIO_STORE_STALL.doorTriggerRect;
      const pressingUpIntoDoor =
        (s.keys.has('w') || s.keys.has('arrowup')) &&
        s.x >= dtRect.x1 &&
        s.x <= dtRect.x2 &&
        s.y <= dtRect.y2 + 6 &&
        s.y >= dtRect.y1 - 4;
      const steppedInsideDoorway =
        s.x >= dtRect.x1 &&
        s.x <= dtRect.x2 &&
        s.y >= dtRect.y1 &&
        s.y <= dtRect.y2 - 2;
      if (!sanrioEnterTriggeredRef.current && (steppedInsideDoorway || pressingUpIntoDoor)) {
        sanrioEnterTriggeredRef.current = true;
        s.waypoints = [];
        s.keys.clear();
        onEnterSanrioStoreRef.current?.();
      }

      // Quán Xá (Lot 4) proximity door-opening & walk-in entrance trigger
      const distToRestaurantDoor = Math.hypot(
        s.x - RESTAURANT_STALL.doorCenterX,
        s.y - RESTAURANT_STALL.doorY
      );
      const nearRestaurantDoor = distToRestaurantDoor <= 112;
      if (nearRestaurantDoor) {
        restaurantDoorOpenRef.current = Math.min(1, restaurantDoorOpenRef.current + dt * 4.8);
        if (!restaurantChimePlayedRef.current && restaurantDoorOpenRef.current > 0.16) {
          restaurantChimePlayedRef.current = true;
          playSanrioDoorChime();
        }
      } else {
        restaurantDoorOpenRef.current = Math.max(0, restaurantDoorOpenRef.current - dt * 4.2);
        if (restaurantDoorOpenRef.current <= 0.05) {
          restaurantChimePlayedRef.current = false;
        }
      }

      const restRect = RESTAURANT_STALL.doorTriggerRect;
      const pressingUpIntoRestDoor =
        (s.keys.has('w') || s.keys.has('arrowup')) &&
        s.x >= restRect.x1 &&
        s.x <= restRect.x2 &&
        s.y <= restRect.y2 + 6 &&
        s.y >= restRect.y1 - 4;
      const steppedInsideRestDoorway =
        s.x >= restRect.x1 &&
        s.x <= restRect.x2 &&
        s.y >= restRect.y1 &&
        s.y <= restRect.y2 - 2;
      if (
        !restaurantEnterTriggeredRef.current &&
        (steppedInsideRestDoorway || pressingUpIntoRestDoor)
      ) {
        restaurantEnterTriggeredRef.current = true;
        s.waypoints = [];
        s.keys.clear();
        onEnterRestaurantRef.current?.();
      }

      const distToParkGate = Math.hypot(
        s.x - PARK_GATE_INTERACT.x,
        s.y - PARK_GATE_INTERACT.y
      );
      nearParkGateRef.current =
        distToParkGate <= PARK_GATE_INTERACT.triggerRadius;

      if (moving) {
        sittingTargetRef.current.active = false;
      } else if (sittingTargetRef.current.pending) {
        const distToSeat = Math.hypot(
          s.x - HAIR_SALON_SEAT.seatSpot.x,
          s.y - HAIR_SALON_SEAT.seatSpot.y
        );
        if (distToSeat <= 8) {
          s.x = HAIR_SALON_SEAT.seatSpot.x;
          s.y = HAIR_SALON_SEAT.seatSpot.y;
          s.view = 'front';
          s.dirX = 0;
          s.dirY = 1;
          sittingTargetRef.current = { pending: false, active: true };
        } else {
          sittingTargetRef.current = { pending: false, active: false };
        }
      }

      const hasRodEquipped = configRef.current.handId === 'bamboo_rod';
      const fishSess = fishingSessionRef.current;
      updateFishingSession(
        fishSess,
        now,
        moving,
        hasRodEquipped,
        () => {
          onSpendFishingStaminaRef.current();
        },
        (fish) => {
          onCatchFishRef.current?.(fish);
        }
      );
      const nearbySpot =
        !moving && hasRodEquipped
          ? detectFishingSpot('xom_cui', s.x, s.y, s.view, s.dirX, s.dirY)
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
      const hudSig = `${hudSnap.visible}|${hudSnap.phase}|${hudSnap.canCast}|${hudSnap.stamina}|${hudSnap.regenSecLeft}|${hudSnap.cooldownSecLeft}|${hudSnap.caughtFish?.id ?? ''}|${hudSnap.message ?? ''}`;
      if (
        hudSig !== lastHudSyncRef.current.sig ||
        ((hudSnap.phase === 'biting' || hudSnap.phase === 'reeling') &&
          now - lastHudSyncRef.current.at > 55)
      ) {
        lastHudSyncRef.current = { sig: hudSig, at: now };
        setFishingHud(hudSnap);
      }

      const isFishingWaitPose =
        fishSess.phase === 'casting' ||
        fishSess.phase === 'waiting_shadow' ||
        fishSess.phase === 'shadow_ready' ||
        fishSess.phase === 'nibbling';
      const isFishingBitePose =
        fishSess.phase === 'biting' || fishSess.phase === 'reeling';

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
          isFishingWaitPose ||
          isFishingBitePose ||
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
          isFishingWaitPose ||
          isFishingBitePose ||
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
          isFishingWaitPose ||
          isFishingBitePose ||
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
          isFishingWaitPose ||
          isFishingBitePose ||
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
          isFishingWaitPose ||
          isFishingBitePose ||
          sittingTargetRef.current.active ||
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
                  : isFishingBitePose
                    ? 'fish_bite'
                    : isFishingWaitPose
                      ? 'fish_wait'
                      : sittingTargetRef.current.active
                        ? 'sit'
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

      const curEgg = equippedEggPetRef.current;
      if (curEgg) {
        const snapEgg = lastEggPetIdRef.current !== curEgg.id;
        const dispLv = getEggPetDisplayLevel(curEgg);
        updateEggPetFollower(
          eggPetStateRef.current,
          dt,
          s.x,
          s.y,
          s.dirX,
          moving,
          dispLv,
          dispLv === 3 && curEgg.buffed,
          curPetId ? petStateRef.current : null,
          Boolean(curPetId),
          snapEgg
        );
      } else if (eggPopupOpenRef.current) {
        eggPopupOpenRef.current = false;
        setEggPopupPos(null);
      }
      lastEggPetIdRef.current = curEgg?.id ?? null;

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
            sitting: sittingTargetRef.current.active,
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

      // Camera view sizing scaled cleanly with zoom and clamped to Xom Cui world bounds
      const z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoomRef.current));
      const baseViewH =
        s.aspect < 1
          ? Math.min(
              920,
              Math.round(XOM_CUI_BASE_VIEW_H / Math.max(0.78, s.aspect * 1.02))
            )
          : XOM_CUI_BASE_VIEW_H;
      const rawViewH = baseViewH / z;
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

      // Update NPCs with viewport bounds so offscreen NPC animations & heavy AI are paused!
      updateXomCuiNpcs(
        npcs,
        dt,
        now,
        tick,
        s.x,
        s.y,
        activeAction,
        {
          minX: cam.camX - 160,
          maxX: cam.camX + cam.viewW + 160,
          minY: cam.camY - 180,
          maxY: cam.camY + cam.viewH + 160,
        },
        lowQ
      );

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
        const srcW = Math.min(bufW, XOM_CUI_W - ixCamX);
        const srcH = Math.min(bufH, XOM_CUI_H - ixCamY);

        // 1. Draw visible crops from <=2167px GPU-friendly background tiles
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

        // 2. Real-time river ripples & bobbing wooden sampans
        if (ixCamY + bufH >= RIVER_TOP_Y - 40) {
          drawRiverOverlay(vCtx, tick, ixCamX, bufW, lowQ);
        }

        // 2b. Lot 6 Cosplay Harbor animated lagoon ripples & ship water reflection
        if (
          ixCamX + bufW >= LOT6_WATER_RECT.x1 - 24 &&
          ixCamX <= LOT6_WATER_RECT.x2 + 24 &&
          ixCamY + bufH >= LOT6_WATER_RECT.y1 - 24 &&
          ixCamY <= LOT6_WATER_RECT.y2 + 24
        ) {
          drawLot6HarborWater(vCtx, tick, lowQ);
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

        // 4. Zero-lag cached player sprite frame
        const hideHandDuringFishing =
          fishSess.phase === 'casting' ||
          fishSess.phase === 'waiting_shadow' ||
          fishSess.phase === 'shadow_ready' ||
          fishSess.phase === 'nibbling' ||
          fishSess.phase === 'biting' ||
          fishSess.phase === 'reeling' ||
          fishSess.phase === 'caught';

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
                      : activeAction === 'fish_bite'
                        ? Math.floor(tick / 120) % 2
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
                  : activeAction === 'fish_bite'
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
          if (
            (fishSess.phase === 'biting' || fishSess.phase === 'reeling') &&
            fishSess.spot
          ) {
            // Lean character backward slightly away from pulling fish
            const leanAngle = fishSess.spot.dirX >= 0 ? -0.085 : 0.085;
            vCtx.save();
            vCtx.translate(
              Math.round(s.x + mt.offsetX),
              Math.round(s.y - charLift + mt.offsetY)
            );
            vCtx.rotate(leanAngle);
            vCtx.drawImage(
              playerFrameCanvas!,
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
              effectCastElapsedNow,
              false,
              mountVfxRef.current
            );
            vCtx.restore();
          } else {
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

        // Level 2 Fire God Scepter walking ember trail on ground
        hoaThanTrailRef.current = updateAndDrawHoaThanTrail(
          vCtx,
          hoaThanTrailRef.current,
          dt
        );

        // 5. Y-Sorted Village Props, NPCs, Ground Spells, Pets & Players (with viewport culling)
        const minX = ixCamX - 380;
        const maxX = ixCamX + bufW + 380;
        const minY = ixCamY - 280;
        const maxY = ixCamY + bufH + 280;

        type RenderEntry =
          | { kind: 'prop'; groundY: number; prop: (typeof baked.props)[number] }
          | { kind: 'lot6_ship'; groundY: number }
          | { kind: 'npc'; groundY: number; npc: VillageNpc }
          | { kind: 'fire'; groundY: number; fire: HoaThanGroundFire }
          | { kind: 'pet'; groundY: number; petId: PetId }
          | { kind: 'egg_pet'; groundY: number; egg: OwnedEggPet }
          | { kind: 'remote_pet'; groundY: number; rp: RemotePlayerEntity }
          | { kind: 'remote_player'; groundY: number; rp: RemotePlayerEntity }
          | { kind: 'player'; groundY: number };

        const renderList: RenderEntry[] = [{ kind: 'player', groundY: s.y }];
        if (
          LOT6_HARBOR_RENDER_RECT.x2 >= minX &&
          LOT6_HARBOR_RENDER_RECT.x1 <= maxX &&
          LOT6_HARBOR_RENDER_RECT.y2 >= minY &&
          LOT6_HARBOR_RENDER_RECT.y1 <= maxY
        ) {
          renderList.push({
            kind: 'lot6_ship',
            groundY: LOT6_SHIP_RENDER.waterlineY,
          });
        }
        if (curPetId) {
          renderList.push({
            kind: 'pet',
            groundY: petStateRef.current.y,
            petId: curPetId,
          });
        }
        if (curEgg) {
          const dispLv = getEggPetDisplayLevel(curEgg);
          renderList.push({
            kind: 'egg_pet',
            groundY:
              eggPetStateRef.current.giftRainActive
                ? s.y + 42
                : eggPetStateRef.current.y + (dispLv >= 1 ? 2 : 0),
            egg: curEgg,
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
          if (
            f.x + 120 < minX ||
            f.x - 120 > maxX ||
            f.y + 80 < minY ||
            f.y - 140 > maxY
          ) {
            continue;
          }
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

        for (const npc of npcs) {
          if (
            npc.x + 120 < minX ||
            npc.x - 120 > maxX ||
            npc.y + 120 < minY ||
            npc.y - 160 > maxY
          ) {
            continue;
          }
          renderList.push({ kind: 'npc', groundY: npc.y, npc });
        }

        renderList.sort((a, b) => a.groundY - b.groundY);

        for (const entry of renderList) {
          if (entry.kind === 'prop') {
            vCtx.drawImage(entry.prop.canvas, entry.prop.x, entry.prop.y);
            if (entry.prop.id === 'sanrio_store') {
              drawSanrioDoorAndWelcomeOverlay(vCtx, sanrioDoorOpenRef.current, tick);
            } else if (entry.prop.id === 'restaurant_stall') {
              drawRestaurantDoorAndWelcomeOverlay(vCtx, restaurantDoorOpenRef.current, tick);
            }
            if (!lowQ) {
              drawShopAnimatedAccent(vCtx, entry.prop.id, tick);
            }
          } else if (entry.kind === 'lot6_ship') {
            drawLot6ThousandSunnyShip(
              vCtx,
              tick,
              hoveringLot6ShipRef.current,
              lowQ
            );
          } else if (entry.kind === 'npc') {
            drawVillageNpc(vCtx, entry.npc, now, tick);
          } else if (entry.kind === 'fire') {
            drawHoaThanGroundFire(vCtx, entry.fire, now, tick);
          } else if (entry.kind === 'pet') {
            drawPetFollower(vCtx, entry.petId, petStateRef.current, tick);
          } else if (entry.kind === 'egg_pet') {
            const dispLv = getEggPetDisplayLevel(entry.egg);
            drawEggPetFollower(
              vCtx,
              entry.egg.id,
              dispLv,
              dispLv === 3 && entry.egg.buffed,
              eggPetStateRef.current,
              tick,
              entry.egg.name
            );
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

        // Airborne Level 2 & 3 fireballs arcing toward landing spots -> burst into ground fires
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

        // Draw active fishing rod bend, line, bobber, fish shadows & leaping catch
        if (fishSess.phase !== 'idle') {
          drawActiveFishingWorld(vCtx, fishSess, s.x, s.y, s.view, now, tick);
        }

        // Interactive glowing triangle prompt in front of the "CÔNG VIÊN" gate when player approaches
        if (nearParkGateRef.current) {
          const tx = PARK_GATE_INTERACT.x;
          const bob = Math.sin(tick * 0.0055) * 3.5;
          const ty = PARK_GATE_INTERACT.y - 26 + bob;
          const hoverScale = hoveringParkGateRef.current ? 1.12 : 1;

          vCtx.save();
          vCtx.translate(tx, ty);
          vCtx.scale(hoverScale, hoverScale);

          // Soft sunlit radial halo behind triangle
          const aura = vCtx.createRadialGradient(0, 2, 2, 0, 2, 26);
          aura.addColorStop(0, 'rgba(250, 204, 21, 0.55)');
          aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
          vCtx.fillStyle = aura;
          vCtx.beginPath();
          vCtx.arc(0, 2, 26, 0, Math.PI * 2);
          vCtx.fill();

          // Compact readable label above triangle
          vCtx.font = 'bold 11px system-ui, -apple-system, sans-serif';
          vCtx.textAlign = 'center';
          vCtx.textBaseline = 'middle';
          const labelW = 68;
          const labelH = 18;
          vCtx.fillStyle = 'rgba(15, 52, 34, 0.92)';
          vCtx.beginPath();
          vCtx.roundRect(-labelW / 2, -29, labelW, labelH, 6);
          vCtx.fill();
          vCtx.strokeStyle = '#FACC15';
          vCtx.lineWidth = 1.5;
          vCtx.stroke();
          vCtx.fillStyle = '#FEF9C3';
          vCtx.fillText('Công viên', 0, -20);

          // Golden interactive downward triangle button
          vCtx.beginPath();
          vCtx.moveTo(-14, -6);
          vCtx.lineTo(14, -6);
          vCtx.lineTo(0, 15);
          vCtx.closePath();

          const triGrad = vCtx.createLinearGradient(0, -6, 0, 15);
          triGrad.addColorStop(0, '#FEF08A');
          triGrad.addColorStop(0.55, '#FACC15');
          triGrad.addColorStop(1, '#D97706');
          vCtx.fillStyle = triGrad;
          vCtx.fill();
          vCtx.lineWidth = 2.4;
          vCtx.strokeStyle = '#451A03';
          vCtx.stroke();

          // Crisp top specular highlight
          vCtx.fillStyle = '#FFFFFF';
          vCtx.fillRect(-8, -4, 16, 2);

          vCtx.restore();
        }

        vCtx.restore();

        // 6. Bandlimited anti-shimmer blit onto fullscreen display canvas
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
      clearNpcFrameCache();
      releaseXomCuiWorld(bakedRef.current);
      bakedRef.current = null;
      npcsRef.current = null;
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
    sittingTargetRef.current = { pending: false, active: false };

    // Direct river interaction: tap near active bobber to pull/reel, or tap river near spot to cast
    const activeFish = fishingSessionRef.current;
    if (
      configRef.current.handId === 'bamboo_rod' &&
      activeFish.spot &&
      (activeFish.phase === 'biting' ||
        activeFish.phase === 'reeling' ||
        activeFish.phase === 'nibbling' ||
        activeFish.phase === 'shadow_ready' ||
        activeFish.phase === 'waiting_shadow')
    ) {
      const dBob = Math.hypot(
        wx - activeFish.spot.bobberX,
        wy - activeFish.spot.bobberY
      );
      if (dBob <= 86 || activeFish.phase === 'biting' || activeFish.phase === 'reeling') {
        handlePullFishing();
        return;
      }
    } else if (
      configRef.current.handId === 'bamboo_rod' &&
      nearbySpotRef.current &&
      (activeFish.phase === 'idle' ||
        activeFish.phase === 'caught' ||
        activeFish.phase === 'escaped')
    ) {
      const spot = nearbySpotRef.current;
      if (Math.hypot(wx - spot.bobberX, wy - spot.bobberY) <= 92) {
        handleCastFishing();
        return;
      }
    }

    // Check clicking/tapping on a nearby remote player (or walk over to interact)
    const mpRoomNow = multiplayerRoomRef?.current;
    if (mpRoomNow) {
      const hitRemote = findRemotePlayerAtPoint(
        mpRoomNow.getRemotePlayers(),
        wx,
        wy
      );
      if (hitRemote) {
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
          const { target, waypoints } = findXomCuiPath(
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

    // Clicking/tapping the golden triangle button in front of the "CÔNG VIÊN" gate
    if (
      nearParkGateRef.current &&
      Math.abs(wx - PARK_GATE_INTERACT.x) <= 46 &&
      wy >= PARK_GATE_INTERACT.y - 78 &&
      wy <= PARK_GATE_INTERACT.y + 22
    ) {
      s.waypoints = [];
      s.keys.clear();
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      setParkComingSoonOpen(true);
      return;
    }

    // Clicking/tapping "Lò Rèn" opens the Forge Modal
    const fg = FORGE_STALL.hitRect;
    if (wx >= fg.x1 && wx <= fg.x2 && wy >= fg.y1 && wy <= fg.y2) {
      const { target, waypoints } = findXomCuiPath(
        s.x,
        s.y,
        FORGE_STALL.interactSpot.x,
        FORGE_STALL.interactSpot.y
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      onOpenForgeRef.current?.();
      return;
    }

    // Clicking/tapping "Showroom" on Lot 2 opens the Rideables (Thú cưỡi) Showroom modal
    const sr = SHOWROOM_STALL.hitRect;
    if (wx >= sr.x1 && wx <= sr.x2 && wy >= sr.y1 && wy <= sr.y2) {
      const { target, waypoints } = findXomCuiPath(
        s.x,
        s.y,
        SHOWROOM_STALL.interactSpot.x,
        SHOWROOM_STALL.interactSpot.y
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      onOpenShowroomRef.current?.();
      return;
    }

    // Clicking/tapping "Tiệm Nội Thất" opens the unified Furniture Store modal
    const fns = FURNITURE_STORE_STALL.hitRect;
    if (wx >= fns.x1 && wx <= fns.x2 && wy >= fns.y1 && wy <= fns.y2) {
      const { target, waypoints } = findXomCuiPath(
        s.x,
        s.y,
        FURNITURE_STORE_STALL.interactSpot.x,
        FURNITURE_STORE_STALL.interactSpot.y
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      onOpenFurnitureStoreRef.current?.();
      return;
    }

    // Clicking/tapping "Sanrio Store" on Lot 3 walks straight into the open doorway and enters inside
    const sn = SANRIO_STORE_STALL.hitRect;
    if (wx >= sn.x1 && wx <= sn.x2 && wy >= sn.y1 && wy <= sn.y2) {
      const { target, waypoints } = findXomCuiPath(
        s.x,
        s.y,
        SANRIO_STORE_STALL.interactSpot.x,
        SANRIO_STORE_STALL.interactSpot.y
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      return;
    }

    // Clicking/tapping "Quán Xá" on Lot 4 walks into the open glass doorway
    const rs = RESTAURANT_STALL.hitRect;
    if (wx >= rs.x1 && wx <= rs.x2 && wy >= rs.y1 && wy <= rs.y2) {
      const { target, waypoints } = findXomCuiPath(
        s.x,
        s.y,
        RESTAURANT_STALL.interactSpot.x,
        RESTAURANT_STALL.interactSpot.y
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      return;
    }

    // Clicking/tapping "Quầy Nâng Cấp" on Lot 5 opens the Seasonal Upgrade Stall modal
    const ug = UPGRADE_STALL.hitRect;
    if (wx >= ug.x1 && wx <= ug.x2 && wy >= ug.y1 && wy <= ug.y2) {
      const { target, waypoints } = findXomCuiPath(
        s.x,
        s.y,
        UPGRADE_STALL.interactSpot.x,
        UPGRADE_STALL.interactSpot.y
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      onOpenUpgradeStallRef.current?.();
      return;
    }

    // Clicking/tapping "Quầy Cần Câu" counter/stair beside the river opens the Fishing Tackle Shop
    const fsDoor = FISHING_STALL_SPEC.doorHitRect;
    if (
      wx >= fsDoor.x1 &&
      wx <= fsDoor.x2 &&
      wy >= fsDoor.y1 &&
      wy <= fsDoor.y2
    ) {
      const apronSpotX = Math.round(
        (FISHING_STALL_SPEC.apronRect.x1 + FISHING_STALL_SPEC.apronRect.x2) / 2
      );
      const apronSpotY = Math.round(FISHING_STALL_SPEC.apronRect.y2 - 8);
      const { target, waypoints } = findXomCuiPath(
        s.x,
        s.y,
        apronSpotX,
        apronSpotY
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      onOpenFishingStallRef.current?.();
      return;
    }

    // Clicking/tapping "Đơn hàng Thị Trấn" Cáo Thị board in front of Cái Miễu
    const ob = XOM_CUI_ORDER_BOARD.hitRect;
    if (wx >= ob.x1 && wx <= ob.x2 && wy >= ob.y1 && wy <= ob.y2) {
      const { target, waypoints } = findXomCuiPath(
        s.x,
        s.y,
        XOM_CUI_ORDER_BOARD.interactSpot.x,
        XOM_CUI_ORDER_BOARD.interactSpot.y
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      onOpenOrderBoardRef.current?.();
      return;
    }

    // Clicking/tapping "Xe bò" beside the order board opens the Hay Day-style Oxcart Order Board
    const oc = XOM_CUI_OXCART.hitRect;
    if (wx >= oc.x1 && wx <= oc.x2 && wy >= oc.y1 && wy <= oc.y2) {
      const { target, waypoints } = findXomCuiPath(
        s.x,
        s.y,
        XOM_CUI_OXCART.interactSpot.x,
        XOM_CUI_OXCART.interactSpot.y
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      onOpenOxcartRef.current?.();
      return;
    }

    // Clicking/tapping the Parasol Lounge Chair beside Tiệm Tóc Chị Hai walks there and sits
    const hs = HAIR_SALON_SEAT.hitRect;
    if (wx >= hs.x1 && wx <= hs.x2 && wy >= hs.y1 && wy <= hs.y2) {
      const { target, waypoints } = findXomCuiPath(
        s.x,
        s.y,
        HAIR_SALON_SEAT.seatSpot.x,
        HAIR_SALON_SEAT.seatSpot.y
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      sittingTargetRef.current = { pending: true, active: false };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      return;
    }

    // Clicking/tapping "Tiệm Tóc Chị Hai" door opens the Hair Salon shop
    const hsDoor = HAIR_SALON_SPEC.doorHitRect;
    if (
      wx >= hsDoor.x1 &&
      wx <= hsDoor.x2 &&
      wy >= hsDoor.y1 &&
      wy <= hsDoor.y2
    ) {
      const apronSpotX = Math.round(
        (HAIR_SALON_SPEC.apronRect.x1 + HAIR_SALON_SPEC.apronRect.x2) / 2
      );
      const apronSpotY = Math.round(HAIR_SALON_SPEC.apronRect.y1 + 22);
      const { target, waypoints } = findXomCuiPath(
        s.x,
        s.y,
        apronSpotX,
        apronSpotY
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      onOpenHairSalonRef.current?.();
      return;
    }

    // Clicking/tapping "Nhà May Sài Gòn Tân Thời" door opens the Fashion Set Boutique
    const bqDoor = BOUTIQUE_SHOP_SPEC.doorHitRect;
    if (
      wx >= bqDoor.x1 &&
      wx <= bqDoor.x2 &&
      wy >= bqDoor.y1 &&
      wy <= bqDoor.y2
    ) {
      const apronSpotX = Math.round(
        (BOUTIQUE_SHOP_SPEC.apronRect.x1 + BOUTIQUE_SHOP_SPEC.apronRect.x2) / 2
      );
      const apronSpotY = Math.round(BOUTIQUE_SHOP_SPEC.apronRect.y1 + 22);
      const { target, waypoints } = findXomCuiPath(
        s.x,
        s.y,
        apronSpotX,
        apronSpotY
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      onOpenBoutiqueShopRef.current?.();
      return;
    }

    // Clicking/tapping "Trạm Thú Cưng" door opens the Pet Adoption & Management Station
    const petDoor = PET_STATION_SPEC.doorHitRect;
    if (
      wx >= petDoor.x1 &&
      wx <= petDoor.x2 &&
      wy >= petDoor.y1 &&
      wy <= petDoor.y2
    ) {
      const apronSpotX = Math.round(
        (PET_STATION_SPEC.apronRect.x1 + PET_STATION_SPEC.apronRect.x2) / 2
      );
      const apronSpotY = Math.round(PET_STATION_SPEC.apronRect.y1 + 22);
      const { target, waypoints } = findXomCuiPath(
        s.x,
        s.y,
        apronSpotX,
        apronSpotY
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      onOpenPetStationRef.current?.();
      return;
    }

    // Clicking/tapping the following Egg Pet opens quick Feed button above it
    const activeEggClick = equippedEggPetRef.current;
    if (activeEggClick && eggPetStateRef.current.initialized) {
      const eRect = getEggPetWorldHitRect(eggPetStateRef.current);
      if (wx >= eRect.x1 && wx <= eRect.x2 && wy >= eRect.y1 && wy <= eRect.y2) {
        const canvasRect = canvasRef.current?.getBoundingClientRect();
        if (canvasRect) {
          const cam = camRef.current;
          const sx = ((eggPetStateRef.current.x - cam.camX) / cam.viewW) * canvasRect.width;
          const sy =
            ((eggPetStateRef.current.y - eggPetStateRef.current.lastLiftY - 56 - cam.camY) /
              cam.viewH) *
            canvasRect.height;
          eggPopupOpenRef.current = true;
          setEggPopupPos({
            x: Math.max(70, Math.min(canvasRect.width - 70, sx)),
            y: Math.max(58, Math.min(canvasRect.height - 60, sy)),
          });
        }
        return;
      }
    }
    if (eggPopupOpenRef.current) {
      eggPopupOpenRef.current = false;
      setEggPopupPos(null);
    }

    // Clicking/tapping "Trạm Trứng" opens the Egg Station modal
    const eggBld = EGG_STATION_STALL;
    if (
      wx >= eggBld.x + 18 &&
      wx <= eggBld.x + eggBld.w - 18 &&
      wy >= eggBld.y + 44 &&
      wy <= eggBld.groundY
    ) {
      const { target, waypoints } = findXomCuiPath(
        s.x,
        s.y,
        eggBld.interactSpot.x,
        eggBld.interactSpot.y
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      onOpenEggStationRef.current?.();
      return;
    }

    // Clicking/tapping "Trạm Y Tế" door opens the Clinic modal (Tinh chất / Buff trứng)
    const clinicDoor = CLINIC_SPEC.doorHitRect;
    if (
      wx >= clinicDoor.x1 &&
      wx <= clinicDoor.x2 &&
      wy >= clinicDoor.y1 &&
      wy <= clinicDoor.y2
    ) {
      const apronSpotX = Math.round(
        (CLINIC_SPEC.apronRect.x1 + CLINIC_SPEC.apronRect.x2) / 2
      );
      const apronSpotY = Math.round(CLINIC_SPEC.apronRect.y1 + 22);
      const { target, waypoints } = findXomCuiPath(
        s.x,
        s.y,
        apronSpotX,
        apronSpotY
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      onOpenClinicRef.current?.();
      return;
    }

    // Clicking/tapping "Đồ Chơi & Phụ Kiện" door opens the Accessory & Toy Shop
    const toyDoor = TOY_SHOP_SPEC.doorHitRect;
    if (
      wx >= toyDoor.x1 &&
      wx <= toyDoor.x2 &&
      wy >= toyDoor.y1 &&
      wy <= toyDoor.y2
    ) {
      const apronSpotX = Math.round(
        (TOY_SHOP_SPEC.apronRect.x1 + TOY_SHOP_SPEC.apronRect.x2) / 2
      );
      const apronSpotY = Math.round(TOY_SHOP_SPEC.apronRect.y1 + 22);
      const { target, waypoints } = findXomCuiPath(
        s.x,
        s.y,
        apronSpotX,
        apronSpotY
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      onOpenToyShopRef.current?.();
      return;
    }

    // Clicking/tapping Thousand Sunny ship or Lot 6 Cosplay Harbor arch opens Cửa hàng sưu tập
    const l6s = LOT6_HARBOR_HIT_RECT;
    const l6a = LOT6_HARBOR_ARCH_HIT_RECT;
    if (
      (wx >= l6s.x1 && wx <= l6s.x2 && wy >= l6s.y1 && wy <= l6s.y2) ||
      (wx >= l6a.x1 && wx <= l6a.x2 && wy >= l6a.y1 && wy <= l6a.y2)
    ) {
      const { target, waypoints } = findXomCuiPath(
        s.x,
        s.y,
        LOT6_INTERACT_SPOT.x,
        LOT6_INTERACT_SPOT.y
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      onOpenCollectionShopRef.current?.();
      return;
    }

    // Non-door clicks on building walls, roofs, or pillars do nothing (never walk behind architecture)
    const clickedBuildingBody = XOM_CUI_BUILDING_BODIES.some(
      (r) => wx >= r.x1 && wx <= r.x2 && wy >= r.y1 && wy <= r.y2
    );
    if (clickedBuildingBody) {
      return;
    }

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
      return;
    }

    const canvas = canvasRef.current;
    if (canvas) {
      const { wx, wy } = pointerToWorld(e.clientX, e.clientY);
      const fg = FORGE_STALL.hitRect;
      const sr = SHOWROOM_STALL.hitRect;
      const fns = FURNITURE_STORE_STALL.hitRect;
      const ug = UPGRADE_STALL.hitRect;
      const ob = XOM_CUI_ORDER_BOARD.hitRect;
      const oc = XOM_CUI_OXCART.hitRect;
      const hs = HAIR_SALON_SEAT.hitRect;
      const overForgeStall = wx >= fg.x1 && wx <= fg.x2 && wy >= fg.y1 && wy <= fg.y2;
      const overShowroom = wx >= sr.x1 && wx <= sr.x2 && wy >= sr.y1 && wy <= sr.y2;
      const overFurnitureStore =
        wx >= fns.x1 && wx <= fns.x2 && wy >= fns.y1 && wy <= fns.y2;
      const overUpgradeStall = wx >= ug.x1 && wx <= ug.x2 && wy >= ug.y1 && wy <= ug.y2;
      const fsD = FISHING_STALL_SPEC.doorHitRect;
      const hsD = HAIR_SALON_SPEC.doorHitRect;
      const bqD = BOUTIQUE_SHOP_SPEC.doorHitRect;
      const ptD = PET_STATION_SPEC.doorHitRect;
      const tyD = TOY_SHOP_SPEC.doorHitRect;
      const overFishStall =
        wx >= fsD.x1 && wx <= fsD.x2 && wy >= fsD.y1 && wy <= fsD.y2;
      const overOrderBoard =
        wx >= ob.x1 && wx <= ob.x2 && wy >= ob.y1 && wy <= ob.y2;
      const overOxcart =
        wx >= oc.x1 && wx <= oc.x2 && wy >= oc.y1 && wy <= oc.y2;
      const overSalonSeat =
        wx >= hs.x1 && wx <= hs.x2 && wy >= hs.y1 && wy <= hs.y2;
      const overHairSalon =
        wx >= hsD.x1 && wx <= hsD.x2 && wy >= hsD.y1 && wy <= hsD.y2;
      const overBoutiqueShop =
        wx >= bqD.x1 && wx <= bqD.x2 && wy >= bqD.y1 && wy <= bqD.y2;
      const overPetStation =
        wx >= ptD.x1 && wx <= ptD.x2 && wy >= ptD.y1 && wy <= ptD.y2;
      const overToyShop =
        wx >= tyD.x1 && wx <= tyD.x2 && wy >= tyD.y1 && wy <= tyD.y2;
      const snr = SANRIO_STORE_STALL.hitRect;
      const overSanrioStore =
        wx >= snr.x1 && wx <= snr.x2 && wy >= snr.y1 && wy <= snr.y2;
      const rsr = RESTAURANT_STALL.hitRect;
      const overRestaurant =
        wx >= rsr.x1 && wx <= rsr.x2 && wy >= rsr.y1 && wy <= rsr.y2;
      const l6s = LOT6_HARBOR_HIT_RECT;
      const l6a = LOT6_HARBOR_ARCH_HIT_RECT;
      const overLot6Harbor =
        (wx >= l6s.x1 && wx <= l6s.x2 && wy >= l6s.y1 && wy <= l6s.y2) ||
        (wx >= l6a.x1 && wx <= l6a.x2 && wy >= l6a.y1 && wy <= l6a.y2);
      const overParkGate =
        nearParkGateRef.current &&
        Math.abs(wx - PARK_GATE_INTERACT.x) <= 46 &&
        wy >= PARK_GATE_INTERACT.y - 78 &&
        wy <= PARK_GATE_INTERACT.y + 22;
      hoveringParkGateRef.current = overParkGate;
      hoveringLot6ShipRef.current = overLot6Harbor;
      const overRemotePlayer = Boolean(
        multiplayerRoomRef?.current &&
          findRemotePlayerAtPoint(
            multiplayerRoomRef.current.getRemotePlayers(),
            wx,
            wy
          )
      );
      canvas.style.cursor =
        overRemotePlayer ||
        overForgeStall ||
        overShowroom ||
        overFurnitureStore ||
        overSanrioStore ||
        overRestaurant ||
        overUpgradeStall ||
        overFishStall ||
        overOrderBoard ||
        overOxcart ||
        overSalonSeat ||
        overHairSalon ||
        overBoutiqueShop ||
        overPetStation ||
        overToyShop ||
        overLot6Harbor ||
        overParkGate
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
      <FishingHudControl
        hud={fishingHud}
        onCast={handleCastFishing}
        onPull={handlePullFishing}
      />

      {eggPopupPos && equippedEggPet && (() => {
        const feedCost = EGG_FEED_COSTS[equippedEggPet.level];
        const canFeedNow = canFeedEggPet(equippedEggPet);
        const canAfford = coins >= feedCost;
        return (
          <div
            className="fixed z-30 -translate-x-1/2 -translate-y-full pointer-events-auto"
            style={{ left: eggPopupPos.x, top: eggPopupPos.y }}
          >
            <div className="rounded-xl bg-white/95 backdrop-blur-sm border-2 border-sky-300 shadow-lg px-2 py-1.5 flex items-center gap-1.5">
              <button
                type="button"
                disabled={!canFeedNow || !canAfford}
                onClick={() => {
                  onFeedEggPet?.(equippedEggPet.id);
                  eggPopupOpenRef.current = false;
                  setEggPopupPos(null);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold whitespace-nowrap transition-transform active:scale-95 ${
                  !canFeedNow
                    ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                    : !canAfford
                      ? 'bg-rose-100 text-rose-700 cursor-not-allowed'
                      : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-sm'
                }`}
              >
                {!canFeedNow
                  ? 'Đang no'
                  : equippedEggPet.level === 0
                    ? `Cho ăn nở · ${feedCost} Xu`
                    : `Cho ăn · ${feedCost} Xu`}
              </button>
              <button
                type="button"
                onClick={() => {
                  eggPopupOpenRef.current = false;
                  setEggPopupPos(null);
                }}
                className="w-5 h-5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] font-black flex items-center justify-center"
              >
                ×
              </button>
            </div>
          </div>
        );
      })()}

      {parkComingSoonOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4 select-none"
          onClick={() => setParkComingSoonOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border-2 border-emerald-700 bg-gradient-to-b from-[#F4FBF6] to-[#E2F5E9] p-5 shadow-2xl text-center flex flex-col items-center gap-3"
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-amber-300 flex items-center justify-center shadow-inner border border-emerald-900">
              <span className="text-xl font-black">▼</span>
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-emerald-950">
                Công viên Thị Trấn
              </h3>
              <p className="text-xs font-bold text-emerald-700 mt-0.5">
                Sắp ra mắt · Coming Soon
              </p>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              Bản đồ Công viên đang được xây dựng với vườn hoa, hồ nước và khu vui chơi mới. Hẹn gặp bạn ở bản cập nhật sắp tới!
            </p>
            <button
              type="button"
              onClick={() => setParkComingSoonOpen(false)}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] text-white text-sm font-extrabold transition-all shadow"
            >
              Đã hiểu
            </button>
          </div>
        </div>
      )}
    </>
  );
};
