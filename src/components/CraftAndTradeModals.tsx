import React, { useEffect, useMemo, useState } from 'react';
import { Check, Coins, Fish, Minus, Plus, ShoppingBag, Sparkles, Store, X, Award, Compass, Radar, RefreshCw, Clock, Flame, Info, Lock, Sun, Wand2, Anvil, Gem, Hammer, TrendingDown, TrendingUp, Wrench } from 'lucide-react';
import { BAMBOO_ROD_ITEM, FISH_CATALOG, FishId, FishInventoryMap, FishRarity, FOSSIL_CATALOG, FossilId, FossilInventoryMap, getTotalFossilExchangeBadges, METAL_DETECTOR_ITEM, ORE_BY_ID, OreInventoryMap, canAffordUpgradeTier, getUpgradeItemMeta, SEASONAL_UPGRADE_ITEMS, UpgradeItemId, UpgradeLevel, canForgeJewelry, getPickaxeRepairCost, JEWELRY_CATALOG, JewelryId, JewelryInventoryMap, JewelryMeta, ORE_CATALOG, PICKAXE_MAX_DURABILITY, WOODEN_PICKAXE_ITEM } from '../data/activityCatalogs';
import { getBambooRodThumbUrl, getFishThumbUrl, getFossilThumbUrl, getMetalDetectorThumbUrl, getOreThumbUrl, getUpgradeItemThumbUrl, getJewelryThumbUrl, getPickaxeThumbUrl } from '../engine/itemSpriteRenderer';
import { formatPctBadge, getDailyMarketSnapshot, getMarketJewelrySellPrice, getMarketOreBuyPrice } from '../data/gameSystems';

// ===== MERGED FROM: src/components/FishingStallModal.tsx =====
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
        className="w-full max-w-[94vw] sm:max-w-5xl max-h-[88dvh] rounded-3xl border-4 border-cyan-900 bg-[#F7FDFF] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Bright Sunlit Seaside Header */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-cyan-600 via-teal-500 to-sky-500 text-white border-b-2 border-cyan-900">
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center">
              <Store className="w-3.5 h-3.5" />
            </div>
            <div>
              <h2 className="text-[11px] sm:text-xs font-extrabold leading-tight">
                Quầy Cần Câu
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-cyan-950/35 border border-cyan-100/40 text-amber-100 font-bold text-xs sm:text-sm tabular-nums">
              <Coins className="w-3.5 h-3.5 text-yellow-300" />
              <span>{coins} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng quầy cần câu"
              onClick={onClose}
              className="w-6 h-6 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
            >
              <X className="w-3.5 h-3.5" />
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
                  Đứng gần bờ sông hoặc bến cầu gỗ Thị Trấn, hướng mặt ra nước và cầm cần để hiện nút Quăng câu.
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
              <div className="px-3 py-1.5 bg-cyan-50/60 border-b border-cyan-100 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-cyan-950">
                  Chọn cá & số lượng muốn bán:
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleSelectAll}
                    className="min-h-[34px] px-2 py-0.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold"
                  >
                    Chọn tất cả
                  </button>
                  {totalSelectedFish > 0 && (
                    <button
                      type="button"
                      onClick={handleClearSelection}
                      className="min-h-[34px] px-2 py-0.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold"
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
                    Hãy mua Cần Câu Tre, trang bị lên tay và ra bờ sông Thị Trấn để câu cá nhé!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-6 gap-2">
                  {ownedFishList.map((fish) => {
                    const owned = fishInventory[fish.id] ?? 0;
                    const chosen = Math.min(owned, selectedQty[fish.id] ?? 0);
                    const isSelected = chosen > 0;
                    const thumb = getFishThumbUrl(fish.id);

                    return (
                      <div
                        key={fish.id}
                        className={`rounded-2xl border-2 p-1.5 flex flex-col items-center text-center transition-all ${getCardBorderStyle(
                          fish.rarity,
                          isSelected
                        )}`}
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleFishRow(fish.id)}
                          className="w-full aspect-square rounded-xl bg-sky-50 border border-sky-200 relative flex items-center justify-center overflow-hidden"
                        >
                          <img
                            src={thumb}
                            alt={fish.name}
                            className="max-w-[84%] max-h-[84%] object-contain [image-rendering:pixelated]"
                          />
                          <span
                            className={`absolute top-1 left-1 px-1 py-0.5 rounded text-[8px] font-extrabold inline-flex items-center gap-0.5 ${getRarityBadgeStyle(
                              fish.rarity
                            )}`}
                          >
                            {fish.rarity === 'rare' && (
                              <Sparkles className="w-2.5 h-2.5" />
                            )}
                            {fish.rarityLabel}
                          </span>
                          <span className="absolute top-1 right-1 px-1 py-0.5 rounded bg-slate-900/75 text-white text-[9px] font-bold tabular-nums">
                            {owned}
                          </span>
                        </button>

                        <p
                          title={fish.name}
                          className="mt-1 text-[11px] font-extrabold text-slate-900 leading-[1.2] line-clamp-2 min-h-[26px] w-full text-center flex items-center justify-center"
                        >
                          {fish.name}
                        </p>
                        <p className="text-[10px] font-bold text-amber-700 tabular-nums">
                          {fish.sellPrice} Xu
                        </p>

                        <div className="mt-1 w-full flex items-center justify-between gap-1">
                          <button
                            type="button"
                            aria-label={`Giảm số lượng ${fish.name}`}
                            onClick={() => handleStepFishQty(fish.id, -1)}
                            disabled={chosen <= 0}
                            className="w-6 h-6 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 flex items-center justify-center text-slate-700"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-[11px] font-extrabold text-slate-900 tabular-nums">
                            {chosen}
                          </span>
                          <button
                            type="button"
                            aria-label={`Tăng số lượng ${fish.name}`}
                            onClick={() => handleStepFishQty(fish.id, 1)}
                            disabled={chosen >= owned}
                            className="w-6 h-6 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 flex items-center justify-center text-slate-700"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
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

// ===== MERGED FROM: src/components/DesertMerchantModal.tsx =====
interface DesertMerchantModalProps {
  coins: number;
  archaeologyBadges: number;
  fossils: FossilInventoryMap;
  ownsMetalDetector: boolean;
  isHoldingMetalDetector: boolean;
  onBuyMetalDetector: () => void;
  onToggleHoldMetalDetector: () => void;
  onExchangeFossil: (fossilId: FossilId) => void;
  onExchangeAllFossils: () => void;
  onClose: () => void;
}

type MerchantTab = 'exchange' | 'shop';

export const DesertMerchantModal: React.FC<DesertMerchantModalProps> = ({
  coins,
  archaeologyBadges,
  fossils,
  ownsMetalDetector,
  isHoldingMetalDetector,
  onBuyMetalDetector,
  onToggleHoldMetalDetector,
  onExchangeFossil,
  onExchangeAllFossils,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<MerchantTab>('exchange');

  const detectorThumb = getMetalDetectorThumbUrl();
  const canAfford = coins >= METAL_DETECTOR_ITEM.price;

  const totalExchangeBadges = useMemo(
    () => getTotalFossilExchangeBadges(fossils),
    [fossils]
  );

  const totalOwnedFossils = useMemo(
    () => FOSSIL_CATALOG.reduce((sum, f) => sum + (fossils[f.id] ?? 0), 0),
    [fossils]
  );

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-stone-950/55 backdrop-blur-[2px] p-2.5 sm:p-3"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[88vh] flex flex-col rounded-2xl border border-stone-300 bg-[#FAF6F0] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Slim Compact Modal Header */}
        <div className="shrink-0 px-3 py-1.5 bg-[#3E2B1E] text-[#FAF3E8] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-300/30 flex items-center justify-center shrink-0">
              <Compass className="w-3.5 h-3.5 text-amber-300" />
            </div>
            <h2 className="text-xs sm:text-sm font-extrabold leading-tight truncate">
              Cư dân Sa mạc
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/30 text-teal-200 text-[11px] font-bold tabular-nums"
              title="Huy hiệu khảo cổ"
            >
              <Award className="w-3 h-3 text-teal-300" strokeWidth={2.3} />
              <span>{archaeologyBadges.toLocaleString()}</span>
            </div>
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/30 text-amber-200 text-[11px] font-bold tabular-nums">
              <Coins className="w-3 h-3 text-amber-300" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng"
              onClick={onClose}
              className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
          {/* Compact Tool Strip: Máy Dò Hóa Thạch */}
          <div className="rounded-xl border border-stone-200 bg-white px-2.5 py-2 flex items-center gap-2.5">
            <div className="w-12 h-12 rounded-lg bg-[#F3ECE0] border border-stone-200 flex items-center justify-center p-1 shrink-0">
              <img
                src={detectorThumb}
                alt={METAL_DETECTOR_ITEM.name}
                className="w-full h-full object-contain [image-rendering:pixelated]"
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="text-xs font-extrabold text-stone-900">
                  {METAL_DETECTOR_ITEM.name}
                </h3>
                {ownsMetalDetector && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <Check className="w-2.5 h-2.5" />
                    Đã có
                  </span>
                )}
              </div>
              <p className="text-[11px] text-stone-500 leading-snug line-clamp-2">
                {METAL_DETECTOR_ITEM.description}
              </p>
            </div>

            <div className="shrink-0">
              {!ownsMetalDetector ? (
                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={onBuyMetalDetector}
                  className={`h-8 px-3 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 whitespace-nowrap transition-transform active:scale-95 ${
                    canAfford
                      ? 'bg-[#3E2B1E] hover:bg-[#523928] text-amber-100 shadow-sm'
                      : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                  }`}
                >
                  <Coins className="w-3 h-3 text-amber-300" />
                  <span>{METAL_DETECTOR_ITEM.price.toLocaleString()}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onToggleHoldMetalDetector}
                  className={`h-8 px-2.5 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 whitespace-nowrap transition-transform active:scale-95 ${
                    isHoldingMetalDetector
                      ? 'bg-stone-200 hover:bg-stone-300 text-stone-800'
                      : 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm'
                  }`}
                >
                  <Radar className="w-3 h-3" />
                  <span>{isHoldingMetalDetector ? 'Cất máy' : 'Cầm tay'}</span>
                </button>
              )}
            </div>
          </div>

          {/* 2 Tabs: Quy đổi hóa thạch | Tiệm hóa thạch */}
          <div className="grid grid-cols-2 gap-1.5 bg-[#EFE6D8] p-1 rounded-xl border border-stone-200">
            <button
              type="button"
              onClick={() => setActiveTab('exchange')}
              className={`h-8 rounded-lg text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'exchange'
                  ? 'bg-white text-[#3E2B1E] shadow-sm border border-stone-200'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Quy đổi hóa thạch</span>
              {totalOwnedFossils > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-teal-600 text-white text-[10px] font-black tabular-nums">
                  {totalOwnedFossils}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('shop')}
              className={`h-8 rounded-lg text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'shop'
                  ? 'bg-white text-[#3E2B1E] shadow-sm border border-stone-200'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>Tiệm hóa thạch</span>
            </button>
          </div>

          {activeTab === 'exchange' ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <span className="text-[11px] font-bold text-stone-600">
                  Thường: <strong className="text-stone-900">1</strong> · Hiếm:{' '}
                  <strong className="text-amber-700">3</strong> Huy hiệu khảo cổ
                </span>
                <button
                  type="button"
                  disabled={totalExchangeBadges === 0}
                  onClick={onExchangeAllFossils}
                  className={`h-7 px-2.5 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 whitespace-nowrap transition-transform active:scale-95 ${
                    totalExchangeBadges > 0
                      ? 'bg-teal-700 hover:bg-teal-800 text-white shadow-sm'
                      : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                  }`}
                >
                  <Award className="w-3 h-3" strokeWidth={2.3} />
                  <span>Đổi tất cả (+{totalExchangeBadges})</span>
                </button>
              </div>

              <div className="space-y-1.5">
                {FOSSIL_CATALOG.map((fossil) => {
                  const qty = fossils[fossil.id] ?? 0;
                  const isRare = fossil.rarity === 'rare';
                  return (
                    <div
                      key={fossil.id}
                      className={`rounded-xl border px-2.5 py-2 flex items-center gap-2.5 transition-colors ${
                        isRare
                          ? 'bg-amber-50/70 border-amber-200'
                          : 'bg-white border-stone-200'
                      }`}
                    >
                      <div
                        className={`w-11 h-11 rounded-lg border flex items-center justify-center p-1 shrink-0 ${
                          isRare
                            ? 'bg-amber-100/80 border-amber-300'
                            : 'bg-[#F3ECE0] border-stone-200'
                        }`}
                      >
                        <img
                          src={getFossilThumbUrl(fossil.id)}
                          alt={fossil.name}
                          className="w-full h-full object-contain [image-rendering:pixelated]"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-extrabold text-stone-900 truncate">
                            {fossil.name}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                              isRare
                                ? 'bg-amber-100 text-amber-800 border-amber-300'
                                : 'bg-stone-100 text-stone-600 border-stone-200'
                            }`}
                          >
                            {fossil.rarityLabel}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-stone-500">
                          <span className="font-bold text-stone-700 tabular-nums">
                            Đang có: {qty}
                          </span>
                          <span className="inline-flex items-center gap-0.5 font-bold text-teal-700">
                            <Award className="w-3 h-3 text-teal-600" strokeWidth={2.2} />
                            +{fossil.badgeValue} Huy hiệu
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={qty <= 0}
                        onClick={() => onExchangeFossil(fossil.id)}
                        className={`h-8 px-3 rounded-lg text-[11px] font-extrabold whitespace-nowrap shrink-0 transition-transform active:scale-95 ${
                          qty > 0
                            ? 'bg-teal-700 hover:bg-teal-800 text-white shadow-sm'
                            : 'bg-stone-100 text-stone-400 cursor-not-allowed'
                        }`}
                      >
                        Đổi
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-stone-200 bg-white p-5 flex flex-col items-center text-center gap-2.5">
              <div className="w-14 h-14 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center shadow-inner">
                <Award className="w-8 h-8 text-teal-600" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-extrabold tabular-nums">
                  <Sparkles className="w-3 h-3" />
                  <span>Bạn có {archaeologyBadges.toLocaleString()} Huy hiệu khảo cổ</span>
                </div>
                <h3 className="text-sm font-extrabold text-stone-900 pt-1">
                  Tiệm hóa thạch sắp mở cửa
                </h3>
                <p className="text-xs text-stone-500 max-w-xs leading-relaxed">
                  Hãy dùng Máy Dò Hóa Thạch để quét cát nóng, thu thập hóa thạch và đổi lấy Huy hiệu khảo cổ tích trữ trước nhé!
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ===== MERGED FROM: src/components/UpgradeStallModal.tsx =====
interface UpgradeStallModalProps {
  coins: number;
  oreInventory: OreInventoryMap;
  hoaThanLevel: UpgradeLevel;
  ritaEscanorLevel: UpgradeLevel;
  equippedUpgradeId: UpgradeItemId | null;
  onBuyHoaThanLevel1: () => void;
  onUpgradeHoaThanLevel2: () => void;
  onUpgradeHoaThanLevel3: () => void;
  onBuyRitaEscanorLevel1: () => void;
  onUpgradeRitaEscanorLevel2: () => void;
  onUpgradeRitaEscanorLevel3: () => void;
  onToggleEquipItem: (itemId: UpgradeItemId) => void;
  onClose: () => void;
}

export const UpgradeStallModal: React.FC<UpgradeStallModalProps> = ({
  coins,
  oreInventory,
  hoaThanLevel,
  ritaEscanorLevel,
  equippedUpgradeId,
  onBuyHoaThanLevel1,
  onUpgradeHoaThanLevel2,
  onUpgradeHoaThanLevel3,
  onBuyRitaEscanorLevel1,
  onUpgradeRitaEscanorLevel2,
  onUpgradeRitaEscanorLevel3,
  onToggleEquipItem,
  onClose,
}) => {
  const [notice, setNotice] = useState<string | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<UpgradeItemId | null>(null);
  const [infoTier, setInfoTier] = useState<1 | 2 | 3 | null>(null);

  const getItemLevel = (id: UpgradeItemId): UpgradeLevel =>
    id === 'rita_escanor_axe' ? ritaEscanorLevel : hoaThanLevel;

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((cur) => (cur === msg ? null : cur));
    }, 2800);
  };

  const toggleInfo = (lv: 1 | 2 | 3) => {
    setInfoTier((cur) => (cur === lv ? null : lv));
  };

  const activeMeta = selectedItemId ? getUpgradeItemMeta(selectedItemId) : null;
  const activeLevel: UpgradeLevel = selectedItemId ? getItemLevel(selectedItemId) : 0;
  const isSelectedEquipped =
    selectedItemId !== null &&
    equippedUpgradeId === selectedItemId &&
    activeLevel > 0;

  const activePreviewLv: 1 | 2 | 3 =
    activeLevel >= 3 ? 3 : activeLevel === 2 ? 2 : 1;

  const activeInfoSpec =
    activeMeta && infoTier
      ? activeMeta.tiers.find((t) => t.level === infoTier) ?? null
      : null;

  const handleActionForTier = (itemId: UpgradeItemId, level: 1 | 2 | 3) => {
    const meta = getUpgradeItemMeta(itemId);
    const tier = meta.tiers.find((t) => t.level === level);
    if (!tier || tier.comingSoon) return;
    if (!canAffordUpgradeTier(tier, coins, oreInventory)) return;

    if (itemId === 'rita_escanor_axe') {
      if (level === 1 && ritaEscanorLevel === 0) {
        onBuyRitaEscanorLevel1();
        showNotice(
          'Đã sở hữu Rìu Rita Escanor (Cấp 1 · Base)! Đã lưu vào V.Phẩm Nâng cấp.'
        );
      } else if (level === 2 && ritaEscanorLevel === 1) {
        onUpgradeRitaEscanorLevel2();
        showNotice(
          'Nâng cấp vĩnh viễn thành công lên Rìu Rita Cấp 2 · Mặt Trời Khổng Lồ!'
        );
      } else if (level === 3 && ritaEscanorLevel === 2) {
        onUpgradeRitaEscanorLevel3();
        showNotice(
          'Đột phá tối thượng! Rìu Rita Escanor đã lên Cấp 3 · Trảm Liệt Địa Cầu!'
        );
      }
      return;
    }

    if (level === 1 && hoaThanLevel === 0) {
      onBuyHoaThanLevel1();
      showNotice(
        'Đã sở hữu Quyền trượng Hỏa Thần (Cấp 1)! Đã lưu vào V.Phẩm Nâng cấp.'
      );
    } else if (level === 2 && hoaThanLevel === 1) {
      onUpgradeHoaThanLevel2();
      showNotice(
        'Nâng cấp vĩnh viễn thành công lên Cấp 2 · Hỏa Thần Thức Tỉnh!'
      );
    } else if (level === 3 && hoaThanLevel === 2) {
      onUpgradeHoaThanLevel3();
      showNotice('Đột phá tối thượng! Quyền trượng Hỏa Thần đã lên Cấp 3!');
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[96vw] sm:max-w-4xl max-h-[88dvh] rounded-3xl border-4 border-stone-900 bg-[#FFF8F0] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-[#450A0A] via-[#7F1D1D] to-[#B45309] text-white border-b-2 border-stone-900">
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-amber-400/20 border border-amber-300/40 flex items-center justify-center shrink-0">
              <Flame className="w-3.5 h-3.5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[11px] sm:text-xs font-extrabold leading-tight truncate">
                Quầy Nâng Cấp
              </h2>
              <p className="hidden text-[11px] text-amber-100/85 truncate">
                Season 1 &amp; Season 2 · Lô số 5 Thị Trấn
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-black/35 border border-amber-200/30 text-amber-100 font-bold text-xs sm:text-sm tabular-nums">
              <Coins className="w-3.5 h-3.5 text-yellow-300" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng quầy nâng cấp"
              onClick={onClose}
              className="w-6 h-6 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
          {notice && (
            <div
              role="status"
              className="rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-extrabold text-emerald-800 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {!activeMeta ? (
            /* Step 1: Seasonal Relic Showcase List (Season 2 + Season 1) */
            <div className="space-y-3">
              {SEASONAL_UPGRADE_ITEMS.map((item) => {
                const itemLv = getItemLevel(item.id);
                const isEquipped =
                  equippedUpgradeId === item.id && itemLv > 0;
                const previewLv: 1 | 2 | 3 =
                  itemLv >= 3 ? 3 : itemLv === 2 ? 2 : 1;
                const thumb = getUpgradeItemThumbUrl(item.id, previewLv);
                const isSeason2 = item.seasonNumber === 2;

                return (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setSelectedItemId(item.id);
                      setInfoTier(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedItemId(item.id);
                        setInfoTier(null);
                      }
                    }}
                    className={`group cursor-pointer rounded-2xl border-2 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4 shadow-sm hover:shadow-md transition-all ${
                      isSeason2
                        ? 'border-amber-400 hover:border-amber-500 bg-gradient-to-br from-amber-50 via-[#FFFDF7] to-yellow-50'
                        : 'border-red-300 hover:border-red-500 bg-gradient-to-br from-rose-50 via-[#FFFBF4] to-amber-50'
                    }`}
                  >
                    <div
                      className={`w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-2xl border-2 border-amber-400/85 flex items-center justify-center p-2 shadow-inner relative ${
                        isSeason2
                          ? 'bg-gradient-to-b from-[#451A03] to-[#92400E]'
                          : 'bg-gradient-to-b from-[#450A0A] to-[#7F1D1D]'
                      }`}
                    >
                      <img
                        src={thumb}
                        alt={item.name}
                        className="w-full h-full object-contain [image-rendering:pixelated] group-hover:scale-105 transition-transform"
                      />
                      {itemLv > 0 && (
                        <span className="absolute -bottom-2 px-2 py-0.5 rounded-lg bg-amber-400 border border-stone-900 text-stone-950 text-[10px] font-black shadow">
                          Lv.{itemLv}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 text-center sm:text-left space-y-1.5">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-lg text-white text-[10px] font-black uppercase tracking-wide ${
                            isSeason2 ? 'bg-amber-600' : 'bg-red-700'
                          }`}
                        >
                          Season {item.seasonNumber}
                        </span>
                        {isSeason2 && (
                          <span className="px-2 py-0.5 rounded-lg bg-yellow-400 text-stone-950 border border-amber-600/40 text-[10px] font-black uppercase">
                            Mới
                          </span>
                        )}
                        <h3 className="text-base sm:text-lg font-black text-stone-900">
                          {item.name}
                        </h3>
                        {itemLv === 0 ? (
                          <span className="px-2 py-0.5 rounded-lg bg-stone-200 text-stone-700 text-[11px] font-extrabold">
                            Chưa sở hữu
                          </span>
                        ) : itemLv === 1 ? (
                          <span className="px-2 py-0.5 rounded-lg bg-orange-100 text-orange-800 border border-orange-300 text-[11px] font-extrabold">
                            Cấp 1 (Base)
                          </span>
                        ) : itemLv === 2 ? (
                          <span className="px-2 py-0.5 rounded-lg bg-red-600 text-white text-[11px] font-extrabold inline-flex items-center gap-1">
                            <Sparkles className="w-3 h-3" />
                            Cấp 2 · Vĩnh viễn
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-red-700 to-amber-600 text-white text-[11px] font-extrabold inline-flex items-center gap-1 shadow-sm">
                            <Sparkles className="w-3 h-3" />
                            Cấp 3 · Tối thượng
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-stone-700 leading-relaxed">
                        {item.subtitle}
                      </p>

                      <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <span
                          className={`min-h-[38px] px-4 py-1.5 rounded-xl text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 shadow-sm transition-colors ${
                            isSeason2
                              ? 'bg-amber-600 group-hover:bg-amber-700'
                              : 'bg-red-700 group-hover:bg-red-800'
                          }`}
                        >
                          {isSeason2 ? (
                            <Sun className="w-4 h-4 text-yellow-200" />
                          ) : (
                            <Flame className="w-4 h-4 text-amber-300" />
                          )}
                          <span>Bấm vào để xem các cấp &amp; nâng cấp</span>
                        </span>

                        {itemLv > 0 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleEquipItem(item.id);
                            }}
                            className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 transition-transform active:scale-95 ${
                              isEquipped
                                ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm'
                                : 'bg-stone-800 hover:bg-stone-900 text-white shadow-sm'
                            }`}
                          >
                            <Wand2 className="w-4 h-4" />
                            <span>
                              {isEquipped
                                ? 'Đang trang bị (Cất)'
                                : 'Trang bị lên tay'}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Step 2: Compact Single-Row 3-Tier View */
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl border border-amber-200 px-3 py-2 shadow-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedItemId(null);
                      setInfoTier(null);
                    }}
                    className="min-h-[34px] px-2.5 py-1 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-extrabold transition-colors shrink-0"
                  >
                    ← Quay lại
                  </button>
                  <img
                    src={getUpgradeItemThumbUrl(activeMeta.id, activePreviewLv)}
                    alt={activeMeta.name}
                    className="w-6 h-6 object-contain [image-rendering:pixelated] shrink-0"
                  />
                  <span className="px-1.5 py-0.5 rounded-md bg-stone-800 text-white text-[10px] font-black uppercase shrink-0">
                    S{activeMeta.seasonNumber}
                  </span>
                  <span className="text-xs sm:text-sm font-black text-stone-900 truncate">
                    {activeMeta.name}
                  </span>
                </div>

                {activeLevel > 0 && (
                  <button
                    type="button"
                    onClick={() => onToggleEquipItem(activeMeta.id)}
                    className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-transform active:scale-95 ${
                      isSelectedEquipped
                        ? 'bg-amber-500 hover:bg-amber-600 text-white'
                        : 'bg-red-700 hover:bg-red-800 text-white'
                    }`}
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>
                      {isSelectedEquipped
                        ? 'Đang trang bị (Cất)'
                        : 'Trang bị lên tay'}
                    </span>
                  </button>
                )}
              </div>

              {/* Info Box toggled by clicking 'i' on any tier */}
              {activeInfoSpec && (
                <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/95 px-3.5 py-2.5 shadow-sm flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-black text-amber-950">
                      <Info className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>
                        {activeInfoSpec.comingSoon
                          ? `Thông tin ${activeInfoSpec.label}:`
                          : `Mở khóa ở ${activeInfoSpec.label}:`}
                      </span>
                    </div>
                    <ul className="space-y-0.5 text-[11px] font-medium text-stone-800">
                      {activeInfoSpec.highlights.map((eff) => (
                        <li key={eff} className="flex items-start gap-1.5">
                          <span className="text-amber-600 font-black">•</span>
                          <span>{eff}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    aria-label="Đóng thông tin cấp"
                    onClick={() => setInfoTier(null)}
                    className="w-7 h-7 rounded-lg bg-amber-200/70 hover:bg-amber-300 text-amber-950 flex items-center justify-center shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* 3 Tiers in 1 Compact Horizontal Row */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3 items-stretch">
                {activeMeta.tiers.map((tier) => {
                  const isOwned = !tier.comingSoon && activeLevel >= tier.level;
                  const isPrevUnlocked = activeLevel >= tier.level - 1;
                  const canCraft =
                    !tier.comingSoon &&
                    activeLevel === tier.level - 1 &&
                    canAffordUpgradeTier(tier, coins, oreInventory);
                  const thumb = getUpgradeItemThumbUrl(activeMeta.id, tier.level);

                  const badgeBg =
                    tier.level === 1
                      ? 'bg-orange-600'
                      : tier.level === 2
                        ? 'bg-red-700'
                        : 'bg-gradient-to-r from-red-800 to-amber-600';

                  const iconBg =
                    activeMeta.id === 'rita_escanor_axe'
                      ? 'bg-gradient-to-b from-[#451A03] to-[#92400E] border-amber-400'
                      : tier.level === 1
                        ? 'bg-[#FAF1E2] border-amber-200'
                        : tier.level === 2
                          ? 'bg-[#450A0A] border-amber-400'
                          : 'bg-gradient-to-b from-[#450A0A] to-[#7F1D1D] border-amber-400';

                  if (tier.comingSoon) {
                    return (
                      <div
                        key={tier.level}
                        className="rounded-2xl border-2 border-stone-300 bg-gradient-to-b from-stone-100 to-amber-50/50 p-2 sm:p-3 flex flex-col justify-between gap-2"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-1">
                            <span className="px-1.5 py-0.5 rounded-md bg-stone-700 text-amber-200 text-[10px] sm:text-[11px] font-black">
                              Cấp {tier.level}
                            </span>
                            <button
                              type="button"
                              aria-label={`Xem chi tiết Cấp ${tier.level}`}
                              onClick={() => toggleInfo(tier.level)}
                              className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                                infoTier === tier.level
                                  ? 'bg-amber-500 border-amber-600 text-white'
                                  : 'bg-white hover:bg-amber-100 border-stone-300 text-stone-700'
                              }`}
                            >
                              <Info className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <div
                              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center p-1 shrink-0 relative overflow-hidden ${iconBg}`}
                            >
                              <img
                                src={thumb}
                                alt={tier.label}
                                className="w-full h-full object-contain [image-rendering:pixelated] opacity-40 blur-[0.5px]"
                              />
                              <Lock className="w-3.5 h-3.5 text-amber-200 absolute" />
                            </div>
                            <div className="text-[11px] sm:text-xs font-extrabold text-stone-800 leading-tight">
                              {tier.label}
                            </div>
                          </div>

                          <div className="rounded-lg bg-stone-200/75 border border-stone-300 px-2 py-1.5 text-[10px] font-bold text-stone-600 text-center">
                            Sắp ra mắt
                          </div>
                        </div>

                        <div className="w-full min-h-[34px] px-2 py-1.5 rounded-xl bg-stone-200 text-stone-600 text-[10px] sm:text-xs font-black flex items-center justify-center gap-1 cursor-not-allowed">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>Coming Soon</span>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={tier.level}
                      className={`rounded-2xl border-2 p-2 sm:p-3 flex flex-col justify-between gap-2 ${
                        isOwned
                          ? tier.level === 3
                            ? 'border-amber-500 bg-gradient-to-b from-amber-50 via-rose-50/70 to-red-50'
                            : tier.level === 2
                              ? 'border-red-400 bg-gradient-to-b from-red-50/70 to-amber-50/60'
                              : 'border-emerald-300 bg-emerald-50/60'
                          : canCraft
                            ? 'border-amber-400 bg-white shadow-sm'
                            : 'border-stone-200 bg-white'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`px-1.5 py-0.5 rounded-md text-white text-[10px] sm:text-[11px] font-black ${badgeBg}`}
                          >
                            Cấp {tier.level}
                          </span>
                          <button
                            type="button"
                            aria-label={`Xem chi tiết Cấp ${tier.level}`}
                            onClick={() => toggleInfo(tier.level)}
                            className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                              infoTier === tier.level
                                ? 'bg-amber-500 border-amber-600 text-white'
                                : 'bg-stone-100 hover:bg-amber-100 border-stone-300 text-stone-700'
                            }`}
                          >
                            <Info className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <div
                            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center p-1 shrink-0 ${iconBg}`}
                          >
                            <img
                              src={thumb}
                              alt={tier.label}
                              className="w-full h-full object-contain [image-rendering:pixelated]"
                            />
                          </div>
                          <div className="text-[11px] sm:text-xs font-extrabold text-stone-900 leading-tight">
                            {tier.label}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1">
                          <span
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[10px] font-bold tabular-nums ${
                              coins >= tier.coins
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                : 'bg-rose-50 border-rose-200 text-rose-700'
                            }`}
                          >
                            <Coins className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                            {tier.coins.toLocaleString()}
                          </span>
                          {tier.ingredients.map((req) => {
                            const ore = ORE_BY_ID[req.oreId];
                            const have = oreInventory[req.oreId] ?? 0;
                            const enough = have >= req.qty;
                            return (
                              <span
                                key={req.oreId}
                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[10px] font-bold tabular-nums ${
                                  enough
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                    : 'bg-rose-50 border-rose-200 text-rose-700'
                                }`}
                              >
                                <img
                                  src={getOreThumbUrl(req.oreId)}
                                  alt={ore.name}
                                  className="w-3 h-3 object-contain [image-rendering:pixelated] shrink-0"
                                />
                                {have}/{req.qty}
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      {!isPrevUnlocked ? (
                        <div className="w-full min-h-[34px] px-2 py-1.5 rounded-xl bg-stone-100 text-stone-500 text-[10px] sm:text-[11px] font-bold flex items-center justify-center gap-1">
                          <Lock className="w-3 h-3 shrink-0" />
                          <span>Cần Cấp {tier.level - 1}</span>
                        </div>
                      ) : !isOwned ? (
                        <button
                          type="button"
                          disabled={!canCraft}
                          onClick={() =>
                            handleActionForTier(activeMeta.id, tier.level)
                          }
                          className={`w-full min-h-[34px] px-2 py-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold transition-transform active:scale-95 ${
                            canCraft
                              ? tier.level === 3
                                ? 'bg-gradient-to-r from-red-700 to-amber-600 hover:from-red-800 hover:to-amber-700 text-white shadow-sm'
                                : tier.level === 2
                                  ? 'bg-red-700 hover:bg-red-800 text-white shadow-sm'
                                  : 'bg-orange-600 hover:bg-orange-700 text-white shadow-sm'
                              : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                          }`}
                        >
                          {tier.level === 1
                            ? 'Mua Cấp 1'
                            : `Nâng Cấp ${tier.level}`}
                        </button>
                      ) : (
                        <div
                          className={`w-full min-h-[34px] px-2 py-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1 ${
                            tier.level === 3
                              ? 'bg-amber-100 text-amber-900'
                              : tier.level === 2
                                ? 'bg-red-100 text-red-800'
                                : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {tier.level === 3
                              ? 'Đã tối thượng'
                              : tier.level === 2
                                ? 'Đã thức tỉnh'
                                : 'Đã sở hữu'}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ===== MERGED FROM: src/components/ForgeModal.tsx =====
interface ForgeModalProps {
  coins: number;
  ownsPickaxe: boolean;
  isHoldingPickaxe: boolean;
  pickaxeDurability: number;
  oreInventory: OreInventoryMap;
  jewelryInventory: JewelryInventoryMap;
  onBuyPickaxe: () => void;
  onToggleHoldPickaxe: () => void;
  onRepairPickaxe: () => void;
  onForgeJewelry: (jewelry: JewelryMeta) => void;
  onSellJewelrySelection: (selection: Partial<Record<JewelryId, number>>) => void;
  onClose: () => void;
}

type ForgeTab = 'craft' | 'sell';

export const ForgeModal: React.FC<ForgeModalProps> = ({
  coins,
  ownsPickaxe,
  isHoldingPickaxe,
  pickaxeDurability,
  oreInventory,
  jewelryInventory,
  onBuyPickaxe,
  onToggleHoldPickaxe,
  onRepairPickaxe,
  onForgeJewelry,
  onSellJewelrySelection,
  onClose,
}) => {
  const [tab, setTab] = useState<ForgeTab>('craft');
  const [craftToast, setCraftToast] = useState<string | null>(null);
  const [selectedQty, setSelectedQty] = useState<
    Partial<Record<JewelryId, number>>
  >({});

  useEffect(() => {
    setSelectedQty((prev) => {
      const next: Partial<Record<JewelryId, number>> = {};
      for (const j of JEWELRY_CATALOG) {
        const avail = jewelryInventory[j.id] ?? 0;
        const cur = prev[j.id] ?? 0;
        if (avail > 0 && cur > 0) {
          next[j.id] = Math.min(avail, cur);
        }
      }
      return next;
    });
  }, [jewelryInventory]);

  const totalJewelryOwned = useMemo(
    () =>
      JEWELRY_CATALOG.reduce(
        (sum, j) => sum + Math.max(0, jewelryInventory[j.id] ?? 0),
        0
      ),
    [jewelryInventory]
  );

  const market = useMemo(() => getDailyMarketSnapshot(), []);

  const { totalSelectedCount, totalSelectedCoins } = useMemo(() => {
    let count = 0;
    let earned = 0;
    for (const j of JEWELRY_CATALOG) {
      const qty = Math.min(
        jewelryInventory[j.id] ?? 0,
        selectedQty[j.id] ?? 0
      );
      if (qty > 0) {
        count += qty;
        earned += qty * getMarketJewelrySellPrice(j, market);
      }
    }
    return { totalSelectedCount: count, totalSelectedCoins: earned };
  }, [jewelryInventory, selectedQty, market]);

  const pickaxeThumb = getPickaxeThumbUrl();
  const canAffordPickaxe = coins >= WOODEN_PICKAXE_ITEM.price;
  const repairCost = getPickaxeRepairCost(pickaxeDurability);
  const canAffordRepair = coins >= repairCost;

  const handleForge = (j: JewelryMeta) => {
    if (!canForgeJewelry(j, oreInventory)) return;
    onForgeJewelry(j);
    setCraftToast(`Rèn thành công ${j.name}! Đã cất vào Điện thoại > Khoáng sản.`);
    window.setTimeout(() => {
      setCraftToast((cur) => (cur?.includes(j.name) ? null : cur));
    }, 2600);
  };

  const handleStepJewelryQty = (id: JewelryId, delta: number) => {
    const avail = jewelryInventory[id] ?? 0;
    if (avail <= 0) return;
    setSelectedQty((prev) => {
      const nextVal = Math.max(0, Math.min(avail, (prev[id] ?? 0) + delta));
      const copy = { ...prev };
      if (nextVal <= 0) delete copy[id];
      else copy[id] = nextVal;
      return copy;
    });
  };

  const handleToggleJewelry = (id: JewelryId) => {
    const avail = jewelryInventory[id] ?? 0;
    if (avail <= 0) return;
    setSelectedQty((prev) => {
      if ((prev[id] ?? 0) > 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: avail };
    });
  };

  const handleSelectAllJewelry = () => {
    const next: Partial<Record<JewelryId, number>> = {};
    for (const j of JEWELRY_CATALOG) {
      const avail = jewelryInventory[j.id] ?? 0;
      if (avail > 0) next[j.id] = avail;
    }
    setSelectedQty(next);
  };

  const handleConfirmSell = () => {
    if (totalSelectedCount <= 0) return;
    onSellJewelrySelection(selectedQty);
    setSelectedQty({});
  };

  const jewelryCatalogReversed = useMemo(
    () => [...JEWELRY_CATALOG].reverse(),
    []
  );
  const ownedJewelryList = jewelryCatalogReversed.filter(
    (j) => (jewelryInventory[j.id] ?? 0) > 0
  );

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[96vw] sm:max-w-5xl max-h-[90dvh] rounded-3xl border-4 border-stone-900 bg-[#FAF4EA] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Warm Anvil Header + Compact Icon-Only Pickaxe Utility */}
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-gradient-to-r from-[#261B16] via-[#5C2912] to-[#9A3412] text-white border-b-2 border-stone-900">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-orange-500/25 border border-orange-300/35 flex items-center justify-center shrink-0">
              <Anvil className="w-3.5 h-3.5 text-amber-300" />
            </div>
            <h2 className="text-[11px] sm:text-xs font-extrabold leading-tight truncate">
              Lò Rèn Thị Trấn
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Compact Pickaxe Icon Utility (Buy / Equip / Repair) */}
            <div className="flex items-center gap-1 rounded-xl bg-black/30 border border-white/15 p-0.5">
              {!ownsPickaxe ? (
                <button
                  type="button"
                  disabled={!canAffordPickaxe}
                  onClick={onBuyPickaxe}
                  title={`Mua Cuốc Gỗ (${WOODEN_PICKAXE_ITEM.price} Xu)`}
                  aria-label={`Mua Cuốc Gỗ ${WOODEN_PICKAXE_ITEM.price} Xu`}
                  className={`h-7 px-2 rounded-lg inline-flex items-center gap-1 text-[11px] font-extrabold whitespace-nowrap transition-transform active:scale-95 tabular-nums ${
                    canAffordPickaxe
                      ? 'bg-amber-500 hover:bg-amber-400 text-stone-950'
                      : 'bg-white/10 text-stone-400 cursor-not-allowed'
                  }`}
                >
                  <img
                    src={pickaxeThumb}
                    alt="Cuốc gỗ"
                    className="w-4 h-4 object-contain [image-rendering:pixelated]"
                  />
                  <span>{WOODEN_PICKAXE_ITEM.price} Xu</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onToggleHoldPickaxe}
                    title={
                      isHoldingPickaxe
                        ? `Đang cầm cuốc (${pickaxeDurability}/${PICKAXE_MAX_DURABILITY}) · Bấm để cất`
                        : `Độ bền cuốc ${pickaxeDurability}/${PICKAXE_MAX_DURABILITY} · Bấm để cầm`
                    }
                    aria-label="Cầm hoặc cất cuốc gỗ"
                    className={`h-7 px-2 rounded-lg inline-flex items-center gap-1 text-[11px] font-extrabold tabular-nums transition-colors ${
                      isHoldingPickaxe
                        ? 'bg-amber-400 text-stone-950'
                        : 'bg-white/10 hover:bg-white/20 text-amber-100'
                    }`}
                  >
                    <img
                      src={pickaxeThumb}
                      alt="Cuốc gỗ"
                      className="w-4 h-4 object-contain [image-rendering:pixelated]"
                    />
                    <span
                      className={
                        pickaxeDurability <= 0
                          ? 'text-rose-300'
                          : isHoldingPickaxe
                            ? 'text-stone-950'
                            : 'text-amber-100'
                      }
                    >
                      {pickaxeDurability}/{PICKAXE_MAX_DURABILITY}
                    </span>
                  </button>

                  {repairCost > 0 && (
                    <button
                      type="button"
                      disabled={!canAffordRepair}
                      onClick={onRepairPickaxe}
                      title={`Sửa cuốc (${repairCost} Xu)`}
                      aria-label={`Sửa cuốc ${repairCost} Xu`}
                      className={`h-7 px-2 rounded-lg inline-flex items-center gap-1 text-[11px] font-extrabold tabular-nums transition-transform active:scale-95 ${
                        canAffordRepair
                          ? 'bg-orange-500 hover:bg-orange-400 text-white'
                          : 'bg-white/10 text-stone-400 cursor-not-allowed'
                      }`}
                    >
                      <Wrench className="w-3 h-3 shrink-0" />
                      <span>{repairCost}</span>
                    </button>
                  )}
                </>
              )}
            </div>

            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-black/35 border border-amber-200/30 text-amber-100 font-bold text-xs sm:text-sm tabular-nums whitespace-nowrap">
              <Coins className="w-3.5 h-3.5 text-yellow-300 shrink-0" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>

            <button
              type="button"
              aria-label="Đóng lò rèn"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Single Top Bar: Slim Mode Buttons + Inline 4 Ore Shard Stock */}
        <div className="px-3 py-1.5 bg-white border-b border-stone-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTab('craft')}
              className={`h-8 px-3 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                tab === 'craft'
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              <Hammer className="w-3.5 h-3.5" />
              <span>Rèn Trang Sức ({JEWELRY_CATALOG.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setTab('sell')}
              className={`h-8 px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                tab === 'sell'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              <Gem className="w-3.5 h-3.5" />
              <span>Bán Trang Sức ({totalJewelryOwned})</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {ORE_CATALOG.map((ore) => (
              <div
                key={ore.id}
                title={ore.name}
                className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#FAF5EC] border border-stone-200/80 whitespace-nowrap"
              >
                <img
                  src={getOreThumbUrl(ore.id)}
                  alt={ore.name}
                  className="w-5 h-5 object-contain [image-rendering:pixelated] shrink-0"
                />
                <span className="hidden lg:inline text-[11px] font-bold text-stone-700">
                  {ore.name}
                </span>
                <span className="text-[11px] font-extrabold text-stone-950 tabular-nums">
                  x{oreInventory[ore.id] ?? 0}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Daily Market Bulletin (Moonlighter-style) */}
        <div className="px-3.5 py-1.5 bg-[#F2EBE0] border-b border-stone-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-1.5 font-extrabold text-stone-800 min-w-0">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span className="truncate">
              Bảng giá {market.dateLabel}: {market.headline}
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap tabular-nums">
            {ORE_CATALOG.map((ore) => {
              const rate = market.ores[ore.id];
              const price = getMarketOreBuyPrice(ore.id, market);
              const isUp = rate.pctChange > 0;
              const isDown = rate.pctChange < 0;
              return (
                <div
                  key={ore.id}
                  title={`Giá thu mua tham khảo ${ore.name} hôm nay`}
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border font-bold ${
                    isUp
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : isDown
                        ? 'bg-rose-50 border-rose-200 text-rose-800'
                        : 'bg-white border-stone-200 text-stone-600'
                  }`}
                >
                  <img
                    src={getOreThumbUrl(ore.id)}
                    alt={ore.name}
                    className="w-3.5 h-3.5 object-contain [image-rendering:pixelated]"
                  />
                  <span>{price} Xu</span>
                  <span className="text-[10px] font-extrabold">
                    {formatPctBadge(rate.pctChange)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tab 1: 6-Per-Row Compact Jewelry Grid */}
        {tab === 'craft' && (
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
            {craftToast && (
              <div
                role="status"
                className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-800 flex items-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{craftToast}</span>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
              {jewelryCatalogReversed.map((item) => {
                const craftable = canForgeJewelry(item, oreInventory);
                const owned = jewelryInventory[item.id] ?? 0;
                const isDiamond = item.tier === 'diamond';

                return (
                  <div
                    key={item.id}
                    title={item.description}
                    className={`rounded-2xl border-2 p-2 flex flex-col justify-between transition-colors ${
                      isDiamond
                        ? craftable
                          ? 'border-sky-400 bg-gradient-to-b from-sky-50 to-white shadow-sm'
                          : 'border-sky-200 bg-gradient-to-b from-sky-50/45 to-white'
                        : craftable
                          ? 'border-orange-300 bg-white shadow-sm'
                          : 'border-stone-200 bg-white/85'
                    }`}
                  >
                    <div>
                      <div
                        className={`relative w-full aspect-square max-h-[76px] rounded-xl border flex items-center justify-center p-1.5 ${
                          isDiamond
                            ? 'bg-sky-100/70 border-sky-200'
                            : craftable
                              ? 'bg-amber-50 border-amber-200'
                              : 'bg-[#F5EDE0] border-stone-200'
                        }`}
                      >
                        <img
                          src={getJewelryThumbUrl(item.id)}
                          alt={item.name}
                          className="w-full h-full object-contain [image-rendering:pixelated]"
                        />
                        {owned > 0 && (
                          <span className="absolute top-1 right-1.5 text-[10px] font-extrabold text-stone-700 tabular-nums">
                            x{owned}
                          </span>
                        )}
                      </div>

                      <h3
                        title={item.name}
                        className="mt-1.5 text-[11px] font-extrabold text-stone-900 line-clamp-2 min-h-[26px] text-center leading-[1.2] flex items-center justify-center"
                      >
                        {item.name}
                      </h3>

                      {/* Compact Required Ores */}
                      <div className="mt-1 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 min-h-[20px]">
                        {item.ingredients.map((ing) => {
                          const ore = ORE_BY_ID[ing.oreId];
                          const have = oreInventory[ing.oreId] ?? 0;
                          const enough = have >= ing.qty;
                          return (
                            <div
                              key={ing.oreId}
                              title={`${ore.name}: ${have}/${ing.qty}`}
                              className={`inline-flex items-center gap-0.5 text-[10px] font-extrabold tabular-nums ${
                                enough ? 'text-emerald-700' : 'text-rose-700'
                              }`}
                            >
                              <img
                                src={getOreThumbUrl(ing.oreId)}
                                alt={ore.name}
                                className="w-3.5 h-3.5 object-contain [image-rendering:pixelated]"
                              />
                              <span>
                                {have}/{ing.qty}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-1.5 pt-1.5 border-t border-stone-100 flex flex-col items-center gap-1">
                      {(() => {
                        const mktPrice = getMarketJewelrySellPrice(item, market);
                        const pct = market.jewelry[item.id]?.pctChange ?? 0;
                        return (
                          <div className="inline-flex items-center gap-1 text-[11px] font-extrabold tabular-nums">
                            <Coins className="w-3 h-3 text-amber-500" />
                            <span
                              className={
                                pct > 0
                                  ? 'text-emerald-700'
                                  : pct < 0
                                    ? 'text-rose-700'
                                    : 'text-amber-700'
                              }
                            >
                              {mktPrice} Xu
                            </span>
                            {pct !== 0 && (
                              <span
                                className={`text-[9.5px] font-extrabold px-1 rounded ${
                                  pct > 0
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-rose-100 text-rose-700'
                                }`}
                              >
                                {formatPctBadge(pct)}
                              </span>
                            )}
                          </div>
                        );
                      })()}

                      <button
                        type="button"
                        disabled={!craftable}
                        onClick={() => handleForge(item)}
                        className={`w-full py-1.5 px-2 rounded-lg text-[11px] font-extrabold whitespace-nowrap transition-transform active:scale-95 ${
                          craftable
                            ? isDiamond
                              ? 'bg-sky-600 hover:bg-sky-700 text-white shadow-sm'
                              : 'bg-orange-600 hover:bg-orange-700 text-white shadow-sm'
                            : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                        }`}
                      >
                        Rèn ngay
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Bán Trang Sức */}
        {tab === 'sell' && (
          <>
            <div className="flex-1 overflow-y-auto p-3.5">
              {ownedJewelryList.length === 0 ? (
                <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-center p-6 text-stone-500">
                  <Gem className="w-10 h-10 text-stone-300 mb-2" />
                  <p className="text-sm font-bold text-stone-700">
                    Chưa có trang sức nào trong túi
                  </p>
                  <p className="text-xs text-stone-500 mt-1">
                    Đào khoáng sản ở Sa Mạc rồi rèn tại mục Rèn Trang Sức nhé.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {ownedJewelryList.map((item) => {
                    const avail = jewelryInventory[item.id] ?? 0;
                    const sel = selectedQty[item.id] ?? 0;
                    const isSelected = sel > 0;
                    return (
                      <div
                        key={item.id}
                        className={`rounded-2xl border-2 p-2.5 flex flex-col gap-2 transition-colors ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-50/70'
                            : 'border-stone-200 bg-white'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleJewelry(item.id)}
                          className="flex items-center gap-2.5 text-left"
                        >
                          <div className="w-12 h-12 rounded-xl bg-[#FAF1E2] border border-stone-200 flex items-center justify-center shrink-0 p-1">
                            <img
                              src={getJewelryThumbUrl(item.id)}
                              alt={item.name}
                              className="w-full h-full object-contain [image-rendering:pixelated]"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-extrabold text-stone-900 truncate">
                              {item.name}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-bold text-stone-500 tabular-nums">
                              <span>Có: x{avail}</span>
                              <span>·</span>
                              {(() => {
                                const mktPrice = getMarketJewelrySellPrice(item, market);
                                const pct = market.jewelry[item.id]?.pctChange ?? 0;
                                return (
                                  <>
                                    <span
                                      className={`font-extrabold ${
                                        pct > 0
                                          ? 'text-emerald-700'
                                          : pct < 0
                                            ? 'text-rose-700'
                                            : 'text-amber-700'
                                      }`}
                                    >
                                      {mktPrice} Xu/món
                                    </span>
                                    {pct !== 0 && (
                                      <>
                                        <span className="text-[10px] line-through text-stone-400">
                                          {item.sellPrice}
                                        </span>
                                        <span
                                          className={`inline-flex items-center gap-0.5 text-[10px] font-extrabold px-1 rounded ${
                                            pct > 0
                                              ? 'bg-emerald-100 text-emerald-800'
                                              : 'bg-rose-100 text-rose-700'
                                          }`}
                                        >
                                          {pct > 0 ? (
                                            <TrendingUp className="w-2.5 h-2.5" />
                                          ) : (
                                            <TrendingDown className="w-2.5 h-2.5" />
                                          )}
                                          {formatPctBadge(pct)}
                                        </span>
                                      </>
                                    )}
                                  </>
                                );
                              })()}
                            </div>
                          </div>
                        </button>

                        <div className="flex items-center justify-between pt-1 border-t border-stone-100">
                          <span className="text-[11px] font-bold text-stone-600">
                            Số lượng bán
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-label={`Giảm ${item.name}`}
                              onClick={() => handleStepJewelryQty(item.id, -1)}
                              className="w-7 h-7 rounded-lg bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-700"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-extrabold text-stone-900 tabular-nums">
                              {sel}
                            </span>
                            <button
                              type="button"
                              aria-label={`Tăng ${item.name}`}
                              onClick={() => handleStepJewelryQty(item.id, 1)}
                              className="w-7 h-7 rounded-lg bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-700"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {ownedJewelryList.length > 0 && (
              <div className="px-4 py-2.5 bg-white border-t border-stone-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSelectAllJewelry}
                    className="h-9 px-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-extrabold"
                  >
                    Chọn tất cả
                  </button>
                  {totalSelectedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedQty({})}
                      className="h-9 px-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-600 text-xs font-bold"
                    >
                      Bỏ chọn
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  disabled={totalSelectedCount <= 0}
                  onClick={handleConfirmSell}
                  className={`h-9 px-4 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-transform active:scale-95 tabular-nums ${
                    totalSelectedCount > 0
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                      : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                  }`}
                >
                  <Coins className="w-3.5 h-3.5" />
                  <span>
                    {totalSelectedCount > 0
                      ? `Bán ${totalSelectedCount} món (+${totalSelectedCoins.toLocaleString()} Xu)`
                      : 'Chọn trang sức để bán'}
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
