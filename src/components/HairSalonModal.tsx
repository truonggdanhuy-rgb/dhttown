import React, { useState } from 'react';
import { Check, Coins, Scissors, ShoppingBag, X } from 'lucide-react';
import {
  HAIR_COLORS,
  HAIR_SALON_CATALOG,
  HairSalonItem,
} from '../data/catalog';
import { HairStyleId } from '../types/avatar';
import { MannequinThumb } from './MannequinThumb';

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

  const ownedSet = new Set<HairStyleId>(ownedHairs);
  const visibleHairs =
    genderFilter === 'all'
      ? HAIR_SALON_CATALOG
      : HAIR_SALON_CATALOG.filter((h) => h.gender === genderFilter);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88dvh] rounded-3xl border-4 border-[#5C2220] bg-[#FFFDF9] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Vintage Salon Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-[#9E423D] to-[#7A2D29] text-white border-b-2 border-[#471815]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-white/15 border border-rose-200/40 flex items-center justify-center shrink-0">
              <Scissors className="w-4 h-4 text-[#FCEFD0]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold leading-tight text-[#FCEFD0] truncate">
                Tiệm Tóc Chị Hai
              </h2>
              <p className="text-[11px] text-rose-100/90 truncate">
                Bán các mẫu tóc lẻ thời trang · Tự do chọn màu nhuộm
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
              aria-label="Đóng tiệm tóc"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Gender Tabs + Preview Hair Color Bar */}
        <div className="px-4 py-2 bg-[#FAF2EC] border-b border-rose-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(
              [
                { id: 'all', label: `Tất cả (${HAIR_SALON_CATALOG.length})` },
                {
                  id: 'male',
                  label: `Tóc Nam (${HAIR_SALON_CATALOG.filter((h) => h.gender === 'male').length})`,
                },
                {
                  id: 'female',
                  label: `Tóc Nữ (${HAIR_SALON_CATALOG.filter((h) => h.gender === 'female').length})`,
                },
                {
                  id: 'unisex',
                  label: `Unisex (${HAIR_SALON_CATALOG.filter((h) => h.gender === 'unisex').length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setGenderFilter(tab.id)}
                className={`px-3 py-1 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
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
              Thử màu:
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

        {/* Hairstyles Grid */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3">
            {visibleHairs.map((item) => {
              const isOwned = ownedSet.has(item.id);
              const isEquipped = isOwned && currentHairStyle === item.id;
              const canAfford = coins >= item.price;
              const genderTag =
                item.gender === 'male'
                  ? 'Nam'
                  : item.gender === 'female'
                    ? 'Nữ'
                    : 'Unisex';

              return (
                <div
                  key={item.id}
                  className={`flex flex-col rounded-2xl border-2 p-2.5 transition-all ${
                    isEquipped
                      ? 'border-rose-600 bg-rose-50/70 shadow-md'
                      : isOwned
                        ? 'border-sky-300 bg-sky-50/35 shadow-sm'
                        : 'border-rose-200 bg-white shadow-sm'
                  }`}
                >
                  <div className="w-full aspect-[6/7] rounded-xl bg-[#FAF5F0] border border-rose-100 relative flex items-center justify-center overflow-hidden">
                    <MannequinThumb
                      patch={{
                        hairStyle: item.id,
                        hairColor: previewColor,
                      }}
                      alt={item.label}
                      className="w-full h-full object-contain"
                    />
                    <span
                      className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md text-[9px] font-extrabold text-white ${
                        item.gender === 'male'
                          ? 'bg-sky-700'
                          : item.gender === 'female'
                            ? 'bg-rose-600'
                            : 'bg-violet-600'
                      }`}
                    >
                      {genderTag}
                    </span>
                    {isOwned && (
                      <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-emerald-600 text-white text-[9px] font-extrabold inline-flex items-center gap-0.5">
                        <Check className="w-2.5 h-2.5" />
                        Đã có
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-xs font-extrabold text-slate-900 truncate">
                    {item.label}
                  </p>

                  {isOwned ? (
                    <button
                      type="button"
                      disabled={isEquipped}
                      onClick={() => onEquipHair(item.id)}
                      className={`mt-2 w-full py-1.5 px-2 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1 transition-transform active:scale-95 ${
                        isEquipped
                          ? 'bg-rose-600 text-white cursor-default'
                          : 'bg-sky-600 hover:bg-sky-700 text-white shadow-sm'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{isEquipped ? 'Đang để' : 'Đổi kiểu này'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuyHair(item)}
                      className={`mt-2 w-full py-1.5 px-2 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1 transition-transform active:scale-95 ${
                        canAfford
                          ? 'bg-[#8A3B36] hover:bg-[#702D29] text-white shadow-sm'
                          : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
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
