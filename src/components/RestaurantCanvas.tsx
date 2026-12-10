import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChefHat,
  DoorOpen,
  Paintbrush,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { PetId } from '../data/petCatalog';
import {
  DISH_BY_ID,
  DISH_CATALOG,
  DishId,
  RestaurantFloorId,
  RestaurantWallId,
} from '../data/restaurantCatalog';
import { blitViewportSmooth } from '../engine/antiShimmerBlit';
import {
  BASE2_CENTER_X,
  BASE2_TOP_PAD,
  renderBase2ToCanvas,
} from '../engine/base2Renderer';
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
  drawRestaurantCustomerNpc,
  drawServedDishOnTable,
  RestaurantCustomerRenderSpec,
} from '../engine/restaurantRenderer';
import {
  findRestaurantPath,
  isRestaurantWalkable,
  RESTAURANT_BASE_VIEW_H,
  RESTAURANT_EXIT_DOOR,
  RESTAURANT_H,
  RESTAURANT_KITCHEN,
  RESTAURANT_SPAWN,
  RESTAURANT_TABLES,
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
import { Point2D } from '../engine/xomCuiWorld';
import { AvatarConfig, CharacterAction } from '../types/avatar';
import { ActiveRestaurantOrder } from './CookingPanelModal';

interface RestaurantCanvasProps {
  config: AvatarConfig;
  manualAction: CharacterAction | null;
  onClearManualAction: () => void;
  zoom: number;
  onZoomChange: (nextZoom: number) => void;
  wallId: RestaurantWallId;
  floorId: RestaurantFloorId;
  acceptedOrders: ActiveRestaurantOrder[];
  deliveringOrder: ActiveRestaurantOrder | null;
  onAcceptOrder: (order: ActiveRestaurantOrder) => void;
  onOpenCookingPanel: (preferredOrderId?: string) => void;
  onOpenDecorModal: () => void;
  onCompleteDelivery: (order: ActiveRestaurantOrder, tipBonus: number) => void;
  onExitToTown: () => void;
  equippedPetId?: PetId | null;
  hoaThanCastTrigger?: { seq: number; tier: 1 | 2 | 3 } | null;
  hoaThanSpiritFlyTrigger?: { seq: number } | null;
}

interface LiveCustomer extends RestaurantCustomerRenderSpec {
  waypoints: Point2D[];
  orderedAt: number;
  eatingUntil: number;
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
}

interface CoinPopupOverlay {
  id: string;
  text: string;
  leftPct: number;
  topPct: number;
  expiresAt: number;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.5;
const MAX_ACTIVE_CUSTOMERS = 3;

const NPC_PALETTES = [
  { hair: '#3B2314', shirt: '#38BDF8', pants: '#1E293B', skin: '#F7C9A6' },
  { hair: '#1E1B18', shirt: '#F472B6', pants: '#334155', skin: '#FDE2C8' },
  { hair: '#78350F', shirt: '#4ADE80', pants: '#475569', skin: '#ECC19C' },
  { hair: '#D97706', shirt: '#A78BFA', pants: '#1E293B', skin: '#F9D3B4' },
  { hair: '#0F172A', shirt: '#FB923C', pants: '#334155', skin: '#F5C49E' },
];

export const RestaurantCanvas: React.FC<RestaurantCanvasProps> = ({
  config,
  manualAction,
  onClearManualAction,
  zoom,
  onZoomChange,
  wallId,
  floorId,
  acceptedOrders,
  deliveringOrder,
  onAcceptOrder,
  onOpenCookingPanel,
  onOpenDecorModal,
  onCompleteDelivery,
  onExitToTown,
  equippedPetId = null,
  hoaThanCastTrigger = null,
  hoaThanSpiritFlyTrigger = null,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewBufRef = useRef<HTMLCanvasElement | null>(null);
  const upBufRef = useRef<HTMLCanvasElement | null>(null);
  const playerCacheRef = useRef<Map<string, HTMLCanvasElement>>(new Map());
  const bakedRef = useRef<BakedRestaurantWorld | null>(null);

  const [bubbles, setBubbles] = useState<FloatingBubbleOverlay[]>([]);
  const [coinPopups, setCoinPopups] = useState<CoinPopupOverlay[]>([]);
  const lastBubbleSigRef = useRef<string>('');
  const coinPopupsRef = useRef<
    { id: string; text: string; worldX: number; worldY: number; expiresAt: number }[]
  >([]);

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

  const exitTriggeredRef = useRef(false);
  const deliveryDoneLockRef = useRef<string | null>(null);

  const customersRef = useRef<LiveCustomer[]>([]);
  const nextSpawnAtRef = useRef<number>(0);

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
    bakedRef.current = buildRestaurantWorld(wallId, floorId);
  }, [wallId, floorId]);

  // Auto-walk with stainless-steel cloche when a dish is finished in CookingPanelModal
  useEffect(() => {
    if (!deliveringOrder) {
      deliveryDoneLockRef.current = null;
      return;
    }
    const table = RESTAURANT_TABLES.find((t) => t.id === deliveringOrder.tableId);
    if (!table) return;
    const s = stateRef.current;
    s.keys.clear();
    const { waypoints } = findRestaurantPath(
      s.x,
      s.y,
      table.serveSpot.x,
      table.serveSpot.y
    );
    s.waypoints = waypoints;
    if (manualActionRef.current) {
      onClearActionRef.current();
    }
  }, [deliveringOrder]);

  useEffect(() => {
    if (!manualAction || manualAction === 'idle') return;
    stateRef.current.waypoints = [];
    hoaThanCastRef.current.active = false;
    hoaThanSpiritFlyRef.current.active = false;
  }, [manualAction]);

  useEffect(() => {
    if (!hoaThanCastTrigger || hoaThanCastTrigger.seq === lastCastSeqRef.current) return;
    lastCastSeqRef.current = hoaThanCastTrigger.seq;
    stateRef.current.waypoints = [];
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

  useEffect(() => {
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
    if (!bakedRef.current) {
      bakedRef.current = buildRestaurantWorld(wallId, floorId);
    }

    // Seed initial restaurant customers immediately so the room feels lively
    if (customersRef.current.length === 0) {
      const t0 = RESTAURANT_TABLES[0];
      const pal0 = NPC_PALETTES[0];
      const d0 = DISH_CATALOG[0]; // Súp Tôm Nấm
      customersRef.current.push({
        id: `cust_init_1`,
        tableId: t0.id,
        x: t0.seatPos.x,
        y: t0.seatPos.y,
        hairColor: pal0.hair,
        shirtColor: pal0.shirt,
        pantsColor: pal0.pants,
        skinColor: pal0.skin,
        state: 'ordering',
        dishId: d0.id,
        waypoints: [],
        orderedAt: Date.now(),
        eatingUntil: 0,
      });

      const t1 = RESTAURANT_TABLES[3];
      const pal1 = NPC_PALETTES[1];
      const d1 = DISH_CATALOG[1]; // Bánh Kem Dâu Tây
      customersRef.current.push({
        id: `cust_init_2`,
        tableId: t1.id,
        x: t1.seatPos.x,
        y: t1.seatPos.y,
        hairColor: pal1.hair,
        shirtColor: pal1.shirt,
        pantsColor: pal1.pants,
        skinColor: pal1.skin,
        state: 'ordering',
        dishId: d1.id,
        waypoints: [],
        orderedAt: Date.now(),
        eatingUntil: 0,
      });
      nextSpawnAtRef.current = performance.now() + 2600;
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
      const speed = deliveringOrderRef.current ? 190 : 172;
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

        if (isRestaurantWalkable(s.x + vx, s.y)) {
          s.x += vx;
          moving = true;
        }
        if (isRestaurantWalkable(s.x, s.y + vy)) {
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
      const occupiedTables = new Set(customersRef.current.map((c) => c.tableId));

      // Spawn new customers up to MAX_ACTIVE_CUSTOMERS
      if (
        customersRef.current.length < MAX_ACTIVE_CUSTOMERS &&
        nowPerf >= nextSpawnAtRef.current
      ) {
        const freeTables = RESTAURANT_TABLES.filter(
          (t) => !occupiedTables.has(t.id)
        );
        if (freeTables.length > 0) {
          const table = freeTables[Math.floor(Math.random() * freeTables.length)];
          const pal =
            NPC_PALETTES[Math.floor(Math.random() * NPC_PALETTES.length)];
          const dish =
            DISH_CATALOG[Math.floor(Math.random() * DISH_CATALOG.length)];
          const { waypoints } = findRestaurantPath(
            RESTAURANT_EXIT_DOOR.interactSpot.x,
            RESTAURANT_EXIT_DOOR.interactSpot.y - 12,
            table.serveSpot.x,
            table.serveSpot.y
          );
          customersRef.current.push({
            id: `cust_${nowMs}_${Math.random().toString(36).slice(2, 6)}`,
            tableId: table.id,
            x: RESTAURANT_EXIT_DOOR.interactSpot.x,
            y: RESTAURANT_EXIT_DOOR.interactSpot.y - 12,
            hairColor: pal.hair,
            shirtColor: pal.shirt,
            pantsColor: pal.pants,
            skinColor: pal.skin,
            state: 'walking_in',
            dishId: dish.id,
            waypoints: [...waypoints, { ...table.seatPos }],
            orderedAt: nowMs,
            eatingUntil: 0,
          });
        }
        nextSpawnAtRef.current = nowPerf + 2800 + Math.random() * 2000;
      }

      const npcSpeed = 98;
      const survivors: LiveCustomer[] = [];
      for (const c of customersRef.current) {
        // Sync waiting_food if this order is already in acceptedOrders
        if (
          c.state === 'ordering' &&
          acceptedOrdersRef.current.some((o) => o.customerId === c.id)
        ) {
          c.state = 'waiting_food';
        }

        if (c.state === 'walking_in' || c.state === 'leaving') {
          if (c.waypoints.length > 0) {
            const wp = c.waypoints[0];
            const dx = wp.x - c.x;
            const dy = wp.y - c.y;
            const dist = Math.hypot(dx, dy);
            const stepDist = npcSpeed * dt;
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
              c.orderedAt = nowMs;
            } else {
              // Exited out the door
              continue;
            }
          }
        } else if (c.state === 'eating' && nowPerf >= c.eatingUntil) {
          const table = RESTAURANT_TABLES.find((t) => t.id === c.tableId);
          const { waypoints } = findRestaurantPath(
            table ? table.serveSpot.x : c.x,
            table ? table.serveSpot.y : c.y,
            RESTAURANT_EXIT_DOOR.interactSpot.x,
            RESTAURANT_EXIT_DOOR.interactSpot.y - 10
          );
          c.state = 'leaving';
          c.waypoints = waypoints;
        }
        survivors.push(c);
      }
      customersRef.current = survivors;
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const tick = now - startTime;

      const moving = stepPhysics(dt);
      stepCustomers(dt, now);

      const s = stateRef.current;
      const baked = bakedRef.current!;

      // Auto-complete cloche delivery when arriving at target table's serveSpot
      const curDeliver = deliveringOrderRef.current;
      if (curDeliver && deliveryDoneLockRef.current !== curDeliver.orderId) {
        const targetTable = RESTAURANT_TABLES.find(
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

            const targetCust = customersRef.current.find(
              (c) => c.id === curDeliver.customerId
            );
            if (targetCust) {
              targetCust.state = 'eating';
              targetCust.eatingUntil = now + 3200;
            }

            const dish = DISH_BY_ID[curDeliver.dishId];
            const elapsedSec = Math.max(
              0,
              (Date.now() - curDeliver.acceptedAt) / 1000
            );
            const tipRatio = Math.max(0, Math.min(1, 1 - elapsedSec / 55));
            const tipBonus = Math.round(dish.tipBonusMax * tipRatio);
            const totalGain = dish.sellPrice + tipBonus;

            coinPopupsRef.current.push({
              id: `${curDeliver.orderId}_${now}`,
              text: `+${totalGain} Xu · +${dish.expReward} EXP`,
              worldX: targetTable.x + targetTable.w / 2,
              worldY: targetTable.y - 10,
              expiresAt: now + 2200,
            });
            onCompleteDeliveryRef.current(curDeliver, tipBonus);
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
          hoaCast.active ||
          Boolean(curDeliver) ||
          (manualActionRef.current !== null && manualActionRef.current !== 'idle')
      );

      const activeAction: CharacterAction = curDeliver
        ? 'serve_cloche'
        : hoaCast.active
          ? 'hoa_than_cast'
          : flyRes.isRaising
            ? 'hoa_than_spirit_fly'
            : moving
              ? 'walk'
              : manualActionRef.current ?? 'idle';

      const isStandingStill =
        !moving &&
        !curDeliver &&
        activeAction !== 'hoa_than_cast' &&
        activeAction !== 'jump';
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

        if (s.clickMarker && now < s.clickMarker.until) {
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

        const pFrame =
          activeAction === 'hoa_than_cast' && castFrameInfo
            ? castFrameInfo.pFrame
            : activeAction === 'walk' || activeAction === 'serve_cloche'
              ? Math.floor(((tick % 640) / 640) * 6)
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
            : activeAction === 'walk' || activeAction === 'serve_cloche'
              ? pFrame * 107 + 30
              : activeAction === 'wave'
                ? pFrame * 235 + 40
                : activeAction === 'jump'
                  ? pFrame * 136 + 20
                  : activeAction === 'cry'
                    ? pFrame * 210 + 40
                    : pFrame * 680 + 50;

        type DrawEntry =
          | { kind: 'prop'; groundY: number; prop: (typeof baked.props)[number] }
          | { kind: 'customer'; groundY: number; cust: LiveCustomer }
          | { kind: 'fire'; groundY: number; fire: HoaThanGroundFire }
          | { kind: 'pet'; groundY: number }
          | { kind: 'player'; groundY: number };

        const drawList: DrawEntry[] = baked.props.map((prop) => ({
          kind: 'prop',
          groundY: prop.groundY,
          prop,
        }));
        for (const cust of customersRef.current) {
          drawList.push({
            kind: 'customer',
            groundY:
              cust.state === 'walking_in' || cust.state === 'leaving'
                ? cust.y
                : cust.y + 4,
            cust,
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

        for (const entry of drawList) {
          if (entry.kind === 'prop') {
            vCtx.drawImage(entry.prop.canvas, entry.prop.x, entry.prop.y);
            // Draw served food plate on table while customer is eating
            const eatingCust = customersRef.current.find(
              (c) => c.tableId === entry.prop.id && c.state === 'eating'
            );
            if (eatingCust) {
              const tableSpec = RESTAURANT_TABLES.find(
                (t) => t.id === entry.prop.id
              );
              if (tableSpec) {
                drawServedDishOnTable(
                  vCtx,
                  eatingCust.dishId,
                  tableSpec.platePos.x,
                  tableSpec.platePos.y
                );
              }
            }
          } else if (entry.kind === 'customer') {
            drawRestaurantCustomerNpc(vCtx, entry.cust, tick);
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
            const cacheKey = `${JSON.stringify(drawCfg)}_${activeAction}_${hideShadow ? 1 : 0}_${pFrame}`;
            let sprite = playerCacheRef.current.get(cacheKey);
            if (!sprite) {
              sprite = document.createElement('canvas');
              renderBase2ToCanvas(sprite, drawCfg, 1, {
                action: activeAction,
                tick: pSampleTick,
                skipEffects: true,
                hideShadow,
              });
              if (playerCacheRef.current.size > 160) {
                playerCacheRef.current.clear();
              }
              playerCacheRef.current.set(cacheKey, sprite);
            }

            const drawX = Math.round(s.x - BASE2_CENTER_X);
            const drawY = Math.round(s.y - charLift - (98 + BASE2_TOP_PAD));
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
                castElapsedNow
              );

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
          upBufRef.current!
        );
      }

      // Sync anchored HTML order buttons & coin popups
      const nextBubbles: FloatingBubbleOverlay[] = [];
      for (const cust of customersRef.current) {
        if (
          cust.state === 'ordering' ||
          cust.state === 'waiting_food' ||
          cust.state === 'eating'
        ) {
          const table = RESTAURANT_TABLES.find((t) => t.id === cust.tableId);
          if (!table) continue;
          const leftPct = ((table.x + table.w / 2 - cam.camX) / cam.viewW) * 100;
          const topPct = ((table.y - 10 - cam.camY) / cam.viewH) * 100;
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
          });
        }
      }

      if (coinPopupsRef.current.length > 0) {
        coinPopupsRef.current = coinPopupsRef.current.filter(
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

      const sig = JSON.stringify({ b: nextBubbles, p: nextPopups });
      if (sig !== lastBubbleSigRef.current) {
        lastBubbleSigRef.current = sig;
        setBubbles(nextBubbles);
        setCoinPopups(nextPopups);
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
    const s = stateRef.current;

    // Clicking the Fixed Modern L-Shaped Kitchen walks to cookSpot & opens CookingPanelModal
    const kr = RESTAURANT_KITCHEN.hitRect;
    if (wx >= kr.x1 && wx <= kr.x2 && wy >= kr.y1 && wy <= kr.y2) {
      const { target, waypoints } = findRestaurantPath(
        s.x,
        s.y,
        RESTAURANT_KITCHEN.cookSpot.x,
        RESTAURANT_KITCHEN.cookSpot.y
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      onOpenCookingPanelRef.current();
      return;
    }

    // Clicking Exit Door walks to door & exits back to Xóm Củi
    const ed = RESTAURANT_EXIT_DOOR.hitRect;
    if (wx >= ed.x1 && wx <= ed.x2 && wy >= ed.y1 && wy <= ed.y2) {
      const { target, waypoints } = findRestaurantPath(
        s.x,
        s.y,
        RESTAURANT_EXIT_DOOR.interactSpot.x,
        RESTAURANT_EXIT_DOOR.interactSpot.y
      );
      s.waypoints = waypoints;
      s.clickMarker = { x: target.x, y: target.y, until: performance.now() + 700 };
      if (manualActionRef.current) {
        onClearActionRef.current();
      }
      return;
    }

    const { target, waypoints } = findRestaurantPath(s.x, s.y, wx, wy);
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

    const canvas = canvasRef.current;
    if (canvas) {
      const { wx, wy } = pointerToWorld(e.clientX, e.clientY);
      const kr = RESTAURANT_KITCHEN.hitRect;
      const ed = RESTAURANT_EXIT_DOOR.hitRect;
      const overKitchen = wx >= kr.x1 && wx <= kr.x2 && wy >= kr.y1 && wy <= kr.y2;
      const overExit = wx >= ed.x1 && wx <= ed.x2 && wy >= ed.y1 && wy <= ed.y2;
      canvas.style.cursor = overKitchen || overExit ? 'pointer' : 'default';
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

  const handleClickAcceptCustomerOrder = (b: FloatingBubbleOverlay) => {
    const cust = customersRef.current.find((c) => c.id === b.customerId);
    if (cust && cust.state === 'ordering') {
      cust.state = 'waiting_food';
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
        RESTAURANT_KITCHEN.cookSpot.y
      );
      s.waypoints = waypoints;
    }
    onOpenCookingPanel(preferredOrderId);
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
        className="w-full h-full block touch-none select-none"
      />

      {/* Anchored Customer Order Buttons & Dining Status Overlays */}
      <div className="fixed inset-0 z-10 pointer-events-none overflow-hidden">
        {bubbles.map((b) => {
          const dish = DISH_BY_ID[b.dishId];
          return (
            <div
              key={b.id}
              style={{ left: `${b.leftPct}%`, top: `${b.topPct}%` }}
              className="absolute -translate-x-1/2 -translate-y-full pointer-events-auto"
            >
              {b.state === 'ordering' ? (
                <button
                  type="button"
                  onClick={() => handleClickAcceptCustomerOrder(b)}
                  className="px-2.5 py-1.5 rounded-xl border-2 border-slate-900 bg-white hover:bg-amber-50 shadow-lg flex items-center gap-2 transition-transform hover:scale-105 active:scale-95"
                >
                  <Utensils className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <div className="text-left leading-tight">
                    <p className="text-[11px] font-extrabold text-slate-900 whitespace-nowrap">
                      {dish.name}
                    </p>
                    <p className="text-[10px] font-bold text-emerald-700 whitespace-nowrap">
                      Bấm Nhận đơn · +{dish.sellPrice} Xu
                    </p>
                  </div>
                </button>
              ) : b.state === 'waiting_food' ? (
                <button
                  type="button"
                  onClick={() => handleWalkAndOpenKitchen(`ord_${b.customerId}`)}
                  className="px-2.5 py-1 rounded-xl border border-amber-500 bg-amber-50/95 shadow-md text-[10px] font-bold text-amber-950 whitespace-nowrap inline-flex items-center gap-1 hover:bg-amber-100"
                >
                  <ChefHat className="w-3 h-3 text-amber-700" />
                  <span>Chờ: {dish.name}</span>
                </button>
              ) : (
                <div className="px-2.5 py-1 rounded-xl border border-emerald-500 bg-emerald-50/95 shadow-md text-[10px] font-bold text-emerald-800 whitespace-nowrap inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-600" />
                  <span>Đang thưởng thức!</span>
                </div>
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
      </div>

      {/* Top-Center Compact Quán Xá Controls */}
      <div className="fixed top-2 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => handleWalkAndOpenKitchen()}
          className="px-3 py-1.5 rounded-xl border border-slate-800 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold shadow-md inline-flex items-center gap-1.5 whitespace-nowrap transition-transform active:scale-95"
        >
          <ChefHat className="w-4 h-4 shrink-0" />
          <span>Bếp Chữ L</span>
          {acceptedOrders.length > 0 && (
            <span className="ml-0.5 px-1.5 py-0.5 rounded-md bg-slate-900 text-amber-300 text-[10px] font-extrabold tabular-nums">
              {acceptedOrders.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenDecorModal}
          className="px-3 py-1.5 rounded-xl border border-slate-800 bg-white/95 hover:bg-slate-100 text-slate-900 text-xs font-bold shadow-md inline-flex items-center gap-1.5 whitespace-nowrap transition-transform active:scale-95"
        >
          <Paintbrush className="w-3.5 h-3.5 shrink-0" />
          <span>Decor Tường / Sàn</span>
        </button>

        <button
          type="button"
          onClick={onExitToTown}
          className="px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-md inline-flex items-center gap-1.5 whitespace-nowrap transition-transform active:scale-95"
        >
          <DoorOpen className="w-3.5 h-3.5 shrink-0" />
          <span>Rời Quán</span>
        </button>
      </div>

      {/* Delivering with Cloche Banner OR Accepted Orders Quick Ticket Strip */}
      {deliveringOrder ? (
        <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 px-3.5 py-2 rounded-xl border-2 border-emerald-600 bg-white/95 shadow-lg flex items-center gap-2 text-xs font-bold text-emerald-900 whitespace-nowrap">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            Đang bưng lồng inox mang {DISH_BY_ID[deliveringOrder.dishId].name} ra{' '}
            {deliveringOrder.tableLabel}...
          </span>
        </div>
      ) : acceptedOrders.length > 0 ? (
        <div className="fixed bottom-3 left-3 z-20 flex flex-wrap items-center gap-1.5 max-w-[calc(100vw-8rem)]">
          {acceptedOrders.map((ord) => {
            const dish = DISH_BY_ID[ord.dishId];
            return (
              <button
                key={ord.orderId}
                type="button"
                onClick={() => handleWalkAndOpenKitchen(ord.orderId)}
                className="px-2.5 py-1.5 rounded-xl border border-slate-800 bg-white/95 hover:bg-amber-50 text-slate-900 text-xs font-bold shadow-md inline-flex items-center gap-1.5 whitespace-nowrap transition-transform active:scale-95"
              >
                <ChefHat className="w-3.5 h-3.5 text-amber-600" />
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
