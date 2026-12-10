import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Backpack,
  Coins,
  Home,
  Map as MapIcon,
  RotateCw,
  Smartphone,
  Smile,
  Sprout,
  Store,
  Sun,
  Trees,
} from 'lucide-react';
import { ActionMenu } from './components/ActionMenu';
import { AnimalActionModal } from './components/AnimalActionModal';
import { BagModal, EditModeDock } from './components/BagModal';
import {
  ActiveRestaurantOrder,
  CookingPanelModal,
} from './components/CookingPanelModal';
import { DesertCanvas } from './components/DesertCanvas';
import { FarmBusShopModal } from './components/FarmBusShopModal';
import { FarmKitchenModal } from './components/FarmKitchenModal';
import { FarmWarehouseModal } from './components/FarmWarehouseModal';
import { FishingStallModal } from './components/FishingStallModal';
import { ForgeModal } from './components/ForgeModal';
import { FarmFeedEvent, GardenCanvas } from './components/GardenCanvas';
import { HairSalonModal } from './components/HairSalonModal';
import { HouseGameplayCanvas } from './components/HouseGameplayCanvas';
import { OxcartOrderModal } from './components/OxcartOrderModal';
import { CodeRedeemResult, PhoneOverlay } from './components/PhoneOverlay';
import { GardenDragTool, PlantRadialMenu } from './components/PlantRadialMenu';
import { ActiveGardenSlotAction, PotSlotModal } from './components/PotSlotModal';
import { PotShopModal } from './components/PotShopModal';
import { RestaurantCanvas } from './components/RestaurantCanvas';
import { RestaurantDecorModal } from './components/RestaurantDecorModal';
import { BoutiqueShopModal } from './components/BoutiqueShopModal';
import { PetStationModal } from './components/PetStationModal';
import { SanrioStoreCanvas } from './components/SanrioStoreCanvas';
import { ShopModal } from './components/ShopModal';
import { ShowroomModal } from './components/ShowroomModal';
import { ToyShopModal } from './components/ToyShopModal';
import { VillageOrderModal } from './components/VillageOrderModal';
import { UpgradeStallModal } from './components/UpgradeStallModal';
import { XomCuiCanvas } from './components/XomCuiCanvas';
import {
  createDefaultRestaurantState,
  createStarterDecorInventory,
  createStarterPlacedDecor,
  DISH_BY_ID,
  DishId,
  INGREDIENT_BY_ID,
  INGREDIENT_CATALOG,
  IngredientId,
  PlacedRestaurantDecorItem,
  RESTAURANT_DECOR_BY_ID,
  RESTAURANT_DECOR_CATALOG,
  RESTAURANT_FLOOR_THEMES,
  RESTAURANT_WALL_THEMES,
  RestaurantDecorItemId,
  RestaurantFloorId,
  RestaurantSavedState,
  RestaurantWallId,
} from './data/restaurantCatalog';
import {
  Point2D,
  RESTAURANT_STALL,
  SANRIO_STORE_STALL,
} from './engine/xomCuiWorld';
import {
  BACK_OPTIONS,
  BOTTOM_OPTIONS,
  BoutiqueSingleBottomItem,
  BoutiqueSingleTopItem,
  DEFAULT_AVATAR_CONFIG,
  DEFAULT_HOUSE_THEMES,
  DEFAULT_OWNED_BACKS,
  DEFAULT_OWNED_BOTTOMS,
  DEFAULT_OWNED_HAIRS,
  DEFAULT_OWNED_HANDS,
  DEFAULT_OWNED_HEADWEAR,
  DEFAULT_OWNED_PRESETS,
  DEFAULT_OWNED_TOPS,
  FashionSetBundle,
  FURNITURE_CATALOG,
  getUnlockedFashionParts,
  HAIR_OPTIONS,
  HairSalonItem,
  HAND_OPTIONS,
  HEADWEAR_OPTIONS,
  PRESET_OPTIONS,
  TOP_OPTIONS,
  ToyShopItem,
} from './data/catalog';
import { findGiftCode, normalizeGiftCode } from './data/giftCodes';
import {
  applyExpGain,
  DEFAULT_PLAYER_PROGRESS,
  PlayerProgressState,
} from './data/levelSystem';
import {
  ANIMAL_PRODUCE_BY_ID,
  ANIMAL_SICK_ON_FEED_CHANCE,
  ANIMAL_SICK_ON_STARVE_MS,
  ANIMAL_STARVE_DEATH_MS,
  AnimalProduceId,
  CROP_SELL_PRICES,
  createInitialFarmInventory,
  createInitialKitchenState,
  DAY_MS,
  FARM_PRODUCT_BY_ID,
  FARM_PRODUCT_CATALOG,
  FARM_SUPPLY_CATALOG,
  FarmAnimalState,
  FarmInventoryState,
  FarmKitchenState,
  FarmProductId,
  FarmStationId,
  FarmStationStock,
  FarmSupplyId,
  KITCHEN_DEFAULT_UNLOCKED,
  KITCHEN_SLOT_UNLOCK_COSTS,
  KITCHEN_TOTAL_SLOTS,
  KitchenSlotJob,
  LIVESTOCK_BY_SPECIES,
  LivestockGroup,
  LivestockSpecies,
  MAX_FARM_STATION_STOCK,
} from './data/farmCatalog';
import {
  BAMBOO_ROD_ITEM,
  createInitialFishInventory,
  FISH_BY_ID,
  FISH_CATALOG,
  FISH_STAMINA_MAX,
  FishId,
  FishInventoryMap,
  FishSpeciesMeta,
  resolveRegeneratedFishingStamina,
} from './data/fishingCatalog';
import {
  canForgeJewelry,
  createInitialJewelryInventory,
  createInitialOreInventory,
  getPickaxeRepairCost,
  JEWELRY_BY_ID,
  JEWELRY_CATALOG,
  JewelryId,
  JewelryInventoryMap,
  JewelryMeta,
  ORE_CATALOG,
  OreId,
  OreInventoryMap,
  OreMeta,
  PICKAXE_MAX_DURABILITY,
  pickRandomOreShard,
  WOODEN_PICKAXE_ITEM,
} from './data/miningCatalog';
import {
  canAffordUpgradeTier,
  DEFAULT_UPGRADES_STATE,
  getScepterTierSpec,
  PlayerUpgradesState,
  ScepterLevel,
} from './data/upgradeCatalog';
import {
  DEFAULT_PETS_STATE,
  PET_BY_ID,
  PetId,
  PlayerPetsState,
} from './data/petCatalog';
import {
  playForgeHammerSound,
  playHoaThanChargeSound,
  playHoaThanSpiritFlySound,
  playHoaThanSwingSound,
  playUpgradeSuccessSound,
  unlockMiningAudio,
} from './engine/miningAudio';
import {
  canDeliverWholeVillageOrder,
  canFulfillOxcartSlip,
  DailyVillageOrderState,
  deductFishByRarity,
  generateDailyVillageOrder,
  generateInitialOxcartOrders,
  generateOxcartSlip,
  getLocalDateKey,
  getOxcartSlipReward,
  getTotalVillageOrderReward,
  OXCART_DELETE_COOLDOWN_MS,
  OXCART_SLIP_COUNT,
  OxcartOrderSlip,
  OxcartOrdersState,
  resolveReadyOxcartSlips,
  VillageOrderRequirement,
} from './data/xomCuiOrders';
import {
  PLANT_BY_ID,
  PlantedCropState,
  PlantId,
} from './data/plantCatalog';
import {
  createInitialGardenPots,
  EMPTY_POT_INVENTORY,
  GARDEN_POT_COUNT,
  getEffectiveGrowMs,
  POT_BY_ID,
  PotId,
  rollPotHarvestBonusCoins,
  rollPotHarvestBonusExp,
} from './data/potCatalog';
import {
  FarmBuildingId,
  getFarmPastureSpawn,
} from './engine/gardenWorld';
import { HOUSE_ROOMS_META, RoomDef, RoomId } from './engine/houseWorld';
import {
  AvatarConfig,
  BackId,
  BottomId,
  CharacterAction,
  FloorPatternId,
  FurnitureItemId,
  HairStyleId,
  HandId,
  HeadwearId,
  HouseThemeMap,
  PlacedFurnitureItem,
  TopId,
  WallPatternId,
} from './types/avatar';

const EMPTY_INVENTORY = Object.fromEntries(
  FURNITURE_CATALOG.map((item) => [item.id, 0])
) as Record<FurnitureItemId, number>;

const FLOOR_PAINT_PATTERN_MAP: Partial<Record<FurnitureItemId, FloorPatternId>> = {
  paint_floor_vn_tile: 'vn_tile',
  paint_floor_jp_tatami: 'jp_tatami',
  paint_floor_eu_herringbone: 'eu_herringbone',
  paint_floor_med_terracotta: 'med_terracotta',
  paint_floor_nordic_cream: 'nordic_cream',
};

const WALL_PAINT_PATTERN_MAP: Partial<Record<FurnitureItemId, WallPatternId>> = {
  paint_wall_daisy: 'daisy',
  paint_wall_nordic_sage: 'nordic_sage',
  paint_wall_jp_shoji: 'jp_shoji',
  paint_wall_eu_wainscot: 'eu_wainscot',
  paint_wall_med_lime: 'med_lime',
};

const STORAGE_KEY_GARDEN = 'dhttown_garden_state_v1';
const STORAGE_KEY_FARM = 'dhttown_farm_inventory_v2';
const STORAGE_KEY_LIVESTOCK = 'dhttown_farm_livestock_v1';
const STORAGE_KEY_KITCHEN = 'dhttown_farm_kitchen_v1';
const STORAGE_KEY_FISHING = 'dhttown_fishing_state_v1';
const STORAGE_KEY_XOM_CUI_ORDERS = 'dhttown_xom_cui_orders_v1';
const STORAGE_KEY_FASHION = 'dhttown_fashion_state_v1';
const STORAGE_KEY_PROGRESS = 'dhttown_player_progress_v1';
const STORAGE_KEY_MINING = 'dhttown_mining_state_v1';
const STORAGE_KEY_UPGRADES = 'dhttown_upgrades_state_v1';
const STORAGE_KEY_PETS = 'dhttown_pets_v1';
const STORAGE_KEY_HOUSE = 'dhttown_house_state_v1';
const STORAGE_KEY_RESTAURANT = 'dhttown_restaurant_state_v1';

const VALID_WALL_ID_SET = new Set<string>(RESTAURANT_WALL_THEMES.map((t) => t.id));
const VALID_FLOOR_ID_SET = new Set<string>(
  RESTAURANT_FLOOR_THEMES.map((t) => t.id)
);

const VALID_DECOR_ID_SET = new Set<string>(
  RESTAURANT_DECOR_CATALOG.map((d) => d.id)
);

function loadSavedRestaurantState(): RestaurantSavedState {
  const fallback = createDefaultRestaurantState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY_RESTAURANT);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);

    const pantryStock = { ...fallback.pantryStock };
    if (parsed?.pantryStock && typeof parsed.pantryStock === 'object') {
      for (const ing of INGREDIENT_CATALOG) {
        const val = parsed.pantryStock[ing.id];
        if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
          pantryStock[ing.id] = Math.floor(val);
        }
      }
    }

    const wallSet = new Set<RestaurantWallId>(['modern_cream']);
    if (Array.isArray(parsed?.unlockedWalls)) {
      for (const wid of parsed.unlockedWalls) {
        if (typeof wid === 'string' && VALID_WALL_ID_SET.has(wid)) {
          wallSet.add(wid as RestaurantWallId);
        }
      }
    }
    const wallId: RestaurantWallId =
      typeof parsed?.wallId === 'string' && wallSet.has(parsed.wallId as RestaurantWallId)
        ? (parsed.wallId as RestaurantWallId)
        : 'modern_cream';

    const floorSet = new Set<RestaurantFloorId>(['light_oak']);
    if (Array.isArray(parsed?.unlockedFloors)) {
      for (const fid of parsed.unlockedFloors) {
        if (typeof fid === 'string' && VALID_FLOOR_ID_SET.has(fid)) {
          floorSet.add(fid as RestaurantFloorId);
        }
      }
    }
    const floorId: RestaurantFloorId =
      typeof parsed?.floorId === 'string' &&
      floorSet.has(parsed.floorId as RestaurantFloorId)
        ? (parsed.floorId as RestaurantFloorId)
        : 'light_oak';

    const decorInventory = createStarterDecorInventory();
    if (parsed?.decorInventory && typeof parsed.decorInventory === 'object') {
      for (const d of RESTAURANT_DECOR_CATALOG) {
        const val = parsed.decorInventory[d.id];
        if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
          decorInventory[d.id] = Math.max(d.starterCount, Math.floor(val));
        }
      }
    }

    const hadPlantKey =
      parsed?.decorInventory &&
      typeof parsed.decorInventory === 'object' &&
      'plant_leafy_pot' in parsed.decorInventory;

    let placedDecor: PlacedRestaurantDecorItem[] = createStarterPlacedDecor();
    if (Array.isArray(parsed?.placedDecor)) {
      const usedCounts = Object.fromEntries(
        RESTAURANT_DECOR_CATALOG.map((d) => [d.id, 0])
      ) as Record<RestaurantDecorItemId, number>;
      placedDecor = parsed.placedDecor.filter((it: unknown): it is PlacedRestaurantDecorItem => {
        if (!it || typeof it !== 'object') return false;
        const p = it as PlacedRestaurantDecorItem;
        if (
          typeof p.instanceId !== 'string' ||
          typeof p.itemId !== 'string' ||
          !VALID_DECOR_ID_SET.has(p.itemId) ||
          typeof p.x !== 'number' ||
          typeof p.y !== 'number'
        ) {
          return false;
        }
        const id = p.itemId as RestaurantDecorItemId;
        if (usedCounts[id] >= decorInventory[id]) return false;
        usedCounts[id]++;
        return true;
      });
      if (!hadPlantKey) {
        const starterPlants = createStarterPlacedDecor().filter(
          (d) => RESTAURANT_DECOR_BY_ID[d.itemId]?.placement === 'floor'
        );
        for (const sp of starterPlants) {
          if (usedCounts[sp.itemId] < decorInventory[sp.itemId]) {
            placedDecor.push(sp);
            usedCounts[sp.itemId]++;
          }
        }
      }
    }

    return {
      pantryStock,
      wallId,
      floorId,
      unlockedWalls: Array.from(wallSet),
      unlockedFloors: Array.from(floorSet),
      decorInventory,
      placedDecor,
      totalServed:
        typeof parsed?.totalServed === 'number' && parsed.totalServed >= 0
          ? Math.floor(parsed.totalServed)
          : 0,
      coinsEarned:
        typeof parsed?.coinsEarned === 'number' && parsed.coinsEarned >= 0
          ? Math.floor(parsed.coinsEarned)
          : 0,
    };
  } catch {
    return fallback;
  }
}

const VALID_FURNITURE_ID_SET = new Set<string>(
  FURNITURE_CATALOG.map((item) => item.id)
);
const VALID_ROOM_ID_SET = new Set<string>(HOUSE_ROOMS_META.map((r) => r.id));

function loadSavedHouseState(): {
  inventoryCounts: Record<FurnitureItemId, number>;
  placedItems: PlacedFurnitureItem[];
} {
  const inventoryCounts: Record<FurnitureItemId, number> = {
    ...EMPTY_INVENTORY,
  };
  let placedItems: PlacedFurnitureItem[] = [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_HOUSE);
    if (!raw) return { inventoryCounts, placedItems };
    const parsed = JSON.parse(raw);

    if (parsed?.inventoryCounts && typeof parsed.inventoryCounts === 'object') {
      for (const [k, v] of Object.entries(parsed.inventoryCounts)) {
        if (
          VALID_FURNITURE_ID_SET.has(k) &&
          typeof v === 'number' &&
          Number.isFinite(v) &&
          v > 0
        ) {
          inventoryCounts[k as FurnitureItemId] = Math.floor(v);
        }
      }
    }

    if (Array.isArray(parsed?.placedItems)) {
      placedItems = parsed.placedItems.filter((it: unknown): it is PlacedFurnitureItem => {
        if (!it || typeof it !== 'object') return false;
        const c = it as PlacedFurnitureItem;
        return (
          typeof c.instanceId === 'string' &&
          typeof c.itemId === 'string' &&
          VALID_FURNITURE_ID_SET.has(c.itemId) &&
          typeof c.roomId === 'string' &&
          VALID_ROOM_ID_SET.has(c.roomId) &&
          typeof c.rx === 'number' &&
          Number.isFinite(c.rx) &&
          typeof c.ry === 'number' &&
          Number.isFinite(c.ry)
        );
      });
    }
  } catch {
    return { inventoryCounts, placedItems: [] };
  }
  return { inventoryCounts, placedItems };
}

function loadSavedPetsState(): PlayerPetsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PETS);
    if (!raw) return { ...DEFAULT_PETS_STATE };
    const parsed = JSON.parse(raw);
    const ownedPets: PetId[] = Array.isArray(parsed?.ownedPets)
      ? Array.from(
          new Set(
            parsed.ownedPets.filter(
              (id: unknown): id is PetId =>
                typeof id === 'string' && id in PET_BY_ID
            )
          )
        )
      : [];
    const equippedPetId: PetId | null =
      typeof parsed?.equippedPetId === 'string' &&
      ownedPets.includes(parsed.equippedPetId as PetId)
        ? (parsed.equippedPetId as PetId)
        : null;
    return { ownedPets, equippedPetId };
  } catch {
    return { ...DEFAULT_PETS_STATE };
  }
}

function loadSavedUpgradesState(): PlayerUpgradesState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_UPGRADES);
    if (!raw) return { ...DEFAULT_UPGRADES_STATE };
    const parsed = JSON.parse(raw);
    const lvRaw = parsed?.hoaThanLevel;
    const hoaThanLevel: ScepterLevel =
      lvRaw === 3 ? 3 : lvRaw === 2 ? 2 : lvRaw === 1 ? 1 : 0;
    const equippedUpgradeId =
      hoaThanLevel > 0 && parsed?.equippedUpgradeId === 'hoa_than_scepter'
        ? 'hoa_than_scepter'
        : null;
    return { hoaThanLevel, equippedUpgradeId };
  } catch {
    return { ...DEFAULT_UPGRADES_STATE };
  }
}

interface SavedMiningState {
  ownsPickaxe: boolean;
  pickaxeDurability: number;
  oreInventory: OreInventoryMap;
  jewelryInventory: JewelryInventoryMap;
}

function loadSavedMiningState(): SavedMiningState {
  const fallback: SavedMiningState = {
    ownsPickaxe: false,
    pickaxeDurability: PICKAXE_MAX_DURABILITY,
    oreInventory: createInitialOreInventory(),
    jewelryInventory: createInitialJewelryInventory(),
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY_MINING);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.ownsPickaxe === 'boolean') {
      fallback.ownsPickaxe = parsed.ownsPickaxe;
    }
    if (
      typeof parsed?.pickaxeDurability === 'number' &&
      Number.isFinite(parsed.pickaxeDurability)
    ) {
      fallback.pickaxeDurability = Math.max(
        0,
        Math.min(PICKAXE_MAX_DURABILITY, Math.floor(parsed.pickaxeDurability))
      );
    }
    if (parsed?.oreInventory && typeof parsed.oreInventory === 'object') {
      for (const ore of ORE_CATALOG) {
        const val = parsed.oreInventory[ore.id];
        if (typeof val === 'number' && val >= 0) {
          fallback.oreInventory[ore.id] = Math.floor(val);
        }
      }
    }
    if (
      parsed?.jewelryInventory &&
      typeof parsed.jewelryInventory === 'object'
    ) {
      for (const j of JEWELRY_CATALOG) {
        const val = parsed.jewelryInventory[j.id];
        if (typeof val === 'number' && val >= 0) {
          fallback.jewelryInventory[j.id] = Math.floor(val);
        }
      }
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function loadSavedPlayerProgress(): PlayerProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PROGRESS);
    if (!raw) return { ...DEFAULT_PLAYER_PROGRESS };
    const parsed = JSON.parse(raw);
    const level =
      typeof parsed?.level === 'number' && parsed.level >= 1
        ? Math.floor(parsed.level)
        : 1;
    const exp =
      typeof parsed?.exp === 'number' && parsed.exp >= 0
        ? Math.floor(parsed.exp)
        : 0;
    const redeemedCodes = Array.isArray(parsed?.redeemedCodes)
      ? parsed.redeemedCodes.filter((c: unknown): c is string => typeof c === 'string')
      : [];
    return applyExpGain({ level, exp, redeemedCodes }, 0).nextState;
  } catch {
    return { ...DEFAULT_PLAYER_PROGRESS };
  }
}

const VALID_PRESET_ID_SET = new Set(PRESET_OPTIONS.map((p) => p.id));
const VALID_HAIR_ID_SET = new Set<HairStyleId>(HAIR_OPTIONS.map((h) => h.id));
const VALID_TOP_ID_SET = new Set<TopId>(TOP_OPTIONS.map((t) => t.id));
const VALID_BOTTOM_ID_SET = new Set<BottomId>(BOTTOM_OPTIONS.map((b) => b.id));
const VALID_HEADWEAR_ID_SET = new Set<HeadwearId>(
  HEADWEAR_OPTIONS.map((h) => h.id)
);
const VALID_BACK_ID_SET = new Set<BackId>(BACK_OPTIONS.map((b) => b.id));
const VALID_HAND_ID_SET = new Set<HandId>(HAND_OPTIONS.map((h) => h.id));

interface SavedFashionState {
  ownedPresets: string[];
  ownedHairs: HairStyleId[];
  ownedTops: TopId[];
  ownedBottoms: BottomId[];
  ownedHeadwear: HeadwearId[];
  ownedBacks: BackId[];
  ownedHands: HandId[];
  avatarConfig: AvatarConfig;
}

function loadSavedFashionState(): SavedFashionState {
  const fallback: SavedFashionState = {
    ownedPresets: [...DEFAULT_OWNED_PRESETS],
    ownedHairs: [...DEFAULT_OWNED_HAIRS],
    ownedTops: [...DEFAULT_OWNED_TOPS],
    ownedBottoms: [...DEFAULT_OWNED_BOTTOMS],
    ownedHeadwear: [...DEFAULT_OWNED_HEADWEAR],
    ownedBacks: [...DEFAULT_OWNED_BACKS],
    ownedHands: [...DEFAULT_OWNED_HANDS],
    avatarConfig: { ...DEFAULT_AVATAR_CONFIG },
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FASHION);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);

    const presetSet = new Set<string>(DEFAULT_OWNED_PRESETS);
    if (Array.isArray(parsed?.ownedPresets)) {
      for (const rawPid of parsed.ownedPresets) {
        const pid =
          rawPid === 'preset_ba_ba_female' ? 'preset_ba_ba_female_non_la' : rawPid;
        if (typeof pid === 'string' && VALID_PRESET_ID_SET.has(pid)) {
          presetSet.add(pid);
        }
      }
    }

    const hairSet = new Set<HairStyleId>(DEFAULT_OWNED_HAIRS);
    if (Array.isArray(parsed?.ownedHairs)) {
      for (const rawHid of parsed.ownedHairs) {
        const hid =
          rawHid === 'ba_ba_hair_female' ? 'ba_ba_non_la_female' : rawHid;
        if (typeof hid === 'string' && VALID_HAIR_ID_SET.has(hid as HairStyleId)) {
          hairSet.add(hid as HairStyleId);
        }
      }
    }

    const topSet = new Set<TopId>(DEFAULT_OWNED_TOPS);
    if (Array.isArray(parsed?.ownedTops)) {
      for (const rawTid of parsed.ownedTops) {
        if (typeof rawTid === 'string' && VALID_TOP_ID_SET.has(rawTid as TopId)) {
          topSet.add(rawTid as TopId);
        }
      }
    }

    const bottomSet = new Set<BottomId>(DEFAULT_OWNED_BOTTOMS);
    if (Array.isArray(parsed?.ownedBottoms)) {
      for (const rawBid of parsed.ownedBottoms) {
        if (
          typeof rawBid === 'string' &&
          VALID_BOTTOM_ID_SET.has(rawBid as BottomId)
        ) {
          bottomSet.add(rawBid as BottomId);
        }
      }
    }

    const headSet = new Set<HeadwearId>(DEFAULT_OWNED_HEADWEAR);
    if (Array.isArray(parsed?.ownedHeadwear)) {
      for (const rawId of parsed.ownedHeadwear) {
        if (
          typeof rawId === 'string' &&
          VALID_HEADWEAR_ID_SET.has(rawId as HeadwearId)
        ) {
          headSet.add(rawId as HeadwearId);
        }
      }
    }

    const backSet = new Set<BackId>(DEFAULT_OWNED_BACKS);
    if (Array.isArray(parsed?.ownedBacks)) {
      for (const rawId of parsed.ownedBacks) {
        if (typeof rawId === 'string' && VALID_BACK_ID_SET.has(rawId as BackId)) {
          backSet.add(rawId as BackId);
        }
      }
    }

    const handSet = new Set<HandId>(DEFAULT_OWNED_HANDS);
    if (Array.isArray(parsed?.ownedHands)) {
      for (const rawId of parsed.ownedHands) {
        if (typeof rawId === 'string' && VALID_HAND_ID_SET.has(rawId as HandId)) {
          handSet.add(rawId as HandId);
        }
      }
    }

    let avatarConfig = fallback.avatarConfig;
    if (parsed?.avatarConfig && typeof parsed.avatarConfig === 'object') {
      avatarConfig = {
        ...DEFAULT_AVATAR_CONFIG,
        ...parsed.avatarConfig,
      };
      if (avatarConfig.hairStyle === 'ba_ba_hair_female') {
        avatarConfig.hairStyle = 'ba_ba_non_la_female';
      }
      if (
        avatarConfig.headwearId !== 'none' &&
        VALID_HEADWEAR_ID_SET.has(avatarConfig.headwearId)
      ) {
        headSet.add(avatarConfig.headwearId);
      }
      if (
        avatarConfig.backId !== 'none' &&
        VALID_BACK_ID_SET.has(avatarConfig.backId)
      ) {
        backSet.add(avatarConfig.backId);
      }
      if (
        avatarConfig.handId !== 'none' &&
        VALID_HAND_ID_SET.has(avatarConfig.handId)
      ) {
        handSet.add(avatarConfig.handId);
      }
    }

    return {
      ownedPresets: Array.from(presetSet),
      ownedHairs: Array.from(hairSet),
      ownedTops: Array.from(topSet),
      ownedBottoms: Array.from(bottomSet),
      ownedHeadwear: Array.from(headSet),
      ownedBacks: Array.from(backSet),
      ownedHands: Array.from(handSet),
      avatarConfig,
    };
  } catch {
    return fallback;
  }
}

function loadSavedXomCuiOrders(initialFarmInventory: FarmInventoryState): {
  villageOrders: DailyVillageOrderState;
  oxcartOrders: OxcartOrdersState;
} {
  const today = getLocalDateKey();
  const fallbackVillage = generateDailyVillageOrder(today);
  const fallbackOxcart = generateInitialOxcartOrders(initialFarmInventory);

  try {
    const raw = localStorage.getItem(STORAGE_KEY_XOM_CUI_ORDERS);
    if (!raw) {
      return { villageOrders: fallbackVillage, oxcartOrders: fallbackOxcart };
    }
    const parsed = JSON.parse(raw);

    let villageOrders = fallbackVillage;
    if (
      parsed?.villageOrders?.dateKey === today &&
      typeof parsed.villageOrders.completed === 'boolean' &&
      Array.isArray(parsed.villageOrders.items) &&
      parsed.villageOrders.items.length > 0
    ) {
      const validItems = parsed.villageOrders.items.filter(
        (it: unknown): it is VillageOrderRequirement => {
          if (!it || typeof it !== 'object') return false;
          const r = it as VillageOrderRequirement;
          if (typeof r.id !== 'string' || typeof r.qty !== 'number' || r.qty <= 0) {
            return false;
          }
          if (r.kind === 'crop') return r.plantId in PLANT_BY_ID;
          if (r.kind === 'produce') return r.produceId in ANIMAL_PRODUCE_BY_ID;
          if (r.kind === 'product') return r.productId in FARM_PRODUCT_BY_ID;
          if (r.kind === 'fish_tier') {
            return r.rarity === 'common' || r.rarity === 'medium';
          }
          return false;
        }
      );
      if (validItems.length === parsed.villageOrders.items.length) {
        villageOrders = {
          dateKey: today,
          completed: parsed.villageOrders.completed,
          items: validItems,
        };
      }
    }

    let oxcartOrders = fallbackOxcart;
    if (
      Array.isArray(parsed?.oxcartOrders?.slips) &&
      parsed.oxcartOrders.slips.length === OXCART_SLIP_COUNT
    ) {
      const validSlips = parsed.oxcartOrders.slips.filter(
        (s: unknown): s is OxcartOrderSlip => {
          if (!s || typeof s !== 'object') return false;
          const candidate = s as Record<string, unknown>;
          if (typeof candidate.id !== 'string') return false;
          if (candidate.kind === 'cooldown') {
            return (
              typeof candidate.readyAt === 'number' &&
              Number.isFinite(candidate.readyAt)
            );
          }
          if (candidate.kind === 'active') {
            if (
              typeof candidate.title !== 'string' ||
              !Array.isArray(candidate.items) ||
              candidate.items.length !== 2
            ) {
              return false;
            }
            return candidate.items.every((req) => {
              if (!req || typeof req !== 'object') return false;
              const r = req as { kind?: string; qty?: number; plantId?: string; produceId?: string; productId?: string };
              if (typeof r.qty !== 'number' || r.qty <= 0) return false;
              if (r.kind === 'crop' && typeof r.plantId === 'string') {
                return r.plantId in PLANT_BY_ID;
              }
              if (r.kind === 'produce' && typeof r.produceId === 'string') {
                return r.produceId in ANIMAL_PRODUCE_BY_ID;
              }
              if (r.kind === 'product' && typeof r.productId === 'string') {
                return r.productId in FARM_PRODUCT_BY_ID;
              }
              return false;
            });
          }
          return false;
        }
      );
      if (validSlips.length === OXCART_SLIP_COUNT) {
        const resolved = resolveReadyOxcartSlips(
          validSlips,
          initialFarmInventory,
          Date.now()
        );
        oxcartOrders = { slips: resolved.slips };
      }
    }

    return { villageOrders, oxcartOrders };
  } catch {
    return { villageOrders: fallbackVillage, oxcartOrders: fallbackOxcart };
  }
}

interface SavedFishingState {
  ownsBambooRod: boolean;
  fishInventory: FishInventoryMap;
  fishingStamina: number;
  fishingStaminaUpdatedAt: number;
}

function loadSavedFishingState(): SavedFishingState {
  const now = Date.now();
  const fallback: SavedFishingState = {
    ownsBambooRod: false,
    fishInventory: createInitialFishInventory(),
    fishingStamina: FISH_STAMINA_MAX,
    fishingStaminaUpdatedAt: now,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FISHING);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.ownsBambooRod === 'boolean') {
      fallback.ownsBambooRod = parsed.ownsBambooRod;
    }
    if (parsed?.fishInventory && typeof parsed.fishInventory === 'object') {
      for (const f of FISH_CATALOG) {
        const val = parsed.fishInventory[f.id];
        if (typeof val === 'number' && val >= 0) {
          fallback.fishInventory[f.id] = Math.floor(val);
        }
      }
    }
    if (
      typeof parsed?.fishingStamina === 'number' &&
      typeof parsed?.fishingStaminaUpdatedAt === 'number'
    ) {
      const regen = resolveRegeneratedFishingStamina(
        parsed.fishingStamina,
        parsed.fishingStaminaUpdatedAt,
        now
      );
      fallback.fishingStamina = regen.energy;
      fallback.fishingStaminaUpdatedAt = regen.updatedAt;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

const EMPTY_STATION_STOCK: FarmStationStock = {
  egg_nest_1: 0,
  egg_nest_2: 0,
  feather_tray: 0,
  meat_freezer: 0,
  milk_fridge: 0,
};

function loadSavedKitchenState(): FarmKitchenState {
  const fallback = createInitialKitchenState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY_KITCHEN);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    const unlockedCount =
      typeof parsed?.unlockedCount === 'number'
        ? Math.max(
            KITCHEN_DEFAULT_UNLOCKED,
            Math.min(KITCHEN_TOTAL_SLOTS, Math.floor(parsed.unlockedCount))
          )
        : KITCHEN_DEFAULT_UNLOCKED;
    const slots: (KitchenSlotJob | null)[] = Array.from(
      { length: KITCHEN_TOTAL_SLOTS },
      (_, i) => {
        const entry = Array.isArray(parsed?.slots) ? parsed.slots[i] : null;
        if (
          entry &&
          typeof entry === 'object' &&
          typeof entry.productId === 'string' &&
          entry.productId in FARM_PRODUCT_BY_ID &&
          typeof entry.startedAt === 'number' &&
          typeof entry.durationMs === 'number'
        ) {
          return entry as KitchenSlotJob;
        }
        return null;
      }
    );
    return { unlockedCount, slots };
  } catch {
    return fallback;
  }
}

function loadSavedFarmInventory(): FarmInventoryState {
  const fallback = createInitialFarmInventory();
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FARM);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (parsed?.crops && typeof parsed.crops === 'object') {
      for (const k of Object.keys(fallback.crops) as PlantId[]) {
        if (typeof parsed.crops[k] === 'number' && parsed.crops[k] >= 0) {
          fallback.crops[k] = parsed.crops[k];
        }
      }
    }
    if (parsed?.produce && typeof parsed.produce === 'object') {
      for (const k of Object.keys(fallback.produce) as AnimalProduceId[]) {
        if (typeof parsed.produce[k] === 'number' && parsed.produce[k] >= 0) {
          fallback.produce[k] = parsed.produce[k];
        }
      }
    }
    if (parsed?.products && typeof parsed.products === 'object') {
      for (const k of Object.keys(fallback.products) as FarmProductId[]) {
        if (typeof parsed.products[k] === 'number' && parsed.products[k] >= 0) {
          fallback.products[k] = parsed.products[k];
        }
      }
    }
    if (parsed?.supplies && typeof parsed.supplies === 'object') {
      for (const k of Object.keys(fallback.supplies) as FarmSupplyId[]) {
        if (typeof parsed.supplies[k] === 'number' && parsed.supplies[k] >= 0) {
          fallback.supplies[k] = parsed.supplies[k];
        }
      }
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function advanceLivestockSimulation(
  prevAnimals: FarmAnimalState[],
  prevStock: FarmStationStock,
  now: number
): {
  animals: FarmAnimalState[];
  stationStock: FarmStationStock;
  changed: boolean;
  deadNotices: string[];
} {
  if (prevAnimals.length === 0) {
    return {
      animals: prevAnimals,
      stationStock: prevStock,
      changed: false,
      deadNotices: [],
    };
  }
  const nextStock: FarmStationStock = { ...prevStock };
  let stockChanged = false;
  let anyAnimalChanged = false;
  const deadNotices: string[] = [];
  const nextAnimals: FarmAnimalState[] = [];

  for (const animal of prevAnimals) {
    const dt = Math.max(0, now - animal.lastTickAt);
    if (dt < 500) {
      nextAnimals.push(animal);
      continue;
    }

    anyAnimalChanged = true;
    const spec = LIVESTOCK_BY_SPECIES[animal.species];
    let stage = animal.stage;
    let maturedAt = animal.maturedAt;
    let growthProgressMs = animal.growthProgressMs;
    let hungerRemainingMs = animal.hungerRemainingMs;
    let starvingElapsedMs = Math.max(0, animal.starvingElapsedMs ?? 0);
    let isSick = animal.isSick;
    let productionProgressMs = animal.productionProgressMs;

    const fedPart = Math.min(dt, Math.max(0, hungerRemainingMs));
    const hungryPart = dt - fedPart;
    hungerRemainingMs = Math.max(0, hungerRemainingMs - dt);

    if (fedPart > 0) {
      starvingElapsedMs = 0;
    }
    if (hungryPart > 0) {
      starvingElapsedMs += hungryPart;
      if (starvingElapsedMs >= ANIMAL_SICK_ON_STARVE_MS) {
        isSick = true;
      }
      if (starvingElapsedMs >= ANIMAL_STARVE_DEATH_MS) {
        const label = stage === 'baby' ? spec.babyName : spec.adultName;
        deadNotices.push(`${label} đã bỏ đi vì bị bỏ đói quá lâu!`);
        continue;
      }
    }

    if (stage === 'baby') {
      // Baby ONLY grows while fed AND healthy
      if (!isSick && fedPart > 0) {
        growthProgressMs += fedPart;
      }

      if (growthProgressMs >= spec.babyGrowMs) {
        stage = 'adult';
        maturedAt = now;
        growthProgressMs = spec.babyGrowMs;
        hungerRemainingMs = spec.adultHungerIntervalMs;
        starvingElapsedMs = 0;
        productionProgressMs = 0;
      }
    } else {
      const adultStartAt = maturedAt ?? animal.purchasedAt;
      if (now - adultStartAt >= spec.lifespanDays * DAY_MS) {
        deadNotices.push(
          `${spec.adultName} đã qua đời vì hết tuổi thọ (không bán kịp hạn)!`
        );
        continue;
      }

      // Adult ONLY produces while fed AND healthy (0% free output when starving/sick)
      if (!isSick && fedPart > 0) {
        productionProgressMs += fedPart;
      }

      while (productionProgressMs >= spec.productIntervalMs) {
        productionProgressMs -= spec.productIntervalMs;
        let targetStation = spec.stationIds[0];
        if (spec.stationIds.length > 1) {
          targetStation = spec.stationIds.reduce((best, sid) =>
            nextStock[sid] < nextStock[best] ? sid : best
          );
        }
        if ((nextStock[targetStation] ?? 0) < MAX_FARM_STATION_STOCK) {
          nextStock[targetStation] = (nextStock[targetStation] ?? 0) + 1;
          stockChanged = true;
        }
      }
    }

    nextAnimals.push({
      ...animal,
      stage,
      maturedAt,
      growthProgressMs,
      hungerRemainingMs,
      starvingElapsedMs,
      isSick,
      productionProgressMs,
      lastTickAt: now,
    });
  }

  return {
    animals: anyAnimalChanged ? nextAnimals : prevAnimals,
    stationStock: stockChanged ? nextStock : prevStock,
    changed: anyAnimalChanged || stockChanged,
    deadNotices,
  };
}

function loadSavedLivestock(): {
  animals: FarmAnimalState[];
  stationStock: FarmStationStock;
  initialDeadNotices: string[];
} {
  const empty = {
    animals: [],
    stationStock: { ...EMPTY_STATION_STOCK },
    initialDeadNotices: [] as string[],
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LIVESTOCK);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    const loadedAnimals: FarmAnimalState[] = Array.isArray(parsed?.animals)
      ? parsed.animals.filter(
          (a: unknown): a is FarmAnimalState =>
            Boolean(
              a &&
                typeof a === 'object' &&
                'id' in a &&
                'species' in a &&
                (a as FarmAnimalState).species in LIVESTOCK_BY_SPECIES
            )
        )
      : [];
    const loadedStock: FarmStationStock = { ...EMPTY_STATION_STOCK };
    if (parsed?.stationStock && typeof parsed.stationStock === 'object') {
      for (const k of Object.keys(EMPTY_STATION_STOCK) as FarmStationId[]) {
        if (typeof parsed.stationStock[k] === 'number' && parsed.stationStock[k] >= 0) {
          loadedStock[k] = Math.min(MAX_FARM_STATION_STOCK, parsed.stationStock[k]);
        }
      }
    }
    const sim = advanceLivestockSimulation(loadedAnimals, loadedStock, Date.now());
    return {
      animals: sim.animals,
      stationStock: sim.stationStock,
      initialDeadNotices: sim.deadNotices,
    };
  } catch {
    return empty;
  }
}

function createEmptyGardenPlants(): (PlantedCropState | null)[] {
  return Array.from({ length: GARDEN_POT_COUNT }, () => null);
}

function loadSavedGardenState(): {
  coins?: number;
  potInventory?: Record<PotId, number>;
  gardenPots?: PotId[];
  gardenPlants?: (PlantedCropState | null)[];
} {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_GARDEN);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    const result: {
      coins?: number;
      potInventory?: Record<PotId, number>;
      gardenPots?: PotId[];
      gardenPlants?: (PlantedCropState | null)[];
    } = {};
    if (typeof parsed.coins === 'number' && parsed.coins >= 0) {
      result.coins = parsed.coins;
    }
    if (parsed.potInventory && typeof parsed.potInventory === 'object') {
      const migratedInv: Record<PotId, number> = { ...EMPTY_POT_INVENTORY };
      for (const [k, v] of Object.entries(parsed.potInventory)) {
        const key = (k === 'hoa_anh_dao' ? 'meo_may_man' : k) as PotId;
        if (key in POT_BY_ID && typeof v === 'number' && v >= 0) {
          migratedInv[key] = (migratedInv[key] ?? 0) + v;
        }
      }
      result.potInventory = migratedInv;
    }
    if (
      Array.isArray(parsed.gardenPots) &&
      parsed.gardenPots.length === GARDEN_POT_COUNT
    ) {
      const normalized = parsed.gardenPots.map((id: string) =>
        id === 'hoa_anh_dao' ? 'meo_may_man' : id
      );
      if (normalized.every((id: string) => id in POT_BY_ID)) {
        result.gardenPots = normalized as PotId[];
      }
    }
    if (
      Array.isArray(parsed.gardenPlants) &&
      parsed.gardenPlants.length === GARDEN_POT_COUNT
    ) {
      result.gardenPlants = parsed.gardenPlants.map((entry: unknown) => {
        if (
          entry &&
          typeof entry === 'object' &&
          'plantId' in entry &&
          'plantedAt' in entry &&
          typeof (entry as PlantedCropState).plantId === 'string' &&
          (entry as PlantedCropState).plantId in PLANT_BY_ID &&
          typeof (entry as PlantedCropState).plantedAt === 'number'
        ) {
          return entry as PlantedCropState;
        }
        return null;
      });
    }
    return result;
  } catch {
    return {};
  }
}

export default function App() {
  const initialSaved = useMemo(() => loadSavedGardenState(), []);
  const initialFashion = useMemo(() => loadSavedFashionState(), []);

  const [config, setConfig] = useState<AvatarConfig>(
    () => initialFashion.avatarConfig
  );
  const [ownedPresets, setOwnedPresets] = useState<string[]>(
    () => initialFashion.ownedPresets
  );
  const [ownedHairs, setOwnedHairs] = useState<HairStyleId[]>(
    () => initialFashion.ownedHairs
  );
  const [ownedTops, setOwnedTops] = useState<TopId[]>(
    () => initialFashion.ownedTops
  );
  const [ownedBottoms, setOwnedBottoms] = useState<BottomId[]>(
    () => initialFashion.ownedBottoms
  );
  const [ownedHeadwear, setOwnedHeadwear] = useState<HeadwearId[]>(
    () => initialFashion.ownedHeadwear
  );
  const [ownedBacks, setOwnedBacks] = useState<BackId[]>(
    () => initialFashion.ownedBacks
  );
  const [ownedHands, setOwnedHands] = useState<HandId[]>(
    () => initialFashion.ownedHands
  );
  const [manualAction, setManualAction] = useState<CharacterAction | null>(
    null
  );
  const [houseThemes] =
    useState<HouseThemeMap>(DEFAULT_HOUSE_THEMES);
  const [activeRoomId, setActiveRoomId] = useState<RoomDef['id']>('living');

  const [phoneOpen, setPhoneOpen] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);

  const [coins, setCoins] = useState<number>(() => initialSaved.coins ?? 150);
  const coinsRef = useRef<number>(coins);
  useEffect(() => {
    coinsRef.current = coins;
  }, [coins]);

  const addCoins = (amount: number) => {
    if (!Number.isFinite(amount) || amount <= 0) return;
    const next = coinsRef.current + Math.round(amount);
    coinsRef.current = next;
    setCoins(next);
  };

  const spendCoins = (amount: number): boolean => {
    if (!Number.isFinite(amount) || amount < 0) return false;
    if (coinsRef.current < amount) return false;
    const next = Math.max(0, coinsRef.current - amount);
    coinsRef.current = next;
    setCoins(next);
    return true;
  };

  const [playerProgress, setPlayerProgress] = useState<PlayerProgressState>(
    () => loadSavedPlayerProgress()
  );
  const playerProgressRef = useRef<PlayerProgressState>(playerProgress);
  useEffect(() => {
    playerProgressRef.current = playerProgress;
  }, [playerProgress]);

  const [levelUpNotice, setLevelUpNotice] = useState<string | null>(null);
  const levelUpTimerRef = useRef<number | null>(null);
  const showLevelUpNotice = (nextLevel: number) => {
    setLevelUpNotice(`Chúc mừng! Bạn đã lên Level ${nextLevel}`);
    if (levelUpTimerRef.current) {
      window.clearTimeout(levelUpTimerRef.current);
    }
    levelUpTimerRef.current = window.setTimeout(() => {
      setLevelUpNotice(null);
    }, 3200);
  };

  const [expBonusNotice, setExpBonusNotice] = useState<string | null>(null);
  const expBonusTimerRef = useRef<number | null>(null);
  const showPotBonusNotice = (message: string) => {
    setExpBonusNotice(message);
    if (expBonusTimerRef.current) {
      window.clearTimeout(expBonusTimerRef.current);
    }
    expBonusTimerRef.current = window.setTimeout(() => {
      setExpBonusNotice(null);
    }, 2400);
  };

  const gainExp = (amount: number) => {
    if (amount <= 0) return;
    const { nextState, levelsGained } = applyExpGain(
      playerProgressRef.current,
      amount
    );
    playerProgressRef.current = nextState;
    setPlayerProgress(nextState);
    if (levelsGained > 0) {
      showLevelUpNotice(nextState.level);
    }
  };

  const handleRedeemCode = (rawCode: string): CodeRedeemResult => {
    const code = normalizeGiftCode(rawCode);
    if (!code) {
      return { ok: false, message: 'Vui lòng nhập mã code.' };
    }
    const entry = findGiftCode(code);
    if (!entry) {
      return { ok: false, message: 'Mã code không hợp lệ hoặc đã hết hạn.' };
    }
    if (playerProgressRef.current.redeemedCodes.includes(entry.code)) {
      return { ok: false, message: 'Bạn đã sử dụng mã code này rồi.' };
    }

    const parts: string[] = [];
    if (entry.coins && entry.coins > 0) {
      addCoins(entry.coins);
      parts.push(`+${entry.coins.toLocaleString()} Xu`);
    }

    if (entry.allOresBonus && entry.allOresBonus > 0) {
      const nextOres: OreInventoryMap = { ...oreInventoryRef.current };
      for (const ore of ORE_CATALOG) {
        nextOres[ore.id] = (nextOres[ore.id] ?? 0) + entry.allOresBonus;
      }
      oreInventoryRef.current = nextOres;
      setOreInventory(nextOres);
      parts.push(`+${entry.allOresBonus} mỗi mảnh quặng`);
    }

    const baseProgress: PlayerProgressState = {
      ...playerProgressRef.current,
      redeemedCodes: [...playerProgressRef.current.redeemedCodes, entry.code],
    };
    const { nextState, levelsGained } = applyExpGain(
      baseProgress,
      entry.exp ?? 0
    );
    playerProgressRef.current = nextState;
    setPlayerProgress(nextState);

    if (entry.exp && entry.exp > 0) {
      parts.push(`+${entry.exp} EXP`);
    }
    if (levelsGained > 0) {
      showLevelUpNotice(nextState.level);
    }

    return {
      ok: true,
      message: `Nhận quà thành công (${entry.label}): ${parts.join(' · ')}`,
    };
  };

  const [coinWarning, setCoinWarning] = useState<string | null>(null);
  const coinWarnTimerRef = useRef<number | null>(null);
  const showCoinWarning = (msg: string) => {
    setCoinWarning(msg);
    if (coinWarnTimerRef.current) {
      window.clearTimeout(coinWarnTimerRef.current);
    }
    coinWarnTimerRef.current = window.setTimeout(() => {
      setCoinWarning(null);
    }, 3200);
  };

  const initialHouse = useMemo(() => loadSavedHouseState(), []);
  const [inventoryCounts, setInventoryCounts] = useState<
    Record<FurnitureItemId, number>
  >(() => initialHouse.inventoryCounts);
  const inventoryCountsRef = useRef<Record<FurnitureItemId, number>>(inventoryCounts);
  useEffect(() => {
    inventoryCountsRef.current = inventoryCounts;
  }, [inventoryCounts]);
  const [placedItems, setPlacedItems] = useState<PlacedFurnitureItem[]>(
    () => initialHouse.placedItems
  );
  const [shopOpen, setShopOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(
    null
  );
  const [sittingInstanceId, setSittingInstanceId] = useState<string | null>(
    null
  );

  // Map Vườn & Tiệm Chậu state
  const [potInventory, setPotInventory] = useState<Record<PotId, number>>(
    () => initialSaved.potInventory ?? { ...EMPTY_POT_INVENTORY }
  );
  const [gardenPots, setGardenPots] = useState<PotId[]>(
    () => initialSaved.gardenPots ?? createInitialGardenPots()
  );
  const gardenPotsRef = useRef<PotId[]>(gardenPots);
  useEffect(() => {
    gardenPotsRef.current = gardenPots;
  }, [gardenPots]);
  const [gardenPlants, setGardenPlants] = useState<(PlantedCropState | null)[]>(
    () => initialSaved.gardenPlants ?? createEmptyGardenPlants()
  );
  const gardenPlantsRef = useRef<(PlantedCropState | null)[]>(gardenPlants);
  useEffect(() => {
    gardenPlantsRef.current = gardenPlants;
  }, [gardenPlants]);

  const [potShopOpen, setPotShopOpen] = useState(false);
  const [forgeOpen, setForgeOpen] = useState(false);
  const [upgradeStallOpen, setUpgradeStallOpen] = useState(false);
  const [mapMenuOpen, setMapMenuOpen] = useState(false);
  const [fishingStallOpen, setFishingStallOpen] = useState(false);
  const [villageOrderOpen, setVillageOrderOpen] = useState(false);
  const [oxcartOrderOpen, setOxcartOrderOpen] = useState(false);
  const [hairSalonOpen, setHairSalonOpen] = useState(false);
  const [boutiqueShopOpen, setBoutiqueShopOpen] = useState(false);
  const [petStationOpen, setPetStationOpen] = useState(false);
  const [toyShopOpen, setToyShopOpen] = useState(false);
  const [showroomOpen, setShowroomOpen] = useState(false);
  const [petsState, setPetsState] = useState<PlayerPetsState>(() =>
    loadSavedPetsState()
  );
  const [upgradeState, setUpgradeState] = useState<PlayerUpgradesState>(
    () => loadSavedUpgradesState()
  );
  const [hoaThanCastTrigger, setHoaThanCastTrigger] = useState<{
    seq: number;
    tier: 1 | 2 | 3;
  } | null>(null);
  const hoaThanCastSeqRef = useRef<number>(0);
  const [hoaThanSpiritFlyTrigger, setHoaThanSpiritFlyTrigger] = useState<{
    seq: number;
  } | null>(null);
  const hoaThanSpiritFlySeqRef = useRef<number>(0);
  const initialFishing = useMemo(() => loadSavedFishingState(), []);
  const [ownsBambooRod, setOwnsBambooRod] = useState<boolean>(
    () => initialFishing.ownsBambooRod
  );
  const [fishInventory, setFishInventory] = useState<FishInventoryMap>(
    () => initialFishing.fishInventory
  );
  const fishInventoryRef = useRef<FishInventoryMap>(fishInventory);
  useEffect(() => {
    fishInventoryRef.current = fishInventory;
  }, [fishInventory]);
  const [fishingStaminaState, setFishingStaminaState] = useState<{
    stamina: number;
    updatedAt: number;
  }>(() => ({
    stamina: initialFishing.fishingStamina,
    updatedAt: initialFishing.fishingStaminaUpdatedAt,
  }));
  const savedHandBeforeRodRef = useRef<AvatarConfig['handId']>('none');

  const initialMining = useMemo(() => loadSavedMiningState(), []);
  const [ownsPickaxe, setOwnsPickaxe] = useState<boolean>(
    () => initialMining.ownsPickaxe
  );
  const [pickaxeDurability, setPickaxeDurability] = useState<number>(
    () => initialMining.pickaxeDurability
  );
  const pickaxeDurabilityRef = useRef<number>(pickaxeDurability);
  useEffect(() => {
    pickaxeDurabilityRef.current = pickaxeDurability;
  }, [pickaxeDurability]);
  const [oreInventory, setOreInventory] = useState<OreInventoryMap>(
    () => initialMining.oreInventory
  );
  const oreInventoryRef = useRef<OreInventoryMap>(oreInventory);
  useEffect(() => {
    oreInventoryRef.current = oreInventory;
  }, [oreInventory]);
  const [jewelryInventory, setJewelryInventory] = useState<JewelryInventoryMap>(
    () => initialMining.jewelryInventory
  );
  const jewelryInventoryRef = useRef<JewelryInventoryMap>(jewelryInventory);
  useEffect(() => {
    jewelryInventoryRef.current = jewelryInventory;
  }, [jewelryInventory]);

  const [farmInventory, setFarmInventory] = useState<FarmInventoryState>(() =>
    loadSavedFarmInventory()
  );
  const farmInventoryRef = useRef<FarmInventoryState>(farmInventory);
  useEffect(() => {
    farmInventoryRef.current = farmInventory;
  }, [farmInventory]);
  const initialOrders = useMemo(
    () => loadSavedXomCuiOrders(farmInventory),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const [villageOrders, setVillageOrders] = useState<DailyVillageOrderState>(
    () => initialOrders.villageOrders
  );
  const [oxcartOrders, setOxcartOrders] = useState<OxcartOrdersState>(
    () => initialOrders.oxcartOrders
  );
  const [kitchenState, setKitchenState] = useState<FarmKitchenState>(() =>
    loadSavedKitchenState()
  );
  const kitchenStateRef = useRef<FarmKitchenState>(kitchenState);
  useEffect(() => {
    kitchenStateRef.current = kitchenState;
  }, [kitchenState]);
  const [kitchenTickNow, setKitchenTickNow] = useState(() => Date.now());
  const initialLivestock = useMemo(() => loadSavedLivestock(), []);
  const [farmAnimals, setFarmAnimals] = useState<FarmAnimalState[]>(
    () => initialLivestock.animals
  );
  const farmAnimalsRef = useRef<FarmAnimalState[]>(farmAnimals);
  useEffect(() => {
    farmAnimalsRef.current = farmAnimals;
  }, [farmAnimals]);
  const [farmStationStock, setFarmStationStock] = useState<FarmStationStock>(
    () => initialLivestock.stationStock
  );
  const farmStationStockRef = useRef<FarmStationStock>(farmStationStock);
  useEffect(() => {
    farmStationStockRef.current = farmStationStock;
  }, [farmStationStock]);

  useEffect(() => {
    if (initialLivestock.initialDeadNotices.length > 0) {
      showCoinWarning(initialLivestock.initialDeadNotices[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [activeAnimalId, setActiveAnimalId] = useState<string | null>(null);
  const [feedEvent, setFeedEvent] = useState<FarmFeedEvent | null>(null);
  const [activeFarmBuilding, setActiveFarmBuilding] =
    useState<FarmBuildingId | null>(null);
  const [activeGardenSlot, setActiveGardenSlot] = useState<
    (ActiveGardenSlotAction & { anchorX: number; anchorY: number }) | null
  >(null);
  const [dragTool, setDragTool] = useState<GardenDragTool | null>(null);
  const dragToolRef = useRef<GardenDragTool | null>(null);

  const [restaurantState, setRestaurantState] = useState<RestaurantSavedState>(() =>
    loadSavedRestaurantState()
  );
  const restaurantStateRef = useRef<RestaurantSavedState>(restaurantState);
  useEffect(() => {
    restaurantStateRef.current = restaurantState;
  }, [restaurantState]);

  const [acceptedRestaurantOrders, setAcceptedRestaurantOrders] = useState<
    ActiveRestaurantOrder[]
  >([]);
  const [deliveringRestaurantOrder, setDeliveringRestaurantOrder] =
    useState<ActiveRestaurantOrder | null>(null);
  const [cookingPanelOpen, setCookingPanelOpen] = useState(false);
  const [cookingPreferredOrderId, setCookingPreferredOrderId] = useState<
    string | null
  >(null);
  const [restaurantDecorOpen, setRestaurantDecorOpen] = useState(false);
  const [restaurantDecorEditMode, setRestaurantDecorEditMode] = useState(false);
  const [selectedRestaurantDecorId, setSelectedRestaurantDecorId] = useState<
    string | null
  >(null);

  const [activeMap, setActiveMap] = useState<
    'xom_cui' | 'garden' | 'desert' | 'house' | 'sanrio_store' | 'restaurant'
  >('xom_cui');
  const [xomCuiSpawn, setXomCuiSpawn] = useState<Point2D | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [isPortrait, setIsPortrait] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_RESTAURANT,
        JSON.stringify(restaurantState)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [restaurantState]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_GARDEN,
        JSON.stringify({ coins, potInventory, gardenPots, gardenPlants })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [coins, potInventory, gardenPots, gardenPlants]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_HOUSE,
        JSON.stringify({ inventoryCounts, placedItems })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [inventoryCounts, placedItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_FARM, JSON.stringify(farmInventory));
    } catch {
      // Ignore storage quota errors
    }
  }, [farmInventory]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_LIVESTOCK,
        JSON.stringify({
          animals: farmAnimals,
          stationStock: farmStationStock,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [farmAnimals, farmStationStock]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_KITCHEN, JSON.stringify(kitchenState));
    } catch {
      // Ignore storage quota errors
    }
  }, [kitchenState]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_FISHING,
        JSON.stringify({
          ownsBambooRod,
          fishInventory,
          fishingStamina: fishingStaminaState.stamina,
          fishingStaminaUpdatedAt: fishingStaminaState.updatedAt,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [ownsBambooRod, fishInventory, fishingStaminaState]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_XOM_CUI_ORDERS,
        JSON.stringify({ villageOrders, oxcartOrders })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [villageOrders, oxcartOrders]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_FASHION,
        JSON.stringify({
          ownedPresets,
          ownedHairs,
          ownedTops,
          ownedBottoms,
          ownedHeadwear,
          ownedBacks,
          ownedHands,
          avatarConfig: config,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    ownedPresets,
    ownedHairs,
    ownedTops,
    ownedBottoms,
    ownedHeadwear,
    ownedBacks,
    ownedHands,
    config,
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_PROGRESS,
        JSON.stringify(playerProgress)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [playerProgress]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_MINING,
        JSON.stringify({
          ownsPickaxe,
          pickaxeDurability,
          oreInventory,
          jewelryInventory,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [ownsPickaxe, pickaxeDurability, oreInventory, jewelryInventory]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_UPGRADES, JSON.stringify(upgradeState));
    } catch {
      // Ignore storage quota errors
    }
  }, [upgradeState]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PETS, JSON.stringify(petsState));
    } catch {
      // Ignore storage quota errors
    }
  }, [petsState]);

  // Automatic daily reset at 00:00 local midnight for "Đơn hàng Thị Trấn"
  useEffect(() => {
    const checkMidnightReset = () => {
      const today = getLocalDateKey();
      setVillageOrders((prev) =>
        prev.dateKey === today ? prev : generateDailyVillageOrder(today)
      );
    };
    checkMidnightReset();
    const timer = window.setInterval(checkMidnightReset, 10_000);
    return () => window.clearInterval(timer);
  }, []);

  // Automatic 30-minute respawn for deleted "Đơn hàng Xe bò" slips
  const hasOxcartCooldown = oxcartOrders.slips.some(
    (s) => s.kind === 'cooldown'
  );
  useEffect(() => {
    if (!hasOxcartCooldown) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setOxcartOrders((prev) => {
        const res = resolveReadyOxcartSlips(prev.slips, farmInventory, now);
        return res.changed ? { slips: res.slips } : prev;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasOxcartCooldown, farmInventory]);

  // Passive fishing stamina regeneration (1 stamina / 35s)
  useEffect(() => {
    if (!ownsBambooRod || fishingStaminaState.stamina >= FISH_STAMINA_MAX) return;
    const id = window.setInterval(() => {
      const now = Date.now();
      setFishingStaminaState((prev) => {
        if (prev.stamina >= FISH_STAMINA_MAX) return prev;
        const regen = resolveRegeneratedFishingStamina(
          prev.stamina,
          prev.updatedAt,
          now
        );
        if (regen.energy === prev.stamina && regen.updatedAt === prev.updatedAt) {
          return prev;
        }
        return { stamina: regen.energy, updatedAt: regen.updatedAt };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [ownsBambooRod, fishingStaminaState.stamina]);

  const hasCookingKitchenSlot = kitchenState.slots.some((s) => s !== null);
  useEffect(() => {
    if (!hasCookingKitchenSlot) return;
    setKitchenTickNow(Date.now());
    const id = window.setInterval(() => setKitchenTickNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [hasCookingKitchenSlot]);

  const kitchenReadyCount = useMemo(() => {
    let count = 0;
    for (let i = 0; i < kitchenState.unlockedCount; i++) {
      const job = kitchenState.slots[i];
      if (job && kitchenTickNow >= job.startedAt + job.durationMs) {
        count++;
      }
    }
    return count;
  }, [kitchenState, kitchenTickNow]);

  // Real-time livestock growth, hunger, sickness, death & station production loop
  useEffect(() => {
    if (farmAnimals.length === 0) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      const res = advanceLivestockSimulation(
        farmAnimalsRef.current,
        farmStationStockRef.current,
        now
      );
      if (res.changed) {
        farmAnimalsRef.current = res.animals;
        setFarmAnimals(res.animals);
      }
      if (res.stationStock !== farmStationStockRef.current) {
        farmStationStockRef.current = res.stationStock;
        setFarmStationStock(res.stationStock);
      }
      if (res.deadNotices.length > 0) {
        showCoinWarning(res.deadNotices[0]);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [farmAnimals.length]);

  const handleSwitchMap = (
    nextMap:
      | 'xom_cui'
      | 'garden'
      | 'desert'
      | 'house'
      | 'sanrio_store'
      | 'restaurant'
  ) => {
    setMapMenuOpen(false);
    if (nextMap === activeMap) return;
    if (
      nextMap === 'xom_cui' &&
      activeMap !== 'sanrio_store' &&
      activeMap !== 'restaurant'
    ) {
      setXomCuiSpawn(null);
    }
    setActiveMap(nextMap);
    setBagOpen(false);
    setShopOpen(false);
    setPotShopOpen(false);
    setForgeOpen(false);
    setUpgradeStallOpen(false);
    setFishingStallOpen(false);
    setVillageOrderOpen(false);
    setOxcartOrderOpen(false);
    setHairSalonOpen(false);
    setBoutiqueShopOpen(false);
    setPetStationOpen(false);
    setToyShopOpen(false);
    setShowroomOpen(false);
    setCookingPanelOpen(false);
    setRestaurantDecorOpen(false);
    setRestaurantDecorEditMode(false);
    setSelectedRestaurantDecorId(null);
    setDeliveringRestaurantOrder(null);
    setActiveFarmBuilding(null);
    setActiveAnimalId(null);
    setActiveGardenSlot(null);
    dragToolRef.current = null;
    setDragTool(null);
    setIsEditMode(false);
    setSelectedInstanceId(null);
    setSittingInstanceId(null);
    setManualAction(null);
    setHoaThanCastTrigger(null);
    setHoaThanSpiritFlyTrigger(null);
    setZoom((z) => Math.max(1, Math.min(2.5, z)));
  };

  useEffect(() => {
    const checkOrientation = () => {
      const ua = navigator.userAgent || '';
      const isIpadOrTablet =
        /iPad|Tablet/i.test(ua) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setIsPortrait(!isIpadOrTablet && vh > vw && vw < 600);
    };
    const onOrientation = () => {
      checkOrientation();
      window.setTimeout(checkOrientation, 120);
    };
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', onOrientation);
    window.visualViewport?.addEventListener('resize', checkOrientation);
    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', onOrientation);
      window.visualViewport?.removeEventListener('resize', checkOrientation);
    };
  }, []);

  const placedCounts = useMemo(() => {
    const counts: Record<FurnitureItemId, number> = { ...EMPTY_INVENTORY };
    for (const item of placedItems) {
      counts[item.itemId] = (counts[item.itemId] ?? 0) + 1;
    }
    return counts;
  }, [placedItems]);

  // Apply placed paint buckets dynamically over base houseThemes
  const effectiveHouseThemes = useMemo<HouseThemeMap>(() => {
    const next: HouseThemeMap = {};
    for (const [rid, style] of Object.entries(houseThemes)) {
      next[rid] = { ...style, wallPattern: undefined, floorPattern: undefined };
    }
    for (const item of placedItems) {
      if (!next[item.roomId]) continue;
      const floorPat = FLOOR_PAINT_PATTERN_MAP[item.itemId];
      if (floorPat) {
        next[item.roomId] = {
          ...next[item.roomId],
          floorPattern: floorPat,
        };
      }
      const wallPat = WALL_PAINT_PATTERN_MAP[item.itemId];
      if (wallPat) {
        next[item.roomId] = {
          ...next[item.roomId],
          wallPattern: wallPat,
        };
      }
    }
    return next;
  }, [houseThemes, placedItems]);

  const isHoaThanEquipped =
    upgradeState.equippedUpgradeId === 'hoa_than_scepter' &&
    upgradeState.hoaThanLevel > 0;

  const effectiveConfig = useMemo<AvatarConfig>(() => {
    if (!isHoaThanEquipped) return config;
    return {
      ...config,
      handId:
        upgradeState.hoaThanLevel >= 3
          ? 'hoa_than_lv3'
          : upgradeState.hoaThanLevel === 2
            ? 'hoa_than_lv2'
            : 'hoa_than_lv1',
    };
  }, [config, isHoaThanEquipped, upgradeState.hoaThanLevel]);

  const handlePhoneUpdateConfig = (
    updater: (prev: AvatarConfig) => AvatarConfig
  ) => {
    const probed = updater(effectiveConfig);
    if (isHoaThanEquipped && probed.handId !== effectiveConfig.handId) {
      setUpgradeState((u) =>
        u.equippedUpgradeId ? { ...u, equippedUpgradeId: null } : u
      );
    }
    setConfig((prev) => updater(prev));
  };

  const handleSelectAction = (act: CharacterAction) => {
    setSittingInstanceId(null);
    setIsEditMode(false);
    setSelectedInstanceId(null);
    setManualAction((prev) => (prev === act ? null : act));
  };

  const handleCastHoaThan = () => {
    if (!isHoaThanEquipped) return;
    unlockMiningAudio();
    const tier: 1 | 2 | 3 =
      upgradeState.hoaThanLevel >= 3
        ? 3
        : upgradeState.hoaThanLevel === 2
          ? 2
          : 1;
    if (tier >= 2) {
      playHoaThanChargeSound();
    } else {
      playHoaThanSwingSound();
    }
    setSittingInstanceId(null);
    setIsEditMode(false);
    setSelectedInstanceId(null);
    setManualAction(null);
    hoaThanCastSeqRef.current += 1;
    setHoaThanCastTrigger({
      seq: hoaThanCastSeqRef.current,
      tier,
    });
  };

  const handleCastSpiritFly = () => {
    if (!isHoaThanEquipped || upgradeState.hoaThanLevel < 3) return;
    unlockMiningAudio();
    playHoaThanSpiritFlySound();
    setSittingInstanceId(null);
    setIsEditMode(false);
    setSelectedInstanceId(null);
    setManualAction(null);
    hoaThanSpiritFlySeqRef.current += 1;
    setHoaThanSpiritFlyTrigger({
      seq: hoaThanSpiritFlySeqRef.current,
    });
  };

  const handleToggleHoaThanEquip = () => {
    if (upgradeState.hoaThanLevel <= 0) return;
    setUpgradeState((prev) => ({
      ...prev,
      equippedUpgradeId:
        prev.equippedUpgradeId === 'hoa_than_scepter'
          ? null
          : 'hoa_than_scepter',
    }));
  };

  const handleBuyPet = (petId: PetId) => {
    if (petsState.ownedPets.includes(petId)) return;
    const pet = PET_BY_ID[petId];
    if (!pet) return;
    if (!spendCoins(pet.priceCoins)) {
      showCoinWarning(
        `Hết xu! Cần ${pet.priceCoins.toLocaleString()} Xu để nhận nuôi ${pet.name}.`
      );
      return;
    }
    setPetsState((prev) => ({
      ownedPets: prev.ownedPets.includes(petId)
        ? prev.ownedPets
        : [...prev.ownedPets, petId],
      equippedPetId: petId,
    }));
    playUpgradeSuccessSound();
  };

  const handleToggleEquipPet = (petId: PetId) => {
    setPetsState((prev) => {
      if (!prev.ownedPets.includes(petId)) return prev;
      return {
        ...prev,
        equippedPetId: prev.equippedPetId === petId ? null : petId,
      };
    });
  };

  const handleBuyHoaThanLevel1 = () => {
    if (upgradeState.hoaThanLevel >= 1) return;
    const tier1 = getScepterTierSpec(1);
    if (
      !canAffordUpgradeTier(
        tier1,
        coinsRef.current,
        oreInventoryRef.current
      )
    ) {
      return;
    }
    if (!spendCoins(tier1.coins)) return;

    const nextOres: OreInventoryMap = { ...oreInventoryRef.current };
    for (const req of tier1.ingredients) {
      nextOres[req.oreId] = Math.max(0, (nextOres[req.oreId] ?? 0) - req.qty);
    }
    oreInventoryRef.current = nextOres;
    setOreInventory(nextOres);

    setUpgradeState({
      hoaThanLevel: 1,
      equippedUpgradeId: 'hoa_than_scepter',
    });
    playUpgradeSuccessSound();
  };

  const handleUpgradeHoaThanLevel2 = () => {
    if (upgradeState.hoaThanLevel !== 1) return;
    const tier2 = getScepterTierSpec(2);
    if (
      !canAffordUpgradeTier(
        tier2,
        coinsRef.current,
        oreInventoryRef.current
      )
    ) {
      return;
    }
    if (!spendCoins(tier2.coins)) return;

    const nextOres: OreInventoryMap = { ...oreInventoryRef.current };
    for (const req of tier2.ingredients) {
      nextOres[req.oreId] = Math.max(0, (nextOres[req.oreId] ?? 0) - req.qty);
    }
    oreInventoryRef.current = nextOres;
    setOreInventory(nextOres);

    setUpgradeState({
      hoaThanLevel: 2,
      equippedUpgradeId: 'hoa_than_scepter',
    });
    playUpgradeSuccessSound();
  };

  const handleUpgradeHoaThanLevel3 = () => {
    if (upgradeState.hoaThanLevel !== 2) return;
    const tier3 = getScepterTierSpec(3);
    if (
      !canAffordUpgradeTier(
        tier3,
        coinsRef.current,
        oreInventoryRef.current
      )
    ) {
      return;
    }
    if (!spendCoins(tier3.coins)) return;

    const nextOres: OreInventoryMap = { ...oreInventoryRef.current };
    for (const req of tier3.ingredients) {
      nextOres[req.oreId] = Math.max(0, (nextOres[req.oreId] ?? 0) - req.qty);
    }
    oreInventoryRef.current = nextOres;
    setOreInventory(nextOres);

    setUpgradeState({
      hoaThanLevel: 3,
      equippedUpgradeId: 'hoa_than_scepter',
    });
    playUpgradeSuccessSound();
  };

  const handleBuyItem = (itemId: FurnitureItemId) => {
    const meta = FURNITURE_CATALOG.find((c) => c.id === itemId);
    if (!meta) return;
    const isPaint =
      meta.category === 'floor_paint' || meta.category === 'wall_paint';
    if (isPaint && (inventoryCountsRef.current[itemId] ?? 0) >= 5) return;
    if (!spendCoins(meta.price)) return;

    const nextInv = {
      ...inventoryCountsRef.current,
      [itemId]: (inventoryCountsRef.current[itemId] ?? 0) + 1,
    };
    inventoryCountsRef.current = nextInv;
    setInventoryCounts(nextInv);
  };

  const handleBuyPot = (potId: PotId) => {
    const potMeta = POT_BY_ID[potId];
    if (!potMeta) return;
    if (!spendCoins(potMeta.price)) return;
    setPotInventory((prev) => ({
      ...prev,
      [potId]: (prev[potId] ?? 0) + 1,
    }));
  };

  const handleBuySetBundle = (bundle: FashionSetBundle) => {
    if (ownedPresets.includes(bundle.presetId)) return;
    if (!spendCoins(bundle.price)) {
      showCoinWarning(
        `Hết xu! Cần ${bundle.price} Xu để may ${bundle.label}.`
      );
      return;
    }
    setOwnedPresets((prev) =>
      prev.includes(bundle.presetId) ? prev : [...prev, bundle.presetId]
    );
    const bundledHair = bundle.apply.hairStyle;
    if (bundledHair) {
      setOwnedHairs((prev) =>
        prev.includes(bundledHair) ? prev : [...prev, bundledHair]
      );
    }
    setConfig((prev) => ({ ...prev, ...bundle.apply }));
  };

  const handleEquipSetBundle = (bundle: FashionSetBundle) => {
    if (!ownedPresets.includes(bundle.presetId)) return;
    setConfig((prev) => ({ ...prev, ...bundle.apply }));
  };

  const handleBuyHair = (item: HairSalonItem) => {
    if (ownedHairs.includes(item.id)) return;
    if (!spendCoins(item.price)) {
      showCoinWarning(
        `Hết xu! Cần ${item.price} Xu để cắt tóc ${item.label}.`
      );
      return;
    }
    setOwnedHairs((prev) =>
      prev.includes(item.id) ? prev : [...prev, item.id]
    );
    setConfig((prev) => ({ ...prev, hairStyle: item.id }));
  };

  const handleEquipHair = (hairId: HairStyleId) => {
    const unlocked = getUnlockedFashionParts(
      ownedPresets,
      ownedHairs,
      ownedTops,
      ownedBottoms
    );
    if (!unlocked.ownedHairSet.has(hairId)) return;
    setConfig((prev) => ({ ...prev, hairStyle: hairId }));
  };

  const handleBuyCasualTop = (item: BoutiqueSingleTopItem) => {
    if (ownedTops.includes(item.id)) return;
    if (!spendCoins(item.price)) {
      showCoinWarning(
        `Hết xu! Cần ${item.price} Xu để mua ${item.label}.`
      );
      return;
    }
    setOwnedTops((prev) =>
      prev.includes(item.id) ? prev : [...prev, item.id]
    );
    setConfig((prev) => ({ ...prev, topId: item.id, setId: 'none' }));
  };

  const handleEquipCasualTop = (topId: TopId) => {
    const unlocked = getUnlockedFashionParts(
      ownedPresets,
      ownedHairs,
      ownedTops,
      ownedBottoms
    );
    if (!unlocked.ownedTopIds.has(topId)) return;
    setConfig((prev) => ({ ...prev, topId, setId: 'none' }));
  };

  const handleBuyCasualBottom = (item: BoutiqueSingleBottomItem) => {
    if (ownedBottoms.includes(item.id)) return;
    if (!spendCoins(item.price)) {
      showCoinWarning(
        `Hết xu! Cần ${item.price} Xu để mua ${item.label}.`
      );
      return;
    }
    setOwnedBottoms((prev) =>
      prev.includes(item.id) ? prev : [...prev, item.id]
    );
    setConfig((prev) => ({ ...prev, bottomId: item.id, setId: 'none' }));
  };

  const handleEquipCasualBottom = (bottomId: BottomId) => {
    const unlocked = getUnlockedFashionParts(
      ownedPresets,
      ownedHairs,
      ownedTops,
      ownedBottoms
    );
    if (!unlocked.ownedBottomIds.has(bottomId)) return;
    setConfig((prev) => ({ ...prev, bottomId, setId: 'none' }));
  };

  const handleBuyToyAccessory = (item: ToyShopItem) => {
    if (item.category === 'hand') {
      const hid = item.itemId as HandId;
      if (ownedHands.includes(hid)) return;
      if (!spendCoins(item.price)) {
        showCoinWarning(
          `Hết xu! Cần ${item.price.toLocaleString()} Xu để mua ${item.label}.`
        );
        return;
      }
      setOwnedHands((prev) => (prev.includes(hid) ? prev : [...prev, hid]));
      if (isHoaThanEquipped) {
        setUpgradeState((u) =>
          u.equippedUpgradeId ? { ...u, equippedUpgradeId: null } : u
        );
      }
      setConfig((prev) => ({ ...prev, handId: hid }));
      return;
    }

    if (item.category === 'back') {
      const bid = item.itemId as BackId;
      if (ownedBacks.includes(bid)) return;
      if (!spendCoins(item.price)) {
        showCoinWarning(
          `Hết xu! Cần ${item.price.toLocaleString()} Xu để mua ${item.label}.`
        );
        return;
      }
      setOwnedBacks((prev) => (prev.includes(bid) ? prev : [...prev, bid]));
      setConfig((prev) => ({ ...prev, backId: bid }));
      return;
    }

    const headId = item.itemId as HeadwearId;
    if (ownedHeadwear.includes(headId)) return;
    if (!spendCoins(item.price)) {
      showCoinWarning(
        `Hết xu! Cần ${item.price.toLocaleString()} Xu để mua ${item.label}.`
      );
      return;
    }
    setOwnedHeadwear((prev) =>
      prev.includes(headId) ? prev : [...prev, headId]
    );
    setConfig((prev) => ({ ...prev, headwearId: headId }));
  };

  const handleEquipToyAccessory = (item: ToyShopItem) => {
    const unlocked = getUnlockedFashionParts(
      ownedPresets,
      ownedHairs,
      ownedTops,
      ownedBottoms,
      ownedHeadwear,
      ownedBacks,
      ownedHands
    );
    if (item.category === 'hand') {
      const hid = item.itemId as HandId;
      if (!unlocked.ownedHandIds.has(hid)) return;
      if (isHoaThanEquipped) {
        setUpgradeState((u) =>
          u.equippedUpgradeId ? { ...u, equippedUpgradeId: null } : u
        );
      }
      setConfig((prev) => ({ ...prev, handId: hid }));
      return;
    }
    if (item.category === 'back') {
      const bid = item.itemId as BackId;
      if (!unlocked.ownedBackIds.has(bid)) return;
      setConfig((prev) => ({ ...prev, backId: bid }));
      return;
    }
    const headId = item.itemId as HeadwearId;
    if (!unlocked.ownedHeadwearIds.has(headId)) return;
    setConfig((prev) => ({ ...prev, headwearId: headId }));
  };

  const handleToggleBambooRod = () => {
    if (!ownsBambooRod) return;
    if (isHoaThanEquipped) {
      setUpgradeState((u) => ({ ...u, equippedUpgradeId: null }));
      setConfig((prev) => ({ ...prev, handId: 'bamboo_rod' }));
      return;
    }
    setConfig((prev) => {
      if (prev.handId === 'bamboo_rod') {
        const restore =
          savedHandBeforeRodRef.current !== 'bamboo_rod' &&
          savedHandBeforeRodRef.current !== 'wooden_pickaxe'
            ? savedHandBeforeRodRef.current
            : 'none';
        savedHandBeforeRodRef.current = 'none';
        return { ...prev, handId: restore };
      }
      if (prev.handId !== 'wooden_pickaxe') {
        savedHandBeforeRodRef.current = prev.handId;
      }
      return { ...prev, handId: 'bamboo_rod' };
    });
  };

  const handleBuyBambooRod = () => {
    if (ownsBambooRod) return;
    if (!spendCoins(BAMBOO_ROD_ITEM.price)) {
      showCoinWarning(
        `Hết xu! Cần ${BAMBOO_ROD_ITEM.price} Xu để mua ${BAMBOO_ROD_ITEM.name}.`
      );
      return;
    }
    setOwnsBambooRod(true);
    setUpgradeState((u) =>
      u.equippedUpgradeId ? { ...u, equippedUpgradeId: null } : u
    );
    setConfig((prev) => {
      if (prev.handId !== 'bamboo_rod' && prev.handId !== 'wooden_pickaxe') {
        savedHandBeforeRodRef.current = prev.handId;
      }
      return { ...prev, handId: 'bamboo_rod' };
    });
  };

  const handleTogglePickaxe = () => {
    if (!ownsPickaxe) return;
    if (isHoaThanEquipped) {
      setUpgradeState((u) => ({ ...u, equippedUpgradeId: null }));
      setConfig((prev) => ({ ...prev, handId: 'wooden_pickaxe' }));
      return;
    }
    setConfig((prev) => {
      if (prev.handId === 'wooden_pickaxe') {
        const restore =
          savedHandBeforeRodRef.current !== 'bamboo_rod' &&
          savedHandBeforeRodRef.current !== 'wooden_pickaxe'
            ? savedHandBeforeRodRef.current
            : 'none';
        savedHandBeforeRodRef.current = 'none';
        return { ...prev, handId: restore };
      }
      if (prev.handId !== 'bamboo_rod') {
        savedHandBeforeRodRef.current = prev.handId;
      }
      return { ...prev, handId: 'wooden_pickaxe' };
    });
  };

  const handleEquipPickaxe = () => {
    if (!ownsPickaxe) return;
    setUpgradeState((u) =>
      u.equippedUpgradeId ? { ...u, equippedUpgradeId: null } : u
    );
    setConfig((prev) => {
      if (prev.handId === 'wooden_pickaxe') return prev;
      if (prev.handId !== 'bamboo_rod') {
        savedHandBeforeRodRef.current = prev.handId;
      }
      return { ...prev, handId: 'wooden_pickaxe' };
    });
  };

  const handleBuyPickaxe = () => {
    if (ownsPickaxe) return;
    if (!spendCoins(WOODEN_PICKAXE_ITEM.price)) {
      showCoinWarning(
        `Hết xu! Cần ${WOODEN_PICKAXE_ITEM.price} Xu để mua ${WOODEN_PICKAXE_ITEM.name}.`
      );
      return;
    }
    setOwnsPickaxe(true);
    pickaxeDurabilityRef.current = PICKAXE_MAX_DURABILITY;
    setPickaxeDurability(PICKAXE_MAX_DURABILITY);
    playForgeHammerSound();
    setUpgradeState((u) =>
      u.equippedUpgradeId ? { ...u, equippedUpgradeId: null } : u
    );
    setConfig((prev) => {
      if (prev.handId !== 'bamboo_rod' && prev.handId !== 'wooden_pickaxe') {
        savedHandBeforeRodRef.current = prev.handId;
      }
      return { ...prev, handId: 'wooden_pickaxe' };
    });
  };

  const handleRepairPickaxe = (): boolean => {
    if (!ownsPickaxe) return false;
    const cost = getPickaxeRepairCost(pickaxeDurabilityRef.current);
    if (cost <= 0) return true;
    if (!spendCoins(cost)) {
      showCoinWarning(`Hết xu! Cần ${cost} Xu để sửa Cuốc Gỗ.`);
      return false;
    }
    pickaxeDurabilityRef.current = PICKAXE_MAX_DURABILITY;
    setPickaxeDurability(PICKAXE_MAX_DURABILITY);
    playForgeHammerSound();
    return true;
  };

  const handleMineOreSuccess = (
    affinity?: OreId
  ): { ore: OreMeta; durabilityAfter: number } | null => {
    if (!ownsPickaxe || pickaxeDurabilityRef.current <= 0) return null;
    const nextDur = Math.max(0, pickaxeDurabilityRef.current - 1);
    pickaxeDurabilityRef.current = nextDur;
    setPickaxeDurability(nextDur);

    const ore = pickRandomOreShard(affinity);
    const nextOres: OreInventoryMap = {
      ...oreInventoryRef.current,
      [ore.id]: (oreInventoryRef.current[ore.id] ?? 0) + 1,
    };
    oreInventoryRef.current = nextOres;
    setOreInventory(nextOres);

    if (ore.rarity === 'mythic') {
      gainExp(3);
    } else if (ore.rarity === 'rare') {
      gainExp(1);
    }
    return { ore, durabilityAfter: nextDur };
  };

  const handleForgeJewelry = (jewelry: JewelryMeta) => {
    if (!canForgeJewelry(jewelry, oreInventoryRef.current)) return;
    const nextOres: OreInventoryMap = { ...oreInventoryRef.current };
    for (const ing of jewelry.ingredients) {
      nextOres[ing.oreId] = Math.max(0, (nextOres[ing.oreId] ?? 0) - ing.qty);
    }
    oreInventoryRef.current = nextOres;
    setOreInventory(nextOres);
    const nextJewelry: JewelryInventoryMap = {
      ...jewelryInventoryRef.current,
      [jewelry.id]: (jewelryInventoryRef.current[jewelry.id] ?? 0) + 1,
    };
    jewelryInventoryRef.current = nextJewelry;
    setJewelryInventory(nextJewelry);
    playForgeHammerSound();
    gainExp(jewelry.expReward);
  };

  const handleSellJewelrySelection = (
    selection: Partial<Record<JewelryId, number>>
  ) => {
    let earned = 0;
    const next = { ...jewelryInventoryRef.current };
    for (const [idStr, reqQty] of Object.entries(selection)) {
      const id = idStr as JewelryId;
      const meta = JEWELRY_BY_ID[id];
      if (!meta || typeof reqQty !== 'number' || reqQty <= 0) continue;
      const avail = next[id] ?? 0;
      const qty = Math.min(avail, Math.floor(reqQty));
      if (qty > 0) {
        next[id] = avail - qty;
        earned += qty * meta.sellPrice;
      }
    }
    if (earned <= 0) return;
    jewelryInventoryRef.current = next;
    setJewelryInventory(next);
    addCoins(earned);
  };

  const handleSpendFishingStamina = () => {
    const now = Date.now();
    setFishingStaminaState((prev) => {
      const regen = resolveRegeneratedFishingStamina(
        prev.stamina,
        prev.updatedAt,
        now
      );
      if (regen.energy <= 0) {
        return { stamina: 0, updatedAt: regen.updatedAt };
      }
      const nextStamina = regen.energy - 1;
      const nextUpdatedAt =
        regen.energy >= FISH_STAMINA_MAX ? now : regen.updatedAt;
      return { stamina: nextStamina, updatedAt: nextUpdatedAt };
    });
  };

  const handleCatchFish = (fish: FishSpeciesMeta) => {
    const next: FishInventoryMap = {
      ...fishInventoryRef.current,
      [fish.id]: (fishInventoryRef.current[fish.id] ?? 0) + 1,
    };
    fishInventoryRef.current = next;
    setFishInventory(next);
  };

  const handleSellFishSelection = (
    selection: Partial<Record<FishId, number>>
  ) => {
    let earned = 0;
    const next = { ...fishInventoryRef.current };
    for (const [idStr, reqQty] of Object.entries(selection)) {
      const id = idStr as FishId;
      const meta = FISH_BY_ID[id];
      if (!meta || typeof reqQty !== 'number' || reqQty <= 0) continue;
      const avail = next[id] ?? 0;
      const qty = Math.min(avail, Math.floor(reqQty));
      if (qty > 0) {
        next[id] = avail - qty;
        earned += qty * meta.sellPrice;
      }
    }
    if (earned <= 0) return;

    fishInventoryRef.current = next;
    setFishInventory(next);
    addCoins(earned);
  };

  const handleDeliverWholeVillageOrder = () => {
    const curFarm = farmInventoryRef.current;
    const curFish = fishInventoryRef.current;
    if (!canDeliverWholeVillageOrder(villageOrders, curFarm, curFish)) {
      return;
    }

    const workingFarm: FarmInventoryState = {
      ...curFarm,
      crops: { ...curFarm.crops },
      produce: { ...curFarm.produce },
      products: { ...curFarm.products },
    };
    let workingFish: FishInventoryMap = { ...curFish };

    for (const item of villageOrders.items) {
      if (item.kind === 'fish_tier') {
        const nextFish = deductFishByRarity(workingFish, item.rarity, item.qty);
        if (!nextFish) return;
        workingFish = nextFish;
      } else if (item.kind === 'crop') {
        workingFarm.crops[item.plantId] = Math.max(
          0,
          (workingFarm.crops[item.plantId] ?? 0) - item.qty
        );
      } else if (item.kind === 'produce') {
        workingFarm.produce[item.produceId] = Math.max(
          0,
          (workingFarm.produce[item.produceId] ?? 0) - item.qty
        );
      } else {
        workingFarm.products[item.productId] = Math.max(
          0,
          (workingFarm.products[item.productId] ?? 0) - item.qty
        );
      }
    }

    const totalEarned = getTotalVillageOrderReward(villageOrders);
    farmInventoryRef.current = workingFarm;
    fishInventoryRef.current = workingFish;
    setFarmInventory(workingFarm);
    setFishInventory(workingFish);
    addCoins(totalEarned);

    setVillageOrders((prev) => ({
      ...prev,
      completed: true,
    }));
    gainExp(10);
  };

  const handleDeliverOxcartSlip = (slipId: string) => {
    const slotIdx = oxcartOrders.slips.findIndex((s) => s.id === slipId);
    if (slotIdx === -1) return;
    const slip = oxcartOrders.slips[slotIdx];
    if (slip.kind !== 'active') return;
    const curFarm = farmInventoryRef.current;
    if (!canFulfillOxcartSlip(slip, curFarm)) return;

    const nextFarm: FarmInventoryState = {
      ...curFarm,
      crops: { ...curFarm.crops },
      produce: { ...curFarm.produce },
      products: { ...curFarm.products },
    };

    for (const req of slip.items) {
      if (req.kind === 'crop') {
        nextFarm.crops[req.plantId] = Math.max(
          0,
          (nextFarm.crops[req.plantId] ?? 0) - req.qty
        );
      } else if (req.kind === 'produce') {
        nextFarm.produce[req.produceId] = Math.max(
          0,
          (nextFarm.produce[req.produceId] ?? 0) - req.qty
        );
      } else {
        nextFarm.products[req.productId] = Math.max(
          0,
          (nextFarm.products[req.productId] ?? 0) - req.qty
        );
      }
    }

    const reward = getOxcartSlipReward(slip);
    farmInventoryRef.current = nextFarm;
    setFarmInventory(nextFarm);
    addCoins(reward);

    setOxcartOrders((prev) => ({
      slips: prev.slips.map((s, idx) =>
        idx === slotIdx ? generateOxcartSlip(nextFarm, idx) : s
      ),
    }));
    gainExp(1);
  };

  const handleDeleteOxcartSlip = (slipId: string) => {
    const slotIdx = oxcartOrders.slips.findIndex((s) => s.id === slipId);
    if (slotIdx === -1) return;
    const slip = oxcartOrders.slips[slotIdx];
    if (slip.kind !== 'active') return;
    const readyAt = Date.now() + OXCART_DELETE_COOLDOWN_MS;
    setOxcartOrders((prev) => ({
      slips: prev.slips.map((s, idx) =>
        idx === slotIdx
          ? {
              kind: 'cooldown',
              id: `ox_cd_${Date.now()}_${idx}`,
              readyAt,
            }
          : s
      ),
    }));
  };

  // ======================== QUÁN XÁ HANDLERS ========================
  const handleAcceptRestaurantOrder = (order: ActiveRestaurantOrder) => {
    setAcceptedRestaurantOrders((prev) =>
      prev.some((o) => o.orderId === order.orderId) ? prev : [...prev, order]
    );
  };

  const handleConsumeRestaurantIngredient = (ingId: IngredientId): boolean => {
    const cur = restaurantStateRef.current;
    const stock = cur.pantryStock[ingId] ?? 0;
    if (stock <= 0) return false;
    const nextState: RestaurantSavedState = {
      ...cur,
      pantryStock: {
        ...cur.pantryStock,
        [ingId]: stock - 1,
      },
    };
    restaurantStateRef.current = nextState;
    setRestaurantState(nextState);
    return true;
  };

  const handleRestockRestaurantIngredient = (ingId: IngredientId) => {
    const meta = INGREDIENT_BY_ID[ingId];
    if (!meta) return;
    if (!spendCoins(meta.restockPackPrice)) {
      showCoinWarning(
        `Hết xu! Cần ${meta.restockPackPrice} Xu để nhập thêm ${meta.name}.`
      );
      return;
    }
    const cur = restaurantStateRef.current;
    const nextState: RestaurantSavedState = {
      ...cur,
      pantryStock: {
        ...cur.pantryStock,
        [ingId]: (cur.pantryStock[ingId] ?? 0) + meta.restockQty,
      },
    };
    restaurantStateRef.current = nextState;
    setRestaurantState(nextState);
  };

  const handleRestockMissingForOrder = (dishId: DishId) => {
    const dish = DISH_BY_ID[dishId];
    if (!dish) return;
    const cur = restaurantStateRef.current;
    const missing = [...dish.mainIngredients, ...dish.seasonings].filter(
      (id) => (cur.pantryStock[id] ?? 0) <= 0
    );
    if (missing.length === 0) return;
    const totalCost = missing.reduce(
      (sum, id) => sum + (INGREDIENT_BY_ID[id]?.restockPackPrice ?? 0),
      0
    );
    if (!spendCoins(totalCost)) {
      showCoinWarning(
        `Hết xu! Cần ${totalCost} Xu để châm đủ nguyên liệu thiếu.`
      );
      return;
    }
    const nextStock = { ...cur.pantryStock };
    for (const id of missing) {
      const meta = INGREDIENT_BY_ID[id];
      if (meta) {
        nextStock[id] = (nextStock[id] ?? 0) + meta.restockQty;
      }
    }
    const nextState: RestaurantSavedState = { ...cur, pantryStock: nextStock };
    restaurantStateRef.current = nextState;
    setRestaurantState(nextState);
  };

  const handleServeFinishedDish = (order: ActiveRestaurantOrder) => {
    setAcceptedRestaurantOrders((prev) =>
      prev.filter((o) => o.orderId !== order.orderId)
    );
    setCookingPanelOpen(false);
    setCookingPreferredOrderId(null);
    setDeliveringRestaurantOrder(order);
  };

  const handleCompleteRestaurantDelivery = (
    order: ActiveRestaurantOrder,
    tipBonus: number
  ) => {
    setDeliveringRestaurantOrder(null);
    const dish = DISH_BY_ID[order.dishId];
    if (!dish) return;
    const gain = dish.sellPrice + Math.max(0, tipBonus);
    addCoins(gain);
    gainExp(dish.expReward);

    const cur = restaurantStateRef.current;
    const nextState: RestaurantSavedState = {
      ...cur,
      totalServed: cur.totalServed + 1,
      coinsEarned: cur.coinsEarned + gain,
    };
    restaurantStateRef.current = nextState;
    setRestaurantState(nextState);
  };

  const handleBuyRestaurantWall = (id: RestaurantWallId) => {
    const theme = RESTAURANT_WALL_THEMES.find((t) => t.id === id);
    if (!theme) return;
    const cur = restaurantStateRef.current;
    if (cur.unlockedWalls.includes(id)) return;
    if (!spendCoins(theme.price)) {
      showCoinWarning(`Hết xu! Cần ${theme.price} Xu để đổi tường ${theme.name}.`);
      return;
    }
    const nextState: RestaurantSavedState = {
      ...cur,
      wallId: id,
      unlockedWalls: [...cur.unlockedWalls, id],
    };
    restaurantStateRef.current = nextState;
    setRestaurantState(nextState);
  };

  const handleEquipRestaurantWall = (id: RestaurantWallId) => {
    const cur = restaurantStateRef.current;
    if (!cur.unlockedWalls.includes(id)) return;
    const nextState: RestaurantSavedState = { ...cur, wallId: id };
    restaurantStateRef.current = nextState;
    setRestaurantState(nextState);
  };

  const handleBuyRestaurantFloor = (id: RestaurantFloorId) => {
    const theme = RESTAURANT_FLOOR_THEMES.find((t) => t.id === id);
    if (!theme) return;
    const cur = restaurantStateRef.current;
    if (cur.unlockedFloors.includes(id)) return;
    if (!spendCoins(theme.price)) {
      showCoinWarning(`Hết xu! Cần ${theme.price} Xu để lát sàn ${theme.name}.`);
      return;
    }
    const nextState: RestaurantSavedState = {
      ...cur,
      floorId: id,
      unlockedFloors: [...cur.unlockedFloors, id],
    };
    restaurantStateRef.current = nextState;
    setRestaurantState(nextState);
  };

  const handleEquipRestaurantFloor = (id: RestaurantFloorId) => {
    const cur = restaurantStateRef.current;
    if (!cur.unlockedFloors.includes(id)) return;
    const nextState: RestaurantSavedState = { ...cur, floorId: id };
    restaurantStateRef.current = nextState;
    setRestaurantState(nextState);
  };

  const handleMoveRestaurantDecor = (
    instanceId: string,
    x: number,
    y: number
  ) => {
    const cur = restaurantStateRef.current;
    const nextState: RestaurantSavedState = {
      ...cur,
      placedDecor: cur.placedDecor.map((it) =>
        it.instanceId === instanceId ? { ...it, x, y } : it
      ),
    };
    restaurantStateRef.current = nextState;
    setRestaurantState(nextState);
  };

  const handleStoreSelectedRestaurantDecor = () => {
    if (!selectedRestaurantDecorId) return;
    const cur = restaurantStateRef.current;
    const nextState: RestaurantSavedState = {
      ...cur,
      placedDecor: cur.placedDecor.filter(
        (it) => it.instanceId !== selectedRestaurantDecorId
      ),
    };
    restaurantStateRef.current = nextState;
    setRestaurantState(nextState);
    setSelectedRestaurantDecorId(null);
  };

  const handlePlaceRestaurantDecorFromBag = (itemId: RestaurantDecorItemId) => {
    const cur = restaurantStateRef.current;
    const total = cur.decorInventory[itemId] ?? 0;
    const placedCount = cur.placedDecor.filter(
      (it) => it.itemId === itemId
    ).length;
    if (placedCount >= total) return;
    const meta = RESTAURANT_DECOR_BY_ID[itemId];
    if (!meta) return;

    const defaults = createStarterPlacedDecor().filter(
      (d) => d.itemId === itemId
    );
    const occupiedCoords = new Set(
      cur.placedDecor.map((d) => `${Math.round(d.x)}_${Math.round(d.y)}`)
    );
    const unusedDefault = defaults.find(
      (d) => !occupiedCoords.has(`${Math.round(d.x)}_${Math.round(d.y)}`)
    );
    let placeX: number;
    let placeY: number;
    if (unusedDefault) {
      placeX = unusedDefault.x;
      placeY = unusedDefault.y;
    } else if (meta.placement === 'floor') {
      placeX = Math.min(
        1250 - meta.widthPx,
        460 + (cur.placedDecor.length * 86) % 520
      );
      placeY = 588;
    } else {
      placeX = Math.min(
        1254 - meta.widthPx,
        510 + (cur.placedDecor.length * 96) % 620
      );
      placeY = 26;
    }
    const newId = `decor_${itemId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    const nextState: RestaurantSavedState = {
      ...cur,
      placedDecor: [
        ...cur.placedDecor,
        { instanceId: newId, itemId, x: placeX, y: placeY },
      ],
    };
    restaurantStateRef.current = nextState;
    setRestaurantState(nextState);
    setRestaurantDecorOpen(false);
    setRestaurantDecorEditMode(true);
    setSelectedRestaurantDecorId(newId);
  };

  const handleSwapGardenPot = (slotIndex: number, newPotId: PotId) => {
    if (slotIndex < 0 || slotIndex >= GARDEN_POT_COUNT) return;
    const oldPotId = gardenPots[slotIndex];
    if (!oldPotId || oldPotId === newPotId) return;
    if ((potInventory[newPotId] ?? 0) <= 0) return;

    setGardenPots((prev) =>
      prev.map((id, idx) => (idx === slotIndex ? newPotId : id))
    );
    setPotInventory((prev) => ({
      ...prev,
      [newPotId]: Math.max(0, (prev[newPotId] ?? 0) - 1),
      [oldPotId]: (prev[oldPotId] ?? 0) + 1,
    }));
  };

  const handleSelectGardenPlant = (slotIndex: number, plantId: PlantId) => {
    if (slotIndex < 0 || slotIndex >= GARDEN_POT_COUNT) return;
    if (gardenPlantsRef.current[slotIndex] !== null) return;
    const plantMeta = PLANT_BY_ID[plantId];
    if (!spendCoins(plantMeta.seedPrice)) {
      showCoinWarning(
        `Hết xu! Cần ${plantMeta.seedPrice} Xu để gieo ${plantMeta.name}.`
      );
      setActiveGardenSlot(null);
      return;
    }

    const next = gardenPlantsRef.current.map((item, idx) =>
      idx === slotIndex ? { plantId, plantedAt: Date.now() } : item
    );
    gardenPlantsRef.current = next;
    setGardenPlants(next);
    setActiveGardenSlot(null);
  };

  const grantPotHarvestBonuses = (potId: PotId) => {
    const potMeta = POT_BY_ID[potId];
    const bonusExp = rollPotHarvestBonusExp(potId);
    const bonusCoins = rollPotHarvestBonusCoins(potId);
    if (bonusExp > 0) {
      gainExp(bonusExp);
    }
    if (bonusCoins > 0) {
      addCoins(bonusCoins);
    }
    if (bonusExp > 0 || bonusCoins > 0) {
      const rankLabel = potMeta ? `Chậu ${potMeta.rank}` : 'Chậu quý';
      const parts: string[] = [];
      if (bonusCoins > 0) parts.push(`+${bonusCoins} Xu`);
      if (bonusExp > 0) parts.push(`+${bonusExp} EXP`);
      showPotBonusNotice(`${rankLabel} tỏa sáng: ${parts.join(' · ')}!`);
    }
  };

  const handleHarvestOrClearPlant = (slotIndex: number, isMature: boolean) => {
    if (slotIndex < 0 || slotIndex >= GARDEN_POT_COUNT) return;
    const harvestedCrop = gardenPlantsRef.current[slotIndex];
    const next = gardenPlantsRef.current.map((item, idx) =>
      idx === slotIndex ? null : item
    );
    gardenPlantsRef.current = next;
    setGardenPlants(next);
    if (isMature && harvestedCrop) {
      const nextInv: FarmInventoryState = {
        ...farmInventoryRef.current,
        crops: {
          ...farmInventoryRef.current.crops,
          [harvestedCrop.plantId]:
            (farmInventoryRef.current.crops[harvestedCrop.plantId] ?? 0) + 1,
        },
      };
      farmInventoryRef.current = nextInv;
      setFarmInventory(nextInv);
      const potId = gardenPotsRef.current[slotIndex] ?? 'dat_nung';
      grantPotHarvestBonuses(potId);
    }
    setActiveGardenSlot(null);
  };

  const applyDragToolActionToSlot = (
    slotIndex: number,
    tool: GardenDragTool
  ) => {
    if (slotIndex < 0 || slotIndex >= GARDEN_POT_COUNT) return;
    if (tool.kind === 'seed') {
      if (gardenPlantsRef.current[slotIndex] !== null) return;
      const plantMeta = PLANT_BY_ID[tool.plantId];
      if (!spendCoins(plantMeta.seedPrice)) {
        dragToolRef.current = null;
        setDragTool(null);
        setActiveGardenSlot(null);
        showCoinWarning(
          `Hết xu! Cần ${plantMeta.seedPrice} Xu để gieo ${plantMeta.name}.`
        );
        return;
      }

      const next = gardenPlantsRef.current.slice();
      next[slotIndex] = { plantId: tool.plantId, plantedAt: Date.now() };
      gardenPlantsRef.current = next;
      setGardenPlants(next);
    } else {
      const crop = gardenPlantsRef.current[slotIndex];
      if (!crop) return;
      const plantMeta = PLANT_BY_ID[crop.plantId];
      const potId = gardenPotsRef.current[slotIndex] ?? 'dat_nung';
      const effectiveGrowMs = getEffectiveGrowMs(plantMeta.growMs, potId);
      if (Date.now() - crop.plantedAt < effectiveGrowMs) return;
      const next = gardenPlantsRef.current.slice();
      next[slotIndex] = null;
      gardenPlantsRef.current = next;
      setGardenPlants(next);
      const nextInv: FarmInventoryState = {
        ...farmInventoryRef.current,
        crops: {
          ...farmInventoryRef.current.crops,
          [crop.plantId]: (farmInventoryRef.current.crops[crop.plantId] ?? 0) + 1,
        },
      };
      farmInventoryRef.current = nextInv;
      setFarmInventory(nextInv);
      grantPotHarvestBonuses(potId);
    }
  };

  const handleUnlockKitchenSlot = (slotIndex: number) => {
    const curKitchen = kitchenStateRef.current;
    if (
      slotIndex !== curKitchen.unlockedCount ||
      slotIndex >= KITCHEN_TOTAL_SLOTS
    ) {
      return;
    }
    const cost = KITCHEN_SLOT_UNLOCK_COSTS[slotIndex] ?? 100;
    if (!spendCoins(cost)) {
      showCoinWarning(`Hết xu! Cần ${cost} Xu để mở thêm ô bếp.`);
      return;
    }
    const nextKitchen: FarmKitchenState = {
      ...curKitchen,
      unlockedCount: Math.min(KITCHEN_TOTAL_SLOTS, curKitchen.unlockedCount + 1),
    };
    kitchenStateRef.current = nextKitchen;
    setKitchenState(nextKitchen);
  };

  const handleStartKitchenCook = (productId: FarmProductId) => {
    const recipe = FARM_PRODUCT_BY_ID[productId];
    if (!recipe) return;

    const curKitchen = kitchenStateRef.current;
    const freeSlotIdx = curKitchen.slots.findIndex(
      (s, i) => i < curKitchen.unlockedCount && s === null
    );
    if (freeSlotIdx === -1) return;

    const curInv = farmInventoryRef.current;
    const canCraft = recipe.ingredients.every((ing) =>
      ing.kind === 'crop'
        ? (curInv.crops[ing.id] ?? 0) >= ing.qty
        : (curInv.produce[ing.id] ?? 0) >= ing.qty
    );
    if (!canCraft) return;

    const nextCrops = { ...curInv.crops };
    const nextProduce = { ...curInv.produce };
    for (const ing of recipe.ingredients) {
      if (ing.kind === 'crop') {
        nextCrops[ing.id] = Math.max(0, (nextCrops[ing.id] ?? 0) - ing.qty);
      } else {
        nextProduce[ing.id] = Math.max(
          0,
          (nextProduce[ing.id] ?? 0) - ing.qty
        );
      }
    }
    const nextInv: FarmInventoryState = {
      ...curInv,
      crops: nextCrops,
      produce: nextProduce,
    };
    farmInventoryRef.current = nextInv;
    setFarmInventory(nextInv);

    const now = Date.now();
    const nextSlots = curKitchen.slots.slice();
    nextSlots[freeSlotIdx] = {
      productId,
      startedAt: now,
      durationMs: recipe.cookTimeMs,
    };
    const nextKitchen: FarmKitchenState = { ...curKitchen, slots: nextSlots };
    kitchenStateRef.current = nextKitchen;
    setKitchenState(nextKitchen);
    setKitchenTickNow(now);
  };

  const handleCollectKitchenSlot = (slotIndex: number) => {
    const curKitchen = kitchenStateRef.current;
    const job = curKitchen.slots[slotIndex];
    if (!job || Date.now() < job.startedAt + job.durationMs) return;

    const nextSlots = curKitchen.slots.slice();
    nextSlots[slotIndex] = null;
    const nextKitchen: FarmKitchenState = { ...curKitchen, slots: nextSlots };
    kitchenStateRef.current = nextKitchen;
    setKitchenState(nextKitchen);

    const nextInv: FarmInventoryState = {
      ...farmInventoryRef.current,
      products: {
        ...farmInventoryRef.current.products,
        [job.productId]: (farmInventoryRef.current.products[job.productId] ?? 0) + 1,
      },
    };
    farmInventoryRef.current = nextInv;
    setFarmInventory(nextInv);
    gainExp(1);
  };

  const handleBuyFarmSupply = (supplyId: FarmSupplyId) => {
    const supply = FARM_SUPPLY_CATALOG.find((s) => s.id === supplyId);
    if (!supply || !spendCoins(supply.buyPrice)) return;
    const nextInv: FarmInventoryState = {
      ...farmInventoryRef.current,
      supplies: {
        ...farmInventoryRef.current.supplies,
        [supplyId]: (farmInventoryRef.current.supplies[supplyId] ?? 0) + 1,
      },
    };
    farmInventoryRef.current = nextInv;
    setFarmInventory(nextInv);
  };

  const handleSellFarmCrop = (plantId: PlantId) => {
    const avail = farmInventoryRef.current.crops[plantId] ?? 0;
    if (avail <= 0) return;
    const price = CROP_SELL_PRICES[plantId] ?? 5;
    const nextInv: FarmInventoryState = {
      ...farmInventoryRef.current,
      crops: {
        ...farmInventoryRef.current.crops,
        [plantId]: Math.max(0, avail - 1),
      },
    };
    farmInventoryRef.current = nextInv;
    setFarmInventory(nextInv);
    addCoins(price);
  };

  const handleSellFarmProduce = (produceId: AnimalProduceId) => {
    const avail = farmInventoryRef.current.produce[produceId] ?? 0;
    if (avail <= 0) return;
    const meta = ANIMAL_PRODUCE_BY_ID[produceId];
    if (!meta) return;
    const nextInv: FarmInventoryState = {
      ...farmInventoryRef.current,
      produce: {
        ...farmInventoryRef.current.produce,
        [produceId]: Math.max(0, avail - 1),
      },
    };
    farmInventoryRef.current = nextInv;
    setFarmInventory(nextInv);
    addCoins(meta.sellPrice);
  };

  const handleSellFarmProduct = (productId: FarmProductId) => {
    const avail = farmInventoryRef.current.products[productId] ?? 0;
    if (avail <= 0) return;
    const meta = FARM_PRODUCT_CATALOG.find((p) => p.id === productId);
    if (!meta) return;
    const nextInv: FarmInventoryState = {
      ...farmInventoryRef.current,
      products: {
        ...farmInventoryRef.current.products,
        [productId]: Math.max(0, avail - 1),
      },
    };
    farmInventoryRef.current = nextInv;
    setFarmInventory(nextInv);
    addCoins(meta.sellPrice);
  };

  const handleBuyLivestock = (species: LivestockSpecies) => {
    const spec = LIVESTOCK_BY_SPECIES[species];
    if (!spec) return;
    const sameSpecies = farmAnimalsRef.current.filter((a) => a.species === species);
    if (sameSpecies.length >= spec.maxCount) return;
    if (!spendCoins(spec.buyPrice)) return;

    const now = Date.now();
    const spawn = getFarmPastureSpawn(species, sameSpecies.length);
    const newAnimal: FarmAnimalState = {
      id: `${species}_${now}_${Math.random().toString(36).slice(2, 6)}`,
      species,
      stage: 'baby',
      purchasedAt: now,
      growthProgressMs: 0,
      hungerRemainingMs: 0, // Must feed to start 2h growth timer
      starvingElapsedMs: 0,
      isSick: false,
      productionProgressMs: 0,
      lastTickAt: now,
      x: spawn.x,
      y: spawn.y,
    };

    const nextAnimals = [...farmAnimalsRef.current, newAnimal];
    farmAnimalsRef.current = nextAnimals;
    setFarmAnimals(nextAnimals);
  };

  const handleConfirmCureAll = () => {
    const sickCount = farmAnimalsRef.current.filter((a) => a.isSick).length;
    if (sickCount <= 0) return;
    const medOwned = farmInventoryRef.current.supplies.thuoc_chua_benh ?? 0;
    if (medOwned < sickCount) return;

    const nextInv: FarmInventoryState = {
      ...farmInventoryRef.current,
      supplies: {
        ...farmInventoryRef.current.supplies,
        thuoc_chua_benh: Math.max(0, medOwned - sickCount),
      },
    };
    farmInventoryRef.current = nextInv;
    setFarmInventory(nextInv);

    const nextAnimals = farmAnimalsRef.current.map((a) =>
      a.isSick ? { ...a, isSick: false } : a
    );
    farmAnimalsRef.current = nextAnimals;
    setFarmAnimals(nextAnimals);
  };

  const handleConfirmFeedGroup = (group: LivestockGroup) => {
    const supplyId: FarmSupplyId =
      group === 'poultry' ? 'thuc_an_gia_cam' : 'thuc_an_gia_suc';
    const hungryTargets = farmAnimalsRef.current.filter(
      (a) =>
        LIVESTOCK_BY_SPECIES[a.species].group === group &&
        a.hungerRemainingMs <= 0
    );
    const needed = hungryTargets.length;
    if (needed <= 0) return;
    const feedOwned = farmInventoryRef.current.supplies[supplyId] ?? 0;
    if (feedOwned < needed) return;

    const now = Date.now();
    const targetIds = new Set(hungryTargets.map((a) => a.id));

    const nextInv: FarmInventoryState = {
      ...farmInventoryRef.current,
      supplies: {
        ...farmInventoryRef.current.supplies,
        [supplyId]: Math.max(0, feedOwned - needed),
      },
    };
    farmInventoryRef.current = nextInv;
    setFarmInventory(nextInv);

    const nextAnimals = farmAnimalsRef.current.map((a) => {
      if (!targetIds.has(a.id)) return a;
      const spec = LIVESTOCK_BY_SPECIES[a.species];
      const fullnessMs =
        a.stage === 'baby'
          ? spec.babyFeedDurationMs
          : spec.adultHungerIntervalMs;
      const gotSick = a.isSick || Math.random() < ANIMAL_SICK_ON_FEED_CHANCE;
      return {
        ...a,
        hungerRemainingMs: fullnessMs,
        starvingElapsedMs: 0,
        isSick: gotSick,
        lastTickAt: now,
      };
    });
    farmAnimalsRef.current = nextAnimals;
    setFarmAnimals(nextAnimals);

    setFeedEvent({
      id: now,
      group,
      targetAnimalIds: Array.from(targetIds),
      triggeredAt: now,
    });
    setActiveAnimalId(null);
  };

  const handleUseTestMedicine = (animalId: string) => {
    const medOwned = farmInventoryRef.current.supplies.thuoc_test_thu ?? 0;
    if (medOwned <= 0) return;
    const target = farmAnimalsRef.current.find((a) => a.id === animalId);
    if (!target || target.stage !== 'baby') return;
    const spec = LIVESTOCK_BY_SPECIES[target.species];
    const now = Date.now();

    const nextInv: FarmInventoryState = {
      ...farmInventoryRef.current,
      supplies: {
        ...farmInventoryRef.current.supplies,
        thuoc_test_thu: Math.max(0, medOwned - 1),
      },
    };
    farmInventoryRef.current = nextInv;
    setFarmInventory(nextInv);

    const nextAnimals = farmAnimalsRef.current.map((a) =>
      a.id === animalId
        ? {
            ...a,
            stage: 'adult' as const,
            maturedAt: now,
            growthProgressMs: spec.babyGrowMs,
            hungerRemainingMs: spec.adultHungerIntervalMs,
            starvingElapsedMs: 0,
            productionProgressMs: 0,
            lastTickAt: now,
          }
        : a
    );
    farmAnimalsRef.current = nextAnimals;
    setFarmAnimals(nextAnimals);
  };

  const handleSellAnimal = (animalId: string) => {
    const target = farmAnimalsRef.current.find((a) => a.id === animalId);
    if (!target || target.stage !== 'adult') return;
    const spec = LIVESTOCK_BY_SPECIES[target.species];
    const now = Date.now();
    const adultStartAt = target.maturedAt ?? target.purchasedAt;
    if (now - adultStartAt < spec.sellDays * DAY_MS) return;

    const nextAnimals = farmAnimalsRef.current.filter((a) => a.id !== animalId);
    farmAnimalsRef.current = nextAnimals;
    setFarmAnimals(nextAnimals);
    addCoins(spec.sellPrice);
    setActiveAnimalId(null);
  };

  const handleInteractStation = (stationId: FarmStationId) => {
    const count = farmStationStockRef.current[stationId] ?? 0;
    if (count <= 0) return;
    const produceId: AnimalProduceId =
      stationId === 'meat_freezer'
        ? 'thit_lon'
        : stationId === 'milk_fridge'
          ? 'binh_sua'
          : stationId === 'feather_tray'
            ? 'long_vit'
            : 'trung_ga';

    const nextStock: FarmStationStock = {
      ...farmStationStockRef.current,
      [stationId]: 0,
    };
    farmStationStockRef.current = nextStock;
    setFarmStationStock(nextStock);

    const nextInv: FarmInventoryState = {
      ...farmInventoryRef.current,
      produce: {
        ...farmInventoryRef.current.produce,
        [produceId]: (farmInventoryRef.current.produce[produceId] ?? 0) + count,
      },
    };
    farmInventoryRef.current = nextInv;
    setFarmInventory(nextInv);
  };

  const handleStartDragTool = (tool: GardenDragTool) => {
    dragToolRef.current = tool;
    setDragTool(tool);
  };

  const handleDragToolMove = (
    clientX: number,
    clientY: number,
    hitSlotIndex: number | null
  ) => {
    const curr = dragToolRef.current;
    if (!curr) return;
    let sweepActivated = curr.sweepActivated;
    if (hitSlotIndex !== null) {
      if (!sweepActivated) {
        // Strict origin lock: sweep ONLY activates once pointer enters originSlotIndex first!
        if (hitSlotIndex === curr.originSlotIndex) {
          sweepActivated = true;
          applyDragToolActionToSlot(hitSlotIndex, curr);
        }
      } else {
        applyDragToolActionToSlot(hitSlotIndex, curr);
      }
    }
    const nextTool: GardenDragTool = {
      ...curr,
      sweepActivated,
      clientX,
      clientY,
    };
    dragToolRef.current = nextTool;
    setDragTool(nextTool);
  };

  const handleDragToolEnd = () => {
    if (!dragToolRef.current) return;
    dragToolRef.current = null;
    setDragTool(null);
    setActiveGardenSlot(null);
  };

  const handlePlaceFromBag = (itemId: FurnitureItemId) => {
    const total = inventoryCounts[itemId] ?? 0;
    const placed = placedCounts[itemId] ?? 0;
    if (total - placed <= 0) return;

    const meta = FURNITURE_CATALOG.find((c) => c.id === itemId);
    if (!meta) return;

    const isPaint =
      meta.category === 'floor_paint' || meta.category === 'wall_paint';
    let targetRoom: RoomId = activeRoomId;

    // One floor paint & one wall paint per room
    if (isPaint) {
      const roomHasSameCategoryPaint = (rid: RoomId) =>
        placedItems.some((it) => {
          const itMeta = FURNITURE_CATALOG.find((c) => c.id === it.itemId);
          return it.roomId === rid && itMeta?.category === meta.category;
        });

      if (roomHasSameCategoryPaint(targetRoom)) {
        const altRoom = HOUSE_ROOMS_META.find(
          (r) => !roomHasSameCategoryPaint(r.id)
        );
        if (!altRoom) return;
        targetRoom = altRoom.id;
      }
    }

    const sameRoomCount = placedItems.filter(
      (it) => it.roomId === targetRoom
    ).length;
    const staggerX = ((sameRoomCount % 5) - 2) * 0.1;

    const newInstance: PlacedFurnitureItem = {
      instanceId: `${itemId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      itemId,
      roomId: targetRoom,
      rx: Math.max(0.15, Math.min(0.85, 0.5 + staggerX)),
      ry: meta.category === 'wall' ? 0.45 : isPaint ? 0.78 : 0.55,
    };

    setPlacedItems((prev) => [...prev, newInstance]);
    setSelectedInstanceId(newInstance.instanceId);
    setBagOpen(false);
    setShopOpen(false);
    setPhoneOpen(false);
    setActionMenuOpen(false);
    setIsEditMode(true);
  };

  const handleMoveInstance = (
    instanceId: string,
    roomId: RoomId,
    rx: number,
    ry: number,
    supportInstanceId?: string
  ) => {
    setPlacedItems((prev) => {
      const target = prev.find((it) => it.instanceId === instanceId);
      if (!target) return prev;

      const meta = FURNITURE_CATALOG.find((c) => c.id === target.itemId);
      const isPaint =
        meta?.category === 'floor_paint' || meta?.category === 'wall_paint';

      let finalRoomId = roomId;
      if (isPaint && finalRoomId !== target.roomId && meta) {
        const occupied = prev.some((it) => {
          if (it.instanceId === instanceId) return false;
          const itMeta = FURNITURE_CATALOG.find((c) => c.id === it.itemId);
          return it.roomId === finalRoomId && itMeta?.category === meta.category;
        });
        if (occupied) {
          finalRoomId = target.roomId as RoomId;
        }
      }

      return prev.map((it) => {
        if (it.instanceId === instanceId) {
          return {
            ...it,
            roomId: finalRoomId,
            rx,
            ry,
            supportInstanceId,
          };
        }
        // Keep stacked items in the same room if their support parent moves between rooms
        if (it.supportInstanceId === instanceId) {
          return {
            ...it,
            roomId: finalRoomId,
          };
        }
        return it;
      });
    });
  };

  const handleStoreSelected = () => {
    if (!selectedInstanceId) return;
    if (sittingInstanceId === selectedInstanceId) {
      setSittingInstanceId(null);
    }
    setPlacedItems((prev) => {
      const target = prev.find((it) => it.instanceId === selectedInstanceId);
      if (!target) return prev;
      return prev
        .filter((it) => it.instanceId !== selectedInstanceId)
        .map((it) =>
          it.supportInstanceId === selectedInstanceId
            ? {
                ...it,
                supportInstanceId: undefined,
                rx: target.rx,
                ry: target.ry,
              }
            : it
        );
    });
    setSelectedInstanceId(null);
  };

  const selectedPlacedItem = placedItems.find(
    (it) => it.instanceId === selectedInstanceId
  );
  const selectedItemName = selectedPlacedItem
    ? FURNITURE_CATALOG.find((c) => c.id === selectedPlacedItem.itemId)?.name ??
      null
    : null;

  return (
    <main
      className={`relative w-dvw h-dvh overflow-hidden select-none ${
        activeMap === 'xom_cui'
          ? 'bg-[#6D945D]'
          : activeMap === 'garden'
            ? 'bg-[#85B970]'
            : activeMap === 'restaurant'
              ? 'bg-[#18181B]'
              : activeMap === 'desert'
                ? 'bg-[#9C6639]'
                : activeMap === 'sanrio_store'
                  ? 'bg-[#3B1D2A]'
                  : 'bg-[#4A3423]'
      }`}
    >
      {/* Fullscreen Gameplay Map */}
      {activeMap === 'xom_cui' ? (
        <XomCuiCanvas
          config={effectiveConfig}
          manualAction={manualAction}
          onClearManualAction={() => setManualAction(null)}
          zoom={zoom}
          onZoomChange={setZoom}
          initialSpawn={xomCuiSpawn}
          hoaThanCastTrigger={hoaThanCastTrigger}
          hoaThanSpiritFlyTrigger={hoaThanSpiritFlyTrigger}
          equippedPetId={petsState.equippedPetId}
          onOpenPotShop={() => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setForgeOpen(false);
            setUpgradeStallOpen(false);
            setFishingStallOpen(false);
            setVillageOrderOpen(false);
            setOxcartOrderOpen(false);
            setHairSalonOpen(false);
            setBoutiqueShopOpen(false);
            setPetStationOpen(false);
            setToyShopOpen(false);
            setShowroomOpen(false);
            setPotShopOpen(true);
          }}
          onOpenForge={() => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setPotShopOpen(false);
            setUpgradeStallOpen(false);
            setFishingStallOpen(false);
            setVillageOrderOpen(false);
            setOxcartOrderOpen(false);
            setHairSalonOpen(false);
            setBoutiqueShopOpen(false);
            setPetStationOpen(false);
            setToyShopOpen(false);
            setShowroomOpen(false);
            setForgeOpen(true);
          }}
          onOpenUpgradeStall={() => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setPotShopOpen(false);
            setForgeOpen(false);
            setFishingStallOpen(false);
            setVillageOrderOpen(false);
            setOxcartOrderOpen(false);
            setHairSalonOpen(false);
            setBoutiqueShopOpen(false);
            setPetStationOpen(false);
            setToyShopOpen(false);
            setShowroomOpen(false);
            setUpgradeStallOpen(true);
          }}
          onOpenFishingStall={() => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setPotShopOpen(false);
            setForgeOpen(false);
            setUpgradeStallOpen(false);
            setVillageOrderOpen(false);
            setOxcartOrderOpen(false);
            setHairSalonOpen(false);
            setBoutiqueShopOpen(false);
            setPetStationOpen(false);
            setToyShopOpen(false);
            setShowroomOpen(false);
            setFishingStallOpen(true);
          }}
          onOpenOrderBoard={() => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setPotShopOpen(false);
            setForgeOpen(false);
            setUpgradeStallOpen(false);
            setFishingStallOpen(false);
            setOxcartOrderOpen(false);
            setHairSalonOpen(false);
            setBoutiqueShopOpen(false);
            setPetStationOpen(false);
            setToyShopOpen(false);
            setShowroomOpen(false);
            const today = getLocalDateKey();
            setVillageOrders((prev) =>
              prev.dateKey === today ? prev : generateDailyVillageOrder(today)
            );
            setVillageOrderOpen(true);
          }}
          onOpenOxcart={() => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setPotShopOpen(false);
            setForgeOpen(false);
            setUpgradeStallOpen(false);
            setFishingStallOpen(false);
            setVillageOrderOpen(false);
            setHairSalonOpen(false);
            setBoutiqueShopOpen(false);
            setPetStationOpen(false);
            setToyShopOpen(false);
            setShowroomOpen(false);
            setOxcartOrderOpen(true);
          }}
          onOpenHairSalon={() => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setPotShopOpen(false);
            setForgeOpen(false);
            setUpgradeStallOpen(false);
            setFishingStallOpen(false);
            setVillageOrderOpen(false);
            setOxcartOrderOpen(false);
            setBoutiqueShopOpen(false);
            setPetStationOpen(false);
            setToyShopOpen(false);
            setShowroomOpen(false);
            setHairSalonOpen(true);
          }}
          onOpenBoutiqueShop={() => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setPotShopOpen(false);
            setForgeOpen(false);
            setUpgradeStallOpen(false);
            setFishingStallOpen(false);
            setVillageOrderOpen(false);
            setOxcartOrderOpen(false);
            setHairSalonOpen(false);
            setPetStationOpen(false);
            setToyShopOpen(false);
            setShowroomOpen(false);
            setBoutiqueShopOpen(true);
          }}
          onOpenPetStation={() => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setPotShopOpen(false);
            setForgeOpen(false);
            setUpgradeStallOpen(false);
            setFishingStallOpen(false);
            setVillageOrderOpen(false);
            setOxcartOrderOpen(false);
            setHairSalonOpen(false);
            setBoutiqueShopOpen(false);
            setToyShopOpen(false);
            setShowroomOpen(false);
            setPetStationOpen(true);
          }}
          onOpenToyShop={() => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setPotShopOpen(false);
            setForgeOpen(false);
            setUpgradeStallOpen(false);
            setFishingStallOpen(false);
            setVillageOrderOpen(false);
            setOxcartOrderOpen(false);
            setHairSalonOpen(false);
            setBoutiqueShopOpen(false);
            setPetStationOpen(false);
            setShowroomOpen(false);
            setToyShopOpen(true);
          }}
          onOpenShowroom={() => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setPotShopOpen(false);
            setForgeOpen(false);
            setUpgradeStallOpen(false);
            setFishingStallOpen(false);
            setVillageOrderOpen(false);
            setOxcartOrderOpen(false);
            setHairSalonOpen(false);
            setBoutiqueShopOpen(false);
            setPetStationOpen(false);
            setToyShopOpen(false);
            setShowroomOpen(true);
          }}
          onEnterSanrioStore={() => {
            setXomCuiSpawn(SANRIO_STORE_STALL.exitSpawn);
            handleSwitchMap('sanrio_store');
          }}
          onEnterRestaurant={() => {
            setXomCuiSpawn(RESTAURANT_STALL.exitSpawn);
            handleSwitchMap('restaurant');
          }}
          onCatchFish={handleCatchFish}
          fishingStamina={fishingStaminaState.stamina}
          fishingStaminaUpdatedAt={fishingStaminaState.updatedAt}
          onSpendFishingStamina={handleSpendFishingStamina}
        />
      ) : activeMap === 'garden' ? (
        <GardenCanvas
          config={effectiveConfig}
          manualAction={manualAction}
          onClearManualAction={() => setManualAction(null)}
          gardenPots={gardenPots}
          gardenPlants={gardenPlants}
          animals={farmAnimals}
          stationStock={farmStationStock}
          kitchenReadyCount={kitchenReadyCount}
          feedEvent={feedEvent}
          zoom={zoom}
          onZoomChange={setZoom}
          dragTool={dragTool}
          onDragToolMove={handleDragToolMove}
          onDragToolEnd={handleDragToolEnd}
          onInteractSlot={(slotIndex, mode, anchor) => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setActiveFarmBuilding(null);
            setActiveAnimalId(null);
            setActiveGardenSlot({
              slotIndex,
              mode,
              anchorX: anchor.x,
              anchorY: anchor.y,
            });
          }}
          onInteractBuilding={(buildingId) => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setActiveGardenSlot(null);
            setActiveAnimalId(null);
            setActiveFarmBuilding(buildingId);
          }}
          onInteractStation={handleInteractStation}
          onInteractAnimal={(animalId) => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setActiveGardenSlot(null);
            setActiveFarmBuilding(null);
            setActiveAnimalId(animalId);
          }}
          onClearSlotSelection={() => {
            setActiveGardenSlot(null);
          }}
          onCatchFish={handleCatchFish}
          fishingStamina={fishingStaminaState.stamina}
          fishingStaminaUpdatedAt={fishingStaminaState.updatedAt}
          onSpendFishingStamina={handleSpendFishingStamina}
          hoaThanCastTrigger={hoaThanCastTrigger}
          hoaThanSpiritFlyTrigger={hoaThanSpiritFlyTrigger}
          equippedPetId={petsState.equippedPetId}
        />
      ) : activeMap === 'restaurant' ? (
        <RestaurantCanvas
          config={effectiveConfig}
          manualAction={manualAction}
          onClearManualAction={() => setManualAction(null)}
          zoom={zoom}
          onZoomChange={setZoom}
          wallId={restaurantState.wallId}
          floorId={restaurantState.floorId}
          placedDecor={restaurantState.placedDecor}
          isDecorEditMode={restaurantDecorEditMode}
          selectedDecorId={selectedRestaurantDecorId}
          onSelectDecor={setSelectedRestaurantDecorId}
          onMoveDecor={handleMoveRestaurantDecor}
          onStoreSelectedDecor={handleStoreSelectedRestaurantDecor}
          onExitDecorEditMode={() => {
            setRestaurantDecorEditMode(false);
            setSelectedRestaurantDecorId(null);
          }}
          acceptedOrders={acceptedRestaurantOrders}
          deliveringOrder={deliveringRestaurantOrder}
          onAcceptOrder={handleAcceptRestaurantOrder}
          onOpenCookingPanel={(preferredOrderId) => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setRestaurantDecorOpen(false);
            setRestaurantDecorEditMode(false);
            setSelectedRestaurantDecorId(null);
            setCookingPreferredOrderId(preferredOrderId ?? null);
            setCookingPanelOpen(true);
          }}
          onOpenDecorModal={() => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setCookingPanelOpen(false);
            setRestaurantDecorOpen(true);
          }}
          onCompleteDelivery={handleCompleteRestaurantDelivery}
          onExitToTown={() => {
            setRestaurantDecorEditMode(false);
            setSelectedRestaurantDecorId(null);
            setXomCuiSpawn({ ...RESTAURANT_STALL.exitSpawn });
            handleSwitchMap('xom_cui');
          }}
          equippedPetId={petsState.equippedPetId}
          hoaThanCastTrigger={hoaThanCastTrigger}
          hoaThanSpiritFlyTrigger={hoaThanSpiritFlyTrigger}
        />
      ) : activeMap === 'desert' ? (
        <DesertCanvas
          config={effectiveConfig}
          manualAction={manualAction}
          onClearManualAction={() => setManualAction(null)}
          hoaThanCastTrigger={hoaThanCastTrigger}
          hoaThanSpiritFlyTrigger={hoaThanSpiritFlyTrigger}
          equippedPetId={petsState.equippedPetId}
          zoom={zoom}
          onZoomChange={setZoom}
          coins={coins}
          ownsPickaxe={ownsPickaxe}
          pickaxeDurability={pickaxeDurability}
          onEquipPickaxe={handleEquipPickaxe}
          onRepairPickaxe={handleRepairPickaxe}
          onMineOreSuccess={handleMineOreSuccess}
          onGoToXomCui={() => handleSwitchMap('xom_cui')}
        />
      ) : activeMap === 'sanrio_store' ? (
        <SanrioStoreCanvas
          config={effectiveConfig}
          manualAction={manualAction}
          onClearManualAction={() => setManualAction(null)}
          zoom={zoom}
          onZoomChange={setZoom}
          hoaThanCastTrigger={hoaThanCastTrigger}
          hoaThanSpiritFlyTrigger={hoaThanSpiritFlyTrigger}
          equippedPetId={petsState.equippedPetId}
          onExitToTown={() => {
            setXomCuiSpawn({ ...SANRIO_STORE_STALL.exitSpawn });
            handleSwitchMap('xom_cui');
          }}
        />
      ) : (
        <HouseGameplayCanvas
          config={effectiveConfig}
          manualAction={manualAction}
          onClearManualAction={() => setManualAction(null)}
          hoaThanCastTrigger={hoaThanCastTrigger}
          hoaThanSpiritFlyTrigger={hoaThanSpiritFlyTrigger}
          equippedPetId={petsState.equippedPetId}
          houseThemes={effectiveHouseThemes}
          onActiveRoomChange={setActiveRoomId}
          placedItems={placedItems}
          isEditMode={isEditMode}
          selectedInstanceId={selectedInstanceId}
          onSelectInstance={setSelectedInstanceId}
          onMoveInstance={handleMoveInstance}
          sittingInstanceId={sittingInstanceId}
          onSitOnChair={setSittingInstanceId}
          zoom={zoom}
          onZoomChange={setZoom}
        />
      )}

      {/* Top-Left Compact HUD: Map Icon (expands horizontally) + Small XU badge below */}
      <div className="fixed top-2 left-2 sm:top-2.5 sm:left-2.5 z-20 flex flex-col items-start gap-1">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Mở bản đồ"
            aria-expanded={mapMenuOpen}
            onClick={() => setMapMenuOpen((v) => !v)}
            className={`w-9 h-9 rounded-xl border shadow-md flex items-center justify-center transition-transform active:scale-95 ${
              mapMenuOpen
                ? 'bg-amber-500 border-amber-800 text-white'
                : 'bg-white/95 border-slate-700 text-slate-800 hover:bg-amber-50'
            }`}
          >
            <MapIcon className="w-4 h-4" />
          </button>

          {mapMenuOpen && (
            <div className="flex items-center gap-0.5 rounded-xl border border-slate-700 bg-white/95 p-0.5 shadow-lg max-w-[calc(100vw-8rem)] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <button
                type="button"
                onClick={() => handleSwitchMap('xom_cui')}
                className={`flex items-center gap-1 h-7 sm:h-8 px-2.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                  activeMap === 'xom_cui'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-700 hover:bg-emerald-50'
                }`}
              >
                <Trees className="w-3.5 h-3.5 shrink-0" />
                <span>Thị Trấn</span>
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMap('garden')}
                className={`flex items-center gap-1 h-7 sm:h-8 px-2.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                  activeMap === 'garden'
                    ? 'bg-lime-600 text-white'
                    : 'text-slate-700 hover:bg-lime-50'
                }`}
              >
                <Sprout className="w-3.5 h-3.5 shrink-0" />
                <span>Vườn</span>
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMap('desert')}
                className={`flex items-center gap-1 h-7 sm:h-8 px-2.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                  activeMap === 'desert'
                    ? 'bg-orange-600 text-white'
                    : 'text-slate-700 hover:bg-orange-50'
                }`}
              >
                <Sun className="w-3.5 h-3.5 shrink-0" />
                <span>Sa Mạc</span>
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMap('house')}
                className={`flex items-center gap-1 h-7 sm:h-8 px-2.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                  activeMap === 'house'
                    ? 'bg-amber-600 text-white'
                    : 'text-slate-700 hover:bg-amber-50'
                }`}
              >
                <Home className="w-3.5 h-3.5 shrink-0" />
                <span>Về Nhà</span>
              </button>
            </div>
          )}

          {activeMap === 'house' && (
            <>
              <button
                type="button"
                aria-label="Túi nội thất"
                onClick={() => {
                  setShopOpen(false);
                  setPhoneOpen(false);
                  setActionMenuOpen(false);
                  setBagOpen((v) => !v);
                }}
                className={`w-9 h-9 rounded-xl border shadow-md flex items-center justify-center transition-transform active:scale-95 ${
                  bagOpen || isEditMode
                    ? 'bg-sky-500 border-sky-900 text-white'
                    : 'bg-white/95 border-slate-700 text-slate-800 hover:bg-sky-50'
                }`}
              >
                <Backpack className="w-4 h-4" />
              </button>

              <button
                type="button"
                aria-label="Shop nội thất"
                onClick={() => {
                  setBagOpen(false);
                  setPhoneOpen(false);
                  setActionMenuOpen(false);
                  setShopOpen((v) => !v);
                }}
                className={`w-9 h-9 rounded-xl border shadow-md flex items-center justify-center transition-transform active:scale-95 ${
                  shopOpen
                    ? 'bg-amber-400 border-amber-800 text-slate-900'
                    : 'bg-white/95 border-slate-700 text-amber-800 hover:bg-amber-50'
                }`}
              >
                <Store className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* Compact small XU badge directly below the Map icon */}
        <div className="flex items-center gap-1 h-6 px-2 rounded-lg border border-amber-700/90 bg-amber-50/95 shadow-sm text-amber-950 text-[11px] font-extrabold whitespace-nowrap tabular-nums">
          <Coins className="w-3 h-3 text-amber-500 shrink-0" />
          <span>{coins.toLocaleString()} Xu</span>
        </div>
      </div>

      {/* Top-Right Compact HUD: Action + Phone */}
      <div className="fixed top-2 right-2 sm:top-2.5 sm:right-2.5 z-20 flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Hành động"
          onClick={() => {
            setPhoneOpen(false);
            setShopOpen(false);
            setBagOpen(false);
            setMapMenuOpen(false);
            setActiveGardenSlot(null);
            setActionMenuOpen((v) => !v);
          }}
          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl border shadow-md flex items-center justify-center transition-transform active:scale-95 ${
            actionMenuOpen || manualAction
              ? 'bg-amber-400 border-amber-700 text-slate-900'
              : 'bg-white/95 border-slate-700 text-slate-800 hover:bg-amber-50'
          }`}
        >
          <Smile className="w-4 h-4" />
        </button>

        <button
          type="button"
          aria-label="Điện thoại"
          onClick={() => {
            setActionMenuOpen(false);
            setShopOpen(false);
            setBagOpen(false);
            setPhoneOpen((v) => !v);
          }}
          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl border shadow-md flex items-center justify-center transition-transform active:scale-95 ${
            phoneOpen
              ? 'bg-sky-500 border-sky-800 text-white'
              : 'bg-slate-900 border-slate-700 text-white hover:bg-slate-800'
          }`}
        >
          <Smartphone className="w-4 h-4" />
        </button>
      </div>

      {/* Room Edit Mode Quick Dock */}
      {activeMap === 'house' &&
        isEditMode &&
        !bagOpen &&
        !shopOpen &&
        !phoneOpen && (
          <EditModeDock
            inventoryCounts={inventoryCounts}
            placedCounts={placedCounts}
            selectedItemName={selectedItemName}
            onPlaceFromBag={handlePlaceFromBag}
            onStoreSelected={handleStoreSelected}
            onOpenFullBag={() => setBagOpen(true)}
            onExitEditMode={() => {
              setIsEditMode(false);
              setSelectedInstanceId(null);
            }}
          />
        )}

      {/* Action Popover */}
      {actionMenuOpen && (
        <ActionMenu
          activeAction={manualAction}
          onSelectAction={handleSelectAction}
          hasHoaThanEquipped={isHoaThanEquipped}
          hoaThanLevel={
            upgradeState.hoaThanLevel >= 3
              ? 3
              : upgradeState.hoaThanLevel === 2
                ? 2
                : 1
          }
          onCastHoaThan={handleCastHoaThan}
          onCastSpiritFly={
            upgradeState.hoaThanLevel >= 3 ? handleCastSpiritFly : undefined
          }
          onClose={() => setActionMenuOpen(false)}
        />
      )}

      {/* Pot Shop Modal (Tiệm Chậu at Thị Trấn left edge) */}
      {activeMap === 'xom_cui' && potShopOpen && (
        <PotShopModal
          coins={coins}
          potInventory={potInventory}
          onBuyPot={handleBuyPot}
          onClose={() => setPotShopOpen(false)}
        />
      )}

      {/* Forge Modal (Lò Rèn on the plot in front of Tiệm Chậu) */}
      {activeMap === 'xom_cui' && forgeOpen && (
        <ForgeModal
          coins={coins}
          ownsPickaxe={ownsPickaxe}
          isHoldingPickaxe={effectiveConfig.handId === 'wooden_pickaxe'}
          pickaxeDurability={pickaxeDurability}
          oreInventory={oreInventory}
          jewelryInventory={jewelryInventory}
          onBuyPickaxe={handleBuyPickaxe}
          onToggleHoldPickaxe={handleTogglePickaxe}
          onRepairPickaxe={() => handleRepairPickaxe()}
          onForgeJewelry={handleForgeJewelry}
          onSellJewelrySelection={handleSellJewelrySelection}
          onClose={() => setForgeOpen(false)}
        />
      )}

      {/* Seasonal Upgrade Stall Modal (Quầy Nâng Cấp on Lot 5) */}
      {activeMap === 'xom_cui' && upgradeStallOpen && (
        <UpgradeStallModal
          coins={coins}
          oreInventory={oreInventory}
          hoaThanLevel={upgradeState.hoaThanLevel}
          isHoaThanEquipped={isHoaThanEquipped}
          onBuyLevel1={handleBuyHoaThanLevel1}
          onUpgradeLevel2={handleUpgradeHoaThanLevel2}
          onUpgradeLevel3={handleUpgradeHoaThanLevel3}
          onToggleEquip={handleToggleHoaThanEquip}
          onClose={() => setUpgradeStallOpen(false)}
        />
      )}

      {/* Fishing Tackle Shop Modal (Quầy Cần Câu beside Thị Trấn river) */}
      {activeMap === 'xom_cui' && fishingStallOpen && (
        <FishingStallModal
          coins={coins}
          ownsBambooRod={ownsBambooRod}
          isHoldingRod={effectiveConfig.handId === 'bamboo_rod'}
          fishInventory={fishInventory}
          onBuyBambooRod={handleBuyBambooRod}
          onToggleHoldRod={handleToggleBambooRod}
          onSellFishSelection={handleSellFishSelection}
          onClose={() => setFishingStallOpen(false)}
        />
      )}

      {/* Bảng Cáo Thị Đơn Hàng Thị Trấn Modal */}
      {activeMap === 'xom_cui' && villageOrderOpen && (
        <VillageOrderModal
          coins={coins}
          orderState={villageOrders}
          farmInventory={farmInventory}
          fishInventory={fishInventory}
          onDeliverWholeOrder={handleDeliverWholeVillageOrder}
          onClose={() => setVillageOrderOpen(false)}
        />
      )}

      {/* Bảng Đơn Hàng Xe Bò (Light-Blue 2x4 Hay Day Panel) Modal */}
      {activeMap === 'xom_cui' && oxcartOrderOpen && (
        <OxcartOrderModal
          coins={coins}
          slips={oxcartOrders.slips}
          farmInventory={farmInventory}
          onDeliverSlip={handleDeliverOxcartSlip}
          onDeleteSlip={handleDeleteOxcartSlip}
          onClose={() => setOxcartOrderOpen(false)}
        />
      )}

      {/* Tiệm Tóc Chị Hai Modal */}
      {activeMap === 'xom_cui' && hairSalonOpen && (
        <HairSalonModal
          coins={coins}
          ownedHairs={ownedHairs}
          currentHairStyle={config.hairStyle}
          currentHairColor={config.hairColor}
          onChangeHairColor={(hex) =>
            setConfig((prev) => ({ ...prev, hairColor: hex }))
          }
          onBuyHair={handleBuyHair}
          onEquipHair={handleEquipHair}
          onClose={() => setHairSalonOpen(false)}
        />
      )}

      {/* Nhà May Sài Gòn Tân Thời Modal */}
      {activeMap === 'xom_cui' && boutiqueShopOpen && (
        <BoutiqueShopModal
          coins={coins}
          ownedPresets={ownedPresets}
          ownedTops={ownedTops}
          ownedBottoms={ownedBottoms}
          currentSetId={config.setId}
          currentTopId={config.topId}
          currentBottomId={config.bottomId}
          currentHairStyle={config.hairStyle}
          onBuySetBundle={handleBuySetBundle}
          onEquipSetBundle={handleEquipSetBundle}
          onBuyCasualTop={handleBuyCasualTop}
          onEquipCasualTop={handleEquipCasualTop}
          onBuyCasualBottom={handleBuyCasualBottom}
          onEquipCasualBottom={handleEquipCasualBottom}
          onClose={() => setBoutiqueShopOpen(false)}
        />
      )}

      {/* Trạm Thú Cưng Thị Trấn Modal */}
      {activeMap === 'xom_cui' && petStationOpen && (
        <PetStationModal
          coins={coins}
          ownedPets={petsState.ownedPets}
          equippedPetId={petsState.equippedPetId}
          onBuyPet={handleBuyPet}
          onToggleEquipPet={handleToggleEquipPet}
          onClose={() => setPetStationOpen(false)}
        />
      )}

      {/* Đồ Chơi & Phụ Kiện Modal */}
      {activeMap === 'xom_cui' && toyShopOpen && (
        <ToyShopModal
          coins={coins}
          ownedHands={ownedHands}
          ownedBacks={ownedBacks}
          ownedHeadwear={ownedHeadwear}
          currentHandId={effectiveConfig.handId}
          currentBackId={effectiveConfig.backId}
          currentHeadwearId={effectiveConfig.headwearId}
          onBuyAccessory={handleBuyToyAccessory}
          onEquipAccessory={handleEquipToyAccessory}
          onClose={() => setToyShopOpen(false)}
        />
      )}

      {/* Showroom · Thú Cưỡi (Coming soon) Modal on Lot 2 */}
      {activeMap === 'xom_cui' && showroomOpen && (
        <ShowroomModal
          coins={coins}
          onClose={() => setShowroomOpen(false)}
        />
      )}

      {/* Garden Modals (Vườn): Plant Radial, Pot Swap, Farm Kitchen, Warehouse, Bus Shop & Animal Care */}
      {activeMap === 'garden' && activeGardenSlot?.mode === 'plant' && (
        <PlantRadialMenu
          slotIndex={activeGardenSlot.slotIndex}
          currentPotId={gardenPots[activeGardenSlot.slotIndex] ?? 'dat_nung'}
          anchorX={activeGardenSlot.anchorX}
          anchorY={activeGardenSlot.anchorY}
          coins={coins}
          plantedCrop={gardenPlants[activeGardenSlot.slotIndex] ?? null}
          dragTool={dragTool}
          onSelectPlantTap={handleSelectGardenPlant}
          onHarvestOrClearTap={handleHarvestOrClearPlant}
          onStartDragTool={handleStartDragTool}
          onOutOfCoins={(neededCoins, itemName) =>
            showCoinWarning(`Hết xu! Cần ${neededCoins} Xu cho ${itemName}.`)
          }
          onClose={() => setActiveGardenSlot(null)}
        />
      )}

      {activeMap === 'garden' && activeGardenSlot?.mode === 'pot' && (
        <PotSlotModal
          action={activeGardenSlot}
          currentPotId={gardenPots[activeGardenSlot.slotIndex] ?? 'dat_nung'}
          potInventory={potInventory}
          onSwapPot={handleSwapGardenPot}
          onGoToPotShop={() => {
            setActiveGardenSlot(null);
            handleSwitchMap('xom_cui');
            setXomCuiSpawn({ x: 240, y: 716 });
            setPotShopOpen(true);
          }}
          onClose={() => setActiveGardenSlot(null)}
        />
      )}

      {activeMap === 'garden' && activeFarmBuilding === 'kitchen' && (
        <FarmKitchenModal
          coins={coins}
          farmInventory={farmInventory}
          kitchenState={kitchenState}
          onUnlockSlot={handleUnlockKitchenSlot}
          onStartCook={handleStartKitchenCook}
          onCollectSlot={handleCollectKitchenSlot}
          onClose={() => setActiveFarmBuilding(null)}
        />
      )}

      {activeMap === 'garden' && activeFarmBuilding === 'warehouse' && (
        <FarmWarehouseModal
          coins={coins}
          farmInventory={farmInventory}
          potInventory={potInventory}
          onSellCrop={handleSellFarmCrop}
          onSellProduce={handleSellFarmProduce}
          onSellProduct={handleSellFarmProduct}
          onClose={() => setActiveFarmBuilding(null)}
        />
      )}

      {activeMap === 'garden' && activeFarmBuilding === 'bus_shop' && (
        <FarmBusShopModal
          coins={coins}
          farmInventory={farmInventory}
          animals={farmAnimals}
          onBuyLivestock={handleBuyLivestock}
          onBuySupply={handleBuyFarmSupply}
          onSellCrop={handleSellFarmCrop}
          onSellProduce={handleSellFarmProduce}
          onSellProduct={handleSellFarmProduct}
          onClose={() => setActiveFarmBuilding(null)}
        />
      )}

      {activeMap === 'garden' &&
        activeAnimalId &&
        farmAnimals.find((a) => a.id === activeAnimalId) && (
          <AnimalActionModal
            animal={farmAnimals.find((a) => a.id === activeAnimalId)!}
            allAnimals={farmAnimals}
            farmInventory={farmInventory}
            onConfirmCureAll={handleConfirmCureAll}
            onConfirmFeedGroup={handleConfirmFeedGroup}
            onUseTestMedicine={handleUseTestMedicine}
            onSellAnimal={handleSellAnimal}
            onGoToBusShop={() => {
              setActiveAnimalId(null);
              setActiveFarmBuilding('bus_shop');
            }}
            onClose={() => setActiveAnimalId(null)}
          />
        )}

      {/* Quán Xá Cooking Panel & Decor Wall/Floor Modals (Lô số 4 Thị Trấn) */}
      {activeMap === 'restaurant' && cookingPanelOpen && (
        <CookingPanelModal
          coins={coins}
          acceptedOrders={acceptedRestaurantOrders}
          initialOrderId={cookingPreferredOrderId}
          pantryStock={restaurantState.pantryStock}
          onConsumeIngredient={handleConsumeRestaurantIngredient}
          onRestockIngredient={handleRestockRestaurantIngredient}
          onRestockMissingForOrder={handleRestockMissingForOrder}
          onServeFinishedDish={handleServeFinishedDish}
          onClose={() => {
            setCookingPanelOpen(false);
            setCookingPreferredOrderId(null);
          }}
        />
      )}

      {activeMap === 'restaurant' && restaurantDecorOpen && (
        <RestaurantDecorModal
          coins={coins}
          currentWallId={restaurantState.wallId}
          currentFloorId={restaurantState.floorId}
          unlockedWalls={restaurantState.unlockedWalls}
          unlockedFloors={restaurantState.unlockedFloors}
          decorInventory={restaurantState.decorInventory}
          placedDecor={restaurantState.placedDecor}
          isDecorEditMode={restaurantDecorEditMode}
          onToggleDecorEditMode={() => {
            setRestaurantDecorEditMode((v) => !v);
            setSelectedRestaurantDecorId(null);
            setRestaurantDecorOpen(false);
          }}
          onPlaceDecorFromBag={handlePlaceRestaurantDecorFromBag}
          onBuyWall={handleBuyRestaurantWall}
          onEquipWall={handleEquipRestaurantWall}
          onBuyFloor={handleBuyRestaurantFloor}
          onEquipFloor={handleEquipRestaurantFloor}
          onClose={() => setRestaurantDecorOpen(false)}
        />
      )}

      {/* Furniture Shop Modal */}
      {activeMap === 'house' && shopOpen && (
        <ShopModal
          coins={coins}
          inventoryCounts={inventoryCounts}
          onBuyItem={handleBuyItem}
          onClose={() => setShopOpen(false)}
        />
      )}

      {/* Furniture Bag Modal */}
      {activeMap === 'house' && bagOpen && (
        <BagModal
          coins={coins}
          inventoryCounts={inventoryCounts}
          placedCounts={placedCounts}
          isEditMode={isEditMode}
          onToggleEditMode={() => {
            setIsEditMode((v) => !v);
            setSelectedInstanceId(null);
            setBagOpen(false);
          }}
          onPlaceFromBag={handlePlaceFromBag}
          onClose={() => setBagOpen(false)}
        />
      )}

      {/* Landscape Smartphone Overlay */}
      {phoneOpen && (
        <PhoneOverlay
          config={effectiveConfig}
          onUpdateConfig={handlePhoneUpdateConfig}
          coins={coins}
          level={playerProgress.level}
          exp={playerProgress.exp}
          onRedeemCode={handleRedeemCode}
          ownsBambooRod={ownsBambooRod}
          onToggleBambooRod={handleToggleBambooRod}
          fishInventory={fishInventory}
          ownsPickaxe={ownsPickaxe}
          pickaxeDurability={pickaxeDurability}
          onTogglePickaxe={handleTogglePickaxe}
          onRepairPickaxe={handleRepairPickaxe}
          oreInventory={oreInventory}
          jewelryInventory={jewelryInventory}
          hoaThanLevel={upgradeState.hoaThanLevel}
          isHoaThanEquipped={isHoaThanEquipped}
          onToggleHoaThanEquip={handleToggleHoaThanEquip}
          ownedPresets={ownedPresets}
          ownedHairs={ownedHairs}
          ownedTops={ownedTops}
          ownedBottoms={ownedBottoms}
          ownedHeadwear={ownedHeadwear}
          ownedBacks={ownedBacks}
          ownedHands={ownedHands}
          ownedPets={petsState.ownedPets}
          equippedPetId={petsState.equippedPetId}
          onToggleEquipPet={handleToggleEquipPet}
          onClose={() => setPhoneOpen(false)}
        />
      )}

      {/* Level-Up & Rank S Bonus EXP Toast Banners */}
      {levelUpNotice && (
        <div className="fixed top-12 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
          <div className="px-4 py-2 rounded-2xl bg-amber-500/95 text-white border-2 border-amber-200 shadow-2xl flex items-center gap-2 text-xs sm:text-sm font-extrabold">
            <span>{levelUpNotice}</span>
          </div>
        </div>
      )}
      {!levelUpNotice && expBonusNotice && (
        <div className="fixed top-12 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
          <div className="px-3.5 py-1.5 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 text-white border-2 border-amber-200 shadow-2xl flex items-center gap-1.5 text-xs font-extrabold">
            <span>{expBonusNotice}</span>
          </div>
        </div>
      )}

      {/* Out-of-Coins Warning Banner */}
      {coinWarning && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
          <div className="px-4 py-2 rounded-2xl bg-rose-600/95 text-white border-2 border-rose-200 shadow-2xl flex items-center gap-2 text-xs sm:text-sm font-extrabold animate-bounce">
            <AlertTriangle className="w-4 h-4 text-amber-200 shrink-0" />
            <span>{coinWarning}</span>
          </div>
        </div>
      )}

      {/* Landscape-Only Guard on Portrait Phones */}
      {isPortrait && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center text-white">
          <div className="w-16 h-16 rounded-2xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center mb-4">
            <RotateCw className="w-8 h-8 text-sky-300" />
          </div>
          <p className="text-base font-bold">Xoay ngang màn hình để chơi</p>
        </div>
      )}
    </main>
  );
}
