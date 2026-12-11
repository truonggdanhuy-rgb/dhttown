import React, { useEffect, useState } from 'react';
import { Clock, Coins, Trash2, Truck, X } from 'lucide-react';
import { FishInventoryMap } from '../data/fishingCatalog';
import { JewelryInventoryMap, OreInventoryMap } from '../data/miningCatalog';
import {
  canFulfillOxcartSlip,
  formatCooldownMinutesSeconds,
  getOxcartReqName,
  getOxcartReqOwned,
  getOxcartSlipReward,
  OxcartOrderSlip,
  OxcartRequirement,
} from '../data/xomCuiOrders';
import { getFishThumbUrl } from '../engine/fishSpriteRenderer';
import {
  getJewelryThumbUrl,
  getOreThumbUrl,
} from '../engine/mineralSpriteRenderer';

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
        <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-[#BFE2FF] border-b-2 border-sky-400 text-sky-950">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Truck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold tracking-tight leading-tight truncate">
                Đơn Hàng Xe Bò
              </h2>
              <p className="text-[11px] text-sky-900 font-semibold truncate">
                2 hàng × 4 đơn · Cá & Khoáng sản (+15% Xu) · Xóa đơn chờ 30p
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-1 text-xs sm:text-sm font-extrabold text-amber-800 tabular-nums whitespace-nowrap">
              <Coins className="w-4 h-4 text-amber-600" />
              <span>{coins} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng bảng đơn hàng Xe bò"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-sky-700/15 hover:bg-sky-700/25 text-sky-950 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-sky-700"
            >
              <X className="w-4 h-4" />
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
