import React, { useEffect, useState } from 'react';
import {
  Check,
  Coins,
  Crown,
  Shirt,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import {
  BoutiqueSingleBottomItem,
  BoutiqueSingleTopItem,
  CASUAL_BOTTOM_CATALOG,
  CASUAL_TOP_CATALOG,
  FashionSetBundle,
  getAllFashionSetBundles,
} from '../data/catalog';
import { loadPackManifest, subscribePackLoaded } from '../engine/packLoader';
import { BottomId, HairStyleId, SetId, TopId } from '../types/avatar';
import { MannequinThumb } from './MannequinThumb';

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
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-[#2E6150] to-[#1D4035] text-white border-b-2 border-[#132B23]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-300/20 border border-amber-200/40 flex items-center justify-center shrink-0">
              <Shirt className="w-4 h-4 text-[#FCE5A6]" />
            </div>
            <h2 className="text-sm sm:text-base font-extrabold leading-tight text-[#FCE5A6] truncate">
              Nhà May Sài Gòn Tân Thời
            </h2>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black/25 border border-amber-200/40 text-amber-100 font-bold text-xs sm:text-sm tabular-nums">
              <Coins className="w-4 h-4 text-yellow-300" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng nhà may"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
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
