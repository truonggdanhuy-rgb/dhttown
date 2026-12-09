import React, { useEffect, useState } from 'react';
import { Coins, ShoppingBag, Sparkles, Store, X } from 'lucide-react';
import { POT_CATALOG, POT_RANK_STATS, PotId, PotRank } from '../data/potCatalog';
import { getPotThumbUrl, subscribePotSheetReady } from '../engine/potSpriteLoader';

interface PotShopModalProps {
  coins: number;
  potInventory: Record<PotId, number>;
  onBuyPot: (potId: PotId) => void;
  onClose: () => void;
}

function getRankBadgeClass(rank: PotRank): string {
  if (rank === 'S') {
    return 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white shadow-sm';
  }
  if (rank === 'A') {
    return 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-sm';
  }
  return 'bg-sky-600 text-white shadow-sm';
}

function getCardFrameClass(rank: PotRank): string {
  if (rank === 'S') {
    return 'border-amber-400 bg-gradient-to-b from-amber-50/80 to-white shadow-md';
  }
  if (rank === 'A') {
    return 'border-violet-300 bg-gradient-to-b from-violet-50/50 to-white shadow-sm';
  }
  return 'border-amber-200 bg-white shadow-sm';
}

function getPreviewBgClass(rank: PotRank): string {
  if (rank === 'S') {
    return 'bg-gradient-to-br from-amber-100 via-rose-50 to-indigo-100 border-amber-300';
  }
  if (rank === 'A') {
    return 'bg-gradient-to-br from-violet-50 via-fuchsia-50 to-sky-50 border-violet-200';
  }
  return 'bg-[#FAF3DC] border-amber-100';
}

export const PotShopModal: React.FC<PotShopModalProps> = ({
  coins,
  potInventory,
  onBuyPot,
  onClose,
}) => {
  const [, setSheetTick] = useState(0);
  const [rankFilter, setRankFilter] = useState<'ALL' | PotRank>('ALL');

  useEffect(() => {
    return subscribePotSheetReady(() => setSheetTick((t) => t + 1));
  }, []);

  const visiblePots =
    rankFilter === 'ALL'
      ? POT_CATALOG
      : POT_CATALOG.filter((p) => p.rank === rankFilter);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[94vw] sm:max-w-5xl max-h-[88dvh] rounded-3xl border-4 border-amber-900 bg-[#FFFDF7] shadow-2xl flex flex-col overflow-hidden"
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

        {/* Rank Filter Tabs */}
        <div className="px-3.5 sm:px-5 pt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {(['ALL', 'B', 'A', 'S'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setRankFilter(tab)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors ${
                  rankFilter === tab
                    ? tab === 'S'
                      ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-white shadow'
                      : tab === 'A'
                        ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow'
                        : 'bg-amber-800 text-white shadow'
                    : 'bg-amber-100/70 text-amber-950 hover:bg-amber-200/70'
                }`}
              >
                {tab === 'ALL' ? 'Tất cả (15)' : `Bậc ${tab}`}
              </button>
            ))}
          </div>

          <span className="text-[11px] font-bold text-amber-900/80">
            {rankFilter === 'ALL'
              ? 'B: Thường · A: -15% & tỉ lệ +Xu · S: -30%, tỉ lệ +EXP & +Xu'
              : POT_RANK_STATS[rankFilter].shortPerk}
          </span>
        </div>

        {/* 6 Items Per Row Pots Grid */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          <div className="grid grid-cols-6 gap-2">
            {visiblePots.map((pot) => {
              const owned = potInventory[pot.id] ?? 0;
              const thumbUrl = getPotThumbUrl(pot.id);
              const canAfford = coins >= pot.price;
              const stats = POT_RANK_STATS[pot.rank];

              return (
                <div
                  key={pot.id}
                  className={`flex flex-col items-center rounded-2xl border-2 p-1.5 ${getCardFrameClass(pot.rank)}`}
                >
                  <div
                    className={`w-full aspect-square rounded-xl border flex items-center justify-center relative overflow-hidden ${getPreviewBgClass(pot.rank)}`}
                  >
                    {pot.rank === 'S' && (
                      <>
                        <div className="absolute inset-1 rounded-full bg-gradient-to-br from-amber-300/50 via-rose-300/25 to-transparent blur-[2px] animate-pulse pointer-events-none" />
                        <Sparkles className="absolute bottom-1 left-1 w-3 h-3 text-amber-500 animate-pulse pointer-events-none" />
                        <Sparkles className="absolute top-6 right-1.5 w-2.5 h-2.5 text-rose-500 animate-ping pointer-events-none" />
                      </>
                    )}
                    {pot.rank === 'A' && (
                      <div className="absolute inset-2 rounded-full bg-gradient-to-br from-violet-300/30 to-transparent blur-[2px] pointer-events-none" />
                    )}

                    {thumbUrl ? (
                      <img
                        src={thumbUrl}
                        alt={pot.name}
                        className="relative z-10 max-w-[78%] max-h-[78%] object-contain"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-amber-200/60 animate-pulse" />
                    )}

                    <span
                      className={`absolute top-1 left-1 z-20 px-1 py-0.5 rounded text-[9px] font-extrabold inline-flex items-center gap-0.5 ${getRankBadgeClass(pot.rank)}`}
                    >
                      {pot.rank === 'S' && <Sparkles className="w-2.5 h-2.5" />}
                      {pot.rank}
                    </span>

                    <span className="absolute top-1 right-1 z-20 px-1 py-0.5 rounded bg-slate-900/75 text-white text-[9px] font-bold tabular-nums">
                      {owned}
                    </span>
                  </div>

                  <p
                    title={pot.name}
                    className="mt-1.5 text-[11px] font-extrabold text-slate-800 truncate w-full text-center"
                  >
                    {pot.name}
                  </p>
                  <p
                    title={stats.shortPerk}
                    className={`text-[9px] font-bold truncate w-full text-center ${
                      pot.rank === 'S'
                        ? 'text-rose-600'
                        : pot.rank === 'A'
                          ? 'text-violet-700'
                          : 'text-slate-400'
                    }`}
                  >
                    {pot.rank === 'S'
                      ? '-30% · +EXP & +8~16 Xu'
                      : pot.rank === 'A'
                        ? '-15% · Tỉ lệ +4~10 Xu'
                        : 'Chậu thường'}
                  </p>

                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBuyPot(pot.id)}
                    className={`mt-1.5 w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap tabular-nums transition-transform active:scale-95 ${
                      canAfford
                        ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <ShoppingBag className="w-3 h-3 shrink-0" />
                    <span>{pot.price.toLocaleString()} Xu</span>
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
