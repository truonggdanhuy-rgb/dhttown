import React, { useEffect, useMemo, useState } from 'react';
import {
  Anvil,
  Coins,
  Gem,
  Hammer,
  Minus,
  Plus,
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
        <div className="flex items-center justify-between gap-2 px-4 py-2 bg-gradient-to-r from-[#261B16] via-[#5C2912] to-[#9A3412] text-white border-b-2 border-stone-900">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-orange-500/25 border border-orange-300/35 flex items-center justify-center shrink-0">
              <Anvil className="w-4 h-4 text-amber-300" />
            </div>
            <h2 className="text-sm sm:text-base font-extrabold leading-tight truncate">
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
                  <span>+{WOODEN_PICKAXE_ITEM.price} Xu</span>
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
        <div className="px-3.5 py-2 bg-white border-b border-stone-200 flex flex-wrap items-center justify-between gap-2">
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
                      <div className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-700 tabular-nums">
                        <Coins className="w-3 h-3 text-amber-500" />
                        <span>{item.sellPrice} Xu</span>
                      </div>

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
