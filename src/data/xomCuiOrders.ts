import {
  ANIMAL_PRODUCE_BY_ID,
  ANIMAL_PRODUCE_CATALOG,
  AnimalProduceId,
  FARM_PRODUCT_BY_ID,
  FARM_PRODUCT_CATALOG,
  FarmInventoryState,
  FarmProductId,
} from './farmCatalog';
import {
  FISH_CATALOG,
  FISH_RARITY_LABELS,
  FISH_TIER_SELL_PRICES,
  FishInventoryMap,
} from './fishingCatalog';
import { PLANT_BY_ID, PLANT_CATALOG, PlantId } from './plantCatalog';

export type VillageOrderFishRarity = 'common' | 'medium';

export type VillageOrderRequirement =
  | {
      id: string;
      kind: 'crop';
      plantId: PlantId;
      qty: number;
    }
  | {
      id: string;
      kind: 'produce';
      produceId: AnimalProduceId;
      qty: number;
    }
  | {
      id: string;
      kind: 'product';
      productId: FarmProductId;
      qty: number;
    }
  | {
      id: string;
      kind: 'fish_tier';
      rarity: VillageOrderFishRarity;
      qty: number;
    };

export interface DailyVillageOrderState {
  dateKey: string;
  completed: boolean;
  items: VillageOrderRequirement[];
}

export type OxcartRequirement =
  | { kind: 'crop'; plantId: PlantId; qty: number }
  | { kind: 'produce'; produceId: AnimalProduceId; qty: number }
  | { kind: 'product'; productId: FarmProductId; qty: number };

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
  'Bác Năm Ruộng Lúa',
  'Tiệm Chị Hai',
  'Nhà Ông Bảy',
  'Sạp Rau Cô Sáu',
  'Chú Tám Lò Gốm',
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

/**
 * Generates today's "Đơn hàng Xóm Củi" Cáo Thị list:
 * - Must fulfill ALL items together before delivering
 * - Mixes processed products, crops/produce, and generic fish tiers (Thường / Trung only)
 * - Resets automatically at 00:00 local midnight.
 */
export function generateDailyVillageOrder(
  dateKey = getLocalDateKey()
): DailyVillageOrderState {
  const rng = createRng(`xom_cui_daily_${dateKey}`);

  const pickedProducts = pickDistinct(FARM_PRODUCT_CATALOG, 2, rng);
  const pickedCrops = pickDistinct(PLANT_CATALOG, 2, rng);
  const includeProduce = rng() > 0.35;
  const pickedProduce = includeProduce
    ? pickDistinct(ANIMAL_PRODUCE_CATALOG, 1, rng)[0]
    : null;

  const items: VillageOrderRequirement[] = [];

  pickedProducts.forEach((prod, i) => {
    const qty = rng() > 0.7 ? 2 : 1;
    items.push({
      id: `${dateKey}_prod_${i}_${prod.id}`,
      kind: 'product',
      productId: prod.id,
      qty,
    });
  });

  pickedCrops.forEach((plant, i) => {
    const baseMax = plant.growMs <= 30_000 ? 5 : plant.growMs <= 55_000 ? 4 : 3;
    const qty = 2 + Math.floor(rng() * Math.max(1, baseMax - 1));
    items.push({
      id: `${dateKey}_crop_${i}_${plant.id}`,
      kind: 'crop',
      plantId: plant.id,
      qty,
    });
  });

  if (pickedProduce) {
    const qty =
      pickedProduce.id === 'trung_ga' || pickedProduce.id === 'long_vit'
        ? 2 + Math.floor(rng() * 2)
        : 1 + Math.floor(rng() * 2);
    items.push({
      id: `${dateKey}_produce_${pickedProduce.id}`,
      kind: 'produce',
      produceId: pickedProduce.id,
      qty,
    });
  }

  // Generic fish rarity quotas ONLY (Thường / Trung — never specific fish, never Hiếm)
  const commonQty = 2 + Math.floor(rng() * 3); // 2..4 Cá Thường
  const mediumQty = 1 + Math.floor(rng() * 3); // 1..3 Cá Trung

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
  farmInventory: FarmInventoryState,
  fishInventory: FishInventoryMap
): number {
  switch (req.kind) {
    case 'crop':
      return farmInventory.crops[req.plantId] ?? 0;
    case 'produce':
      return farmInventory.produce[req.produceId] ?? 0;
    case 'product':
      return farmInventory.products[req.productId] ?? 0;
    case 'fish_tier':
      return getOwnedFishCountByRarity(fishInventory, req.rarity);
  }
}

export function getVillageOrderItemName(req: VillageOrderRequirement): string {
  switch (req.kind) {
    case 'crop':
      return PLANT_BY_ID[req.plantId].name;
    case 'produce':
      return ANIMAL_PRODUCE_BY_ID[req.produceId].name;
    case 'product':
      return FARM_PRODUCT_BY_ID[req.productId].name;
    case 'fish_tier':
      return `Cá ${FISH_RARITY_LABELS[req.rarity]}`;
  }
}

export const VILLAGE_ORDER_BONUS_RATE = 0.22;
export const OXCART_ORDER_BONUS_RATE = 0.15;

/**
 * Exact raw warehouse Xu payout before order bonus.
 */
export function getVillageOrderItemReward(req: VillageOrderRequirement): number {
  switch (req.kind) {
    case 'crop':
      return PLANT_BY_ID[req.plantId].sellPrice * req.qty;
    case 'produce':
      return ANIMAL_PRODUCE_BY_ID[req.produceId].sellPrice * req.qty;
    case 'product':
      return FARM_PRODUCT_BY_ID[req.productId].sellPrice * req.qty;
    case 'fish_tier':
      return FISH_TIER_SELL_PRICES[req.rarity] * req.qty;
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
  farmInventory: FarmInventoryState,
  fishInventory: FishInventoryMap
): boolean {
  if (orderState.completed || orderState.items.length === 0) return false;
  return orderState.items.every(
    (req) => getVillageOrderOwnedCount(req, farmInventory, fishInventory) >= req.qty
  );
}

// =========================================================================
// OX CART ORDERS ("ĐƠN HÀNG XE BÒ" - HAY DAY 2x4 LIGHT-BLUE BOARD)
// =========================================================================

export function getOxcartReqName(req: OxcartRequirement): string {
  if (req.kind === 'crop') return PLANT_BY_ID[req.plantId].name;
  if (req.kind === 'produce') return ANIMAL_PRODUCE_BY_ID[req.produceId].name;
  return FARM_PRODUCT_BY_ID[req.productId].name;
}

export function getOxcartReqOwned(
  req: OxcartRequirement,
  farmInventory: FarmInventoryState
): number {
  if (req.kind === 'crop') return farmInventory.crops[req.plantId] ?? 0;
  if (req.kind === 'produce') return farmInventory.produce[req.produceId] ?? 0;
  return farmInventory.products[req.productId] ?? 0;
}

export function getOxcartReqReward(req: OxcartRequirement): number {
  if (req.kind === 'crop') return PLANT_BY_ID[req.plantId].sellPrice * req.qty;
  if (req.kind === 'produce')
    return ANIMAL_PRODUCE_BY_ID[req.produceId].sellPrice * req.qty;
  return FARM_PRODUCT_BY_ID[req.productId].sellPrice * req.qty;
}

export function getOxcartSlipBaseReward(slip: OxcartActiveSlip): number {
  return slip.items.reduce((sum, req) => sum + getOxcartReqReward(req), 0);
}

export function getOxcartSlipReward(slip: OxcartActiveSlip): number {
  const base = getOxcartSlipBaseReward(slip);
  if (base <= 0) return 0;
  const bonus = Math.max(2, Math.round(base * OXCART_ORDER_BONUS_RATE));
  return base + bonus;
}

export function canFulfillOxcartSlip(
  slip: OxcartActiveSlip,
  farmInventory: FarmInventoryState
): boolean {
  return slip.items.every(
    (req) => getOxcartReqOwned(req, farmInventory) >= req.qty
  );
}

interface WeightedCandidate {
  kind: 'crop' | 'produce' | 'product';
  id: string;
  weight: number;
  stock: number;
  easyTier: boolean;
}

function buildOxcartCandidatePool(
  farmInventory: FarmInventoryState,
  kindFilter?: 'crop_or_produce' | 'product' | 'all'
): WeightedCandidate[] {
  const pool: WeightedCandidate[] = [];

  if (kindFilter !== 'product') {
    for (const plant of PLANT_CATALOG) {
      const stock = farmInventory.crops[plant.id] ?? 0;
      const isFastCrop = plant.growMs <= 45_000;
      const baseWeight = isFastCrop ? 5 : 1.0;
      const stockBonus = stock > 0 ? 18 + Math.min(12, stock * 2) : 0;
      pool.push({
        kind: 'crop',
        id: plant.id,
        weight: baseWeight + stockBonus,
        stock,
        easyTier: isFastCrop,
      });
    }

    for (const prod of ANIMAL_PRODUCE_CATALOG) {
      const stock = farmInventory.produce[prod.id] ?? 0;
      const isPoultry = prod.id === 'trung_ga' || prod.id === 'long_vit';
      const baseWeight = isPoultry ? 2.4 : 0.4;
      const stockBonus = stock > 0 ? 14 + Math.min(8, stock * 2) : 0;
      pool.push({
        kind: 'produce',
        id: prod.id,
        weight: baseWeight + stockBonus,
        stock,
        easyTier: isPoultry,
      });
    }
  }

  if (kindFilter !== 'crop_or_produce') {
    for (const product of FARM_PRODUCT_CATALOG) {
      const stock = farmInventory.products[product.id] ?? 0;
      const isEasyRecipe = product.cookTimeMs <= 34_000;
      const baseWeight = isEasyRecipe ? 3.5 : 0.6;
      const stockBonus = stock > 0 ? 18 + Math.min(10, stock * 2.5) : 0;
      pool.push({
        kind: 'product',
        id: product.id,
        weight: baseWeight + stockBonus,
        stock,
        easyTier: isEasyRecipe,
      });
    }
  }

  return pool;
}

function pickWeightedCandidate(
  candidates: WeightedCandidate[],
  excludeKeys: Set<string>,
  rng: () => number
): WeightedCandidate | null {
  const filtered = candidates.filter(
    (c) => !excludeKeys.has(`${c.kind}:${c.id}`)
  );
  const activePool = filtered.length > 0 ? filtered : candidates;
  if (activePool.length === 0) return null;

  const totalWeight = activePool.reduce((sum, c) => sum + c.weight, 0);
  let roll = rng() * totalWeight;
  for (const c of activePool) {
    roll -= c.weight;
    if (roll <= 0) return c;
  }
  return activePool[activePool.length - 1];
}

function materializeCandidateQty(
  cand: WeightedCandidate,
  rng: () => number
): OxcartRequirement {
  if (cand.kind === 'product') {
    const qty = cand.stock >= 2 && rng() > 0.72 ? 2 : 1;
    return {
      kind: 'product',
      productId: cand.id as FarmProductId,
      qty,
    };
  }
  if (cand.kind === 'produce') {
    const maxAllowed =
      cand.stock > 0 ? Math.min(3, cand.stock) : cand.easyTier ? 2 : 1;
    const qty = Math.max(1, 1 + Math.floor(rng() * maxAllowed));
    return {
      kind: 'produce',
      produceId: cand.id as AnimalProduceId,
      qty,
    };
  }
  const plantId = cand.id as PlantId;
  const maxDefault = cand.easyTier ? 3 : 2;
  const maxAllowed =
    cand.stock > 0 ? Math.max(1, Math.min(maxDefault, cand.stock)) : maxDefault;
  const qty = Math.max(1, 1 + Math.floor(rng() * maxAllowed));
  return {
    kind: 'crop',
    plantId,
    qty,
  };
}

/**
 * Generates an easy, inventory-prioritizing active Oxcart order slip with 2 distinct items.
 */
export function generateOxcartSlip(
  farmInventory: FarmInventoryState,
  slotIndex: number,
  rng: () => number = Math.random
): OxcartActiveSlip {
  const exclude = new Set<string>();
  const wantProductPair = rng() < 0.58;

  let firstReq: OxcartRequirement;
  let secondReq: OxcartRequirement;

  if (wantProductPair) {
    const prodPool = buildOxcartCandidatePool(farmInventory, 'product');
    const cropPool = buildOxcartCandidatePool(farmInventory, 'crop_or_produce');
    const firstCand = pickWeightedCandidate(prodPool, exclude, rng)!;
    exclude.add(`${firstCand.kind}:${firstCand.id}`);
    const secondCand = pickWeightedCandidate(cropPool, exclude, rng)!;
    firstReq = materializeCandidateQty(firstCand, rng);
    secondReq = materializeCandidateQty(secondCand, rng);
  } else {
    const cropPool = buildOxcartCandidatePool(farmInventory, 'crop_or_produce');
    const firstCand = pickWeightedCandidate(cropPool, exclude, rng)!;
    exclude.add(`${firstCand.kind}:${firstCand.id}`);
    const secondCand = pickWeightedCandidate(cropPool, exclude, rng)!;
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
  farmInventory: FarmInventoryState
): OxcartOrdersState {
  const slips = Array.from({ length: OXCART_SLIP_COUNT }, (_, idx) =>
    generateOxcartSlip(farmInventory, idx)
  );
  return { slips };
}

export function resolveReadyOxcartSlips(
  slips: OxcartOrderSlip[],
  farmInventory: FarmInventoryState,
  nowMs = Date.now()
): { slips: OxcartOrderSlip[]; changed: boolean } {
  let changed = false;
  const nextSlips = slips.map((slip, idx) => {
    if (slip.kind === 'cooldown' && nowMs >= slip.readyAt) {
      changed = true;
      return generateOxcartSlip(farmInventory, idx);
    }
    return slip;
  });
  return { slips: changed ? nextSlips : slips, changed };
}
