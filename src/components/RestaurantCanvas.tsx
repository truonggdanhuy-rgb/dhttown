import React, { useEffect, useRef, useState } from 'react';
import {
  Backpack,
  Check,
  Clock,
  Coffee,
  Coins,
  Move,
  PackageMinus,
  ShoppingBag,
  UserCheck,
  X,
} from 'lucide-react';
import { getMountSpeedMultiplier } from '../data/mountCatalog';
import { PetId } from '../data/petCatalog';
import {
  DISH_BY_ID,
  DISH_CATALOG,
  DishId,
  PlacedRestaurantDecorItem,
  RESTAURANT_DECOR_BY_ID,
  RESTAURANT_STAFF_SHIFT_OPTIONS,
  RestaurantDecorItemMeta,
  RestaurantFloorId,
  RestaurantWallId,
} from '../data/restaurantCatalog';
import {
  BASE2_CENTER_X,
  BASE2_TOP_PAD,
  renderBase2ToCanvas,
} from '../engine/base2Renderer';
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
  BakedRestaurantWorld,
  buildRestaurantWorld,
  clearRestaurantCustomerCache,
  drawRestaurantCustomerNpc,
  drawRestaurantStaffNpc,
  drawServedDishOnTable,
  drawTakeawayBundleOnTable,
  getRestaurantDecorSprite,
  releaseRestaurantWorld,
  RestaurantCustomerRenderSpec,
  RestaurantStaffRenderSpec,
} from '../engine/restaurantRenderer';
import {
  blitViewportSmooth,
  getEffectiveDpr,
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
  findRestaurantPath,
  getFloorDecorObstacles,
  isPointInRestaurantKitchen,
  isRestaurantWalkable,
  RESTAURANT_ALL_TABLES,
  RESTAURANT_BASE_VIEW_H,
  RESTAURANT_EXIT_DOOR,
  RESTAURANT_H,
  RESTAURANT_KITCHEN,
  RESTAURANT_SPAWN,
  RESTAURANT_STAFF_REST_SPOT,
  RESTAURANT_TABLES,
  RESTAURANT_TAKEAWAY_TABLE,
  RESTAURANT_W,
} from '../engine/restaurantWorld';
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
  drawAllOverheadNameplatesOnScreen,
  getAvatarNameplateOffsetY,
  NameplateDrawItem,
} from '../engine/playerNameplateRenderer';
import {
  AvatarConfig,
  BottomId,
  CharacterAction,
  HairStyleId,
  ShoesId,
  SkinToneId,
  TopId,
} from '../types/avatar';
import { ActiveRestaurantOrder } from './CookingPanelModal';
import { DishPlateArt } from './RestaurantFoodArt';

interface RestaurantCanvasProps {
  config: AvatarConfig;
  coins?: number;
  manualAction: CharacterAction | null;
  onClearManualAction: () => void;
  zoom: number;
  onZoomChange: (nextZoom: number) => void;
  wallId: RestaurantWallId;
  floorId: RestaurantFloorId;
  placedDecor: PlacedRestaurantDecorItem[];
  isDecorEditMode: boolean;
  selectedDecorId: string | null;
  onSelectDecor: (instanceId: string | null) => void;
  onMoveDecor: (instanceId: string, x: number, y: number) => void;
  onStoreSelectedDecor: () => void;
  onExitDecorEditMode: () => void;
  acceptedOrders: ActiveRestaurantOrder[];
  deliveringOrder: ActiveRestaurantOrder | null;
  totalServedCount: number;
  staffHiredUntil?: number;
  staffShiftMinutes?: 15 | 30;
  onAcceptOrder: (order: ActiveRestaurantOrder) => void;
  onAcceptOrderBatch?: (orders: ActiveRestaurantOrder[]) => void;
  onHireStaff?: (minutes: 15 | 30) => boolean;
  onStaffServeDish?: (dishId: DishId) => number;
  onOpenCookingPanel: (preferredOrderId?: string) => void;
  onOpenDecorModal: () => void;
  onCompleteDelivery: (
    order: ActiveRestaurantOrder,
    tipBonus: number,
    silentBonus?: number
  ) => void;
  onExitToTown: () => void;
  equippedPetId?: PetId | null;
  hoaThanCastTrigger?: { seq: number; tier: 1 | 2 | 3 } | null;
  hoaThanSpiritFlyTrigger?: { seq: number } | null;
  thuongQuanCastTrigger?: { seq: number } | null;
  phucThanCastTrigger?: { seq: number } | null;
  akatsukiCastTrigger?: { seq: number } | null;
  ritaEscanorCastTrigger?: { seq: number; tier: 1 | 2 | 3 } | null;
  characterName?: string;
}

interface LiveCustomer extends RestaurantCustomerRenderSpec {
  waypoints: Point2D[];
  orderedAt: number;
  eatingUntil: number;
  isTakeaway?: boolean;
  takeawayDishes?: DishId[];
  deliveredDishes?: boolean[];
  claimedByStaff?: boolean;
}

interface LiveStaffNpc {
  x: number;
  y: number;
  view: AvatarConfig['view'];
  phase: 'idle_work' | 'to_kitchen' | 'cooking' | 'to_table' | 'to_rest' | 'resting';
  waypoints: Point2D[];
  targetCustId: string | null;
  targetDishId: DishId | null;
  targetTableId: string | null;
  phaseUntil: number;
  workWindowMs: number;
}

interface FloatingBubbleOverlay {
  id: string;
  tableId: string;
  tableLabel: string;
  customerId: string;
  dishId: DishId;
  state: 'ordering' | 'waiting_food' | 'eating';
  leftPct: number;
  topPct: number;
  isTakeaway?: boolean;
  takeawayDishes?: { idx: number; dishId: DishId; delivered: boolean }[];
}

interface CoinPopupOverlay {
  id: string;
  text: string;
  leftPct: number;
  topPct: number;
  expiresAt: number;
}

interface ExpStarPopupOverlay {
  id: string;
  leftPct: number;
  topPct: number;
  expiresAt: number;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.5;
const MAX_ACTIVE_CUSTOMERS = 4;
const DINE_IN_EATING_DURATION_MS = 8800;
const STAFF_WORK_CYCLE_MS = 45_000;
const STAFF_REST_CYCLE_MS = 15_000;
// Hidden 10-minute patience timeout if order hasn't been accepted yet
const ORDER_WAIT_TIMEOUT_MS = 10 * 60 * 1000;

function pickTakeawayDishBundle(): DishId[] {
  const count = 2 + Math.floor(Math.random() * 3); // strictly 2..4 items
  const pool = [...DISH_CATALOG];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, count).map((d) => d.id);
}

function formatShiftCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const CUSTOMER_SKIN_POOL: SkinToneId[] = ['peach', 'fair', 'porcelain', 'warm_tan'];
const CUSTOMER_HAIR_COLORS = [
  '#2D241E',
  '#1E293B',
  '#9A5B3C',
  '#F3D9B1',
  '#C7B8AE',
  '#F5D67B',
  '#F4A5B8',
];
const CUSTOMER_MALE_HAIRS: HairStyleId[] = [
  'm_fluffy_messy',
  'm_curtain_part',
  'm_side_swept',
  'm_neat_part',
  'm_layered_part',
  'm_bowl_cut',
  'm_short_crown',
];
const CUSTOMER_FEMALE_HAIRS: HairStyleId[] = [
  'f_long_wavy_part',
  'f_long_straight_bangs',
  'f_medium_wavy',
  'f_side_ponytail',
  'f_high_bun',
  'u_fluffy_bob',
  'f_headband_bob',
  'u_short_ahoge',
];
const CUSTOMER_MALE_OUTFITS: { topId: TopId; bottomId: BottomId; shoesId: ShoesId }[] = [
  { topId: 'starter_tee', bottomId: 'denim_jeans', shoesId: 'white_sneakers' },
  { topId: 'tee_ringer_navy', bottomId: 'cargo_shorts_khaki', shoesId: 'white_sneakers' },
  { topId: 'hoodie_sky', bottomId: 'sweatpants_black', shoesId: 'white_sneakers' },
  { topId: 'shirt_sky_casual', bottomId: 'cream_joggers', shoesId: 'brown_loafers' },
  { topId: 'tee_a_black', bottomId: 'sweatpants_grey', shoesId: 'white_sneakers' },
  { topId: 'turtleneck_cream', bottomId: 'denim_jeans', shoesId: 'brown_loafers' },
  { topId: 'tuoi_tre_male_top', bottomId: 'tuoi_tre_male_bottom', shoesId: 'white_sneakers' },
];
const CUSTOMER_FEMALE_OUTFITS: { topId: TopId; bottomId: BottomId; shoesId: ShoesId }[] = [
  { topId: 'tee_striped_coral', bottomId: 'chiffon_skirt_cream', shoesId: 'white_sneakers' },
  { topId: 'hoodie_cream_black', bottomId: 'denim_jeans', shoesId: 'white_sneakers' },
  { topId: 'shirt_white_plain', bottomId: 'chiffon_skirt_black', shoesId: 'brown_loafers' },
  { topId: 'tee_ringer_cream', bottomId: 'cream_joggers', shoesId: 'white_sneakers' },
  { topId: 'tuoi_tre_female_top', bottomId: 'tuoi_tre_female_bottom', shoesId: 'white_sneakers' },
  { topId: 'turtleneck_cream', bottomId: 'chiffon_skirt_blush', shoesId: 'brown_loafers' },
  { topId: 'tee_a_white', bottomId: 'shorts_black_white_cord', shoesId: 'white_sneakers' },
];

function createRandomCustomerAvatar(): AvatarConfig {
  const isFemale = Math.random() < 0.52;
  const hairs = isFemale ? CUSTOMER_FEMALE_HAIRS : CUSTOMER_MALE_HAIRS;
  const outfits = isFemale ? CUSTOMER_FEMALE_OUTFITS : CUSTOMER_MALE_OUTFITS;
  const outfit = outfits[Math.floor(Math.random() * outfits.length)];
  const hairStyle = hairs[Math.floor(Math.random() * hairs.length)];
  const hairColor =
    CUSTOMER_HAIR_COLORS[Math.floor(Math.random() * CUSTOMER_HAIR_COLORS.length)];
  const skinTone =
    CUSTOMER_SKIN_POOL[Math.floor(Math.random() * CUSTOMER_SKIN_POOL.length)];

  return {
    name: 'Khách',
    view: 'front',
    skinTone,
    headwearId: 'none',
    hairStyle,
    hairColor,
    eyeStyle: Math.random() < 0.5 ? 'round_shine' : 'classic',
    eyeColor: '#1E1B18',
    mouthStyle: 'gentle_smile',
    blush: isFemale && Math.random() < 0.45,
    topId: outfit.topId,
    bottomId: outfit.bottomId,
    setId: 'none',
    mascotId: 'none',
    shoesId: outfit.shoesId,
    handId: 'none',
    backId: 'none',
  };
}

export const RestaurantCanvas: React.FC<RestaurantCanvasProps> = ({
  config,
  coins = 0,
  manualAction,
  onClearManualAction,
  zoom,
  onZoomChange,
  wallId,
  floorId,
  placedDecor,
  isDecorEditMode,
  selectedDecorId,
  onSelectDecor,
  onMoveDecor,
  onStoreSelectedDecor,
  onExitDecorEditMode,
  acceptedOrders,
  deliveringOrder,
  totalServedCount,
  staffHiredUntil = 0,
  staffShiftMinutes = 15,
  onAcceptOrder,
  onAcceptOrderBatch,
  onHireStaff,
  onStaffServeDish,
  onOpenCookingPanel,
  onOpenDecorModal,
  onCompleteDelivery,
  onExitToTown,
  equippedPetId = null,
  hoaThanCastTrigger = null,
  hoaThanSpiritFlyTrigger = null,
  thuongQuanCastTrigger = null,
  phucThanCastTrigger = null,
  akatsukiCastTrigger = null,
  ritaEscanorCastTrigger = null,
  characterName = 'Nhân vật',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewBufRef = useRef<HTMLCanvasElement | null>(null);
  const upBufRef = useRef<HTMLCanvasElement | null>(null);
  const playerCacheRef = useRef<Map<string, HTMLCanvasElement>>(new Map());
  const bakedRef = useRef<BakedRestaurantWorld | null>(null);

  const [bubbles, setBubbles] = useState<FloatingBubbleOverlay[]>([]);
  const [coinPopups, setCoinPopups] = useState<CoinPopupOverlay[]>([]);
  const [expStarPopups, setExpStarPopups] = useState<ExpStarPopupOverlay[]>([]);
  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [staffClockNow, setStaffClockNow] = useState(() => Date.now());
  const [staffIsRestingUi, setStaffIsRestingUi] = useState(false);
  const lastBubbleSigRef = useRef<string>('');
  const coinPopupsRef = useRef<
    { id: string; text: string; worldX: number; worldY: number; expiresAt: number }[]
  >([]);
  const expStarPopupsRef = useRef<
    { id: string; worldX: number; worldY: number; expiresAt: number }[]
  >([]);

  const configRef = useRef(config);
  configRef.current = config;
  const characterNameRef = useRef(characterName);
  characterNameRef.current = characterName;
  const manualActionRef = useRef(manualAction);
  manualActionRef.current = manualAction;
  const onClearActionRef = useRef(onClearManualAction);
  onClearActionRef.current = onClearManualAction;
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const onZoomChangeRef = useRef(onZoomChange);
  onZoomChangeRef.current = onZoomChange;
  const placedDecorRef = useRef(placedDecor);
  placedDecorRef.current = placedDecor;
  const isDecorEditModeRef = useRef(isDecorEditMode);
  isDecorEditModeRef.current = isDecorEditMode;
  const selectedDecorIdRef = useRef(selectedDecorId);
  selectedDecorIdRef.current = selectedDecorId;
  const onSelectDecorRef = useRef(onSelectDecor);
  onSelectDecorRef.current = onSelectDecor;
  const onMoveDecorRef = useRef(onMoveDecor);
  onMoveDecorRef.current = onMoveDecor;
  const onOpenCookingPanelRef = useRef(onOpenCookingPanel);
  onOpenCookingPanelRef.current = onOpenCookingPanel;
  const onCompleteDeliveryRef = useRef(onCompleteDelivery);
  onCompleteDeliveryRef.current = onCompleteDelivery;
  const onExitToTownRef = useRef(onExitToTown);
  onExitToTownRef.current = onExitToTown;
  const acceptedOrdersRef = useRef(acceptedOrders);
  acceptedOrdersRef.current = acceptedOrders;
  const deliveringOrderRef = useRef(deliveringOrder);
  deliveringOrderRef.current = deliveringOrder;
  const totalServedRef = useRef(totalServedCount);
  totalServedRef.current = totalServedCount;
  const syncedTotalServedRef = useRef(totalServedCount);
  if (totalServedCount > syncedTotalServedRef.current) {
    syncedTotalServedRef.current = totalServedCount;
  }
  const staffHiredUntilRef = useRef(staffHiredUntil);
  staffHiredUntilRef.current = staffHiredUntil;
  const onStaffServeDishRef = useRef(onStaffServeDish);
  onStaffServeDishRef.current = onStaffServeDish;

  const decorDragRef = useRef<{
    instanceId: string;
    offsetX: number;
    offsetY: number;
    pointerId: number;
  } | null>(null);

  const exitTriggeredRef = useRef(false);
  const deliveryDoneLockRef = useRef<string | null>(null);

  const customersRef = useRef<LiveCustomer[]>([]);
  const nextSpawnAtRef = useRef<number>(0);
  const nextTakeawaySpawnAtRef = useRef<number>(0);
  const staffRef = useRef<LiveStaffNpc>({
    x: RESTAURANT_STAFF_REST_SPOT.x,
    y: RESTAURANT_STAFF_REST_SPOT.y,
    view: 'front',
    phase: 'idle_work',
    waypoints: [],
    targetCustId: null,
    targetDishId: null,
    targetTableId: null,
    phaseUntil: 0,
    workWindowMs: 0,
  });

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
    createPetFollowerState(RESTAURANT_SPAWN.x - 32, RESTAURANT_SPAWN.y + 6)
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
    x: RESTAURANT_SPAWN.x,
    y: RESTAURANT_SPAWN.y,
    view: 'back',
    dirX: 0,
    dirY: -1,
    waypoints: [],
    keys: new Set<string>(),
    clickMarker: null,
    aspect: 16 / 9,
  });

  const camRef = useRef({
    focusX: RESTAURANT_W / 2,
    focusY: RESTAURANT_H / 2,
    camX: 0,
    camY: 0,
    viewW: RESTAURANT_W,
    viewH: RESTAURANT_BASE_VIEW_H,
  });

  // Rebuild baked restaurant world whenever wall or floor decor changes
  useEffect(() => {
    notifyMapTransitionWarmup(2400);
    bakedRef.current = buildRestaurantWorld(wallId, floorId);
  }, [wallId, floorId]);

  // Auto-walk with stainless-steel cloche when a dish is finished in CookingPanelModal
  useEffect(() => {
    if (!deliveringOrder) {
      deliveryDoneLockRef.current = null;
      return;
    }
    const table = RESTAURANT_ALL_TABLES.find(
      (t) => t.id === deliveringOrder.tableId
    );
    if (!table) return;
    const s = stateRef.current;
    s.keys.clear();
    const { waypoints } = findRestaurantPath(
      s.x,
      s.y,
      table.serveSpot.x,
      table.serveSpot.y,
      getFloorDecorObstacles(placedDecorRef.current)
    );
    s.waypoints = waypoints;
    if (manualActionRef.current) {
      onClearActionRef.current();
    }
  }, [deliveringOrder]);

  useEffect(() => {
    if (staffHiredUntil <= Date.now() && !staffModalOpen) {
      setStaffIsRestingUi(false);
      return;
    }
    setStaffClockNow(Date.now());
    const id = window.setInterval(() => {
      setStaffClockNow(Date.now());
      setStaffIsRestingUi(staffRef.current.phase === 'resting');
    }, 1000);
    return () => window.clearInterval(id);
  }, [staffHiredUntil, staffModalOpen]);

  useEffect(() => {
    if (!manualAction || manualAction === 'idle') return;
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
      if (deliveringOrderRef.current) return;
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
    if (!upBufRef.current) {
      upBufRef.current = document.createElement('canvas');
    }
    if (bakedRef.current) {
      releaseRestaurantWorld(bakedRef.current);
      bakedRef.current = null;
    }
    notifyMapTransitionWarmup(2800);
    bakedRef.current = buildRestaurantWorld(wallId, floorId);

    // Seed initial restaurant customers immediately at 2 of the 4 fixed tables
    if (customersRef.current.length === 0) {
      const t0 = RESTAURANT_TABLES[0];
      const seat0: 0 | 1 = Math.random() < 0.5 ? 0 : 1;
      const d0 = DISH_CATALOG[Math.floor(Math.random() * DISH_CATALOG.length)];
      customersRef.current.push({
        id: `cust_init_1`,
        tableId: t0.id,
        seatIndex: seat0,
        x: t0.seatPositions[seat0].x,
        y: t0.seatPositions[seat0].y,
        view: 'front',
        avatarConfig: createRandomCustomerAvatar(),
        state: 'ordering',
        dishId: d0.id,
        waypoints: [],
        orderedAt: Date.now(),
        eatingUntil: 0,
      });

      const t1 = RESTAURANT_TABLES[2];
      const seat1: 0 | 1 = Math.random() < 0.5 ? 0 : 1;
      const d1 = DISH_CATALOG[Math.floor(Math.random() * DISH_CATALOG.length)];
      customersRef.current.push({
        id: `cust_init_2`,
        tableId: t1.id,
        seatIndex: seat1,
        x: t1.seatPositions[seat1].x,
        y: t1.seatPositions[seat1].y,
        view: 'front',
        avatarConfig: createRandomCustomerAvatar(),
        state: 'ordering',
        dishId: d1.id,
        waypoints: [],
        orderedAt: Date.now(),
        eatingUntil: 0,
      });
      nextSpawnAtRef.current = performance.now() + 2600;
      nextTakeawaySpawnAtRef.current = performance.now() + 1400;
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
      const speed =
        (deliveringOrderRef.current ? 190 : 172) *
        getMountSpeedMultiplier(configRef.current.mountId);
      let moving = false;

      const left = !deliveringOrderRef.current && (s.keys.has('a') || s.keys.has('arrowleft'));
      const right = !deliveringOrderRef.current && (s.keys.has('d') || s.keys.has('arrowright'));
      const up = !deliveringOrderRef.current && (s.keys.has('w') || s.keys.has('arrowup'));
      const down = !deliveringOrderRef.current && (s.keys.has('s') || s.keys.has('arrowdown'));

      if (left || right || up || down) {
        let vx = (right ? 1 : 0) - (left ? 1 : 0);
        let vy = (down ? 1 : 0) - (up ? 1 : 0);
        const len = Math.hypot(vx, vy) || 1;
        vx = (vx / len) * speed * dt;
        vy = (vy / len) * speed * dt;

        const floorObs = getFloorDecorObstacles(placedDecorRef.current);
        if (isRestaurantWalkable(s.x + vx, s.y, floorObs)) {
          s.x += vx;
          moving = true;
        }
        if (isRestaurantWalkable(s.x, s.y + vy, floorObs)) {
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
          if (dy < -0.5) s.view = 'back';
          else if (dy > 0.5) s.view = 'front';
          moving = true;
        }
      }

      return moving;
    };

    const stepCustomers = (dt: number, nowPerf: number) => {
      const nowMs = Date.now();
      const dineInCustomers = customersRef.current.filter((c) => !c.isTakeaway);
      const occupiedTables = new Set(dineInCustomers.map((c) => c.tableId));

      // Customers automatically enter & find an available fixed table (4 table slots)
      if (
        dineInCustomers.length < MAX_ACTIVE_CUSTOMERS &&
        nowPerf >= nextSpawnAtRef.current
      ) {
        const freeTables = RESTAURANT_TABLES.filter(
          (t) => !occupiedTables.has(t.id)
        );
        if (freeTables.length > 0) {
          const table = freeTables[Math.floor(Math.random() * freeTables.length)];
          const seatIndex: 0 | 1 = Math.random() < 0.5 ? 0 : 1;
          const seatPos = table.seatPositions[seatIndex];
          const dish =
            DISH_CATALOG[Math.floor(Math.random() * DISH_CATALOG.length)];
          const { waypoints } = findRestaurantPath(
            RESTAURANT_EXIT_DOOR.interactSpot.x,
            RESTAURANT_EXIT_DOOR.interactSpot.y - 12,
            table.serveSpot.x,
            table.serveSpot.y,
            getFloorDecorObstacles(placedDecorRef.current)
          );
          customersRef.current.push({
            id: `cust_${nowMs}_${Math.random().toString(36).slice(2, 6)}`,
            tableId: table.id,
            seatIndex,
            x: RESTAURANT_EXIT_DOOR.interactSpot.x,
            y: RESTAURANT_EXIT_DOOR.interactSpot.y - 12,
            view: 'back',
            avatarConfig: createRandomCustomerAvatar(),
            state: 'walking_in',
            dishId: dish.id,
            waypoints: [...waypoints, { ...seatPos }],
            orderedAt: nowMs,
            eatingUntil: 0,
          });
        }
        nextSpawnAtRef.current = nowPerf + 2800 + Math.random() * 2000;
      }

      // Take-away customers arrive at the bottom-left tea & flower table (ordering 2 to 4 items)
      const hasTakeawayCust = customersRef.current.some((c) => c.isTakeaway);
      if (!hasTakeawayCust && nowPerf >= nextTakeawaySpawnAtRef.current) {
        const bundle = pickTakeawayDishBundle();
        const seatIndex: 0 | 1 = 0;
        const seatPos = RESTAURANT_TAKEAWAY_TABLE.seatPositions[seatIndex];
        const { waypoints } = findRestaurantPath(
          RESTAURANT_EXIT_DOOR.interactSpot.x,
          RESTAURANT_EXIT_DOOR.interactSpot.y - 12,
          RESTAURANT_TAKEAWAY_TABLE.serveSpot.x,
          RESTAURANT_TAKEAWAY_TABLE.serveSpot.y,
          getFloorDecorObstacles(placedDecorRef.current)
        );
        customersRef.current.push({
          id: `takeaway_${nowMs}_${Math.random().toString(36).slice(2, 6)}`,
          tableId: RESTAURANT_TAKEAWAY_TABLE.id,
          seatIndex,
          x: RESTAURANT_EXIT_DOOR.interactSpot.x,
          y: RESTAURANT_EXIT_DOOR.interactSpot.y - 12,
          view: 'back',
          avatarConfig: createRandomCustomerAvatar(),
          state: 'walking_in',
          dishId: bundle[0],
          isTakeaway: true,
          takeawayDishes: bundle,
          deliveredDishes: bundle.map(() => false),
          waypoints: [...waypoints, { ...seatPos }],
          orderedAt: nowMs,
          eatingUntil: 0,
        });
        nextTakeawaySpawnAtRef.current = nowPerf + 4500 + Math.random() * 2500;
      }

      const npcSpeed = 98;
      const survivors: LiveCustomer[] = [];
      for (const c of customersRef.current) {
        if (
          c.state === 'ordering' &&
          acceptedOrdersRef.current.some((o) => o.customerId === c.id)
        ) {
          c.state = 'waiting_food';
        }

        // Hidden 10-minute wait timeout: if order isn't accepted within 10 mins, customer quietly leaves
        if (
          c.state === 'ordering' &&
          !c.claimedByStaff &&
          nowMs - c.orderedAt >= ORDER_WAIT_TIMEOUT_MS
        ) {
          const table = RESTAURANT_ALL_TABLES.find((t) => t.id === c.tableId);
          const { waypoints } = findRestaurantPath(
            table ? table.serveSpot.x : c.x,
            table ? table.serveSpot.y : c.y,
            RESTAURANT_EXIT_DOOR.interactSpot.x,
            RESTAURANT_EXIT_DOOR.interactSpot.y - 10,
            getFloorDecorObstacles(placedDecorRef.current)
          );
          c.state = 'leaving';
          c.waypoints = waypoints;
        }

        if (c.state === 'walking_in' || c.state === 'leaving') {
          if (c.waypoints.length > 0) {
            const wp = c.waypoints[0];
            const dx = wp.x - c.x;
            const dy = wp.y - c.y;
            const dist = Math.hypot(dx, dy);
            const stepDist = npcSpeed * dt;
            if (dy < -0.5) c.view = 'back';
            else if (dy > 0.5) c.view = 'front';
            if (dist <= stepDist + 0.6) {
              c.x = wp.x;
              c.y = wp.y;
              c.waypoints.shift();
            } else {
              c.x += (dx / dist) * stepDist;
              c.y += (dy / dist) * stepDist;
            }
          } else {
            if (c.state === 'walking_in') {
              c.state = 'ordering';
              c.view = 'front';
              c.orderedAt = nowMs;
            } else {
              if (c.isTakeaway) {
                nextTakeawaySpawnAtRef.current =
                  nowPerf + 3200 + Math.random() * 2400;
              }
              continue;
            }
          }
        } else if (c.state === 'eating' && nowPerf >= c.eatingUntil) {
          const table = RESTAURANT_ALL_TABLES.find((t) => t.id === c.tableId);
          const { waypoints } = findRestaurantPath(
            table ? table.serveSpot.x : c.x,
            table ? table.serveSpot.y : c.y,
            RESTAURANT_EXIT_DOOR.interactSpot.x,
            RESTAURANT_EXIT_DOOR.interactSpot.y - 10,
            getFloorDecorObstacles(placedDecorRef.current)
          );
          c.state = 'leaving';
          c.waypoints = waypoints;
        }
        survivors.push(c);
      }
      customersRef.current = survivors;
    };

    const stepStaff = (dt: number, nowPerf: number) => {
      const isHired = (staffHiredUntilRef.current ?? 0) > Date.now();
      const st = staffRef.current;

      if (!isHired) {
        if (st.targetCustId) {
          const claimed = customersRef.current.find(
            (c) => c.id === st.targetCustId
          );
          if (claimed && claimed.claimedByStaff) {
            claimed.claimedByStaff = false;
            if (
              claimed.state === 'waiting_food' &&
              !acceptedOrdersRef.current.some((o) => o.customerId === claimed.id)
            ) {
              claimed.state = 'ordering';
            }
          }
          st.targetCustId = null;
          st.targetDishId = null;
          st.targetTableId = null;
          st.waypoints = [];
          st.phase = 'idle_work';
        }
        return false;
      }

      const staffSpeed = 132;
      const moveStaffAlongWaypoints = () => {
        if (st.waypoints.length === 0) return true;
        const wp = st.waypoints[0];
        const dx = wp.x - st.x;
        const dy = wp.y - st.y;
        const dist = Math.hypot(dx, dy);
        const stepDist = staffSpeed * dt;
        if (dy < -0.5) st.view = 'back';
        else if (dy > 0.5) st.view = 'front';
        if (dist <= stepDist + 0.6) {
          st.x = wp.x;
          st.y = wp.y;
          st.waypoints.shift();
          return st.waypoints.length === 0;
        }
        st.x += (dx / dist) * stepDist;
        st.y += (dy / dist) * stepDist;
        return false;
      };

      if (st.phase !== 'resting' && st.phase !== 'to_rest') {
        st.workWindowMs += dt * 1000;
      }

      if (st.phase === 'resting') {
        st.view = 'front';
        if (nowPerf >= st.phaseUntil) {
          st.workWindowMs = 0;
          st.phase = 'idle_work';
          st.phaseUntil = nowPerf + 600;
        }
        return true;
      }

      if (st.phase === 'to_rest') {
        if (moveStaffAlongWaypoints()) {
          st.phase = 'resting';
          st.view = 'front';
          st.phaseUntil = nowPerf + STAFF_REST_CYCLE_MS;
        }
        return true;
      }

      if (st.phase === 'idle_work') {
        if (st.workWindowMs >= STAFF_WORK_CYCLE_MS) {
          const { waypoints } = findRestaurantPath(
            st.x,
            st.y,
            RESTAURANT_STAFF_REST_SPOT.x,
            RESTAURANT_STAFF_REST_SPOT.y,
            getFloorDecorObstacles(placedDecorRef.current)
          );
          st.waypoints = waypoints;
          st.phase = 'to_rest';
          return true;
        }

        if (st.waypoints.length > 0) {
          moveStaffAlongWaypoints();
          if (st.waypoints.length === 0) {
            st.view = 'front';
          }
        }

        if (nowPerf < st.phaseUntil) return true;

        const candidate = customersRef.current.find(
          (c) =>
            !c.isTakeaway &&
            c.state === 'ordering' &&
            !c.claimedByStaff &&
            !acceptedOrdersRef.current.some((o) => o.customerId === c.id) &&
            deliveringOrderRef.current?.customerId !== c.id
        );

        if (candidate) {
          candidate.claimedByStaff = true;
          st.targetCustId = candidate.id;
          st.targetDishId = candidate.dishId;
          st.targetTableId = candidate.tableId;
          const { waypoints } = findRestaurantPath(
            st.x,
            st.y,
            RESTAURANT_KITCHEN.cookSpot.x + 28,
            RESTAURANT_KITCHEN.cookSpot.y,
            getFloorDecorObstacles(placedDecorRef.current)
          );
          st.waypoints = waypoints;
          st.phase = 'to_kitchen';
        } else if (
          st.waypoints.length === 0 &&
          Math.hypot(
            st.x - RESTAURANT_STAFF_REST_SPOT.x,
            st.y - RESTAURANT_STAFF_REST_SPOT.y
          ) > 36
        ) {
          const { waypoints } = findRestaurantPath(
            st.x,
            st.y,
            RESTAURANT_STAFF_REST_SPOT.x,
            RESTAURANT_STAFF_REST_SPOT.y,
            getFloorDecorObstacles(placedDecorRef.current)
          );
          st.waypoints = waypoints;
        }
        return true;
      }

      if (st.phase === 'to_kitchen') {
        if (moveStaffAlongWaypoints()) {
          st.phase = 'cooking';
          st.view = 'back';
          st.phaseUntil = nowPerf + 4200;
        }
        return true;
      }

      if (st.phase === 'cooking') {
        st.view = 'back';
        if (nowPerf >= st.phaseUntil) {
          const table = RESTAURANT_TABLES.find((t) => t.id === st.targetTableId);
          if (!table) {
            st.targetCustId = null;
            st.targetDishId = null;
            st.targetTableId = null;
            st.phase = 'idle_work';
            return true;
          }
          const decorObs = getFloorDecorObstacles(placedDecorRef.current);
          const s = stateRef.current;
          const playerNearTable =
            deliveringOrderRef.current?.tableId === table.id ||
            Math.hypot(s.x - table.serveSpot.x, s.y - table.serveSpot.y) < 34;
          let destX = table.serveSpot.x;
          const destY = table.serveSpot.y;
          if (playerNearTable) {
            if (isRestaurantWalkable(table.serveSpot.x + 26, destY, decorObs)) {
              destX = table.serveSpot.x + 26;
            } else if (isRestaurantWalkable(table.serveSpot.x - 26, destY, decorObs)) {
              destX = table.serveSpot.x - 26;
            }
          }
          const { waypoints } = findRestaurantPath(
            st.x,
            st.y,
            destX,
            destY,
            decorObs
          );
          st.waypoints = waypoints;
          st.phase = 'to_table';
        }
        return true;
      }

      if (st.phase === 'to_table') {
        if (moveStaffAlongWaypoints()) {
          st.view = 'back';
          const targetCust = customersRef.current.find(
            (c) => c.id === st.targetCustId
          );
          const table = RESTAURANT_TABLES.find((t) => t.id === st.targetTableId);
          if (targetCust && st.targetDishId && table) {
            targetCust.claimedByStaff = false;
            targetCust.state = 'eating';
            targetCust.eatingUntil = nowPerf + DINE_IN_EATING_DURATION_MS;
            const gained =
              onStaffServeDishRef.current?.(st.targetDishId) ??
              Math.max(8, DISH_BY_ID[st.targetDishId].sellPrice - 16);
            coinPopupsRef.current.push({
              id: `staff_${st.targetCustId}_${nowPerf}`,
              text: `+${gained} Xu`,
              worldX: table.x + table.w / 2 + 24,
              worldY: table.y - 26,
              expiresAt: nowPerf + 2000,
            });
            syncedTotalServedRef.current = Math.max(
              syncedTotalServedRef.current + 1,
              totalServedRef.current + 1
            );
            if (syncedTotalServedRef.current % 3 === 0) {
              expStarPopupsRef.current.push({
                id: `exp_staff_${st.targetCustId}_${nowPerf}`,
                worldX: table.x + table.w / 2 + 24,
                worldY: table.y - 44,
                expiresAt: nowPerf + 1500,
              });
            }
          }
          st.targetCustId = null;
          st.targetDishId = null;
          st.targetTableId = null;
          st.phase = 'idle_work';
          st.phaseUntil = nowPerf + 900;
        }
        return true;
      }

      return true;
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

      const moving = stepPhysics(dt);
      stepCustomers(dt, now);
      const staffActive = stepStaff(dt, now);

      const s = stateRef.current;
      const baked = bakedRef.current!;

      // Auto-complete cloche delivery when arriving at target table's serveSpot
      const curDeliver = deliveringOrderRef.current;
      if (curDeliver && deliveryDoneLockRef.current !== curDeliver.orderId) {
        const targetTable = RESTAURANT_ALL_TABLES.find(
          (t) => t.id === curDeliver.tableId
        );
        if (targetTable) {
          const dist = Math.hypot(
            s.x - targetTable.serveSpot.x,
            s.y - targetTable.serveSpot.y
          );
          if (s.waypoints.length === 0 || dist <= 14) {
            deliveryDoneLockRef.current = curDeliver.orderId;
            s.waypoints = [];
            s.view = 'back';

            const dish = DISH_BY_ID[curDeliver.dishId];
            const elapsedSec = Math.max(
              0,
              (Date.now() - curDeliver.acceptedAt) / 1000
            );
            const tipRatio = Math.max(0, Math.min(1, 1 - elapsedSec / 55));
            const tipBonus = Math.round(dish.tipBonusMax * tipRatio);

            let silentBonus = 0;
            const targetCust = customersRef.current.find(
              (c) => c.id === curDeliver.customerId
            );
            if (targetCust) {
              if (
                targetCust.isTakeaway &&
                targetCust.takeawayDishes &&
                targetCust.deliveredDishes
              ) {
                const suffix = Number(curDeliver.orderId.split('_').pop());
                const markIdx =
                  Number.isInteger(suffix) &&
                  suffix >= 0 &&
                  suffix < targetCust.deliveredDishes.length &&
                  !targetCust.deliveredDishes[suffix]
                    ? suffix
                    : targetCust.deliveredDishes.findIndex((done) => !done);
                if (markIdx !== -1) {
                  targetCust.deliveredDishes[markIdx] = true;
                }
                if (targetCust.deliveredDishes.every(Boolean)) {
                  // Silent bonus coins awarded on completing all 2..4 take-away items
                  silentBonus = targetCust.takeawayDishes.length * 2 + 2;
                  targetCust.state = 'eating';
                  targetCust.eatingUntil = now + 2400;
                } else {
                  targetCust.state = 'waiting_food';
                }
              } else {
                targetCust.state = 'eating';
                targetCust.eatingUntil = now + DINE_IN_EATING_DURATION_MS;
              }
            }

            const totalGain = dish.sellPrice + tipBonus + silentBonus;

            coinPopupsRef.current.push({
              id: `${curDeliver.orderId}_${now}`,
              text: `+${totalGain} Xu`,
              worldX: targetTable.x + targetTable.w / 2,
              worldY: targetTable.y - 16,
              expiresAt: now + 2200,
            });
            syncedTotalServedRef.current = Math.max(
              syncedTotalServedRef.current + 1,
              totalServedRef.current + 1
            );
            if (syncedTotalServedRef.current % 3 === 0) {
              expStarPopupsRef.current.push({
                id: `exp_${curDeliver.orderId}_${now}`,
                worldX: targetTable.x + targetTable.w / 2,
                worldY: targetTable.y - 34,
                expiresAt: now + 1500,
              });
            }
            onCompleteDeliveryRef.current(curDeliver, tipBonus, silentBonus);
          }
        }
      }

      // Check exit door threshold trigger (skip while delivering an order)
      if (!curDeliver) {
        const er = RESTAURANT_EXIT_DOOR.triggerRect;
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
          Boolean(curDeliver) ||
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
          Boolean(curDeliver) ||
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
          Boolean(curDeliver) ||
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
          Boolean(curDeliver) ||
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
          Boolean(curDeliver) ||
          (manualActionRef.current !== null && manualActionRef.current !== 'idle')
      );

      const activeAction: CharacterAction = curDeliver
        ? 'serve_cloche'
        : hoaCast.active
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
        !curDeliver &&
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

      // Camera view sizing inside 920x560 Quán Xá
      const z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoomRef.current));
      const baseViewH = RESTAURANT_BASE_VIEW_H;
      const rawViewH = baseViewH / z;
      const rawViewW = rawViewH * s.aspect;
      const fitScale = Math.max(
        1,
        rawViewW / RESTAURANT_W,
        rawViewH / RESTAURANT_H
      );
      const cam = camRef.current;
      cam.viewW = rawViewW / fitScale;
      cam.viewH = rawViewH / fitScale;

      if (!pinchRef.current) {
        const targetFX = s.x;
        const targetFY = s.y - 24;
        cam.focusX += (targetFX - cam.focusX) * Math.min(1, dt * 8);
        cam.focusY += (targetFY - cam.focusY) * Math.min(1, dt * 8);
      }

      cam.camX = Math.max(
        0,
        Math.min(RESTAURANT_W - cam.viewW, cam.focusX - cam.viewW / 2)
      );
      cam.camY = Math.max(
        0,
        Math.min(RESTAURANT_H - cam.viewH, cam.focusY - cam.viewH / 2)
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
        const srcW = Math.min(bufW, RESTAURANT_W - ixCamX);
        const srcH = Math.min(bufH, RESTAURANT_H - ixCamY);

        vCtx.fillStyle = '#18181B';
        vCtx.fillRect(0, 0, bufW, bufH);
        vCtx.drawImage(
          baked.floorAndWalls,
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

        const drawDecorOutline = (
          item: PlacedRestaurantDecorItem,
          meta: RestaurantDecorItemMeta
        ) => {
          if (!isDecorEditModeRef.current) return;
          const isSel = selectedDecorIdRef.current === item.instanceId;
          const rx = Math.round(item.x) - 2;
          const ry = Math.round(item.y) - 2;
          const rw = meta.widthPx + 4;
          const rh = meta.heightPx + 4;
          if (isSel) {
            vCtx.fillStyle = 'rgba(250, 204, 21, 0.18)';
            vCtx.fillRect(rx, ry, rw, rh);
            vCtx.fillStyle = '#F59E0B';
            for (let px = rx; px < rx + rw; px += 4) {
              vCtx.fillRect(px, ry, Math.min(2, rx + rw - px), 2);
              vCtx.fillRect(px, ry + rh - 2, Math.min(2, rx + rw - px), 2);
            }
            for (let py = ry; py < ry + rh; py += 4) {
              vCtx.fillRect(rx, py, 2, Math.min(2, ry + rh - py));
              vCtx.fillRect(rx + rw - 2, py, 2, Math.min(2, ry + rh - py));
            }
            vCtx.fillStyle = '#FFFFFF';
            vCtx.fillRect(rx - 1, ry - 1, 4, 4);
            vCtx.fillRect(rx + rw - 3, ry - 1, 4, 4);
            vCtx.fillRect(rx - 1, ry + rh - 3, 4, 4);
            vCtx.fillRect(rx + rw - 3, ry + rh - 3, 4, 4);
          } else {
            vCtx.fillStyle = 'rgba(56, 189, 248, 0.6)';
            for (let px = rx; px < rx + rw; px += 6) {
              vCtx.fillRect(px, ry, Math.min(3, rx + rw - px), 1);
              vCtx.fillRect(px, ry + rh - 1, Math.min(3, rx + rw - px), 1);
            }
            for (let py = ry; py < ry + rh; py += 6) {
              vCtx.fillRect(rx, py, 1, Math.min(3, ry + rh - py));
              vCtx.fillRect(rx + rw - 1, py, 1, Math.min(3, ry + rh - py));
            }
          }
        };

        // Render movable / storable Pixel HD wall decor (windows, menu, shelf, art)
        for (const item of placedDecorRef.current) {
          const meta = RESTAURANT_DECOR_BY_ID[item.itemId];
          if (!meta || meta.placement !== 'wall') continue;
          const spr = getRestaurantDecorSprite(item.itemId);
          vCtx.drawImage(spr, Math.round(item.x), Math.round(item.y));
          drawDecorOutline(item, meta);
        }

        if (!isDecorEditModeRef.current && s.clickMarker && now < s.clickMarker.until) {
          drawPixelTargetRing(
            vCtx,
            s.clickMarker.x,
            s.clickMarker.y,
            10,
            5,
            '#F59E0B'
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
                    : activeAction === 'walk' || activeAction === 'serve_cloche'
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
                    : activeAction === 'walk' || activeAction === 'serve_cloche'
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
                        ? pFrame * 210 + 40
                        : pFrame * 680 + 50;

        type DrawEntry =
          | { kind: 'prop'; groundY: number; prop: (typeof baked.props)[number] }
          | {
              kind: 'floor_decor';
              groundY: number;
              item: PlacedRestaurantDecorItem;
              meta: RestaurantDecorItemMeta;
            }
          | { kind: 'customer'; groundY: number; cust: LiveCustomer }
          | { kind: 'staff'; groundY: number; staff: RestaurantStaffRenderSpec }
          | { kind: 'fire'; groundY: number; fire: HoaThanGroundFire }
          | { kind: 'pet'; groundY: number }
          | { kind: 'player'; groundY: number };

        const drawList: DrawEntry[] = baked.props.map((prop) => ({
          kind: 'prop',
          groundY: prop.groundY,
          prop,
        }));
        for (const item of placedDecorRef.current) {
          const meta = RESTAURANT_DECOR_BY_ID[item.itemId];
          if (!meta || meta.placement !== 'floor') continue;
          drawList.push({
            kind: 'floor_decor',
            groundY: item.y + meta.heightPx - 6,
            item,
            meta,
          });
        }
        for (const cust of customersRef.current) {
          drawList.push({
            kind: 'customer',
            groundY: cust.y,
            cust,
          });
        }
        if (staffActive) {
          const st = staffRef.current;
          const staffMode: RestaurantStaffRenderSpec['mode'] =
            st.phase === 'resting'
              ? 'resting'
              : st.phase === 'cooking'
                ? 'cooking'
                : st.phase === 'to_table'
                  ? 'delivering'
                  : st.waypoints.length > 0
                    ? 'working_walk'
                    : 'idle';
          drawList.push({
            kind: 'staff',
            groundY: st.y,
            staff: {
              x: st.x,
              y: st.y,
              view: st.view,
              mode: staffMode,
            },
          });
        }
        for (const f of hoaThanFiresRef.current) {
          drawList.push({ kind: 'fire', groundY: f.y, fire: f });
        }
        if (curPetId) {
          drawList.push({ kind: 'pet', groundY: petStateRef.current.y });
        }
        drawList.push({ kind: 'player', groundY: s.y });
        drawList.sort((a, b) => a.groundY - b.groundY);

        hoaThanTrailRef.current = updateAndDrawHoaThanTrail(
          vCtx,
          hoaThanTrailRef.current,
          dt
        );

        const nameplates: NameplateDrawItem[] = [];

        for (const entry of drawList) {
          if (entry.kind === 'prop') {
            vCtx.drawImage(entry.prop.canvas, entry.prop.x, entry.prop.y);
            if (entry.prop.id === RESTAURANT_TAKEAWAY_TABLE.id) {
              const tkCust = customersRef.current.find((c) => c.isTakeaway);
              const doneCount = tkCust?.deliveredDishes
                ? tkCust.deliveredDishes.filter(Boolean).length
                : 0;
              if (doneCount > 0) {
                drawTakeawayBundleOnTable(
                  vCtx,
                  RESTAURANT_TAKEAWAY_TABLE.x + 22,
                  RESTAURANT_TAKEAWAY_TABLE.y + 34,
                  doneCount
                );
              }
            } else {
              // Draw served Pixel HD dish on table while customer is eating
              const eatingCust = customersRef.current.find(
                (c) => c.tableId === entry.prop.id && c.state === 'eating'
              );
              if (eatingCust) {
                const tableSpec = RESTAURANT_TABLES.find(
                  (t) => t.id === entry.prop.id
                );
                if (tableSpec) {
                  const pPos = tableSpec.platePositions[eatingCust.seatIndex];
                  drawServedDishOnTable(
                    vCtx,
                    eatingCust.dishId,
                    pPos.x,
                    pPos.y
                  );
                }
              }
            }
          } else if (entry.kind === 'floor_decor') {
            const spr = getRestaurantDecorSprite(entry.item.itemId);
            vCtx.drawImage(
              spr,
              Math.round(entry.item.x),
              Math.round(entry.item.y)
            );
            drawDecorOutline(entry.item, entry.meta);
          } else if (entry.kind === 'customer') {
            drawRestaurantCustomerNpc(vCtx, entry.cust, tick);
          } else if (entry.kind === 'staff') {
            drawRestaurantStaffNpc(vCtx, entry.staff, tick);
            nameplates.push({
              x: entry.staff.x,
              topY: entry.staff.y - 84,
              name:
                entry.staff.mode === 'resting'
                  ? 'Nhân viên · Nghỉ'
                  : 'Nhân viên',
              isLocal: false,
            });
          } else if (entry.kind === 'fire') {
            drawHoaThanGroundFire(vCtx, entry.fire, now, tick);
          } else if (entry.kind === 'pet' && curPetId) {
            drawPetFollower(vCtx, curPetId, petStateRef.current, tick);
          } else if (entry.kind === 'player') {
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

            const drawCfg =
              s.view === configRef.current.view
                ? configRef.current
                : { ...configRef.current, view: s.view };
            const hideShadow = flyRes.liftY > 0.5;
            const cacheKey = `${s.view}|${activeAction}|${hideShadow ? 1 : 0}|${pFrame}`;
            let sprite = playerCacheRef.current.get(cacheKey);
            if (!sprite) {
              sprite = document.createElement('canvas');
              renderBase2ToCanvas(sprite, drawCfg, 1, {
                action: activeAction,
                tick: pSampleTick,
                skipEffects: true,
                hideShadow,
              });
              if (playerCacheRef.current.size >= getPlayerSpriteCacheLimit()) {
                playerCacheRef.current.forEach((c) => releaseCanvasMemory(c));
                playerCacheRef.current.clear();
              }
              playerCacheRef.current.set(cacheKey, sprite);
            }

            const mt = getMountWorldTransform(
              drawCfg.mountId,
              activeAction,
              tick,
              flyRes.liftY
            );
            const tCharX = Math.round(s.x + mt.offsetX);
            const tCharY = Math.round(s.y - charLift + mt.offsetY);
            const drawX = Math.round(s.x + mt.offsetX - BASE2_CENTER_X);
            const drawY = Math.round(s.y - charLift + mt.offsetY - (98 + BASE2_TOP_PAD));
            drawMountGroundVfx(
              vCtx,
              mountVfxRef.current,
              drawCfg,
              s.x,
              s.y,
              activeAction,
              tick,
              flyRes.liftY
            );
            if (!curDeliver && thuongElapsedNow !== undefined) {
              drawThuongQuanFloorAndBackBailiffs(vCtx, tCharX, tCharY, s.view, thuongElapsedNow);
            }
            if (!curDeliver && phucElapsedNow !== undefined) {
              drawPhucThanBackEffects(vCtx, tCharX, tCharY, phucElapsedNow);
            }
            if (!curDeliver && akatsukiElapsedNow !== undefined) {
              drawAkatsukiBackEffects(vCtx, tCharX, tCharY, akatsukiElapsedNow);
            }
            if (!curDeliver && ritaElapsedNow !== undefined) {
              drawRitaEscanorBackEffects(vCtx, tCharX, tCharY, s.view, ritaElapsedNow, ritaCast.tier);
            }
            const flightLean =
              flyRes.liftY <= 1.5
                ? getMountFlightLeanAngle(drawCfg.mountId, activeAction, s.dirX, tick)
                : 0;
            if (flightLean !== 0) {
              vCtx.save();
              vCtx.translate(tCharX, tCharY - 36);
              vCtx.rotate(flightLean);
              vCtx.translate(-tCharX, -(tCharY - 36));
            }
            vCtx.drawImage(sprite, drawX, drawY);

            if (!curDeliver) {
              drawPremiumAvatarEffects(
                vCtx,
                drawCfg,
                drawX,
                drawY,
                tick,
                1,
                activeAction,
                effectCastElapsedNow,
                false,
                mountVfxRef.current
              );
            }
            if (flightLean !== 0) {
              vCtx.restore();
            }
            if (!curDeliver) {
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
            }
            nameplates.push({
              x: s.x + mt.offsetX,
              topY:
                s.y -
                charLift +
                mt.offsetY -
                getAvatarNameplateOffsetY(drawCfg, activeAction),
              name: characterNameRef.current,
              isLocal: true,
              stickerId: drawCfg.nameStickerId,
            });
          }
        }

        if (hoaThanFireballsRef.current.length > 0) {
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
        }

        vCtx.restore();

        const subOffX = cam.camX - ixCamX;
        const subOffY = cam.camY - ixCamY;
        dispCtx.imageSmoothingEnabled = false;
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

        // Top-most HD native-resolution layer: Player overhead name above hats, hair, pets & VFX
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

      // Sync anchored HTML dish-icon bubbles & coin popups cleanly above customer hair
      const nextBubbles: FloatingBubbleOverlay[] = [];
      for (const cust of customersRef.current) {
        if (cust.claimedByStaff) continue;
        if (cust.state === 'ordering' || cust.state === 'waiting_food') {
          const table = RESTAURANT_ALL_TABLES.find((t) => t.id === cust.tableId);
          if (!table) continue;
          const anchorX = cust.x;
          const anchorY = cust.y - 98;
          const leftPct = ((anchorX - cam.camX) / cam.viewW) * 100;
          const topPct = ((anchorY - cam.camY) / cam.viewH) * 100;
          if (leftPct < -10 || leftPct > 110 || topPct < -10 || topPct > 110) {
            continue;
          }
          nextBubbles.push({
            id: `${cust.id}_${cust.state}`,
            tableId: table.id,
            tableLabel: table.label,
            customerId: cust.id,
            dishId: cust.dishId,
            state: cust.state,
            leftPct: Number(leftPct.toFixed(1)),
            topPct: Number(topPct.toFixed(1)),
            isTakeaway: cust.isTakeaway,
            takeawayDishes: cust.takeawayDishes?.map((dId, idx) => ({
              idx,
              dishId: dId,
              delivered: Boolean(cust.deliveredDishes?.[idx]),
            })),
          });
        }
      }

      if (coinPopupsRef.current.length > 0) {
        coinPopupsRef.current = coinPopupsRef.current.filter(
          (p) => p.expiresAt > now
        );
      }
      if (expStarPopupsRef.current.length > 0) {
        expStarPopupsRef.current = expStarPopupsRef.current.filter(
          (p) => p.expiresAt > now
        );
      }
      const nextPopups: CoinPopupOverlay[] = coinPopupsRef.current.map((p) => ({
        id: p.id,
        text: p.text,
        leftPct: Number((((p.worldX - cam.camX) / cam.viewW) * 100).toFixed(1)),
        topPct: Number((((p.worldY - cam.camY) / cam.viewH) * 100).toFixed(1)),
        expiresAt: p.expiresAt,
      }));
      const nextExpStars: ExpStarPopupOverlay[] = expStarPopupsRef.current.map(
        (p) => ({
          id: p.id,
          leftPct: Number((((p.worldX - cam.camX) / cam.viewW) * 100).toFixed(1)),
          topPct: Number((((p.worldY - cam.camY) / cam.viewH) * 100).toFixed(1)),
          expiresAt: p.expiresAt,
        })
      );

      const sig = JSON.stringify({ b: nextBubbles, p: nextPopups, e: nextExpStars });
      if (sig !== lastBubbleSigRef.current) {
        lastBubbleSigRef.current = sig;
        setBubbles(nextBubbles);
        setCoinPopups(nextPopups);
        setExpStarPopups(nextExpStars);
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
      clearRestaurantCustomerCache();
      releaseRestaurantWorld(bakedRef.current);
      bakedRef.current = null;
    };
  }, [wallId, floorId]);

  const pointerToWorld = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { wx: 0, wy: 0 };
    const rect = canvas.getBoundingClientRect();
    const cam = camRef.current;
    const wx = cam.camX + ((clientX - rect.left) / rect.width) * cam.viewW;
    const wy = cam.camY + ((clientY - rect.top) / rect.height) * cam.viewH;
    return { wx, wy };
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.15 : 0.15;
    const nextZoom = Math.max(
      MIN_ZOOM,
      Math.min(MAX_ZOOM, Number((zoomRef.current + delta).toFixed(2)))
    );
    if (nextZoom !== zoomRef.current) {
      onZoomChangeRef.current(nextZoom);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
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

    if (deliveringOrderRef.current) return;

    const { wx, wy } = pointerToWorld(e.clientX, e.clientY);

    // Edit Mode: pick & drag wall decor items along the north wall
    if (isDecorEditModeRef.current) {
      const items = placedDecorRef.current;
      let hitItem: PlacedRestaurantDecorItem | null = null;
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        const meta = RESTAURANT_DECOR_BY_ID[it.itemId];
        if (!meta) continue;
        if (
          wx >= it.x - 4 &&
          wx <= it.x + meta.widthPx + 4 &&
          wy >= it.y - 4 &&
          wy <= it.y + meta.heightPx + 4
        ) {
          hitItem = it;
          break;
        }
      }
      if (hitItem) {
        onSelectDecorRef.current(hitItem.instanceId);
        decorDragRef.current = {
          instanceId: hitItem.instanceId,
          offsetX: wx - hitItem.x,
          offsetY: wy - hitItem.y,
          pointerId: e.pointerId,
        };
      } else {
        onSelectDecorRef.current(null);
      }
      return;
    }

    const s = stateRef.current;

    const floorObs = getFloorDecorObstacles(placedDecorRef.current);

    if (isPointInRestaurantKitchen(wx, wy)) {
      const { target, waypoints } = findRestaurantPath(
        s.x,
        s.y,
        RESTAURANT_KITCHEN.cookSpot.x,
        RESTAURANT_KITCHEN.cookSpot.y,
        floorObs
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      onOpenCookingPanelRef.current();
      return;
    }

    const ed = RESTAURANT_EXIT_DOOR.hitRect;
    if (wx >= ed.x1 && wx <= ed.x2 && wy >= ed.y1 && wy <= ed.y2) {
      const { target, waypoints } = findRestaurantPath(
        s.x,
        s.y,
        RESTAURANT_EXIT_DOOR.interactSpot.x,
        RESTAURANT_EXIT_DOOR.interactSpot.y,
        floorObs
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      return;
    }

    const { target, waypoints } = findRestaurantPath(s.x, s.y, wx, wy, floorObs);
    s.waypoints = waypoints;
    s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 850 };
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

    if (
      isDecorEditModeRef.current &&
      decorDragRef.current &&
      decorDragRef.current.pointerId === e.pointerId
    ) {
      const drag = decorDragRef.current;
      const draggedItem = placedDecorRef.current.find(
        (d) => d.instanceId === drag.instanceId
      );
      const meta = draggedItem ? RESTAURANT_DECOR_BY_ID[draggedItem.itemId] : null;
      if (meta) {
        const { wx, wy } = pointerToWorld(e.clientX, e.clientY);
        const minX = meta.placement === 'floor' ? 28 : 474;
        const maxX = RESTAURANT_W - 26 - meta.widthPx;
        const minY =
          meta.placement === 'floor'
            ? Math.max(82, 162 - meta.heightPx)
            : 22;
        const maxY =
          meta.placement === 'floor'
            ? RESTAURANT_H - 28 - meta.heightPx
            : Math.max(minY, 108 - meta.heightPx);
        const nextX = Math.round(Math.max(minX, Math.min(maxX, wx - drag.offsetX)));
        const nextY = Math.round(Math.max(minY, Math.min(maxY, wy - drag.offsetY)));
        onMoveDecorRef.current(drag.instanceId, nextX, nextY);
      }
      return;
    }

    const canvas = canvasRef.current;
    if (canvas) {
      const { wx, wy } = pointerToWorld(e.clientX, e.clientY);
      if (isDecorEditModeRef.current) {
        const overDecor = placedDecorRef.current.some((it) => {
          const meta = RESTAURANT_DECOR_BY_ID[it.itemId];
          return (
            meta &&
            wx >= it.x - 4 &&
            wx <= it.x + meta.widthPx + 4 &&
            wy >= it.y - 4 &&
            wy <= it.y + meta.heightPx + 4
          );
        });
        canvas.style.cursor = overDecor ? 'grab' : 'default';
        return;
      }
      const ed = RESTAURANT_EXIT_DOOR.hitRect;
      const overKitchen = isPointInRestaurantKitchen(wx, wy);
      const overExit = wx >= ed.x1 && wx <= ed.x2 && wy >= ed.y1 && wy <= ed.y2;
      canvas.style.cursor = overKitchen || overExit ? 'pointer' : 'default';
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (decorDragRef.current?.pointerId === e.pointerId) {
      decorDragRef.current = null;
    }
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchRef.current = null;
    }
    const canvas = canvasRef.current;
    if (canvas && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
  };

  const handleClickAcceptCustomerOrder = (b: FloatingBubbleOverlay) => {
    const cust = customersRef.current.find((c) => c.id === b.customerId);
    if (!cust || cust.claimedByStaff || cust.state !== 'ordering') {
      return;
    }
    cust.state = 'waiting_food';
    if (b.isTakeaway && b.takeawayDishes && b.takeawayDishes.length > 0) {
      const total = b.takeawayDishes.length;
      const now = Date.now();
      const batch: ActiveRestaurantOrder[] = b.takeawayDishes.map((item, i) => ({
        orderId: `ord_${b.customerId}_${item.idx}`,
        tableId: b.tableId,
        tableLabel: `Mang đi ${i + 1}/${total}`,
        customerId: b.customerId,
        dishId: item.dishId,
        acceptedAt: now,
      }));
      if (onAcceptOrderBatch) {
        onAcceptOrderBatch(batch);
      } else {
        for (const ord of batch) onAcceptOrder(ord);
      }
      return;
    }
    onAcceptOrder({
      orderId: `ord_${b.customerId}`,
      tableId: b.tableId,
      tableLabel: b.tableLabel,
      customerId: b.customerId,
      dishId: b.dishId,
      acceptedAt: Date.now(),
    });
  };

  const handleWalkAndOpenKitchen = (preferredOrderId?: string) => {
    if (!deliveringOrder) {
      const s = stateRef.current;
      const { waypoints } = findRestaurantPath(
        s.x,
        s.y,
        RESTAURANT_KITCHEN.cookSpot.x,
        RESTAURANT_KITCHEN.cookSpot.y,
        getFloorDecorObstacles(placedDecorRef.current)
      );
      s.waypoints = waypoints;
    }
    onOpenCookingPanel(preferredOrderId);
  };

  const staffRemainingMs = Math.max(0, staffHiredUntil - staffClockNow);
  const isStaffActive = staffRemainingMs > 0;

  return (
    <>
      <canvas
        ref={canvasRef}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="w-full h-full block touch-none select-none"
      />

      {/* Anchored Customer Order Icon Bubbles & Coin Popups */}
      <div className="fixed inset-0 z-10 pointer-events-none overflow-hidden">
        {bubbles.map((b) => {
          if (b.isTakeaway && b.takeawayDishes && b.takeawayDishes.length > 0) {
            const remaining = b.takeawayDishes.filter((it) => !it.delivered);
            const doneCount = b.takeawayDishes.length - remaining.length;
            return (
              <div
                key={b.id}
                style={{ left: `${b.leftPct}%`, top: `${b.topPct}%` }}
                className="absolute -translate-x-1/2 -translate-y-full pointer-events-auto"
              >
                {b.state === 'ordering' ? (
                  <button
                    type="button"
                    aria-label={`Nhận đơn mang đi ${b.takeawayDishes.length} món`}
                    onClick={() => handleClickAcceptCustomerOrder(b)}
                    className="px-2 py-1.5 rounded-2xl border-2 border-emerald-700 bg-emerald-50/95 hover:bg-emerald-100 shadow-lg flex items-center gap-1 transition-transform hover:scale-105 active:scale-95"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <div className="flex items-center gap-0.5">
                      {b.takeawayDishes.map((it) => (
                        <DishPlateArt
                          key={it.idx}
                          dishId={it.dishId}
                          size={22}
                        />
                      ))}
                    </div>
                  </button>
                ) : (
                  <div className="px-2 py-1 rounded-2xl border-2 border-emerald-600 bg-white/95 shadow-md flex items-center gap-1">
                    <span className="text-[10px] font-extrabold text-emerald-800 px-1 tabular-nums">
                      {doneCount}/{b.takeawayDishes.length}
                    </span>
                    {remaining.map((it) => (
                      <button
                        key={it.idx}
                        type="button"
                        aria-label={`Nấu ${DISH_BY_ID[it.dishId].name}`}
                        title={DISH_BY_ID[it.dishId].name}
                        onClick={() =>
                          handleWalkAndOpenKitchen(
                            `ord_${b.customerId}_${it.idx}`
                          )
                        }
                        className="w-7 h-7 rounded-xl border border-amber-400 bg-amber-50 hover:bg-amber-100 flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
                      >
                        <DishPlateArt dishId={it.dishId} size={20} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          const dish = DISH_BY_ID[b.dishId];
          const isDrink = dish.station === 'drinks';
          return (
            <div
              key={b.id}
              style={{ left: `${b.leftPct}%`, top: `${b.topPct}%` }}
              className="absolute -translate-x-1/2 -translate-y-full pointer-events-auto"
            >
              {b.state === 'ordering' ? (
                <button
                  type="button"
                  aria-label={`Nhận món ${dish.name}`}
                  title={dish.name}
                  onClick={() => handleClickAcceptCustomerOrder(b)}
                  className={`w-11 h-11 rounded-2xl border-2 shadow-lg flex items-center justify-center transition-transform hover:scale-110 active:scale-95 ${
                    isDrink
                      ? 'border-sky-700 bg-sky-50/95 hover:bg-sky-100'
                      : 'border-slate-900 bg-white/95 hover:bg-amber-50'
                  }`}
                >
                  <DishPlateArt dishId={b.dishId} size={30} />
                </button>
              ) : (
                <button
                  type="button"
                  aria-label={`Nấu món ${dish.name}`}
                  title={`Đang chờ: ${dish.name}`}
                  onClick={() => handleWalkAndOpenKitchen(`ord_${b.customerId}`)}
                  className={`w-10 h-10 rounded-2xl border-2 shadow-md flex items-center justify-center transition-transform hover:scale-105 active:scale-95 ${
                    isDrink
                      ? 'border-sky-500 bg-sky-50/95 hover:bg-sky-100'
                      : 'border-amber-500 bg-amber-50/95 hover:bg-amber-100'
                  }`}
                >
                  <DishPlateArt dishId={b.dishId} size={26} />
                </button>
              )}
            </div>
          );
        })}

        {coinPopups.map((p) => (
          <div
            key={p.id}
            style={{ left: `${p.leftPct}%`, top: `${p.topPct}%` }}
            className="absolute -translate-x-1/2 -translate-y-full px-2.5 py-1 rounded-lg bg-slate-900/90 text-amber-300 border border-amber-400 text-xs font-extrabold shadow-lg whitespace-nowrap animate-bounce"
          >
            {p.text}
          </div>
        ))}

        {expStarPopups.map((st) => (
          <div
            key={st.id}
            aria-hidden="true"
            style={{ left: `${st.leftPct}%`, top: `${st.topPct}%` }}
            className="absolute animate-exp-star-fly pointer-events-none select-none"
          >
            <svg
              viewBox="0 0 40 40"
              className="w-10 h-10 drop-shadow-[0_3px_6px_rgba(245,158,11,0.55)]"
            >
              <path
                d="M20 3l4.6 10.1 11 1.2-8.2 7.4 2.3 10.8L20 27l-9.7 5.5 2.3-10.8-8.2-7.4 11-1.2z"
                fill="#FACC15"
                stroke="#92400E"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path
                d="M20 7.2l3 6.7 7.1.8-5.3 4.8 1.5 7L20 22.8l-6.3 3.7 1.5-7-5.3-4.8 7.1-.8z"
                fill="#FEF08A"
              />
              <circle cx="8" cy="7" r="1.6" fill="#FFFFFF" />
              <circle cx="33" cy="9" r="1.3" fill="#FEF08A" />
              <circle cx="32" cy="31" r="1.4" fill="#FFFFFF" />
            </svg>
          </div>
        ))}
      </div>

      {/* Bottom-Left Icon-Only Túi Nội Thất Quán Button */}
      <button
        type="button"
        aria-label="Túi nội thất quán"
        title="Túi nội thất quán"
        onClick={onOpenDecorModal}
        className={`fixed bottom-3 left-3 z-20 w-10 h-10 rounded-xl border-2 shadow-lg flex items-center justify-center transition-transform active:scale-95 ${
          isDecorEditMode
            ? 'bg-sky-500 border-sky-900 text-white'
            : 'bg-white/95 border-slate-800 hover:bg-sky-50 text-slate-900'
        }`}
      >
        <Backpack className="w-5 h-5" />
      </button>

      {/* Bottom-Right Hire Staff Button / Shift Countdown */}
      {!isDecorEditMode && (
        <button
          type="button"
          onClick={() => setStaffModalOpen(true)}
          className={`fixed bottom-3 right-3 z-20 h-10 px-3 rounded-xl border-2 shadow-lg flex items-center gap-1.5 text-xs font-extrabold transition-transform active:scale-95 ${
            isStaffActive
              ? staffIsRestingUi
                ? 'bg-amber-50 border-amber-700 text-amber-900'
                : 'bg-teal-600 border-teal-900 text-white'
              : 'bg-white/95 border-slate-800 hover:bg-amber-50 text-slate-900'
          }`}
        >
          {isStaffActive ? (
            staffIsRestingUi ? (
              <Coffee className="w-4 h-4 shrink-0 text-amber-600" />
            ) : (
              <UserCheck className="w-4 h-4 shrink-0" />
            )
          ) : (
            <UserCheck className="w-4 h-4 shrink-0 text-teal-700" />
          )}
          <span className="tabular-nums">
            {isStaffActive
              ? `${staffIsRestingUi ? 'Nghỉ' : 'NV'} · ${formatShiftCountdown(staffRemainingMs)}`
              : 'Thuê NV'}
          </span>
        </button>
      )}

      {/* Hire Staff Modal */}
      {staffModalOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-3">
          <div className="w-full max-w-md rounded-2xl border-2 border-amber-800 bg-[#FFF8EB] shadow-2xl overflow-hidden text-slate-900">
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-teal-700 to-emerald-700 text-white border-b border-teal-900">
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5" />
                <h2 className="text-sm sm:text-base font-extrabold">
                  Thuê Nhân Viên Phục Vụ
                </h2>
              </div>
              <button
                type="button"
                aria-label="Đóng"
                onClick={() => setStaffModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              {isStaffActive ? (
                <div className="rounded-xl border-2 border-teal-600 bg-teal-50 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wide text-teal-800">
                      Đang trong ca ({staffShiftMinutes} phút)
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-black text-teal-900 tabular-nums">
                      <Clock className="w-4 h-4" />
                      {formatShiftCountdown(staffRemainingMs)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                    {staffIsRestingUi ? (
                      <>
                        <Coffee className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>
                          Nhân viên đang nghỉ giải lao ngắn (15s) rồi sẽ làm tiếp.
                        </span>
                      </>
                    ) : (
                      <>
                        <UserCheck className="w-4 h-4 text-teal-700 shrink-0" />
                        <span>
                          Nhân viên đang phụ chế biến & bưng món cho khách tại bàn.
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Khi hết giờ làm việc, nhân viên sẽ kết thúc ca và bạn có thể thuê lại.
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-xs font-medium text-slate-700 leading-relaxed">
                    Nhân viên sẽ tự nhận khách ngồi 4 bàn ăn tại chỗ, nấu bằng nguyên liệu trong kho (hoặc trừ giá vốn nếu thiếu) và mang món ra bàn — vẫn tiếp tục phục vụ quán ngay cả khi bạn ra ngoài câu cá hay đào quặng. Mỗi 45 giây làm việc nghỉ 15 giây, hết ca cần thuê lại.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {RESTAURANT_STAFF_SHIFT_OPTIONS.map((opt) => {
                      const canAfford = coins >= opt.cost;
                      return (
                        <button
                          key={opt.minutes}
                          type="button"
                          onClick={() => {
                            if (onHireStaff?.(opt.minutes)) {
                              setStaffModalOpen(false);
                            }
                          }}
                          className={`rounded-xl border-2 p-3 text-left transition-all flex flex-col justify-between gap-2 ${
                            canAfford
                              ? 'border-teal-700 bg-white hover:bg-teal-50 active:scale-[0.98] shadow-sm'
                              : 'border-slate-300 bg-slate-100 opacity-75'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-extrabold text-slate-900">
                                {opt.label}
                              </span>
                              <Clock className="w-4 h-4 text-teal-700" />
                            </div>
                            <p className="mt-1 text-[11px] text-slate-600">
                              Làm {opt.workSec}s · Nghỉ {opt.restSec}s
                            </p>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-700 tabular-nums">
                              <Coins className="w-3.5 h-3.5 text-amber-500" />
                              {opt.cost} Xu
                            </span>
                            <span className="text-[11px] font-extrabold text-teal-700">
                              Thuê ngay
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Decor Edit Mode Dock OR Delivering Cloche Banner OR Accepted Orders Quick Ticket Strip */}
      {isDecorEditMode ? (
        (() => {
          const selItem = selectedDecorId
            ? placedDecor.find((d) => d.instanceId === selectedDecorId)
            : null;
          const selMeta = selItem ? RESTAURANT_DECOR_BY_ID[selItem.itemId] : null;
          return (
            <div className="fixed bottom-3 left-16 z-20 flex flex-wrap items-center gap-1.5 px-2.5 py-1.5 rounded-xl border-2 border-amber-500 bg-slate-900/95 text-white shadow-lg max-w-[calc(100vw-5rem)]">
              <Move className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              {selMeta ? (
                <>
                  <span className="text-xs font-extrabold text-amber-200 whitespace-nowrap">
                    {selMeta.name}
                  </span>
                  <button
                    type="button"
                    onClick={onStoreSelectedDecor}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-[11px] font-extrabold transition-colors"
                  >
                    <PackageMinus className="w-3.5 h-3.5" />
                    <span>Cất</span>
                  </button>
                </>
              ) : (
                <span className="text-[11px] font-semibold text-slate-200">
                  Kéo cửa sổ, menu, kệ, tranh, chậu cây để dời hoặc chạm để cất
                </span>
              )}
              <button
                type="button"
                onClick={onExitDecorEditMode}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Xong</span>
              </button>
            </div>
          );
        })()
      ) : deliveringOrder ? (
        <div className="fixed bottom-3 left-16 sm:left-1/2 sm:-translate-x-1/2 z-20 px-3.5 py-2 rounded-xl border-2 border-emerald-600 bg-white/95 shadow-lg flex items-center gap-2 text-xs font-bold text-emerald-900 whitespace-nowrap max-w-[calc(100vw-11rem)] overflow-hidden text-ellipsis">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="truncate">
            {DISH_BY_ID[deliveringOrder.dishId].station === 'drinks'
              ? `Đang bưng khay ${DISH_BY_ID[deliveringOrder.dishId].name} ra ${deliveringOrder.tableLabel}...`
              : `Đang bưng lồng inox mang ${DISH_BY_ID[deliveringOrder.dishId].name} ra ${deliveringOrder.tableLabel}...`}
          </span>
        </div>
      ) : acceptedOrders.length > 0 ? (
        <div className="fixed bottom-3 left-16 z-20 flex flex-wrap items-center gap-1.5 max-w-[calc(100vw-11.5rem)]">
          {acceptedOrders.map((ord) => {
            const dish = DISH_BY_ID[ord.dishId];
            return (
              <button
                key={ord.orderId}
                type="button"
                onClick={() => handleWalkAndOpenKitchen(ord.orderId)}
                className={`px-2.5 py-1.5 rounded-xl border text-slate-900 text-xs font-bold shadow-md inline-flex items-center gap-1.5 whitespace-nowrap transition-transform active:scale-95 ${
                  dish.station === 'drinks'
                    ? 'border-sky-600 bg-sky-50/95 hover:bg-sky-100'
                    : 'border-slate-800 bg-white/95 hover:bg-amber-50'
                }`}
              >
                <DishPlateArt dishId={ord.dishId} size={18} />
                <span>
                  {ord.tableLabel}: {dish.name}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
    </>
  );
};
