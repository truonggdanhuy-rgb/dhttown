import React, { useEffect, useMemo, useState } from 'react';
import { renderMannequinPreview } from '../engine/base2Renderer';
import { subscribePackLoaded, loadMountManifest, loadPackManifest } from '../engine/packLoader';
import { AvatarConfig, BackId, HandId, HeadwearId, HairStyleId, BottomId, SetId, TopId } from '../types/avatar';
import { Check, Coins, Gift, ShoppingBag, Sparkles, X, Bike, Lock, Zap, Scissors, Crown, Shirt } from 'lucide-react';
import { TOY_SHOP_CATALOG, ToyShopCategory, ToyShopItem, FIXED_COLOR_HAIR_IDS, getAllHairSalonItems, HAIR_COLORS, HairSalonItem, BoutiqueSingleBottomItem, BoutiqueSingleTopItem, CASUAL_BOTTOM_CATALOG, CASUAL_TOP_CATALOG, FashionSetBundle, getAllFashionSetBundles } from '../data/catalog';
import { getAllMountSlots, LiveMountId } from '../data/activityCatalogs';
import { getMountThumbUrl } from '../engine/mountRenderer';

// ===== MERGED FROM: src/components/MannequinThumb.tsx =====
interface MannequinThumbProps {
  patch: Partial<AvatarConfig>;
  alt: string;
  className?: string;
}

export const MannequinThumb: React.FC<MannequinThumbProps> = ({
  patch,
  alt,
  className = '',
}) => {
  const [packRev, setPackRev] = useState(0);

  useEffect(() => {
    return subscribePackLoaded(() => {
      setPackRev((v) => v + 1);
    });
  }, []);

  const src = useMemo(() => renderMannequinPreview(patch), [patch, packRev]);

  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      className={`pixelated block w-full h-full object-contain select-none ${className}`}
    />
  );
};

// ===== MERGED FROM: src/components/ToyShopModal.tsx =====
interface ToyShopModalProps {
  coins: number;
  ownedHands: HandId[];
  ownedBacks: BackId[];
  ownedHeadwear: HeadwearId[];
  currentHandId: HandId;
  currentBackId: BackId;
  currentHeadwearId: HeadwearId;
  onBuyAccessory: (item: ToyShopItem) => void;
  onEquipAccessory: (item: ToyShopItem) => void;
  onClose: () => void;
}

type ToyShopTab = 'all' | ToyShopCategory;

const CATEGORY_META: Record<
  ToyShopCategory,
  { badge: string; heading: string; badgeCls: string }
> = {
  hand: {
    badge: 'Tay',
    heading: 'Phụ kiện cầm tay',
    badgeCls: 'bg-sky-600/90 text-white',
  },
  back: {
    badge: 'Lưng',
    heading: 'Phụ kiện lưng',
    badgeCls: 'bg-violet-600/90 text-white',
  },
  headwear: {
    badge: 'Đầu',
    heading: 'Phụ kiện đội đầu',
    badgeCls: 'bg-amber-600/90 text-white',
  },
};

export const ToyShopModal: React.FC<ToyShopModalProps> = ({
  coins,
  ownedHands,
  ownedBacks,
  ownedHeadwear,
  currentHandId,
  currentBackId,
  currentHeadwearId,
  onBuyAccessory,
  onEquipAccessory,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<ToyShopTab>('all');

  const ownedHandSet = new Set(ownedHands);
  const ownedBackSet = new Set(ownedBacks);
  const ownedHeadSet = new Set(ownedHeadwear);

  const townToyItems = [
    ...TOY_SHOP_CATALOG.filter(
      (i) => i.shop !== 'sanrio' && i.shop !== 'naruto'
    ),
  ].reverse();
  const handItems = townToyItems.filter((i) => i.category === 'hand');
  const backItems = townToyItems.filter((i) => i.category === 'back');
  const headItems = townToyItems.filter((i) => i.category === 'headwear');

  const checkOwned = (item: ToyShopItem): boolean => {
    if (item.category === 'hand') return ownedHandSet.has(item.itemId as HandId);
    if (item.category === 'back') return ownedBackSet.has(item.itemId as BackId);
    return ownedHeadSet.has(item.itemId as HeadwearId);
  };

  const checkEquipped = (item: ToyShopItem): boolean => {
    if (item.category === 'hand') return currentHandId === item.itemId;
    if (item.category === 'back') return currentBackId === item.itemId;
    return currentHeadwearId === item.itemId;
  };

  const renderCard = (item: ToyShopItem) => {
    const isOwned = checkOwned(item);
    const isEquipped = isOwned && checkEquipped(item);
    const canAfford = coins >= item.price;
    const meta = CATEGORY_META[item.category];

    const isScarf =
      item.itemId === 'winter_scarf' ||
      item.itemId === 'blue_scarf' ||
      item.itemId === 'knit_scarf';
    const thumbPatch =
      item.category === 'hand'
        ? { handId: item.itemId as HandId }
        : item.category === 'back'
          ? { backId: item.itemId as BackId, view: (isScarf ? 'front' : 'back') as 'front' | 'back' }
          : { headwearId: item.itemId as HeadwearId };

    return (
      <div
        key={item.id}
        className={`flex flex-col rounded-2xl border-2 p-1.5 transition-all ${
          isEquipped
            ? 'border-emerald-600 bg-emerald-50/80 shadow-md'
            : isOwned
              ? 'border-sky-300 bg-sky-50/35 shadow-sm'
              : 'border-sky-200/80 bg-white shadow-sm'
        }`}
      >
        <div className="w-full aspect-[5/6] rounded-xl border bg-[#FAF6EA] border-amber-100 relative flex items-center justify-center overflow-hidden">
          <MannequinThumb
            patch={thumbPatch}
            alt={item.label}
            className="w-full h-full object-contain"
          />
          <span
            className={`absolute top-1 left-1 px-1.5 py-0.5 rounded-md text-[8px] font-extrabold leading-none shadow-sm ${meta.badgeCls}`}
          >
            {meta.badge}
          </span>
          {isOwned && (
            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm">
              <Check className="w-2.5 h-2.5" />
            </span>
          )}
        </div>

        <p
          title={item.label}
          className="mt-1.5 mb-1.5 text-[10px] sm:text-[11px] leading-[1.2] font-extrabold text-slate-900 line-clamp-2 min-h-[26px] text-center"
        >
          {item.label}
        </p>

        {isOwned ? (
          <button
            type="button"
            disabled={isEquipped}
            onClick={() => onEquipAccessory(item)}
            className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-transform active:scale-95 ${
              isEquipped
                ? 'bg-emerald-600 text-white cursor-default'
                : 'bg-sky-600 hover:bg-sky-700 text-white shadow-sm'
            }`}
          >
            <Check className="w-3 h-3 shrink-0" />
            <span>{isEquipped ? 'Đang đeo' : 'Đeo ngay'}</span>
          </button>
        ) : (
          <button
            type="button"
            disabled={!canAfford}
            onClick={() => onBuyAccessory(item)}
            className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap tabular-nums transition-transform active:scale-95 ${
              canAfford
                ? 'bg-[#23425E] hover:bg-[#193047] text-white shadow-sm'
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            <ShoppingBag className="w-3 h-3 shrink-0" />
            <span>{item.price.toLocaleString()} Xu</span>
          </button>
        )}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[94vw] sm:max-w-5xl max-h-[88dvh] rounded-3xl border-4 border-[#1A334B] bg-[#FFFDF7] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-[#23425E] to-[#1A334B] text-white border-b-2 border-[#112233]">
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-amber-300/20 border border-amber-200/40 flex items-center justify-center shrink-0">
              <Gift className="w-3.5 h-3.5 text-[#FEF08A]" />
            </div>
            <h2 className="text-[11px] sm:text-xs font-extrabold leading-tight text-[#FEF08A] truncate">
              Đồ Chơi &amp; Phụ Kiện
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-black/25 border border-amber-200/40 text-amber-100 font-bold text-xs sm:text-sm tabular-nums">
              <Coins className="w-3.5 h-3.5 text-yellow-300" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng cửa hàng đồ chơi & phụ kiện"
              onClick={onClose}
              className="w-6 h-6 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="px-4 py-2 bg-[#EEF5FA] border-b border-sky-200/80 flex items-center gap-2 overflow-x-auto">
          {(
            [
              { id: 'all', label: `Tất cả (${townToyItems.length})` },
              { id: 'hand', label: `Phụ kiện tay (${handItems.length})` },
              { id: 'back', label: `Phụ kiện lưng (${backItems.length})` },
              { id: 'headwear', label: `Phụ kiện đầu (${headItems.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all border inline-flex items-center gap-1.5 ${
                activeTab === tab.id
                  ? 'bg-[#23425E] text-[#FEF08A] border-[#152738] shadow-sm'
                  : 'bg-white text-slate-800 border-sky-200 hover:bg-sky-50'
              }`}
            >
              {tab.id === 'all' && <Sparkles className="w-3.5 h-3.5" />}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content Grid (6 items per row) */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-5">
          {(activeTab === 'all' || activeTab === 'hand') && (
            <section>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs sm:text-sm font-extrabold text-sky-950">
                  Phụ kiện tay · Đồ chơi cầm tay Pixel HD
                </h3>
                <span className="text-[11px] font-semibold text-sky-700">
                  {handItems.length} món
                </span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {handItems.map(renderCard)}
              </div>
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'back') && (
            <section className="pt-1 border-t border-sky-200/70 first:border-t-0 first:pt-0">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs sm:text-sm font-extrabold text-violet-950">
                  Phụ kiện lưng · Cánh, Áo choàng &amp; Balo
                </h3>
                <span className="text-[11px] font-semibold text-violet-700">
                  {backItems.length} món
                </span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {backItems.map(renderCard)}
              </div>
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'headwear') && (
            <section className="pt-1 border-t border-sky-200/70 first:border-t-0 first:pt-0">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs sm:text-sm font-extrabold text-amber-950">
                  Phụ kiện đầu · Mũ, Bờm &amp; Vương miện
                </h3>
                <span className="text-[11px] font-semibold text-amber-700">
                  {headItems.length} món
                </span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {headItems.map(renderCard)}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

// ===== MERGED FROM: src/components/ShowroomModal.tsx =====
interface ShowroomModalProps {
  coins: number;
  ownedMounts: LiveMountId[];
  equippedMountId: LiveMountId | null;
  onBuyMount: (id: LiveMountId) => void;
  onToggleEquipMount: (id: LiveMountId) => void;
  onClose: () => void;
}

export const ShowroomModal: React.FC<ShowroomModalProps> = ({
  coins,
  ownedMounts,
  equippedMountId,
  onBuyMount,
  onToggleEquipMount,
  onClose,
}) => {
  const [, setPackRev] = useState(0);
  useEffect(() => {
    void loadMountManifest();
    return subscribePackLoaded(() => setPackRev((v) => v + 1));
  }, []);

  const allSlots = getAllMountSlots();
  const orderedMountSlots = [
    ...allSlots.filter((m) => !m.comingSoon).reverse(),
    ...allSlots.filter((m) => m.comingSoon),
  ];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[97vw] xl:max-w-[1320px] rounded-3xl border-4 border-[#134E4A] bg-[#F8FAFC] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Compact Header */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-[#0F766E] via-[#115E59] to-[#1E3A5F] text-white border-b-2 border-[#0F172A]">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-amber-300/20 border border-amber-200/45 flex items-center justify-center shrink-0">
              <Bike className="w-3.5 h-3.5 text-amber-300" />
            </div>
            <h2 className="text-[11px] sm:text-xs font-extrabold tracking-wide text-amber-100 truncate">
              SHOWROOM · THÚ CƯỠI
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-black/30 border border-amber-200/35 text-amber-100 font-bold text-xs tabular-nums">
              <Coins className="w-3.5 h-3.5 text-yellow-300" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng Showroom"
              onClick={onClose}
              className="w-6 h-6 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Scrollable Grid of Mount Cards */}
        <div className="p-2.5 sm:p-4 overflow-x-auto overflow-y-auto max-h-[78vh]">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-2.5">
            {orderedMountSlots.map((slot) => {
              const liveId = slot.mountId;
              const isOwned = liveId ? ownedMounts.includes(liveId) : false;
              const isEquipped = liveId ? equippedMountId === liveId : false;
              const canAfford = coins >= slot.priceCoins;
              const isSPlusPlus = slot.rank === 'S++';
              const isSPlus = slot.rank === 'S+';
              const isS = slot.rank === 'S';

              return (
                <div
                  key={slot.id}
                  className={`rounded-2xl border-2 p-2 sm:p-2.5 flex flex-col justify-between transition-all ${
                    slot.comingSoon
                      ? 'border-slate-200 bg-slate-50/80 opacity-75'
                      : isEquipped
                        ? isSPlusPlus
                          ? 'border-indigo-500 bg-gradient-to-b from-indigo-50/85 via-cyan-50/70 to-white shadow-md'
                          : isSPlus
                            ? 'border-amber-500 bg-amber-50/75 shadow-md'
                            : 'border-cyan-500 bg-cyan-50/60 shadow-md'
                        : isOwned
                          ? 'border-emerald-400 bg-emerald-50/40'
                          : isSPlusPlus
                            ? 'border-cyan-400 bg-gradient-to-b from-indigo-50 via-cyan-50/70 to-white hover:border-indigo-500 shadow-md'
                            : isSPlus
                              ? 'border-amber-400 bg-gradient-to-b from-amber-50/70 to-white hover:border-amber-500 shadow-sm'
                              : isS
                                ? 'border-sky-300 bg-white hover:border-cyan-500 shadow-sm'
                                : 'border-slate-200 bg-white hover:border-teal-400 shadow-sm'
                  }`}
                >
                  <div>
                    {/* Visual Preview Box */}
                    <div
                      className={`relative aspect-[4/3] rounded-xl border flex items-center justify-center p-1.5 overflow-hidden ${
                        slot.comingSoon
                          ? 'bg-slate-100 border-slate-200'
                          : slot.id === 'crystal_flower'
                            ? 'bg-gradient-to-b from-[#090D2B] via-[#1E1B4B] to-[#312E81] border-cyan-300'
                            : slot.id === 'lung_nguyet_toa'
                              ? 'bg-gradient-to-b from-[#041E19] via-[#0B3B35] to-[#134E4A] border-amber-300'
                              : slot.id === 'cuu_kiem_hoang_kim'
                                ? 'bg-gradient-to-b from-[#1E1038] via-[#4C1D95] to-[#78350F] border-amber-400'
                                : slot.id === 'spring_broom'
                                  ? 'bg-gradient-to-b from-[#4C1D95] via-[#9D174D] to-[#FCE7F3] border-pink-300'
                                  : slot.id === 'dandelion_mount'
                                    ? 'bg-gradient-to-b from-[#1D4ED8] via-[#38BDF8] to-[#E0F2FE] border-sky-300'
                                    : isS
                                      ? 'bg-gradient-to-b from-slate-900 via-[#0F172A] to-[#082F49] border-cyan-500/40'
                                      : 'bg-gradient-to-b from-rose-50 via-white to-slate-100 border-rose-200/80'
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
                        } ${slot.comingSoon ? 'opacity-55 grayscale' : ''}`}
                      />
                      <span
                        className={`absolute top-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-black leading-none ${
                          isSPlusPlus
                            ? 'bg-gradient-to-r from-cyan-300 via-fuchsia-200 to-indigo-400 text-slate-950 shadow-sm'
                            : isSPlus
                              ? 'bg-gradient-to-r from-amber-300 via-yellow-400 to-orange-500 text-slate-950 shadow-sm'
                              : isS
                                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
                                : 'bg-gradient-to-r from-rose-500 to-orange-500 text-white'
                        }`}
                      >
                        {slot.rank}
                      </span>
                      {slot.comingSoon && (
                        <Lock className="absolute top-1.5 right-1.5 w-3 h-3 text-slate-400" />
                      )}
                    </div>

                    {/* Concise Name + Speed */}
                    <h3 className="mt-2 text-[11px] sm:text-xs font-extrabold text-slate-900 text-center leading-[1.2] line-clamp-2 min-h-[26px] flex items-center justify-center">
                      {slot.name}
                    </h3>
                    <div
                      className={`mt-0.5 text-[10px] font-bold text-center flex items-center justify-center gap-0.5 whitespace-nowrap ${
                        slot.comingSoon
                          ? 'text-slate-400'
                          : isSPlusPlus
                            ? 'text-indigo-700'
                            : isSPlus
                              ? 'text-amber-600'
                              : isS
                                ? 'text-cyan-700'
                                : 'text-rose-600'
                      }`}
                    >
                      {!slot.comingSoon && <Zap className="w-3 h-3 shrink-0" />}
                      <span>{slot.speedBonusLabel}</span>
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="mt-2">
                    {slot.comingSoon || !liveId ? (
                      <button
                        type="button"
                        disabled
                        className="w-full min-h-[30px] px-1.5 py-1 rounded-xl bg-slate-200/80 text-slate-500 text-[10px] font-extrabold whitespace-nowrap cursor-not-allowed"
                      >
                        Sắp mở
                      </button>
                    ) : isOwned ? (
                      <button
                        type="button"
                        onClick={() => onToggleEquipMount(liveId)}
                        className={`w-full min-h-[30px] px-1.5 py-1 rounded-xl text-[10px] sm:text-[11px] font-extrabold whitespace-nowrap transition-transform active:scale-95 ${
                          isEquipped
                            ? 'bg-amber-500 hover:bg-amber-600 text-white'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        {isEquipped ? 'Đang cưỡi' : 'Trang bị'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onBuyMount(liveId)}
                        className={`w-full min-h-[30px] px-1.5 py-1 rounded-xl text-[10px] sm:text-[11px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-transform active:scale-95 tabular-nums ${
                          canAfford
                            ? isSPlus
                              ? 'bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-sm'
                              : isS
                                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-sm'
                                : 'bg-[#0F766E] hover:bg-[#0D9488] text-white shadow-sm'
                            : 'bg-slate-200 hover:bg-slate-300 text-slate-600'
                        }`}
                      >
                        <Coins className={`w-3 h-3 shrink-0 ${canAfford && isSPlus ? 'text-amber-900' : 'text-yellow-300'}`} />
                        <span>{slot.priceCoins.toLocaleString()} Xu</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// ===== MERGED FROM: src/components/HairSalonModal.tsx =====
interface HairSalonModalProps {
  coins: number;
  ownedHairs: HairStyleId[];
  currentHairStyle: HairStyleId;
  currentHairColor: string;
  onChangeHairColor: (hex: string) => void;
  onBuyHair: (item: HairSalonItem) => void;
  onEquipHair: (hairId: HairStyleId) => void;
  onClose: () => void;
}

export const HairSalonModal: React.FC<HairSalonModalProps> = ({
  coins,
  ownedHairs,
  currentHairStyle,
  currentHairColor,
  onChangeHairColor,
  onBuyHair,
  onEquipHair,
  onClose,
}) => {
  const [genderFilter, setGenderFilter] = useState<
    'all' | 'male' | 'female' | 'unisex'
  >('all');
  const [previewColor, setPreviewColor] = useState<string>(currentHairColor);
  const [, setPackRev] = useState(0);

  useEffect(() => {
    void loadPackManifest();
    return subscribePackLoaded(() => setPackRev((v) => v + 1));
  }, []);

  const allHairs = [
    ...getAllHairSalonItems().filter(
      (h) => h.shop !== 'naruto' && h.shop !== 'sanrio'
    ),
  ].reverse();
  const ownedSet = new Set<HairStyleId>(ownedHairs);
  const visibleHairs =
    genderFilter === 'all'
      ? allHairs
      : allHairs.filter((h) => h.gender === genderFilter);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[94vw] sm:max-w-5xl max-h-[88dvh] rounded-3xl border-4 border-[#5C2220] bg-[#FFFDF9] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-[#9E423D] to-[#7A2D29] text-white border-b-2 border-[#471815]">
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-white/15 border border-rose-200/40 flex items-center justify-center shrink-0">
              <Scissors className="w-3.5 h-3.5 text-[#FCEFD0]" />
            </div>
            <h2 className="text-[11px] sm:text-xs font-extrabold leading-tight text-[#FCEFD0] truncate">
              Tiệm Tóc Chị Hai
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-black/25 border border-amber-200/40 text-amber-100 font-bold text-xs sm:text-sm tabular-nums">
              <Coins className="w-3.5 h-3.5 text-yellow-300" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng tiệm tóc"
              onClick={onClose}
              className="w-6 h-6 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Gender Tabs + Hair Color Bar */}
        <div className="px-3 py-1.5 bg-[#FAF2EC] border-b border-rose-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(
              [
                { id: 'all', label: `Tất cả (${allHairs.length})` },
                {
                  id: 'male',
                  label: `Tóc Nam (${allHairs.filter((h) => h.gender === 'male').length})`,
                },
                {
                  id: 'female',
                  label: `Tóc Nữ (${allHairs.filter((h) => h.gender === 'female').length})`,
                },
                {
                  id: 'unisex',
                  label: `Unisex (${allHairs.filter((h) => h.gender === 'unisex').length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setGenderFilter(tab.id)}
                className={`px-2 py-0.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all border ${
                  genderFilter === tab.id
                    ? 'bg-[#8A3B36] text-[#FCEFD0] border-[#471815] shadow-sm'
                    : 'bg-white text-rose-950 border-rose-200 hover:bg-rose-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <span className="text-[11px] font-bold text-rose-950 mr-1">
              Màu tóc:
            </span>
            {HAIR_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`Chọn màu tóc ${hex}`}
                onClick={() => {
                  setPreviewColor(hex);
                  onChangeHairColor(hex);
                }}
                className={`w-5 h-5 rounded-md border-2 transition-transform ${
                  previewColor === hex
                    ? 'border-rose-700 scale-110'
                    : 'border-slate-300'
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>

        {/* 6 Items Per Row Hairstyles Grid */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          <div className="grid grid-cols-6 gap-2">
            {visibleHairs.map((item) => {
              const isOwned = ownedSet.has(item.id);
              const isEquipped = isOwned && currentHairStyle === item.id;
              const canAfford = coins >= item.price;
              const genderLabel =
                item.gender === 'male'
                  ? 'Nam'
                  : item.gender === 'female'
                    ? 'Nữ'
                    : 'Unisex';

              return (
                <div
                  key={item.id}
                  className={`flex flex-col rounded-2xl border-2 p-1.5 transition-all ${
                    isEquipped
                      ? 'border-rose-600 bg-rose-50/80 shadow-md'
                      : isOwned
                        ? 'border-sky-300 bg-sky-50/35 shadow-sm'
                        : 'border-rose-200/80 bg-white shadow-sm'
                  }`}
                >
                  <div className="w-full aspect-[5/6] rounded-xl bg-[#FAF5F0] border border-rose-100 relative flex items-center justify-center overflow-hidden">
                    <MannequinThumb
                      patch={{
                        hairStyle: item.id,
                        hairColor: previewColor,
                      }}
                      alt={item.label}
                      className="w-full h-full object-contain"
                    />
                    {FIXED_COLOR_HAIR_IDS.has(item.id) && (
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-md bg-slate-800/90 text-white text-[8px] font-extrabold leading-none shadow-sm">
                        Màu cố định
                      </span>
                    )}
                    {isOwned && (
                      <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </div>

                  <p
                    title={item.label}
                    className="mt-1.5 text-[10px] sm:text-[11px] leading-[1.2] font-extrabold text-slate-900 line-clamp-2 min-h-[26px] text-center"
                  >
                    {item.label}
                  </p>
                  <p className="mb-1.5 text-[10px] font-medium text-slate-500 text-center truncate">
                    {FIXED_COLOR_HAIR_IDS.has(item.id) ? `${genderLabel} · Không đổi màu` : genderLabel}
                  </p>

                  {isOwned ? (
                    <button
                      type="button"
                      disabled={isEquipped}
                      onClick={() => onEquipHair(item.id)}
                      className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-transform active:scale-95 ${
                        isEquipped
                          ? 'bg-rose-600 text-white cursor-default'
                          : 'bg-sky-600 hover:bg-sky-700 text-white shadow-sm'
                      }`}
                    >
                      <Check className="w-3 h-3 shrink-0" />
                      <span>{isEquipped ? 'Đang để' : 'Đổi kiểu'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuyHair(item)}
                      className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap tabular-nums transition-transform active:scale-95 ${
                        canAfford
                          ? 'bg-[#8A3B36] hover:bg-[#702D29] text-white shadow-sm'
                          : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <ShoppingBag className="w-3 h-3 shrink-0" />
                      <span>{item.price.toLocaleString()} Xu</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// ===== MERGED FROM: src/components/BoutiqueShopModal.tsx =====
interface BoutiqueShopModalProps {
  coins: number;
  ownedPresets: string[];
  ownedTops: TopId[];
  ownedBottoms: BottomId[];
  currentSetId: SetId;
  currentTopId: TopId;
  currentBottomId: BottomId;
  currentHairStyle: HairStyleId;
  onBuySetBundle: (bundle: FashionSetBundle) => void;
  onEquipSetBundle: (bundle: FashionSetBundle) => void;
  onBuyCasualTop: (item: BoutiqueSingleTopItem) => void;
  onEquipCasualTop: (topId: TopId) => void;
  onBuyCasualBottom: (item: BoutiqueSingleBottomItem) => void;
  onEquipCasualBottom: (bottomId: BottomId) => void;
  onClose: () => void;
}

type BoutiqueTab = 'all' | 'casual' | 'basic' | 'premium' | 'supreme';

export const BoutiqueShopModal: React.FC<BoutiqueShopModalProps> = ({
  coins,
  ownedPresets,
  ownedTops,
  ownedBottoms,
  currentSetId,
  currentTopId,
  currentBottomId,
  currentHairStyle,
  onBuySetBundle,
  onEquipSetBundle,
  onBuyCasualTop,
  onEquipCasualTop,
  onBuyCasualBottom,
  onEquipCasualBottom,
  onClose,
}) => {
  const [tierTab, setTierTab] = useState<BoutiqueTab>('all');
  const [, setPackRev] = useState(0);

  useEffect(() => {
    void loadPackManifest();
    return subscribePackLoaded(() => setPackRev((v) => v + 1));
  }, []);

  const allBundles = getAllFashionSetBundles().filter(
    (b) => b.shop !== 'sanrio'
  );
  const casualTops = [
    ...CASUAL_TOP_CATALOG.filter((t) => t.shop !== 'sanrio'),
  ].reverse();
  const casualBottoms = [
    ...CASUAL_BOTTOM_CATALOG.filter((b) => b.shop !== 'sanrio'),
  ].reverse();
  const ownedSet = new Set(ownedPresets);
  const ownedTopSet = new Set(ownedTops);
  const ownedBottomSet = new Set(ownedBottoms);
  const basicBundles = allBundles.filter((b) => b.tier === 'basic').reverse();
  const premiumBundles = allBundles.filter((b) => b.tier === 'premium').reverse();
  const supremeBundles = allBundles.filter((b) => b.tier === 'supreme').reverse();
  const casualTotal = casualTops.length + casualBottoms.length;

  const renderCasualTopCard = (item: BoutiqueSingleTopItem) => {
    const isOwned = ownedTopSet.has(item.id);
    const isEquipped = isOwned && currentTopId === item.id;
    const canAfford = coins >= item.price;

    return (
      <div
        key={item.id}
        className={`flex flex-col rounded-2xl border-2 p-1.5 transition-all ${
          isEquipped
            ? 'border-emerald-600 bg-emerald-50/80 shadow-md'
            : isOwned
              ? 'border-sky-300 bg-sky-50/35 shadow-sm'
              : 'border-teal-200/80 bg-white shadow-sm'
        }`}
      >
        <div className="w-full aspect-[5/6] rounded-xl border bg-[#FAF6EA] border-amber-100 relative flex items-center justify-center overflow-hidden">
          <MannequinThumb
            patch={{ topId: item.id }}
            alt={item.label}
            className="w-full h-full object-contain"
          />
          <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-md bg-teal-600/90 text-white text-[8px] font-extrabold leading-none shadow-sm">
            Áo lẻ
          </span>
          {isOwned && (
            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm">
              <Check className="w-2.5 h-2.5" />
            </span>
          )}
        </div>

        <p
          title={item.label}
          className="mt-1.5 text-[10px] sm:text-[11px] leading-[1.2] font-extrabold text-slate-900 line-clamp-2 min-h-[26px] text-center"
        >
          {item.label}
        </p>

        {isOwned ? (
          <button
            type="button"
            disabled={isEquipped}
            onClick={() => onEquipCasualTop(item.id)}
            className={`mt-auto pt-0.5 w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-transform active:scale-95 ${
              isEquipped
                ? 'bg-emerald-600 text-white cursor-default'
                : 'bg-sky-600 hover:bg-sky-700 text-white shadow-sm'
            }`}
          >
            <Check className="w-3 h-3 shrink-0" />
            <span>{isEquipped ? 'Đang mặc' : 'Mặc ngay'}</span>
          </button>
        ) : (
          <button
            type="button"
            disabled={!canAfford}
            onClick={() => onBuyCasualTop(item)}
            className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap tabular-nums transition-transform active:scale-95 ${
              canAfford
                ? 'bg-[#2E6150] hover:bg-[#234C3E] text-white shadow-sm'
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            <ShoppingBag className="w-3 h-3 shrink-0" />
            <span>{item.price.toLocaleString()} Xu</span>
          </button>
        )}
      </div>
    );
  };

  const renderCasualBottomCard = (item: BoutiqueSingleBottomItem) => {
    const isOwned = ownedBottomSet.has(item.id);
    const isEquipped = isOwned && currentBottomId === item.id;
    const canAfford = coins >= item.price;

    return (
      <div
        key={item.id}
        className={`flex flex-col rounded-2xl border-2 p-1.5 transition-all ${
          isEquipped
            ? 'border-emerald-600 bg-emerald-50/80 shadow-md'
            : isOwned
              ? 'border-sky-300 bg-sky-50/35 shadow-sm'
              : 'border-teal-200/80 bg-white shadow-sm'
        }`}
      >
        <div className="w-full aspect-[5/6] rounded-xl border bg-[#FAF6EA] border-amber-100 relative flex items-center justify-center overflow-hidden">
          <MannequinThumb
            patch={{ bottomId: item.id }}
            alt={item.label}
            className="w-full h-full object-contain"
          />
          <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-md bg-indigo-600/90 text-white text-[8px] font-extrabold leading-none shadow-sm">
            Quần/Váy
          </span>
          {isOwned && (
            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm">
              <Check className="w-2.5 h-2.5" />
            </span>
          )}
        </div>

        <p
          title={item.label}
          className="mt-1.5 text-[10px] sm:text-[11px] leading-[1.2] font-extrabold text-slate-900 line-clamp-2 min-h-[26px] text-center"
        >
          {item.label}
        </p>

        {isOwned ? (
          <button
            type="button"
            disabled={isEquipped}
            onClick={() => onEquipCasualBottom(item.id)}
            className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-transform active:scale-95 ${
              isEquipped
                ? 'bg-emerald-600 text-white cursor-default'
                : 'bg-sky-600 hover:bg-sky-700 text-white shadow-sm'
            }`}
          >
            <Check className="w-3 h-3 shrink-0" />
            <span>{isEquipped ? 'Đang mặc' : 'Mặc ngay'}</span>
          </button>
        ) : (
          <button
            type="button"
            disabled={!canAfford}
            onClick={() => onBuyCasualBottom(item)}
            className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap tabular-nums transition-transform active:scale-95 ${
              canAfford
                ? 'bg-[#2E6150] hover:bg-[#234C3E] text-white shadow-sm'
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            <ShoppingBag className="w-3 h-3 shrink-0" />
            <span>{item.price.toLocaleString()} Xu</span>
          </button>
        )}
      </div>
    );
  };

  const renderBundleCard = (bundle: FashionSetBundle) => {
    const isOwned = ownedSet.has(bundle.presetId);
    const isEquipped =
      isOwned &&
      currentSetId === bundle.apply.setId &&
      (!bundle.apply.hairStyle || currentHairStyle === bundle.apply.hairStyle);
    const canAfford = coins >= bundle.price;
    const isPremium = bundle.tier === 'premium';
    const isSupreme = bundle.tier === 'supreme';

    return (
      <div
        key={bundle.presetId}
        className={`flex flex-col rounded-2xl border-2 p-1.5 transition-all ${
          isEquipped
            ? 'border-emerald-600 bg-emerald-50/80 shadow-md'
            : isSupreme
              ? isOwned
                ? 'border-violet-500 bg-violet-50/50 shadow-sm'
                : 'border-violet-400 bg-gradient-to-b from-violet-50/80 via-fuchsia-50/35 to-white shadow-sm'
              : isPremium
                ? isOwned
                  ? 'border-amber-400 bg-amber-50/45 shadow-sm'
                  : 'border-amber-300 bg-gradient-to-b from-amber-50/65 to-white shadow-sm'
                : isOwned
                  ? 'border-sky-300 bg-sky-50/35 shadow-sm'
                  : 'border-emerald-200/80 bg-white shadow-sm'
        }`}
      >
        <div
          className={`w-full aspect-[5/6] rounded-xl border relative flex items-center justify-center overflow-hidden ${
            isSupreme
              ? 'bg-gradient-to-b from-[#EEF2FF] via-[#F3E8FF] to-[#E0E7FF] border-violet-300'
              : isPremium
                ? 'bg-gradient-to-b from-[#FFF8DC] to-[#F7E7B8] border-amber-200'
                : 'bg-[#FAF6EA] border-amber-100'
          }`}
        >
          <MannequinThumb
            patch={bundle.apply}
            alt={bundle.label}
            className="w-full h-full object-contain"
          />

          {isSupreme ? (
            <span
              title="Supreme"
              aria-label="Supreme"
              className="absolute top-1 left-1 w-5 h-5 rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white flex items-center justify-center shadow-sm"
            >
              <Sparkles className="w-3 h-3" />
            </span>
          ) : isPremium ? (
            <span
              title="Premium"
              aria-label="Premium"
              className="absolute top-1 left-1 w-5 h-5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-sm"
            >
              <Crown className="w-3 h-3" />
            </span>
          ) : (
            bundle.apply.hairStyle && (
              <span
                title="Bán kèm tóc (tách riêng trong túi)"
                className="absolute top-1 left-1 px-1.5 py-0.5 rounded-md bg-rose-500/90 text-white text-[8px] font-extrabold leading-none shadow-sm"
              >
                Kèm tóc
              </span>
            )
          )}

          {isOwned && (
            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm">
              <Check className="w-2.5 h-2.5" />
            </span>
          )}
        </div>

        <p
          title={bundle.label}
          className="mt-1.5 mb-1.5 text-[10px] sm:text-[11px] leading-[1.2] font-extrabold text-slate-900 line-clamp-2 min-h-[26px] text-center"
        >
          {bundle.label}
        </p>

        {isSupreme && (
          <p className="mb-1.5 text-[9px] font-semibold text-violet-700 leading-tight text-center">
            {bundle.subtitle ?? 'Mặc full set để bật hành động'}
          </p>
        )}

        {isOwned ? (
          <button
            type="button"
            disabled={isEquipped}
            onClick={() => onEquipSetBundle(bundle)}
            className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-transform active:scale-95 ${
              isEquipped
                ? 'bg-emerald-600 text-white cursor-default'
                : 'bg-sky-600 hover:bg-sky-700 text-white shadow-sm'
            }`}
          >
            <Check className="w-3 h-3 shrink-0" />
            <span>{isEquipped ? 'Đang mặc' : 'Mặc ngay'}</span>
          </button>
        ) : (
          <button
            type="button"
            disabled={!canAfford}
            onClick={() => onBuySetBundle(bundle)}
            className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap tabular-nums transition-transform active:scale-95 ${
              canAfford
                ? isSupreme
                  ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white shadow-sm'
                  : isPremium
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-sm'
                    : 'bg-[#2E6150] hover:bg-[#234C3E] text-white shadow-sm'
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            <ShoppingBag className="w-3 h-3 shrink-0" />
            <span>{bundle.price.toLocaleString()} Xu</span>
          </button>
        )}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[94vw] sm:max-w-5xl max-h-[88dvh] rounded-3xl border-4 border-[#1D4035] bg-[#FFFDF7] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-[#2E6150] to-[#1D4035] text-white border-b-2 border-[#132B23]">
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-amber-300/20 border border-amber-200/40 flex items-center justify-center shrink-0">
              <Shirt className="w-3.5 h-3.5 text-[#FCE5A6]" />
            </div>
            <h2 className="text-[11px] sm:text-xs font-extrabold leading-tight text-[#FCE5A6] truncate">
              Nhà May Sài Gòn Tân Thời
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-black/25 border border-amber-200/40 text-amber-100 font-bold text-xs sm:text-sm tabular-nums">
              <Coins className="w-3.5 h-3.5 text-yellow-300" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng nhà may"
              onClick={onClose}
              className="w-6 h-6 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Rank Tabs */}
        <div className="px-4 py-2 bg-[#F2F7F4] border-b border-emerald-200/80 flex items-center gap-2 overflow-x-auto">
          {(
            [
              { id: 'all', label: 'Tất cả' },
              { id: 'casual', label: `Đồ lẻ (${casualTotal})` },
              { id: 'basic', label: `Basic (${basicBundles.length})` },
              { id: 'premium', label: `Premium (${premiumBundles.length})` },
              { id: 'supreme', label: `Supreme (${supremeBundles.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTierTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all border inline-flex items-center gap-1.5 ${
                tierTab === tab.id
                  ? tab.id === 'premium'
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-amber-700 shadow-sm'
                    : tab.id === 'supreme'
                      ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white border-violet-800 shadow-sm'
                      : tab.id === 'casual'
                        ? 'bg-teal-700 text-white border-teal-900 shadow-sm'
                        : 'bg-[#2E6150] text-[#FCE5A6] border-[#1D4035] shadow-sm'
                  : 'bg-white text-emerald-950 border-emerald-200 hover:bg-emerald-50'
              }`}
            >
              {tab.id === 'premium' && <Crown className="w-3.5 h-3.5" />}
              {tab.id === 'supreme' && <Sparkles className="w-3.5 h-3.5" />}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-5">
          {(tierTab === 'all' || tierTab === 'casual') && (
            <section className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs sm:text-sm font-extrabold text-teal-950">
                    Áo lẻ · Hiện đại & Phối tự do
                  </h3>
                  <span className="text-[11px] font-semibold text-teal-700">
                    {casualTops.length} mẫu
                  </span>
                </div>
                <div className="grid grid-cols-6 gap-2">
                  {casualTops.map(renderCasualTopCard)}
                </div>
              </div>

              <div className="pt-1 border-t border-teal-200/70">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs sm:text-sm font-extrabold text-indigo-950">
                    Quần / Váy lẻ · Phối thoải mái
                  </h3>
                  <span className="text-[11px] font-semibold text-indigo-700">
                    {casualBottoms.length} mẫu
                  </span>
                </div>
                <div className="grid grid-cols-6 gap-2">
                  {casualBottoms.map(renderCasualBottomCard)}
                </div>
              </div>
            </section>
          )}

          {(tierTab === 'all' || tierTab === 'basic') && (
            <section className="pt-1 border-t border-emerald-200/80 first:border-t-0 first:pt-0">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs sm:text-sm font-extrabold text-emerald-950">
                  Set Basic
                </h3>
                <span className="text-[11px] font-semibold text-slate-500">
                  {basicBundles.length} bộ
                </span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {basicBundles.map(renderBundleCard)}
              </div>
            </section>
          )}

          {(tierTab === 'all' || tierTab === 'premium') && (
            <section className="pt-1 border-t border-amber-200/80 first:border-t-0 first:pt-0">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs sm:text-sm font-extrabold text-amber-900 inline-flex items-center gap-1.5">
                  <Crown className="w-4 h-4 text-amber-500" />
                  <span>Set Premium</span>
                </h3>
                <span className="text-[11px] font-semibold text-amber-700">
                  {premiumBundles.length} bộ
                </span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {premiumBundles.map(renderBundleCard)}
              </div>
            </section>
          )}

          {(tierTab === 'all' || tierTab === 'supreme') && (
            <section className="pt-1 border-t border-violet-200/80 first:border-t-0 first:pt-0">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs sm:text-sm font-extrabold text-violet-900 inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-violet-600" />
                  <span>Set Supreme</span>
                </h3>
                <span className="text-[11px] font-semibold text-violet-600">
                  {supremeBundles.length} bộ
                </span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {supremeBundles.map(renderBundleCard)}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
