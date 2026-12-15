import React, { useState } from 'react';
import {
  Check,
  Coins,
  Gift,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import {
  TOY_SHOP_CATALOG,
  ToyShopCategory,
  ToyShopItem,
} from '../data/catalog';
import { BackId, HandId, HeadwearId } from '../types/avatar';
import { MannequinThumb } from './MannequinThumb';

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
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-[#23425E] to-[#1A334B] text-white border-b-2 border-[#112233]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-300/20 border border-amber-200/40 flex items-center justify-center shrink-0">
              <Gift className="w-4 h-4 text-[#FEF08A]" />
            </div>
            <h2 className="text-sm sm:text-base font-extrabold leading-tight text-[#FEF08A] truncate">
              Đồ Chơi &amp; Phụ Kiện
            </h2>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black/25 border border-amber-200/40 text-amber-100 font-bold text-xs sm:text-sm tabular-nums">
              <Coins className="w-4 h-4 text-yellow-300" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng cửa hàng đồ chơi & phụ kiện"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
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
