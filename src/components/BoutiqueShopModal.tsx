import React, { useState } from 'react';
import { Check, Coins, Shirt, ShoppingBag, Sparkles, X } from 'lucide-react';
import {
  FASHION_SET_BUNDLES,
  FashionSetBundle,
} from '../data/catalog';
import { HairStyleId, SetId } from '../types/avatar';
import { MannequinThumb } from './MannequinThumb';

interface BoutiqueShopModalProps {
  coins: number;
  ownedPresets: string[];
  currentSetId: SetId;
  currentHairStyle: HairStyleId;
  onBuySetBundle: (bundle: FashionSetBundle) => void;
  onEquipSetBundle: (bundle: FashionSetBundle) => void;
  onClose: () => void;
}

export const BoutiqueShopModal: React.FC<BoutiqueShopModalProps> = ({
  coins,
  ownedPresets,
  currentSetId,
  currentHairStyle,
  onBuySetBundle,
  onEquipSetBundle,
  onClose,
}) => {
  const [catFilter, setCatFilter] = useState<'all' | 'traditional' | 'modern'>(
    'all'
  );

  const ownedSet = new Set(ownedPresets);
  const visibleBundles =
    catFilter === 'all'
      ? FASHION_SET_BUNDLES
      : FASHION_SET_BUNDLES.filter((b) => b.category === catFilter);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88dvh] rounded-3xl border-4 border-[#1D4035] bg-[#FFFDF7] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Indochine Boutique Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-[#2E6150] to-[#1D4035] text-white border-b-2 border-[#132B23]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-300/20 border border-amber-200/40 flex items-center justify-center shrink-0">
              <Shirt className="w-4 h-4 text-[#FCE5A6]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold leading-tight text-[#FCE5A6] truncate">
                Nhà May Sài Gòn Tân Thời
              </h2>
              <p className="text-[11px] text-emerald-100/90 truncate">
                Chỉ bán trọn bộ Set đồ (mỗi Set kèm sẵn tóc &amp; phụ kiện)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black/25 border border-amber-200/40 text-amber-100 font-bold text-xs sm:text-sm">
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

        {/* Category Filter Tabs */}
        <div className="px-4 py-2 bg-[#F2F7F4] border-b border-emerald-200/80 flex items-center gap-2 overflow-x-auto">
          {(
            [
              { id: 'all', label: `Tất cả (${FASHION_SET_BUNDLES.length})` },
              {
                id: 'traditional',
                label: `Cổ phục & Truyền thống (${FASHION_SET_BUNDLES.filter((b) => b.category === 'traditional').length})`,
              },
              {
                id: 'modern',
                label: `Học viện & Lễ hội (${FASHION_SET_BUNDLES.filter((b) => b.category === 'modern').length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCatFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all border ${
                catFilter === tab.id
                  ? 'bg-[#2E6150] text-[#FCE5A6] border-[#1D4035] shadow-sm'
                  : 'bg-white text-emerald-950 border-emerald-200 hover:bg-emerald-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Sets Grid */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3">
            {visibleBundles.map((bundle) => {
              const isOwned = ownedSet.has(bundle.presetId);
              const isEquipped =
                isOwned &&
                currentSetId === bundle.apply.setId &&
                currentHairStyle === bundle.apply.hairStyle;
              const canAfford = coins >= bundle.price;

              return (
                <div
                  key={bundle.presetId}
                  className={`flex flex-col rounded-2xl border-2 p-2.5 transition-all ${
                    isEquipped
                      ? 'border-emerald-600 bg-emerald-50/70 shadow-md'
                      : isOwned
                        ? 'border-sky-300 bg-sky-50/35 shadow-sm'
                        : 'border-amber-200 bg-white shadow-sm'
                  }`}
                >
                  <div className="w-full aspect-[6/7] rounded-xl bg-gradient-to-b from-[#FAF5E4] to-[#F3EAD3] border border-amber-200/80 relative flex items-center justify-center overflow-hidden">
                    <MannequinThumb
                      patch={bundle.apply}
                      alt={bundle.label}
                      className="w-full h-full object-contain"
                    />
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-emerald-900/80 text-[#FCE5A6] text-[9px] font-bold inline-flex items-center gap-0.5">
                      <Sparkles className="w-2.5 h-2.5" />
                      Trọn bộ
                    </span>
                    {isOwned && (
                      <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-emerald-600 text-white text-[9px] font-extrabold inline-flex items-center gap-0.5">
                        <Check className="w-2.5 h-2.5" />
                        Đã có
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-xs font-extrabold text-slate-900 truncate">
                    {bundle.label}
                  </p>
                  <p className="text-[10px] font-semibold text-emerald-800 truncate">
                    {bundle.badge}
                  </p>

                  {isOwned ? (
                    <button
                      type="button"
                      disabled={isEquipped}
                      onClick={() => onEquipSetBundle(bundle)}
                      className={`mt-2 w-full py-1.5 px-2 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1 transition-transform active:scale-95 ${
                        isEquipped
                          ? 'bg-emerald-600 text-white cursor-default'
                          : 'bg-sky-600 hover:bg-sky-700 text-white shadow-sm'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{isEquipped ? 'Đang mặc' : 'Mặc ngay'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuySetBundle(bundle)}
                      className={`mt-2 w-full py-1.5 px-2 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1 transition-transform active:scale-95 ${
                        canAfford
                          ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-sm'
                          : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>{bundle.price.toLocaleString()} Xu</span>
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
