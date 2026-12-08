import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Coins, ScrollText, X } from 'lucide-react';
import { FarmInventoryState } from '../data/farmCatalog';
import { FishInventoryMap } from '../data/fishingCatalog';
import {
  canDeliverWholeVillageOrder,
  DailyVillageOrderState,
  formatMidnightCountdown,
  getMsUntilLocalMidnight,
  getTotalVillageOrderReward,
  getVillageOrderItemName,
  getVillageOrderItemReward,
  getVillageOrderOwnedCount,
  VillageOrderRequirement,
} from '../data/xomCuiOrders';
import { getFishThumbUrl } from '../engine/fishSpriteRenderer';
import { getPlantThumbUrl, warmPlantSprites } from '../engine/plantSpriteRenderer';
import { FarmProduceIcon, FarmProductIcon } from './FarmItemIcon';

interface VillageOrderModalProps {
  coins: number;
  orderState: DailyVillageOrderState;
  farmInventory: FarmInventoryState;
  fishInventory: FishInventoryMap;
  onDeliverWholeOrder: () => void;
  onClose: () => void;
}

const VillageOrderIcon: React.FC<{ req: VillageOrderRequirement }> = ({ req }) => {
  if (req.kind === 'crop') {
    return (
      <img
        src={getPlantThumbUrl(req.plantId)}
        alt={getVillageOrderItemName(req)}
        className="w-11 h-11 object-contain [image-rendering:pixelated]"
      />
    );
  }
  if (req.kind === 'produce') {
    return <FarmProduceIcon produceId={req.produceId} className="w-11 h-11" />;
  }
  if (req.kind === 'product') {
    return <FarmProductIcon productId={req.productId} className="w-11 h-11" />;
  }
  const sampleFishId = req.rarity === 'common' ? 'ca_ro_dong' : 'ca_dieu_hong';
  return (
    <img
      src={getFishThumbUrl(sampleFishId)}
      alt={getVillageOrderItemName(req)}
      className="w-12 h-10 object-contain [image-rendering:pixelated]"
    />
  );
};

function getReqSubtitle(req: VillageOrderRequirement): string {
  switch (req.kind) {
    case 'crop':
      return 'Nông sản';
    case 'produce':
      return 'Sản vật chuồng';
    case 'product':
      return 'Món bếp';
    case 'fish_tier':
      return req.rarity === 'common'
        ? 'Cá thường bất kỳ'
        : 'Cá trung bất kỳ';
  }
}

export const VillageOrderModal: React.FC<VillageOrderModalProps> = ({
  coins,
  orderState,
  farmInventory,
  fishInventory,
  onDeliverWholeOrder,
  onClose,
}) => {
  const [countdownMs, setCountdownMs] = useState(() =>
    getMsUntilLocalMidnight()
  );

  useEffect(() => {
    warmPlantSprites();
    const timer = window.setInterval(() => {
      setCountdownMs(getMsUntilLocalMidnight());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const totalCount = orderState.items.length;
  const readyCount = orderState.items.filter((req) =>
    orderState.completed
      ? true
      : getVillageOrderOwnedCount(req, farmInventory, fishInventory) >= req.qty
  ).length;
  const progressPct =
    totalCount > 0 ? Math.round((readyCount / totalCount) * 100) : 0;
  const totalReward = getTotalVillageOrderReward(orderState);
  const canDeliverAll = canDeliverWholeVillageOrder(
    orderState,
    farmInventory,
    fishInventory
  );

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90dvh] rounded-2xl border-4 border-[#5C3418] bg-[#FAF1DC] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 bg-[#7D241E] text-[#FFF8E7] border-b-4 border-[#4A1712]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#5C1814] border border-[#F4C46A]/45 flex items-center justify-center shrink-0">
              <ScrollText className="w-5 h-5 text-[#FDE68A]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight leading-tight truncate">
                Đơn Hàng Xóm Củi
              </h2>
              <p className="text-xs text-[#FDE68A] font-medium tabular-nums truncate flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Đổi đơn mới lúc 00:00 đêm · Còn{' '}
                  {formatMidnightCountdown(countdownMs)}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#FEF08A] tabular-nums whitespace-nowrap">
              <Coins className="w-4 h-4 text-[#FACC15]" />
              <span>{coins} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng bảng đơn hàng Xóm Củi"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-black/25 hover:bg-black/40 text-white flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Visual Progress Bar & Total Reward Summary */}
        <div className="px-4 py-3 bg-[#F2E3C2] border-b-2 border-[#D9BE8B]">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-extrabold text-[#3E230E]">
            <span className="tabular-nums">
              {orderState.completed
                ? `Đã giao trọn đơn hôm nay (${totalCount}/${totalCount} món)`
                : `Đủ nguyên liệu: ${readyCount} / ${totalCount} món`}
            </span>
            <span className="text-amber-800 tabular-nums">
              Tổng nhận: +{totalReward} Xu (giá gốc)
            </span>
          </div>
          <div className="mt-2 h-2.5 w-full rounded-full bg-[#DEC99D] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                orderState.completed || canDeliverAll
                  ? 'bg-emerald-600'
                  : 'bg-amber-600'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Clear Visual Grid of Daily Requirements */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {orderState.items.map((req) => {
              const owned = getVillageOrderOwnedCount(
                req,
                farmInventory,
                fishInventory
              );
              const enough = orderState.completed || owned >= req.qty;
              const missing = Math.max(0, req.qty - owned);
              const reward = getVillageOrderItemReward(req);
              const name = getVillageOrderItemName(req);

              return (
                <article
                  key={req.id}
                  className={`relative rounded-xl border-2 p-3 flex flex-col items-center text-center transition-colors ${
                    orderState.completed
                      ? 'border-emerald-300 bg-emerald-50/75'
                      : enough
                        ? 'border-emerald-500 bg-white shadow-sm'
                        : 'border-[#D7C094] bg-white'
                  }`}
                >
                  {/* Status Indicator Top-Right */}
                  <div className="w-full flex items-center justify-between text-[11px] font-bold">
                    <span className="text-[#78512D] truncate">
                      {getReqSubtitle(req)}
                    </span>
                    {enough ? (
                      <span className="inline-flex items-center gap-0.5 text-emerald-700 font-extrabold shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Đủ</span>
                      </span>
                    ) : (
                      <span className="text-rose-700 font-extrabold tabular-nums shrink-0">
                        Thiếu {missing}
                      </span>
                    )}
                  </div>

                  {/* Centered Clear Item Icon */}
                  <div
                    className={`my-2 w-16 h-16 rounded-2xl border flex items-center justify-center ${
                      enough
                        ? 'bg-emerald-50 border-emerald-200'
                        : 'bg-[#FAF1DF] border-[#E6D4AE]'
                    }`}
                  >
                    <VillageOrderIcon req={req} />
                  </div>

                  {/* Bold Item Name */}
                  <h3 className="text-sm font-extrabold text-[#231409] leading-tight line-clamp-1">
                    {name}
                  </h3>

                  {/* Owned / Required + Reward */}
                  <div className="mt-1.5 w-full pt-1.5 border-t border-[#EFE3C8] flex items-center justify-between text-xs font-extrabold tabular-nums">
                    <span className={enough ? 'text-emerald-700' : 'text-rose-700'}>
                      {orderState.completed
                        ? `Đã giao ${req.qty}`
                        : `Có ${owned}/${req.qty}`}
                    </span>
                    <span className="text-amber-700">+{reward} Xu</span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Single Whole-Order Footer Action */}
        <div className="px-4 py-3 bg-[#F2E3C2] border-t-2 border-[#D9BE8B] flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold text-[#4E2F15]">
            {orderState.completed
              ? 'Đơn hàng hôm nay đã hoàn tất. Hẹn quay lại vào ngày mai.'
              : canDeliverAll
                ? 'Tất cả nguyên liệu đã sẵn sàng để giao cùng lúc.'
                : 'Cần chuẩn bị đủ toàn bộ các món trên bảng mới giao được.'}
          </p>

          {orderState.completed ? (
            <div className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap">
              <CheckCircle2 className="w-4 h-4" />
              <span>Đã giao hôm nay</span>
            </div>
          ) : (
            <button
              type="button"
              disabled={!canDeliverAll}
              onClick={onDeliverWholeOrder}
              className={`min-h-[44px] px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap transition-transform active:scale-95 tabular-nums ${
                canDeliverAll
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md'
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
  );
};
