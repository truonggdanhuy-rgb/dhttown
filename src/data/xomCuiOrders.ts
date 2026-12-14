import {
  FISH_BY_ID,
  FISH_CATALOG,
  FISH_RARITY_LABELS,
  FISH_TIER_SELL_PRICES,
  FishId,
  FishInventoryMap,
} from './fishingCatalog';
import {
  JEWELRY_BY_ID,
  JEWELRY_CATALOG,
  JewelryId,
  JewelryInventoryMap,
  ORE_BY_ID,
  ORE_CATALOG,
  OreId,
  OreInventoryMap,
} from './miningCatalog';

export type VillageOrderFishRarity = 'common' | 'medium';

export const ORE_ORDER_BASE_VALUES: Record<OreId, number> = {
  manh_dong: 6,
  manh_vang: 14,
  manh_thach_anh: 22,
  manh_kim_cuong: 50,
};

export type VillageOrderRequirement =
  | {
      id: string;
      kind: 'fish_tier';
      rarity: VillageOrderFishRarity;
      qty: number;
    }
  | {
      id: string;
      kind: 'ore';
      oreId: OreId;
      qty: number;
    }
  | {
      id: string;
      kind: 'jewelry';
      jewelryId: JewelryId;
      qty: number;
    };

export interface DailyVillageOrderState {
  dateKey: string;
  completed: boolean;
  items: VillageOrderRequirement[];
}

export type OxcartRequirement =
  | { kind: 'fish'; fishId: FishId; qty: number }
  | { kind: 'ore'; oreId: OreId; qty: number }
  | { kind: 'jewelry'; jewelryId: JewelryId; qty: number };

export interface OxcartActiveSlip {
  kind: 'active';
  id: string;
  title: string;
  items: [OxcartRequirement, OxcartRequirement];
}

export interface OxcartCooldownSlip {
  kind: 'cooldown';
  id: string;
  readyAt: number;
}

export type OxcartOrderSlip = OxcartActiveSlip | OxcartCooldownSlip;

export interface OxcartOrdersState {
  slips: OxcartOrderSlip[];
}

export const OXCART_SLIP_COUNT = 8;
export const OXCART_DELETE_COOLDOWN_MS = 30 * 60 * 1000; // 30 minutes

const OXCART_RECIPIENT_NAMES = [
  'Bà Tư Đầu Xóm',
  'Chú Ba Bến Đò',
  'Quán Cô Út',
  'Bác Năm Lò Rèn',
  'Tiệm Chị Hai',
  'Nhà Ông Bảy',
  'Sạp Cá Cô Sáu',
  'Chú Tám Thợ Bạc',
  'Bà Chín Xóm Trên',
  'Anh Mười Thợ Mộc',
];

export function getLocalDateKey(nowMs = Date.now()): string {
  const d = new Date(nowMs);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getMsUntilLocalMidnight(nowMs = Date.now()): number {
  const now = new Date(nowMs);
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0
  );
  return Math.max(0, nextMidnight.getTime() - nowMs);
}

export function formatMidnightCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatCooldownMinutesSeconds(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seedStr: string): () => number {
  let state = hashSeed(seedStr) || 1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickDistinct<T>(pool: readonly T[], count: number, rng: () => number): T[] {
  const copy = pool.slice();
  const out: T[] = [];
  while (copy.length > 0 && out.length < count) {
    const idx = Math.floor(rng() * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
}

const VILLAGE_ORE_POOL = ORE_CATALOG.filter((o) => o.id !== 'manh_kim_cuong');
const VILLAGE_COMMON_JEWELRY_POOL = JEWELRY_CATALOG.filter(
  (j) => j.tier === 'copper' || j.tier === 'gold'
);
const VILLAGE_LIGHT_QUARTZ_POOL = JEWELRY_CATALOG.filter(
  (j) => j.id === 'ho_ly_thach_anh' || j.id === 'hoa_tai_thach_anh'
);

/**
 * Generates today's "Đơn hàng Thị Trấn" Cáo Thị list:
 * - Must fulfill ALL items together before delivering
 * - Showcases all new Lò Rèn jewelry/charms while avoiding heavy rare/quartz stacking
 * - Resets automatically at 00:00 local midnight.
 */
export function generateDailyVillageOrder(
  dateKey = getLocalDateKey()
): DailyVillageOrderState {
  const rng = createRng(`xom_cui_daily_v3_${dateKey}`);

  const firstJewelry = pickDistinct(VILLAGE_COMMON_JEWELRY_POOL, 1, rng)[0];
  const useLightQuartzSecond = rng() < 0.25;
  const secondPool = useLightQuartzSecond
    ? VILLAGE_LIGHT_QUARTZ_POOL
    : VILLAGE_COMMON_JEWELRY_POOL.filter((j) => j.id !== firstJewelry.id);
  const secondJewelry = pickDistinct(secondPool, 1, rng)[0];
  const pickedJewelry = [firstJewelry, secondJewelry].filter(Boolean);

  // If today's jewelry already uses Thạch Anh, stick strictly to Đồng & Vàng for raw ore slots
  const orePool = useLightQuartzSecond
    ? ORE_CATALOG.filter((o) => o.id === 'manh_dong' || o.id === 'manh_vang')
    : VILLAGE_ORE_POOL;
  const pickedOres = pickDistinct(orePool, 2, rng);

  const items: VillageOrderRequirement[] = [];

  pickedJewelry.forEach((jwl, i) => {
    const qty = jwl.tier === 'copper' && rng() > 0.6 ? 2 : 1;
    items.push({
      id: `${dateKey}_jwl_${i}_${jwl.id}`,
      kind: 'jewelry',
      jewelryId: jwl.id,
      qty,
    });
  });

  pickedOres.forEach((ore, i) => {
    const qty =
      ore.id === 'manh_dong'
        ? 3 + Math.floor(rng() * 3) // 3..5 Mảnh Đồng
        : ore.id === 'manh_vang'
          ? 2 + Math.floor(rng() * 2) // 2..3 Mảnh Vàng
          : 1; // Tối đa 1 Mảnh Thạch Anh
    items.push({
      id: `${dateKey}_ore_${i}_${ore.id}`,
      kind: 'ore',
      oreId: ore.id,
      qty,
    });
  });

  const commonQty = 2 + Math.floor(rng() * 3); // 2..4 Cá Thường
  const mediumQty = 1 + Math.floor(rng() * 2); // 1..2 Cá Trung

  items.push({
    id: `${dateKey}_fish_common`,
    kind: 'fish_tier',
    rarity: 'common',
    qty: commonQty,
  });
  items.push({
    id: `${dateKey}_fish_medium`,
    kind: 'fish_tier',
    rarity: 'medium',
    qty: mediumQty,
  });

  return { dateKey, completed: false, items };
}

export function getOwnedFishCountByRarity(
  fishInventory: FishInventoryMap,
  rarity: VillageOrderFishRarity
): number {
  let total = 0;
  for (const fish of FISH_CATALOG) {
    if (fish.rarity === rarity) {
      total += Math.max(0, fishInventory[fish.id] ?? 0);
    }
  }
  return total;
}

/**
 * Deducts `qty` fish matching `rarity` from fishInventory (starting from most plentiful species).
 */
export function deductFishByRarity(
  fishInventory: FishInventoryMap,
  rarity: VillageOrderFishRarity,
  qty: number
): FishInventoryMap | null {
  if (getOwnedFishCountByRarity(fishInventory, rarity) < qty) return null;
  const next: FishInventoryMap = { ...fishInventory };
  let remaining = qty;

  const matchingSpecies = FISH_CATALOG.filter(
    (f) => f.rarity === rarity && (next[f.id] ?? 0) > 0
  ).sort((a, b) => (next[b.id] ?? 0) - (next[a.id] ?? 0));

  for (const fish of matchingSpecies) {
    if (remaining <= 0) break;
    const avail = next[fish.id] ?? 0;
    const take = Math.min(avail, remaining);
    if (take > 0) {
      next[fish.id] = avail - take;
      remaining -= take;
    }
  }
  return remaining === 0 ? next : null;
}

export function getVillageOrderOwnedCount(
  req: VillageOrderRequirement,
  fishInventory: FishInventoryMap,
  oreInventory: OreInventoryMap,
  jewelryInventory: JewelryInventoryMap
): number {
  switch (req.kind) {
    case 'fish_tier':
      return getOwnedFishCountByRarity(fishInventory, req.rarity);
    case 'ore':
      return oreInventory[req.oreId] ?? 0;
    case 'jewelry':
      return jewelryInventory[req.jewelryId] ?? 0;
  }
}

export function getVillageOrderItemName(req: VillageOrderRequirement): string {
  switch (req.kind) {
    case 'fish_tier':
      return `Cá ${FISH_RARITY_LABELS[req.rarity]}`;
    case 'ore':
      return ORE_BY_ID[req.oreId].name;
    case 'jewelry':
      return JEWELRY_BY_ID[req.jewelryId].name;
  }
}

export const VILLAGE_ORDER_BONUS_RATE = 0.22;
export const OXCART_ORDER_BONUS_RATE = 0.15;

export function getVillageOrderItemReward(req: VillageOrderRequirement): number {
  switch (req.kind) {
    case 'fish_tier':
      return FISH_TIER_SELL_PRICES[req.rarity] * req.qty;
    case 'ore':
      return ORE_ORDER_BASE_VALUES[req.oreId] * req.qty;
    case 'jewelry':
      return JEWELRY_BY_ID[req.jewelryId].sellPrice * req.qty;
  }
}

export function getBaseVillageOrderReward(
  orderState: DailyVillageOrderState
): number {
  return orderState.items.reduce(
    (sum, item) => sum + getVillageOrderItemReward(item),
    0
  );
}

export function getTotalVillageOrderReward(
  orderState: DailyVillageOrderState
): number {
  const base = getBaseVillageOrderReward(orderState);
  if (base <= 0) return 0;
  const bonus = Math.max(15, Math.round(base * VILLAGE_ORDER_BONUS_RATE));
  return base + bonus;
}

export function canDeliverWholeVillageOrder(
  orderState: DailyVillageOrderState,
  fishInventory: FishInventoryMap,
  oreInventory: OreInventoryMap,
  jewelryInventory: JewelryInventoryMap
): boolean {
  if (orderState.completed || orderState.items.length === 0) return false;
  return orderState.items.every(
    (req) =>
      getVillageOrderOwnedCount(
        req,
        fishInventory,
        oreInventory,
        jewelryInventory
      ) >= req.qty
  );
}

// =========================================================================
// OX CART ORDERS ("ĐƠN HÀNG XE BÒ" - HAY DAY 2x4 LIGHT-BLUE BOARD)
// =========================================================================

export function getOxcartReqName(req: OxcartRequirement): string {
  if (req.kind === 'fish') return FISH_BY_ID[req.fishId].name;
  if (req.kind === 'ore') return ORE_BY_ID[req.oreId].name;
  return JEWELRY_BY_ID[req.jewelryId].name;
}

export function getOxcartReqOwned(
  req: OxcartRequirement,
  fishInventory: FishInventoryMap,
  oreInventory: OreInventoryMap,
  jewelryInventory: JewelryInventoryMap
): number {
  if (req.kind === 'fish') return fishInventory[req.fishId] ?? 0;
  if (req.kind === 'ore') return oreInventory[req.oreId] ?? 0;
  return jewelryInventory[req.jewelryId] ?? 0;
}

export function getOxcartReqReward(req: OxcartRequirement): number {
  if (req.kind === 'fish') return FISH_BY_ID[req.fishId].sellPrice * req.qty;
  if (req.kind === 'ore') return ORE_ORDER_BASE_VALUES[req.oreId] * req.qty;
  return JEWELRY_BY_ID[req.jewelryId].sellPrice * req.qty;
}

export function getOxcartSlipBaseReward(slip: OxcartActiveSlip): number {
  return slip.items.reduce((sum, req) => sum + getOxcartReqReward(req), 0);
}

export function getOxcartSlipReward(slip: OxcartActiveSlip): number {
  const base = getOxcartSlipBaseReward(slip);
  if (base <= 0) return 0;
  const bonus = Math.max(4, Math.round(base * OXCART_ORDER_BONUS_RATE));
  return base + bonus;
}

export function canFulfillOxcartSlip(
  slip: OxcartActiveSlip,
  fishInventory: FishInventoryMap,
  oreInventory: OreInventoryMap,
  jewelryInventory: JewelryInventoryMap
): boolean {
  return slip.items.every(
    (req) =>
      getOxcartReqOwned(req, fishInventory, oreInventory, jewelryInventory) >=
      req.qty
  );
}

interface WeightedCandidate {
  kind: 'fish' | 'ore' | 'jewelry';
  id: string;
  weight: number;
  stock: number;
  easyTier: boolean;
  isRare: boolean;
}

function buildOxcartCandidatePool(
  fishInventory: FishInventoryMap,
  oreInventory: OreInventoryMap,
  jewelryInventory: JewelryInventoryMap,
  kindFilter?: 'fish' | 'mineral' | 'all'
): WeightedCandidate[] {
  const pool: WeightedCandidate[] = [];

  if (kindFilter !== 'mineral') {
    for (const fish of FISH_CATALOG) {
      if (fish.rarity === 'rare' && (fishInventory[fish.id] ?? 0) <= 0) {
        continue;
      }
      const stock = fishInventory[fish.id] ?? 0;
      const isCommon = fish.rarity === 'common';
      const baseWeight = isCommon ? 4.5 : fish.rarity === 'medium' ? 2.2 : 0.35;
      const stockBonus = stock > 0 ? 18 + Math.min(12, stock * 2.5) : 0;
      pool.push({
        kind: 'fish',
        id: fish.id,
        weight: baseWeight + stockBonus,
        stock,
        easyTier: isCommon,
        isRare: fish.rarity === 'rare',
      });
    }
  }

  if (kindFilter !== 'fish') {
    for (const ore of ORE_CATALOG) {
      if (ore.id === 'manh_kim_cuong' && (oreInventory[ore.id] ?? 0) <= 0) {
        continue;
      }
      const stock = oreInventory[ore.id] ?? 0;
      const isEasyOre = ore.id === 'manh_dong' || ore.id === 'manh_vang';
      const baseWeight =
        ore.id === 'manh_dong' ? 5.5 : ore.id === 'manh_vang' ? 2.8 : 0.65;
      const stockBonus = stock > 0 ? 18 + Math.min(12, stock * 2) : 0;
      pool.push({
        kind: 'ore',
        id: ore.id,
        weight: baseWeight + stockBonus,
        stock,
        easyTier: isEasyOre,
        isRare: ore.id === 'manh_thach_anh' || ore.id === 'manh_kim_cuong',
      });
    }

    for (const jwl of JEWELRY_CATALOG) {
      if (
        jwl.id === 'nhan_kim_cuong_victoria' &&
        (jewelryInventory[jwl.id] ?? 0) <= 0
      ) {
        continue;
      }
      const stock = jewelryInventory[jwl.id] ?? 0;
      const isEasyJwl = jwl.tier === 'copper' || jwl.tier === 'gold';
      const baseWeight =
        jwl.tier === 'copper'
          ? 3.8
          : jwl.tier === 'gold'
            ? 2.5
            : jwl.id === 'ho_ly_thach_anh'
              ? 0.55
              : jwl.tier === 'quartz'
                ? 0.25
                : 0.15;
      const stockBonus = stock > 0 ? 16 + Math.min(10, stock * 3) : 0;
      pool.push({
        kind: 'jewelry',
        id: jwl.id,
        weight: baseWeight + stockBonus,
        stock,
        easyTier: isEasyJwl,
        isRare: jwl.tier === 'quartz' || jwl.tier === 'diamond',
      });
    }
  }

  return pool;
}

function pickWeightedCandidate(
  candidates: WeightedCandidate[],
  excludeKeys: Set<string>,
  rng: () => number,
  avoidRare = false
): WeightedCandidate | null {
  const filtered = candidates.filter(
    (c) =>
      !excludeKeys.has(`${c.kind}:${c.id}`) && (!avoidRare || !c.isRare)
  );
  const activePool =
    filtered.length > 0
      ? filtered
      : candidates.filter((c) => !excludeKeys.has(`${c.kind}:${c.id}`));
  const finalPool = activePool.length > 0 ? activePool : candidates;
  if (finalPool.length === 0) return null;

  const totalWeight = finalPool.reduce((sum, c) => sum + c.weight, 0);
  let roll = rng() * totalWeight;
  for (const c of finalPool) {
    roll -= c.weight;
    if (roll <= 0) return c;
  }
  return finalPool[finalPool.length - 1];
}

function materializeCandidateQty(
  cand: WeightedCandidate,
  rng: () => number
): OxcartRequirement {
  if (cand.kind === 'jewelry') {
    const qty = cand.stock >= 2 && cand.easyTier && rng() > 0.72 ? 2 : 1;
    return {
      kind: 'jewelry',
      jewelryId: cand.id as JewelryId,
      qty,
    };
  }
  if (cand.kind === 'ore') {
    const oreId = cand.id as OreId;
    const maxDefault =
      oreId === 'manh_dong' ? 4 : oreId === 'manh_vang' ? 3 : 2;
    const minQty = oreId === 'manh_dong' ? 2 : 1;
    const maxAllowed =
      cand.stock > 0
        ? Math.max(minQty, Math.min(maxDefault, cand.stock))
        : maxDefault;
    const qty =
      minQty + Math.floor(rng() * Math.max(1, maxAllowed - minQty + 1));
    return {
      kind: 'ore',
      oreId,
      qty,
    };
  }
  const fishId = cand.id as FishId;
  const maxDefault = cand.easyTier ? 2 : 1;
  const maxAllowed =
    cand.stock > 0 ? Math.max(1, Math.min(maxDefault, cand.stock)) : maxDefault;
  const qty = 1 + Math.floor(rng() * maxAllowed);
  return {
    kind: 'fish',
    fishId,
    qty,
  };
}

/**
 * Generates an inventory-friendly active Oxcart order slip with 2 distinct items (Fish + Ore/Jewelry).
 */
export function generateOxcartSlip(
  fishInventory: FishInventoryMap,
  oreInventory: OreInventoryMap,
  jewelryInventory: JewelryInventoryMap,
  slotIndex: number,
  rng: () => number = Math.random
): OxcartActiveSlip {
  const exclude = new Set<string>();
  const wantMixedPair = rng() < 0.75;

  let firstReq: OxcartRequirement;
  let secondReq: OxcartRequirement;

  if (wantMixedPair) {
    const fishPool = buildOxcartCandidatePool(
      fishInventory,
      oreInventory,
      jewelryInventory,
      'fish'
    );
    const mineralPool = buildOxcartCandidatePool(
      fishInventory,
      oreInventory,
      jewelryInventory,
      'mineral'
    );
    const firstCand = pickWeightedCandidate(fishPool, exclude, rng)!;
    exclude.add(`${firstCand.kind}:${firstCand.id}`);
    const secondCand = pickWeightedCandidate(
      mineralPool,
      exclude,
      rng,
      firstCand.isRare
    )!;
    firstReq = materializeCandidateQty(firstCand, rng);
    secondReq = materializeCandidateQty(secondCand, rng);
  } else {
    const allPool = buildOxcartCandidatePool(
      fishInventory,
      oreInventory,
      jewelryInventory,
      'all'
    );
    const firstCand = pickWeightedCandidate(allPool, exclude, rng)!;
    exclude.add(`${firstCand.kind}:${firstCand.id}`);
    const secondCand = pickWeightedCandidate(
      allPool,
      exclude,
      rng,
      firstCand.isRare
    )!;
    firstReq = materializeCandidateQty(firstCand, rng);
    secondReq = materializeCandidateQty(secondCand, rng);
  }

  const recipient =
    OXCART_RECIPIENT_NAMES[
      Math.floor(rng() * OXCART_RECIPIENT_NAMES.length)
    ] ?? 'Khách Thị Trấn';

  return {
    kind: 'active',
    id: `ox_${Date.now()}_${slotIndex}_${Math.random().toString(36).slice(2, 6)}`,
    title: recipient,
    items: [firstReq, secondReq],
  };
}

export function generateInitialOxcartOrders(
  fishInventory: FishInventoryMap,
  oreInventory: OreInventoryMap,
  jewelryInventory: JewelryInventoryMap
): OxcartOrdersState {
  const slips = Array.from({ length: OXCART_SLIP_COUNT }, (_, idx) =>
    generateOxcartSlip(fishInventory, oreInventory, jewelryInventory, idx)
  );
  return { slips };
}

export function resolveReadyOxcartSlips(
  slips: OxcartOrderSlip[],
  fishInventory: FishInventoryMap,
  oreInventory: OreInventoryMap,
  jewelryInventory: JewelryInventoryMap,
  nowMs = Date.now()
): { slips: OxcartOrderSlip[]; changed: boolean } {
  let changed = false;
  const nextSlips = slips.map((slip, idx) => {
    if (slip.kind === 'cooldown' && nowMs >= slip.readyAt) {
      changed = true;
      return generateOxcartSlip(
        fishInventory,
        oreInventory,
        jewelryInventory,
        idx
      );
    }
    return slip;
  });
  return { slips: changed ? nextSlips : slips, changed };
}
