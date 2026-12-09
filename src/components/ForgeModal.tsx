import React, { useEffect, useMemo, useState } from 'react';
import {
  Anvil,
  Check,
  Coins,
  Gem,
  Hammer,
  Minus,
  Pickaxe,
  Plus,
  ShoppingBag,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import {
  canForgeJewelry,
  getPickaxeRepairCost,
  JEWELRY_CATALOG,
  JewelryId,
  JewelryInventoryMap,
  JewelryMeta,
  ORE_BY_ID,
  ORE_CATALOG,
  OreInventoryMap,
  PICKAXE_MAX_DURABILITY,
  WOODEN_PICKAXE_ITEM,
} from '../data/miningCatalog';
import {
  getJewelryThumbUrl,
  getOreThumbUrl,
  getPickaxeThumbUrl,
} from '../engine/mineralSpriteRenderer';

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

type ForgeTab = 'pickaxe' | 'craft' | 'sell';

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
  const [tab, setTab] = useState<ForgeTab>(() =>
    ownsPickaxe ? 'craft' : 'pickaxe'
  );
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
        earned += qty * j.sellPrice;
      }
    }
    return { totalSelectedCount: count, totalSelectedCoins: earned };
  }, [jewelryInventory, selectedQty]);

  const pickaxeThumb = getPickaxeThumbUrl();
  const canAffordPickaxe = coins >= WOODEN_PICKAXE_ITEM.price;
  const repairCost = getPickaxeRepairCost(pickaxeDurability);
  const canAffordRepair = coins >= repairCost;
  const durabilityPct = Math.max(
    0,
    Math.min(100, Math.round((pickaxeDurability / PICKAXE_MAX_DURABILITY) * 100))
  );

  const handleForge = (j: JewelryMeta) => {
    if (!canForgeJewelry(j, oreInventory)) return;
    onForgeJewelry(j);
    setCraftToast(`Rèn thành công ${j.name}! Đã lưu vào Điện thoại > Khoáng sản.`);
    window.setTimeout(() => {
      setCraftToast((cur) =>
        cur?.includes(j.name) ? null : cur
      );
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

  const ownedJewelryList = JEWELRY_CATALOG.filter(
    (j) => (jewelryInventory[j.id] ?? 0) > 0
  );

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[94vw] sm:max-w-5xl max-h-[88dvh] rounded-3xl border-4 border-stone-800 bg-[#FDF8F2] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Warm Charcoal & Ember Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-stone-800 via-amber-900 to-orange-800 text-white border-b-2 border-stone-900">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/25 border border-amber-300/30 flex items-center justify-center">
              <Anvil className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold leading-tight">
                Lò Rèn Thị Trấn
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black/35 border border-amber-200/30 text-amber-100 font-bold text-xs sm:text-sm tabular-nums">
              <Coins className="w-4 h-4 text-yellow-300" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng lò rèn"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3 Clean Functional Tabs */}
        <div className="px-4 pt-3 flex items-center gap-2 border-b border-stone-200 pb-2.5 bg-white/75 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => setTab('pickaxe')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              tab === 'pickaxe'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-stone-100 text-stone-800 hover:bg-stone-200'
            }`}
          >
            <Pickaxe className="w-4 h-4" />
            <span>Mua & Sửa Cuốc</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('craft')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              tab === 'craft'
                ? 'bg-orange-600 text-white shadow-sm'
                : 'bg-stone-100 text-stone-800 hover:bg-stone-200'
            }`}
          >
            <Hammer className="w-4 h-4" />
            <span>Rèn Trang Sức</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('sell')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              tab === 'sell'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-stone-100 text-stone-800 hover:bg-stone-200'
            }`}
          >
            <Gem className="w-4 h-4" />
            <span>Bán Trang Sức ({totalJewelryOwned})</span>
          </button>
        </div>

        {/* Tab 1: Mua & Sửa Cuốc */}
        {tab === 'pickaxe' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 via-white to-orange-50 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5 shadow-sm">
              <div className="w-28 h-28 shrink-0 rounded-2xl bg-[#FFF6DC] border-2 border-amber-200 flex items-center justify-center p-2.5 shadow-inner">
                <img
                  src={pickaxeThumb}
                  alt={WOODEN_PICKAXE_ITEM.name}
                  className="w-full h-full object-contain [image-rendering:pixelated]"
                />
              </div>

              <div className="flex-1 text-center sm:text-left space-y-2.5 min-w-0">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h3 className="text-base sm:text-lg font-extrabold text-stone-900">
                    {WOODEN_PICKAXE_ITEM.name}
                  </h3>
                  {ownsPickaxe && (
                    <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-extrabold inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      Đã sở hữu
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  {WOODEN_PICKAXE_ITEM.description}
                </p>

                {ownsPickaxe ? (
                  <div className="max-w-md space-y-1.5 mx-auto sm:mx-0">
                    <div className="flex items-center justify-between text-xs font-bold tabular-nums">
                      <span className="text-stone-700">Độ bền cuốc</span>
                      <span
                        className={
                          pickaxeDurability <= 0
                            ? 'text-rose-600 font-extrabold'
                            : pickaxeDurability <= 8
                              ? 'text-amber-700 font-extrabold'
                              : 'text-emerald-700 font-extrabold'
                        }
                      >
                        {pickaxeDurability}/{PICKAXE_MAX_DURABILITY} lần đào
                        {pickaxeDurability <= 0 ? ' (Đã hỏng)' : ''}
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-stone-200 overflow-hidden border border-stone-300/60">
                      <div
                        className={`h-full rounded-full transition-[width] duration-200 ${
                          pickaxeDurability <= 0
                            ? 'bg-rose-500'
                            : durabilityPct <= 28
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                        }`}
                        style={{ width: `${durabilityPct}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <p className="text-xs font-semibold text-amber-800">
                    Độ bền tối đa {PICKAXE_MAX_DURABILITY} lần đào · Sửa toàn bộ với giá{' '}
                    {WOODEN_PICKAXE_ITEM.fullRepairPrice} Xu.
                  </p>
                )}

                <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                  {!ownsPickaxe ? (
                    <button
                      type="button"
                      disabled={!canAffordPickaxe}
                      onClick={onBuyPickaxe}
                      className={`min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-extrabold inline-flex items-center gap-2 transition-transform active:scale-95 ${
                        canAffordPickaxe
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md'
                          : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                      }`}
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Mua Cuốc Gỗ • {WOODEN_PICKAXE_ITEM.price} Xu</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={onToggleHoldPickaxe}
                        className={`min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-extrabold inline-flex items-center gap-2 transition-transform active:scale-95 ${
                          isHoldingPickaxe
                            ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-md'
                            : 'bg-stone-800 hover:bg-stone-900 text-white shadow-md'
                        }`}
                      >
                        <Pickaxe className="w-4 h-4" />
                        <span>
                          {isHoldingPickaxe ? 'Cất cuốc' : 'Cầm cuốc lên tay'}
                        </span>
                      </button>

                      {repairCost > 0 && (
                        <button
                          type="button"
                          disabled={!canAffordRepair}
                          onClick={onRepairPickaxe}
                          className={`min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-extrabold inline-flex items-center gap-2 transition-transform active:scale-95 ${
                            canAffordRepair
                              ? 'bg-orange-600 hover:bg-orange-700 text-white shadow-md'
                              : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                          }`}
                        >
                          <Wrench className="w-4 h-4" />
                          <span>Sửa cuốc • {repairCost} Xu</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Rèn Trang Sức */}
        {tab === 'craft' && (
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
            {/* Current Ore Shard Stock Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white rounded-2xl border border-stone-200 p-2.5">
              {ORE_CATALOG.map((ore) => (
                <div
                  key={ore.id}
                  className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl bg-stone-50 border border-stone-200/80"
                >
                  <img
                    src={getOreThumbUrl(ore.id)}
                    alt={ore.name}
                    className="w-8 h-8 object-contain [image-rendering:pixelated] shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-stone-700 truncate">
                      {ore.name}
                    </div>
                    <div className="text-xs font-extrabold text-stone-950 tabular-nums">
                      x{oreInventory[ore.id] ?? 0}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {craftToast && (
              <div
                role="status"
                className="rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-extrabold text-emerald-800 flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{craftToast}</span>
              </div>
            )}

            {/* Recipes Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {JEWELRY_CATALOG.map((item) => {
                const craftable = canForgeJewelry(item, oreInventory);
                const owned = jewelryInventory[item.id] ?? 0;
                const isDiamond = item.tier === 'diamond';

                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border-2 p-3 flex items-center gap-3.5 transition-colors ${
                      isDiamond
                        ? 'border-sky-300 bg-gradient-to-br from-sky-50 via-white to-indigo-50 md:col-span-2'
                        : craftable
                          ? 'border-amber-300 bg-white'
                          : 'border-stone-200 bg-stone-50/70'
                    }`}
                  >
                    <div
                      className={`w-16 h-16 shrink-0 rounded-2xl border flex items-center justify-center p-1.5 ${
                        isDiamond
                          ? 'bg-sky-100/70 border-sky-300'
                          : 'bg-[#FAF1E2] border-stone-200'
                      }`}
                    >
                      <img
                        src={getJewelryThumbUrl(item.id)}
                        alt={item.name}
                        className="w-full h-full object-contain [image-rendering:pixelated]"
                      />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-sm font-extrabold text-stone-900 truncate">
                            {item.name}
                          </span>
                          {isDiamond && (
                            <span className="px-1.5 py-0.5 rounded bg-sky-600 text-white text-[10px] font-extrabold shrink-0">
                              Độc bản
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-bold text-stone-500 tabular-nums shrink-0">
                          Có: {owned}
                        </span>
                      </div>

                      <p className="text-[11px] text-stone-600 line-clamp-1">
                        {item.description}
                      </p>

                      {/* Required Ores */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {item.ingredients.map((ing) => {
                          const ore = ORE_BY_ID[ing.oreId];
                          const have = oreInventory[ing.oreId] ?? 0;
                          const enough = have >= ing.qty;
                          return (
                            <div
                              key={ing.oreId}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] font-bold tabular-nums ${
                                enough
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                  : 'bg-rose-50 border-rose-200 text-rose-700'
                              }`}
                            >
                              <img
                                src={getOreThumbUrl(ing.oreId)}
                                alt={ore.name}
                                className="w-3.5 h-3.5 object-contain [image-rendering:pixelated]"
                              />
                              <span>
                                {ore.name}: {have}/{ing.qty}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <div className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-700 tabular-nums">
                        <Coins className="w-3.5 h-3.5 text-amber-500" />
                        <span>{item.sellPrice} Xu</span>
                      </div>
                      <button
                        type="button"
                        disabled={!craftable}
                        onClick={() => handleForge(item)}
                        className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-transform active:scale-95 ${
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

        {/* Tab 3: Bán Trang Sức */}
        {tab === 'sell' && (
          <>
            <div className="flex-1 overflow-y-auto p-4">
              {ownedJewelryList.length === 0 ? (
                <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-center p-6 text-stone-500">
                  <Gem className="w-10 h-10 text-stone-300 mb-2" />
                  <p className="text-sm font-bold text-stone-700">
                    Chưa có trang sức nào trong túi
                  </p>
                  <p className="text-xs text-stone-500 mt-1">
                    Đào khoáng sản ở Sa Mạc rồi quay lại tab Rèn Trang Sức để chế tác nhé.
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
                            <div className="mt-0.5 flex items-center gap-2 text-[11px] font-bold text-stone-500 tabular-nums">
                              <span>Có: x{avail}</span>
                              <span>·</span>
                              <span className="text-amber-700 font-extrabold">
                                {item.sellPrice} Xu/món
                              </span>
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
              <div className="px-4 py-3 bg-white border-t border-stone-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSelectAllJewelry}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-extrabold"
                  >
                    Chọn tất cả
                  </button>
                  {totalSelectedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedQty({})}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-600 text-xs font-bold"
                    >
                      Bỏ chọn
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  disabled={totalSelectedCount <= 0}
                  onClick={handleConfirmSell}
                  className={`min-h-[42px] px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-transform active:scale-95 tabular-nums ${
                    totalSelectedCount > 0
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md'
                      : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                  }`}
                >
                  <Coins className="w-4 h-4" />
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
