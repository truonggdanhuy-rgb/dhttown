import React, { useEffect, useState } from 'react';
import { Bike, Coins, Lock, Zap, X } from 'lucide-react';
import { getAllMountSlots, LiveMountId } from '../data/mountCatalog';
import { getMountThumbUrl } from '../engine/mountRenderer';
import { loadMountManifest, subscribePackLoaded } from '../engine/packLoader';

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
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-[#0F766E] via-[#115E59] to-[#1E3A5F] text-white border-b-2 border-[#0F172A]">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-300/20 border border-amber-200/45 flex items-center justify-center shrink-0">
              <Bike className="w-4 h-4 text-amber-300" />
            </div>
            <h2 className="text-sm sm:text-base font-extrabold tracking-wide text-amber-100 truncate">
              SHOWROOM · THÚ CƯỠI
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-black/30 border border-amber-200/35 text-amber-100 font-bold text-xs tabular-nums">
              <Coins className="w-3.5 h-3.5 text-yellow-300" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng Showroom"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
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
