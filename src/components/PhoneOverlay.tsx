import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Award, Backpack, BatteryFull, Bike, BookOpen, CalendarCheck, Check, ChevronLeft, ChevronRight, ClipboardCheck, Coins, Crown, Edit3, Egg, Eye, EyeOff, Fish, Flame, Gauge, Gem, Gift, KeyRound, Landmark, Lock, LogOut, PawPrint, Pickaxe, Radar, Shield, Shirt, Signal, Smile, Sparkles, Star, TrendingUp, User, Wand2, Wifi, Wrench, X, Zap } from 'lucide-react';
import { DEFAULT_OWNED_NAME_STICKERS, getNameStickerSrc, NAME_STICKER_BY_ID, NameStickerId, NameStickerItemId, formatPctBadge, getDailyMarketSnapshot, getMarketOreBuyPrice, getExpRequiredForLevel } from '../data/gameSystems';
import { ActionResult, DailyQuestProgress, DailyState, validateCharacterNameInput, validatePasswordInput } from '../engine/authService';
import { isAutoLowTier, isLowQualityMode, isLowSpecHardware, setLowQualityMode, subscribePerformanceMode, exitSafeFullscreen, isFullscreenActive } from '../engine/displaySettings';
import { getAllMountSlots, getLiveMounts, LiveMountId, BAMBOO_ROD_ITEM, FISH_CATALOG, FISH_TIER_SELL_PRICES, FishInventoryMap, FishRarity, getPickaxeRepairCost, JEWELRY_CATALOG, JewelryInventoryMap, METAL_DETECTOR_ITEM, ORE_BY_ID, ORE_CATALOG, OreInventoryMap, PICKAXE_MAX_DURABILITY, WOODEN_PICKAXE_ITEM, getUpgradeTierSpec, SEASONAL_UPGRADE_ITEMS, UpgradeItemId, UpgradeLevel } from '../data/activityCatalogs';
import { getMountThumbUrl } from '../engine/mountRenderer';
import { loadMountManifest, subscribePackLoaded } from '../engine/packLoader';
import { canFeedEggPet, EGG_FEED_COSTS, EGG_PET_BY_ID, EggPetId, EggPetLevel, getEggPetDisplayLevel, OwnedEggPet, PET_BY_ID, PetId } from '../data/petCatalog';
import { getEggPetThumbUrl, getPetThumbUrl } from '../engine/petRenderer';
import { getBambooRodThumbUrl, getFishThumbUrl, getJewelryThumbUrl, getMetalDetectorThumbUrl, getOreThumbUrl, getPickaxeThumbUrl, getUpgradeItemThumbUrl } from '../engine/itemSpriteRenderer';
import { BACK_OPTIONS, BOTTOM_OPTIONS, EYE_COLORS, EYE_OPTIONS, FIXED_COLOR_HAIR_IDS, getUnlockedFashionParts, HAIR_COLORS, HAIR_OPTIONS, HAND_OPTIONS, HEADWEAR_OPTIONS, MASCOT_OPTIONS, PREMIUM_SET_IDS, PRESET_OPTIONS, SET_OPTIONS, SHOES_OPTIONS, SKIN_TONE_OPTIONS, SUPREME_SET_IDS, TOP_OPTIONS, WARDROBE_CATEGORIES } from '../data/catalog';
import { AvatarConfig, BackId, BottomId, HairStyleId, HandId, HeadwearId, TopId, WardrobeCategoryId } from '../types/avatar';
import { AvatarCanvas } from './AvatarCanvas';
import { MannequinThumb } from './TownShopModals';

type PhoneScreen =
  | 'home'
  | 'profile'
  | 'wardrobe'
  | 'eggs'
  | 'equip'
  | 'fishbook'
  | 'minerals'
  | 'upgrades'
  | 'pets'
  | 'mounts'
  | 'checkin'
  | 'quests';

export interface CodeRedeemResult {
  ok: boolean;
  message: string;
}

interface PhoneOverlayProps {
  username: string;
  characterName: string;
  serverMode?: 'supabase' | 'local';
  onUpdateCharacterName: (nextName: string) => Promise<ActionResult>;
  onChangePassword: (oldPw: string, newPw: string) => Promise<ActionResult>;
  onLogout: () => Promise<void> | void;
  config: AvatarConfig;
  onUpdateConfig: (updater: (prev: AvatarConfig) => AvatarConfig) => void;
  coins: number;
  level: number;
  exp: number;
  onRedeemCode: (code: string) => CodeRedeemResult;
  ownsBambooRod: boolean;
  onToggleBambooRod: () => void;
  fishInventory: FishInventoryMap;
  ownsPickaxe: boolean;
  pickaxeDurability: number;
  onTogglePickaxe: () => void;
  onRepairPickaxe: () => boolean;
  ownsMetalDetector?: boolean;
  archaeologyBadges?: number;
  onToggleMetalDetector?: () => void;
  onOpenBank?: () => void;
  hasBankInterest?: boolean;
  oreInventory: OreInventoryMap;
  jewelryInventory: JewelryInventoryMap;
  hoaThanLevel: UpgradeLevel;
  ritaEscanorLevel: UpgradeLevel;
  equippedUpgradeId: UpgradeItemId | null;
  onToggleUpgradeEquip: (itemId: UpgradeItemId) => void;
  ownedPets: PetId[];
  equippedPetId: PetId | null;
  onToggleEquipPet: (petId: PetId) => void;
  ownedEggs?: OwnedEggPet[];
  equippedEggId?: EggPetId | null;
  onToggleEquipEgg?: (eggId: EggPetId) => void;
  onFeedEgg?: (eggId: EggPetId) => void;
  onRenameEgg?: (eggId: EggPetId, nextName: string) => void;
  onSelectEggDisplayLevel?: (eggId: EggPetId, level: EggPetLevel) => void;
  ownedMounts: LiveMountId[];
  equippedMountId: LiveMountId | null;
  onToggleEquipMount: (mountId: LiveMountId) => void;
  ownedPresets: string[];
  ownedHairs: HairStyleId[];
  ownedTops?: TopId[];
  ownedBottoms?: BottomId[];
  ownedHeadwear?: HeadwearId[];
  ownedBacks?: BackId[];
  ownedHands?: HandId[];
  ownedStickers?: NameStickerItemId[];
  dailyState?: DailyState;
  onClaimDailyLogin?: () => boolean;
  onClaimDailyQuest?: (kind: keyof DailyQuestProgress) => boolean;
  onOpenGuide?: () => void;
  onClose: () => void;
}

function getCurrentClockText(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

const GuideAppIcon: React.FC = () => (
  <svg
    viewBox="0 0 64 64"
    className="w-11 h-11 drop-shadow-[0_2px_3px_rgba(36,89,67,0.2)]"
    aria-hidden="true"
  >
    {/* Open parchment guidebook */}
    <path
      d="M10 18c0-2.4 2-4.2 4.4-4 6.2.5 12.6 2.5 17.6 6 5-3.5 11.4-5.5 17.6-6 2.4-.2 4.4 1.6 4.4 4v26.5c0 2.1-1.6 3.8-3.7 4-6.4.6-12.7 2.4-18.3 5.5-5.6-3.1-11.9-4.9-18.3-5.5-2.1-.2-3.7-1.9-3.7-4V18z"
      fill="#FFF9EB"
      stroke="#245943"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
    {/* Spine fold */}
    <path d="M32 20v34" stroke="#2F6E52" strokeWidth="2.4" strokeLinecap="round" />
    {/* Soft left-page emerald bookmark lines */}
    <path d="M16.5 23.5c3.8.5 7.4 1.5 10.5 3.1" stroke="#3B8C68" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M16.5 30.5c3.8.5 7.4 1.5 10.5 3.1" stroke="#74B998" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M16.5 37.5c3.2.4 6.2 1.2 8.8 2.4" stroke="#74B998" strokeWidth="2.2" strokeLinecap="round" />
    {/* Right-page golden bookmark & subtle voice waves */}
    <path d="M40 16.2v12.3l4.2-2.8 4.2 2.8V15" fill="#F59E0B" stroke="#9A4E12" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M37.5 36.5c2.2-1.2 3.8.2 3.8 2.3s-1.6 3.5-3.8 2.3" fill="none" stroke="#2F6E52" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M44 33.8c3.2-1 5 1.8 5 5s-1.8 6-5 5" fill="none" stroke="#3B8C68" strokeWidth="2.1" strokeLinecap="round" />
  </svg>
);

const WardrobeAppIcon: React.FC = () => (
  <svg
    viewBox="0 0 64 64"
    className="w-11 h-11 drop-shadow-[0_2px_3px_rgba(159,66,92,0.18)]"
    aria-hidden="true"
  >
    <path
      d="M32 10c0-2.8 2.4-4.5 4.8-3.6 1.7.6 2.5 2.5 1.7 4-.6 1.2-2 1.8-3.3 2.3L32 14"
      fill="none"
      stroke="#8C5A3C"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    <path
      d="M17 21.5L32 14l15 7.5"
      fill="none"
      stroke="#A86E49"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M21 20l-9 7.5 5.5 7 4.5-3.2V50c0 1.7 1.3 3 3 3h14c1.7 0 3-1.3 3-3V31.3l4.5 3.2 5.5-7L43 20c-2.5 2.6-6.2 4-11 4s-8.5-1.4-11-4z"
      fill="#F26B8A"
      stroke="#9E2D4D"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path
      d="M24.5 20.5c2 2.8 4.6 4.2 7.5 4.2s5.5-1.4 7.5-4.2"
      fill="none"
      stroke="#FFE4EC"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <rect
      x="34"
      y="31"
      width="5.5"
      height="6"
      rx="1.5"
      fill="#FFD5E0"
      stroke="#9E2D4D"
      strokeWidth="1.6"
    />
    <circle cx="32" cy="30" r="1.4" fill="#FFF5F8" />
    <circle cx="32" cy="36" r="1.4" fill="#FFF5F8" />
  </svg>
);

const EquipmentAppIcon: React.FC = () => (
  <svg
    viewBox="0 0 64 64"
    className="w-11 h-11 drop-shadow-[0_2px_3px_rgba(38,115,77,0.18)]"
    aria-hidden="true"
  >
    <path
      d="M46 53L54 11"
      stroke="#9A6B38"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <path
      d="M54 11c2.5 2.5 3.2 6.5 2 10"
      fill="none"
      stroke="#64748B"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M24 15.5c0-3.2 2.4-5.5 6-5.5s6 2.3 6 5.5"
      fill="none"
      stroke="#2D6A4F"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <rect
      x="15"
      y="16"
      width="30"
      height="35"
      rx="9"
      fill="#40916C"
      stroke="#1B4332"
      strokeWidth="2.4"
    />
    <path
      d="M15 24c0-4.4 3.6-8 8-8h14c4.4 0 8 3.6 8 8v4.5c0 2-1.6 3.5-3.5 3.5h-23c-1.9 0-3.5-1.5-3.5-3.5V24z"
      fill="#52B788"
      stroke="#1B4332"
      strokeWidth="2.2"
    />
    <rect
      x="20.5"
      y="35"
      width="19"
      height="11"
      rx="3.5"
      fill="#F4D35E"
      stroke="#1B4332"
      strokeWidth="2"
    />
    <rect
      x="27.5"
      y="28"
      width="5"
      height="6"
      rx="1.5"
      fill="#E9C46A"
      stroke="#1B4332"
      strokeWidth="1.8"
    />
  </svg>
);

const FishBookAppIcon: React.FC = () => (
  <svg
    viewBox="0 0 64 64"
    className="w-11 h-11 drop-shadow-[0_2px_3px_rgba(37,99,165,0.18)]"
    aria-hidden="true"
  >
    <rect
      x="12"
      y="13"
      width="40"
      height="39"
      rx="5"
      fill="#2B7BB9"
      stroke="#1A4B75"
      strokeWidth="2.4"
    />
    <rect
      x="15"
      y="16"
      width="34"
      height="33"
      rx="3"
      fill="#FFF9EC"
      stroke="#1A4B75"
      strokeWidth="1.8"
    />
    <line
      x1="32"
      y1="16"
      x2="32"
      y2="49"
      stroke="#B8D4EA"
      strokeWidth="2"
    />
    <path
      d="M21 33c3.5-5.5 11.5-6.5 16.5-2 2.2 2 5 2 6.5 2l-2.5 3.5 2.5 3.5c-1.5 0-4.3 0-6.5 2-5 4.5-13 3.5-16.5-2z"
      fill="#38BDF8"
      stroke="#1A4B75"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <circle cx="25.5" cy="32.5" r="1.6" fill="#0F172A" />
    <path
      d="M30 27.5l2.5-3.2 2 3.2"
      fill="#F59E0B"
      stroke="#1A4B75"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <circle cx="19.5" cy="24" r="1.8" fill="#BAE6FD" stroke="#1A4B75" strokeWidth="1.2" />
    <circle cx="24" cy="21.5" r="1.3" fill="#BAE6FD" stroke="#1A4B75" strokeWidth="1.2" />
  </svg>
);

const MineralsAppIcon: React.FC = () => (
  <svg
    viewBox="0 0 64 64"
    className="w-11 h-11 drop-shadow-[0_2px_3px_rgba(146,64,14,0.2)]"
    aria-hidden="true"
  >
    {/* Gem crystal + gold nugget */}
    <path
      d="M20 20h24l9 12-21 21-21-21 9-12z"
      fill="#38BDF8"
      stroke="#0C4A6E"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path
      d="M20 20l5 12h14l5-12M11 32h42M25 32l7 21 7-21"
      fill="none"
      stroke="#E0F2FE"
      strokeWidth="1.9"
      strokeLinejoin="round"
    />
    <circle cx="49" cy="18" r="5" fill="#FACC15" stroke="#854D0E" strokeWidth="2" />
    <path d="M16 14l1.5 3.5L21 19l-3.5 1.5L16 24l-1.5-3.5L11 19l3.5-1.5z" fill="#FDE047" />
  </svg>
);

const UpgradesAppIcon: React.FC<{ className?: string }> = ({
  className = 'w-11 h-11 drop-shadow-[0_2px_3px_rgba(127,29,29,0.24)]',
}) => (
  <svg
    viewBox="0 0 64 64"
    className={className}
    aria-hidden="true"
  >
    {/* Obsidian shaft */}
    <path
      d="M17 52L36 28"
      stroke="#141016"
      strokeWidth="3.8"
      strokeLinecap="round"
    />
    {/* Pointed champagne-gold bottom pommel */}
    <path
      d="M14 55l5-4-2-2-3 6z"
      fill="#E7D6A8"
      stroke="#7A674A"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    {/* Gold lattice neck */}
    <path
      d="M31 34l3-4"
      stroke="#E7D6A8"
      strokeWidth="2.4"
      strokeDasharray="2 2"
      strokeLinecap="round"
    />
    {/* Winged champagne-gold crossguard */}
    <path
      d="M27 28c2.8-2.4 7-1.6 9.5.4 2.5 2 4.5 5 2.5 8.2"
      fill="none"
      stroke="#7A674A"
      strokeWidth="3.6"
      strokeLinecap="round"
    />
    <path
      d="M27 28c2.8-2.4 7-1.6 9.5.4 2.5 2 4.5 5 2.5 8.2"
      fill="none"
      stroke="#E7D6A8"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    {/* Crimson jagged flame-spear blades */}
    <path
      d="M35 28c-3-4.5-1.8-10.5 3.2-14.5C43 9.5 48 8 52 7c-1 4-2.5 9-6.5 13.8C41.5 25.8 38 28 35 28z"
      fill="#DC2626"
      stroke="#7F1D1D"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M40 16.5c2.5-3 6-5.5 10-7.5-1.5 3.8-4 7.5-7 10.5"
      fill="none"
      stroke="#FCA5A5"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
    {/* Dark teardrop inner eye + white 4-point star */}
    <path
      d="M37.5 23.5c-1.4-1.4-.4-4.2 2.4-5.4-.8 2.8-1.2 4.6-2.4 5.4z"
      fill="#0F0D10"
    />
    <path
      d="M39 18.2l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7z"
      fill="#FFFFFF"
    />
    {/* Side sparkle */}
    <path d="M21 20l1.4 2.8 2.8 1.4-2.8 1.4L21 28.4l-1.4-2.8-2.8-1.4 2.8-1.4z" fill="#FCA5A5" />
  </svg>
);

const PetsAppIcon: React.FC = () => (
  <svg
    viewBox="0 0 64 64"
    className="w-11 h-11 drop-shadow-[0_2px_3px_rgba(36,89,83,0.2)]"
    aria-hidden="true"
  >
    <circle cx="17" cy="24" r="5" fill="#B45309" stroke="#451A03" strokeWidth="2" />
    <circle cx="27" cy="17" r="5" fill="#B45309" stroke="#451A03" strokeWidth="2" />
    <circle cx="38" cy="17" r="5" fill="#B45309" stroke="#451A03" strokeWidth="2" />
    <circle cx="47" cy="24" r="5" fill="#B45309" stroke="#451A03" strokeWidth="2" />
    <path
      d="M19 38c0-7 6-12 13-12s13 5 13 12c0 6-4.5 11-9.5 11-1.6 0-2.5-.6-3.5-.6s-1.9.6-3.5.6C23.5 49 19 44 19 38z"
      fill="#D97706"
      stroke="#451A03"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <ellipse cx="32" cy="39" rx="6.5" ry="5" fill="#FDE68A" />
  </svg>
);

const MountsAppIcon: React.FC = () => (
  <svg
    viewBox="0 0 64 64"
    className="w-11 h-11 drop-shadow-[0_2px_3px_rgba(14,116,144,0.22)]"
    aria-hidden="true"
  >
    <ellipse cx="32" cy="51" rx="20" ry="4" fill="#22D3EE" opacity="0.28" />
    <circle cx="15" cy="40" r="8" fill="#0F172A" stroke="#22D3EE" strokeWidth="2.5" />
    <circle cx="15" cy="40" r="3" fill="#E0F2FE" />
    <circle cx="49" cy="40" r="8" fill="#0F172A" stroke="#22D3EE" strokeWidth="2.5" />
    <circle cx="49" cy="40" r="3" fill="#E0F2FE" />
    <rect x="13" y="29" width="38" height="10" rx="5" fill="#1E293B" stroke="#22D3EE" strokeWidth="2.4" />
    <line x1="20" y1="34" x2="44" y2="34" stroke="#67E8F9" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="24" cy="20" r="6" fill="#DC2626" stroke="#1E293B" strokeWidth="2" />
    <circle cx="24" cy="20" r="2.3" fill="#FFFFFF" />
  </svg>
);

const CheckinAppIcon: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-11 h-11 drop-shadow-[0_2px_3px_rgba(180,83,9,0.22)]" aria-hidden="true">
    {/* Calendar board */}
    <rect x="10" y="16" width="44" height="38" rx="9" fill="#FFF9EB" stroke="#7C2D12" strokeWidth="2.8" />
    <path d="M10 25a9 9 0 0 1 9-9h26a9 9 0 0 1 9 9v4H10v-4z" fill="#EF4444" stroke="#7C2D12" strokeWidth="2.8" strokeLinejoin="round" />
    {/* Binding rings */}
    <rect x="19" y="9" width="5.5" height="11" rx="2.75" fill="#FDE68A" stroke="#7C2D12" strokeWidth="2.3" />
    <rect x="39.5" y="9" width="5.5" height="11" rx="2.75" fill="#FDE68A" stroke="#7C2D12" strokeWidth="2.3" />
    {/* Big golden coin stamp */}
    <circle cx="32" cy="40.5" r="9.5" fill="#FACC15" stroke="#92400E" strokeWidth="2.5" />
    <circle cx="32" cy="40.5" r="6.2" fill="#FDE047" stroke="#D97706" strokeWidth="1.2" />
    <path d="M27.6 38.2c.8-1.8 2.4-2.8 4.4-2.8" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" fill="none" />
    <text x="32" y="44.2" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#92400E" fontFamily="system-ui">7</text>
  </svg>
);

const QuestAppIcon: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-11 h-11 drop-shadow-[0_2px_3px_rgba(30,64,175,0.2)]" aria-hidden="true">
    {/* Parchment scroll */}
    <rect x="15" y="13" width="34" height="39" rx="5" fill="#FFFBEB" stroke="#6B3A1E" strokeWidth="2.6" />
    <rect x="12" y="10" width="40" height="7" rx="3.5" fill="#E8C99B" stroke="#6B3A1E" strokeWidth="2.4" />
    <rect x="12" y="47" width="40" height="7" rx="3.5" fill="#E8C99B" stroke="#6B3A1E" strokeWidth="2.4" />
    {/* Checklist lines */}
    <path d="M21 25l2.5 2.5 4.5-5" stroke="#16A34A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <line x1="31" y1="25" x2="42" y2="25" stroke="#9A7250" strokeWidth="2.8" strokeLinecap="round" />
    <path d="M21 34l2.5 2.5 4.5-5" stroke="#16A34A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <line x1="31" y1="34" x2="42" y2="34" stroke="#9A7250" strokeWidth="2.8" strokeLinecap="round" />
    <circle cx="24" cy="42" r="2.2" fill="#F59E0B" />
    <line x1="31" y1="42" x2="40" y2="42" stroke="#D1B797" strokeWidth="2.8" strokeLinecap="round" />
    {/* Little red wax seal */}
    <circle cx="46" cy="44" r="6" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
    <circle cx="46" cy="44" r="3" fill="#FCA5A5" opacity="0.55" />
  </svg>
);

const LoginCoinArt: React.FC<{ tier: 1 | 2 | 3 | 4 | 5 | 6 | 7; claimed?: boolean }> = ({ tier, claimed }) => {
  const dim = claimed ? 'opacity-65 saturate-75' : '';
  if (tier === 7) {
    return (
      <svg viewBox="0 0 92 64" className={`w-20 h-14 shrink-0 drop-shadow-[0_4px_6px_rgba(146,64,14,0.28)] ${dim}`} aria-hidden="true">
        {/* Glow burst coins behind chest */}
        <circle cx="24" cy="20" r="4" fill="#FEF08A" />
        <circle cx="69" cy="18" r="3.2" fill="#FEF08A" />
        <path d="M74 30l1.5 3.5L79 35l-3.5 1.5L74 40l-1.5-3.5L69 35l3.5-1.5L74 30z" fill="#FFFFFF" />
        <path d="M16 32l1.2 2.8L20 36l-2.8 1.2L16 40l-1.2-2.8L12 36l2.8-1.2L16 32z" fill="#FEF08A" />
        {/* Open lid back */}
        <path d="M22 25c0-9 10.7-15 24-15s24 6 24 15v5H22v-5z" fill="#92400E" stroke="#3B1D0A" strokeWidth="2.8" />
        <path d="M28 24c0-5.5 8-9.5 18-9.5s18 4 18 9.5" fill="#B45309" />
        <rect x="42" y="10" width="8" height="19" fill="#FACC15" stroke="#3B1D0A" strokeWidth="2" />
        {/* Overflowing treasure heap */}
        <ellipse cx="46" cy="30" rx="20" ry="7" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
        <circle cx="34" cy="28" r="5" fill="#FACC15" stroke="#92400E" strokeWidth="1.6" />
        <circle cx="44" cy="25" r="5.5" fill="#FDE047" stroke="#92400E" strokeWidth="1.6" />
        <circle cx="55" cy="27" r="5" fill="#FACC15" stroke="#92400E" strokeWidth="1.6" />
        <polygon points="49,21 53,26 49,30 45,26" fill="#F43F5E" stroke="#881337" strokeWidth="1.3" />
        <polygon points="39,22 42,26 39,29 36,26" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="1.3" />
        {/* Chest body */}
        <rect x="20" y="30" width="52" height="25" rx="5" fill="#B45309" stroke="#3B1D0A" strokeWidth="2.8" />
        <rect x="22" y="36" width="48" height="13" fill="#92400E" />
        {/* Golden bands */}
        <rect x="27" y="30" width="6" height="25" fill="#FACC15" stroke="#3B1D0A" strokeWidth="2" />
        <rect x="59" y="30" width="6" height="25" fill="#FACC15" stroke="#3B1D0A" strokeWidth="2" />
        {/* Ornate lock */}
        <rect x="40" y="32" width="12" height="11" rx="3" fill="#FDE047" stroke="#3B1D0A" strokeWidth="2.2" />
        <circle cx="46" cy="36.5" r="2" fill="#3B1D0A" />
        <rect x="45" y="37" width="2" height="3.5" fill="#3B1D0A" />
      </svg>
    );
  }
  if (tier >= 5) {
    return (
      <svg viewBox="0 0 64 56" className={`w-12 h-11 drop-shadow-[0_2px_4px_rgba(146,64,14,0.25)] ${dim}`} aria-hidden="true">
        {/* Stuffed tied coin pouch */}
        <path d="M25 14l4-6h6l4 6-3 4h-8l-3-4z" fill="#D97706" stroke="#451A03" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M16 39c0-11 6-19 16-19s16 8 16 19c0 8-6 12-16 12s-16-4-16-12z" fill="#F59E0B" stroke="#451A03" strokeWidth="2.6" />
        <path d="M22 33c1-5 4-8 8-9" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.7" />
        {/* Tie cord */}
        <rect x="23" y="17" width="18" height="4.5" rx="2.2" fill="#DC2626" stroke="#450A0A" strokeWidth="1.8" />
        {/* Coin emblem on pouch */}
        <circle cx="32" cy="36" r="6.5" fill="#FDE047" stroke="#92400E" strokeWidth="2" />
        <path d="M32 32.5l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.2-2.4 1.2.5-2.6-1.9-1.8 2.6-.4 1.2-2.4z" fill="#D97706" />
        {/* Overflow coins for Day 6 */}
        {tier === 6 && (
          <>
            <circle cx="15" cy="45" r="5.5" fill="#FACC15" stroke="#78350F" strokeWidth="2" />
            <circle cx="49" cy="44" r="6" fill="#FDE047" stroke="#78350F" strokeWidth="2" />
          </>
        )}
      </svg>
    );
  }
  if (tier >= 3) {
    return (
      <svg viewBox="0 0 64 52" className={`w-12 h-10 drop-shadow-[0_2px_4px_rgba(146,64,14,0.22)] ${dim}`} aria-hidden="true">
        {/* Stacked golden coins */}
        <ellipse cx="24" cy="39" rx="11" ry="5" fill="#D97706" stroke="#78350F" strokeWidth="2" />
        <ellipse cx="24" cy="34" rx="11" ry="5" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
        <ellipse cx="24" cy="29" rx="11" ry="5" fill="#FDE047" stroke="#78350F" strokeWidth="2" />
        <ellipse cx="40" cy="40" rx="11" ry="5" fill="#D97706" stroke="#78350F" strokeWidth="2" />
        <ellipse cx="40" cy="35" rx="11" ry="5" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
        <ellipse cx="40" cy="30" rx="11" ry="5" fill="#FACC15" stroke="#78350F" strokeWidth="2" />
        {tier === 4 && (
          <>
            <ellipse cx="32" cy="24" rx="11" ry="5" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
            <ellipse cx="32" cy="19" rx="11" ry="5" fill="#FEF08A" stroke="#78350F" strokeWidth="2" />
          </>
        )}
        <path d="M49 12l1.4 3.4 3.4 1.4-3.4 1.4-1.4 3.4-1.4-3.4-3.4-1.4 3.4-1.4 1.4-3.4z" fill="#FFFFFF" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 60 52" className={`w-11 h-10 drop-shadow-[0_2px_4px_rgba(146,64,14,0.22)] ${dim}`} aria-hidden="true">
      {tier === 2 && (
        <g transform="translate(8 -3)">
          <circle cx="30" cy="26" r="12" fill="#F59E0B" stroke="#78350F" strokeWidth="2.2" />
          <circle cx="30" cy="26" r="8" fill="#FDE047" stroke="#D97706" strokeWidth="1.2" />
        </g>
      )}
      <circle cx={tier === 2 ? 23 : 30} cy={tier === 2 ? 30 : 27} r="13.5" fill="#FACC15" stroke="#78350F" strokeWidth="2.4" />
      <circle cx={tier === 2 ? 23 : 30} cy={tier === 2 ? 30 : 27} r="9" fill="#FEF08A" stroke="#D97706" strokeWidth="1.4" />
      <path d={`M${tier === 2 ? 19 : 26} ${tier === 2 ? 25 : 22}c1.4-2.2 4.1-3.2 6.6-2.4`} stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d={`M${tier === 2 ? 23 : 30} ${tier === 2 ? 24 : 21}l1.5 3.1 3.4.5-2.5 2.4.6 3.4-3-1.6-3 1.6.6-3.4-2.5-2.4 3.4-.5 1.5-3.1z`} fill="#D97706" />
    </svg>
  );
};

const QuestIconArt: React.FC<{ id: keyof DailyQuestProgress }> = ({ id }) => {
  if (id === 'fish') {
    return (
      <svg viewBox="0 0 48 48" className="w-9 h-9 shrink-0" aria-hidden="true">
        <path d="M8 36C12 20 23 11 38 9" stroke="#92400E" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        <path d="M38 9L34 25" stroke="#0EA5E9" strokeWidth="1.6" strokeDasharray="2 2" fill="none" />
        <ellipse cx="29" cy="31" rx="9" ry="5.5" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="2" />
        <polygon points="37,31 44,25 44,37" fill="#0EA5E9" stroke="#0C4A6E" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="25" cy="29.5" r="1.4" fill="#0C4A6E" />
        <path d="M18 37c3 2 7 2 10 0" stroke="#7DD3FC" strokeWidth="2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }
  if (id === 'mine') {
    return (
      <svg viewBox="0 0 48 48" className="w-9 h-9 shrink-0" aria-hidden="true">
        {/* Crystal ore */}
        <polygon points="10,38 14,22 22,19 29,28 28,39" fill="#A855F7" stroke="#3B0764" strokeWidth="2" strokeLinejoin="round" />
        <polygon points="15,24 21,21 24,28 16,30" fill="#E9D5FF" />
        {/* Pickaxe */}
        <path d="M19 37L36 16" stroke="#78350F" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M25 13c6-1.5 12 1.2 15.5 7l-3.6 2.8c-2.5-3.4-5.7-5.4-10.2-5.2L25 13z" fill="#94A3B8" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
        <path d="M27 14.5c4.5-.6 8.2 1 11 4.2" stroke="#F8FAFC" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      </svg>
    );
  }
  if (id === 'serve') {
    return (
      <svg viewBox="0 0 48 48" className="w-9 h-9 shrink-0" aria-hidden="true">
        {/* Rising steam */}
        <path d="M19 16c-1.5-2.5 1.5-4 0-6.5M25 14c-1.5-2.5 1.5-4 0-6.5M31 16c-1.5-2.5 1.5-4 0-6.5" stroke="#FB923C" strokeWidth="2" strokeLinecap="round" fill="none" />
        {/* Cloche handle & dome */}
        <circle cx="24" cy="18.5" r="2.6" fill="#FACC15" stroke="#78350F" strokeWidth="1.8" />
        <path d="M10 34c0-8 6.3-14 14-14s14 6 14 14H10z" fill="#CBD5E1" stroke="#334155" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M15 30c1.4-4 4.3-6.5 8-7" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        {/* Tray base */}
        <rect x="6" y="34" width="36" height="5" rx="2.5" fill="#94A3B8" stroke="#334155" strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className="w-9 h-9 shrink-0" aria-hidden="true">
      {/* Parcel box */}
      <rect x="9" y="16" width="30" height="24" rx="4" fill="#E8C391" stroke="#5C3114" strokeWidth="2.3" />
      <rect x="9" y="16" width="30" height="7" rx="3" fill="#F3D9B1" stroke="#5C3114" strokeWidth="2.2" />
      {/* Crimson ribbon */}
      <rect x="21" y="16" width="6" height="24" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.4" />
      <path d="M24 16c-4-6-10-4-8 0s8 0 8 0zM24 16c4-6 10-4 8 0s-8 0-8 0z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.7" strokeLinejoin="round" />
      {/* Gold wax seal */}
      <circle cx="24" cy="28" r="4.5" fill="#FACC15" stroke="#92400E" strokeWidth="1.6" />
    </svg>
  );
};

const DAILY_LOGIN_TIERS = [
  { day: 1, coins: 60, exp: 1 },
  { day: 2, coins: 80, exp: 1 },
  { day: 3, coins: 110, exp: 2 },
  { day: 4, coins: 140, exp: 2 },
  { day: 5, coins: 170, exp: 3 },
  { day: 6, coins: 220, exp: 3 },
  { day: 7, coins: 420, exp: 8 },
] as const;

const DAILY_QUEST_ITEMS: Array<{
  id: keyof DailyQuestProgress;
  label: string;
  target: number;
  coins: number;
  exp: number;
}> = [
  { id: 'fish', label: 'Câu cá', target: 4, coins: 55, exp: 2 },
  { id: 'mine', label: 'Đào quặng', target: 4, coins: 55, exp: 2 },
  { id: 'serve', label: 'Phục vụ món', target: 3, coins: 70, exp: 3 },
  { id: 'oxcart', label: 'Giao đơn hàng', target: 1, coins: 90, exp: 4 },
];

function getPhoneTodayKey(offsetDays = 0): string {
  const d = new Date();
  if (offsetDays !== 0) d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const WIDE_APP_TABS: {
  id: 'wardrobe' | 'eggs' | 'equip' | 'fishbook' | 'minerals' | 'upgrades' | 'pets' | 'mounts' | 'checkin' | 'quests';
  label: string;
}[] = [
  { id: 'checkin', label: 'Điểm danh' },
  { id: 'quests', label: 'Nhiệm vụ' },
  { id: 'wardrobe', label: 'Trang phục' },
  { id: 'eggs', label: 'Trứng' },
  { id: 'equip', label: 'Trang bị' },
  { id: 'fishbook', label: 'Sổ cá' },
  { id: 'minerals', label: 'Khoáng sản' },
  { id: 'upgrades', label: 'V.Phẩm Nâng cấp' },
  { id: 'pets', label: 'Thú cưng' },
  { id: 'mounts', label: 'Cưỡi' },
];

export const PhoneOverlay: React.FC<PhoneOverlayProps> = ({
  username,
  characterName,
  serverMode = 'local',
  onUpdateCharacterName,
  onChangePassword,
  onLogout,
  config,
  onUpdateConfig,
  coins,
  level,
  exp,
  onRedeemCode,
  ownsBambooRod,
  onToggleBambooRod,
  fishInventory,
  ownsPickaxe,
  pickaxeDurability,
  onTogglePickaxe,
  onRepairPickaxe,
  ownsMetalDetector = false,
  archaeologyBadges = 0,
  onToggleMetalDetector,
  onOpenBank,
  hasBankInterest = false,
  oreInventory,
  jewelryInventory,
  hoaThanLevel,
  ritaEscanorLevel,
  equippedUpgradeId,
  onToggleUpgradeEquip,
  ownedPets,
  equippedPetId,
  onToggleEquipPet,
  ownedEggs = [],
  equippedEggId = null,
  onToggleEquipEgg,
  onFeedEgg,
  onRenameEgg,
  onSelectEggDisplayLevel,
  ownedMounts,
  equippedMountId,
  onToggleEquipMount,
  ownedPresets,
  ownedHairs,
  ownedTops,
  ownedBottoms,
  ownedHeadwear,
  ownedBacks,
  ownedHands,
  ownedStickers = DEFAULT_OWNED_NAME_STICKERS,
  dailyState,
  onClaimDailyLogin,
  onClaimDailyQuest,
  onOpenGuide,
  onClose,
}) => {
  const [screen, setScreen] = useState<PhoneScreen>('home');
  const [selectedEggId, setSelectedEggId] = useState<EggPetId | null>(null);
  const [eggNameDraft, setEggNameDraft] = useState('');
  const [eggNameSaved, setEggNameSaved] = useState(false);
  const [wardrobeCat, setWardrobeCat] = useState<WardrobeCategoryId>('preset');
  const [fishRarityFilter, setFishRarityFilter] = useState<'ALL' | FishRarity>('ALL');
  const [clockText, setClockText] = useState<string>(getCurrentClockText);
  const [codeInput, setCodeInput] = useState('');
  const [codeFeedback, setCodeFeedback] = useState<CodeRedeemResult | null>(null);
  const [lowQuality, setLowQuality] = useState<boolean>(() => isLowQualityMode());
  const [autoLowPerf, setAutoLowPerf] = useState<boolean>(
    () => isLowSpecHardware() || isAutoLowTier()
  );

  // Account & profile controls
  const [showUsername, setShowUsername] = useState(false);
  const [charNameDraft, setCharNameDraft] = useState(characterName);
  const [savingCharName, setSavingCharName] = useState(false);
  const [charNameFeedback, setCharNameFeedback] = useState<CodeRedeemResult | null>(
    null
  );
  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const [pwFormOpen, setPwFormOpen] = useState(false);
  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmNewPw, setConfirmNewPw] = useState('');
  const [showPwFields, setShowPwFields] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [pwFeedback, setPwFeedback] = useState<CodeRedeemResult | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  // Horizontal drag-scroll state for Wardrobe Category rail
  const catScrollRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startScrollLeft: number;
    moved: boolean;
  }>({ active: false, startX: 0, startScrollLeft: 0, moved: false });
  const [isDraggingCat, setIsDraggingCat] = useState(false);

  useEffect(() => {
    setCharNameDraft(characterName);
  }, [characterName]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setClockText(getCurrentClockText());
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  const [, setPackRev] = useState(0);
  useEffect(() => {
    void loadMountManifest();
    return subscribePackLoaded(() => setPackRev((v) => v + 1));
  }, []);

  useEffect(() => {
    const syncPerf = () => {
      setLowQuality(isLowQualityMode());
      setAutoLowPerf(isLowSpecHardware() || isAutoLowTier());
    };
    syncPerf();
    return subscribePerformanceMode(syncPerf);
  }, []);

  const {
    ownedPresetSet,
    ownedSetIds,
    ownedHairSet,
    ownedHeadwearIds,
    ownedBackIds,
    ownedHandIds,
    ownedTopIds,
    ownedBottomIds,
    ownedShoeIds,
  } = getUnlockedFashionParts(
    ownedPresets,
    ownedHairs,
    ownedTops,
    ownedBottoms,
    ownedHeadwear,
    ownedBacks,
    ownedHands
  );

  const expNeeded = getExpRequiredForLevel(level);
  const expPct = Math.min(100, Math.max(0, Math.round((exp / expNeeded) * 100)));

  const isWideScreen =
    screen === 'wardrobe' ||
    screen === 'equip' ||
    screen === 'fishbook' ||
    screen === 'minerals' ||
    screen === 'upgrades' ||
    screen === 'pets' ||
    screen === 'mounts' ||
    screen === 'checkin' ||
    screen === 'quests';

  const phoneTodayKey = getPhoneTodayKey();
  const phoneYesterdayKey = getPhoneTodayKey(-1);
  const safeDaily: DailyState = dailyState
    ? {
        loginStreak: dailyState.loginStreak ?? 0,
        lastLoginClaimDate: dailyState.lastLoginClaimDate ?? null,
        questDate: dailyState.questDate,
        questProgress:
          dailyState.questDate === phoneTodayKey
            ? dailyState.questProgress
            : { fish: 0, mine: 0, serve: 0, oxcart: 0 },
        claimedQuests:
          dailyState.questDate === phoneTodayKey ? dailyState.claimedQuests : [],
      }
    : {
        loginStreak: 0,
        lastLoginClaimDate: null,
        questDate: phoneTodayKey,
        questProgress: { fish: 0, mine: 0, serve: 0, oxcart: 0 },
        claimedQuests: [],
      };
  const alreadyClaimedLoginToday = safeDaily.lastLoginClaimDate === phoneTodayKey;
  const activeLoginDay = alreadyClaimedLoginToday
    ? Math.max(1, Math.min(7, safeDaily.loginStreak || 1))
    : safeDaily.lastLoginClaimDate === phoneYesterdayKey && safeDaily.loginStreak > 0
      ? safeDaily.loginStreak >= 7
        ? 1
        : safeDaily.loginStreak + 1
      : 1;
  const showCheckinBadge = !alreadyClaimedLoginToday && Boolean(onClaimDailyLogin);
  const showQuestsBadge = DAILY_QUEST_ITEMS.some(
    (q) =>
      !safeDaily.claimedQuests.includes(q.id) &&
      (safeDaily.questProgress[q.id] ?? 0) >= q.target
  );

  const handleSubmitCode = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onRedeemCode(codeInput);
    setCodeFeedback(res);
    if (res.ok) {
      setCodeInput('');
    }
  };

  const handleSaveCharacterName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingCharName) return;
    setCharNameFeedback(null);
    const err = validateCharacterNameInput(charNameDraft);
    if (err) {
      setCharNameFeedback({ ok: false, message: err });
      return;
    }
    setSavingCharName(true);
    try {
      const res = await onUpdateCharacterName(charNameDraft);
      if (!res.ok) {
        setCharNameFeedback({
          ok: false,
          message: res.error ?? 'Không thể đổi tên nhân vật.',
        });
        return;
      }
      setCharNameFeedback({
        ok: true,
        message: 'Đã cập nhật tên nhân vật!',
      });
    } finally {
      setSavingCharName(false);
    }
  };

  const handleSubmitChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingPw) return;
    setPwFeedback(null);
    if (!oldPw) {
      setPwFeedback({ ok: false, message: 'Vui lòng nhập mật khẩu hiện tại.' });
      return;
    }
    const pErr = validatePasswordInput(newPw);
    if (pErr) {
      setPwFeedback({ ok: false, message: pErr });
      return;
    }
    if (newPw !== confirmNewPw) {
      setPwFeedback({
        ok: false,
        message: 'Mật khẩu mới xác nhận chưa trùng khớp.',
      });
      return;
    }
    setSavingPw(true);
    try {
      const res = await onChangePassword(oldPw, newPw);
      if (!res.ok) {
        setPwFeedback({
          ok: false,
          message: res.error ?? 'Đổi mật khẩu thất bại.',
        });
        return;
      }
      setOldPw('');
      setNewPw('');
      setConfirmNewPw('');
      setPwFeedback({
        ok: true,
        message: 'Đổi mật khẩu thành công!',
      });
    } finally {
      setSavingPw(false);
    }
  };

  const handleTriggerLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await onLogout();
    } finally {
      setLoggingOut(false);
    }
  };

  const scrollCategoryRail = (deltaX: number) => {
    catScrollRef.current?.scrollBy({ left: deltaX, behavior: 'smooth' });
  };

  const handleCatMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = catScrollRef.current;
    if (!el) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
    setIsDraggingCat(true);
  };

  const handleCatMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = catScrollRef.current;
    if (!el || !dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.startX;
    if (Math.abs(dx) > 4) {
      dragStateRef.current.moved = true;
    }
    el.scrollLeft = dragStateRef.current.startScrollLeft - dx;
  };

  const stopCatDrag = () => {
    dragStateRef.current.active = false;
    setIsDraggingCat(false);
    window.setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 0);
  };

  const handleCatWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = catScrollRef.current;
    if (!el) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      el.scrollLeft += e.deltaY;
    }
  };

  const renderWardrobeGrid = () => {
    if (wardrobeCat === 'preset') {
      const visiblePresets = PRESET_OPTIONS.filter((item) =>
        ownedPresetSet.has(item.id)
      );
      return (
        <div className="space-y-2.5">
          <div className="grid grid-cols-6 gap-2">
            {visiblePresets.map((item) => {
              const active =
                config.setId === item.apply.setId &&
                (!item.apply.hairStyle ||
                  config.hairStyle === item.apply.hairStyle) &&
                config.headwearId === item.apply.headwearId &&
                config.backId === item.apply.backId;
              const isPremium = item.tier === 'premium';
              const isSupreme = item.tier === 'supreme';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onUpdateConfig((prev) => ({
                      ...prev,
                      ...item.apply,
                    }))
                  }
                  className={`flex flex-col items-center rounded-xl border p-1.5 transition-all ${
                    active
                      ? 'border-[#C26A2D] bg-[#FFF4E3] ring-1 ring-[#C26A2D]'
                      : isSupreme
                        ? 'border-violet-400 bg-violet-50/60 hover:border-violet-500'
                        : isPremium
                          ? 'border-amber-300 bg-amber-50/60 hover:border-amber-400'
                          : 'border-[#E6D6BC] bg-[#FFFDF8] hover:border-[#C8B08E]'
                  }`}
                >
                  <div className="w-full aspect-[6/7] rounded-lg bg-[#F9F2E4] relative flex items-center justify-center overflow-hidden">
                    <MannequinThumb patch={item.apply} alt={item.label} />
                    {isSupreme ? (
                      <span
                        title="Supreme"
                        aria-label="Supreme"
                        className="absolute top-0.5 left-0.5 w-4 h-4 rounded-md bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white flex items-center justify-center shadow-sm"
                      >
                        <Sparkles className="w-2.5 h-2.5" />
                      </span>
                    ) : isPremium ? (
                      <span
                        title="Premium"
                        aria-label="Premium"
                        className="absolute top-0.5 left-0.5 w-4 h-4 rounded-md bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-sm"
                      >
                        <Crown className="w-2.5 h-2.5" />
                      </span>
                    ) : null}
                  </div>
                  <span className="mt-1 text-[10px] leading-[1.2] font-bold text-[#4A3423] line-clamp-2 w-full text-center">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] font-medium text-[#7D5D40]">
            Ghé <span className="font-bold text-emerald-700">Nhà May Sài Gòn Tân Thời</span> ở Thị Trấn để mua thêm Set đồ (kèm tóc)!
          </p>
        </div>
      );
    }

    if (wardrobeCat === 'skin') {
      return (
        <div className="grid grid-cols-6 gap-2">
          {SKIN_TONE_OPTIONS.map((item) => {
            const active = config.skinTone === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  onUpdateConfig((prev) => ({ ...prev, skinTone: item.id }))
                }
                className={`group flex flex-col items-center rounded-xl border p-1.5 transition-all ${
                  active
                    ? 'border-[#C26A2D] bg-[#FFF4E3] ring-1 ring-[#C26A2D]'
                    : 'border-[#E6D6BC] bg-[#FFFDF8] hover:border-[#C8B08E]'
                }`}
              >
                <div className="w-full aspect-[6/7] rounded-lg bg-[#F9F2E4] flex items-center justify-center overflow-hidden">
                  <MannequinThumb
                    patch={{ skinTone: item.id }}
                    alt={item.label}
                  />
                </div>
                <span className="mt-1 text-[10px] leading-[1.2] font-bold text-[#4A3423] line-clamp-2 min-h-[24px] w-full text-center flex items-center justify-center">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      );
    }

    if (wardrobeCat === 'headwear') {
      const visibleHeadwear = HEADWEAR_OPTIONS.filter((item) =>
        ownedHeadwearIds.has(item.id)
      );
      return (
        <div className="space-y-2.5">
          <div className="grid grid-cols-6 gap-2">
            {visibleHeadwear.map((item) => {
              const active = config.headwearId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onUpdateConfig((prev) => ({
                      ...prev,
                      headwearId: item.id,
                    }))
                  }
                  className={`flex flex-col items-center rounded-xl border p-1.5 transition-all ${
                    active
                      ? 'border-[#C26A2D] bg-[#FFF4E3] ring-1 ring-[#C26A2D]'
                      : 'border-[#E6D6BC] bg-[#FFFDF8] hover:border-[#C8B08E]'
                  }`}
                >
                  <div className="w-full aspect-[6/7] rounded-lg bg-[#F9F2E4] flex items-center justify-center overflow-hidden">
                    <MannequinThumb
                      patch={{ headwearId: item.id }}
                      alt={item.label}
                    />
                  </div>
                  <span className="mt-1 text-[10px] leading-[1.2] font-bold text-[#4A3423] line-clamp-2 w-full text-center">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] font-medium text-[#7D5D40]">
            Mua thêm Phụ kiện đầu tại{' '}
            <span className="font-bold text-sky-800">Đồ Chơi &amp; Phụ Kiện</span> ở Thị Trấn.
          </p>
        </div>
      );
    }

    if (wardrobeCat === 'hair') {
      const visibleHairs = HAIR_OPTIONS.filter((item) =>
        ownedHairSet.has(item.id)
      );
      return (
        <div className="space-y-2.5">
          <div className="grid grid-cols-6 gap-2">
            {visibleHairs.map((item) => {
              const active = config.hairStyle === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onUpdateConfig((prev) => ({ ...prev, hairStyle: item.id }))
                  }
                  className={`flex flex-col items-center rounded-xl border p-1.5 transition-all ${
                    active
                      ? 'border-[#C26A2D] bg-[#FFF4E3] ring-1 ring-[#C26A2D]'
                      : 'border-[#E6D6BC] bg-[#FFFDF8] hover:border-[#C8B08E]'
                  }`}
                >
                  <div className="w-full aspect-[6/7] rounded-lg bg-[#F9F2E4] flex items-center justify-center overflow-hidden">
                    <MannequinThumb
                      patch={{
                        hairStyle: item.id,
                        hairColor: config.hairColor,
                      }}
                      alt={item.label}
                    />
                  </div>
                  <span className="mt-1 text-[10px] leading-[1.2] font-bold text-[#4A3423] line-clamp-2 w-full text-center">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-bold text-[#5A3D26] mr-1">
              Màu tóc:
            </span>
            {HAIR_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`Màu tóc ${hex}`}
                disabled={FIXED_COLOR_HAIR_IDS.has(config.hairStyle)}
                onClick={() =>
                  onUpdateConfig((prev) => ({ ...prev, hairColor: hex }))
                }
                className={`w-6 h-6 rounded-lg border-2 transition-transform ${
                  FIXED_COLOR_HAIR_IDS.has(config.hairStyle)
                    ? 'border-[#D7C2A3] opacity-45 cursor-not-allowed'
                    : config.hairColor === hex
                      ? 'border-[#C26A2D] scale-110'
                      : 'border-[#D7C2A3]'
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>

          {FIXED_COLOR_HAIR_IDS.has(config.hairStyle) && (
            <p className="text-[11px] font-bold text-[#9A3412]">
              {config.hairStyle === 'kakashi_hair'
                ? 'Tóc Kakashi giữ màu bạc & mặt nạ cố định, không đổi màu được.'
                : 'Kiểu tóc này giữ màu nguyên bản cố định, không đổi màu được.'}
            </p>
          )}

          <p className="text-[11px] font-medium text-[#7D5D40]">
            Ghé <span className="font-bold text-rose-700">Tiệm Tóc Chị Hai</span> ở Thị Trấn để mua thêm các kiểu tóc lẻ!
          </p>
        </div>
      );
    }

    if (wardrobeCat === 'face') {
      return (
        <div className="space-y-2.5">
          <div className="grid grid-cols-6 gap-2">
            {EYE_OPTIONS.map((item) => {
              const active = config.eyeStyle === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onUpdateConfig((prev) => ({
                      ...prev,
                      eyeStyle: item.id,
                      mouthStyle: item.mouthStyle,
                    }))
                  }
                  className={`flex flex-col items-center rounded-xl border p-1.5 transition-all ${
                    active
                      ? 'border-[#C26A2D] bg-[#FFF4E3] ring-1 ring-[#C26A2D]'
                      : 'border-[#E6D6BC] bg-[#FFFDF8] hover:border-[#C8B08E]'
                  }`}
                >
                  <div className="w-full aspect-[6/7] rounded-lg bg-[#F9F2E4] flex items-center justify-center overflow-hidden">
                    <MannequinThumb
                      patch={{
                        eyeStyle: item.id,
                        eyeColor: config.eyeColor,
                        mouthStyle: item.mouthStyle,
                        blush: config.blush,
                      }}
                      alt={item.label}
                    />
                  </div>
                  <span className="mt-1 text-[10px] leading-[1.2] font-bold text-[#4A3423] line-clamp-2 w-full text-center">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-[#5A3D26]">
                Màu mắt:
              </span>
              {EYE_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Màu mắt ${hex}`}
                  onClick={() =>
                    onUpdateConfig((prev) => ({ ...prev, eyeColor: hex }))
                  }
                  className={`w-5 h-5 rounded-md border-2 ${
                    config.eyeColor === hex
                      ? 'border-[#C26A2D] scale-110'
                      : 'border-[#D7C2A3]'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                onUpdateConfig((prev) => ({ ...prev, blush: !prev.blush }))
              }
              className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border ${
                config.blush
                  ? 'border-pink-400 bg-pink-50 text-pink-800'
                  : 'border-[#E6D6BC] bg-[#FFFDF8] text-[#5A3D26]'
              }`}
            >
              Má hồng
            </button>
          </div>
        </div>
      );
    }

    if (wardrobeCat === 'top') {
      const visibleTops = TOP_OPTIONS.filter((item) =>
        ownedTopIds.has(item.id)
      );
      return (
        <div className="space-y-2.5">
          <div className="grid grid-cols-6 gap-2">
            {visibleTops.map((item) => {
              const active = config.topId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onUpdateConfig((prev) => ({
                      ...prev,
                      topId: item.id,
                      setId: 'none',
                    }))
                  }
                  className={`flex flex-col items-center rounded-xl border p-1.5 transition-all ${
                    active
                      ? 'border-[#C26A2D] bg-[#FFF4E3] ring-1 ring-[#C26A2D]'
                      : 'border-[#E6D6BC] bg-[#FFFDF8] hover:border-[#C8B08E]'
                  }`}
                >
                  <div className="w-full aspect-[6/7] rounded-lg bg-[#F9F2E4] flex items-center justify-center overflow-hidden">
                    <MannequinThumb patch={{ topId: item.id }} alt={item.label} />
                  </div>
                  <span className="mt-1 text-[10px] leading-[1.2] font-bold text-[#4A3423] line-clamp-2 w-full text-center">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] font-medium text-[#7D5D40]">
            Phối tự do với mọi quần/váy! Ghé{' '}
            <span className="font-bold text-emerald-700">
              Nhà May Sài Gòn Tân Thời (Đồ lẻ)
            </span>{' '}
            để mua thêm áo mới.
          </p>
        </div>
      );
    }

    if (wardrobeCat === 'bottom') {
      const visibleBottoms = BOTTOM_OPTIONS.filter((item) =>
        ownedBottomIds.has(item.id)
      );
      return (
        <div className="space-y-2.5">
          <div className="grid grid-cols-6 gap-2">
            {visibleBottoms.map((item) => {
              const active = config.bottomId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onUpdateConfig((prev) => ({
                      ...prev,
                      bottomId: item.id,
                      setId: 'none',
                    }))
                  }
                  className={`flex flex-col items-center rounded-xl border p-1.5 transition-all ${
                    active
                      ? 'border-[#C26A2D] bg-[#FFF4E3] ring-1 ring-[#C26A2D]'
                      : 'border-[#E6D6BC] bg-[#FFFDF8] hover:border-[#C8B08E]'
                  }`}
                >
                  <div className="w-full aspect-[6/7] rounded-lg bg-[#F9F2E4] flex items-center justify-center overflow-hidden">
                    <MannequinThumb
                      patch={{ bottomId: item.id }}
                      alt={item.label}
                    />
                  </div>
                  <span className="mt-1 text-[10px] leading-[1.2] font-bold text-[#4A3423] line-clamp-2 w-full text-center">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] font-medium text-[#7D5D40]">
            Phối tự do với mọi mẫu áo! Ghé{' '}
            <span className="font-bold text-emerald-700">
              Nhà May Sài Gòn Tân Thời (Đồ lẻ)
            </span>{' '}
            để mua thêm quần & váy voan.
          </p>
        </div>
      );
    }

    if (wardrobeCat === 'set') {
      const visibleSets = SET_OPTIONS.filter((item) => ownedSetIds.has(item.id));
      return (
        <div className="space-y-2.5">
          <div className="grid grid-cols-6 gap-2">
            {visibleSets.map((item) => {
              const active = config.setId === item.id;
              const isPremium = PREMIUM_SET_IDS.has(item.id);
              const isSupreme = SUPREME_SET_IDS.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onUpdateConfig((prev) => ({
                      ...prev,
                      setId: item.apply.setId,
                      topId: item.apply.topId,
                      bottomId: item.apply.bottomId,
                      ...(item.apply.shoesId !== undefined
                        ? { shoesId: item.apply.shoesId }
                        : {}),
                    }))
                  }
                  className={`flex flex-col items-center rounded-xl border p-1.5 transition-all ${
                    active
                      ? 'border-[#C26A2D] bg-[#FFF4E3] ring-1 ring-[#C26A2D]'
                      : isSupreme
                        ? 'border-violet-400 bg-violet-50/60 hover:border-violet-500'
                        : isPremium
                          ? 'border-amber-300 bg-amber-50/60 hover:border-amber-400'
                          : 'border-[#E6D6BC] bg-[#FFFDF8] hover:border-[#C8B08E]'
                  }`}
                >
                  <div className="w-full aspect-[6/7] rounded-lg bg-[#F9F2E4] relative flex items-center justify-center overflow-hidden">
                    <MannequinThumb
                      patch={{
                        setId: item.apply.setId,
                        topId: item.apply.topId,
                        bottomId: item.apply.bottomId,
                        ...(item.apply.shoesId !== undefined
                          ? { shoesId: item.apply.shoesId }
                          : {}),
                      }}
                      alt={item.label}
                    />
                    {isSupreme ? (
                      <span
                        title="Supreme"
                        aria-label="Supreme"
                        className="absolute top-0.5 left-0.5 w-4 h-4 rounded-md bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white flex items-center justify-center shadow-sm"
                      >
                        <Sparkles className="w-2.5 h-2.5" />
                      </span>
                    ) : isPremium ? (
                      <span
                        title="Premium"
                        aria-label="Premium"
                        className="absolute top-0.5 left-0.5 w-4 h-4 rounded-md bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-sm"
                      >
                        <Crown className="w-2.5 h-2.5" />
                      </span>
                    ) : null}
                  </div>
                  <span className="mt-1 text-[10px] leading-[1.2] font-bold text-[#4A3423] line-clamp-2 w-full text-center">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] font-medium text-[#7D5D40]">
            Mua thêm Set mới tại <span className="font-bold text-emerald-700">Nhà May Sài Gòn Tân Thời</span>.
          </p>
        </div>
      );
    }

    if (wardrobeCat === 'mascot') {
      return (
        <div className="space-y-2.5">
          <div className="grid grid-cols-6 gap-2">
            {MASCOT_OPTIONS.map((item) => {
              const active = config.mascotId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onUpdateConfig((prev) => ({ ...prev, mascotId: item.id }))
                  }
                  className={`flex flex-col items-center rounded-xl border p-1.5 transition-all ${
                    active
                      ? 'border-[#C26A2D] bg-[#FFF4E3] ring-1 ring-[#C26A2D]'
                      : 'border-[#E6D6BC] bg-[#FFFDF8] hover:border-[#C8B08E]'
                  }`}
                >
                  <div className="w-full aspect-[6/7] rounded-lg bg-[#F9F2E4] flex items-center justify-center overflow-hidden">
                    <MannequinThumb
                      patch={{ mascotId: item.id }}
                      alt={item.label}
                    />
                  </div>
                  <span className="mt-1 text-[10px] leading-[1.2] font-bold text-[#4A3423] line-clamp-2 w-full text-center">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-[#7D5D40]">
            Mascot (trang phục phủ toàn thân) hiện chưa mở.
          </p>
        </div>
      );
    }

    if (wardrobeCat === 'shoes') {
      const visibleShoes = SHOES_OPTIONS.filter((item) =>
        ownedShoeIds.has(item.id)
      );
      return (
        <div className="grid grid-cols-6 gap-2">
          {visibleShoes.map((item) => {
            const active = config.shoesId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  onUpdateConfig((prev) => ({
                    ...prev,
                    shoesId: item.id,
                  }))
                }
                className={`flex flex-col items-center rounded-xl border p-1.5 transition-all ${
                  active
                    ? 'border-[#C26A2D] bg-[#FFF4E3] ring-1 ring-[#C26A2D]'
                    : 'border-[#E6D6BC] bg-[#FFFDF8] hover:border-[#C8B08E]'
                }`}
              >
                <div className="w-full aspect-[6/7] rounded-lg bg-[#F9F2E4] flex items-center justify-center overflow-hidden">
                  <MannequinThumb
                    patch={{ shoesId: item.id }}
                    alt={item.label}
                  />
                </div>
                <span className="mt-1 text-[10px] leading-[1.2] font-bold text-[#4A3423] line-clamp-2 min-h-[24px] w-full text-center flex items-center justify-center">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      );
    }

    if (wardrobeCat === 'hand') {
      const visibleHands = HAND_OPTIONS.filter((item) =>
        ownedHandIds.has(item.id)
      );
      return (
        <div className="space-y-2.5">
          <div className="grid grid-cols-6 gap-2">
            {visibleHands.map((item) => {
              const active = config.handId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onUpdateConfig((prev) => ({ ...prev, handId: item.id }))
                  }
                  className={`flex flex-col items-center rounded-xl border p-1.5 transition-all ${
                    active
                      ? 'border-[#C26A2D] bg-[#FFF4E3] ring-1 ring-[#C26A2D]'
                      : 'border-[#E6D6BC] bg-[#FFFDF8] hover:border-[#C8B08E]'
                  }`}
                >
                  <div className="w-full aspect-[6/7] rounded-lg bg-[#F9F2E4] flex items-center justify-center overflow-hidden">
                    <MannequinThumb
                      patch={{ handId: item.id }}
                      alt={item.label}
                    />
                  </div>
                  <span className="mt-1 text-[10px] leading-[1.2] font-bold text-[#4A3423] line-clamp-2 w-full text-center">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] font-medium text-[#7D5D40]">
            Mua thêm Phụ kiện tay tại{' '}
            <span className="font-bold text-sky-800">Đồ Chơi &amp; Phụ Kiện</span> ở Thị Trấn.
          </p>
        </div>
      );
    }

    const visibleBacks = BACK_OPTIONS.filter((item) => ownedBackIds.has(item.id));
    return (
      <div className="space-y-2.5">
        <div className="grid grid-cols-6 gap-2">
          {visibleBacks.map((item) => {
            const active = config.backId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  onUpdateConfig((prev) => ({
                    ...prev,
                    backId: item.id,
                  }))
                }
                className={`flex flex-col items-center rounded-xl border p-1.5 transition-all ${
                  active
                    ? 'border-[#C26A2D] bg-[#FFF4E3] ring-1 ring-[#C26A2D]'
                    : 'border-[#E6D6BC] bg-[#FFFDF8] hover:border-[#C8B08E]'
                }`}
              >
                <div className="w-full aspect-[6/7] rounded-lg bg-[#F9F2E4] flex items-center justify-center overflow-hidden">
                  <MannequinThumb
                    patch={{
                      backId: item.id,
                      view:
                        item.id === 'none' ||
                        item.id === 'winter_scarf' ||
                        item.id === 'blue_scarf' ||
                        item.id === 'knit_scarf'
                          ? 'front'
                          : 'back',
                    }}
                    alt={item.label}
                  />
                </div>
                <span className="mt-1 text-[10px] leading-[1.2] font-bold text-[#4A3423] line-clamp-2 min-h-[24px] w-full text-center flex items-center justify-center">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-[11px] font-medium text-[#7D5D40]">
          Mua thêm Phụ kiện lưng tại{' '}
          <span className="font-bold text-sky-800">Đồ Chơi &amp; Phụ Kiện</span> ở Thị Trấn.
        </p>
      </div>
    );
  };

  const totalCaughtCount = FISH_CATALOG.reduce(
    (sum, f) => sum + (fishInventory[f.id] ?? 0),
    0
  );

  return (
    <div
      className={`fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-4 ${
        lowQuality || autoLowPerf
          ? 'bg-[#1F150D]/72'
          : 'bg-[#1F150D]/55 backdrop-blur-[3px]'
      }`}
      onClick={onClose}
    >
      {/* Adaptive Smartphone Frame: Compact Cozy on Home, Balanced Two-Column on Profile, Wide Landscape on Wardrobe/Equip/Fishbook */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`rounded-[34px] bg-gradient-to-b from-[#60422C] via-[#462F1E] to-[#322014] p-2.5 shadow-[0_24px_60px_rgba(24,14,6,0.55)] border border-[#7E5B40] flex flex-col transition-[width,height] duration-300 ease-out ${
          isWideScreen
            ? 'w-[min(96vw,880px)] h-[min(92dvh,560px)]'
            : screen === 'profile'
              ? 'w-[min(95vw,690px)] h-[min(92dvh,570px)]'
              : 'w-[min(94vw,430px)] h-[min(92dvh,590px)]'
        }`}
      >
        <div className="flex-1 rounded-[26px] bg-[#FAF1E2] overflow-hidden flex flex-col border border-[#DFCBB0]">
          {/* Slim Top Status Bar */}
          <div className="h-8 shrink-0 px-4 bg-[#F3E4CC] border-b border-[#E5D2B4] flex items-center justify-between text-xs font-bold text-[#5C412A]">
            <div className="flex items-center gap-2">
              <span className="font-mono-num tracking-tight">{clockText}</span>
              <Signal className="w-3.5 h-3.5 text-[#7A5A3E]" />
              <Wifi className="w-3.5 h-3.5 text-[#7A5A3E]" />
            </div>

            <div className="w-16 h-3 rounded-full bg-[#3A2719] flex items-center justify-end px-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#684C38]" />
            </div>

            <div className="flex items-center gap-2">
              <BatteryFull className="w-4 h-4 text-emerald-600" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng điện thoại"
                className="w-6 h-6 rounded-lg bg-[#E8D4B7] hover:bg-[#DEC39C] text-[#4A321F] flex items-center justify-center transition-colors active:scale-95"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Sub-screen Navigation Bar */}
          {screen !== 'home' && (
            <div className="shrink-0 px-3.5 py-2 bg-[#FFFBF4] border-b border-[#E5D4B8] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setScreen('home');
                  setCodeFeedback(null);
                }}
                className="min-h-[34px] px-2.5 py-1 rounded-xl bg-[#F3E4CC] hover:bg-[#E8D4B7] text-[#4A321F] text-xs font-extrabold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors active:scale-95"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Trang chính</span>
              </button>

              {isWideScreen ? (
                <div className="flex items-center gap-1 bg-[#F3E4CC]/85 p-1 rounded-xl border border-[#E5D2B4] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {WIDE_APP_TABS.map((tab) => {
                    const active = screen === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setScreen(tab.id)}
                        className={`px-3 py-1 rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 transition-all ${
                          active
                            ? 'bg-[#C26A2D] text-white shadow-sm'
                            : 'text-[#5A3D26] hover:bg-[#FFFBF4]/70'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <h2 className="text-sm font-extrabold text-[#3D2818] truncate">
                  Hồ sơ
                </h2>
              )}

              <div className="flex items-center gap-2 shrink-0">
                <div
                  className="flex items-center gap-1 text-xs font-extrabold text-[#0F766E] tabular-nums shrink-0"
                  title="Huy hiệu khảo cổ"
                >
                  <Award className="w-3.5 h-3.5 text-[#0D9488]" strokeWidth={2.2} />
                  <span>{archaeologyBadges.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-1 text-xs font-extrabold text-[#B45309] tabular-nums shrink-0">
                  <Coins className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>{coins.toLocaleString()} Xu</span>
                </div>
              </div>
            </div>
          )}

          {/* Main Phone Screen Body */}
          <div className="flex-1 overflow-y-auto p-3.5">
            {screen === 'home' && (
              <div className="space-y-4">
                {/* Profile Summary Card: Clickable Avatar -> Hồ sơ + Name + Xu + Thin Level Bar */}
                <div className="rounded-[22px] bg-[#FFFBF4] border border-[#E5D4B8] p-3 shadow-[0_3px_12px_rgba(92,65,42,0.06)]">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (isFullscreenActive()) {
                          void exitSafeFullscreen('input_safety');
                        }
                        setCodeFeedback(null);
                        setScreen('profile');
                      }}
                      title="Mở hồ sơ & nhập code"
                      aria-label="Mở hồ sơ nhân vật"
                      className="w-[68px] h-[68px] rounded-[18px] bg-gradient-to-b from-[#F5E7D0] to-[#EAD5B4] border-2 border-[#D7BD97] hover:border-[#C28441] shadow-inner relative flex items-start justify-center overflow-hidden shrink-0 transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-[#C26A2D]"
                    >
                      <AvatarCanvas
                        config={{ ...config, view: 'front' }}
                        scale={0.6}
                        action="idle"
                        className="-mt-1.5"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-[#4A321F]/80 text-[#FFF8EB] text-[9px] font-bold py-0.5 text-center tracking-wide">
                        Hồ sơ
                      </span>
                    </button>

                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-sm font-extrabold text-[#3D2818] min-w-0 inline-flex items-center gap-1">
                          {getNameStickerSrc(config.nameStickerId) && (
                            <img
                              src={getNameStickerSrc(config.nameStickerId)!}
                              alt=""
                              className="w-4 h-4 object-contain shrink-0"
                            />
                          )}
                          <span className="truncate">
                            {characterName || config.name || 'Nhân vật'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <div
                            className="flex items-center gap-1 text-xs font-extrabold text-[#0F766E] tabular-nums shrink-0"
                            title="Huy hiệu khảo cổ"
                          >
                            <Award className="w-3.5 h-3.5 text-[#0D9488]" strokeWidth={2.2} />
                            <span>{archaeologyBadges.toLocaleString()}</span>
                          </div>
                          <div className="flex items-center gap-1 text-xs font-extrabold text-[#B45309] tabular-nums shrink-0">
                            <Coins className="w-3.5 h-3.5 text-[#F59E0B]" />
                            <span>{coins.toLocaleString()} Xu</span>
                          </div>
                        </div>
                      </div>

                      {/* Thin Level Progress Bar */}
                      <div className="rounded-xl bg-[#F6EBDA] border border-[#E5D3B5] px-2.5 py-1.5">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold">
                          <span className="inline-flex items-center gap-1 text-[#5A3D26]">
                            <Star className="w-3 h-3 fill-[#F59E0B] text-[#D97706]" />
                            <span>Level {level}</span>
                          </span>
                          <span className="text-[#7D5D40] font-mono-num">
                            {exp}/{expNeeded} EXP
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 w-full rounded-full bg-[#E3CFAF] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] to-[#EA580C] transition-[width] duration-300"
                            style={{ width: `${expPct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#E6D5BA]" />

                {/* Unified Clean Cozy App Icons Grid */}
                <div className="grid grid-cols-4 gap-x-2 gap-y-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setScreen('wardrobe')}
                    className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-[#C26A2D] rounded-2xl"
                  >
                    <div className="w-[62px] h-[62px] rounded-[18px] bg-[#FDECF0] border border-[#F5CBD6] shadow-[0_3px_8px_rgba(92,65,42,0.07)] group-hover:shadow-[0_5px_12px_rgba(92,65,42,0.12)] flex items-center justify-center transition-shadow">
                      <Shirt className="w-[27px] h-[27px] text-[#BE4B6A]" strokeWidth={2} />
                    </div>
                    <span className="text-[11px] font-bold text-[#4A3423] leading-tight whitespace-nowrap">
                      Trang phục
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEggId(null);
                      setScreen('eggs');
                    }}
                    className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-[#C26A2D] rounded-2xl"
                  >
                    <div className="w-[62px] h-[62px] rounded-[18px] bg-[#E8F5FE] border border-[#B8DDF9] shadow-[0_3px_8px_rgba(92,65,42,0.07)] group-hover:shadow-[0_5px_12px_rgba(92,65,42,0.12)] flex items-center justify-center transition-shadow">
                      <Egg className="w-[27px] h-[27px] text-[#0284C7]" strokeWidth={2} />
                    </div>
                    <span className="text-[11px] font-bold text-[#4A3423] leading-tight whitespace-nowrap">
                      Trứng
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScreen('equip')}
                    className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-[#C26A2D] rounded-2xl"
                  >
                    <div className="w-[62px] h-[62px] rounded-[18px] bg-[#EAF6EE] border border-[#C3E4CE] shadow-[0_3px_8px_rgba(92,65,42,0.07)] group-hover:shadow-[0_5px_12px_rgba(92,65,42,0.12)] flex items-center justify-center transition-shadow">
                      <Backpack className="w-[27px] h-[27px] text-[#2B7A54]" strokeWidth={2} />
                    </div>
                    <span className="text-[11px] font-bold text-[#4A3423] leading-tight whitespace-nowrap">
                      Trang bị
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScreen('fishbook')}
                    className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-[#C26A2D] rounded-2xl"
                  >
                    <div className="w-[62px] h-[62px] rounded-[18px] bg-[#EAF3FC] border border-[#C2DCF4] shadow-[0_3px_8px_rgba(92,65,42,0.07)] group-hover:shadow-[0_5px_12px_rgba(92,65,42,0.12)] flex items-center justify-center transition-shadow">
                      <Fish className="w-[27px] h-[27px] text-[#2B6CA3]" strokeWidth={2} />
                    </div>
                    <span className="text-[11px] font-bold text-[#4A3423] leading-tight whitespace-nowrap">
                      Sổ cá
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScreen('minerals')}
                    className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-[#C26A2D] rounded-2xl"
                  >
                    <div className="w-[62px] h-[62px] rounded-[18px] bg-[#FDF5E4] border border-[#EFE0B5] shadow-[0_3px_8px_rgba(92,65,42,0.07)] group-hover:shadow-[0_5px_12px_rgba(92,65,42,0.12)] flex items-center justify-center transition-shadow">
                      <Gem className="w-[27px] h-[27px] text-[#B07219]" strokeWidth={2} />
                    </div>
                    <span className="text-[11px] font-bold text-[#4A3423] leading-tight whitespace-nowrap">
                      Khoáng sản
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScreen('upgrades')}
                    className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-[#C26A2D] rounded-2xl"
                  >
                    <div className="w-[62px] h-[62px] rounded-[18px] bg-[#FDEEE7] border border-[#F3D1C0] shadow-[0_3px_8px_rgba(92,65,42,0.07)] group-hover:shadow-[0_5px_12px_rgba(92,65,42,0.12)] flex items-center justify-center transition-shadow">
                      <Flame className="w-[27px] h-[27px] text-[#C25128]" strokeWidth={2} />
                    </div>
                    <span className="text-[11px] font-bold text-[#4A3423] leading-tight whitespace-nowrap">
                      Nâng cấp
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScreen('pets')}
                    className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-[#C26A2D] rounded-2xl"
                  >
                    <div className="w-[62px] h-[62px] rounded-[18px] bg-[#EEF6E8] border border-[#CCE2BE] shadow-[0_3px_8px_rgba(92,65,42,0.07)] group-hover:shadow-[0_5px_12px_rgba(92,65,42,0.12)] flex items-center justify-center transition-shadow">
                      <PawPrint className="w-[27px] h-[27px] text-[#4F7D33]" strokeWidth={2} />
                    </div>
                    <span className="text-[11px] font-bold text-[#4A3423] leading-tight whitespace-nowrap">
                      Thú cưng
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScreen('mounts')}
                    className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-[#C26A2D] rounded-2xl"
                  >
                    <div className="w-[62px] h-[62px] rounded-[18px] bg-[#E7F6F8] border border-[#BDE2E8] shadow-[0_3px_8px_rgba(92,65,42,0.07)] group-hover:shadow-[0_5px_12px_rgba(92,65,42,0.12)] flex items-center justify-center transition-shadow">
                      <Bike className="w-[27px] h-[27px] text-[#1E7485]" strokeWidth={2} />
                    </div>
                    <span className="text-[11px] font-bold text-[#4A3423] leading-tight whitespace-nowrap">
                      Thú cưỡi
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScreen('checkin')}
                    className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-[#C26A2D] rounded-2xl"
                  >
                    <div className="relative w-[62px] h-[62px] rounded-[18px] bg-[#FCF4E6] border border-[#EED8B2] shadow-[0_3px_8px_rgba(92,65,42,0.07)] group-hover:shadow-[0_5px_12px_rgba(92,65,42,0.12)] flex items-center justify-center transition-shadow">
                      <CalendarCheck className="w-[27px] h-[27px] text-[#B86B1A]" strokeWidth={2} />
                      {showCheckinBadge && (
                        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-500 border-2 border-[#FFFBF4] shadow-sm" />
                      )}
                    </div>
                    <span className="text-[11px] font-bold text-[#4A3423] leading-tight whitespace-nowrap">
                      Điểm danh
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScreen('quests')}
                    className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-[#C26A2D] rounded-2xl"
                  >
                    <div className="relative w-[62px] h-[62px] rounded-[18px] bg-[#F2EEFA] border border-[#D7CBEF] shadow-[0_3px_8px_rgba(92,65,42,0.07)] group-hover:shadow-[0_5px_12px_rgba(92,65,42,0.12)] flex items-center justify-center transition-shadow">
                      <ClipboardCheck className="w-[27px] h-[27px] text-[#6947A6]" strokeWidth={2} />
                      {showQuestsBadge && (
                        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-500 border-2 border-[#FFFBF4] shadow-sm" />
                      )}
                    </div>
                    <span className="text-[11px] font-bold text-[#4A3423] leading-tight whitespace-nowrap">
                      Nhiệm vụ
                    </span>
                  </button>

                  {onOpenBank && (
                    <button
                      type="button"
                      onClick={onOpenBank}
                      className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-[#C26A2D] rounded-2xl"
                    >
                      <div className="relative w-[62px] h-[62px] rounded-[18px] bg-[#EEF0F3] border border-[#CFD5DE] shadow-[0_3px_8px_rgba(92,65,42,0.07)] group-hover:shadow-[0_5px_12px_rgba(92,65,42,0.12)] flex items-center justify-center transition-shadow">
                        <Landmark className="w-[27px] h-[27px] text-[#475569]" strokeWidth={2} />
                        {hasBankInterest && (
                          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-600 border-2 border-[#FFFBF4] shadow-sm" />
                        )}
                      </div>
                      <span className="text-[11px] font-bold text-[#4A3423] leading-tight whitespace-nowrap">
                        Ngân hàng
                      </span>
                    </button>
                  )}

                  {onOpenGuide && (
                    <button
                      type="button"
                      onClick={onOpenGuide}
                      className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-[#C26A2D] rounded-2xl"
                    >
                      <div className="w-[62px] h-[62px] rounded-[18px] bg-[#E8F5F3] border border-[#BDDFD9] shadow-[0_3px_8px_rgba(92,65,42,0.07)] group-hover:shadow-[0_5px_12px_rgba(92,65,42,0.12)] flex items-center justify-center transition-shadow">
                        <BookOpen className="w-[27px] h-[27px] text-[#1D6F66]" strokeWidth={2} />
                      </div>
                      <span className="text-[11px] font-bold text-[#4A3423] leading-tight whitespace-nowrap">
                        Hướng dẫn
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {screen === 'profile' && (() => {
              const activeStickerId: NameStickerId =
                config.nameStickerId && config.nameStickerId !== 'none'
                  ? config.nameStickerId
                  : 'none';
              const activeStickerSrc = getNameStickerSrc(activeStickerId);
              const liveDraftWarning =
                charNameDraft !== characterName && charNameDraft.length > 0
                  ? validateCharacterNameInput(charNameDraft)
                  : null;
              const nameAlert =
                charNameFeedback ??
                (liveDraftWarning
                  ? { ok: false, message: liveDraftWarning }
                  : null);
              const equipSticker = (stickerId: NameStickerId) => {
                onUpdateConfig((prev) => ({
                  ...prev,
                  nameStickerId:
                    prev.nameStickerId === stickerId ? 'none' : stickerId,
                }));
              };

              return (
                <div className="space-y-3 pb-1">
                  {/* Visual Compact Character Profile Hero */}
                  <div className="rounded-[22px] bg-[#FFFBF4] border border-[#E5D4B8] p-3.5 shadow-sm space-y-3">
                    <div className="flex flex-col sm:flex-row gap-3.5 items-center sm:items-stretch">
                      {/* Left Visual Preview (Sky Backdrop + Live Sticker + Name + Character) */}
                      <div className="w-full sm:w-[156px] shrink-0 rounded-2xl border border-[#DCE8F2] bg-gradient-to-b from-[#6CC4EE] via-[#BCE6FA] to-[#87BA6B] p-2.5 flex flex-col items-center justify-between relative overflow-hidden">
                        <div className="w-full flex items-center justify-between gap-1 text-[10px] font-extrabold">
                          <span className="px-1.5 py-0.5 rounded-md bg-slate-900/45 text-white inline-flex items-center gap-0.5">
                            <Star className="w-2.5 h-2.5 fill-[#FACC15] text-[#FACC15]" />
                            Lv.{level}
                          </span>
                        </div>

                        <div className="mt-1.5 flex flex-col items-center">
                          <div
                            style={{
                              fontFamily:
                                '"Nunito", "Plus Jakarta Sans", system-ui, sans-serif',
                              textShadow: '0 1px 2px rgba(15,23,42,0.4)',
                            }}
                            className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#FEF08A] leading-none mb-0.5 select-none"
                          >
                            {activeStickerSrc && (
                              <img
                                src={activeStickerSrc}
                                alt=""
                                className="w-4 h-4 object-contain shrink-0 drop-shadow-[0_1px_1px_rgba(15,23,42,0.3)]"
                              />
                            )}
                            <span>
                              {characterName || config.name || 'NguoiChoi'}
                            </span>
                          </div>
                          <div className="w-[74px] h-[84px] flex items-center justify-center overflow-hidden">
                            <AvatarCanvas
                              config={{ ...config, view: 'front' }}
                              scale={0.68}
                              action="idle"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Right Controls: Name, Icon Button, Account, Password, Logout */}
                      <div className="flex-1 min-w-0 w-full flex flex-col justify-between gap-2.5">
                        {/* Character Name Edit */}
                        <form onSubmit={handleSaveCharacterName} className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <label
                              htmlFor="profile-char-name"
                              className="text-xs font-extrabold text-[#4A321F] inline-flex items-center gap-1"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-[#C26A2D]" />
                              <span>Tên nhân vật</span>
                            </label>
                            <span className="text-[10.5px] font-bold text-[#8B6B4D] font-mono-num">
                              {charNameDraft.trim().length}/10
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <input
                              id="profile-char-name"
                              type="text"
                              value={charNameDraft}
                              onChange={(e) => {
                                setCharNameDraft(e.target.value);
                                if (charNameFeedback) setCharNameFeedback(null);
                              }}
                              maxLength={10}
                              placeholder="Tối đa 10 chữ/số"
                              className={`min-w-0 flex-1 min-h-[38px] px-3 py-1.5 text-xs sm:text-sm font-extrabold rounded-xl border bg-white text-[#3D2818] focus:outline-none ${
                                nameAlert && !nameAlert.ok
                                  ? 'border-rose-400 focus:border-rose-500'
                                  : 'border-[#DBC6A6] focus:border-[#C26A2D]'
                              }`}
                            />
                            <button
                              type="submit"
                              disabled={savingCharName}
                              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#C26A2D] hover:bg-[#A95720] text-white text-xs font-extrabold shrink-0 transition-colors disabled:opacity-60 active:scale-95"
                            >
                              {savingCharName ? '...' : 'Lưu'}
                            </button>
                          </div>

                          {nameAlert && (
                            <div
                              role={nameAlert.ok ? 'status' : 'alert'}
                              className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold border ${
                                nameAlert.ok
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                  : 'bg-rose-50 border-rose-200 text-rose-700'
                              }`}
                            >
                              {nameAlert.message}
                            </div>
                          )}
                        </form>

                        {/* Action Bar: Icon Button + Password + Logout */}
                        <div className="grid grid-cols-3 gap-1.5">
                          <button
                            type="button"
                            onClick={() => setIconPickerOpen((v) => !v)}
                            className={`min-h-[40px] px-2.5 py-1.5 rounded-xl border text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                              iconPickerOpen
                                ? 'bg-[#C26A2D] border-[#A95720] text-white shadow-sm'
                                : 'bg-[#FFF3DC] hover:bg-[#FCE8C3] border-[#E4C28E] text-[#5A3D26]'
                            }`}
                          >
                            {activeStickerSrc ? (
                              <img
                                src={activeStickerSrc}
                                alt=""
                                className="w-4 h-4 object-contain shrink-0"
                              />
                            ) : (
                              <Smile className="w-4 h-4 shrink-0" />
                            )}
                            <span>Sticker</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setPwFeedback(null);
                              setPwFormOpen((v) => !v);
                            }}
                            className={`min-h-[40px] px-2 py-1.5 rounded-xl border text-xs font-extrabold inline-flex items-center justify-center gap-1 transition-colors active:scale-95 ${
                              pwFormOpen
                                ? 'bg-[#4A321F] border-[#3A2719] text-white'
                                : 'bg-white hover:bg-[#F7EEDC] border-[#DBC6A6] text-[#4A321F]'
                            }`}
                          >
                            <KeyRound className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">Đổi MK</span>
                          </button>

                          <button
                            type="button"
                            disabled={loggingOut}
                            onClick={() => {
                              void handleTriggerLogout();
                            }}
                            className="min-h-[40px] px-2 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-extrabold inline-flex items-center justify-center gap-1 transition-colors active:scale-95 disabled:opacity-60"
                          >
                            <LogOut className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">
                              {loggingOut ? '...' : 'Thoát'}
                            </span>
                          </button>
                        </div>

                        {/* Compact Private Username Row */}
                        <div className="flex items-center justify-between gap-2 rounded-xl bg-[#F7EEDC] border border-[#E6D4B7] px-2.5 py-1.5">
                          <div className="flex items-center gap-1.5 min-w-0 text-[11px]">
                            <User className="w-3.5 h-3.5 text-[#9A6B38] shrink-0" />
                            <span className="font-bold text-[#7D5D40] shrink-0">TK:</span>
                            <span className="font-extrabold text-[#3D2818] font-mono-num truncate">
                              {showUsername ? username : '••••••••'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowUsername((v) => !v)}
                            aria-label={showUsername ? 'Ẩn tài khoản' : 'Hiện tài khoản'}
                            className="px-2 py-0.5 rounded-lg bg-white hover:bg-[#FAF1E2] border border-[#DFCBB0] text-[#5A3D26] text-[10.5px] font-bold inline-flex items-center gap-1 shrink-0"
                          >
                            {showUsername ? (
                              <>
                                <EyeOff className="w-3 h-3" />
                                <span>Ẩn</span>
                              </>
                            ) : (
                              <>
                                <Eye className="w-3 h-3" />
                                <span>Xem</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Icon / Sticker Picker Drawer */}
                    {iconPickerOpen && (
                      <div className="rounded-2xl bg-[#F7EEDC] border border-[#E2CCA8] p-3 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-extrabold text-[#3D2818]">
                              Sticker ({ownedStickers.length})
                            </span>
                            {activeStickerId !== 'none' && (
                              <span className="px-2 py-0.5 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 text-[10.5px] font-extrabold inline-flex items-center gap-1">
                                #{activeStickerId}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            {activeStickerId !== 'none' && (
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateConfig((prev) => ({
                                    ...prev,
                                    nameStickerId: 'none',
                                  }))
                                }
                                className="px-2.5 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 border border-rose-300 text-rose-800 text-[11px] font-extrabold transition-colors active:scale-95"
                              >
                                Gỡ
                              </button>
                            )}
                            <button
                              type="button"
                              aria-label="Đóng Sticker"
                              onClick={() => setIconPickerOpen(false)}
                              className="w-6 h-6 rounded-lg bg-white/80 hover:bg-white border border-[#DBC6A6] text-[#5A3D26] flex items-center justify-center"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-5 min-[500px]:grid-cols-7 gap-2">
                          {ownedStickers.map((sid) => {
                            const meta = NAME_STICKER_BY_ID[sid];
                            if (!meta) return null;
                            const isEquipped = activeStickerId === sid;
                            return (
                              <button
                                key={sid}
                                type="button"
                                onClick={() => equipSticker(sid)}
                                title={isEquipped ? `Gỡ ${meta.label}` : `Trang bị ${meta.label}`}
                                className={`relative rounded-xl p-1.5 flex flex-col items-center justify-center gap-0.5 border transition-all active:scale-95 ${
                                  isEquipped
                                    ? 'bg-[#FFF8E1] border-2 border-[#C26A2D] shadow-sm'
                                    : 'bg-white hover:bg-[#FFFBF4] border-[#E3CFAF]'
                                }`}
                              >
                                {isEquipped && (
                                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#C26A2D] text-white flex items-center justify-center shadow-sm">
                                    <Check className="w-2.5 h-2.5" />
                                  </span>
                                )}
                                <img
                                  src={meta.src}
                                  alt={meta.label}
                                  className="w-8 h-8 object-contain"
                                />
                                <span
                                  className={`text-[10px] font-extrabold font-mono-num leading-none ${
                                    isEquipped ? 'text-[#A95720]' : 'text-[#6E5035]'
                                  }`}
                                >
                                  {meta.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Collapsible Change Password Panel */}
                    {pwFormOpen && (
                      <form
                        onSubmit={handleSubmitChangePassword}
                        className="rounded-xl bg-white border border-[#DEC9A6] p-3 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-[#3D2818] inline-flex items-center gap-1.5">
                            <Lock className="w-3.5 h-3.5 text-[#C26A2D]" />
                            <span>Đổi mật khẩu</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowPwFields((v) => !v)}
                            className="text-[11px] font-bold text-[#7D5D40] hover:text-[#3D2818] inline-flex items-center gap-1"
                          >
                            {showPwFields ? (
                              <>
                                <EyeOff className="w-3 h-3" />
                                <span>Ẩn</span>
                              </>
                            ) : (
                              <>
                                <Eye className="w-3 h-3" />
                                <span>Hiện</span>
                              </>
                            )}
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type={showPwFields ? 'text' : 'password'}
                            value={oldPw}
                            onChange={(e) => {
                              setOldPw(e.target.value);
                              if (pwFeedback) setPwFeedback(null);
                            }}
                            placeholder="Mật khẩu hiện tại"
                            autoComplete="current-password"
                            className="min-h-[38px] px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-[#DBC6A6] bg-[#FFFDF8] text-[#3D2818] focus:outline-none focus:border-[#C26A2D]"
                          />
                          <input
                            type={showPwFields ? 'text' : 'password'}
                            value={newPw}
                            onChange={(e) => {
                              setNewPw(e.target.value);
                              if (pwFeedback) setPwFeedback(null);
                            }}
                            placeholder="Mật khẩu mới (6+ ký tự)"
                            autoComplete="new-password"
                            className="min-h-[38px] px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-[#DBC6A6] bg-[#FFFDF8] text-[#3D2818] focus:outline-none focus:border-[#C26A2D]"
                          />
                          <input
                            type={showPwFields ? 'text' : 'password'}
                            value={confirmNewPw}
                            onChange={(e) => {
                              setConfirmNewPw(e.target.value);
                              if (pwFeedback) setPwFeedback(null);
                            }}
                            placeholder="Nhập lại mật khẩu mới"
                            autoComplete="new-password"
                            className="min-h-[38px] px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-[#DBC6A6] bg-[#FFFDF8] text-[#3D2818] focus:outline-none focus:border-[#C26A2D]"
                          />
                        </div>

                        {pwFeedback && (
                          <div
                            className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                              pwFeedback.ok
                                ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                                : 'bg-rose-50 border border-rose-200 text-rose-700'
                            }`}
                          >
                            {pwFeedback.message}
                          </div>
                        )}

                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setPwFormOpen(false);
                              setPwFeedback(null);
                            }}
                            className="px-3 py-1.5 rounded-lg border border-[#DBC6A6] bg-[#FAF1E2] text-[#5A3D26] text-xs font-bold hover:bg-[#F3E4CC]"
                          >
                            Hủy
                          </button>
                          <button
                            type="submit"
                            disabled={savingPw}
                            className="px-3.5 py-1.5 rounded-lg bg-[#C26A2D] hover:bg-[#A95720] text-white text-xs font-extrabold shadow-sm disabled:opacity-60"
                          >
                            {savingPw ? 'Đang lưu...' : 'Xác nhận'}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>

                  {/* Compact Bottom Row: Mã Code + Giảm chất lượng */}
                  <div className="grid grid-cols-1 min-[500px]:grid-cols-2 gap-3">
                    <div className="rounded-[20px] bg-[#FFFBF4] border border-[#E5D4B8] p-3.5 shadow-sm flex flex-col justify-between gap-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-[#FCE8CC] border border-[#EBC796] flex items-center justify-center text-[#B45309] shrink-0">
                          <Gift className="w-4 h-4" />
                        </div>
                        <h3 className="text-xs sm:text-sm font-extrabold text-[#3D2818]">
                          Mã Code
                        </h3>
                      </div>

                      <form onSubmit={handleSubmitCode} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={codeInput}
                          onChange={(e) => {
                            setCodeInput(e.target.value.toUpperCase());
                            if (codeFeedback) setCodeFeedback(null);
                          }}
                          placeholder="Nhập code..."
                          maxLength={24}
                          className="min-w-0 flex-1 min-h-[38px] px-3 py-1.5 text-xs sm:text-sm font-extrabold tracking-wider uppercase rounded-xl border border-[#DBC6A6] bg-white text-[#3D2818] placeholder:text-[#A89074] placeholder:normal-case placeholder:tracking-normal placeholder:font-medium focus:outline-none focus:border-[#C26A2D]"
                        />
                        <button
                          type="submit"
                          className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#C26A2D] hover:bg-[#A95720] text-white text-xs font-extrabold shrink-0 transition-colors active:scale-95"
                        >
                          Nhận
                        </button>
                      </form>

                      {codeFeedback && (
                        <div
                          role="status"
                          className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-bold ${
                            codeFeedback.ok
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : 'bg-rose-50 border-rose-200 text-rose-800'
                          }`}
                        >
                          {codeFeedback.message}
                        </div>
                      )}
                    </div>

                    <div className="rounded-[20px] bg-[#FFFBF4] border border-[#E5D4B8] p-3.5 shadow-sm flex flex-col justify-between gap-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
                              lowQuality
                                ? 'bg-emerald-100 border-emerald-300 text-emerald-700'
                                : 'bg-[#F3E4CC] border-[#E0C7A0] text-[#6B4B2F]'
                            }`}
                          >
                            <Gauge className="w-4 h-4" />
                          </div>
                          <h3 className="text-xs sm:text-sm font-extrabold text-[#3D2818]">
                            Giảm chất lượng
                          </h3>
                        </div>
                        {autoLowPerf && !lowQuality && (
                          <span className="px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-bold">
                            Tối ưu RAM
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={lowQuality}
                        onClick={() => setLowQualityMode(!lowQuality)}
                        className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-extrabold flex items-center justify-between gap-2 transition-colors active:scale-[0.99] ${
                          lowQuality
                            ? 'bg-emerald-600 hover:bg-emerald-700 border-emerald-700 text-white shadow-sm'
                            : 'bg-[#F3E4CC] hover:bg-[#E9D5B6] border-[#D9BE96] text-[#4A321F]'
                        }`}
                      >
                        <span>{lowQuality ? 'Tiết kiệm pin (30 FPS)' : 'Chất lượng chuẩn'}</span>
                        <span
                          className={`w-8 h-4 rounded-full p-0.5 flex items-center shrink-0 transition-colors ${
                            lowQuality
                              ? 'bg-emerald-900/40 justify-end'
                              : 'bg-[#CBB18D] justify-start'
                          }`}
                        >
                          <span className="w-3 h-3 rounded-full bg-white shadow-sm" />
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}

            {screen === 'wardrobe' && (
              <div className="space-y-3">
                {/* Single-row Draggable / Swipeable Category Rail */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Kéo danh mục sang trái"
                    onClick={() => scrollCategoryRail(-180)}
                    className="w-8 h-8 rounded-xl bg-[#FFFBF4] hover:bg-[#F3E4CC] border border-[#E5D4B8] text-[#5A3D26] flex items-center justify-center shrink-0 transition-colors active:scale-95"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div
                    ref={catScrollRef}
                    onMouseDown={handleCatMouseDown}
                    onMouseMove={handleCatMouseMove}
                    onMouseUp={stopCatDrag}
                    onMouseLeave={stopCatDrag}
                    onWheel={handleCatWheel}
                    className={`flex-1 flex flex-nowrap items-center gap-1.5 overflow-x-auto p-1 rounded-2xl bg-[#F3E4CC]/80 border border-[#E5D2B4] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden select-none ${
                      isDraggingCat ? 'cursor-grabbing' : 'cursor-grab'
                    }`}
                  >
                    {WARDROBE_CATEGORIES.map((cat) => {
                      const active = wardrobeCat === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            if (dragStateRef.current.moved) return;
                            setWardrobeCat(cat.id);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 transition-all ${
                            active
                              ? 'bg-[#C26A2D] text-white shadow-sm'
                              : 'bg-[#FFFBF4] text-[#5A3D26] hover:bg-white border border-[#E6D6BC]/80'
                          }`}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    aria-label="Kéo danh mục sang phải"
                    onClick={() => scrollCategoryRail(180)}
                    className="w-8 h-8 rounded-xl bg-[#FFFBF4] hover:bg-[#F3E4CC] border border-[#E5D4B8] text-[#5A3D26] flex items-center justify-center shrink-0 transition-colors active:scale-95"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {renderWardrobeGrid()}
              </div>
            )}

            {screen === 'equip' && (() => {
              const repairCost = getPickaxeRepairCost(pickaxeDurability);
              const durabilityPct = Math.max(
                0,
                Math.min(
                  100,
                  Math.round((pickaxeDurability / PICKAXE_MAX_DURABILITY) * 100)
                )
              );
              const canAffordRepair = coins >= repairCost;

              return (
                <div className="space-y-3.5">
                  {/* Cần Câu Tre */}
                  <div className="rounded-2xl border border-[#BFE2CC] bg-[#FFFBF4] p-3.5 sm:p-4 flex flex-col sm:flex-row items-center gap-4 shadow-sm">
                    <div className="w-20 h-20 rounded-2xl bg-[#FFF6DC] border border-[#E6D1A5] flex items-center justify-center p-2 shrink-0">
                      <img
                        src={getBambooRodThumbUrl()}
                        alt={BAMBOO_ROD_ITEM.name}
                        className="w-full h-full object-contain [image-rendering:pixelated]"
                      />
                    </div>
                    <div className="flex-1 min-w-0 text-center sm:text-left">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#3D2818]">
                          {BAMBOO_ROD_ITEM.name}
                        </h3>
                        {config.handId === 'bamboo_rod' ? (
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-extrabold inline-flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            Đang cầm trên tay
                          </span>
                        ) : ownsBambooRod ? (
                          <span className="px-2 py-0.5 rounded-lg bg-sky-100 text-sky-800 text-[11px] font-bold">
                            Đã sở hữu
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-lg bg-[#EFE4D2] text-[#7D5D40] text-[11px] font-bold">
                            Chưa mua
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[#7D5D40]">
                        Cần câu là đồ cầm tay — khi cầm cần câu sẽ tạm ẩn đồ cầm tay hiện có.
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        {ownsBambooRod ? (
                          <button
                            type="button"
                            onClick={onToggleBambooRod}
                            className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-extrabold transition-transform active:scale-95 ${
                              config.handId === 'bamboo_rod'
                                ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm'
                                : 'bg-teal-600 hover:bg-teal-700 text-white shadow-sm'
                            }`}
                          >
                            {config.handId === 'bamboo_rod'
                              ? 'Cất cần câu'
                              : 'Trang bị cần câu'}
                          </button>
                        ) : (
                          <span className="text-xs font-bold text-amber-900 bg-amber-100 px-3 py-1.5 rounded-xl">
                            Ghé Quầy Cần Câu bên sông Thị Trấn để mua ({BAMBOO_ROD_ITEM.price} Xu)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Cuốc Gỗ (với thanh tiến trình độ bền) */}
                  <div className="rounded-2xl border border-[#E6C59C] bg-[#FFFBF4] p-3.5 sm:p-4 flex flex-col sm:flex-row items-center gap-4 shadow-sm">
                    <div className="w-20 h-20 rounded-2xl bg-[#FFF2D6] border border-[#E6C59C] flex items-center justify-center p-2 shrink-0">
                      <img
                        src={getPickaxeThumbUrl()}
                        alt={WOODEN_PICKAXE_ITEM.name}
                        className="w-full h-full object-contain [image-rendering:pixelated]"
                      />
                    </div>
                    <div className="flex-1 min-w-0 text-center sm:text-left">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#3D2818]">
                          {WOODEN_PICKAXE_ITEM.name}
                        </h3>
                        {config.handId === 'wooden_pickaxe' ? (
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-extrabold inline-flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            Đang cầm trên tay
                          </span>
                        ) : ownsPickaxe && pickaxeDurability <= 0 ? (
                          <span className="px-2 py-0.5 rounded-lg bg-rose-100 text-rose-700 text-[11px] font-extrabold">
                            Đã hỏng
                          </span>
                        ) : ownsPickaxe ? (
                          <span className="px-2 py-0.5 rounded-lg bg-sky-100 text-sky-800 text-[11px] font-bold">
                            Đã sở hữu
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-lg bg-[#EFE4D2] text-[#7D5D40] text-[11px] font-bold">
                            Chưa mua
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-xs text-[#7D5D40]">
                        {WOODEN_PICKAXE_ITEM.description}
                      </p>

                      {ownsPickaxe && (
                        <div className="mt-2 max-w-md mx-auto sm:mx-0 space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-extrabold tabular-nums">
                            <span className="text-[#5A3D26]">
                              Tiến trình độ bền
                            </span>
                            <span
                              className={
                                pickaxeDurability <= 0
                                  ? 'text-rose-600'
                                  : durabilityPct <= 28
                                    ? 'text-amber-700'
                                    : 'text-emerald-700'
                              }
                            >
                              {pickaxeDurability}/{PICKAXE_MAX_DURABILITY} ({durabilityPct}%)
                            </span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-[#E9DAC2] border border-[#D7C2A3] overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-[width] duration-200 ${
                                pickaxeDurability <= 0
                                  ? 'bg-rose-500'
                                  : durabilityPct <= 28
                                    ? 'bg-amber-500'
                                    : 'bg-emerald-500'
                              }`}
                              style={{ width: `${durabilityPct}%` }}
                            />
                          </div>
                        </div>
                      )}

                      <div className="mt-2.5 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        {ownsPickaxe ? (
                          <>
                            <button
                              type="button"
                              onClick={onTogglePickaxe}
                              className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-transform active:scale-95 ${
                                config.handId === 'wooden_pickaxe'
                                  ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm'
                                  : 'bg-[#7A482B] hover:bg-[#613820] text-white shadow-sm'
                              }`}
                            >
                              <Pickaxe className="w-3.5 h-3.5" />
                              <span>
                                {config.handId === 'wooden_pickaxe'
                                  ? 'Cất cuốc'
                                  : 'Trang bị cuốc'}
                              </span>
                            </button>
                            {repairCost > 0 && (
                              <button
                                type="button"
                                disabled={!canAffordRepair}
                                onClick={() => onRepairPickaxe()}
                                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-transform active:scale-95 ${
                                  canAffordRepair
                                    ? 'bg-orange-600 hover:bg-orange-700 text-white shadow-sm'
                                    : 'bg-[#EFE4D2] text-[#A89074] cursor-not-allowed'
                                }`}
                              >
                                <Wrench className="w-3.5 h-3.5" />
                                <span>Sửa cuốc ({repairCost} Xu)</span>
                              </button>
                            )}
                          </>
                        ) : (
                          <span className="text-xs font-bold text-amber-900 bg-amber-100 px-3 py-1.5 rounded-xl">
                            Ghé Lò Rèn ở góc tây Thị Trấn để mua ({WOODEN_PICKAXE_ITEM.price} Xu)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Máy Dò Hóa Thạch */}
                  <div className="rounded-2xl border border-zinc-300 bg-[#FFFBF4] p-3.5 sm:p-4 flex flex-col sm:flex-row items-center gap-4 shadow-sm">
                    <div className="w-20 h-20 rounded-2xl bg-[#F2F0EC] border border-zinc-300 flex items-center justify-center p-2 shrink-0">
                      <img
                        src={getMetalDetectorThumbUrl()}
                        alt={METAL_DETECTOR_ITEM.name}
                        className="w-full h-full object-contain [image-rendering:pixelated]"
                      />
                    </div>
                    <div className="flex-1 min-w-0 text-center sm:text-left">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#3D2818]">
                          {METAL_DETECTOR_ITEM.name}
                        </h3>
                        {config.handId === 'metal_detector' ? (
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-extrabold inline-flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            Đang cầm trên tay
                          </span>
                        ) : ownsMetalDetector ? (
                          <span className="px-2 py-0.5 rounded-lg bg-sky-100 text-sky-800 text-[11px] font-bold">
                            Đã sở hữu
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-lg bg-[#EFE4D2] text-[#7D5D40] text-[11px] font-bold">
                            Chưa mua
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-xs text-[#7D5D40]">
                        {METAL_DETECTOR_ITEM.description}
                      </p>

                      <div className="mt-2.5 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        {ownsMetalDetector && onToggleMetalDetector ? (
                          <button
                            type="button"
                            onClick={onToggleMetalDetector}
                            className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-transform active:scale-95 ${
                              config.handId === 'metal_detector'
                                ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm'
                                : 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm'
                            }`}
                          >
                            <Radar className="w-3.5 h-3.5" />
                            <span>
                              {config.handId === 'metal_detector'
                                ? 'Cất máy dò'
                                : 'Trang bị máy dò'}
                            </span>
                          </button>
                        ) : (
                          <span className="text-xs font-bold text-amber-900 bg-amber-100 px-3 py-1.5 rounded-xl">
                            Gặp Cư dân Sa mạc tại Sa Mạc để mua ({METAL_DETECTOR_ITEM.price} Xu)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {screen === 'fishbook' && (() => {
              const filteredFish =
                fishRarityFilter === 'ALL'
                  ? FISH_CATALOG
                  : FISH_CATALOG.filter((f) => f.rarity === fishRarityFilter);

              return (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FFFBF4] rounded-2xl border border-[#E6D6BC] px-3.5 py-2">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-extrabold text-[#3D2818]">
                        Sổ Cá ({FISH_CATALOG.length} loài)
                      </span>
                      <span className="text-xs font-bold text-[#7D5D40] tabular-nums">
                        Trong túi:{' '}
                        <strong className="text-[#3D2818]">
                          {totalCaughtCount} con
                        </strong>
                      </span>
                    </div>

                    <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {(
                        [
                          { id: 'ALL', label: `Tất cả (${FISH_CATALOG.length})` },
                          { id: 'common', label: `Thường (${FISH_TIER_SELL_PRICES.common})` },
                          { id: 'medium', label: `Trung (${FISH_TIER_SELL_PRICES.medium})` },
                          { id: 'rare', label: `Hiếm (${FISH_TIER_SELL_PRICES.rare})` },
                        ] as const
                      ).map((tabItem) => (
                        <button
                          key={tabItem.id}
                          type="button"
                          onClick={() => setFishRarityFilter(tabItem.id)}
                          className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border whitespace-nowrap shrink-0 transition-colors ${
                            fishRarityFilter === tabItem.id
                              ? tabItem.id === 'rare'
                                ? 'bg-amber-500 border-amber-600 text-white'
                                : tabItem.id === 'medium'
                                  ? 'bg-sky-600 border-sky-700 text-white'
                                  : 'bg-[#2B7BB9] border-[#1A4B75] text-white'
                              : 'bg-white border-[#E6D6BC] text-[#5A3D26] hover:bg-[#F3E4CC]'
                          }`}
                        >
                          {tabItem.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-6 gap-2">
                    {filteredFish.map((fish) => {
                      const count = fishInventory[fish.id] ?? 0;
                      const thumb = getFishThumbUrl(fish.id);
                      const badgeCls =
                        fish.rarity === 'rare'
                          ? 'bg-amber-500 text-white'
                          : fish.rarity === 'medium'
                            ? 'bg-sky-600 text-white'
                            : 'bg-emerald-600 text-white';

                      return (
                        <div
                          key={fish.id}
                          className={`rounded-xl border p-1.5 flex flex-col ${
                            fish.rarity === 'rare'
                              ? 'border-amber-300 bg-gradient-to-b from-amber-50/70 to-[#FFFBF4]'
                              : 'border-[#E6D6BC] bg-[#FFFBF4]'
                          }`}
                        >
                          <div className="h-16 rounded-lg bg-sky-50/90 border border-sky-200/80 relative flex items-center justify-center overflow-hidden">
                            <img
                              src={thumb}
                              alt={fish.name}
                              className="max-w-[78%] max-h-[78%] object-contain [image-rendering:pixelated]"
                            />
                            <span
                              className={`absolute top-1 left-1 px-1 py-0.5 rounded text-[9px] font-extrabold leading-none inline-flex items-center gap-0.5 ${badgeCls}`}
                            >
                              {fish.rarity === 'rare' && (
                                <Sparkles className="w-2 h-2" />
                              )}
                              {fish.rarityLabel}
                            </span>
                            <span className="absolute top-1 right-1 px-1 py-0.5 rounded bg-[#3D2818]/80 text-white text-[9px] font-bold leading-none tabular-nums">
                              x{count}
                            </span>
                          </div>

                          <div className="mt-1.5 text-[11px] font-extrabold text-[#3D2818] truncate">
                            {fish.name}
                          </div>
                          <div className="mt-0.5 flex items-center justify-between gap-1 text-[10px] font-semibold text-[#7D5D40] tabular-nums">
                            <span className="truncate">{fish.habitat}</span>
                            <span className="text-[#B45309] font-extrabold shrink-0 inline-flex items-center gap-0.5">
                              <Coins className="w-2.5 h-2.5 text-[#F59E0B]" />
                              {fish.sellPrice}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {screen === 'minerals' && (() => {
              const totalOres = ORE_CATALOG.reduce(
                (sum, o) => sum + (oreInventory[o.id] ?? 0),
                0
              );
              const totalJewelry = JEWELRY_CATALOG.reduce(
                (sum, j) => sum + (jewelryInventory[j.id] ?? 0),
                0
              );

              return (
                <div className="space-y-4">
                  {/* Section 1: Mảnh khoáng sản đào từ Sa Mạc */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between bg-[#FFFBF4] rounded-2xl border border-[#E6D6BC] px-3.5 py-2">
                      <span className="text-xs font-extrabold text-[#3D2818]">
                        Mảnh Khoáng Sản ({ORE_CATALOG.length} loại)
                      </span>
                      <span className="text-xs font-bold text-[#7D5D40] tabular-nums">
                        Tổng mảnh: <strong className="text-[#3D2818]">{totalOres}</strong>
                      </span>
                    </div>

                    {(() => {
                      const mkt = getDailyMarketSnapshot();
                      return (
                        <div className="rounded-xl border border-[#DFCBB0] bg-[#FAF2E4] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <div className="flex items-center gap-1.5 font-extrabold text-[#4A3423]">
                            <TrendingUp className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                            <span>
                              Giá {mkt.dateLabel}: {mkt.headline}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap tabular-nums">
                            {ORE_CATALOG.map((ore) => {
                              const r = mkt.ores[ore.id];
                              const p = getMarketOreBuyPrice(ore.id, mkt);
                              return (
                                <span
                                  key={ore.id}
                                  className={`px-1.5 py-0.5 rounded font-bold border ${
                                    r.pctChange > 0
                                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                      : r.pctChange < 0
                                        ? 'bg-rose-50 border-rose-200 text-rose-800'
                                        : 'bg-white border-stone-200 text-stone-600'
                                  }`}
                                >
                                  {ore.name.replace(/^Mảnh /, '')}: {p} ({formatPctBadge(r.pctChange)})
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {ORE_CATALOG.map((ore) => {
                        const qty = oreInventory[ore.id] ?? 0;
                        const rarityBadgeCls =
                          ore.rarity === 'mythic'
                            ? 'bg-sky-600 text-white'
                            : ore.rarity === 'rare'
                              ? 'bg-purple-600 text-white'
                              : ore.rarity === 'uncommon'
                                ? 'bg-amber-500 text-white'
                                : 'bg-orange-700 text-white';

                        return (
                          <div
                            key={ore.id}
                            className={`rounded-2xl border p-2.5 flex items-center gap-2.5 ${
                              ore.rarity === 'mythic'
                                ? 'border-sky-300 bg-gradient-to-br from-sky-50 to-[#FFFBF4]'
                                : 'border-[#E6D6BC] bg-[#FFFBF4]'
                            }`}
                          >
                            <div className="w-11 h-11 rounded-xl bg-[#F5E7D0] border border-[#DFCBB0] flex items-center justify-center shrink-0 p-1">
                              <img
                                src={getOreThumbUrl(ore.id)}
                                alt={ore.name}
                                className="w-full h-full object-contain [image-rendering:pixelated]"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-extrabold text-[#3D2818] truncate">
                                {ore.name}
                              </div>
                              <div className="mt-1 flex items-center justify-between gap-1">
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold leading-none ${rarityBadgeCls}`}
                                >
                                  {ore.rarityLabel}
                                </span>
                                <span className="text-xs font-black text-[#4A3423] tabular-nums">
                                  x{qty}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Section 2: Toàn bộ Trang Sức & Số lượng đang có */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between bg-[#FFFBF4] rounded-2xl border border-[#E6D6BC] px-3.5 py-2">
                      <span className="text-xs font-extrabold text-[#3D2818] inline-flex items-center gap-1.5">
                        <Gem className="w-3.5 h-3.5 text-amber-600" />
                        <span>Bộ Sưu Tập Trang Sức ({JEWELRY_CATALOG.length} món)</span>
                      </span>
                      <span className="text-xs font-bold text-[#7D5D40] tabular-nums">
                        Đang có: <strong className="text-[#3D2818]">{totalJewelry} món</strong>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {JEWELRY_CATALOG.map((item) => {
                        const qty = jewelryInventory[item.id] ?? 0;
                        const isDiamond = item.tier === 'diamond';
                        const tierLabel =
                          item.tier === 'diamond'
                            ? 'Kim cương độc bản'
                            : item.tier === 'quartz'
                              ? 'Thạch anh'
                              : item.tier === 'gold'
                                ? 'Vàng ròng'
                                : 'Đồng cổ';

                        return (
                          <div
                            key={item.id}
                            className={`rounded-2xl border p-2.5 flex items-center gap-2.5 transition-colors ${
                              isDiamond
                                ? 'border-sky-400 bg-gradient-to-br from-sky-50 via-[#FFFBF4] to-indigo-50 sm:col-span-2 lg:col-span-3'
                                : qty > 0
                                  ? 'border-amber-300 bg-[#FFFBF4]'
                                  : 'border-[#E6D6BC] bg-[#FAF1E2]/70'
                            }`}
                          >
                            <div
                              className={`w-13 h-13 rounded-xl border flex items-center justify-center shrink-0 p-1.5 ${
                                isDiamond
                                  ? 'bg-sky-100/80 border-sky-300'
                                  : 'bg-[#F5E7D0] border-[#DFCBB0]'
                              }`}
                            >
                              <img
                                src={getJewelryThumbUrl(item.id)}
                                alt={item.name}
                                className={`w-full h-full object-contain [image-rendering:pixelated] ${
                                  qty <= 0 ? 'opacity-70' : ''
                                }`}
                              />
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-extrabold text-[#3D2818] truncate">
                                  {item.name}
                                </span>
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-black tabular-nums shrink-0 ${
                                    qty > 0
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-[#E5D2B4] text-[#6E5035]'
                                  }`}
                                >
                                  x{qty}
                                </span>
                              </div>

                              <div className="mt-0.5 flex items-center justify-between gap-2 text-[10px] font-bold text-[#7D5D40] tabular-nums">
                                <span className="truncate">{tierLabel}</span>
                                <span className="text-[#B45309] font-extrabold inline-flex items-center gap-0.5 shrink-0">
                                  <Coins className="w-2.5 h-2.5 text-[#F59E0B]" />
                                  {item.sellPrice} Xu
                                </span>
                              </div>

                              <div className="mt-1 flex flex-wrap gap-1">
                                {item.ingredients.map((ing) => (
                                  <span
                                    key={ing.oreId}
                                    className="text-[9px] font-semibold text-[#6E5035] bg-[#F3E4CC]/80 px-1.5 py-0.5 rounded"
                                  >
                                    {ing.qty} {ORE_BY_ID[ing.oreId].name.replace('Mảnh ', '')}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}

            {screen === 'upgrades' && (() => {
              const getItemLevel = (itemId: UpgradeItemId): UpgradeLevel =>
                itemId === 'rita_escanor_axe' ? ritaEscanorLevel : hoaThanLevel;
              const ownedSeasonCount = SEASONAL_UPGRADE_ITEMS.filter(
                (item) => getItemLevel(item.id) > 0
              ).length;

              return (
                <div className="space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FFFBF4] rounded-2xl border border-[#E6D6BC] px-3.5 py-2">
                    <div className="flex items-center gap-2">
                      <UpgradesAppIcon className="w-6 h-6 shrink-0" />
                      <span className="text-xs font-extrabold text-[#3D2818]">
                        Vật Phẩm Nâng Cấp Theo Mùa
                      </span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#EFE4D2] text-[#6B4E35] text-[10px] font-extrabold">
                      Đã mở: {ownedSeasonCount}/{SEASONAL_UPGRADE_ITEMS.length} mùa
                    </span>
                  </div>

                  <div className="space-y-3">
                    {SEASONAL_UPGRADE_ITEMS.map((item) => {
                      const itemLevel = getItemLevel(item.id);
                      const isEquipped =
                        equippedUpgradeId === item.id && itemLevel > 0;
                      const displayLv: 1 | 2 | 3 =
                        itemLevel >= 3 ? 3 : itemLevel === 2 ? 2 : 1;
                      const tierSpec = getUpgradeTierSpec(item.id, displayLv);
                      const itemThumb = getUpgradeItemThumbUrl(item.id, displayLv);
                      const isSeason2 = item.seasonNumber === 2;

                      if (itemLevel === 0) {
                        return (
                          <div
                            key={item.id}
                            className="rounded-2xl border border-[#E6D6BC] bg-[#FFFBF4] p-4 flex flex-col sm:flex-row items-center gap-4 shadow-sm"
                          >
                            <div className="w-20 h-20 rounded-2xl bg-[#F3E4CC] border border-[#D7BD97] flex items-center justify-center p-2 shrink-0 relative">
                              <img
                                src={itemThumb}
                                alt={item.name}
                                className="w-full h-full object-contain [image-rendering:pixelated] opacity-55"
                              />
                              <span className="absolute bottom-1 right-1 w-6 h-6 rounded-lg bg-stone-800/85 text-white flex items-center justify-center">
                                <Lock className="w-3.5 h-3.5" />
                              </span>
                            </div>

                            <div className="flex-1 min-w-0 text-center sm:text-left space-y-1.5">
                              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                                <span
                                  className={`px-2 py-0.5 rounded-lg text-white text-[10px] font-black uppercase tracking-wide ${
                                    isSeason2 ? 'bg-amber-600' : 'bg-stone-800'
                                  }`}
                                >
                                  Season {item.seasonNumber}
                                </span>
                                {isSeason2 && (
                                  <span className="px-2 py-0.5 rounded-lg bg-yellow-300 text-stone-950 text-[10px] font-black uppercase">
                                    Mới
                                  </span>
                                )}
                                <h3 className="text-sm sm:text-base font-extrabold text-[#3D2818]">
                                  {item.name}
                                </h3>
                                <span className="px-2 py-0.5 rounded-lg bg-[#EFE4D2] text-[#7D5D40] text-[11px] font-bold">
                                  Chưa sở hữu
                                </span>
                              </div>
                              <p className="text-xs text-[#7D5D40]">
                                {item.subtitle}
                              </p>
                              <div className="pt-1">
                                <span className="inline-block text-xs font-bold text-amber-900 bg-amber-100 border border-amber-200 px-3 py-1.5 rounded-xl">
                                  Ghé Quầy Nâng Cấp tại Lô số 5 (Thị Trấn) để sở hữu bản Cấp 1!
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={item.id}
                          className={`rounded-2xl border-2 p-4 flex flex-col sm:flex-row items-center gap-4 shadow-sm ${
                            isSeason2
                              ? 'border-amber-400 bg-gradient-to-br from-amber-50 via-[#FFFBF4] to-yellow-50'
                              : 'border-red-300 bg-gradient-to-br from-rose-50 via-[#FFFBF4] to-amber-50'
                          }`}
                        >
                          <div
                            className={`w-24 h-24 rounded-2xl border-2 border-amber-400 flex items-center justify-center p-2 shrink-0 relative ${
                              isSeason2
                                ? 'bg-gradient-to-b from-[#451A03] to-[#92400E]'
                                : 'bg-gradient-to-b from-[#450A0A] to-[#7F1D1D]'
                            }`}
                          >
                            <img
                              src={itemThumb}
                              alt={item.name}
                              className="w-full h-full object-contain [image-rendering:pixelated]"
                            />
                            <span className="absolute -bottom-2 px-2 py-0.5 rounded-lg bg-amber-400 border border-stone-900 text-stone-950 text-[10px] font-black shadow">
                              Lv.{itemLevel}
                            </span>
                          </div>

                          <div className="flex-1 min-w-0 text-center sm:text-left space-y-2">
                            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                              <span
                                className={`px-2 py-0.5 rounded-lg text-white text-[10px] font-black uppercase tracking-wide ${
                                  isSeason2 ? 'bg-amber-600' : 'bg-red-600'
                                }`}
                              >
                                Season {item.seasonNumber}
                              </span>
                              <h3 className="text-sm sm:text-base font-black text-[#3D2818]">
                                {item.name}
                              </h3>
                              <span
                                className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold ${
                                  itemLevel >= 3
                                    ? 'bg-gradient-to-r from-red-700 to-amber-600 text-white'
                                    : itemLevel === 2
                                      ? 'bg-red-600 text-white'
                                      : 'bg-orange-100 text-orange-800 border border-orange-300'
                                }`}
                              >
                                {itemLevel >= 3
                                  ? 'Cấp 3 · Tối thượng'
                                  : itemLevel === 2
                                    ? 'Cấp 2 · Vĩnh viễn'
                                    : 'Cấp 1 (Base)'}
                              </span>
                              {isEquipped && (
                                <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-extrabold inline-flex items-center gap-1">
                                  <Check className="w-3 h-3" />
                                  Đang trang bị
                                </span>
                              )}
                            </div>

                            <p className="text-xs text-[#5A3D26]">
                              {tierSpec.summary}
                            </p>

                            <ul className="space-y-1 text-[11px] text-[#4A3423] text-left">
                              {tierSpec.highlights.map((eff) => (
                                <li key={eff} className="flex items-start gap-1.5">
                                  <span className="text-amber-600 font-black">•</span>
                                  <span>{eff}</span>
                                </li>
                              ))}
                            </ul>

                            <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                              <button
                                type="button"
                                onClick={() => onToggleUpgradeEquip(item.id)}
                                className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-transform active:scale-95 ${
                                  isEquipped
                                    ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm'
                                    : isSeason2
                                      ? 'bg-amber-700 hover:bg-amber-800 text-white shadow-sm'
                                      : 'bg-red-700 hover:bg-red-800 text-white shadow-sm'
                                }`}
                              >
                                <Wand2 className="w-3.5 h-3.5" />
                                <span>
                                  {isEquipped
                                    ? isSeason2
                                      ? 'Cất rìu'
                                      : 'Cất quyền trượng'
                                    : 'Trang bị'}
                                </span>
                              </button>

                              <span className="text-[11px] font-bold text-[#7D5D40]">
                                {itemLevel === 1
                                  ? 'Nâng cấp Cấp 2 vĩnh viễn tại Quầy Nâng Cấp (Lô số 5).'
                                  : itemLevel === 2
                                    ? 'Có thể đột phá Cấp 3 tại Quầy Nâng Cấp (Lô số 5).'
                                    : 'Đã đạt cấp tối đa · Tuyệt kỹ Tối thượng!'}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {screen === 'pets' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 bg-[#FFFBF4] rounded-2xl border border-[#E6D6BC] px-3.5 py-2">
                  <div className="flex items-center gap-2">
                    <PawPrint className="w-4 h-4 text-[#245953]" />
                    <span className="text-xs font-extrabold text-[#3D2818]">
                      Thú cưng
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#EFE4D2] text-[#6B4E35] text-[10px] font-extrabold tabular-nums">
                    {ownedPets.length}
                  </span>
                </div>

                {ownedPets.length === 0 ? (
                  <div className="rounded-2xl border-2 border-dashed border-[#D7C2A3] bg-[#FFFBF4] p-5 text-center space-y-1.5">
                    <div className="w-10 h-10 rounded-xl bg-[#E7F3EE] border border-[#B3D5C9] text-[#245953] flex items-center justify-center mx-auto">
                      <PawPrint className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-bold text-[#5A3D26]">
                      Chưa có thú cưng — Ghé Trạm Thú Cưng tại Thị Trấn
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {ownedPets.map((petId) => {
                      const pet = PET_BY_ID[petId];
                      if (!pet) return null;
                      const isEquipped = equippedPetId === petId;
                      return (
                        <div
                          key={pet.id}
                          className={`rounded-2xl border-2 p-2 flex flex-col items-center gap-1.5 shadow-sm ${
                            isEquipped
                              ? 'border-emerald-500 bg-emerald-50/70'
                              : 'border-[#E6D6BC] bg-[#FFFBF4]'
                          }`}
                        >
                          <div className="w-full aspect-square rounded-xl bg-[#EAF4F0] border border-[#B3D5C9] flex items-center justify-center p-1.5 relative">
                            <img
                              src={getPetThumbUrl(pet.id)}
                              alt={pet.name}
                              className="w-full h-full object-contain [image-rendering:pixelated]"
                            />
                            <span
                              className={`absolute top-1 left-1 px-1 py-0.5 rounded text-white text-[8px] font-extrabold ${
                                pet.rank === 'S'
                                  ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500'
                                  : 'bg-gradient-to-r from-violet-600 to-fuchsia-600'
                              }`}
                            >
                              {pet.rank}
                            </span>
                          </div>
                          <h3 className="text-[10px] font-extrabold text-[#3D2818] text-center leading-[1.2] line-clamp-2 w-full">
                            {pet.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onToggleEquipPet(pet.id)}
                            className={`w-full min-h-[28px] px-2 py-1 rounded-xl text-[10px] font-extrabold inline-flex items-center justify-center whitespace-nowrap transition-transform active:scale-95 ${
                              isEquipped
                                ? 'bg-amber-500 hover:bg-amber-600 text-white'
                                : 'bg-[#245953] hover:bg-[#1B433E] text-white'
                            }`}
                          >
                            {isEquipped ? 'Cho nghỉ' : 'Dẫn theo'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {screen === 'eggs' && (() => {
              const activeEgg = selectedEggId
                ? ownedEggs.find((e) => e.id === selectedEggId) ?? null
                : null;
              const activeMeta = activeEgg ? EGG_PET_BY_ID[activeEgg.id] : null;
              const feedCost = activeEgg ? EGG_FEED_COSTS[activeEgg.level] : 50;
              const canFeedNow = activeEgg ? canFeedEggPet(activeEgg) : false;
              const canAffordFeed = coins >= feedCost;

              return (
                <div className="space-y-2.5">
                  {/* Extra-Compact Title Header */}
                  <div className="flex items-center justify-between gap-2 bg-[#FFFBF4] rounded-xl border border-[#E6D6BC] px-2.5 py-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {activeEgg && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedEggId(null);
                            setEggNameSaved(false);
                          }}
                          className="w-5 h-5 rounded-md bg-[#F3E4CC] hover:bg-[#E8D4B7] text-[#4A321F] flex items-center justify-center shrink-0"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <Egg className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
                      <span className="text-[11px] font-extrabold text-[#3D2818] truncate">
                        {activeEgg ? activeEgg.name : 'Trứng'}
                      </span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded-md bg-[#E8F5FE] text-[#0369A1] text-[9.5px] font-extrabold tabular-nums">
                      {ownedEggs.length}
                    </span>
                  </div>

                  {ownedEggs.length === 0 ? (
                    <div className="rounded-2xl border-2 border-dashed border-[#D7C2A3] bg-[#FFFBF4] p-5 text-center space-y-1.5">
                      <div className="w-9 h-9 rounded-xl bg-[#E8F5FE] border border-[#B8DDF9] text-[#0284C7] flex items-center justify-center mx-auto">
                        <Egg className="w-4.5 h-4.5" />
                      </div>
                      <p className="text-xs font-bold text-[#5A3D26]">
                        Chưa có thú cưng trứng — Ghé Trạm Trứng tại Thị Trấn
                      </p>
                    </div>
                  ) : activeEgg && activeMeta ? (
                    <div className="space-y-2.5">
                      {/* Top Status & Rename Card */}
                      <div className="rounded-2xl border border-[#DCEBF7] bg-[#FFFBF4] p-2.5 flex flex-col sm:flex-row gap-2.5 items-center">
                        <div className="relative w-20 h-20 rounded-xl bg-gradient-to-b from-sky-50 to-white border border-sky-200 flex items-center justify-center p-1.5 shrink-0">
                          {(() => {
                            const dispLv = getEggPetDisplayLevel(activeEgg);
                            return (
                              <>
                                <img
                                  src={getEggPetThumbUrl(
                                    activeEgg.id,
                                    dispLv,
                                    dispLv === 3 && activeEgg.buffed
                                  )}
                                  alt={activeEgg.name}
                                  className="w-full h-full object-contain"
                                />
                                <span className="absolute top-1 left-1 px-1 py-0.5 rounded bg-slate-900/75 text-white text-[8px] font-extrabold">
                                  {dispLv === 0 ? 'Trứng' : `Lv ${dispLv}`}
                                </span>
                                {activeEgg.buffed && dispLv === 3 && (
                                  <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-amber-500 text-white text-[7.5px] font-extrabold">
                                    Buff
                                  </span>
                                )}
                              </>
                            );
                          })()}
                        </div>

                        <div className="flex-1 w-full space-y-2 min-w-0">
                          {/* Rename Pet Input */}
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              maxLength={18}
                              value={eggNameDraft}
                              onChange={(e) => {
                                setEggNameDraft(e.target.value);
                                setEggNameSaved(false);
                              }}
                              placeholder="Đặt tên thú cưng trứng..."
                              className="flex-1 min-w-0 h-8 px-2.5 rounded-lg border border-[#D7C2A3] bg-white text-xs font-bold text-[#3D2818] focus:outline-none focus:border-[#0284C7]"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const trimmed = eggNameDraft.trim();
                                if (!trimmed) return;
                                onRenameEgg?.(activeEgg.id, trimmed);
                                setEggNameSaved(true);
                              }}
                              className="h-8 px-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-[10.5px] font-extrabold shrink-0"
                            >
                              {eggNameSaved ? 'Đã lưu' : 'Đặt tên'}
                            </button>
                          </div>

                          {/* Growth Progress Bar */}
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[10px] font-extrabold text-[#4A321F]">
                              <span>
                                {activeEgg.level === 0
                                  ? 'Tiến trình nở'
                                  : activeEgg.level < 3
                                    ? `Tiến trình lên Cấp ${activeEgg.level + 1}`
                                    : 'Đã đạt cấp tối đa'}
                              </span>
                              <span className="tabular-nums text-sky-700">
                                {activeEgg.level === 3 ? 'MAX' : `${Math.round(activeEgg.growth)}%`}
                              </span>
                            </div>
                            <div className="h-2 rounded-full bg-sky-100 overflow-hidden border border-sky-200/80">
                              <div
                                className="h-full bg-gradient-to-r from-sky-400 to-cyan-500 transition-all duration-300"
                                style={{
                                  width: `${activeEgg.level === 3 ? 100 : Math.min(100, activeEgg.growth)}%`,
                                }}
                              />
                            </div>
                          </div>

                          {/* Hunger Bar (hidden decay speed & threshold — no explanatory spoiler text) */}
                          {activeEgg.level > 0 && (
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-[10px] font-extrabold text-[#4A321F]">
                                <span>Độ no</span>
                                <span
                                  className={`tabular-nums ${
                                    activeEgg.hunger < 40
                                      ? 'text-rose-600'
                                      : activeEgg.hunger < 70
                                        ? 'text-amber-600'
                                        : 'text-emerald-700'
                                  }`}
                                >
                                  {Math.round(activeEgg.hunger)}%
                                </span>
                              </div>
                              <div className="h-2 rounded-full bg-amber-100 overflow-hidden border border-amber-200/80">
                                <div
                                  className={`h-full transition-all duration-300 ${
                                    activeEgg.hunger < 40
                                      ? 'bg-rose-500'
                                      : activeEgg.hunger < 70
                                        ? 'bg-amber-400'
                                        : 'bg-emerald-500'
                                  }`}
                                  style={{
                                    width: `${Math.max(0, Math.min(100, activeEgg.hunger))}%`,
                                  }}
                                />
                              </div>
                            </div>
                          )}

                          {/* Feed + Equip Buttons */}
                          <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                            <button
                              type="button"
                              disabled={!canFeedNow || !canAffordFeed}
                              onClick={() => onFeedEgg?.(activeEgg.id)}
                              className={`min-h-[32px] px-2.5 rounded-xl text-[10.5px] font-extrabold inline-flex items-center justify-center gap-1 transition-transform active:scale-95 ${
                                !canFeedNow
                                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                                  : !canAffordFeed
                                    ? 'bg-rose-100 text-rose-700 border border-rose-200 cursor-not-allowed'
                                    : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-sm'
                              }`}
                            >
                              {!canFeedNow ? (
                                'Đang no'
                              ) : (
                                <>
                                  <Coins className="w-3 h-3" />
                                  {activeEgg.level === 0
                                    ? `Nở trứng · ${feedCost}`
                                    : `Cho ăn · ${feedCost}`}
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleEquipEgg?.(activeEgg.id)}
                              className={`min-h-[32px] px-2.5 rounded-xl text-[10.5px] font-extrabold transition-transform active:scale-95 ${
                                equippedEggId === activeEgg.id
                                  ? 'bg-amber-500 hover:bg-amber-600 text-white'
                                  : 'bg-[#0F766E] hover:bg-[#115E59] text-white'
                              }`}
                            >
                              {equippedEggId === activeEgg.id ? 'Cho nghỉ' : 'Dẫn theo'}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* 3 Levels Showcase & Free Form Selector Row */}
                      <div className="grid grid-cols-3 gap-2">
                        {activeMeta.levels.map((lv) => {
                          const unlocked = activeEgg.level >= lv.level;
                          const dispLv = getEggPetDisplayLevel(activeEgg);
                          const isWearingForm = unlocked && dispLv === lv.level;
                          const showBuffLook = lv.level === 3 && activeEgg.buffed;
                          return (
                            <button
                              key={lv.level}
                              type="button"
                              disabled={!unlocked}
                              onClick={() => {
                                if (!unlocked) return;
                                onSelectEggDisplayLevel?.(activeEgg.id, lv.level);
                              }}
                              className={`rounded-2xl border-2 p-2 flex flex-col items-center gap-1 text-center transition-all ${
                                isWearingForm
                                  ? 'border-sky-500 bg-sky-50/90 shadow-sm'
                                  : unlocked
                                    ? 'border-emerald-300 bg-emerald-50/50 hover:border-sky-400 active:scale-95 cursor-pointer'
                                    : 'border-[#E6D6BC] bg-[#FFFBF4] opacity-75 cursor-not-allowed'
                              }`}
                            >
                              <div className="w-full aspect-square rounded-xl bg-white border border-slate-200/80 flex items-center justify-center p-1 relative">
                                <img
                                  src={getEggPetThumbUrl(activeEgg.id, lv.level, showBuffLook)}
                                  alt={lv.title}
                                  className={`w-full h-full object-contain ${
                                    unlocked ? '' : 'opacity-40 grayscale'
                                  }`}
                                />
                                <span
                                  className={`absolute top-1 left-1 px-1 py-0.5 rounded text-[8px] font-extrabold ${
                                    isWearingForm
                                      ? 'bg-sky-600 text-white'
                                      : unlocked
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-slate-400 text-white'
                                  }`}
                                >
                                  Lv {lv.level}
                                </span>
                                {!unlocked && (
                                  <Lock className="w-3.5 h-3.5 text-slate-500 absolute bottom-1 right-1" />
                                )}
                              </div>
                              <p className="text-[10px] font-extrabold text-[#3D2818] leading-tight line-clamp-1">
                                {lv.title}
                              </p>
                              <span
                                className={`px-1.5 py-0.5 rounded-md text-[8.5px] font-extrabold ${
                                  isWearingForm
                                    ? 'bg-sky-600 text-white'
                                    : unlocked
                                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                      : 'text-[#6B4E35]'
                                }`}
                              >
                                {isWearingForm
                                  ? 'Đang mang'
                                  : unlocked
                                    ? 'Chọn dạng này'
                                    : lv.subtitle}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    /* 3-Per-Row Owned Eggs Grid */
                    <div className="grid grid-cols-3 gap-2">
                      {ownedEggs.map((egg) => {
                        const isEquipped = equippedEggId === egg.id;
                        return (
                          <button
                            key={egg.id}
                            type="button"
                            onClick={() => {
                              setSelectedEggId(egg.id);
                              setEggNameDraft(egg.name);
                              setEggNameSaved(false);
                            }}
                            className={`rounded-2xl border-2 p-2 flex flex-col items-center gap-1.5 text-center transition-all active:scale-95 ${
                              isEquipped
                                ? 'border-emerald-500 bg-emerald-50/75 shadow-sm'
                                : 'border-[#E6D6BC] bg-[#FFFBF4] hover:border-sky-400'
                            }`}
                          >
                            <div className="relative w-full aspect-square rounded-xl bg-sky-50/70 border border-sky-200/80 flex items-center justify-center p-1.5">
                              {(() => {
                                const dispLv = getEggPetDisplayLevel(egg);
                                return (
                                  <>
                                    <img
                                      src={getEggPetThumbUrl(
                                        egg.id,
                                        dispLv,
                                        dispLv === 3 && egg.buffed
                                      )}
                                      alt={egg.name}
                                      className="w-full h-full object-contain"
                                    />
                                    <span className="absolute top-1 left-1 px-1 py-0.5 rounded bg-slate-900/75 text-white text-[8px] font-extrabold">
                                      {dispLv === 0 ? 'Trứng' : `Lv ${dispLv}`}
                                    </span>
                                  </>
                                );
                              })()}
                              {isEquipped && (
                                <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-emerald-600 text-white text-[7.5px] font-extrabold">
                                  Đi theo
                                </span>
                              )}
                            </div>
                            <h3 className="text-[10.5px] font-extrabold text-[#3D2818] truncate w-full">
                              {egg.name}
                            </h3>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            {screen === 'mounts' && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 bg-[#FFFBF4] rounded-2xl border border-[#E6D6BC] px-3 py-1.5">
                  <div className="flex items-center gap-1.5">
                    <Bike className="w-4 h-4 text-[#0F766E]" />
                    <span className="text-xs font-extrabold text-[#3D2818]">
                      Cưỡi
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-lg bg-[#EFE4D2] text-[#6B4E35] text-[10px] font-extrabold tabular-nums">
                    {ownedMounts.length}/{getLiveMounts().length}
                  </span>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                  {[
                    ...getAllMountSlots().filter((m) => !m.comingSoon).reverse(),
                    ...getAllMountSlots().filter((m) => m.comingSoon),
                  ].map((slot) => {
                    const liveId = slot.mountId;
                    const isOwned = liveId ? ownedMounts.includes(liveId) : false;
                    const isEquipped = liveId ? equippedMountId === liveId : false;
                    const isSPlusPlus = slot.rank === 'S++';
                    const isSPlus = slot.rank === 'S+';
                    const isS = slot.rank === 'S';

                    return (
                      <div
                        key={slot.id}
                        className={`rounded-2xl border-2 p-1.5 flex flex-col items-center justify-between gap-1 transition-all ${
                          slot.comingSoon
                            ? 'border-[#E6D6BC] bg-[#FAF4EA] opacity-70'
                            : isEquipped
                              ? isSPlusPlus
                                ? 'border-indigo-500 bg-indigo-50/80 shadow-sm'
                                : isSPlus
                                  ? 'border-amber-500 bg-amber-50/75 shadow-sm'
                                  : 'border-cyan-500 bg-cyan-50/75 shadow-sm'
                              : isOwned
                                ? 'border-emerald-500 bg-emerald-50/60'
                                : isSPlusPlus
                                  ? 'border-cyan-400 bg-indigo-50/40'
                                  : isSPlus
                                    ? 'border-amber-300 bg-[#FFFBF4]'
                                    : 'border-[#E6D6BC] bg-[#FFFBF4]'
                        }`}
                      >
                        <div className="w-full">
                          <div
                            className={`w-full aspect-[4/3] rounded-xl border flex items-center justify-center p-1 relative overflow-hidden ${
                              slot.comingSoon
                                ? 'bg-[#EFE7DA] border-[#DDD0BC]'
                                : slot.id === 'crystal_flower'
                                  ? 'bg-gradient-to-b from-[#090D2B] via-[#1E1B4B] to-[#312E81] border-cyan-300'
                                  : slot.id === 'lung_nguyet_toa'
                                    ? 'bg-gradient-to-b from-[#041E19] via-[#0B3B35] to-[#134E4A] border-amber-300'
                                    : slot.id === 'cuu_kiem_hoang_kim'
                                      ? 'bg-gradient-to-b from-[#1E1038] via-[#4C1D95] to-[#78350F] border-amber-400'
                                      : isS
                                        ? 'bg-slate-900 border-cyan-500/45'
                                        : 'bg-rose-50/75 border-rose-200'
                            }`}
                          >
                            <img
                              src={getMountThumbUrl(slot.id)}
                              alt={slot.name}
                              className={`w-full h-full object-contain ${
                                slot.id === 'cuu_kiem_hoang_kim' ||
                                slot.id === 'crystal_flower' ||
                                slot.id === 'lung_nguyet_toa'
                                  ? ''
                                  : '[image-rendering:pixelated]'
                              } ${!isOwned ? 'opacity-55 grayscale' : ''}`}
                            />
                            <span
                              className={`absolute top-1 left-1 px-1 py-0.5 rounded text-[8px] font-black leading-none ${
                                isSPlusPlus
                                  ? 'bg-gradient-to-r from-cyan-300 via-fuchsia-200 to-indigo-400 text-slate-950'
                                  : isSPlus
                                    ? 'bg-gradient-to-r from-amber-300 via-yellow-400 to-orange-500 text-slate-950'
                                    : isS
                                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
                                      : 'bg-gradient-to-r from-rose-500 to-orange-500 text-white'
                              }`}
                            >
                              {slot.rank}
                            </span>
                          </div>

                          <h3 className="mt-1 text-[10px] font-extrabold text-[#3D2818] text-center leading-[1.2] line-clamp-2 min-h-[24px] flex items-center justify-center">
                            {slot.name}
                          </h3>
                          <div
                            className={`text-[9px] font-bold text-center flex items-center justify-center gap-0.5 whitespace-nowrap ${
                              slot.comingSoon
                                ? 'text-[#9C846B]'
                                : isSPlusPlus
                                  ? 'text-indigo-700'
                                  : isSPlus
                                    ? 'text-amber-600'
                                    : isS
                                      ? 'text-cyan-700'
                                      : 'text-rose-600'
                            }`}
                          >
                            {!slot.comingSoon && <Zap className="w-2.5 h-2.5 shrink-0" />}
                            <span>{slot.speedBonusLabel}</span>
                          </div>
                        </div>

                        {slot.comingSoon || !liveId ? (
                          <span className="w-full min-h-[26px] px-1 py-1 rounded-xl bg-[#EFE4D2] text-[#8D7156] text-[9px] font-extrabold inline-flex items-center justify-center whitespace-nowrap">
                            Sắp mở
                          </span>
                        ) : isOwned ? (
                          <button
                            type="button"
                            onClick={() => onToggleEquipMount(liveId)}
                            className={`w-full min-h-[26px] px-1 py-1 rounded-xl text-[9px] font-extrabold inline-flex items-center justify-center whitespace-nowrap transition-transform active:scale-95 ${
                              isEquipped
                                ? 'bg-amber-500 hover:bg-amber-600 text-white'
                                : 'bg-[#0F766E] hover:bg-[#115E59] text-white'
                            }`}
                          >
                            {isEquipped ? 'Đang cưỡi' : 'Cưỡi'}
                          </button>
                        ) : (
                          <span className="w-full min-h-[26px] px-1 py-1 rounded-xl bg-[#F3E4CC] text-[#7D5D40] text-[9px] font-extrabold inline-flex items-center justify-center gap-0.5 whitespace-nowrap">
                            <Lock className="w-2.5 h-2.5 shrink-0" />
                            <span>Showroom</span>
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {screen === 'checkin' && (
              <div className="rounded-[26px] bg-gradient-to-b from-[#6B3E26] to-[#4A2816] p-2.5 shadow-[inset_0_2px_6px_rgba(255,220,160,0.22),0_6px_18px_rgba(74,40,22,0.25)] border-2 border-[#3B1D0A]">
                {/* Inner stitched warm parchment board — zero explanatory text! */}
                <div className="rounded-[20px] bg-gradient-to-b from-[#FFF9EB] via-[#FFF3D8] to-[#F5E0B5] border-2 border-dashed border-[#D6B178] p-3 relative overflow-hidden">
                  {/* Decorative corner brass studs */}
                  <span className="absolute top-2 left-2 w-2 h-2 rounded-full bg-[#D97706] shadow-inner border border-[#78350F]" />
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#D97706] shadow-inner border border-[#78350F]" />
                  <span className="absolute bottom-2 left-2 w-2 h-2 rounded-full bg-[#D97706] shadow-inner border border-[#78350F]" />
                  <span className="absolute bottom-2 right-2 w-2 h-2 rounded-full bg-[#D97706] shadow-inner border border-[#78350F]" />

                  <div className="grid grid-cols-4 gap-2.5">
                    {DAILY_LOGIN_TIERS.map((tier) => {
                      const isDay7 = tier.day === 7;
                      const isClaimed =
                        tier.day < activeLoginDay ||
                        (alreadyClaimedLoginToday && tier.day === activeLoginDay);
                      const isTodayReady = !alreadyClaimedLoginToday && tier.day === activeLoginDay;
                      return (
                        <button
                          key={tier.day}
                          type="button"
                          disabled={!isTodayReady}
                          onClick={() => {
                            if (isTodayReady) onClaimDailyLogin?.();
                          }}
                          className={`relative rounded-[18px] border-2 overflow-hidden flex ${
                            isDay7
                              ? 'col-span-2 flex-row items-center justify-center gap-3 px-4 py-3 min-h-[112px]'
                              : 'flex-col items-center justify-between px-2 py-2.5 min-h-[112px]'
                          } transition-all ${
                            isTodayReady
                              ? isDay7
                                ? 'bg-gradient-to-br from-[#FFF4B8] via-[#FDE047] to-[#F59E0B] border-[#B45309] shadow-[0_5px_0_#B45309,0_8px_18px_rgba(217,119,6,0.38)] cursor-pointer hover:brightness-105 active:translate-y-0.5 active:shadow-[0_2px_0_#B45309]'
                                : 'bg-gradient-to-b from-[#FFFBEB] via-[#FEF08A] to-[#FBBF24] border-[#B45309] shadow-[0_4px_0_#B45309,0_6px_14px_rgba(217,119,6,0.3)] cursor-pointer hover:brightness-105 active:translate-y-0.5 active:shadow-[0_2px_0_#B45309]'
                              : isClaimed
                                ? 'bg-gradient-to-b from-[#F0F9F2] to-[#DCEFE1] border-[#86C99B] shadow-[0_3px_0_#86C99B] cursor-default'
                                : isDay7
                                  ? 'bg-gradient-to-br from-[#FFF9EB] via-[#FCECC4] to-[#F2D59B] border-[#C99B53] shadow-[0_4px_0_#C99B53] cursor-default'
                                  : 'bg-gradient-to-b from-[#FFFDF8] to-[#F6E6C6] border-[#D8BC8B] shadow-[0_3px_0_#D8BC8B] cursor-default'
                          }`}
                        >
                          {/* Subtle sunburst backdrop inside Day 7 */}
                          {isDay7 && (
                            <div
                              className="pointer-events-none absolute inset-0 opacity-30"
                              style={{
                                background:
                                  'repeating-conic-gradient(from 0deg at 35% 50%, #FFFFFF 0deg 14deg, transparent 14deg 30deg)',
                              }}
                            />
                          )}

                          {/* Ribbon day pill */}
                          <span
                            className={`relative z-10 ${
                              isDay7 ? 'absolute top-2 left-2' : 'self-start'
                            } px-2 py-0.5 rounded-full text-[10px] font-black tracking-wide leading-none shadow-sm ${
                              isTodayReady
                                ? 'bg-[#DC2626] text-white'
                                : isClaimed
                                  ? 'bg-[#16A34A] text-white'
                                  : isDay7
                                    ? 'bg-[#92400E] text-[#FEF08A]'
                                    : 'bg-[#E5CEAA] text-[#6B4423]'
                            }`}
                          >
                            {tier.day}
                          </span>

                          {/* Custom SVG reward art */}
                          <div className="relative z-10 flex items-center justify-center">
                            <LoginCoinArt tier={tier.day} claimed={isClaimed} />
                          </div>

                          {/* Reward numeric pill */}
                          <div
                            className={`relative z-10 flex ${
                              isDay7 ? 'flex-col items-start gap-1' : 'items-center justify-center'
                            }`}
                          >
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-black tabular-nums border ${
                                isDay7 ? 'text-sm px-2.5 py-1' : 'text-[11px]'
                              } ${
                                isClaimed
                                  ? 'bg-[#D1F0DB] border-[#86C99B] text-[#15803D]'
                                  : isTodayReady
                                    ? 'bg-white/90 border-[#B45309]/50 text-[#78350F]'
                                    : 'bg-[#FFFDF7]/90 border-[#D8BC8B] text-[#78350F]'
                              }`}
                            >
                              <Coins className={isDay7 ? 'w-4 h-4 text-[#D97706]' : 'w-3 h-3 text-[#F59E0B]'} />
                              +{tier.coins}
                            </span>
                            {isDay7 && (
                              <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 bg-white/85 border border-[#D97706]/40 text-[#B45309] text-[10px] font-black tabular-nums">
                                <Star className="w-3 h-3 fill-[#FACC15] text-[#D97706]" />
                                +{tier.exp} EXP
                              </span>
                            )}
                          </div>

                          {/* Stamped emerald wax seal when claimed */}
                          {isClaimed && (
                            <div className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#16A34A] border-2 border-[#FFFFFF] shadow-md flex items-center justify-center -rotate-6 z-20">
                              <Check className="w-3.5 h-3.5 text-white stroke-[3.5]" />
                            </div>
                          )}

                          {/* Glowing claimable dot */}
                          {isTodayReady && (
                            <span className="absolute top-2 right-2 w-3 h-3 rounded-full bg-[#EF4444] border-2 border-white shadow animate-pulse z-20" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {screen === 'quests' && (
              <div className="rounded-[26px] bg-gradient-to-b from-[#6B3E26] to-[#4A2816] p-2.5 shadow-[inset_0_2px_6px_rgba(255,220,160,0.22),0_6px_18px_rgba(74,40,22,0.25)] border-2 border-[#3B1D0A]">
                <div className="rounded-[20px] bg-gradient-to-b from-[#FFFBF2] to-[#F6E4C2] border-2 border-dashed border-[#D6B178] p-3 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {DAILY_QUEST_ITEMS.map((q) => {
                      const raw = safeDaily.questProgress[q.id] ?? 0;
                      const progress = Math.min(q.target, raw);
                      const pct = Math.round((progress / q.target) * 100);
                      const isClaimed = safeDaily.claimedQuests.includes(q.id);
                      const isDone = progress >= q.target;
                      return (
                        <div
                          key={q.id}
                          className={`rounded-[18px] border-2 p-2.5 flex items-center gap-2.5 transition-all ${
                            isClaimed
                              ? 'bg-gradient-to-b from-[#EEF9F1] to-[#DCF0E2] border-[#86C99B] shadow-[0_3px_0_#86C99B]'
                              : isDone
                                ? 'bg-gradient-to-b from-[#FFFDF2] to-[#FDE89D] border-[#D97706] shadow-[0_4px_0_#B45309]'
                                : 'bg-gradient-to-b from-[#FFFDF9] to-[#F8ECDA] border-[#DEC49A] shadow-[0_3px_0_#D2B07E]'
                          }`}
                        >
                          {/* Illustrated quest icon badge */}
                          <div
                            className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center shrink-0 shadow-inner ${
                              isClaimed
                                ? 'bg-[#D6F0DD] border-[#86C99B]'
                                : isDone
                                  ? 'bg-[#FEF3C7] border-[#D97706]'
                                  : 'bg-[#F5E6CC] border-[#D8BC8B]'
                            }`}
                          >
                            <QuestIconArt id={q.id} />
                          </div>

                          {/* Label + wooden recessed progress bar + reward chips */}
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-black text-[#4A2816] truncate">
                                {q.label}
                              </span>
                              <span className="text-[11px] font-black text-[#78350F] tabular-nums shrink-0 px-1.5 py-0.5 rounded-md bg-white/75 border border-[#DEC49A]">
                                {progress}/{q.target}
                              </span>
                            </div>

                            <div className="h-2.5 w-full rounded-full bg-[#E3CEAC] border border-[#C9AA79] overflow-hidden shadow-inner">
                              <div
                                className={`h-full rounded-full transition-[width] duration-300 ${
                                  isClaimed || isDone
                                    ? 'bg-gradient-to-r from-[#22C55E] to-[#16A34A]'
                                    : 'bg-gradient-to-r from-[#FBBF24] to-[#EA580C]'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>

                            <div className="flex items-center gap-1.5 text-[10px] font-black tabular-nums">
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-white/85 border border-[#E5C994] text-[#92400E]">
                                <Coins className="w-3 h-3 text-[#F59E0B]" />
                                +{q.coins}
                              </span>
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-white/85 border border-[#F5C58A] text-[#C2410C]">
                                <Star className="w-2.5 h-2.5 fill-[#FACC15] text-[#D97706]" />
                                +{q.exp}
                              </span>
                            </div>
                          </div>

                          {/* Action stamp / claim button */}
                          {isClaimed ? (
                            <span className="w-10 h-10 rounded-2xl bg-[#16A34A] border-2 border-white text-white flex items-center justify-center shrink-0 shadow-sm -rotate-6">
                              <Check className="w-5 h-5 stroke-[3.5]" />
                            </span>
                          ) : isDone ? (
                            <button
                              type="button"
                              onClick={() => onClaimDailyQuest?.(q.id)}
                              className="px-3 h-10 rounded-2xl bg-gradient-to-b from-[#F59E0B] to-[#D97706] border-2 border-[#92400E] text-white text-xs font-black shrink-0 shadow-[0_3px_0_#78350F] active:translate-y-0.5 active:shadow-[0_1px_0_#78350F] hover:brightness-105 transition-all"
                            >
                              Nhận
                            </button>
                          ) : (
                            <span className="w-10 h-10 rounded-2xl bg-[#EFE0C6] border border-[#D4B483] text-[#9C7A54] flex items-center justify-center shrink-0">
                              <Lock className="w-4 h-4" />
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
