import React, { useEffect, useState } from 'react';
import { Coins, ShoppingBag, Store, X } from 'lucide-react';
import { POT_CATALOG, PotId } from '../data/potCatalog';
import { getPotThumbUrl, subscribePotSheetReady } from '../engine/potSpriteLoader';

interface PotShopModalProps {
  coins: number;
  potInventory: Record<PotId, number>;
  onBuyPot: (potId: PotId) => void;
  onClose: () => void;
}

export const PotShopModal: React.FC<PotShopModalProps> = ({
  coins,
  potInventory,
  onBuyPot,
  onClose,
}) => {
  const [, setSheetTick] = useState(0);

  useEffect(() => {
    return subscribePotSheetReady(() => setSheetTick((t) => t + 1));
  }, []);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[86dvh] rounded-3xl border-4 border-amber-900 bg-[#FFFDF7] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-amber-600 to-orange-500 text-white border-b-2 border-amber-900">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <Store className="w-4 h-4" />
            </div>
            <h2 className="text-sm sm:text-base font-extrabold leading-tight">
              Tiệm Chậu
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-950/35 border border-amber-200/40 text-amber-100 font-bold text-xs sm:text-sm">
              <Coins className="w-4 h-4 text-yellow-300" />
              <span>{coins} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng tiệm chậu"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 6 Tag-B Pots Grid (Names Only, 1 Xu Each) */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5">
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
            {POT_CATALOG.map((pot) => {
              const owned = potInventory[pot.id] ?? 0;
              const thumbUrl = getPotThumbUrl(pot.id);
              const canAfford = coins >= pot.price;

              return (
                <div
                  key={pot.id}
                  className="flex flex-col items-center rounded-2xl border-2 border-amber-200 bg-white p-2 sm:p-2.5 shadow-sm"
                >
                  <div className="w-full aspect-square max-h-28 rounded-xl bg-[#FAF3DC] border border-amber-100 flex items-center justify-center relative overflow-hidden">
                    {thumbUrl ? (
                      <img
                        src={thumbUrl}
                        alt={pot.name}
                        className="max-w-[76%] max-h-[76%] object-contain"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-amber-200/60 animate-pulse" />
                    )}

                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-sky-600 text-white text-[10px] font-extrabold shadow-sm">
                      {pot.rank}
                    </span>

                    <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-slate-900/75 text-white text-[10px] font-bold">
                      Kho: {owned}
                    </span>
                  </div>

                  <p className="mt-2 text-xs sm:text-sm font-extrabold text-slate-800 truncate w-full text-center">
                    {pot.name}
                  </p>

                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBuyPot(pot.id)}
                    className={`mt-2 w-full py-1.5 px-2 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-transform active:scale-95 ${
                      canAfford
                        ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>{pot.price} Xu</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
