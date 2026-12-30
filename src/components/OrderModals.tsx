import React, { useEffect, useState } from 'react';
import { Clock, Coins, Trash2, Truck, X, CheckCircle2, ScrollText } from 'lucide-react';
import { FishInventoryMap, JewelryInventoryMap, OreInventoryMap } from '../data/activityCatalogs';
import { canFulfillOxcartSlip, formatCooldownMinutesSeconds, getOxcartReqName, getOxcartReqOwned, getOxcartSlipReward, OxcartOrderSlip, OxcartRequirement, canDeliverWholeVillageOrder, DailyVillageOrderState, getTotalVillageOrderReward, getVillageOrderItemName, getVillageOrderItemReward, getVillageOrderOwnedCount, VillageOrderRequirement } from '../data/xomCuiOrders';
import { getFishThumbUrl, getJewelryThumbUrl, getOreThumbUrl } from '../engine/itemSpriteRenderer';

// ===== MERGED FROM: src/components/OxcartOrderModal.tsx =====
interface OxcartOrderModalProps {
  coins: number;
  slips: OxcartOrderSlip[];
  fishInventory: FishInventoryMap;
  oreInventory: OreInventoryMap;
  jewelryInventory: JewelryInventoryMap;
  onDeliverSlip: (slipId: string) => void;
  onDeleteSlip: (slipId: string) => void;
  onClose: () => void;
}

const OxcartItemIcon: React.FC<{ req: OxcartRequirement }> = ({ req }) => {
  if (req.kind === 'fish') {
    return (
      <img
        src={getFishThumbUrl(req.fishId)}
        alt={getOxcartReqName(req)}
        className="w-6 h-5 object-contain [image-rendering:pixelated]"
      />
    );
  }
  if (req.kind === 'ore') {
    return (
      <img
        src={getOreThumbUrl(req.oreId)}
        alt={getOxcartReqName(req)}
        className="w-6 h-6 object-contain [image-rendering:pixelated]"
      />
    );
  }
  return (
    <img
      src={getJewelryThumbUrl(req.jewelryId)}
      alt={getOxcartReqName(req)}
      className="w-6 h-6 object-contain [image-rendering:pixelated]"
    />
  );
};

export const OxcartOrderModal: React.FC<OxcartOrderModalProps> = ({
  coins,
  slips,
  fishInventory,
  oreInventory,
  jewelryInventory,
  onDeliverSlip,
  onDeleteSlip,
  onClose,
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-2 sm:p-3"
      onClick={onClose}
    >
      {/* Light-blue Hay Day style compact 2x4 board */}
      <div
        className="w-full max-w-[760px] max-h-[92dvh] rounded-2xl border-4 border-sky-700 bg-[#DFF1FF] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Light-blue Header */}
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-[#BFE2FF] border-b-2 border-sky-400 text-sky-950">
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Truck className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[11px] sm:text-xs font-extrabold tracking-tight leading-tight truncate">
                Đơn Hàng Xe Bò
              </h2>
              <p className="hidden text-[11px] text-sky-900 font-semibold truncate">
                2 hàng × 4 đơn · Cá & Khoáng sản (+15% Xu) · Xóa đơn chờ 30p
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center gap-1 text-[11px] sm:text-xs font-extrabold text-amber-800 tabular-nums whitespace-nowrap">
              <Coins className="w-3.5 h-3.5 text-amber-600" />
              <span>{coins} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng bảng đơn hàng Xe bò"
              onClick={onClose}
              className="w-6 h-6 rounded-lg bg-sky-700/15 hover:bg-sky-700/25 text-sky-950 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-sky-700"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Always 2 Rows × 4 Columns Grid */}
        <div className="flex-1 overflow-auto p-2.5 sm:p-3 bg-[#E6F4FF]">
          <div className="grid grid-cols-4 gap-2 min-w-[540px]">
            {slips.map((slip, idx) => {
              if (slip.kind === 'cooldown') {
                const remainMs = Math.max(0, slip.readyAt - nowMs);
                return (
                  <article
                    key={slip.id}
                    className="relative rounded-xl border-2 border-dashed border-sky-300 bg-sky-50/85 p-2 pt-3 flex flex-col items-center justify-center text-center min-h-[154px]"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-sky-400 border-2 border-white shadow-sm"
                    />
                    <span className="text-[10px] font-extrabold text-sky-800">
                      Đơn #{idx + 1}
                    </span>
                    <div className="my-1.5 w-8 h-8 rounded-full bg-sky-100 border border-sky-200 flex items-center justify-center text-sky-700">
                      <Clock className="w-4 h-4" />
                    </div>
                    <p className="text-[11px] font-bold text-sky-900 leading-tight">
                      Chờ đơn mới
                    </p>
                    <p className="mt-0.5 text-sm font-black text-sky-700 tabular-nums">
                      {formatCooldownMinutesSeconds(remainMs)}
                    </p>
                  </article>
                );
              }

              const ready = canFulfillOxcartSlip(
                slip,
                fishInventory,
                oreInventory,
                jewelryInventory
              );
              const reward = getOxcartSlipReward(slip);

              return (
                <article
                  key={slip.id}
                  className={`relative rounded-xl border-2 p-2 pt-3 flex flex-col justify-between min-h-[154px] transition-colors ${
                    ready
                      ? 'border-emerald-500 bg-[#FFFDF6] shadow-sm'
                      : 'border-sky-200 bg-[#F9FCFF]'
                  }`}
                >
                  {/* Physical red board tack centered on top of each paper slip */}
                  <span
                    aria-hidden="true"
                    className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-rose-600 border-2 border-white shadow-sm"
                  />

                  <div>
                    <div className="flex items-center justify-between gap-1 pb-1.5 border-b border-sky-100">
                      <div className="min-w-0">
                        <h3 className="text-[11px] font-extrabold text-slate-900 truncate leading-tight">
                          #{idx + 1} · {slip.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteSlip(slip.id)}
                        title="Xóa đơn này (30 phút sau có đơn mới)"
                        aria-label={`Xóa đơn số ${idx + 1}`}
                        className="w-6 h-6 rounded-md text-rose-600 hover:bg-rose-50 hover:text-rose-700 flex items-center justify-center shrink-0 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* 2 Compact Required Items */}
                    <div className="mt-1.5 space-y-1.5">
                      {slip.items.map((req, rIdx) => {
                        const owned = getOxcartReqOwned(
                          req,
                          fishInventory,
                          oreInventory,
                          jewelryInventory
                        );
                        const enough = owned >= req.qty;
                        const name = getOxcartReqName(req);

                        return (
                          <div
                            key={`${slip.id}_${rIdx}`}
                            className="flex items-center gap-1.5"
                          >
                            <div className="w-7 h-7 rounded-md bg-sky-50 border border-sky-100 flex items-center justify-center shrink-0">
                              <OxcartItemIcon req={req} />
                            </div>
                            <div className="flex-1 min-w-0 leading-tight">
                              <p className="text-[11px] font-bold text-slate-800 truncate">
                                {req.qty} {name}
                              </p>
                              <p
                                className={`text-[10px] font-bold tabular-nums ${
                                  enough ? 'text-emerald-700' : 'text-rose-700'
                                }`}
                              >
                                Túi: {owned}/{req.qty}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Payout & Deliver Action */}
                  <div className="mt-2 pt-1.5 border-t border-sky-100 flex items-center justify-between gap-1.5">
                    <span className="text-[11px] font-extrabold text-amber-700 tabular-nums whitespace-nowrap">
                      +{reward} Xu
                    </span>
                    <button
                      type="button"
                      disabled={!ready}
                      onClick={() => onDeliverSlip(slip.id)}
                      className={`h-7 px-2.5 rounded-lg text-[11px] font-extrabold whitespace-nowrap transition-transform active:scale-95 ${
                        ready
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                          : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {ready ? 'Giao' : 'Thiếu'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// ===== MERGED FROM: src/components/VillageOrderModal.tsx =====
interface VillageOrderModalProps {
  coins: number;
  orderState: DailyVillageOrderState;
  fishInventory: FishInventoryMap;
  oreInventory: OreInventoryMap;
  jewelryInventory: JewelryInventoryMap;
  onDeliverWholeOrder: () => void;
  onClose: () => void;
}

const VillageOrderIcon: React.FC<{ req: VillageOrderRequirement }> = ({ req }) => {
  if (req.kind === 'ore') {
    return (
      <img
        src={getOreThumbUrl(req.oreId)}
        alt={getVillageOrderItemName(req)}
        className="w-8 h-8 object-contain [image-rendering:pixelated]"
      />
    );
  }
  if (req.kind === 'jewelry') {
    return (
      <img
        src={getJewelryThumbUrl(req.jewelryId)}
        alt={getVillageOrderItemName(req)}
        className="w-8 h-8 object-contain [image-rendering:pixelated]"
      />
    );
  }
  const sampleFishId = req.rarity === 'common' ? 'ca_ro_dong' : 'ca_dieu_hong';
  return (
    <img
      src={getFishThumbUrl(sampleFishId)}
      alt={getVillageOrderItemName(req)}
      className="w-9 h-7 object-contain [image-rendering:pixelated]"
    />
  );
};

function getReqSubtitle(req: VillageOrderRequirement): string {
  switch (req.kind) {
    case 'jewelry':
      return 'Trang sức';
    case 'ore':
      return 'Khoáng sản';
    case 'fish_tier':
      return req.rarity === 'common' ? 'Cá thường' : 'Cá trung';
  }
}

export const VillageOrderModal: React.FC<VillageOrderModalProps> = ({
  coins,
  orderState,
  fishInventory,
  oreInventory,
  jewelryInventory,
  onDeliverWholeOrder,
  onClose,
}) => {
  const totalCount = orderState.items.length;
  const readyCount = orderState.items.filter((req) =>
    orderState.completed
      ? true
      : getVillageOrderOwnedCount(
          req,
          fishInventory,
          oreInventory,
          jewelryInventory
        ) >= req.qty
  ).length;
  const progressPct =
    totalCount > 0 ? Math.round((readyCount / totalCount) * 100) : 0;
  const totalReward = getTotalVillageOrderReward(orderState);
  const canDeliverAll = canDeliverWholeVillageOrder(
    orderState,
    fishInventory,
    oreInventory,
    jewelryInventory
  );

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-2 sm:p-3"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[680px] max-h-[92dvh] rounded-2xl border-4 border-[#5C3418] bg-[#FAF1DC] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Slim Header */}
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-[#7D241E] text-[#FFF8E7] border-b-2 border-[#4A1712]">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-[#5C1814] border border-[#F4C46A]/45 flex items-center justify-center shrink-0">
              <ScrollText className="w-3.5 h-3.5 text-[#FDE68A]" />
            </div>
            <h2 className="text-[11px] sm:text-xs font-extrabold tracking-tight truncate">
              Đơn Hàng Thị Trấn
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center gap-1 text-[11px] sm:text-xs font-extrabold text-[#FEF08A] tabular-nums whitespace-nowrap">
              <Coins className="w-3.5 h-3.5 text-[#FACC15]" />
              <span>{coins} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng bảng đơn hàng Thị Trấn"
              onClick={onClose}
              className="w-6 h-6 rounded-lg bg-black/25 hover:bg-black/40 text-white flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Single Unified Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
          {/* Compact Inline Progress Strip */}
          <div className="flex items-center gap-3 text-xs font-extrabold text-[#3E230E]">
            <span className="tabular-nums whitespace-nowrap">
              Đủ {readyCount}/{totalCount} món
            </span>
            <div className="flex-1 h-2 rounded-full bg-[#DEC99D] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  orderState.completed || canDeliverAll
                    ? 'bg-emerald-600'
                    : 'bg-amber-600'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-amber-800 tabular-nums whitespace-nowrap">
              +{totalReward} Xu (gồm thưởng +22%)
            </span>
          </div>

          {/* Compact Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {orderState.items.map((req) => {
              const owned = getVillageOrderOwnedCount(
                req,
                fishInventory,
                oreInventory,
                jewelryInventory
              );
              const enough = orderState.completed || owned >= req.qty;
              const missing = Math.max(0, req.qty - owned);
              const reward = getVillageOrderItemReward(req);
              const name = getVillageOrderItemName(req);

              return (
                <article
                  key={req.id}
                  className={`rounded-xl border p-2 flex flex-col items-center text-center transition-colors ${
                    orderState.completed
                      ? 'border-emerald-300 bg-emerald-50/75'
                      : enough
                        ? 'border-emerald-500 bg-white shadow-sm'
                        : 'border-[#D7C094] bg-white'
                  }`}
                >
                  <div className="w-full flex items-center justify-between text-[10px] font-bold leading-none">
                    <span className="text-[#78512D] truncate">
                      {getReqSubtitle(req)}
                    </span>
                    {enough ? (
                      <span className="inline-flex items-center gap-0.5 text-emerald-700 font-extrabold shrink-0">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Đủ</span>
                      </span>
                    ) : (
                      <span className="text-rose-700 font-extrabold tabular-nums shrink-0">
                        -{missing}
                      </span>
                    )}
                  </div>

                  <div
                    className={`my-1.5 w-11 h-11 rounded-xl border flex items-center justify-center ${
                      enough
                        ? 'bg-emerald-50 border-emerald-200'
                        : 'bg-[#FAF1DF] border-[#E6D4AE]'
                    }`}
                  >
                    <VillageOrderIcon req={req} />
                  </div>

                  <h3 className="text-xs font-extrabold text-[#231409] leading-tight line-clamp-1 w-full">
                    {name}
                  </h3>

                  <div className="mt-1 w-full pt-1 border-t border-[#EFE3C8] flex items-center justify-between text-[11px] font-extrabold tabular-nums">
                    <span className={enough ? 'text-emerald-700' : 'text-rose-700'}>
                      {orderState.completed ? `Giao ${req.qty}` : `${owned}/${req.qty}`}
                    </span>
                    <span className="text-amber-700">+{reward}</span>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Inline Delivery Bar */}
          <div className="pt-2 border-t border-[#DFC99B] flex flex-wrap items-center justify-between gap-2.5">
            <p className="text-xs font-semibold text-[#4E2F15]">
              {orderState.completed
                ? 'Đã hoàn thành đơn hàng Thị Trấn hôm nay.'
                : canDeliverAll
                  ? 'Đã đủ toàn bộ cá & khoáng sản, sẵn sàng giao trọn đơn.'
                  : 'Cần chuẩn bị đủ toàn bộ cá, mảnh quặng & trang sức mới giao được.'}
            </p>

            {orderState.completed ? (
              <div className="min-h-[38px] px-4 py-1.5 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap">
                <CheckCircle2 className="w-4 h-4" />
                <span>Đã giao hôm nay</span>
              </div>
            ) : (
              <button
                type="button"
                disabled={!canDeliverAll}
                onClick={onDeliverWholeOrder}
                className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap transition-transform active:scale-95 tabular-nums ${
                  canDeliverAll
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                    : 'bg-slate-300 text-slate-600 cursor-not-allowed'
                }`}
              >
                {canDeliverAll
                  ? `Giao Trọn Đơn (+${totalReward} Xu)`
                  : `Chưa đủ toàn bộ (${readyCount}/${totalCount})`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
