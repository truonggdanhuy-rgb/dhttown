import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Coins,
  Fish,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import {
  BAMBOO_ROD_ITEM,
  FISH_CATALOG,
  FishId,
  FishInventoryMap,
  FishRarity,
} from '../data/fishingCatalog';
import {
  getBambooRodThumbUrl,
  getFishThumbUrl,
} from '../engine/fishSpriteRenderer';

interface FishingStallModalProps {
  coins: number;
  ownsBambooRod: boolean;
  isHoldingRod: boolean;
  fishInventory: FishInventoryMap;
  onBuyBambooRod: () => void;
  onToggleHoldRod: () => void;
  onSellFishSelection: (selection: Partial<Record<FishId, number>>) => void;
  onClose: () => void;
}

type StallTab = 'buy_rod' | 'sell_fish';

function getRarityBadgeStyle(rarity: FishRarity): string {
  if (rarity === 'rare') {
    return 'bg-amber-500 text-white';
  }
  if (rarity === 'medium') {
    return 'bg-sky-600 text-white';
  }
  return 'bg-emerald-600 text-white';
}

function getCardBorderStyle(rarity: FishRarity, selected: boolean): string {
  if (selected) {
    return 'border-cyan-600 bg-cyan-50/70 ring-1 ring-cyan-500';
  }
  if (rarity === 'rare') {
    return 'border-amber-300 bg-gradient-to-b from-amber-50/60 to-white';
  }
  if (rarity === 'medium') {
    return 'border-sky-200 bg-white';
  }
  return 'border-slate-200 bg-white';
}

export const FishingStallModal: React.FC<FishingStallModalProps> = ({
  coins,
  ownsBambooRod,
  isHoldingRod,
  fishInventory,
  onBuyBambooRod,
  onToggleHoldRod,
  onSellFishSelection,
  onClose,
}) => {
  const [tab, setTab] = useState<StallTab>(() =>
    ownsBambooRod ? 'sell_fish' : 'buy_rod'
  );
  const [selectedQty, setSelectedQty] = useState<Partial<Record<FishId, number>>>(
    {}
  );

  const ownedFishList = useMemo(
    () => FISH_CATALOG.filter((f) => (fishInventory[f.id] ?? 0) > 0),
    [fishInventory]
  );

  const totalFishOwnedCount = useMemo(
    () =>
      FISH_CATALOG.reduce((sum, f) => sum + Math.max(0, fishInventory[f.id] ?? 0), 0),
    [fishInventory]
  );

  // Clamp selected quantities whenever inventory changes after a sale
  useEffect(() => {
    setSelectedQty((prev) => {
      const next: Partial<Record<FishId, number>> = {};
      for (const f of FISH_CATALOG) {
        const avail = fishInventory[f.id] ?? 0;
        const cur = prev[f.id] ?? 0;
        if (avail > 0 && cur > 0) {
          next[f.id] = Math.min(avail, cur);
        }
      }
      return next;
    });
  }, [fishInventory]);

  const { totalSelectedFish, totalSelectedCoins } = useMemo(() => {
    let count = 0;
    let earned = 0;
    for (const f of FISH_CATALOG) {
      const qty = Math.min(fishInventory[f.id] ?? 0, selectedQty[f.id] ?? 0);
      if (qty > 0) {
        count += qty;
        earned += qty * f.sellPrice;
      }
    }
    return { totalSelectedFish: count, totalSelectedCoins: earned };
  }, [fishInventory, selectedQty]);

  const handleToggleFishRow = (fishId: FishId) => {
    const avail = fishInventory[fishId] ?? 0;
    if (avail <= 0) return;
    setSelectedQty((prev) => {
      const cur = prev[fishId] ?? 0;
      if (cur > 0) {
        const copy = { ...prev };
        delete copy[fishId];
        return copy;
      }
      return { ...prev, [fishId]: avail };
    });
  };

  const handleStepFishQty = (fishId: FishId, delta: number) => {
    const avail = fishInventory[fishId] ?? 0;
    if (avail <= 0) return;
    setSelectedQty((prev) => {
      const nextVal = Math.max(0, Math.min(avail, (prev[fishId] ?? 0) + delta));
      const copy = { ...prev };
      if (nextVal <= 0) {
        delete copy[fishId];
      } else {
        copy[fishId] = nextVal;
      }
      return copy;
    });
  };

  const handleSelectAll = () => {
    const next: Partial<Record<FishId, number>> = {};
    for (const f of ownedFishList) {
      next[f.id] = fishInventory[f.id];
    }
    setSelectedQty(next);
  };

  const handleClearSelection = () => {
    setSelectedQty({});
  };

  const handleConfirmSell = () => {
    if (totalSelectedFish <= 0) return;
    onSellFishSelection(selectedQty);
    setSelectedQty({});
  };

  const rodThumb = getBambooRodThumbUrl();
  const canAffordRod = coins >= BAMBOO_ROD_ITEM.price;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88dvh] rounded-3xl border-4 border-cyan-900 bg-[#F7FDFF] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Bright Sunlit Seaside Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-cyan-600 via-teal-500 to-sky-500 text-white border-b-2 border-cyan-900">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold leading-tight">
                Quầy Cần Câu
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-cyan-950/35 border border-cyan-100/40 text-amber-100 font-bold text-xs sm:text-sm tabular-nums">
              <Coins className="w-4 h-4 text-yellow-300" />
              <span>{coins} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng quầy cần câu"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 2 Primary Tabs: Mua Cần Câu & Bán Cá */}
        <div className="px-4 pt-3 flex items-center gap-2 border-b border-cyan-100 pb-2.5 bg-white/70">
          <button
            type="button"
            onClick={() => setTab('buy_rod')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 transition-colors ${
              tab === 'buy_rod'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'bg-cyan-50 text-cyan-950 hover:bg-cyan-100'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Mua Cần Câu</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('sell_fish')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 transition-colors ${
              tab === 'sell_fish'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'bg-cyan-50 text-cyan-950 hover:bg-cyan-100'
            }`}
          >
            <Fish className="w-4 h-4" />
            <span>Bán Cá ({totalFishOwnedCount})</span>
          </button>
        </div>

        {/* Body */}
        {tab === 'buy_rod' ? (
          <div className="flex-1 overflow-y-auto p-4 sm:p-5">
            <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 via-white to-cyan-50 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4 shadow-sm">
              <div className="w-28 h-28 shrink-0 rounded-2xl bg-[#FFF7DF] border-2 border-amber-200 flex items-center justify-center p-2 shadow-inner">
                <img
                  src={rodThumb}
                  alt={BAMBOO_ROD_ITEM.name}
                  className="w-full h-full object-contain [image-rendering:pixelated]"
                />
              </div>

              <div className="flex-1 text-center sm:text-left space-y-2">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                    {BAMBOO_ROD_ITEM.name}
                  </h3>
                  {ownsBambooRod && (
                    <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-extrabold inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      Đã sở hữu
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {BAMBOO_ROD_ITEM.description}
                </p>

                <p className="text-xs text-cyan-800 font-semibold">
                  Đứng gần bờ ao Vườn hoặc sông Xóm Củi, hướng mặt ra nước và cầm cần để hiện nút Quăng câu.
                </p>

                <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                  {!ownsBambooRod ? (
                    <button
                      type="button"
                      disabled={!canAffordRod}
                      onClick={onBuyBambooRod}
                      className={`min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-extrabold inline-flex items-center gap-2 transition-transform active:scale-95 ${
                        canAffordRod
                          ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-md'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Mua • {BAMBOO_ROD_ITEM.price} Xu</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onToggleHoldRod}
                      className={`min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-extrabold inline-flex items-center gap-2 transition-transform active:scale-95 ${
                        isHoldingRod
                          ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-md'
                          : 'bg-cyan-600 hover:bg-cyan-700 text-white shadow-md'
                      }`}
                    >
                      <span>{isHoldingRod ? 'Cất cần câu' : 'Cầm cần câu lên tay'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Sell Fish Controls Bar */}
            {ownedFishList.length > 0 && (
              <div className="px-4 py-2 bg-cyan-50/60 border-b border-cyan-100 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-cyan-950">
                  Chọn cá & số lượng muốn bán:
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleSelectAll}
                    className="min-h-[34px] px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold"
                  >
                    Chọn tất cả
                  </button>
                  {totalSelectedFish > 0 && (
                    <button
                      type="button"
                      onClick={handleClearSelection}
                      className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold"
                    >
                      Bỏ chọn
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-3.5 sm:p-4">
              {ownedFishList.length === 0 ? (
                <div className="h-full min-h-[210px] flex flex-col items-center justify-center text-center p-6 rounded-2xl border-2 border-dashed border-cyan-200 bg-white">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-100 text-cyan-700 flex items-center justify-center mb-3">
                    <Fish className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-extrabold text-slate-800">
                    Túi cá đang trống
                  </p>
                  <p className="mt-1 text-xs text-slate-500 max-w-xs">
                    Hãy mua Cần Câu Tre, trang bị lên tay và ra bờ sông Xóm Củi hoặc ao Vườn để câu cá nhé!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ownedFishList.map((fish) => {
                    const owned = fishInventory[fish.id] ?? 0;
                    const chosen = Math.min(owned, selectedQty[fish.id] ?? 0);
                    const isSelected = chosen > 0;
                    const thumb = getFishThumbUrl(fish.id);

                    return (
                      <div
                        key={fish.id}
                        className={`rounded-2xl border-2 p-2.5 flex items-center gap-3 transition-all ${getCardBorderStyle(
                          fish.rarity,
                          isSelected
                        )}`}
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleFishRow(fish.id)}
                          aria-label={`Chọn ${fish.name}`}
                          className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors ${
                            isSelected
                              ? 'bg-cyan-600 border-cyan-700 text-white'
                              : 'bg-white border-slate-300 hover:border-cyan-500'
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleFishRow(fish.id)}
                          className="w-14 h-12 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0 overflow-hidden"
                        >
                          <img
                            src={thumb}
                            alt={fish.name}
                            className="max-w-[90%] max-h-[90%] object-contain [image-rendering:pixelated]"
                          />
                        </button>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                              {fish.name}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold shrink-0 inline-flex items-center gap-0.5 ${getRarityBadgeStyle(
                                fish.rarity
                              )}`}
                            >
                              {fish.rarity === 'rare' && (
                                <Sparkles className="w-2.5 h-2.5" />
                              )}
                              {fish.rarityLabel}
                            </span>
                          </div>

                          <div className="mt-0.5 flex items-center gap-2 text-[11px] font-bold text-slate-600 tabular-nums">
                            <span className="text-amber-700">
                              {fish.sellPrice} Xu/con
                            </span>
                            <span>•</span>
                            <span>Có: {owned}</span>
                          </div>

                          <div className="mt-1.5 flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-label={`Giảm số lượng ${fish.name}`}
                              onClick={() => handleStepFishQty(fish.id, -1)}
                              disabled={chosen <= 0}
                              className="w-7 h-7 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 flex items-center justify-center text-slate-700"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="min-w-[28px] text-center text-xs font-extrabold text-slate-900 tabular-nums">
                              {chosen}
                            </span>
                            <button
                              type="button"
                              aria-label={`Tăng số lượng ${fish.name}`}
                              onClick={() => handleStepFishQty(fish.id, 1)}
                              disabled={chosen >= owned}
                              className="w-7 h-7 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 flex items-center justify-center text-slate-700"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedQty((prev) => ({
                                  ...prev,
                                  [fish.id]: owned,
                                }))
                              }
                              className="ml-auto px-2 py-1 rounded-lg bg-cyan-100 hover:bg-cyan-200 text-cyan-900 text-[11px] font-extrabold"
                            >
                              Tối đa
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Bottom Automatic Sell Summary Footer */}
            {ownedFishList.length > 0 && (
              <div className="px-4 py-3 bg-white border-t-2 border-cyan-100 flex flex-wrap items-center justify-between gap-2.5">
                <div className="text-xs sm:text-sm font-bold text-slate-700 tabular-nums">
                  Đã chọn:{' '}
                  <span className="font-extrabold text-slate-950">
                    {totalSelectedFish} con
                  </span>{' '}
                  • Tổng nhận:{' '}
                  <span className="font-extrabold text-amber-600">
                    +{totalSelectedCoins} Xu
                  </span>
                </div>

                <button
                  type="button"
                  disabled={totalSelectedFish <= 0}
                  onClick={handleConfirmSell}
                  className={`min-h-[44px] px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-transform active:scale-95 tabular-nums ${
                    totalSelectedFish > 0
                      ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-md'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Coins className="w-4 h-4" />
                  <span>
                    {totalSelectedFish > 0
                      ? `Bán cá (+${totalSelectedCoins} Xu)`
                      : 'Chọn cá để bán'}
                  </span>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
