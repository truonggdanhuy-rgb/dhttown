import React, { useState } from 'react';
import { Coins, Lock, ShoppingBag, Store, X } from 'lucide-react';
import { FURNITURE_CATALOG, FURNITURE_CATEGORIES } from '../data/catalog';
import { renderFurnitureThumbDataUrl } from '../engine/furnitureRenderer';
import { FurnitureCategory, FurnitureItemId } from '../types/avatar';

interface ShopModalProps {
  coins: number;
  inventoryCounts: Record<FurnitureItemId, number>;
  onBuyItem: (itemId: FurnitureItemId) => void;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  coins,
  inventoryCounts,
  onBuyItem,
  onClose,
}) => {
  const [activeCat, setActiveCat] = useState<FurnitureCategory>('wall');

  const items = FURNITURE_CATALOG.filter((item) => item.category === activeCat);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[86dvh] rounded-3xl border-4 border-amber-900 bg-[#FFFDF7] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Shop Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white border-b-2 border-amber-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <Store className="w-4 h-4" />
            </div>
            <h2 className="text-sm sm:text-base font-extrabold leading-tight">
              Shop nội thất
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-950/35 border border-amber-200/40 text-amber-100 font-bold text-xs sm:text-sm">
              <Coins className="w-4 h-4 text-yellow-300" />
              <span>{coins} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng shop"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 flex items-center gap-2 overflow-x-auto">
          {FURNITURE_CATEGORIES.map((cat) => {
            const active = activeCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCat(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all border ${
                  active
                    ? 'bg-amber-500 text-white border-amber-700 shadow-sm'
                    : 'bg-white text-amber-900 border-amber-200 hover:bg-amber-100/70'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* 5-6 Items Per Row Compact Grid */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
            {items.map((item) => {
              const owned = inventoryCounts[item.id] ?? 0;
              const isPaint =
                item.category === 'floor_paint' ||
                item.category === 'wall_paint';
              const isLocked = isPaint && owned >= 5;
              const canAfford = coins >= item.price && !isLocked;

              return (
                <div
                  key={item.id}
                  title={`${item.name} — ${item.hint}`}
                  className="flex flex-col items-center rounded-2xl border-2 border-amber-200 bg-white p-1.5 shadow-sm"
                >
                  <div className="w-full aspect-square rounded-xl bg-[#FAF3DC] border border-amber-100 flex items-center justify-center relative overflow-hidden">
                    <img
                      src={renderFurnitureThumbDataUrl(item.id)}
                      alt={item.name}
                      className="pixelated max-w-[78%] max-h-[78%] object-contain"
                    />
                    <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded-md bg-slate-900/75 text-white text-[9px] font-bold">
                      {owned}
                    </span>
                  </div>

                  <p className="mt-1.5 text-[11px] font-extrabold text-slate-800 truncate w-full text-center">
                    {item.name}
                  </p>

                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBuyItem(item.id)}
                    className={`mt-1.5 w-full py-1 px-1.5 rounded-xl text-[10px] font-extrabold inline-flex items-center justify-center gap-1 transition-transform active:scale-95 ${
                      isLocked
                        ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        : canAfford
                          ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {isLocked ? (
                      <>
                        <Lock className="w-3 h-3" />
                        <span>Đã đủ 5</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-3 h-3" />
                        <span>{item.price} Xu</span>
                      </>
                    )}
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
