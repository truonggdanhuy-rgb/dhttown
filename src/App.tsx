import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Backpack, Coins, Home, Map as MapIcon, Maximize2, Minimize2, Radar, RotateCw, Smartphone, Smile, Sun, Trees, Users } from 'lucide-react';
import { exitSafeFullscreen, installFullscreenSafetyGuards, isFullscreenActive, isFullscreenSupported, isStandaloneDisplayMode, requestSafeFullscreen, subscribeFullscreenChange, tryAutoFullscreenOnTouchClick } from './engine/displaySettings';
import { ActionResult, AuthResult, changeAccountPassword, clearPendingCloudBackup, DailyQuestProgress, DailyState, extractStateTimestamp, logoutPlayerAccount, markPendingCloudBackup, PersistedGameState, PlayerSession, readPendingCloudBackup, saveAccountGameState, saveAccountGameStateKeepalive, updatePlayerCharacterName, AccountSessionGuard } from './engine/authService';
import { CoinGiftAckPacket, CoinGiftPacket, isSharedMultiplayerMap, MultiplayerRoomManager } from './engine/multiplayerClient';
import { clearRemotePlayerSpriteCache } from './engine/playerNameplateRenderer';
import { ActionMenu, BagModal, EditModeDock, BankModal, BankState, DEFAULT_BANK_STATE, getBankDateLabel, parseSavedBankState } from './components/UtilityModals';
import { LobbyAuthScreen } from './components/LobbyAuthScreen';
import { getDailyMarketSnapshot, getMarketJewelrySellPrice, DEFAULT_OWNED_NAME_STICKERS, isValidNameStickerId, NameStickerItemId, findGiftCode, normalizeGiftCode, applyExpGain, DEFAULT_PLAYER_PROGRESS, PlayerProgressState } from './data/gameSystems';
import { ActiveRestaurantOrder, CookingPanelModal } from './components/CookingPanelModal';
import { DesertCanvas } from './components/DesertCanvas';
import { FishingStallModal, ForgeModal, UpgradeStallModal } from './components/CraftAndTradeModals';
import { HairSalonModal, BoutiqueShopModal, ShowroomModal, ToyShopModal } from './components/TownShopModals';
import { HouseGameplayCanvas } from './components/HouseGameplayCanvas';
import { hasSeenOnboardingGuide, markOnboardingGuideSeen, OnboardingGuideModal } from './components/OnboardingGuideModal';
import { OxcartOrderModal, VillageOrderModal } from './components/OrderModals';
import { CodeRedeemResult, PhoneOverlay } from './components/PhoneOverlay';
import { PlayerInteractOverlay, PlayerNoticeToast, SelectedRemotePlayer } from './components/PlayerInteractOverlay';
import { RestaurantCanvas } from './components/RestaurantCanvas';
import { RestaurantDecorModal, SanrioShopModal, FurnitureStoreModal, CollectionShopModal } from './components/DecorAndStoreModals';
import { PetStationModal, ClinicModal, EggStationModal } from './components/PetAndEggModals';
import { SanrioStoreCanvas } from './components/SanrioStoreCanvas';
import { XomCuiCanvas } from './components/XomCuiCanvas';
import { createDefaultRestaurantState, createStarterDecorInventory, createStarterPlacedDecor, DISH_BY_ID, DISH_CATALOG, DishId, getAllDishIngredients, INGREDIENT_BY_ID, INGREDIENT_CATALOG, IngredientId, PlacedRestaurantDecorItem, RESTAURANT_DECOR_BY_ID, RESTAURANT_DECOR_CATALOG, RESTAURANT_FLOOR_THEMES, RESTAURANT_STAFF_BY_MINUTES, RESTAURANT_WALL_THEMES, RestaurantDecorItemId, RestaurantFloorId, RestaurantSavedState, RestaurantWallId } from './data/restaurantCatalog';
import { Point2D, RESTAURANT_STALL, SANRIO_STORE_STALL } from './engine/xomCuiWorld';
import { SanrioCounterId } from './engine/sanrioStoreWorld';
import { BACK_OPTIONS, BOTTOM_OPTIONS, BoutiqueSingleBottomItem, BoutiqueSingleTopItem, DEFAULT_AVATAR_CONFIG, DEFAULT_HOUSE_THEMES, DEFAULT_OWNED_BACKS, DEFAULT_OWNED_BOTTOMS, DEFAULT_OWNED_HAIRS, DEFAULT_OWNED_HANDS, DEFAULT_OWNED_HEADWEAR, DEFAULT_OWNED_PRESETS, DEFAULT_OWNED_TOPS, FashionSetBundle, FURNITURE_CATALOG, getUnlockedFashionParts, HAIR_OPTIONS, HairSalonItem, HAND_OPTIONS, HEADWEAR_OPTIONS, PRESET_OPTIONS, TOP_OPTIONS, ToyShopItem } from './data/catalog';
import { BAMBOO_ROD_ITEM, createInitialFishInventory, FISH_BY_ID, FISH_CATALOG, FISH_STAMINA_MAX, FishId, FishInventoryMap, FishSpeciesMeta, resolveRegeneratedFishingStamina, canForgeJewelry, createInitialJewelryInventory, createInitialOreInventory, getPickaxeRepairCost, JEWELRY_BY_ID, JEWELRY_CATALOG, JewelryId, JewelryInventoryMap, createInitialFossilInventory, FOSSIL_BY_ID, FOSSIL_CATALOG, FossilId, FossilInventoryMap, FossilMeta, JewelryMeta, ORE_BY_ID, ORE_CATALOG, OreId, OreInventoryMap, OreMeta, PICKAXE_MAX_DURABILITY, pickRandomOreShard, METAL_DETECTOR_ITEM, WOODEN_PICKAXE_ITEM, canAffordUpgradeTier, DEFAULT_UPGRADES_STATE, getScepterTierSpec, getUpgradeTierSpec, PlayerUpgradesState, UpgradeItemId, UpgradeLevel, DEFAULT_MOUNTS_STATE, getMountMetaById, LiveMountId, PlayerMountsState } from './data/activityCatalogs';
import { applyEggStateDecay, canFeedEggPet, createOwnedEggPet, DEFAULT_EGG_PETS_STATE, DEFAULT_PETS_STATE, EGG_BUFF_PRICE, EGG_ESSENCE_PRICE, EGG_FEED_COSTS, EGG_PET_BY_ID, EggPetId, EggPetLevel, feedEggPet, instantMaxEggPet, parseSavedEggPetsState, PET_BY_ID, PetId, PlayerEggPetsState, PlayerPetsState } from './data/petCatalog';
import { loadMountManifest, loadPackManifest } from './engine/packLoader';
import { playForgeHammerSound, playHoaThanChargeSound, playHoaThanSpiritFlySound, playHoaThanSwingSound, playUpgradeSuccessSound, unlockMiningAudio } from './engine/gameAudio';
import { isAkatsukiFullSetEquipped, isPhucThanFullSetEquipped, isThuongQuanFullSetEquipped } from './engine/unifiedOutfitEngine';
import { playThuongQuanJudgeSound, playPhucThanBlessingSound, playAkatsukiCastSound } from './engine/outfitVfx';
import { playRitaEscanorCastSound } from './engine/specialVfx';
import { canDeliverWholeVillageOrder, canFulfillOxcartSlip, DailyVillageOrderState, deductFishByRarity, generateDailyVillageOrder, generateInitialOxcartOrders, generateOxcartSlip, getLocalDateKey, getOxcartSlipReward, getTotalVillageOrderReward, OXCART_DELETE_COOLDOWN_MS, OXCART_SLIP_COUNT, OxcartOrderSlip, OxcartOrdersState, resolveReadyOxcartSlips, VillageOrderRequirement } from './data/xomCuiOrders';
import { HOUSE_ROOMS_META, RoomDef, RoomId } from './engine/houseWorld';
import { AvatarConfig, BackId, BottomId, CharacterAction, FloorPatternId, FurnitureItemId, HairStyleId, HandId, HeadwearId, HouseThemeMap, PlacedFurnitureItem, TopId, WallPatternId } from './types/avatar';

const EMPTY_INVENTORY = Object.fromEntries(
  FURNITURE_CATALOG.map((item) => [item.id, 0])
) as Record<FurnitureItemId, number>;

const FLOOR_PAINT_PATTERN_MAP: Partial<Record<FurnitureItemId, FloorPatternId>> = {
  paint_floor_vn_tile: 'vn_tile',
  paint_floor_jp_tatami: 'jp_tatami',
  paint_floor_eu_herringbone: 'eu_herringbone',
  paint_floor_med_terracotta: 'med_terracotta',
  paint_floor_nordic_cream: 'nordic_cream',
  paint_floor_hellokitty: 'hellokitty',
};

const WALL_PAINT_PATTERN_MAP: Partial<Record<FurnitureItemId, WallPatternId>> = {
  paint_wall_daisy: 'daisy',
  paint_wall_nordic_sage: 'nordic_sage',
  paint_wall_jp_shoji: 'jp_shoji',
  paint_wall_eu_wainscot: 'eu_wainscot',
  paint_wall_med_lime: 'med_lime',
  paint_wall_hellokitty: 'hellokitty',
};

const VALID_WALL_ID_SET = new Set<string>(RESTAURANT_WALL_THEMES.map((t) => t.id));
const VALID_FLOOR_ID_SET = new Set<string>(
  RESTAURANT_FLOOR_THEMES.map((t) => t.id)
);

const VALID_DECOR_ID_SET = new Set<string>(
  RESTAURANT_DECOR_CATALOG.map((d) => d.id)
);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseSavedRestaurantState(parsed: any): RestaurantSavedState {
  const fallback = createDefaultRestaurantState();
  if (!parsed || typeof parsed !== 'object') return fallback;
  try {
    const hasServedBefore =
      typeof parsed?.totalServed === 'number' && parsed.totalServed > 0;
    const hasEarnedBefore =
      typeof parsed?.coinsEarned === 'number' && parsed.coinsEarned > 0;
    const shouldResetLegacyStarterStock =
      !parsed?.pantryZeroStarted && !hasServedBefore && !hasEarnedBefore;

    const pantryStock = { ...fallback.pantryStock };
    if (
      !shouldResetLegacyStarterStock &&
      parsed?.pantryStock &&
      typeof parsed.pantryStock === 'object'
    ) {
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
      // Nudge legacy starter bottom-left plant out of the take-away tea table corner
      placedDecor = placedDecor.map((it) =>
        it.instanceId === 'decor_plant_sw' && it.x < 185 && it.y > 530
          ? { ...it, x: 34, y: 434 }
          : it
      );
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
      pantryZeroStarted: true,
      staffHiredUntil:
        typeof parsed?.staffHiredUntil === 'number' &&
        Number.isFinite(parsed.staffHiredUntil) &&
        parsed.staffHiredUntil >= 0
          ? parsed.staffHiredUntil
          : 0,
      staffShiftMinutes: parsed?.staffShiftMinutes === 30 ? 30 : 15,
    };
  } catch {
    return fallback;
  }
}

const VALID_FURNITURE_ID_SET = new Set<string>(
  FURNITURE_CATALOG.map((item) => item.id)
);
const VALID_ROOM_ID_SET = new Set<string>(HOUSE_ROOMS_META.map((r) => r.id));

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseSavedHouseState(parsed: any): {
  inventoryCounts: Record<FurnitureItemId, number>;
  placedItems: PlacedFurnitureItem[];
} {
  const inventoryCounts: Record<FurnitureItemId, number> = {
    ...EMPTY_INVENTORY,
  };
  let placedItems: PlacedFurnitureItem[] = [];
  if (!parsed || typeof parsed !== 'object') {
    return { inventoryCounts, placedItems };
  }
  try {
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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseSavedPetsState(parsed: any): PlayerPetsState {
  if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_PETS_STATE };
  try {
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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseSavedMountsState(parsed: any): PlayerMountsState {
  if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_MOUNTS_STATE };
  try {
    const ownedMounts: LiveMountId[] = Array.isArray(parsed?.ownedMounts)
      ? Array.from(
          new Set(
            parsed.ownedMounts.filter(
              (id: unknown): id is LiveMountId =>
                typeof id === 'string' && id.trim().length > 0 && id !== 'none'
            )
          )
        )
      : [];
    const equippedMountId: LiveMountId | null =
      typeof parsed?.equippedMountId === 'string' &&
      ownedMounts.includes(parsed.equippedMountId as LiveMountId)
        ? (parsed.equippedMountId as LiveMountId)
        : null;
    return { ownedMounts, equippedMountId };
  } catch {
    return { ...DEFAULT_MOUNTS_STATE };
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseSavedUpgradesState(parsed: any): PlayerUpgradesState {
  if (!parsed || typeof parsed !== 'object') {
    return { ...DEFAULT_UPGRADES_STATE };
  }
  try {
    const lvRaw = parsed?.hoaThanLevel;
    const hoaThanLevel: UpgradeLevel =
      lvRaw === 3 ? 3 : lvRaw === 2 ? 2 : lvRaw === 1 ? 1 : 0;
    const ritaRaw = parsed?.ritaEscanorLevel;
    const ritaEscanorLevel: UpgradeLevel =
      ritaRaw === 3 ? 3 : ritaRaw === 2 ? 2 : ritaRaw === 1 ? 1 : 0;
    const eqRaw = parsed?.equippedUpgradeId;
    const equippedUpgradeId: UpgradeItemId | null =
      hoaThanLevel > 0 && eqRaw === 'hoa_than_scepter'
        ? 'hoa_than_scepter'
        : ritaEscanorLevel > 0 && eqRaw === 'rita_escanor_axe'
          ? 'rita_escanor_axe'
          : null;
    return { hoaThanLevel, ritaEscanorLevel, equippedUpgradeId };
  } catch {
    return { ...DEFAULT_UPGRADES_STATE };
  }
}

interface SavedMiningState {
  ownsPickaxe: boolean;
  ownsMetalDetector: boolean;
  pickaxeDurability: number;
  oreInventory: OreInventoryMap;
  jewelryInventory: JewelryInventoryMap;
  fossils: FossilInventoryMap;
  archaeologyBadges: number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseSavedMiningState(parsed: any): SavedMiningState {
  const fallback: SavedMiningState = {
    ownsPickaxe: false,
    ownsMetalDetector: false,
    pickaxeDurability: PICKAXE_MAX_DURABILITY,
    oreInventory: createInitialOreInventory(),
    jewelryInventory: createInitialJewelryInventory(),
    fossils: createInitialFossilInventory(),
    archaeologyBadges: 0,
  };
  if (!parsed || typeof parsed !== 'object') return fallback;
  try {
    if (typeof parsed?.ownsPickaxe === 'boolean') {
      fallback.ownsPickaxe = parsed.ownsPickaxe;
    }
    if (typeof parsed?.ownsMetalDetector === 'boolean') {
      fallback.ownsMetalDetector = parsed.ownsMetalDetector;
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
    if (parsed?.fossils && typeof parsed.fossils === 'object') {
      for (const f of FOSSIL_CATALOG) {
        const val = parsed.fossils[f.id];
        if (typeof val === 'number' && val >= 0) {
          fallback.fossils[f.id] = Math.floor(val);
        }
      }
    }
    if (
      typeof parsed?.archaeologyBadges === 'number' &&
      Number.isFinite(parsed.archaeologyBadges) &&
      parsed.archaeologyBadges >= 0
    ) {
      fallback.archaeologyBadges = Math.floor(parsed.archaeologyBadges);
    }
    return fallback;
  } catch {
    return fallback;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseSavedPlayerProgress(parsed: any): PlayerProgressState {
  if (!parsed || typeof parsed !== 'object') {
    return { ...DEFAULT_PLAYER_PROGRESS };
  }
  try {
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

const DAILY_LOGIN_REWARDS_APP = [
  { day: 1, coins: 60, exp: 1 },
  { day: 2, coins: 80, exp: 1 },
  { day: 3, coins: 110, exp: 2 },
  { day: 4, coins: 140, exp: 2 },
  { day: 5, coins: 170, exp: 3 },
  { day: 6, coins: 220, exp: 3 },
  { day: 7, coins: 420, exp: 8 },
] as const;

const DAILY_QUEST_REWARDS_APP = {
  fish: { target: 4, coins: 55, exp: 2 },
  mine: { target: 4, coins: 55, exp: 2 },
  serve: { target: 3, coins: 70, exp: 3 },
  oxcart: { target: 1, coins: 90, exp: 4 },
} as const;

function getDailyDateKey(offsetDays = 0): string {
  const d = new Date();
  if (offsetDays !== 0) d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function createDefaultDailyState(): DailyState {
  return {
    loginStreak: 0,
    lastLoginClaimDate: null,
    questDate: getDailyDateKey(),
    questProgress: { fish: 0, mine: 0, serve: 0, oxcart: 0 },
    claimedQuests: [],
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseSavedDailyState(parsed: any): DailyState {
  const today = getDailyDateKey();
  if (!parsed || typeof parsed !== 'object') return createDefaultDailyState();
  const rawStreak =
    typeof parsed.loginStreak === 'number' && Number.isFinite(parsed.loginStreak)
      ? Math.max(0, Math.min(7, Math.floor(parsed.loginStreak)))
      : 0;
  const lastLoginClaimDate =
    typeof parsed.lastLoginClaimDate === 'string' ? parsed.lastLoginClaimDate : null;
  const sameDay = parsed.questDate === today;
  const qp = sameDay && parsed.questProgress && typeof parsed.questProgress === 'object'
    ? parsed.questProgress
    : {};
  const toCount = (v: unknown) =>
    typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
  return {
    loginStreak: rawStreak,
    lastLoginClaimDate,
    questDate: today,
    questProgress: {
      fish: toCount(qp.fish),
      mine: toCount(qp.mine),
      serve: toCount(qp.serve),
      oxcart: toCount(qp.oxcart),
    },
    claimedQuests: sameDay && Array.isArray(parsed.claimedQuests)
      ? parsed.claimedQuests.filter((q: unknown): q is string => typeof q === 'string')
      : [],
  };
}

function getDailyLoginClaimInfo(daily: DailyState): {
  canClaimToday: boolean;
  nextDayIndex: number;
  claimedCount: number;
} {
  const today = getDailyDateKey();
  const yesterday = getDailyDateKey(-1);
  if (daily.lastLoginClaimDate === today) {
    const claimed = Math.max(1, Math.min(7, daily.loginStreak || 1));
    return { canClaimToday: false, nextDayIndex: claimed, claimedCount: claimed };
  }
  if (daily.lastLoginClaimDate === yesterday && daily.loginStreak > 0) {
    const next = daily.loginStreak >= 7 ? 1 : daily.loginStreak + 1;
    return {
      canClaimToday: true,
      nextDayIndex: next,
      claimedCount: next === 1 ? 0 : daily.loginStreak,
    };
  }
  return { canClaimToday: true, nextDayIndex: 1, claimedCount: 0 };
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
  ownedStickers: NameStickerItemId[];
  avatarConfig: AvatarConfig;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseSavedFashionState(parsed: any): SavedFashionState {
  const fallback: SavedFashionState = {
    ownedPresets: [...DEFAULT_OWNED_PRESETS],
    ownedHairs: [...DEFAULT_OWNED_HAIRS],
    ownedTops: [...DEFAULT_OWNED_TOPS],
    ownedBottoms: [...DEFAULT_OWNED_BOTTOMS],
    ownedHeadwear: [...DEFAULT_OWNED_HEADWEAR],
    ownedBacks: [...DEFAULT_OWNED_BACKS],
    ownedHands: [...DEFAULT_OWNED_HANDS],
    ownedStickers: [...DEFAULT_OWNED_NAME_STICKERS],
    avatarConfig: { ...DEFAULT_AVATAR_CONFIG },
  };
  if (!parsed || typeof parsed !== 'object') return fallback;
  try {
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
          rawHid === 'ba_ba_hair_female'
            ? 'ba_ba_non_la_female'
            : rawHid === 'hao_khi_v2_hair'
              ? 'hao_khi_hair'
              : rawHid === 'hao_khi_v2_female_hair'
                ? 'hao_khi_female_hair'
                : rawHid;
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
        const hid = rawId === 'hot_cocoa' ? 'milk_tea' : rawId;
        if (typeof hid === 'string' && VALID_HAND_ID_SET.has(hid as HandId)) {
          handSet.add(hid as HandId);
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
      } else if (avatarConfig.hairStyle === 'hao_khi_v2_hair') {
        avatarConfig.hairStyle = 'hao_khi_hair';
      } else if (avatarConfig.hairStyle === 'hao_khi_v2_female_hair') {
        avatarConfig.hairStyle = 'hao_khi_female_hair';
      }
      if ((avatarConfig.handId as string) === 'hot_cocoa') {
        avatarConfig.handId = 'milk_tea';
      }
      if ((avatarConfig.headwearId as string) === 'snow_beret') {
        avatarConfig.headwearId = 'none';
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
      if (!isValidNameStickerId(avatarConfig.nameStickerId)) {
        avatarConfig.nameStickerId = 'none';
      }
    }

    const stickerSet = new Set<NameStickerItemId>(DEFAULT_OWNED_NAME_STICKERS);
    if (Array.isArray(parsed?.ownedStickers)) {
      for (const rawSid of parsed.ownedStickers) {
        if (isValidNameStickerId(rawSid)) {
          stickerSet.add(rawSid);
        }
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
      ownedStickers: Array.from(stickerSet),
      avatarConfig,
    };
  } catch {
    return fallback;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseSavedXomCuiOrders(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  parsed: any,
  initialFishInventory: FishInventoryMap,
  initialOreInventory: OreInventoryMap,
  initialJewelryInventory: JewelryInventoryMap
): {
  villageOrders: DailyVillageOrderState;
  oxcartOrders: OxcartOrdersState;
} {
  const today = getLocalDateKey();
  const fallbackVillage = generateDailyVillageOrder(today);
  const fallbackOxcart = generateInitialOxcartOrders(
    initialFishInventory,
    initialOreInventory,
    initialJewelryInventory
  );

  if (!parsed || typeof parsed !== 'object') {
    return { villageOrders: fallbackVillage, oxcartOrders: fallbackOxcart };
  }
  try {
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
          if (r.kind === 'ore') return r.oreId in ORE_BY_ID;
          if (r.kind === 'jewelry') return r.jewelryId in JEWELRY_BY_ID;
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
              const r = req as {
                kind?: string;
                qty?: number;
                fishId?: string;
                oreId?: string;
                jewelryId?: string;
              };
              if (typeof r.qty !== 'number' || r.qty <= 0) return false;
              if (r.kind === 'fish' && typeof r.fishId === 'string') {
                return r.fishId in FISH_BY_ID;
              }
              if (r.kind === 'ore' && typeof r.oreId === 'string') {
                return r.oreId in ORE_BY_ID;
              }
              if (r.kind === 'jewelry' && typeof r.jewelryId === 'string') {
                return r.jewelryId in JEWELRY_BY_ID;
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
          initialFishInventory,
          initialOreInventory,
          initialJewelryInventory,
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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseSavedFishingState(parsed: any): SavedFishingState {
  const now = Date.now();
  const fallback: SavedFishingState = {
    ownsBambooRod: false,
    fishInventory: createInitialFishInventory(),
    fishingStamina: FISH_STAMINA_MAX,
    fishingStaminaUpdatedAt: now,
  };
  if (!parsed || typeof parsed !== 'object') return fallback;
  try {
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

function parseSavedCoins(val: unknown): number {
  if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
    return Math.floor(val);
  }
  return 150;
}

function computePersistSignature(state: PersistedGameState): string {
  const { clientSavedAt: _ignored, ...rest } = state;
  return JSON.stringify(rest);
}

export default function App() {
  const [session, setSession] = useState<PlayerSession | null>(null);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  const [cloudSaveWarning, setCloudSaveWarning] = useState<string | null>(null);
  const sessionRef = useRef<PlayerSession | null>(session);
  useEffect(() => {
    sessionRef.current = session;
  }, [session]);
  useEffect(() => {
    void loadPackManifest();
    void loadMountManifest();
  }, []);
  const hydratedPublicIdRef = useRef<string | null>(null);
  const sessionDisplacedRef = useRef<boolean>(false);
  const sessionGuardRef = useRef<AccountSessionGuard | null>(null);
  const saveDebounceTimerRef = useRef<number | null>(null);
  const retrySaveTimerRef = useRef<number | null>(null);
  const saveInFlightRef = useRef<boolean>(false);
  const queuedSaveRef = useRef<{
    session: PlayerSession;
    state: PersistedGameState;
  } | null>(null);
  const lastConfirmedSigRef = useRef<string>('');
  const hasDirtyUnsavedRef = useRef<boolean>(false);
  const skipNextSnapshotSaveRef = useRef<boolean>(false);
  const forceSyncOnHydrateRef = useRef<boolean>(false);
  const lastKeepaliveSigRef = useRef<string>('');
  const lastKeepaliveAtRef = useRef<number>(0);

  const roomManagerRef = useRef<MultiplayerRoomManager | null>(null);
  const [roomOnlineCount, setRoomOnlineCount] = useState<number>(1);
  const [accountCreatedAt, setAccountCreatedAt] = useState<number | undefined>(
    undefined
  );
  const [selectedRemotePlayer, setSelectedRemotePlayer] =
    useState<SelectedRemotePlayer | null>(null);
  const [selectedRemoteScreenPos, setSelectedRemoteScreenPos] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const fanAnchorRef = useRef<HTMLDivElement | null>(null);
  const [isSendingCoinGift, setIsSendingCoinGift] = useState(false);
  const [playerInteractNotice, setPlayerInteractNotice] =
    useState<PlayerNoticeToast | null>(null);
  const pendingGiftMapRef = useRef<
    Map<
      string,
      {
        amount: number;
        toName: string;
        retryTimer: number;
        timeoutTimer: number;
      }
    >
  >(new Map());

  const showPlayerInteractNotice = (
    kind: PlayerNoticeToast['kind'],
    message: string
  ) => {
    setPlayerInteractNotice({
      id: Date.now() + Math.floor(Math.random() * 1000),
      kind,
      message,
    });
  };

  const handleSelectRemotePlayer = (
    target: SelectedRemotePlayer | null,
    screenPos?: { x: number; y: number } | null
  ) => {
    setSelectedRemotePlayer(target);
    const nextPos = target ? (screenPos ?? null) : null;
    setSelectedRemoteScreenPos(nextPos);
    if (fanAnchorRef.current) {
      fanAnchorRef.current.style.transform = nextPos
        ? `translate3d(${Math.round(nextPos.x)}px, ${Math.round(nextPos.y)}px, 0)`
        : 'translate3d(-9999px, -9999px, 0)';
    }
  };

  const handleUpdateSelectedRemoteScreenPos = (
    pos: { x: number; y: number } | null
  ) => {
    if (!fanAnchorRef.current) return;
    fanAnchorRef.current.style.transform = pos
      ? `translate3d(${Math.round(pos.x)}px, ${Math.round(pos.y)}px, 0)`
      : 'translate3d(-9999px, -9999px, 0)';
  };

  const initialFashion = useMemo(() => parseSavedFashionState(null), []);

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
  const [ownedStickers, setOwnedStickers] = useState<NameStickerItemId[]>(
    () => initialFashion.ownedStickers
  );
  const [manualAction, setManualAction] = useState<CharacterAction | null>(
    null
  );
  const [houseThemes] =
    useState<HouseThemeMap>(DEFAULT_HOUSE_THEMES);
  const [activeRoomId, setActiveRoomId] = useState<RoomDef['id']>('living');

  const [phoneOpen, setPhoneOpen] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() =>
    isFullscreenActive()
  );
  const [fullscreenNotice, setFullscreenNotice] = useState<string | null>(null);
  const fullscreenNoticeTimerRef = useRef<number | null>(null);

  const [coins, setCoins] = useState<number>(() => parseSavedCoins(null));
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
    () => parseSavedPlayerProgress(null)
  );
  const playerProgressRef = useRef<PlayerProgressState>(playerProgress);
  useEffect(() => {
    playerProgressRef.current = playerProgress;
  }, [playerProgress]);

  const [dailyState, setDailyState] = useState<DailyState>(() =>
    createDefaultDailyState()
  );
  const dailyStateRef = useRef<DailyState>(dailyState);
  useEffect(() => {
    dailyStateRef.current = dailyState;
  }, [dailyState]);

  const bumpDailyQuest = (kind: keyof DailyQuestProgress, amount = 1) => {
    const today = getDailyDateKey();
    const cur = dailyStateRef.current;
    const base: DailyState =
      cur.questDate === today
        ? cur
        : {
            ...cur,
            questDate: today,
            questProgress: { fish: 0, mine: 0, serve: 0, oxcart: 0 },
            claimedQuests: [],
          };
    const next: DailyState = {
      ...base,
      questProgress: {
        ...base.questProgress,
        [kind]: (base.questProgress[kind] ?? 0) + amount,
      },
    };
    dailyStateRef.current = next;
    setDailyState(next);
  };

  const flushDailyImmediate = (nextDaily: DailyState) => {
    const immediateSnapshot: PersistedGameState = {
      ...latestSnapshotRef.current,
      clientSavedAt: Date.now(),
      coins: coinsRef.current,
      playerProgress: playerProgressRef.current,
      daily: nextDaily,
    };
    latestSnapshotRef.current = immediateSnapshot;
    hasDirtyUnsavedRef.current = true;
    const activeSession = sessionRef.current;
    if (
      activeSession &&
      !activeSession.needsCharacterName &&
      !sessionDisplacedRef.current &&
      hydratedPublicIdRef.current === activeSession.publicId
    ) {
      flushCloudSaveRef.current(activeSession, immediateSnapshot);
    }
  };

  const handleClaimDailyLogin = (): boolean => {
    const today = getDailyDateKey();
    const cur = dailyStateRef.current;
    const info = getDailyLoginClaimInfo(cur);
    if (!info.canClaimToday) return false;
    const reward = DAILY_LOGIN_REWARDS_APP[info.nextDayIndex - 1];
    if (!reward) return false;
    addCoins(reward.coins);
    gainExp(reward.exp);
    const next: DailyState = {
      ...cur,
      loginStreak: info.nextDayIndex,
      lastLoginClaimDate: today,
      questDate: cur.questDate === today ? cur.questDate : today,
      questProgress:
        cur.questDate === today
          ? cur.questProgress
          : { fish: 0, mine: 0, serve: 0, oxcart: 0 },
      claimedQuests: cur.questDate === today ? cur.claimedQuests : [],
    };
    dailyStateRef.current = next;
    setDailyState(next);
    flushDailyImmediate(next);
    return true;
  };

  const handleClaimDailyQuest = (kind: keyof DailyQuestProgress): boolean => {
    const today = getDailyDateKey();
    const cur = dailyStateRef.current;
    const base = parseSavedDailyState(cur);
    const spec = DAILY_QUEST_REWARDS_APP[kind];
    if (!spec) return false;
    if (base.claimedQuests.includes(kind)) return false;
    if ((base.questProgress[kind] ?? 0) < spec.target) return false;
    addCoins(spec.coins);
    gainExp(spec.exp);
    const next: DailyState = {
      ...base,
      questDate: today,
      claimedQuests: [...base.claimedQuests, kind],
    };
    dailyStateRef.current = next;
    setDailyState(next);
    flushDailyImmediate(next);
    return true;
  };

  const hasClaimableDaily = useMemo(() => {
    const normalized = parseSavedDailyState(dailyState);
    if (getDailyLoginClaimInfo(normalized).canClaimToday) return true;
    const keys: Array<keyof DailyQuestProgress> = ['fish', 'mine', 'serve', 'oxcart'];
    return keys.some(
      (k) =>
        !normalized.claimedQuests.includes(k) &&
        normalized.questProgress[k] >= DAILY_QUEST_REWARDS_APP[k].target
    );
  }, [dailyState]);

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
    if (
      !entry.reusable &&
      playerProgressRef.current.redeemedCodes.includes(entry.code)
    ) {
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

    const nextRedeemedCodes =
      !entry.reusable &&
      !playerProgressRef.current.redeemedCodes.includes(entry.code)
        ? [...playerProgressRef.current.redeemedCodes, entry.code]
        : playerProgressRef.current.redeemedCodes;

    const baseProgress: PlayerProgressState = {
      ...playerProgressRef.current,
      redeemedCodes: nextRedeemedCodes,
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

    // Persist gift-code reward & redeemedCodes immediately so sudden exit never loses it
    const immediateSnapshot: PersistedGameState = {
      ...latestSnapshotRef.current,
      clientSavedAt: Date.now(),
      coins: coinsRef.current,
      playerProgress: playerProgressRef.current,
      mining: {
        ...latestSnapshotRef.current.mining,
        oreInventory: oreInventoryRef.current,
      },
    };
    latestSnapshotRef.current = immediateSnapshot;
    hasDirtyUnsavedRef.current = true;
    const activeSession = sessionRef.current;
    if (
      activeSession &&
      !activeSession.needsCharacterName &&
      !sessionDisplacedRef.current &&
      hydratedPublicIdRef.current === activeSession.publicId
    ) {
      flushCloudSaveRef.current(activeSession, immediateSnapshot);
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

  const initialHouse = useMemo(() => parseSavedHouseState(null), []);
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
  const [furnitureStoreOpen, setFurnitureStoreOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(
    null
  );
  const [sittingInstanceId, setSittingInstanceId] = useState<string | null>(
    null
  );

  const [forgeOpen, setForgeOpen] = useState(false);
  const [upgradeStallOpen, setUpgradeStallOpen] = useState(false);
  const [mapMenuOpen, setMapMenuOpen] = useState(false);
  const [fishingStallOpen, setFishingStallOpen] = useState(false);
  const [villageOrderOpen, setVillageOrderOpen] = useState(false);
  const [oxcartOrderOpen, setOxcartOrderOpen] = useState(false);
  const [hairSalonOpen, setHairSalonOpen] = useState(false);
  const [boutiqueShopOpen, setBoutiqueShopOpen] = useState(false);
  const [petStationOpen, setPetStationOpen] = useState(false);
  const [eggStationOpen, setEggStationOpen] = useState(false);
  const [clinicOpen, setClinicOpen] = useState(false);
  const [toyShopOpen, setToyShopOpen] = useState(false);
  const [showroomOpen, setShowroomOpen] = useState(false);
  const [collectionShopOpen, setCollectionShopOpen] = useState(false);
  const [sanrioCounterModal, setSanrioCounterModal] =
    useState<SanrioCounterId | null>(null);
  const [petsState, setPetsState] = useState<PlayerPetsState>(() =>
    parseSavedPetsState(null)
  );
  const [eggPetsState, setEggPetsState] = useState<PlayerEggPetsState>(() => ({
    ...DEFAULT_EGG_PETS_STATE,
  }));
  const [mountsState, setMountsState] = useState<PlayerMountsState>(() =>
    parseSavedMountsState(null)
  );
  const [upgradeState, setUpgradeState] = useState<PlayerUpgradesState>(
    () => parseSavedUpgradesState(null)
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
  const [thuongQuanCastTrigger, setThuongQuanCastTrigger] = useState<{
    seq: number;
  } | null>(null);
  const thuongQuanCastSeqRef = useRef<number>(0);
  const [phucThanCastTrigger, setPhucThanCastTrigger] = useState<{
    seq: number;
  } | null>(null);
  const phucThanCastSeqRef = useRef<number>(0);
  const [akatsukiCastTrigger, setAkatsukiCastTrigger] = useState<{
    seq: number;
  } | null>(null);
  const akatsukiCastSeqRef = useRef<number>(0);
  const [eggGiftRainTrigger, setEggGiftRainTrigger] = useState<{
    seq: number;
  } | null>(null);
  const eggGiftRainSeqRef = useRef<number>(0);
  const [ritaEscanorCastTrigger, setRitaEscanorCastTrigger] = useState<{
    seq: number;
    tier: 1 | 2 | 3;
  } | null>(null);
  const ritaEscanorCastSeqRef = useRef<number>(0);
  const initialFishing = useMemo(() => parseSavedFishingState(null), []);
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

  const initialMining = useMemo(() => parseSavedMiningState(null), []);
  const [ownsPickaxe, setOwnsPickaxe] = useState<boolean>(
    () => initialMining.ownsPickaxe
  );
  const [ownsMetalDetector, setOwnsMetalDetector] = useState<boolean>(
    () => initialMining.ownsMetalDetector
  );
  const [bankState, setBankState] = useState<BankState>(() => ({
    ...DEFAULT_BANK_STATE,
  }));
  const bankStateRef = useRef<BankState>(bankState);
  useEffect(() => {
    bankStateRef.current = bankState;
  }, [bankState]);
  const [bankOpen, setBankOpen] = useState(false);
  const [detectorPulseKey, setDetectorPulseKey] = useState(0);
  const [detectorToast, setDetectorToast] = useState<string | null>(null);
  const [fossilProximity, setFossilProximity] = useState<
    'idle' | 'far' | 'near' | 'closer' | 'dig'
  >('idle');
  const [fossilActionTrigger, setFossilActionTrigger] = useState<{
    seq: number;
  }>({ seq: 0 });
  const [fossils, setFossils] = useState<FossilInventoryMap>(
    () => initialMining.fossils
  );
  const fossilsRef = useRef<FossilInventoryMap>(fossils);
  useEffect(() => {
    fossilsRef.current = fossils;
  }, [fossils]);
  const [archaeologyBadges, setArchaeologyBadges] = useState<number>(
    () => initialMining.archaeologyBadges
  );
  const archaeologyBadgesRef = useRef<number>(archaeologyBadges);
  useEffect(() => {
    archaeologyBadgesRef.current = archaeologyBadges;
  }, [archaeologyBadges]);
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

  const initialOrders = useMemo(
    () =>
      parseSavedXomCuiOrders(
        null,
        initialFishing.fishInventory,
        initialMining.oreInventory,
        initialMining.jewelryInventory
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const [villageOrders, setVillageOrders] = useState<DailyVillageOrderState>(
    () => initialOrders.villageOrders
  );
  const [oxcartOrders, setOxcartOrders] = useState<OxcartOrdersState>(
    () => initialOrders.oxcartOrders
  );

  const [restaurantState, setRestaurantState] = useState<RestaurantSavedState>(() =>
    parseSavedRestaurantState(null)
  );
  const restaurantStateRef = useRef<RestaurantSavedState>(restaurantState);
  useEffect(() => {
    restaurantStateRef.current = restaurantState;
  }, [restaurantState]);

  const [acceptedRestaurantOrders, setAcceptedRestaurantOrders] = useState<
    ActiveRestaurantOrder[]
  >([]);
  const acceptedRestaurantOrdersRef = useRef<ActiveRestaurantOrder[]>(
    acceptedRestaurantOrders
  );
  useEffect(() => {
    acceptedRestaurantOrdersRef.current = acceptedRestaurantOrders;
  }, [acceptedRestaurantOrders]);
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
    'xom_cui' | 'desert' | 'house' | 'sanrio_store' | 'restaurant'
  >('xom_cui');
  const [xomCuiSpawn, setXomCuiSpawn] = useState<Point2D | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [isPortrait, setIsPortrait] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideIsFirstTime, setGuideIsFirstTime] = useState(false);
  const isNewAccountRef = useRef(false);

  const applyPersistedAccountState = (
    rawBlob: Record<string, unknown> | null,
    charName: string,
    sessionCreatedAt?: number
  ) => {
    const rawCreatedAt =
      typeof rawBlob?.accountCreatedAt === 'number' &&
      Number.isFinite(rawBlob.accountCreatedAt) &&
      rawBlob.accountCreatedAt > 0
        ? rawBlob.accountCreatedAt
        : undefined;
    const resolvedCreatedAt =
      rawCreatedAt && sessionCreatedAt
        ? Math.min(rawCreatedAt, sessionCreatedAt)
        : (rawCreatedAt ?? sessionCreatedAt);
    setAccountCreatedAt(resolvedCreatedAt);

    const fashion = parseSavedFashionState(rawBlob?.fashion ?? null);
    fashion.avatarConfig = {
      ...fashion.avatarConfig,
      name: charName || 'Nhân vật',
    };
    const nextCoins = parseSavedCoins(rawBlob?.coins);
    const nextProgress = parseSavedPlayerProgress(rawBlob?.playerProgress ?? null);
    const nextHouse = parseSavedHouseState(rawBlob?.house ?? null);
    const nextRestaurant = parseSavedRestaurantState(rawBlob?.restaurant ?? null);
    const nextFishing = parseSavedFishingState(rawBlob?.fishing ?? null);
    const nextMining = parseSavedMiningState(rawBlob?.mining ?? null);
    const nextUpgrades = parseSavedUpgradesState(rawBlob?.upgrades ?? null);
    const nextPets = parseSavedPetsState(rawBlob?.pets ?? null);
    const nextEggPets = parseSavedEggPetsState(rawBlob?.eggPets ?? null);
    const nextMounts = parseSavedMountsState(rawBlob?.mounts ?? null);
    const nextOrders = parseSavedXomCuiOrders(
      rawBlob?.xomCuiOrders ?? null,
      nextFishing.fishInventory,
      nextMining.oreInventory,
      nextMining.jewelryInventory
    );

    const nextDaily = parseSavedDailyState(rawBlob?.daily ?? null);
    const nextBank = parseSavedBankState(rawBlob?.bank ?? null);
    coinsRef.current = nextCoins;
    setCoins(nextCoins);

    playerProgressRef.current = nextProgress;
    setPlayerProgress(nextProgress);

    dailyStateRef.current = nextDaily;
    setDailyState(nextDaily);

    bankStateRef.current = nextBank;
    setBankState(nextBank);

    setConfig(fashion.avatarConfig);
    setOwnedPresets(fashion.ownedPresets);
    setOwnedHairs(fashion.ownedHairs);
    setOwnedTops(fashion.ownedTops);
    setOwnedBottoms(fashion.ownedBottoms);
    setOwnedHeadwear(fashion.ownedHeadwear);
    setOwnedBacks(fashion.ownedBacks);
    setOwnedHands(fashion.ownedHands);
    setOwnedStickers(fashion.ownedStickers);

    inventoryCountsRef.current = nextHouse.inventoryCounts;
    setInventoryCounts(nextHouse.inventoryCounts);
    setPlacedItems(nextHouse.placedItems);

    restaurantStateRef.current = nextRestaurant;
    setRestaurantState(nextRestaurant);

    setOwnsBambooRod(nextFishing.ownsBambooRod);
    fishInventoryRef.current = nextFishing.fishInventory;
    setFishInventory(nextFishing.fishInventory);
    setFishingStaminaState({
      stamina: nextFishing.fishingStamina,
      updatedAt: nextFishing.fishingStaminaUpdatedAt,
    });

    setOwnsPickaxe(nextMining.ownsPickaxe);
    setOwnsMetalDetector(nextMining.ownsMetalDetector);
    pickaxeDurabilityRef.current = nextMining.pickaxeDurability;
    setPickaxeDurability(nextMining.pickaxeDurability);
    oreInventoryRef.current = nextMining.oreInventory;
    setOreInventory(nextMining.oreInventory);
    jewelryInventoryRef.current = nextMining.jewelryInventory;
    setJewelryInventory(nextMining.jewelryInventory);
    fossilsRef.current = nextMining.fossils;
    setFossils(nextMining.fossils);
    archaeologyBadgesRef.current = nextMining.archaeologyBadges;
    setArchaeologyBadges(nextMining.archaeologyBadges);

    setUpgradeState(nextUpgrades);
    setPetsState(nextPets);
    setEggPetsState(nextEggPets);
    setMountsState(nextMounts);
    setVillageOrders(nextOrders.villageOrders);
    setOxcartOrders(nextOrders.oxcartOrders);

    savedHandBeforeRodRef.current = 'none';
    setActiveMap('xom_cui');
    setActiveRoomId('living');
    setXomCuiSpawn(null);
    setZoom(1);
    setPhoneOpen(false);
    setActionMenuOpen(false);
    setMapMenuOpen(false);
    setBagOpen(false);
    setFurnitureStoreOpen(false);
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
    setCollectionShopOpen(false);
    setCookingPanelOpen(false);
    setRestaurantDecorOpen(false);
    setRestaurantDecorEditMode(false);
    setSelectedRestaurantDecorId(null);
    setAcceptedRestaurantOrders([]);
    setDeliveringRestaurantOrder(null);
    setIsEditMode(false);
    setSelectedInstanceId(null);
    setSittingInstanceId(null);
    setManualAction(null);
    setSelectedRemotePlayer(null);
    setSelectedRemoteScreenPos(null);
    setHoaThanCastTrigger(null);
    setHoaThanSpiritFlyTrigger(null);
    setThuongQuanCastTrigger(null);
    setPhucThanCastTrigger(null);
  };

  const latestSnapshot = useMemo<PersistedGameState>(
    () => ({
      version: 1,
      accountCreatedAt,
      coins,
      playerProgress,
      fashion: {
        ownedPresets,
        ownedHairs,
        ownedTops,
        ownedBottoms,
        ownedHeadwear,
        ownedBacks,
        ownedHands,
        ownedStickers,
        avatarConfig: config,
      },
      house: {
        inventoryCounts,
        placedItems,
      },
      restaurant: restaurantState,
      fishing: {
        ownsBambooRod,
        fishInventory,
        fishingStamina: fishingStaminaState.stamina,
        fishingStaminaUpdatedAt: fishingStaminaState.updatedAt,
      },
      mining: {
        ownsPickaxe,
        ownsMetalDetector,
        pickaxeDurability,
        oreInventory,
        jewelryInventory,
        fossils,
        archaeologyBadges,
      },
      upgrades: upgradeState,
      pets: petsState,
      eggPets: eggPetsState,
      mounts: mountsState,
      xomCuiOrders: {
        villageOrders,
        oxcartOrders,
      },
      daily: dailyState,
      bank: bankState,
    }),
    [
      accountCreatedAt,
      coins,
      playerProgress,
      ownedPresets,
      ownedHairs,
      ownedTops,
      ownedBottoms,
      ownedHeadwear,
      ownedBacks,
      ownedHands,
      ownedStickers,
      config,
      inventoryCounts,
      placedItems,
      restaurantState,
      ownsBambooRod,
      fishInventory,
      fishingStaminaState,
      ownsPickaxe,
      ownsMetalDetector,
      pickaxeDurability,
      oreInventory,
      jewelryInventory,
      fossils,
      archaeologyBadges,
      upgradeState,
      petsState,
      eggPetsState,
      mountsState,
      villageOrders,
      oxcartOrders,
      dailyState,
      bankState,
    ]
  );
  const latestSnapshotRef = useRef<PersistedGameState>(latestSnapshot);

  const handleSessionDisplacedRef = useRef<(reason: string) => void>(() => {});
  handleSessionDisplacedRef.current = (reason: string) => {
    if (sessionDisplacedRef.current) return;
    sessionDisplacedRef.current = true;
    const active = sessionRef.current;

    if (saveDebounceTimerRef.current !== null) {
      window.clearTimeout(saveDebounceTimerRef.current);
      saveDebounceTimerRef.current = null;
    }
    if (retrySaveTimerRef.current !== null) {
      window.clearTimeout(retrySaveTimerRef.current);
      retrySaveTimerRef.current = null;
    }
    queuedSaveRef.current = null;
    hasDirtyUnsavedRef.current = false;

    if (active?.publicId) {
      clearPendingCloudBackup(active.publicId);
    }
    sessionGuardRef.current?.destroy();
    sessionGuardRef.current = null;
    roomManagerRef.current?.destroy();
    roomManagerRef.current = null;
    hydratedPublicIdRef.current = null;
    sessionRef.current = null;
    setCloudSaveWarning(null);
    setSessionNotice(reason);
    applyPersistedAccountState(null, '');
    setSession(null);
  };

  const runSerializedSaveRef = useRef<
    (targetSession: PlayerSession, stateToSave: PersistedGameState) => Promise<void>
  >(async () => {});
  runSerializedSaveRef.current = async (
    targetSession: PlayerSession,
    stateToSave: PersistedGameState
  ) => {
    if (
      sessionDisplacedRef.current ||
      sessionRef.current?.sessionToken !== targetSession.sessionToken
    ) {
      saveInFlightRef.current = false;
      queuedSaveRef.current = null;
      return;
    }

    saveInFlightRef.current = true;
    const savedSig = computePersistSignature(stateToSave);
    const res = await saveAccountGameState(targetSession, stateToSave);
    saveInFlightRef.current = false;

    if (
      sessionDisplacedRef.current ||
      sessionRef.current?.sessionToken !== targetSession.sessionToken
    ) {
      queuedSaveRef.current = null;
      return;
    }

    if (res.sessionExpired) {
      handleSessionDisplacedRef.current(
        res.error ||
          'Tài khoản này đã được đăng nhập ở nơi khác hoặc phiên đăng nhập đã hết hạn.'
      );
      return;
    }

    if (res.ok) {
      lastConfirmedSigRef.current = savedSig;
      if (computePersistSignature(latestSnapshotRef.current) === savedSig) {
        hasDirtyUnsavedRef.current = false;
      }
      setCloudSaveWarning(null);
      if (retrySaveTimerRef.current !== null) {
        window.clearTimeout(retrySaveTimerRef.current);
        retrySaveTimerRef.current = null;
      }
    } else if (targetSession.mode === 'supabase') {
      setCloudSaveWarning(
        'Mạng chập chờn — tiến trình đã lưu tạm trên máy và sẽ tự đồng bộ lại.'
      );
      if (retrySaveTimerRef.current === null) {
        retrySaveTimerRef.current = window.setTimeout(() => {
          retrySaveTimerRef.current = null;
          const cur = sessionRef.current;
          if (
            cur &&
            !cur.needsCharacterName &&
            !sessionDisplacedRef.current &&
            hydratedPublicIdRef.current === cur.publicId &&
            hasDirtyUnsavedRef.current
          ) {
            void runSerializedSaveRef.current(cur, {
              ...latestSnapshotRef.current,
              clientSavedAt: Date.now(),
            });
          }
        }, 5000);
      }
    }

    const nextQueued = queuedSaveRef.current;
    queuedSaveRef.current = null;
    if (
      nextQueued &&
      !sessionDisplacedRef.current &&
      sessionRef.current?.sessionToken === nextQueued.session.sessionToken
    ) {
      void runSerializedSaveRef.current(nextQueued.session, nextQueued.state);
    }
  };

  const flushCloudSaveRef = useRef<
    (targetSession: PlayerSession, stateToSave: PersistedGameState) => void
  >(() => {});
  flushCloudSaveRef.current = (
    targetSession: PlayerSession,
    stateToSave: PersistedGameState
  ) => {
    if (
      sessionDisplacedRef.current ||
      !targetSession ||
      targetSession.needsCharacterName ||
      hydratedPublicIdRef.current !== targetSession.publicId
    ) {
      return;
    }

    if (saveDebounceTimerRef.current !== null) {
      window.clearTimeout(saveDebounceTimerRef.current);
      saveDebounceTimerRef.current = null;
    }

    const stamped: PersistedGameState = {
      ...stateToSave,
      clientSavedAt: Date.now(),
    };
    latestSnapshotRef.current = stamped;
    hasDirtyUnsavedRef.current = true;

    if (targetSession.mode === 'supabase') {
      markPendingCloudBackup(targetSession.publicId, stamped);
    }

    if (saveInFlightRef.current) {
      queuedSaveRef.current = { session: targetSession, state: stamped };
      return;
    }
    void runSerializedSaveRef.current(targetSession, stamped);
  };

  // Synchronous local safety checkpoint + fast 220ms serialized cloud save on every tiny state change
  useEffect(() => {
    if (
      !session ||
      session.needsCharacterName ||
      sessionDisplacedRef.current ||
      hydratedPublicIdRef.current !== session.publicId
    ) {
      latestSnapshotRef.current = latestSnapshot;
      return;
    }

    const sig = computePersistSignature(latestSnapshot);
    if (skipNextSnapshotSaveRef.current) {
      skipNextSnapshotSaveRef.current = false;
      latestSnapshotRef.current = latestSnapshot;
      lastConfirmedSigRef.current = sig;
      hasDirtyUnsavedRef.current = false;
      return;
    }

    const stamped: PersistedGameState = {
      ...latestSnapshot,
      clientSavedAt: Date.now(),
    };
    latestSnapshotRef.current = stamped;

    if (forceSyncOnHydrateRef.current) {
      forceSyncOnHydrateRef.current = false;
      flushCloudSaveRef.current(session, stamped);
      return;
    }

    if (sig === lastConfirmedSigRef.current && !hasDirtyUnsavedRef.current) {
      return;
    }

    hasDirtyUnsavedRef.current = true;
    if (session.mode === 'supabase') {
      markPendingCloudBackup(session.publicId, stamped);
    } else {
      void saveAccountGameState(session, stamped);
      lastConfirmedSigRef.current = sig;
      hasDirtyUnsavedRef.current = false;
      return;
    }

    if (saveDebounceTimerRef.current !== null) {
      window.clearTimeout(saveDebounceTimerRef.current);
    }
    const targetSession = session;
    saveDebounceTimerRef.current = window.setTimeout(() => {
      saveDebounceTimerRef.current = null;
      if (
        sessionDisplacedRef.current ||
        sessionRef.current?.sessionToken !== targetSession.sessionToken
      ) {
        return;
      }
      flushCloudSaveRef.current(targetSession, latestSnapshotRef.current);
    }, 220);

    return () => {
      if (saveDebounceTimerRef.current !== null) {
        window.clearTimeout(saveDebounceTimerRef.current);
        saveDebounceTimerRef.current = null;
      }
    };
  }, [session, latestSnapshot]);

  // Crash-safe keepalive flush on sudden tab close, refresh, backgrounding, or reconnect
  useEffect(() => {
    const flushOnExit = () => {
      const active = sessionRef.current;
      if (
        sessionDisplacedRef.current ||
        !active ||
        active.needsCharacterName ||
        hydratedPublicIdRef.current !== active.publicId
      ) {
        return;
      }
      if (saveDebounceTimerRef.current !== null) {
        window.clearTimeout(saveDebounceTimerRef.current);
        saveDebounceTimerRef.current = null;
      }
      const sig = computePersistSignature(latestSnapshotRef.current);
      if (
        !hasDirtyUnsavedRef.current &&
        !saveInFlightRef.current &&
        sig === lastConfirmedSigRef.current
      ) {
        return;
      }
      const now = Date.now();
      if (
        sig === lastKeepaliveSigRef.current &&
        now - lastKeepaliveAtRef.current < 800
      ) {
        return;
      }
      lastKeepaliveSigRef.current = sig;
      lastKeepaliveAtRef.current = now;
      saveAccountGameStateKeepalive(active, latestSnapshotRef.current, (res) => {
        if (res.sessionExpired) {
          handleSessionDisplacedRef.current(
            res.error ||
              'Tài khoản này đã được đăng nhập ở nơi khác hoặc phiên đăng nhập đã hết hạn.'
          );
        } else if (res.ok) {
          lastConfirmedSigRef.current = sig;
          hasDirtyUnsavedRef.current = false;
        }
      });
    };

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flushOnExit();
      }
    };

    const onOnline = () => {
      const active = sessionRef.current;
      if (
        !sessionDisplacedRef.current &&
        active &&
        !active.needsCharacterName &&
        hydratedPublicIdRef.current === active.publicId &&
        hasDirtyUnsavedRef.current
      ) {
        flushCloudSaveRef.current(active, latestSnapshotRef.current);
      }
    };

    window.addEventListener('beforeunload', flushOnExit);
    window.addEventListener('pagehide', flushOnExit);
    window.addEventListener('online', onOnline);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('beforeunload', flushOnExit);
      window.removeEventListener('pagehide', flushOnExit);
      window.removeEventListener('online', onOnline);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Live single-session enforcement across browser tabs & remote devices
  const guardPublicId = session?.publicId ?? null;
  const guardSessionToken = session?.sessionToken ?? null;
  const guardMode = session?.mode ?? null;
  useEffect(() => {
    sessionGuardRef.current?.destroy();
    sessionGuardRef.current = null;
    if (!guardPublicId || !guardSessionToken || !guardMode) return;

    const guard = new AccountSessionGuard(
      guardPublicId,
      guardMode,
      (reason) => {
        handleSessionDisplacedRef.current(reason);
      }
    );
    sessionGuardRef.current = guard;
    return () => {
      guard.destroy();
      if (sessionGuardRef.current === guard) {
        sessionGuardRef.current = null;
      }
    };
  }, [guardPublicId, guardSessionToken, guardMode]);

  // Shared multiplayer room sync (every map EXCEPT private solo maps 'house' & 'restaurant')
  const sessionPublicId = session?.publicId ?? null;
  const sessionNeedsName = session?.needsCharacterName ?? true;
  useEffect(() => {
    for (const entry of pendingGiftMapRef.current.values()) {
      window.clearTimeout(entry.retryTimer);
      window.clearTimeout(entry.timeoutTimer);
    }
    pendingGiftMapRef.current.clear();
    setIsSendingCoinGift(false);
    setSelectedRemotePlayer(null);
    setSelectedRemoteScreenPos(null);

    roomManagerRef.current?.destroy();
    roomManagerRef.current = null;
    clearRemotePlayerSpriteCache();

    if (
      sessionPublicId &&
      !sessionNeedsName &&
      isSharedMultiplayerMap(activeMap)
    ) {
      const room = new MultiplayerRoomManager(
        sessionPublicId,
        activeMap,
        setRoomOnlineCount
      );
      room.setCoinGiftHandlers(
        (gift: CoinGiftPacket) => {
          const active = sessionRef.current;
          if (
            !active ||
            active.needsCharacterName ||
            sessionDisplacedRef.current ||
            hydratedPublicIdRef.current !== active.publicId
          ) {
            return;
          }
          addCoins(gift.amount);
          const immediateSnapshot: PersistedGameState = {
            ...latestSnapshotRef.current,
            clientSavedAt: Date.now(),
            coins: coinsRef.current,
          };
          latestSnapshotRef.current = immediateSnapshot;
          flushCloudSaveRef.current(active, immediateSnapshot);
          showPlayerInteractNotice(
            'gift_received',
            `Bạn vừa nhận +${gift.amount.toLocaleString()} Xu lì xì từ ${gift.fromName}!`
          );
        },
        (ack: CoinGiftAckPacket) => {
          const pending = pendingGiftMapRef.current.get(ack.giftId);
          if (!pending) return;
          window.clearTimeout(pending.retryTimer);
          window.clearTimeout(pending.timeoutTimer);
          pendingGiftMapRef.current.delete(ack.giftId);
          setIsSendingCoinGift(pendingGiftMapRef.current.size > 0);
          showPlayerInteractNotice(
            'gift_sent',
            `Đã lì xì ${ack.amount.toLocaleString()} Xu cho ${ack.toName || pending.toName}!`
          );
        }
      );
      roomManagerRef.current = room;
    } else {
      setRoomOnlineCount(1);
    }

    return () => {
      for (const entry of pendingGiftMapRef.current.values()) {
        window.clearTimeout(entry.retryTimer);
        window.clearTimeout(entry.timeoutTimer);
      }
      pendingGiftMapRef.current.clear();
      setIsSendingCoinGift(false);
      roomManagerRef.current?.destroy();
      roomManagerRef.current = null;
      clearRemotePlayerSpriteCache();
    };
  }, [sessionPublicId, sessionNeedsName, activeMap]);

  const handleSendCoinGift = (
    target: SelectedRemotePlayer,
    rawAmount: number
  ) => {
    const active = sessionRef.current;
    const room = roomManagerRef.current;
    if (
      !active ||
      active.needsCharacterName ||
      sessionDisplacedRef.current ||
      hydratedPublicIdRef.current !== active.publicId
    ) {
      showPlayerInteractNotice('error', 'Phiên đăng nhập chưa sẵn sàng.');
      return;
    }
    if (!room || !room.isPeerOnline(target.pid)) {
      showPlayerInteractNotice(
        'error',
        `${target.characterName} đã rời khỏi khu vực hoặc mất kết nối.`
      );
      return;
    }

    const amount = Math.floor(rawAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      showPlayerInteractNotice('error', 'Số Xu tặng phải lớn hơn 0.');
      return;
    }
    if (!spendCoins(amount)) {
      showCoinWarning('Không đủ Xu để lì xì!');
      return;
    }

    const afterSpendSnapshot: PersistedGameState = {
      ...latestSnapshotRef.current,
      clientSavedAt: Date.now(),
      coins: coinsRef.current,
    };
    latestSnapshotRef.current = afterSpendSnapshot;
    flushCloudSaveRef.current(active, afterSpendSnapshot);

    const giftId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `gift_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

    const packet: CoinGiftPacket = {
      giftId,
      fromPid: active.publicId,
      fromName: active.characterName || 'Người chơi',
      toPid: target.pid,
      amount,
      sentAt: Date.now(),
    };

    if (!room.sendCoinGiftPacket(packet)) {
      addCoins(amount);
      const rollbackSnapshot: PersistedGameState = {
        ...latestSnapshotRef.current,
        clientSavedAt: Date.now(),
        coins: coinsRef.current,
      };
      latestSnapshotRef.current = rollbackSnapshot;
      flushCloudSaveRef.current(active, rollbackSnapshot);
      showPlayerInteractNotice(
        'error',
        'Kênh trực tuyến đang kết nối lại, đã hoàn lại Xu.'
      );
      return;
    }

    setIsSendingCoinGift(true);
    const retryTimer = window.setTimeout(() => {
      if (pendingGiftMapRef.current.has(giftId)) {
        roomManagerRef.current?.sendCoinGiftPacket(packet);
      }
    }, 1100);

    const timeoutTimer = window.setTimeout(() => {
      const pending = pendingGiftMapRef.current.get(giftId);
      if (!pending) return;
      pendingGiftMapRef.current.delete(giftId);
      setIsSendingCoinGift(pendingGiftMapRef.current.size > 0);
      addCoins(pending.amount);
      const currentSession = sessionRef.current;
      if (
        currentSession &&
        !sessionDisplacedRef.current &&
        hydratedPublicIdRef.current === currentSession.publicId
      ) {
        const refundSnapshot: PersistedGameState = {
          ...latestSnapshotRef.current,
          clientSavedAt: Date.now(),
          coins: coinsRef.current,
        };
        latestSnapshotRef.current = refundSnapshot;
        flushCloudSaveRef.current(currentSession, refundSnapshot);
      }
      showPlayerInteractNotice(
        'error',
        `${pending.toName} không phản hồi, đã hoàn lại ${pending.amount.toLocaleString()} Xu.`
      );
    }, 3600);

    pendingGiftMapRef.current.set(giftId, {
      amount,
      toName: target.characterName,
      retryTimer,
      timeoutTimer,
    });
  };

  const handleAuthenticated = (res: AuthResult) => {
    if (!res.ok || !res.session) return;
    sessionDisplacedRef.current = false;
    setSessionNotice(null);
    setCloudSaveWarning(null);
    if (saveDebounceTimerRef.current !== null) {
      window.clearTimeout(saveDebounceTimerRef.current);
      saveDebounceTimerRef.current = null;
    }
    if (retrySaveTimerRef.current !== null) {
      window.clearTimeout(retrySaveTimerRef.current);
      retrySaveTimerRef.current = null;
    }
    queuedSaveRef.current = null;

    let stateToApply = res.initialState ?? null;
    let recoveredUnsyncedBackup = false;

    if (res.session.mode === 'supabase') {
      const pending = readPendingCloudBackup(res.session.publicId);
      if (pending) {
        const cloudTs = extractStateTimestamp(res.initialState);
        if (!res.initialState || pending.updatedAt > cloudTs) {
          stateToApply = pending.state as unknown as Record<string, unknown>;
          recoveredUnsyncedBackup = true;
        } else {
          clearPendingCloudBackup(res.session.publicId);
        }
      }
    }

    applyPersistedAccountState(
      stateToApply,
      res.session.characterName,
      res.session.createdAt
    );
    hydratedPublicIdRef.current = res.session.publicId;
    sessionRef.current = res.session;
    skipNextSnapshotSaveRef.current = !recoveredUnsyncedBackup;
    forceSyncOnHydrateRef.current = recoveredUnsyncedBackup;
    hasDirtyUnsavedRef.current = recoveredUnsyncedBackup;
    isNewAccountRef.current = Boolean(res.session.needsCharacterName);
    setGuideOpen(false);
    setSession(res.session);
  };

  const handleCharacterNamed = (charName: string) => {
    const active = sessionRef.current;
    if (!active || sessionDisplacedRef.current) return;
    const nextSession: PlayerSession = {
      ...active,
      characterName: charName,
      needsCharacterName: false,
    };
    hydratedPublicIdRef.current = nextSession.publicId;
    sessionRef.current = nextSession;
    setConfig((prev) => ({ ...prev, name: charName }));
    setActiveMap('xom_cui');

    const immediateSnapshot: PersistedGameState = {
      ...latestSnapshotRef.current,
      clientSavedAt: Date.now(),
      fashion: {
        ...latestSnapshotRef.current.fashion,
        avatarConfig: {
          ...latestSnapshotRef.current.fashion.avatarConfig,
          name: charName,
        },
      },
    };
    latestSnapshotRef.current = immediateSnapshot;
    skipNextSnapshotSaveRef.current = true;
    setSession(nextSession);
    flushCloudSaveRef.current(nextSession, immediateSnapshot);

    if (
      isNewAccountRef.current ||
      !hasSeenOnboardingGuide(nextSession.publicId)
    ) {
      isNewAccountRef.current = false;
      markOnboardingGuideSeen(nextSession.publicId);
      setGuideIsFirstTime(true);
      setGuideOpen(true);
    }
  };

  const handleResetLobbySession = () => {
    sessionGuardRef.current?.destroy();
    sessionGuardRef.current = null;
    roomManagerRef.current?.destroy();
    roomManagerRef.current = null;
    hydratedPublicIdRef.current = null;
    sessionRef.current = null;
    sessionDisplacedRef.current = false;
    isNewAccountRef.current = false;
    setGuideOpen(false);
    setCloudSaveWarning(null);
    applyPersistedAccountState(null, '');
    setSession(null);
  };

  const handleUpdateCharacterName = async (
    nextName: string
  ): Promise<ActionResult> => {
    const active = sessionRef.current;
    if (!active || sessionDisplacedRef.current) {
      return { ok: false, error: 'Chưa đăng nhập.' };
    }
    const blockedOnlineNames =
      roomManagerRef.current
        ?.getRemotePlayers()
        .map((r) => r.characterName) ?? [];
    const res = await updatePlayerCharacterName(
      active,
      nextName,
      blockedOnlineNames
    );
    if (res.sessionExpired) {
      handleSessionDisplacedRef.current(
        res.error ||
          'Tài khoản này đã được đăng nhập ở nơi khác hoặc phiên đăng nhập đã hết hạn.'
      );
      return res;
    }
    if (res.ok && res.characterName) {
      const updated: PlayerSession = {
        ...active,
        characterName: res.characterName,
        needsCharacterName: false,
      };
      sessionRef.current = updated;
      setSession(updated);
      setConfig((prev) => ({ ...prev, name: res.characterName! }));
      const immediateSnapshot: PersistedGameState = {
        ...latestSnapshotRef.current,
        clientSavedAt: Date.now(),
        fashion: {
          ...latestSnapshotRef.current.fashion,
          avatarConfig: {
            ...latestSnapshotRef.current.fashion.avatarConfig,
            name: res.characterName,
          },
        },
      };
      flushCloudSaveRef.current(updated, immediateSnapshot);
    }
    return res;
  };

  const handleChangePassword = async (
    oldPw: string,
    newPw: string
  ): Promise<ActionResult> => {
    const active = sessionRef.current;
    if (!active || sessionDisplacedRef.current) {
      return { ok: false, error: 'Chưa đăng nhập.' };
    }
    const res = await changeAccountPassword(active, oldPw, newPw);
    if (res.sessionExpired) {
      handleSessionDisplacedRef.current(
        res.error ||
          'Tài khoản này đã được đăng nhập ở nơi khác hoặc phiên đăng nhập đã hết hạn.'
      );
    }
    return res;
  };

  const handleLogout = async () => {
    const active = sessionRef.current;
    if (saveDebounceTimerRef.current !== null) {
      window.clearTimeout(saveDebounceTimerRef.current);
      saveDebounceTimerRef.current = null;
    }
    if (retrySaveTimerRef.current !== null) {
      window.clearTimeout(retrySaveTimerRef.current);
      retrySaveTimerRef.current = null;
    }
    if (
      active &&
      !sessionDisplacedRef.current &&
      !active.needsCharacterName &&
      hydratedPublicIdRef.current === active.publicId
    ) {
      await saveAccountGameState(active, {
        ...latestSnapshotRef.current,
        clientSavedAt: Date.now(),
      });
    }
    if (active) {
      await logoutPlayerAccount(active);
      clearPendingCloudBackup(active.publicId);
    }
    sessionGuardRef.current?.destroy();
    sessionGuardRef.current = null;
    roomManagerRef.current?.destroy();
    roomManagerRef.current = null;
    hydratedPublicIdRef.current = null;
    sessionRef.current = null;
    sessionDisplacedRef.current = false;
    isNewAccountRef.current = false;
    setGuideOpen(false);
    setCloudSaveWarning(null);
    setSessionNotice(null);
    applyPersistedAccountState(null, '');
    setSession(null);
  };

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
        const res = resolveReadyOxcartSlips(
          prev.slips,
          fishInventoryRef.current,
          oreInventoryRef.current,
          jewelryInventoryRef.current,
          now
        );
        return res.changed ? { slips: res.slips } : prev;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasOxcartCooldown]);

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

  const handleSwitchMap = (
    nextMap:
      | 'xom_cui'
      | 'desert'
      | 'house'
      | 'sanrio_store'
      | 'restaurant'
  ) => {
    setMapMenuOpen(false);
    if (nextMap === activeMap) return;
    const active = sessionRef.current;
    if (
      active &&
      !sessionDisplacedRef.current &&
      !active.needsCharacterName &&
      hydratedPublicIdRef.current === active.publicId &&
      hasDirtyUnsavedRef.current
    ) {
      flushCloudSaveRef.current(active, latestSnapshotRef.current);
    }
    if (
      nextMap === 'xom_cui' &&
      activeMap !== 'sanrio_store' &&
      activeMap !== 'restaurant'
    ) {
      setXomCuiSpawn(null);
    }
    setActiveMap(nextMap);
    setBagOpen(false);
    setFurnitureStoreOpen(false);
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
    setCollectionShopOpen(false);
    setSanrioCounterModal(null);
    setCookingPanelOpen(false);
    setCookingPreferredOrderId(null);
    setAcceptedRestaurantOrders([]);
    setRestaurantDecorOpen(false);
    setRestaurantDecorEditMode(false);
    setSelectedRestaurantDecorId(null);
    setDeliveringRestaurantOrder(null);
    setIsEditMode(false);
    setSelectedInstanceId(null);
    setSittingInstanceId(null);
    setManualAction(null);
    setSelectedRemotePlayer(null);
    setSelectedRemoteScreenPos(null);
    setHoaThanCastTrigger(null);
    setHoaThanSpiritFlyTrigger(null);
    setThuongQuanCastTrigger(null);
    setZoom((z) => Math.max(1, Math.min(2.5, z)));
  };

  useEffect(() => {
    const cleanupGuards = installFullscreenSafetyGuards();
    const unsubFs = subscribeFullscreenChange((active) => {
      setIsFullscreen(active);
    });
    setIsFullscreen(isFullscreenActive());

    const onFirstTouchClick = (e: MouseEvent) => {
      void tryAutoFullscreenOnTouchClick(
        e.target,
        e.isTrusted,
        document.documentElement
      ).then(() => {
        document.removeEventListener('click', onFirstTouchClick, true);
      });
    };

    document.addEventListener('click', onFirstTouchClick, { capture: true });

    return () => {
      document.removeEventListener('click', onFirstTouchClick, true);
      unsubFs();
      cleanupGuards();
      if (fullscreenNoticeTimerRef.current) {
        window.clearTimeout(fullscreenNoticeTimerRef.current);
      }
    };
  }, []);

  const handleToggleFullscreen = async () => {
    if (isFullscreenActive()) {
      await exitSafeFullscreen('user');
      return;
    }
    if (!isFullscreenSupported(document.documentElement)) {
      setFullscreenNotice(
        'Trình duyệt này hạn chế toàn màn hình. Dùng Chrome hoặc thêm game ra Màn hình chính nhé!'
      );
      if (fullscreenNoticeTimerRef.current) {
        window.clearTimeout(fullscreenNoticeTimerRef.current);
      }
      fullscreenNoticeTimerRef.current = window.setTimeout(() => {
        setFullscreenNotice(null);
      }, 3400);
      return;
    }
    const ok = await requestSafeFullscreen(document.documentElement, {
      userInitiated: true,
    });
    if (!ok) {
      setFullscreenNotice(
        'Không thể bật toàn màn hình trong khung trình duyệt hiện tại.'
      );
      if (fullscreenNoticeTimerRef.current) {
        window.clearTimeout(fullscreenNoticeTimerRef.current);
      }
      fullscreenNoticeTimerRef.current = window.setTimeout(() => {
        setFullscreenNotice(null);
      }, 3000);
    }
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
  const isRitaEscanorEquipped =
    upgradeState.equippedUpgradeId === 'rita_escanor_axe' &&
    upgradeState.ritaEscanorLevel > 0;

  const effectiveConfig = useMemo<AvatarConfig>(() => {
    const equippedMount = mountsState.equippedMountId ?? 'none';
    if (isHoaThanEquipped) {
      return {
        ...config,
        mountId: equippedMount,
        handId:
          upgradeState.hoaThanLevel >= 3
            ? 'hoa_than_lv3'
            : upgradeState.hoaThanLevel === 2
              ? 'hoa_than_lv2'
              : 'hoa_than_lv1',
      };
    }
    if (isRitaEscanorEquipped) {
      return {
        ...config,
        mountId: equippedMount,
        handId:
          upgradeState.ritaEscanorLevel >= 3
            ? 'rita_escanor_lv3'
            : upgradeState.ritaEscanorLevel === 2
              ? 'rita_escanor_lv2'
              : 'rita_escanor_lv1',
      };
    }
    return {
      ...config,
      mountId: equippedMount,
    };
  }, [
    config,
    isHoaThanEquipped,
    isRitaEscanorEquipped,
    upgradeState.hoaThanLevel,
    upgradeState.ritaEscanorLevel,
    mountsState.equippedMountId,
  ]);

  const isThuongQuanFullSet = useMemo(
    () => isThuongQuanFullSetEquipped(effectiveConfig),
    [effectiveConfig]
  );
  const isPhucThanFullSet = useMemo(
    () => isPhucThanFullSetEquipped(effectiveConfig),
    [effectiveConfig]
  );
  const isAkatsukiFullSet = useMemo(
    () => isAkatsukiFullSetEquipped(effectiveConfig),
    [effectiveConfig]
  );

  const handlePhoneUpdateConfig = (
    updater: (prev: AvatarConfig) => AvatarConfig
  ) => {
    const probed = updater(effectiveConfig);
    if (
      (isHoaThanEquipped || isRitaEscanorEquipped) &&
      probed.handId !== effectiveConfig.handId
    ) {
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

  const handleCastThuongQuan = () => {
    if (!isThuongQuanFullSet) return;
    unlockMiningAudio();
    playThuongQuanJudgeSound();
    setSittingInstanceId(null);
    setIsEditMode(false);
    setSelectedInstanceId(null);
    setManualAction(null);
    thuongQuanCastSeqRef.current += 1;
    setThuongQuanCastTrigger({
      seq: thuongQuanCastSeqRef.current,
    });
  };

  const handleCastPhucThan = () => {
    if (!isPhucThanFullSet) return;
    unlockMiningAudio();
    playPhucThanBlessingSound();
    setSittingInstanceId(null);
    setIsEditMode(false);
    setSelectedInstanceId(null);
    setManualAction(null);
    phucThanCastSeqRef.current += 1;
    setPhucThanCastTrigger({
      seq: phucThanCastSeqRef.current,
    });
  };

  const handleCastAkatsuki = () => {
    if (!isAkatsukiFullSet) return;
    unlockMiningAudio();
    playAkatsukiCastSound();
    setSittingInstanceId(null);
    setIsEditMode(false);
    setSelectedInstanceId(null);
    setManualAction(null);
    akatsukiCastSeqRef.current += 1;
    setAkatsukiCastTrigger({
      seq: akatsukiCastSeqRef.current,
    });
  };

  const handleCastRitaEscanor = () => {
    if (!isRitaEscanorEquipped) return;
    unlockMiningAudio();
    const tier: 1 | 2 | 3 =
      upgradeState.ritaEscanorLevel >= 3
        ? 3
        : upgradeState.ritaEscanorLevel === 2
          ? 2
          : 1;
    playRitaEscanorCastSound(tier);
    setSittingInstanceId(null);
    setIsEditMode(false);
    setSelectedInstanceId(null);
    setManualAction(null);
    ritaEscanorCastSeqRef.current += 1;
    setRitaEscanorCastTrigger({
      seq: ritaEscanorCastSeqRef.current,
      tier,
    });
  };

  const handleToggleUpgradeEquip = (itemId: UpgradeItemId) => {
    setUpgradeState((prev) => {
      const ownedLv =
        itemId === 'rita_escanor_axe'
          ? prev.ritaEscanorLevel
          : prev.hoaThanLevel;
      if (ownedLv <= 0) return prev;
      return {
        ...prev,
        equippedUpgradeId: prev.equippedUpgradeId === itemId ? null : itemId,
      };
    });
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

  // Real-time egg pet hunger decay (runs lightweight 2s tick only when player has hatched egg pets)
  const hasHatchedEggs = eggPetsState.ownedEggs.some((e) => e.level > 0);
  useEffect(() => {
    if (!hasHatchedEggs) return;
    const id = window.setInterval(() => {
      setEggPetsState((prev) => applyEggStateDecay(prev, Date.now()));
    }, 2000);
    return () => window.clearInterval(id);
  }, [hasHatchedEggs]);

  const handleBuyEgg = (eggId: EggPetId) => {
    const meta = EGG_PET_BY_ID[eggId];
    if (!meta || !meta.open) return;
    if (eggPetsState.ownedEggs.some((e) => e.id === eggId)) return;
    if (!spendCoins(meta.priceCoins)) {
      showCoinWarning(
        `Hết xu! Cần ${meta.priceCoins.toLocaleString()} Xu để mua ${meta.name}.`
      );
      return;
    }
    const newEgg = createOwnedEggPet(eggId, Date.now());
    setEggPetsState((prev) => ({
      ownedEggs: [...prev.ownedEggs, newEgg],
      equippedEggId: eggId,
    }));
    playUpgradeSuccessSound();
  };

  const handleToggleEquipEgg = (eggId: EggPetId) => {
    setEggPetsState((prev) => {
      if (!prev.ownedEggs.some((e) => e.id === eggId)) return prev;
      return {
        ...prev,
        equippedEggId: prev.equippedEggId === eggId ? null : eggId,
      };
    });
  };

  const handleFeedEgg = (eggId: EggPetId) => {
    const nowMs = Date.now();
    const target = eggPetsState.ownedEggs.find((e) => e.id === eggId);
    if (!target) return;
    if (!canFeedEggPet(target)) return;
    const cost = EGG_FEED_COSTS[target.level];
    if (!spendCoins(cost)) {
      showCoinWarning(`Hết xu! Cần ${cost.toLocaleString()} Xu để cho ăn.`);
      return;
    }
    const prevLevel = target.level;
    const updated = feedEggPet(target, nowMs);
    setEggPetsState((prev) => ({
      ...prev,
      ownedEggs: prev.ownedEggs.map((e) => (e.id === eggId ? updated : e)),
    }));
    if (updated.level > prevLevel) {
      playUpgradeSuccessSound();
    }
  };

  const handleRenameEgg = (eggId: EggPetId, nextName: string) => {
    const clean = nextName.trim().slice(0, 18);
    if (!clean) return;
    setEggPetsState((prev) => ({
      ...prev,
      ownedEggs: prev.ownedEggs.map((e) =>
        e.id === eggId ? { ...e, name: clean } : e
      ),
    }));
  };

  const handleBuffEgg = (eggId: EggPetId) => {
    const target = eggPetsState.ownedEggs.find((e) => e.id === eggId);
    if (!target || target.level < 3 || target.buffed) return;
    if (!spendCoins(EGG_BUFF_PRICE)) {
      showCoinWarning(
        `Hết xu! Cần ${EGG_BUFF_PRICE.toLocaleString()} Xu để buff trứng.`
      );
      return;
    }
    setEggPetsState((prev) => ({
      ...prev,
      ownedEggs: prev.ownedEggs.map((e) =>
        e.id === eggId ? { ...e, buffed: true } : e
      ),
    }));
    playUpgradeSuccessSound();
  };

  const handleUseEggEssence = (eggId: EggPetId) => {
    const target = eggPetsState.ownedEggs.find((e) => e.id === eggId);
    if (!target || target.level >= 3) return;
    if (!spendCoins(EGG_ESSENCE_PRICE)) {
      showCoinWarning(
        `Hết xu! Cần ${EGG_ESSENCE_PRICE.toLocaleString()} Xu để dùng Tinh chất Trứng.`
      );
      return;
    }
    const upgraded = instantMaxEggPet(target, Date.now());
    setEggPetsState((prev) => ({
      ...prev,
      ownedEggs: prev.ownedEggs.map((e) => (e.id === eggId ? upgraded : e)),
    }));
    playUpgradeSuccessSound();
  };

  const handleSelectEggDisplayLevel = (eggId: EggPetId, level: EggPetLevel) => {
    setEggPetsState((prev) => ({
      ...prev,
      ownedEggs: prev.ownedEggs.map((e) => {
        if (e.id !== eggId || level < 1 || level > e.level) return e;
        return { ...e, displayLevel: level };
      }),
    }));
  };

  const handleCastEggGiftRain = () => {
    eggGiftRainSeqRef.current += 1;
    setEggGiftRainTrigger({ seq: eggGiftRainSeqRef.current });
    playUpgradeSuccessSound();
  };

  const equippedEggPet =
    eggPetsState.equippedEggId
      ? eggPetsState.ownedEggs.find((e) => e.id === eggPetsState.equippedEggId) ??
        null
      : null;

  const handleBuyMount = (mountId: LiveMountId) => {
    if (mountsState.ownedMounts.includes(mountId)) return;
    const mount = getMountMetaById(mountId);
    if (!mount) return;
    if (!spendCoins(mount.priceCoins)) {
      showCoinWarning(
        `Hết xu! Cần ${mount.priceCoins.toLocaleString()} Xu để mua ${mount.name}.`
      );
      return;
    }
    setMountsState((prev) => ({
      ownedMounts: prev.ownedMounts.includes(mountId)
        ? prev.ownedMounts
        : [...prev.ownedMounts, mountId],
      equippedMountId: mountId,
    }));
    playUpgradeSuccessSound();
  };

  const handleToggleEquipMount = (mountId: LiveMountId) => {
    setMountsState((prev) => {
      if (!prev.ownedMounts.includes(mountId)) return prev;
      return {
        ...prev,
        equippedMountId: prev.equippedMountId === mountId ? null : mountId,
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

    setUpgradeState((prev) => ({
      ...prev,
      hoaThanLevel: 1,
      equippedUpgradeId: 'hoa_than_scepter',
    }));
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

    setUpgradeState((prev) => ({
      ...prev,
      hoaThanLevel: 2,
      equippedUpgradeId: 'hoa_than_scepter',
    }));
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

    setUpgradeState((prev) => ({
      ...prev,
      hoaThanLevel: 3,
      equippedUpgradeId: 'hoa_than_scepter',
    }));
    playUpgradeSuccessSound();
  };

  const handleBuyRitaEscanorLevel1 = () => {
    if (upgradeState.ritaEscanorLevel >= 1) return;
    const tier1 = getUpgradeTierSpec('rita_escanor_axe', 1);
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

    setUpgradeState((prev) => ({
      ...prev,
      ritaEscanorLevel: 1,
      equippedUpgradeId: 'rita_escanor_axe',
    }));
    playUpgradeSuccessSound();
  };

  const handleUpgradeRitaEscanorLevel2 = () => {
    if (upgradeState.ritaEscanorLevel !== 1) return;
    const tier2 = getUpgradeTierSpec('rita_escanor_axe', 2);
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

    setUpgradeState((prev) => ({
      ...prev,
      ritaEscanorLevel: 2,
      equippedUpgradeId: 'rita_escanor_axe',
    }));
    playUpgradeSuccessSound();
  };

  const handleUpgradeRitaEscanorLevel3 = () => {
    if (upgradeState.ritaEscanorLevel !== 2) return;
    const tier3 = getUpgradeTierSpec('rita_escanor_axe', 3);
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

    setUpgradeState((prev) => ({
      ...prev,
      ritaEscanorLevel: 3,
      equippedUpgradeId: 'rita_escanor_axe',
    }));
    playUpgradeSuccessSound();
  };

  const handleBuyItem = (itemId: FurnitureItemId) => {
    const meta = FURNITURE_CATALOG.find((c) => c.id === itemId);
    if (!meta) return;
    const isPaint =
      meta.category === 'floor_paint' || meta.category === 'wall_paint';
    if (isPaint && (inventoryCountsRef.current[itemId] ?? 0) >= 5) return;
    if (!spendCoins(meta.price)) {
      showCoinWarning(`Hết xu! Cần ${meta.price} Xu để mua ${meta.name}.`);
      return;
    }

    const nextInv = {
      ...inventoryCountsRef.current,
      [itemId]: (inventoryCountsRef.current[itemId] ?? 0) + 1,
    };
    inventoryCountsRef.current = nextInv;
    setInventoryCounts(nextInv);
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
      if (isHoaThanEquipped || isRitaEscanorEquipped) {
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
      if (isHoaThanEquipped || isRitaEscanorEquipped) {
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
    if (isHoaThanEquipped || isRitaEscanorEquipped) {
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
    if (isHoaThanEquipped || isRitaEscanorEquipped) {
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
    bumpDailyQuest('mine', 1);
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

  const handleBuyMetalDetector = () => {
    if (ownsMetalDetector) return;
    if (!spendCoins(METAL_DETECTOR_ITEM.price)) {
      showCoinWarning(
        `Hết xu! Cần ${METAL_DETECTOR_ITEM.price} Xu để mua ${METAL_DETECTOR_ITEM.name}.`
      );
      return;
    }
    setOwnsMetalDetector(true);
    setUpgradeState((u) =>
      u.equippedUpgradeId ? { ...u, equippedUpgradeId: null } : u
    );
    setConfig((prev) => {
      if (
        prev.handId !== 'bamboo_rod' &&
        prev.handId !== 'wooden_pickaxe' &&
        prev.handId !== 'metal_detector'
      ) {
        savedHandBeforeRodRef.current = prev.handId;
      }
      return { ...prev, handId: 'metal_detector' };
    });
  };

  const handleToggleMetalDetector = () => {
    if (!ownsMetalDetector) return;
    setUpgradeState((u) =>
      u.equippedUpgradeId ? { ...u, equippedUpgradeId: null } : u
    );
    setConfig((prev) => {
      if (prev.handId === 'metal_detector') {
        const restore =
          savedHandBeforeRodRef.current !== 'bamboo_rod' &&
          savedHandBeforeRodRef.current !== 'wooden_pickaxe' &&
          savedHandBeforeRodRef.current !== 'metal_detector'
            ? savedHandBeforeRodRef.current
            : 'none';
        return { ...prev, handId: restore };
      }
      if (prev.handId !== 'bamboo_rod' && prev.handId !== 'wooden_pickaxe') {
        savedHandBeforeRodRef.current = prev.handId;
      }
      return { ...prev, handId: 'metal_detector' };
    });
  };

  const handleBankDeposit = (amount: number) => {
    const qty = Math.floor(amount);
    if (qty <= 0 || !spendCoins(qty)) return;
    const tx = {
      id: `dep-${Date.now()}`,
      kind: 'deposit' as const,
      amount: qty,
      dateLabel: getBankDateLabel(),
    };
    const next: BankState = {
      ...bankStateRef.current,
      deposited: bankStateRef.current.deposited + qty,
      history: [tx, ...bankStateRef.current.history].slice(0, 6),
    };
    bankStateRef.current = next;
    setBankState(next);
  };

  const handleBankWithdraw = (amount: number) => {
    const qty = Math.min(bankStateRef.current.deposited, Math.floor(amount));
    if (qty <= 0) return;
    const tx = {
      id: `wd-${Date.now()}`,
      kind: 'withdraw' as const,
      amount: qty,
      dateLabel: getBankDateLabel(),
    };
    const next: BankState = {
      ...bankStateRef.current,
      deposited: bankStateRef.current.deposited - qty,
      history: [tx, ...bankStateRef.current.history].slice(0, 6),
    };
    bankStateRef.current = next;
    setBankState(next);
    addCoins(qty);
  };

  const handleBankClaimInterest = () => {
    const gain = Math.floor(bankStateRef.current.pendingInterest);
    if (gain <= 0) return;
    const tx = {
      id: `int-${Date.now()}`,
      kind: 'interest' as const,
      amount: gain,
      dateLabel: getBankDateLabel(),
    };
    const next: BankState = {
      ...bankStateRef.current,
      pendingInterest: 0,
      totalInterestEarned: bankStateRef.current.totalInterestEarned + gain,
      history: [tx, ...bankStateRef.current.history].slice(0, 6),
    };
    bankStateRef.current = next;
    setBankState(next);
    addCoins(gain);
  };

  const showDetectorNotice = (msg: string, ms = 2200) => {
    setDetectorToast(msg);
    window.setTimeout(() => {
      setDetectorToast((cur) => (cur === msg ? null : cur));
    }, ms);
  };

  const handleDetectorPing = () => {
    setDetectorPulseKey((k) => k + 1);
    if (activeMap !== 'desert') {
      showDetectorNotice('Hãy đến Sa Mạc để quét & đào hóa thạch!');
      return;
    }
    setFossilActionTrigger((prev) => ({ seq: prev.seq + 1 }));
  };

  const handleDigFossilSuccess = (fossil: FossilMeta) => {
    const next = {
      ...fossilsRef.current,
      [fossil.id]: (fossilsRef.current[fossil.id] ?? 0) + 1,
    };
    fossilsRef.current = next;
    setFossils(next);
    const label =
      fossil.rarity === 'rare'
        ? `★ Hiếm! Đào được ${fossil.name} (+${fossil.badgeValue} Huy hiệu)`
        : `Đào được ${fossil.name} (+${fossil.badgeValue} Huy hiệu)`;
    showDetectorNotice(label, 2800);
  };

  const handleExchangeFossil = (fossilId: FossilId) => {
    const meta = FOSSIL_BY_ID[fossilId];
    if (!meta) return;
    const owned = fossilsRef.current[fossilId] ?? 0;
    if (owned <= 0) return;
    const nextFossils = {
      ...fossilsRef.current,
      [fossilId]: owned - 1,
    };
    fossilsRef.current = nextFossils;
    setFossils(nextFossils);
    const nextBadges = archaeologyBadgesRef.current + meta.badgeValue;
    archaeologyBadgesRef.current = nextBadges;
    setArchaeologyBadges(nextBadges);
  };

  const handleExchangeAllFossils = () => {
    let earned = 0;
    const nextFossils = { ...fossilsRef.current };
    for (const f of FOSSIL_CATALOG) {
      const qty = Math.max(0, Math.floor(nextFossils[f.id] ?? 0));
      if (qty > 0) {
        earned += qty * f.badgeValue;
        nextFossils[f.id] = 0;
      }
    }
    if (earned <= 0) return;
    fossilsRef.current = nextFossils;
    setFossils(nextFossils);
    const nextBadges = archaeologyBadgesRef.current + earned;
    archaeologyBadgesRef.current = nextBadges;
    setArchaeologyBadges(nextBadges);
  };

  const handleSellJewelrySelection = (
    selection: Partial<Record<JewelryId, number>>
  ) => {
    const market = getDailyMarketSnapshot();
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
        earned += qty * getMarketJewelrySellPrice(meta, market);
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
    bumpDailyQuest('fish', 1);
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
    const curFish = fishInventoryRef.current;
    const curOres = oreInventoryRef.current;
    const curJewelry = jewelryInventoryRef.current;
    if (
      !canDeliverWholeVillageOrder(
        villageOrders,
        curFish,
        curOres,
        curJewelry
      )
    ) {
      return;
    }

    let workingFish: FishInventoryMap = { ...curFish };
    const workingOres: OreInventoryMap = { ...curOres };
    const workingJewelry: JewelryInventoryMap = { ...curJewelry };

    for (const item of villageOrders.items) {
      if (item.kind === 'fish_tier') {
        const nextFish = deductFishByRarity(workingFish, item.rarity, item.qty);
        if (!nextFish) return;
        workingFish = nextFish;
      } else if (item.kind === 'ore') {
        workingOres[item.oreId] = Math.max(
          0,
          (workingOres[item.oreId] ?? 0) - item.qty
        );
      } else {
        workingJewelry[item.jewelryId] = Math.max(
          0,
          (workingJewelry[item.jewelryId] ?? 0) - item.qty
        );
      }
    }

    const totalEarned = getTotalVillageOrderReward(villageOrders);
    fishInventoryRef.current = workingFish;
    oreInventoryRef.current = workingOres;
    jewelryInventoryRef.current = workingJewelry;
    setFishInventory(workingFish);
    setOreInventory(workingOres);
    setJewelryInventory(workingJewelry);
    addCoins(totalEarned);

    setVillageOrders((prev) => ({
      ...prev,
      completed: true,
    }));
    bumpDailyQuest('oxcart', 1);
    gainExp(12);
  };

  const handleDeliverOxcartSlip = (slipId: string) => {
    const slotIdx = oxcartOrders.slips.findIndex((s) => s.id === slipId);
    if (slotIdx === -1) return;
    const slip = oxcartOrders.slips[slotIdx];
    if (slip.kind !== 'active') return;
    const curFish = fishInventoryRef.current;
    const curOres = oreInventoryRef.current;
    const curJewelry = jewelryInventoryRef.current;
    if (!canFulfillOxcartSlip(slip, curFish, curOres, curJewelry)) return;

    const nextFish: FishInventoryMap = { ...curFish };
    const nextOres: OreInventoryMap = { ...curOres };
    const nextJewelry: JewelryInventoryMap = { ...curJewelry };

    for (const req of slip.items) {
      if (req.kind === 'fish') {
        nextFish[req.fishId] = Math.max(
          0,
          (nextFish[req.fishId] ?? 0) - req.qty
        );
      } else if (req.kind === 'ore') {
        nextOres[req.oreId] = Math.max(
          0,
          (nextOres[req.oreId] ?? 0) - req.qty
        );
      } else {
        nextJewelry[req.jewelryId] = Math.max(
          0,
          (nextJewelry[req.jewelryId] ?? 0) - req.qty
        );
      }
    }

    const reward = getOxcartSlipReward(slip);
    fishInventoryRef.current = nextFish;
    oreInventoryRef.current = nextOres;
    jewelryInventoryRef.current = nextJewelry;
    setFishInventory(nextFish);
    setOreInventory(nextOres);
    setJewelryInventory(nextJewelry);
    addCoins(reward);

    setOxcartOrders((prev) => ({
      slips: prev.slips.map((s, idx) =>
        idx === slotIdx
          ? generateOxcartSlip(nextFish, nextOres, nextJewelry, idx)
          : s
      ),
    }));
    bumpDailyQuest('oxcart', 1);
    gainExp(2);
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

  const handleAcceptRestaurantOrderBatch = (orders: ActiveRestaurantOrder[]) => {
    if (orders.length === 0) return;
    setAcceptedRestaurantOrders((prev) => {
      const existing = new Set(prev.map((o) => o.orderId));
      const additions = orders.filter((o) => !existing.has(o.orderId));
      return additions.length > 0 ? [...prev, ...additions] : prev;
    });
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

  const handleRefundRestaurantIngredients = (ingIds: IngredientId[]) => {
    if (ingIds.length === 0) return;
    const cur = restaurantStateRef.current;
    const nextStock = { ...cur.pantryStock };
    for (const ingId of ingIds) {
      nextStock[ingId] = (nextStock[ingId] ?? 0) + 1;
    }
    const nextState: RestaurantSavedState = {
      ...cur,
      pantryStock: nextStock,
    };
    restaurantStateRef.current = nextState;
    setRestaurantState(nextState);
  };

  const handleRestockRestaurantIngredient = (
    ingId: IngredientId,
    qty: 1 | 5 = 1
  ) => {
    const meta = INGREDIENT_BY_ID[ingId];
    if (!meta) return;
    const totalCost = meta.unitPrice * qty;
    if (!spendCoins(totalCost)) {
      showCoinWarning(
        `Hết xu! Cần ${totalCost} Xu để nhập ${qty} ${meta.name}.`
      );
      return;
    }
    const cur = restaurantStateRef.current;
    const nextState: RestaurantSavedState = {
      ...cur,
      pantryStock: {
        ...cur.pantryStock,
        [ingId]: (cur.pantryStock[ingId] ?? 0) + qty,
      },
      pantryZeroStarted: true,
    };
    restaurantStateRef.current = nextState;
    setRestaurantState(nextState);
  };

  const handleRestockMissingForOrder = (dishId: DishId) => {
    const dish = DISH_BY_ID[dishId];
    if (!dish) return;
    const cur = restaurantStateRef.current;
    const missing = getAllDishIngredients(dish).filter(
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
    const nextState: RestaurantSavedState = {
      ...cur,
      pantryStock: nextStock,
      pantryZeroStarted: true,
    };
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
    tipBonus: number,
    silentBonus = 0
  ) => {
    setDeliveringRestaurantOrder(null);
    const dish = DISH_BY_ID[order.dishId];
    if (!dish) return;
    const gain =
      dish.sellPrice + Math.max(0, tipBonus) + Math.max(0, silentBonus);
    addCoins(gain);

    const cur = restaurantStateRef.current;
    const nextTotalServed = cur.totalServed + 1;
    // Every 3 served customers award +1 EXP (paired with flying star animation on canvas)
    if (nextTotalServed % 3 === 0) {
      gainExp(1);
    }

    const nextState: RestaurantSavedState = {
      ...cur,
      totalServed: nextTotalServed,
      coinsEarned: cur.coinsEarned + gain,
    };
    restaurantStateRef.current = nextState;
    setRestaurantState(nextState);
    bumpDailyQuest('serve', 1);
  };

  const handleHireRestaurantStaff = (minutes: 15 | 30): boolean => {
    const cur = restaurantStateRef.current;
    const now = Date.now();
    if ((cur.staffHiredUntil ?? 0) > now) {
      return false;
    }
    const opt = RESTAURANT_STAFF_BY_MINUTES[minutes];
    if (!opt) return false;
    if (!spendCoins(opt.cost)) {
      showCoinWarning(
        `Hết xu! Cần ${opt.cost} Xu để thuê nhân viên ${opt.minutes} phút.`
      );
      return false;
    }
    const nextState: RestaurantSavedState = {
      ...cur,
      staffHiredUntil: now + opt.minutes * 60_000,
      staffShiftMinutes: opt.minutes,
    };
    restaurantStateRef.current = nextState;
    setRestaurantState(nextState);
    return true;
  };

  const handleStaffServeDish = (dishId: DishId): number => {
    const dish = DISH_BY_ID[dishId];
    if (!dish) return 0;
    const cur = restaurantStateRef.current;
    const nextStock = { ...cur.pantryStock };
    let missingIngCost = 0;

    // Reserve ingredients needed by player's currently accepted orders so staff never steals the last item mid-cook
    const reservedCounts: Partial<Record<IngredientId, number>> = {};
    for (const ord of acceptedRestaurantOrdersRef.current) {
      const ordDish = DISH_BY_ID[ord.dishId];
      if (!ordDish) continue;
      for (const reqId of getAllDishIngredients(ordDish)) {
        reservedCounts[reqId] = (reservedCounts[reqId] ?? 0) + 1;
      }
    }

    for (const ingId of getAllDishIngredients(dish)) {
      const avail = nextStock[ingId] ?? 0;
      const reserved = reservedCounts[ingId] ?? 0;
      if (avail > reserved) {
        nextStock[ingId] = avail - 1;
      } else {
        missingIngCost += INGREDIENT_BY_ID[ingId]?.unitPrice ?? 0;
      }
    }

    // Balanced payout: staff consumes real ingredients (or deducts missing unit cost) + 5 Xu service cut, no tips
    const payout = Math.max(8, dish.sellPrice - 5 - missingIngCost);
    addCoins(payout);

    const nextTotalServed = cur.totalServed + 1;
    if (nextTotalServed % 3 === 0) {
      gainExp(1);
    }

    const nextState: RestaurantSavedState = {
      ...cur,
      pantryStock: nextStock,
      totalServed: nextTotalServed,
      coinsEarned: cur.coinsEarned + payout,
      pantryZeroStarted: true,
    };
    restaurantStateRef.current = nextState;
    setRestaurantState(nextState);
    return payout;
  };

  const staffAwayServeRef = useRef<() => void>(() => {});
  staffAwayServeRef.current = () => {
    const cur = restaurantStateRef.current;
    if ((cur.staffHiredUntil ?? 0) <= Date.now()) return;
    if (DISH_CATALOG.length === 0) return;
    const randomDish =
      DISH_CATALOG[Math.floor(Math.random() * DISH_CATALOG.length)];
    handleStaffServeDish(randomDish.id);
  };

  // Keep hired restaurant staff serving while player visits other maps (fishing, mining, etc.)
  useEffect(() => {
    const until = restaurantState.staffHiredUntil ?? 0;
    if (activeMap === 'restaurant' || until <= Date.now()) return;
    const intervalId = window.setInterval(() => {
      if ((restaurantStateRef.current.staffHiredUntil ?? 0) <= Date.now()) {
        window.clearInterval(intervalId);
        return;
      }
      staffAwayServeRef.current();
    }, 20_000);
    return () => window.clearInterval(intervalId);
  }, [activeMap, restaurantState.staffHiredUntil]);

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

  const handleBuyRestaurantDecor = (itemId: RestaurantDecorItemId) => {
    const meta = RESTAURANT_DECOR_BY_ID[itemId];
    if (!meta) return;
    if (!spendCoins(meta.price)) {
      showCoinWarning(`Hết xu! Cần ${meta.price} Xu để mua ${meta.name}.`);
      return;
    }
    const cur = restaurantStateRef.current;
    const nextState: RestaurantSavedState = {
      ...cur,
      decorInventory: {
        ...cur.decorInventory,
        [itemId]: (cur.decorInventory[itemId] ?? 0) + 1,
      },
    };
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

  if (!session || session.needsCharacterName) {
    return (
      <LobbyAuthScreen
        session={session}
        sessionNotice={sessionNotice}
        onDismissSessionNotice={() => setSessionNotice(null)}
        previewAvatarConfig={effectiveConfig}
        onAuthenticated={handleAuthenticated}
        onCharacterNamed={handleCharacterNamed}
        onResetSession={handleResetLobbySession}
      />
    );
  }

  return (
    <main
      className={`relative w-dvw h-dvh overflow-hidden select-none ${
        activeMap === 'xom_cui'
          ? 'bg-[#6D945D]'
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
          characterName={session.characterName}
          accountCreatedAt={accountCreatedAt ?? session.createdAt}
          multiplayerRoomRef={roomManagerRef}
          selectedRemotePid={selectedRemotePlayer?.pid ?? null}
          onSelectRemotePlayer={handleSelectRemotePlayer}
          onUpdateSelectedRemoteScreenPos={handleUpdateSelectedRemoteScreenPos}
          manualAction={manualAction}
          onClearManualAction={() => setManualAction(null)}
          zoom={zoom}
          onZoomChange={setZoom}
          initialSpawn={xomCuiSpawn}
          hoaThanCastTrigger={hoaThanCastTrigger}
          hoaThanSpiritFlyTrigger={hoaThanSpiritFlyTrigger}
          thuongQuanCastTrigger={thuongQuanCastTrigger}
          phucThanCastTrigger={phucThanCastTrigger}
          akatsukiCastTrigger={akatsukiCastTrigger}
          ritaEscanorCastTrigger={ritaEscanorCastTrigger}
          equippedPetId={petsState.equippedPetId}
          onOpenForge={() => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setUpgradeStallOpen(false);
            setFishingStallOpen(false);
            setVillageOrderOpen(false);
            setOxcartOrderOpen(false);
            setHairSalonOpen(false);
            setBoutiqueShopOpen(false);
            setPetStationOpen(false);
            setToyShopOpen(false);
            setShowroomOpen(false);
            setFurnitureStoreOpen(false);
            setForgeOpen(true);
          }}
          onOpenUpgradeStall={() => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setForgeOpen(false);
            setFishingStallOpen(false);
            setVillageOrderOpen(false);
            setOxcartOrderOpen(false);
            setHairSalonOpen(false);
            setBoutiqueShopOpen(false);
            setPetStationOpen(false);
            setToyShopOpen(false);
            setShowroomOpen(false);
            setFurnitureStoreOpen(false);
            setUpgradeStallOpen(true);
          }}
          onOpenFishingStall={() => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setForgeOpen(false);
            setUpgradeStallOpen(false);
            setVillageOrderOpen(false);
            setOxcartOrderOpen(false);
            setHairSalonOpen(false);
            setBoutiqueShopOpen(false);
            setPetStationOpen(false);
            setToyShopOpen(false);
            setShowroomOpen(false);
            setFurnitureStoreOpen(false);
            setFishingStallOpen(true);
          }}
          onOpenOrderBoard={() => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setForgeOpen(false);
            setUpgradeStallOpen(false);
            setFishingStallOpen(false);
            setOxcartOrderOpen(false);
            setHairSalonOpen(false);
            setBoutiqueShopOpen(false);
            setPetStationOpen(false);
            setToyShopOpen(false);
            setShowroomOpen(false);
            setFurnitureStoreOpen(false);
            const today = getLocalDateKey();
            setVillageOrders((prev) =>
              prev.dateKey === today ? prev : generateDailyVillageOrder(today)
            );
            setVillageOrderOpen(true);
          }}
          onOpenOxcart={() => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setForgeOpen(false);
            setUpgradeStallOpen(false);
            setFishingStallOpen(false);
            setVillageOrderOpen(false);
            setHairSalonOpen(false);
            setBoutiqueShopOpen(false);
            setPetStationOpen(false);
            setToyShopOpen(false);
            setShowroomOpen(false);
            setFurnitureStoreOpen(false);
            setOxcartOrderOpen(true);
          }}
          onOpenHairSalon={() => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setForgeOpen(false);
            setUpgradeStallOpen(false);
            setFishingStallOpen(false);
            setVillageOrderOpen(false);
            setOxcartOrderOpen(false);
            setBoutiqueShopOpen(false);
            setPetStationOpen(false);
            setToyShopOpen(false);
            setShowroomOpen(false);
            setFurnitureStoreOpen(false);
            setHairSalonOpen(true);
          }}
          onOpenBoutiqueShop={() => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setForgeOpen(false);
            setUpgradeStallOpen(false);
            setFishingStallOpen(false);
            setVillageOrderOpen(false);
            setOxcartOrderOpen(false);
            setHairSalonOpen(false);
            setPetStationOpen(false);
            setToyShopOpen(false);
            setShowroomOpen(false);
            setFurnitureStoreOpen(false);
            setBoutiqueShopOpen(true);
          }}
          onOpenPetStation={() => {
            setPhoneOpen(false);
            setActionMenuOpen(false);
            setForgeOpen(false);
            setUpgradeStallOpen(false);
            setFishingStallOpen(false);
            setVillageOrderOpen(false);
            setOxcartOrderOpen(false);
            setHairSalonOpen(false);
            setBoutiqueShopOpen(false);
            setEggStationOpen(false);
            setClinicOpen(false);
            setToyShopOpen(false);
            setShowroomOpen(false);
            setFurnitureStoreOpen(false);
            setPetStationOpen(true);
          }}
          onOpenEggStation={() => {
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
            setClinicOpen(false);
            setToyShopOpen(false);
            setShowroomOpen(false);
            setFurnitureStoreOpen(false);
            setEggStationOpen(true);
          }}
          onOpenClinic={() => {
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
            setEggStationOpen(false);
            setToyShopOpen(false);
            setShowroomOpen(false);
            setFurnitureStoreOpen(false);
            setClinicOpen(true);
          }}
          equippedEggPet={equippedEggPet}
          eggGiftRainTrigger={eggGiftRainTrigger}
          coins={coins}
          onFeedEggPet={handleFeedEgg}
          onOpenToyShop={() => {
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
            setShowroomOpen(false);
            setFurnitureStoreOpen(false);
            setToyShopOpen(true);
          }}
          onOpenShowroom={() => {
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
            setFurnitureStoreOpen(false);
            setShowroomOpen(true);
          }}
          onOpenFurnitureStore={() => {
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
            setCollectionShopOpen(false);
            setFurnitureStoreOpen(true);
          }}
          onOpenCollectionShop={() => {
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
            setFurnitureStoreOpen(false);
            setCollectionShopOpen(true);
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
      ) : activeMap === 'restaurant' ? (
        <RestaurantCanvas
          config={effectiveConfig}
          coins={coins}
          characterName={session.characterName}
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
          totalServedCount={restaurantState.totalServed}
          staffHiredUntil={restaurantState.staffHiredUntil ?? 0}
          staffShiftMinutes={restaurantState.staffShiftMinutes ?? 15}
          onAcceptOrder={handleAcceptRestaurantOrder}
          onAcceptOrderBatch={handleAcceptRestaurantOrderBatch}
          onHireStaff={handleHireRestaurantStaff}
          onStaffServeDish={handleStaffServeDish}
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
          thuongQuanCastTrigger={thuongQuanCastTrigger}
          phucThanCastTrigger={phucThanCastTrigger}
          akatsukiCastTrigger={akatsukiCastTrigger}
          ritaEscanorCastTrigger={ritaEscanorCastTrigger}
        />
      ) : activeMap === 'desert' ? (
        <DesertCanvas
          config={effectiveConfig}
          characterName={session.characterName}
          accountCreatedAt={accountCreatedAt ?? session.createdAt}
          multiplayerRoomRef={roomManagerRef}
          selectedRemotePid={selectedRemotePlayer?.pid ?? null}
          onSelectRemotePlayer={handleSelectRemotePlayer}
          onUpdateSelectedRemoteScreenPos={handleUpdateSelectedRemoteScreenPos}
          manualAction={manualAction}
          onClearManualAction={() => setManualAction(null)}
          hoaThanCastTrigger={hoaThanCastTrigger}
          hoaThanSpiritFlyTrigger={hoaThanSpiritFlyTrigger}
          thuongQuanCastTrigger={thuongQuanCastTrigger}
          phucThanCastTrigger={phucThanCastTrigger}
          akatsukiCastTrigger={akatsukiCastTrigger}
          ritaEscanorCastTrigger={ritaEscanorCastTrigger}
          equippedPetId={petsState.equippedPetId}
          zoom={zoom}
          onZoomChange={setZoom}
          coins={coins}
          ownsPickaxe={ownsPickaxe}
          pickaxeDurability={pickaxeDurability}
          onEquipPickaxe={handleEquipPickaxe}
          onRepairPickaxe={handleRepairPickaxe}
          ownsMetalDetector={ownsMetalDetector}
          archaeologyBadges={archaeologyBadges}
          fossils={fossils}
          fossilActionTrigger={fossilActionTrigger}
          onFossilProximityChange={setFossilProximity}
          onDigFossilSuccess={handleDigFossilSuccess}
          onExchangeFossil={handleExchangeFossil}
          onExchangeAllFossils={handleExchangeAllFossils}
          onBuyMetalDetector={handleBuyMetalDetector}
          onToggleMetalDetector={handleToggleMetalDetector}
          onMineOreSuccess={handleMineOreSuccess}
          onGoToXomCui={() => handleSwitchMap('xom_cui')}
        />
      ) : activeMap === 'sanrio_store' ? (
        <SanrioStoreCanvas
          config={effectiveConfig}
          characterName={session.characterName}
          accountCreatedAt={accountCreatedAt ?? session.createdAt}
          multiplayerRoomRef={roomManagerRef}
          selectedRemotePid={selectedRemotePlayer?.pid ?? null}
          onSelectRemotePlayer={handleSelectRemotePlayer}
          onUpdateSelectedRemoteScreenPos={handleUpdateSelectedRemoteScreenPos}
          manualAction={manualAction}
          onClearManualAction={() => setManualAction(null)}
          zoom={zoom}
          onZoomChange={setZoom}
          hoaThanCastTrigger={hoaThanCastTrigger}
          hoaThanSpiritFlyTrigger={hoaThanSpiritFlyTrigger}
          thuongQuanCastTrigger={thuongQuanCastTrigger}
          phucThanCastTrigger={phucThanCastTrigger}
          akatsukiCastTrigger={akatsukiCastTrigger}
          ritaEscanorCastTrigger={ritaEscanorCastTrigger}
          equippedPetId={petsState.equippedPetId}
          onOpenCounterShop={(cid) => setSanrioCounterModal(cid)}
          onExitToTown={() => {
            setSanrioCounterModal(null);
            setXomCuiSpawn({ ...SANRIO_STORE_STALL.exitSpawn });
            handleSwitchMap('xom_cui');
          }}
        />
      ) : (
        <HouseGameplayCanvas
          config={effectiveConfig}
          characterName={session.characterName}
          manualAction={manualAction}
          onClearManualAction={() => setManualAction(null)}
          hoaThanCastTrigger={hoaThanCastTrigger}
          hoaThanSpiritFlyTrigger={hoaThanSpiritFlyTrigger}
          thuongQuanCastTrigger={thuongQuanCastTrigger}
          phucThanCastTrigger={phucThanCastTrigger}
          akatsukiCastTrigger={akatsukiCastTrigger}
          ritaEscanorCastTrigger={ritaEscanorCastTrigger}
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

      {/* Top-Left Compact HUD: XU badge + Online count (plus Bag button when inside House) */}
      <div className="fixed top-2 left-2 sm:top-2.5 sm:left-2.5 z-20 flex flex-col items-start gap-1">
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1.5 h-8 sm:h-9 px-2.5 rounded-xl border border-amber-700/90 bg-amber-50/95 shadow-md text-amber-950 text-xs font-extrabold whitespace-nowrap tabular-nums">
            <Coins className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>{coins.toLocaleString()} Xu</span>
          </div>

          {activeMap === 'house' && (
            <button
              type="button"
              aria-label="Túi nội thất"
              onClick={() => {
                setPhoneOpen(false);
                setActionMenuOpen(false);
                setMapMenuOpen(false);
                setBagOpen((v) => !v);
              }}
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl border shadow-md flex items-center justify-center transition-transform active:scale-95 ${
                bagOpen || isEditMode
                  ? 'bg-sky-500 border-sky-900 text-white'
                  : 'bg-white/95 border-slate-700 text-slate-800 hover:bg-sky-50'
              }`}
            >
              <Backpack className="w-4 h-4" />
            </button>
          )}
        </div>

        {isSharedMultiplayerMap(activeMap) && session.mode === 'supabase' && (
          <div className="flex items-center gap-1 h-5.5 px-2 rounded-lg border border-sky-700/80 bg-white/95 shadow-sm text-sky-900 text-[10px] font-extrabold whitespace-nowrap tabular-nums">
            <Users className="w-3 h-3 text-sky-600 shrink-0" />
            <span>Online: {roomOnlineCount}</span>
          </div>
        )}
      </div>

      {/* Top-Right Compact HUD: Map + Fullscreen + Action + Phone */}
      <div className="fixed top-2 right-2 sm:top-2.5 sm:right-2.5 z-20 flex flex-col items-end gap-1.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Mở bản đồ"
            aria-expanded={mapMenuOpen}
            title="Bản đồ"
            onClick={() => {
              setPhoneOpen(false);
              setActionMenuOpen(false);
              setFurnitureStoreOpen(false);
              setMapMenuOpen((v) => !v);
            }}
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl border shadow-md flex items-center justify-center transition-transform active:scale-95 ${
              mapMenuOpen
                ? 'bg-amber-500 border-amber-800 text-white'
                : 'bg-white/95 border-slate-700 text-slate-800 hover:bg-amber-50'
            }`}
          >
            <MapIcon className="w-4 h-4" />
          </button>

          {!isStandaloneDisplayMode() && (
            <button
              type="button"
              data-no-auto-fullscreen="true"
              aria-label={
                isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'
              }
              title={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
              onClick={() => {
                void handleToggleFullscreen();
              }}
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl border shadow-md flex items-center justify-center transition-transform active:scale-95 ${
                isFullscreen
                  ? 'bg-emerald-600 border-emerald-800 text-white hover:bg-emerald-700'
                  : 'bg-white/95 border-slate-700 text-slate-800 hover:bg-emerald-50'
              }`}
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>
          )}

          <button
            type="button"
            aria-label="Hành động"
            onClick={() => {
              setPhoneOpen(false);
              setFurnitureStoreOpen(false);
              setBagOpen(false);
              setMapMenuOpen(false);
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
              setFurnitureStoreOpen(false);
              setBagOpen(false);
              setMapMenuOpen(false);
              setPhoneOpen((v) => !v);
            }}
            className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl border shadow-md flex items-center justify-center transition-transform active:scale-95 ${
              phoneOpen
                ? 'bg-sky-500 border-sky-800 text-white'
                : 'bg-slate-900 border-slate-700 text-white hover:bg-slate-800'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            {hasClaimableDaily && !phoneOpen && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500 border border-white animate-pulse" />
            )}
          </button>
        </div>

        {mapMenuOpen && (
          <div className="flex items-center gap-0.5 rounded-xl border border-slate-700 bg-white/95 p-0.5 shadow-lg max-w-[calc(100vw-1rem)] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
      </div>

      {/* Room Edit Mode Quick Dock */}
      {activeMap === 'house' &&
        isEditMode &&
        !bagOpen &&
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
          hasRitaEscanorEquipped={isRitaEscanorEquipped}
          ritaEscanorLevel={
            upgradeState.ritaEscanorLevel >= 3
              ? 3
              : upgradeState.ritaEscanorLevel === 2
                ? 2
                : 1
          }
          onCastRitaEscanor={handleCastRitaEscanor}
          hasThuongQuanFullSet={isThuongQuanFullSet}
          onCastThuongQuan={handleCastThuongQuan}
          hasPhucThanFullSet={isPhucThanFullSet}
          onCastPhucThan={handleCastPhucThan}
          hasAkatsukiFullSet={isAkatsukiFullSet}
          onCastAkatsuki={handleCastAkatsuki}
          showGiftRain={Boolean(
            equippedEggPet &&
              equippedEggPet.id === 'tieu_le_vat' &&
              equippedEggPet.level === 3
          )}
          onGiftRainClick={handleCastEggGiftRain}
          onClose={() => setActionMenuOpen(false)}
        />
      )}

      {/* Forge Modal (Lò Rèn ở khu tây Thị Trấn) */}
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
          ritaEscanorLevel={upgradeState.ritaEscanorLevel}
          equippedUpgradeId={upgradeState.equippedUpgradeId}
          onBuyHoaThanLevel1={handleBuyHoaThanLevel1}
          onUpgradeHoaThanLevel2={handleUpgradeHoaThanLevel2}
          onUpgradeHoaThanLevel3={handleUpgradeHoaThanLevel3}
          onBuyRitaEscanorLevel1={handleBuyRitaEscanorLevel1}
          onUpgradeRitaEscanorLevel2={handleUpgradeRitaEscanorLevel2}
          onUpgradeRitaEscanorLevel3={handleUpgradeRitaEscanorLevel3}
          onToggleEquipItem={handleToggleUpgradeEquip}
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
          fishInventory={fishInventory}
          oreInventory={oreInventory}
          jewelryInventory={jewelryInventory}
          onDeliverWholeOrder={handleDeliverWholeVillageOrder}
          onClose={() => setVillageOrderOpen(false)}
        />
      )}

      {/* Bảng Đơn Hàng Xe Bò (Light-Blue 2x4 Hay Day Panel) Modal */}
      {activeMap === 'xom_cui' && oxcartOrderOpen && (
        <OxcartOrderModal
          coins={coins}
          slips={oxcartOrders.slips}
          fishInventory={fishInventory}
          oreInventory={oreInventory}
          jewelryInventory={jewelryInventory}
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

      {/* Trạm Trứng Modal */}
      {activeMap === 'xom_cui' && eggStationOpen && (
        <EggStationModal
          coins={coins}
          ownedEggs={eggPetsState.ownedEggs}
          onBuyEgg={handleBuyEgg}
          onClose={() => setEggStationOpen(false)}
        />
      )}

      {/* Trạm Y Tế Modal (Tinh chất / Buff trứng) */}
      {activeMap === 'xom_cui' && clinicOpen && (
        <ClinicModal
          coins={coins}
          ownedEggs={eggPetsState.ownedEggs}
          onBuffEgg={handleBuffEgg}
          onUseEggEssence={handleUseEggEssence}
          onClose={() => setClinicOpen(false)}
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

      {/* Showroom · Thú Cưỡi Modal on Lot 2 */}
      {activeMap === 'xom_cui' && showroomOpen && (
        <ShowroomModal
          coins={coins}
          ownedMounts={mountsState.ownedMounts}
          equippedMountId={mountsState.equippedMountId}
          onBuyMount={handleBuyMount}
          onToggleEquipMount={handleToggleEquipMount}
          onClose={() => setShowroomOpen(false)}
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
          onRefundIngredients={handleRefundRestaurantIngredients}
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
          onEquipWall={handleEquipRestaurantWall}
          onEquipFloor={handleEquipRestaurantFloor}
          onClose={() => setRestaurantDecorOpen(false)}
        />
      )}

      {/* Unified Furniture Store Modal (Tiệm Nội Thất ở Thị Trấn) */}
      {activeMap === 'xom_cui' && furnitureStoreOpen && (
        <FurnitureStoreModal
          coins={coins}
          houseInventoryCounts={inventoryCounts}
          restaurantDecorInventory={restaurantState.decorInventory}
          unlockedRestaurantWalls={restaurantState.unlockedWalls}
          unlockedRestaurantFloors={restaurantState.unlockedFloors}
          onBuyHouseItem={handleBuyItem}
          onBuyRestaurantDecor={handleBuyRestaurantDecor}
          onBuyRestaurantWall={handleBuyRestaurantWall}
          onBuyRestaurantFloor={handleBuyRestaurantFloor}
          onClose={() => setFurnitureStoreOpen(false)}
        />
      )}

      {/* Cửa Hàng Sưu Tập Modal (Lô số 6 - Tàu Thousand Sunny) */}
      {activeMap === 'xom_cui' && collectionShopOpen && (
        <CollectionShopModal
          coins={coins}
          ownedPresets={ownedPresets}
          ownedHairs={ownedHairs}
          ownedHeadwear={ownedHeadwear}
          currentSetId={config.setId}
          currentHairStyle={config.hairStyle}
          currentHeadwearId={effectiveConfig.headwearId}
          onBuySetBundle={handleBuySetBundle}
          onEquipSetBundle={handleEquipSetBundle}
          onBuyHair={handleBuyHair}
          onEquipHair={handleEquipHair}
          onBuyAccessory={handleBuyToyAccessory}
          onEquipAccessory={handleEquipToyAccessory}
          onClose={() => setCollectionShopOpen(false)}
        />
      )}

      {/* Sanrio Store 4 Counters Modal */}
      {activeMap === 'sanrio_store' && sanrioCounterModal && (
        <SanrioShopModal
          counterId={sanrioCounterModal}
          coins={coins}
          ownedPets={petsState.ownedPets}
          equippedPetId={petsState.equippedPetId}
          onBuyPet={handleBuyPet}
          onToggleEquipPet={handleToggleEquipPet}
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
          houseInventoryCounts={inventoryCounts}
          onBuyHouseItem={handleBuyItem}
          ownedHands={ownedHands}
          ownedBacks={ownedBacks}
          ownedHeadwear={ownedHeadwear}
          ownedHairs={ownedHairs}
          currentHandId={effectiveConfig.handId}
          currentBackId={effectiveConfig.backId}
          currentHeadwearId={effectiveConfig.headwearId}
          onBuyAccessory={handleBuyToyAccessory}
          onEquipAccessory={handleEquipToyAccessory}
          onBuyHair={handleBuyHair}
          onEquipHair={handleEquipHair}
          onClose={() => setSanrioCounterModal(null)}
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
          username={session.username}
          characterName={session.characterName}
          serverMode={session.mode}
          onUpdateCharacterName={handleUpdateCharacterName}
          onChangePassword={handleChangePassword}
          onLogout={handleLogout}
          config={{ ...effectiveConfig, name: session.characterName }}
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
          ownsMetalDetector={ownsMetalDetector}
          archaeologyBadges={archaeologyBadges}
          onToggleMetalDetector={handleToggleMetalDetector}
          onOpenBank={() => {
            setPhoneOpen(false);
            setBankOpen(true);
          }}
          hasBankInterest={bankState.pendingInterest > 0}
          oreInventory={oreInventory}
          jewelryInventory={jewelryInventory}
          hoaThanLevel={upgradeState.hoaThanLevel}
          ritaEscanorLevel={upgradeState.ritaEscanorLevel}
          equippedUpgradeId={upgradeState.equippedUpgradeId}
          onToggleUpgradeEquip={handleToggleUpgradeEquip}
          ownedPresets={ownedPresets}
          ownedHairs={ownedHairs}
          ownedTops={ownedTops}
          ownedBottoms={ownedBottoms}
          ownedHeadwear={ownedHeadwear}
          ownedBacks={ownedBacks}
          ownedHands={ownedHands}
          ownedStickers={ownedStickers}
          ownedPets={petsState.ownedPets}
          equippedPetId={petsState.equippedPetId}
          onToggleEquipPet={handleToggleEquipPet}
          ownedEggs={eggPetsState.ownedEggs}
          equippedEggId={eggPetsState.equippedEggId}
          onToggleEquipEgg={handleToggleEquipEgg}
          onFeedEgg={handleFeedEgg}
          onRenameEgg={handleRenameEgg}
          onSelectEggDisplayLevel={handleSelectEggDisplayLevel}
          ownedMounts={mountsState.ownedMounts}
          equippedMountId={mountsState.equippedMountId}
          onToggleEquipMount={handleToggleEquipMount}
          dailyState={dailyState}
          onClaimDailyLogin={handleClaimDailyLogin}
          onClaimDailyQuest={handleClaimDailyQuest}
          onOpenGuide={() => {
            setPhoneOpen(false);
            setGuideIsFirstTime(false);
            setGuideOpen(true);
          }}
          onClose={() => setPhoneOpen(false)}
        />
      )}

      {/* Neutral Single-Panel Bank Modal */}
      {bankOpen && (
        <BankModal
          coins={coins}
          bankState={bankState}
          onDeposit={handleBankDeposit}
          onWithdraw={handleBankWithdraw}
          onClaimInterest={handleBankClaimInterest}
          onClose={() => setBankOpen(false)}
        />
      )}

      {/* FPS-style Bottom-Right Hot/Cold Fossil Detector Button */}
      {effectiveConfig.handId === 'metal_detector' &&
        !phoneOpen &&
        !bankOpen &&
        !forgeOpen &&
        !bagOpen && (() => {
          const btnStyle =
            fossilProximity === 'dig'
              ? {
                  label: 'Đào ngay!',
                  ring: 'border-rose-300',
                  bg: 'bg-rose-600/90 hover:bg-rose-600 text-white shadow-[0_0_26px_rgba(244,63,94,0.65)]',
                  icon: 'text-white',
                  pulse: true,
                }
              : fossilProximity === 'closer'
                ? {
                    label: 'Thêm chút nữa',
                    ring: 'border-amber-300',
                    bg: 'bg-amber-500/90 hover:bg-amber-500 text-stone-950 shadow-[0_0_22px_rgba(245,158,11,0.55)]',
                    icon: 'text-stone-950',
                    pulse: false,
                  }
                : fossilProximity === 'near'
                  ? {
                      label: 'Đang ở gần',
                      ring: 'border-emerald-300',
                      bg: 'bg-emerald-600/88 hover:bg-emerald-600 text-white shadow-[0_0_20px_rgba(16,185,129,0.5)]',
                      icon: 'text-emerald-100',
                      pulse: false,
                    }
                  : {
                      label: 'Dò tìm',
                      ring: 'border-teal-300/90',
                      bg: 'bg-zinc-900/78 hover:bg-zinc-900/92 text-teal-100 shadow-[0_8px_24px_rgba(0,0,0,0.45)]',
                      icon: 'text-teal-300',
                      pulse: false,
                    };

          return (
            <div className="fixed bottom-12 right-5 sm:bottom-14 sm:right-7 z-30 flex flex-col items-end gap-2 pointer-events-none">
              {detectorToast && (
                <div className="px-3 py-1.5 rounded-xl bg-zinc-900/92 border border-amber-300/50 text-amber-100 text-xs font-bold shadow-lg max-w-[260px] text-right">
                  {detectorToast}
                </div>
              )}
              <button
                key={`${detectorPulseKey}-${fossilProximity}`}
                type="button"
                onClick={handleDetectorPing}
                aria-label={btnStyle.label}
                className={`pointer-events-auto relative w-[84px] h-[84px] sm:w-[92px] sm:h-[92px] rounded-full border-2 ${btnStyle.ring} ${btnStyle.bg} active:scale-90 backdrop-blur-[2px] flex flex-col items-center justify-center gap-0.5 px-1.5 text-center transition-all select-none`}
              >
                {(btnStyle.pulse || detectorPulseKey > 0) && (
                  <span
                    className={`absolute inset-0 rounded-full border-2 ${btnStyle.ring} pointer-events-none ${
                      btnStyle.pulse ? 'animate-ping opacity-75' : 'animate-ping opacity-45'
                    }`}
                  />
                )}
                <Radar className={`w-6 h-6 ${btnStyle.icon}`} strokeWidth={2.4} />
                <span className="text-[10.5px] font-extrabold tracking-tight leading-[1.1]">
                  {btnStyle.label}
                </span>
              </button>
            </div>
          );
        })()}

      {/* New-Player Onboarding & Feature Guide Modal (with Vietnamese Voice) */}
      {guideOpen && (
        <OnboardingGuideModal
          characterName={session.characterName}
          avatarConfig={{ ...effectiveConfig, name: session.characterName }}
          isFirstTime={guideIsFirstTime}
          activeMap={activeMap}
          onNavigateMap={(map) => {
            setGuideOpen(false);
            handleSwitchMap(map);
          }}
          onClose={() => setGuideOpen(false)}
        />
      )}

      {/* Player-to-Player Radial Fan Menu, Lì Xì Coin Gift & Info Modals */}
      <PlayerInteractOverlay
        selectedPlayer={selectedRemotePlayer}
        fanAnchorRef={fanAnchorRef}
        initialScreenPos={selectedRemoteScreenPos}
        coins={coins}
        isSendingGift={isSendingCoinGift}
        notice={playerInteractNotice}
        onDismissNotice={() => setPlayerInteractNotice(null)}
        onCloseFan={() => handleSelectRemotePlayer(null, null)}
        onSendCoinGift={handleSendCoinGift}
      />

      {/* Level-Up Toast Banner */}
      {levelUpNotice && (
        <div className="fixed top-12 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
          <div className="px-4 py-2 rounded-2xl bg-amber-500/95 text-white border-2 border-amber-200 shadow-2xl flex items-center gap-2 text-xs sm:text-sm font-extrabold">
            <span>{levelUpNotice}</span>
          </div>
        </div>
      )}

      {/* Fullscreen Compatibility Notice Banner */}
      {fullscreenNotice && (
        <div className="fixed top-12 left-1/2 -translate-x-1/2 z-50 pointer-events-none max-w-[92vw]">
          <div className="px-3.5 py-2 rounded-2xl bg-slate-900/95 text-white border border-slate-600 shadow-2xl text-xs font-bold text-center">
            {fullscreenNotice}
          </div>
        </div>
      )}

      {/* Temporary Cloud Sync Retry Banner (only shown on network hiccup) */}
      {cloudSaveWarning && (
        <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 pointer-events-none max-w-[92vw]">
          <div className="px-3.5 py-1.5 rounded-xl bg-amber-900/90 text-amber-50 border border-amber-400/60 shadow-lg text-[11px] font-bold text-center">
            {cloudSaveWarning}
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
