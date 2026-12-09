import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, Sprout, Store, X } from 'lucide-react';
import {
  getPotStats,
  POT_BY_ID,
  POT_CATALOG,
  POT_RANK_STATS,
  PotId,
  PotRank,
} from '../data/potCatalog';
import { getPotThumbUrl, subscribePotSheetReady } from '../engine/potSpriteLoader';

function getRankBadgeClass(rank: PotRank): string {
  if (rank === 'S') {
    return 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white';
  }
  if (rank === 'A') {
    return 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white';
  }
  return 'bg-sky-600 text-white';
}

export interface ActiveGardenSlotAction {
  slotIndex: number;
  mode: 'pot' | 'plant';
}

interface PotSlotModalProps {
  action: ActiveGardenSlotAction;
  currentPotId: PotId;
  potInventory: Record<PotId, number>;
  onSwapPot: (slotIndex: number, newPotId: PotId) => void;
  onGoToPotShop?: () => void;
  onClose: () => void;
}

export const PotSlotModal: React.FC<PotSlotModalProps> = ({
  action,
  currentPotId,
  potInventory,
  onSwapPot,
  onGoToPotShop,
  onClose,
}) => {
  const [showSwapPicker, setShowSwapPicker] = useState(false);
  const [, setSheetTick] = useState(0);

  useEffect(() => {
    setShowSwapPicker(false);
  }, [action.slotIndex, action.mode]);

  useEffect(() => {
    return subscribePotSheetReady(() => setSheetTick((t) => t + 1));
  }, []);

  const currentPot = POT_BY_ID[currentPotId];
  const currentThumb = getPotThumbUrl(currentPotId);

  if (action.mode === 'plant') {
    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/35 backdrop-blur-[1px] p-3"
        onClick={onClose}
      >
        <div
          className="w-full max-w-sm rounded-3xl border-4 border-emerald-800 bg-[#FFFDF7] shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-b-2 border-emerald-900">
            <div className="flex items-center gap-2">
              <Sprout className="w-4 h-4" />
              <h3 className="text-sm font-extrabold">
                Trồng cây • Chậu #{action.slotIndex + 1}
              </h3>
            </div>
            <button
              type="button"
              aria-label="Đóng"
              onClick={onClose}
              className="w-7 h-7 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 flex flex-col items-center text-center gap-3">
            <div className="w-20 h-20 rounded-2xl bg-[#FAF3DC] border-2 border-emerald-200 flex items-center justify-center relative">
              {currentThumb && (
                <img
                  src={currentThumb}
                  alt={currentPot.name}
                  className="max-w-[78%] max-h-[78%] object-contain"
                />
              )}
              <span
                className={`absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${getRankBadgeClass(currentPot.rank)}`}
              >
                {currentPot.rank}
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-sm font-extrabold text-slate-800">
                {currentPot.name}
              </p>
              <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                Hiện chưa có cây trồng chính.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Pot info & swap picker
  const availablePots = POT_CATALOG.filter(
    (p) => (potInventory[p.id] ?? 0) > 0
  );

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/35 backdrop-blur-[1px] p-3"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl border-4 border-amber-900 bg-[#FFFDF7] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-amber-600 to-orange-500 text-white border-b-2 border-amber-900">
          <div className="flex items-center gap-2">
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${getRankBadgeClass(currentPot.rank)}`}
            >
              {currentPot.rank}
            </span>
            <h3 className="text-sm font-extrabold">
              Chậu #{action.slotIndex + 1}
            </h3>
          </div>
          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="w-7 h-7 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 flex flex-col gap-3">
          {/* Current Pot Summary (Name Only + Rank Tag) */}
          <div className="flex items-center gap-3.5 rounded-2xl bg-[#FAF3DC] border-2 border-amber-200 p-3">
            <div className="w-16 h-16 rounded-xl bg-white border border-amber-200 flex items-center justify-center shrink-0">
              {currentThumb && (
                <img
                  src={currentThumb}
                  alt={currentPot.name}
                  className="max-w-[82%] max-h-[82%] object-contain"
                />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${getRankBadgeClass(currentPot.rank)}`}
                >
                  {currentPot.rank}
                </span>
                <p className="text-base font-extrabold text-slate-900 truncate">
                  {currentPot.name}
                </p>
              </div>
              <p
                className={`mt-0.5 text-[11px] font-bold ${
                  currentPot.rank === 'S'
                    ? 'text-rose-600'
                    : currentPot.rank === 'A'
                      ? 'text-violet-700'
                      : 'text-slate-500'
                }`}
              >
                {getPotStats(currentPotId).shortPerk}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowSwapPicker((v) => !v)}
              className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm shrink-0 active:scale-95 transition-transform"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Đổi chậu</span>
            </button>
          </div>

          {/* Bag Pot Swapper */}
          {showSwapPicker && (
            <div className="rounded-2xl border-2 border-amber-200 bg-white p-3 space-y-2.5">
              <p className="text-xs font-extrabold text-slate-700">
                Chậu trong kho
              </p>

              {availablePots.length === 0 ? (
                <div className="py-3 text-center space-y-2">
                  <p className="text-xs font-semibold text-slate-500">
                    Kho chậu đang trống.
                  </p>
                  {onGoToPotShop && (
                    <button
                      type="button"
                      onClick={onGoToPotShop}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold"
                    >
                      <Store className="w-3.5 h-3.5" />
                      <span>Tới Tiệm Chậu</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2 max-h-56 overflow-y-auto">
                  {availablePots.map((pot) => {
                    const count = potInventory[pot.id] ?? 0;
                    const thumb = getPotThumbUrl(pot.id);
                    const isSame = pot.id === currentPotId;

                    return (
                      <button
                        key={pot.id}
                        type="button"
                        disabled={isSame}
                        onClick={() => {
                          onSwapPot(action.slotIndex, pot.id);
                          setShowSwapPicker(false);
                        }}
                        className={`flex flex-col items-center rounded-xl border-2 p-2 transition-transform active:scale-95 ${
                          isSame
                            ? 'border-slate-200 bg-slate-50 opacity-50 cursor-not-allowed'
                            : 'border-amber-200 bg-[#FFFDF7] hover:border-emerald-500 hover:bg-emerald-50/40'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-lg bg-[#FAF3DC] flex items-center justify-center relative">
                          {thumb && (
                            <img
                              src={thumb}
                              alt={pot.name}
                              className="max-w-[82%] max-h-[82%] object-contain"
                            />
                          )}
                          <span
                            className={`absolute -top-1 -left-1 px-1 rounded text-[9px] font-extrabold ${getRankBadgeClass(pot.rank)}`}
                          >
                            {pot.rank}
                          </span>
                          <span className="absolute -top-1 -right-1 px-1 rounded bg-slate-900 text-white text-[9px] font-bold">
                            {count}
                          </span>
                        </div>
                        <span className="mt-1.5 text-[11px] font-extrabold text-slate-800 truncate w-full text-center">
                          {pot.name}
                        </span>
                        <span
                          className={`text-[9px] font-bold truncate w-full text-center ${
                            pot.rank === 'S'
                              ? 'text-rose-600'
                              : pot.rank === 'A'
                                ? 'text-violet-700'
                                : 'text-slate-400'
                          }`}
                        >
                          {POT_RANK_STATS[pot.rank].rank === 'S'
                            ? '-30% · +EXP/+Xu'
                            : POT_RANK_STATS[pot.rank].rank === 'A'
                              ? '-15% · +4~10 Xu'
                              : 'Thường'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
