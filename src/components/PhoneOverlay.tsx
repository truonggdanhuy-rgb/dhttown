import React, { useEffect, useState } from 'react';
import {
  Backpack,
  BatteryFull,
  BookOpen,
  Check,
  Coins,
  Crown,
  RotateCcw,
  RotateCw,
  Shirt,
  Signal,
  Sparkles,
  User,
  Wifi,
  X,
} from 'lucide-react';
import {
  BAMBOO_ROD_ITEM,
  FISH_CATALOG,
  FISH_TIER_SELL_PRICES,
  FishInventoryMap,
  FishRarity,
} from '../data/fishingCatalog';
import {
  getBambooRodThumbUrl,
  getFishThumbUrl,
} from '../engine/fishSpriteRenderer';
import {
  BACK_OPTIONS,
  BOTTOM_OPTIONS,
  DEFAULT_AVATAR_CONFIG,
  EYE_COLORS,
  EYE_OPTIONS,
  getUnlockedFashionParts,
  HAIR_COLORS,
  HAIR_OPTIONS,
  HAND_OPTIONS,
  HEADWEAR_OPTIONS,
  MASCOT_OPTIONS,
  PREMIUM_SET_IDS,
  PRESET_OPTIONS,
  SET_OPTIONS,
  SHOES_OPTIONS,
  SKIN_TONE_OPTIONS,
  TOP_OPTIONS,
  WARDROBE_CATEGORIES,
} from '../data/catalog';
import {
  AvatarConfig,
  HairStyleId,
  WardrobeCategoryId,
} from '../types/avatar';
import { AvatarCanvas } from './AvatarCanvas';
import { MannequinThumb } from './MannequinThumb';

type PhoneScreen = 'profile' | 'wardrobe' | 'equip' | 'fishbook';

interface PhoneOverlayProps {
  config: AvatarConfig;
  onUpdateConfig: (updater: (prev: AvatarConfig) => AvatarConfig) => void;
  coins: number;
  ownsBambooRod: boolean;
  onToggleBambooRod: () => void;
  fishInventory: FishInventoryMap;
  ownedPresets: string[];
  ownedHairs: HairStyleId[];
  onClose: () => void;
}

const PHONE_TABS: {
  id: PhoneScreen;
  label: string;
  icon: React.ReactNode;
  activeCls: string;
}[] = [
  {
    id: 'profile',
    label: 'Hồ sơ',
    icon: <User className="w-3.5 h-3.5" />,
    activeCls: 'bg-indigo-600 text-white shadow-sm',
  },
  {
    id: 'wardrobe',
    label: 'Trang phục',
    icon: <Shirt className="w-3.5 h-3.5" />,
    activeCls: 'bg-sky-600 text-white shadow-sm',
  },
  {
    id: 'equip',
    label: 'Trang bị',
    icon: <Backpack className="w-3.5 h-3.5" />,
    activeCls: 'bg-teal-600 text-white shadow-sm',
  },
  {
    id: 'fishbook',
    label: 'Sổ cá',
    icon: <BookOpen className="w-3.5 h-3.5" />,
    activeCls: 'bg-cyan-600 text-white shadow-sm',
  },
];

function getCurrentClockText(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export const PhoneOverlay: React.FC<PhoneOverlayProps> = ({
  config,
  onUpdateConfig,
  coins,
  ownsBambooRod,
  onToggleBambooRod,
  fishInventory,
  ownedPresets,
  ownedHairs,
  onClose,
}) => {
  const [screen, setScreen] = useState<PhoneScreen>('profile');
  const [wardrobeCat, setWardrobeCat] = useState<WardrobeCategoryId>('preset');
  const [fishRarityFilter, setFishRarityFilter] = useState<'ALL' | FishRarity>('ALL');
  const [clockText, setClockText] = useState<string>(getCurrentClockText);

  useEffect(() => {
    const id = window.setInterval(() => {
      setClockText(getCurrentClockText());
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  const {
    ownedPresetSet,
    ownedSetIds,
    ownedHairSet,
    ownedHeadwearIds,
    ownedBackIds,
  } = getUnlockedFashionParts(ownedPresets, ownedHairs);

  const currentSetLabel =
    SET_OPTIONS.find((s) => s.id === config.setId)?.label ?? 'Tự phối';
  const currentHairLabel =
    HAIR_OPTIONS.find((h) => h.id === config.hairStyle)?.label ?? 'Mặc định';

  const renderWardrobeGrid = () => {
    if (wardrobeCat === 'preset') {
      const visiblePresets = PRESET_OPTIONS.filter((item) =>
        ownedPresetSet.has(item.id)
      );
      return (
        <div className="space-y-2.5">
          <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
            {visiblePresets.map((item) => {
              const active =
                config.setId === item.apply.setId &&
                (!item.apply.hairStyle ||
                  config.hairStyle === item.apply.hairStyle) &&
                config.headwearId === item.apply.headwearId &&
                config.backId === item.apply.backId;
              const isPremium = item.tier === 'premium';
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
                  className={`flex flex-col items-center rounded-xl border p-1 transition-all ${
                    active
                      ? 'border-sky-600 bg-sky-50 ring-1 ring-sky-500'
                      : isPremium
                        ? 'border-amber-300 bg-amber-50/40 hover:border-amber-400'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="w-full aspect-[6/7] rounded-lg bg-slate-50 relative flex items-center justify-center overflow-hidden">
                    <MannequinThumb patch={item.apply} alt={item.label} />
                    {isPremium && (
                      <span
                        title="Premium"
                        aria-label="Premium"
                        className="absolute top-0.5 left-0.5 w-4 h-4 rounded-md bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-sm"
                      >
                        <Crown className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </div>
                  <span className="mt-1 text-[10px] font-medium text-slate-700 truncate w-full text-center">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] font-medium text-slate-500">
            Ghé <span className="font-bold text-emerald-700">Nhà May Sài Gòn Tân Thời</span> ở Xóm Củi để mua thêm Set đồ (kèm tóc)!
          </p>
        </div>
      );
    }

    if (wardrobeCat === 'skin') {
      return (
        <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
          {SKIN_TONE_OPTIONS.map((item) => {
            const active = config.skinTone === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  onUpdateConfig((prev) => ({ ...prev, skinTone: item.id }))
                }
                className={`group flex flex-col items-center rounded-xl border p-1 transition-all ${
                  active
                    ? 'border-sky-600 bg-sky-50 ring-1 ring-sky-500'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="w-full aspect-[6/7] rounded-lg bg-slate-50 flex items-center justify-center overflow-hidden">
                  <MannequinThumb
                    patch={{ skinTone: item.id }}
                    alt={item.label}
                  />
                </div>
                <span className="mt-1 text-[10px] font-medium text-slate-700 truncate w-full text-center">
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
        <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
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
                className={`flex flex-col items-center rounded-xl border p-1 transition-all ${
                  active
                    ? 'border-sky-600 bg-sky-50 ring-1 ring-sky-500'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="w-full aspect-[6/7] rounded-lg bg-slate-50 flex items-center justify-center overflow-hidden">
                  <MannequinThumb
                    patch={{ headwearId: item.id }}
                    alt={item.label}
                  />
                </div>
                <span className="mt-1 text-[10px] font-medium text-slate-700 truncate w-full text-center">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      );
    }

    if (wardrobeCat === 'hair') {
      const visibleHairs = HAIR_OPTIONS.filter((item) =>
        ownedHairSet.has(item.id)
      );
      return (
        <div className="space-y-2.5">
          <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
            {visibleHairs.map((item) => {
              const active = config.hairStyle === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onUpdateConfig((prev) => ({ ...prev, hairStyle: item.id }))
                  }
                  className={`flex flex-col items-center rounded-xl border p-1 transition-all ${
                    active
                      ? 'border-sky-600 bg-sky-50 ring-1 ring-sky-500'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="w-full aspect-[6/7] rounded-lg bg-slate-50 flex items-center justify-center overflow-hidden">
                    <MannequinThumb
                      patch={{
                        hairStyle: item.id,
                        hairColor: config.hairColor,
                      }}
                      alt={item.label}
                    />
                  </div>
                  <span className="mt-1 text-[10px] font-medium text-slate-700 truncate w-full text-center">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-semibold text-slate-600 mr-1">
              Màu tóc:
            </span>
            {HAIR_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`Màu tóc ${hex}`}
                onClick={() =>
                  onUpdateConfig((prev) => ({ ...prev, hairColor: hex }))
                }
                className={`w-6 h-6 rounded-lg border-2 transition-transform ${
                  config.hairColor === hex
                    ? 'border-sky-600 scale-110'
                    : 'border-slate-300'
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>

          <p className="text-[11px] font-medium text-slate-500">
            Ghé <span className="font-bold text-rose-700">Tiệm Tóc Chị Hai</span> ở Xóm Củi để mua thêm các kiểu tóc lẻ!
          </p>
        </div>
      );
    }

    if (wardrobeCat === 'face') {
      return (
        <div className="space-y-2.5">
          <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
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
                  className={`flex flex-col items-center rounded-xl border p-1 transition-all ${
                    active
                      ? 'border-sky-600 bg-sky-50 ring-1 ring-sky-500'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="w-full aspect-[6/7] rounded-lg bg-slate-50 flex items-center justify-center overflow-hidden">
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
                  <span className="mt-1 text-[10px] font-medium text-slate-700 truncate w-full text-center">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-600">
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
                      ? 'border-sky-600 scale-110'
                      : 'border-slate-300'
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
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border ${
                config.blush
                  ? 'border-pink-400 bg-pink-50 text-pink-800'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              Má hồng
            </button>
          </div>
        </div>
      );
    }

    if (wardrobeCat === 'top') {
      const visibleTops = TOP_OPTIONS.filter(
        (item) => item.id === 'none' || item.id === 'starter_tee'
      );
      return (
        <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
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
                    bottomId: prev.setId !== 'none' ? 'none' : prev.bottomId,
                    setId: 'none',
                  }))
                }
                className={`flex flex-col items-center rounded-xl border p-1 transition-all ${
                  active
                    ? 'border-sky-600 bg-sky-50 ring-1 ring-sky-500'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="w-full aspect-[6/7] rounded-lg bg-slate-50 flex items-center justify-center overflow-hidden">
                  <MannequinThumb patch={{ topId: item.id }} alt={item.label} />
                </div>
                <span className="mt-1 text-[10px] font-medium text-slate-700 truncate w-full text-center">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      );
    }

    if (wardrobeCat === 'bottom') {
      const visibleBottoms = BOTTOM_OPTIONS.filter(
        (item) => item.id === 'none' || item.id === 'starter_shorts'
      );
      return (
        <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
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
                    topId: prev.setId !== 'none' ? 'none' : prev.topId,
                    setId: 'none',
                  }))
                }
                className={`flex flex-col items-center rounded-xl border p-1 transition-all ${
                  active
                    ? 'border-sky-600 bg-sky-50 ring-1 ring-sky-500'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="w-full aspect-[6/7] rounded-lg bg-slate-50 flex items-center justify-center overflow-hidden">
                  <MannequinThumb
                    patch={{ bottomId: item.id }}
                    alt={item.label}
                  />
                </div>
                <span className="mt-1 text-[10px] font-medium text-slate-700 truncate w-full text-center">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      );
    }

    if (wardrobeCat === 'set') {
      const visibleSets = SET_OPTIONS.filter((item) => ownedSetIds.has(item.id));
      return (
        <div className="space-y-2.5">
          <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
            {visibleSets.map((item) => {
              const active = config.setId === item.id;
              const isPremium = PREMIUM_SET_IDS.has(item.id);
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
                  className={`flex flex-col items-center rounded-xl border p-1 transition-all ${
                    active
                      ? 'border-sky-600 bg-sky-50 ring-1 ring-sky-500'
                      : isPremium
                        ? 'border-amber-300 bg-amber-50/40 hover:border-amber-400'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="w-full aspect-[6/7] rounded-lg bg-slate-50 relative flex items-center justify-center overflow-hidden">
                    <MannequinThumb
                      patch={{
                        setId: item.apply.setId,
                        topId: item.apply.topId,
                        bottomId: item.apply.bottomId,
                      }}
                      alt={item.label}
                    />
                    {isPremium && (
                      <span
                        title="Premium"
                        aria-label="Premium"
                        className="absolute top-0.5 left-0.5 w-4 h-4 rounded-md bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-sm"
                      >
                        <Crown className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </div>
                  <span className="mt-1 text-[10px] font-medium text-slate-700 truncate w-full text-center">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] font-medium text-slate-500">
            Mua thêm Set mới tại <span className="font-bold text-emerald-700">Nhà May Sài Gòn Tân Thời</span>.
          </p>
        </div>
      );
    }

    if (wardrobeCat === 'mascot') {
      return (
        <div className="space-y-2.5">
          <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
            {MASCOT_OPTIONS.map((item) => {
              const active = config.mascotId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onUpdateConfig((prev) => ({ ...prev, mascotId: item.id }))
                  }
                  className={`flex flex-col items-center rounded-xl border p-1 transition-all ${
                    active
                      ? 'border-sky-600 bg-sky-50 ring-1 ring-sky-500'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="w-full aspect-[6/7] rounded-lg bg-slate-50 flex items-center justify-center overflow-hidden">
                    <MannequinThumb
                      patch={{ mascotId: item.id }}
                      alt={item.label}
                    />
                  </div>
                  <span className="mt-1 text-[10px] font-medium text-slate-700 truncate w-full text-center">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-500">
            Mascot (trang phục phủ toàn thân) hiện chưa mở.
          </p>
        </div>
      );
    }

    if (wardrobeCat === 'shoes') {
      return (
        <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
          {SHOES_OPTIONS.map((item) => {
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
                className={`flex flex-col items-center rounded-xl border p-1 transition-all ${
                  active
                    ? 'border-sky-600 bg-sky-50 ring-1 ring-sky-500'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="w-full aspect-[6/7] rounded-lg bg-slate-50 flex items-center justify-center overflow-hidden">
                  <MannequinThumb
                    patch={{ shoesId: item.id }}
                    alt={item.label}
                  />
                </div>
                <span className="mt-1 text-[10px] font-medium text-slate-700 truncate w-full text-center">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      );
    }

    if (wardrobeCat === 'hand') {
      return (
        <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
          {HAND_OPTIONS.map((item) => {
            const active = config.handId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  onUpdateConfig((prev) => ({ ...prev, handId: item.id }))
                }
                className={`flex flex-col items-center rounded-xl border p-1 transition-all ${
                  active
                    ? 'border-sky-600 bg-sky-50 ring-1 ring-sky-500'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="w-full aspect-[6/7] rounded-lg bg-slate-50 flex items-center justify-center overflow-hidden">
                  <MannequinThumb
                    patch={{ handId: item.id }}
                    alt={item.label}
                  />
                </div>
                <span className="mt-1 text-[10px] font-medium text-slate-700 truncate w-full text-center">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      );
    }

    const visibleBacks = BACK_OPTIONS.filter((item) => ownedBackIds.has(item.id));
    return (
      <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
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
              className={`flex flex-col items-center rounded-xl border p-1 transition-all ${
                active
                  ? 'border-sky-600 bg-sky-50 ring-1 ring-sky-500'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="w-full aspect-[6/7] rounded-lg bg-slate-50 flex items-center justify-center overflow-hidden">
                <MannequinThumb
                  patch={{
                    backId: item.id,
                    view: item.id === 'none' ? 'front' : 'back',
                  }}
                  alt={item.label}
                />
              </div>
              <span className="mt-1 text-[10px] font-medium text-slate-700 truncate w-full text-center">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    );
  };

  const totalCaughtCount = FISH_CATALOG.reduce(
    (sum, f) => sum + (fishInventory[f.id] ?? 0),
    0
  );
  const ownedFishSpeciesCount = FISH_CATALOG.filter(
    (f) => (fishInventory[f.id] ?? 0) > 0
  ).length;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 backdrop-blur-[3px] p-2 sm:p-4"
      onClick={onClose}
    >
      {/* Sleek Landscape Smartphone Chassis */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[min(95vw,880px)] h-[min(92dvh,550px)] rounded-[32px] bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 p-2 sm:p-2.5 shadow-[0_24px_60px_rgba(15,23,42,0.6)] border border-slate-700/80 flex flex-col"
      >
        <div className="flex-1 rounded-[24px] bg-[#F6F8FC] overflow-hidden flex flex-col border border-slate-800/40">
          {/* 1. Slim Top Bezel Status Bar */}
          <div className="h-6 shrink-0 px-4 bg-slate-950 text-white flex items-center justify-between text-[11px] font-semibold">
            <span className="font-mono-num tracking-tight text-slate-200">
              {clockText}
            </span>
            <div className="w-16 h-3 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-end px-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
            </div>
            <div className="flex items-center gap-2 text-slate-200">
              <Signal className="w-3.5 h-3.5" />
              <Wifi className="w-3.5 h-3.5" />
              <BatteryFull className="w-4 h-4 text-emerald-400" />
            </div>
          </div>

          {/* 2. Intuitive Top Navigation Bar: Character Portrait + Name + 4 Direct Apps (Profile first, no Back Arrow) */}
          <div className="shrink-0 px-3 sm:px-4 py-2 bg-gradient-to-r from-white via-[#F9FBFF] to-[#FFFDF8] border-b border-slate-200/90 flex items-center justify-between gap-2.5">
            {/* Character Portrait + Name */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-b from-sky-100 to-amber-50 border border-sky-200/90 shadow-inner flex items-start justify-center overflow-hidden shrink-0">
                <AvatarCanvas
                  config={config}
                  scale={0.44}
                  action="idle"
                  className="-mt-2.5"
                />
              </div>

              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold text-slate-900 truncate leading-tight">
                  {config.name || 'Nhân vật'}
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 text-[10px] font-bold text-amber-700 tabular-nums">
                  <Coins className="w-3 h-3 text-amber-500 shrink-0" />
                  <span>{coins.toLocaleString()} Xu</span>
                </div>
              </div>
            </div>

            {/* Direct App Tabs (Profile First) */}
            <nav
              aria-label="Menu điện thoại"
              className="flex items-center gap-1 bg-slate-100/90 p-1 rounded-2xl border border-slate-200/80 overflow-x-auto"
            >
              {PHONE_TABS.map((tab) => {
                const active = screen === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setScreen(tab.id)}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap transition-all ${
                      active
                        ? tab.activeCls
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/75'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Quick Rotate + Close */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() =>
                  onUpdateConfig((prev) => ({
                    ...prev,
                    view: prev.view === 'front' ? 'back' : 'front',
                  }))
                }
                title="Xoay trước / sau"
                aria-label="Xoay trước sau"
                className="w-8 h-8 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 flex items-center justify-center transition-colors"
              >
                <RotateCw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng điện thoại"
                className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 border border-slate-200 text-slate-700 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 3. Main Phone Screen Content */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4">
            {screen === 'profile' && (
              <div className="max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-stretch">
                {/* Left Showcase Card */}
                <div className="sm:col-span-5 rounded-2xl border border-slate-200/90 bg-gradient-to-b from-sky-50/90 via-white to-amber-50/70 p-3 flex flex-col items-center justify-between shadow-sm">
                  <div className="w-full flex items-center justify-between">
                    <span className="text-[11px] font-extrabold text-indigo-900 bg-indigo-50 border border-indigo-200/80 px-2.5 py-0.5 rounded-lg">
                      {config.view === 'front' ? 'Mặt trước' : 'Mặt sau'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          view: prev.view === 'front' ? 'back' : 'front',
                        }))
                      }
                      className="px-2 py-1 rounded-lg bg-white hover:bg-amber-50 border border-slate-200 text-[11px] font-bold text-slate-700 inline-flex items-center gap-1 transition-colors"
                    >
                      <RotateCw className="w-3 h-3 text-amber-600" />
                      <span>Xoay</span>
                    </button>
                  </div>

                  <div className="my-1 flex items-center justify-center">
                    <AvatarCanvas
                      config={config}
                      scale={1.45}
                      action="idle"
                    />
                  </div>

                  <div className="w-full text-center pt-1.5 border-t border-slate-200/70">
                    <div className="text-sm font-extrabold text-slate-900 truncate">
                      {config.name || 'Nhân vật'}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500 truncate mt-0.5">
                      {currentSetLabel}
                    </div>
                  </div>
                </div>

                {/* Right Info & Controls */}
                <div className="sm:col-span-7 flex flex-col justify-between gap-3">
                  <div className="rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-sm space-y-3">
                    <div>
                      <label
                        htmlFor="char-name-input"
                        className="block text-xs font-extrabold text-slate-700 mb-1.5"
                      >
                        Tên nhân vật
                      </label>
                      <input
                        id="char-name-input"
                        type="text"
                        maxLength={24}
                        value={config.name}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        placeholder="Nhập tên nhân vật..."
                        className="w-full px-3.5 py-2 text-sm font-semibold rounded-xl border border-slate-300 bg-slate-50/50 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-2.5">
                        <div className="text-[10px] font-bold text-slate-500">
                          Trang phục đang mặc
                        </div>
                        <div className="text-xs font-extrabold text-slate-900 truncate mt-0.5">
                          {currentSetLabel}
                        </div>
                      </div>
                      <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-2.5">
                        <div className="text-[10px] font-bold text-slate-500">
                          Kiểu tóc hiện tại
                        </div>
                        <div className="text-xs font-extrabold text-slate-900 truncate mt-0.5">
                          {currentHairLabel}
                        </div>
                      </div>
                      <div className="rounded-xl bg-sky-50/60 border border-sky-200/70 p-2.5">
                        <div className="text-[10px] font-bold text-sky-700">
                          Bộ sưu tập tủ đồ
                        </div>
                        <div className="text-xs font-extrabold text-sky-950 mt-0.5 tabular-nums">
                          {ownedPresetSet.size} Set · {ownedHairSet.size} Tóc
                        </div>
                      </div>
                      <div className="rounded-xl bg-cyan-50/60 border border-cyan-200/70 p-2.5">
                        <div className="text-[10px] font-bold text-cyan-700">
                          Kho cá & Câu cá
                        </div>
                        <div className="text-xs font-extrabold text-cyan-950 mt-0.5 tabular-nums">
                          {ownedFishSpeciesCount}/{FISH_CATALOG.length} loài · {totalCaughtCount} con
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200/90 bg-white p-3 shadow-sm flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-500">
                      Đặt lại ngoại hình về bộ mặc định ban đầu
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateConfig(() => DEFAULT_AVATAR_CONFIG)
                      }
                      className="px-3 py-2 text-xs font-bold rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 inline-flex items-center gap-1.5 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Khôi phục Dạ Tiệc Mùa Đông</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {screen === 'wardrobe' && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {WARDROBE_CATEGORIES.map((cat) => {
                    const active = wardrobeCat === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setWardrobeCat(cat.id)}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-colors ${
                          active
                            ? 'bg-sky-600 border-sky-600 text-white shadow-sm'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>

                {renderWardrobeGrid()}
              </div>
            )}

            {screen === 'equip' && (
              <div className="space-y-3.5 max-w-2xl mx-auto">
                <div className="rounded-2xl border-2 border-teal-200 bg-gradient-to-br from-teal-50/70 via-white to-amber-50/60 p-3.5 sm:p-4 flex flex-col sm:flex-row items-center gap-4 shadow-sm">
                  <div className="w-20 h-20 rounded-2xl bg-[#FFF7DF] border border-amber-200 flex items-center justify-center p-2 shrink-0">
                    <img
                      src={getBambooRodThumbUrl()}
                      alt={BAMBOO_ROD_ITEM.name}
                      className="w-full h-full object-contain [image-rendering:pixelated]"
                    />
                  </div>
                  <div className="flex-1 min-w-0 text-center sm:text-left">
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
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
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-bold">
                          Chưa mua
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Cần câu là đồ cầm tay — khi cầm cần câu sẽ tạm ẩn đồ cầm tay hiện có.
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                      {ownsBambooRod ? (
                        <button
                          type="button"
                          onClick={onToggleBambooRod}
                          className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-extrabold transition-transform active:scale-95 ${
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
                        <span className="text-xs font-bold text-amber-800 bg-amber-100 px-3 py-1.5 rounded-xl">
                          Ghé Quầy Cần Câu bên sông Xóm Củi để mua ({BAMBOO_ROD_ITEM.price} Xu)
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-3">
                  <div className="text-xs font-bold text-slate-700 mb-2">
                    Đồ cầm tay khác
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {HAND_OPTIONS.map((item) => {
                      const active = config.handId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              handId: item.id,
                            }))
                          }
                          className={`flex flex-col items-center rounded-xl border p-1.5 transition-all ${
                            active
                              ? 'border-sky-600 bg-sky-50 ring-1 ring-sky-500'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div className="w-full aspect-[6/7] rounded-lg bg-slate-50 flex items-center justify-center overflow-hidden">
                            <MannequinThumb
                              patch={{ handId: item.id }}
                              alt={item.label}
                            />
                          </div>
                          <span className="mt-1 text-[10px] font-medium text-slate-700 truncate w-full text-center">
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {screen === 'fishbook' && (() => {
              const filteredFish =
                fishRarityFilter === 'ALL'
                  ? FISH_CATALOG
                  : FISH_CATALOG.filter((f) => f.rarity === fishRarityFilter);

              return (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl border border-cyan-200 px-3.5 py-2.5">
                    <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                      Sổ Cá ({FISH_CATALOG.length} loài)
                    </div>
                    <div className="text-xs font-bold text-cyan-800 tabular-nums">
                      Trong túi:{' '}
                      <span className="font-extrabold text-cyan-950">
                        {totalCaughtCount} con
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'ALL', label: `Tất cả (${FISH_CATALOG.length})` },
                        { id: 'common', label: `Thường (${FISH_TIER_SELL_PRICES.common} Xu)` },
                        { id: 'medium', label: `Trung (${FISH_TIER_SELL_PRICES.medium} Xu)` },
                        { id: 'rare', label: `Hiếm (${FISH_TIER_SELL_PRICES.rare} Xu)` },
                      ] as const
                    ).map((tabItem) => (
                      <button
                        key={tabItem.id}
                        type="button"
                        onClick={() => setFishRarityFilter(tabItem.id)}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold border transition-colors ${
                          fishRarityFilter === tabItem.id
                            ? tabItem.id === 'rare'
                              ? 'bg-amber-500 border-amber-600 text-white'
                              : tabItem.id === 'medium'
                                ? 'bg-sky-600 border-sky-700 text-white'
                                : 'bg-cyan-700 border-cyan-800 text-white'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {tabItem.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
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
                          className={`rounded-2xl border-2 p-2.5 flex flex-col ${
                            fish.rarity === 'rare'
                              ? 'border-amber-300 bg-gradient-to-b from-amber-50/70 to-white'
                              : 'border-slate-200 bg-white'
                          }`}
                        >
                          <div className="h-20 rounded-xl bg-sky-50/90 border border-sky-200 relative flex items-center justify-center overflow-hidden">
                            <img
                              src={thumb}
                              alt={fish.name}
                              className="max-w-[82%] max-h-[82%] object-contain [image-rendering:pixelated]"
                            />
                            <span
                              className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold inline-flex items-center gap-0.5 ${badgeCls}`}
                            >
                              {fish.rarity === 'rare' && (
                                <Sparkles className="w-2.5 h-2.5" />
                              )}
                              {fish.rarityLabel}
                            </span>
                            <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-slate-900/80 text-white text-[10px] font-bold tabular-nums">
                              x{count}
                            </span>
                          </div>

                          <div className="mt-2 flex items-center justify-between gap-1">
                            <span className="text-xs font-extrabold text-slate-900 truncate">
                              {fish.name}
                            </span>
                          </div>
                          <div className="mt-0.5 flex items-center justify-between text-[11px] font-semibold text-slate-500 tabular-nums">
                            <span className="truncate">{fish.habitat}</span>
                            <span className="text-amber-700 font-extrabold shrink-0 inline-flex items-center gap-0.5">
                              <Coins className="w-3 h-3 text-amber-500" />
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
          </div>
        </div>
      </div>
    </div>
  );
};
