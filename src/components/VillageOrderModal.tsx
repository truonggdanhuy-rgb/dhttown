import React, { useEffect } from 'react';
import { CheckCircle2, Coins, ScrollText, X } from 'lucide-react';
import { FarmInventoryState } from '../data/farmCatalog';
import { FishInventoryMap } from '../data/fishingCatalog';
import {
  canDeliverWholeVillageOrder,
  DailyVillageOrderState,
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
        className="w-8 h-8 object-contain [image-rendering:pixelated]"
      />
    );
  }
  if (req.kind === 'produce') {
    return <FarmProduceIcon produceId={req.produceId} className="w-8 h-8" />;
  }
  if (req.kind === 'product') {
    return <FarmProductIcon productId={req.productId} className="w-8 h-8" />;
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
    case 'crop':
      return 'Nông sản';
    case 'produce':
      return 'Sản vật';
    case 'product':
      return 'Món bếp';
    case 'fish_tier':
      return req.rarity === 'common' ? 'Cá thường' : 'Cá trung';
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
  useEffect(() => {
    warmPlantSprites();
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
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-2 sm:p-3"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[680px] max-h-[92dvh] rounded-2xl border-4 border-[#5C3418] bg-[#FAF1DC] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Slim Header */}
        <div className="flex items-center justify-between gap-3 px-3.5 py-2 bg-[#7D241E] text-[#FFF8E7] border-b-2 border-[#4A1712]">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-[#5C1814] border border-[#F4C46A]/45 flex items-center justify-center shrink-0">
              <ScrollText className="w-4 h-4 text-[#FDE68A]" />
            </div>
            <h2 className="text-sm sm:text-base font-extrabold tracking-tight truncate">
              Đơn Hàng Thị Trấn
            </h2>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-1 text-xs sm:text-sm font-extrabold text-[#FEF08A] tabular-nums whitespace-nowrap">
              <Coins className="w-4 h-4 text-[#FACC15]" />
              <span>{coins} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng bảng đơn hàng Thị Trấn"
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-black/25 hover:bg-black/40 text-white flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Single Unified Scrollable Body — NO sticky top/bottom bars covering items! */}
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

          {/* Compact 3/4-Column Grid so all items fit cleanly without blocking */}
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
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

          {/* Inline Delivery Bar right below the item list (same panel, never floating!) */}
          <div className="pt-2 border-t border-[#DFC99B] flex flex-wrap items-center justify-between gap-2.5">
            <p className="text-xs font-semibold text-[#4E2F15]">
              {orderState.completed
                ? 'Đã hoàn thành đơn hàng Thị Trấn hôm nay.'
                : canDeliverAll
                  ? 'Đã đủ toàn bộ nguyên liệu, sẵn sàng giao trọn đơn.'
                  : 'Cần chuẩn bị đủ toàn bộ các món trên bảng mới giao được.'}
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
