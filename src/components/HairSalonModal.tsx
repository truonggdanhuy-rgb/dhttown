import React, { useEffect, useState } from 'react';
import { Check, Coins, Scissors, ShoppingBag, X } from 'lucide-react';
import {
  FIXED_COLOR_HAIR_IDS,
  getAllHairSalonItems,
  HAIR_COLORS,
  HairSalonItem,
} from '../data/catalog';
import { loadPackManifest, subscribePackLoaded } from '../engine/packLoader';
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
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-[#9E423D] to-[#7A2D29] text-white border-b-2 border-[#471815]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-white/15 border border-rose-200/40 flex items-center justify-center shrink-0">
              <Scissors className="w-4 h-4 text-[#FCEFD0]" />
            </div>
            <h2 className="text-sm sm:text-base font-extrabold leading-tight text-[#FCEFD0] truncate">
              Tiệm Tóc Chị Hai
            </h2>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black/25 border border-amber-200/40 text-amber-100 font-bold text-xs sm:text-sm tabular-nums">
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

        {/* Gender Tabs + Hair Color Bar */}
        <div className="px-4 py-2 bg-[#FAF2EC] border-b border-rose-200 flex flex-wrap items-center justify-between gap-2">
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
