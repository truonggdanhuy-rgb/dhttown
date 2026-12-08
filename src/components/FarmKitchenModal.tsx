import React, { useEffect, useState } from 'react';
import { CheckCircle2, ChefHat, Clock, Coins, Flame, Lock, X } from 'lucide-react';
import {
  ANIMAL_PRODUCE_BY_ID,
  FARM_PRODUCT_BY_ID,
  FARM_PRODUCT_CATALOG,
  FarmInventoryState,
  FarmKitchenState,
  FarmProductId,
  KITCHEN_SLOT_UNLOCK_COSTS,
  KITCHEN_TOTAL_SLOTS,
} from '../data/farmCatalog';
import { PLANT_BY_ID } from '../data/plantCatalog';
import {
  getPlantThumbUrl,
  warmPlantSprites,
} from '../engine/plantSpriteRenderer';
import { FarmProduceIcon, FarmProductIcon } from './FarmItemIcon';

interface FarmKitchenModalProps {
  coins: number;
  farmInventory: FarmInventoryState;
  kitchenState: FarmKitchenState;
  onUnlockSlot: (slotIndex: number) => void;
  onStartCook: (productId: FarmProductId) => void;
  onCollectSlot: (slotIndex: number) => void;
  onClose: () => void;
}

export const FarmKitchenModal: React.FC<FarmKitchenModalProps> = ({
  coins,
  farmInventory,
  kitchenState,
  onUnlockSlot,
  onStartCook,
  onCollectSlot,
  onClose,
}) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    warmPlantSprites();
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, []);

  const hasFreeUnlockedSlot = kitchenState.slots
    .slice(0, kitchenState.unlockedCount)
    .some((s) => s === null);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90dvh] rounded-3xl border-4 border-rose-900 bg-[#FFFDF8] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-rose-600 to-orange-500 text-white border-b-2 border-rose-900">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <ChefHat className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold leading-tight">
                Nhà Bếp Nông Trại ({kitchenState.unlockedCount}/{KITCHEN_TOTAL_SLOTS} ô bếp)
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-950/35 border border-rose-200/40 text-amber-100 font-bold text-xs sm:text-sm">
              <Coins className="w-4 h-4 text-yellow-300" />
              <span>{coins} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng nhà bếp"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 5 Kitchen Crafting Queue Slots */}
        <div className="px-3 sm:px-4 py-2.5 bg-amber-50/90 border-b border-orange-200">
          <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
            {Array.from({ length: KITCHEN_TOTAL_SLOTS }, (_, idx) => {
              const isUnlocked = idx < kitchenState.unlockedCount;
              const job = kitchenState.slots[idx];

              if (!isUnlocked) {
                const unlockCost = KITCHEN_SLOT_UNLOCK_COSTS[idx] ?? 100;
                const isNextToUnlock = idx === kitchenState.unlockedCount;
                const canAfford = isNextToUnlock && coins >= unlockCost;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onUnlockSlot(idx)}
                    className={`rounded-2xl border-2 border-dashed p-1.5 sm:p-2 flex flex-col items-center justify-center gap-1 min-h-[76px] transition-all ${
                      canAfford
                        ? 'border-amber-500 bg-amber-100/80 hover:bg-amber-200/70 text-amber-950 cursor-pointer active:scale-95'
                        : 'border-slate-300 bg-slate-100/90 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <Lock className="w-4 h-4 shrink-0" />
                    <span className="text-[10px] font-extrabold leading-tight text-center">
                      {isNextToUnlock ? `Mở Ô #${idx + 1}` : `Ô #${idx + 1} khóa`}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[9px] font-extrabold ${
                        canAfford
                          ? 'bg-amber-500 text-white'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {unlockCost} Xu
                    </span>
                  </button>
                );
              }

              if (!job) {
                return (
                  <div
                    key={idx}
                    className="rounded-2xl border-2 border-dashed border-orange-300/80 bg-white/70 p-1.5 sm:p-2 flex flex-col items-center justify-center gap-1 min-h-[76px] text-orange-400"
                  >
                    <Flame className="w-4 h-4 opacity-50" />
                    <span className="text-[10px] font-bold text-slate-500">
                      Ô #{idx + 1} trống
                    </span>
                  </div>
                );
              }

              const meta = FARM_PRODUCT_BY_ID[job.productId];
              const elapsed = Math.max(0, now - job.startedAt);
              const isReady = elapsed >= job.durationMs;
              const pct = Math.min(100, Math.round((elapsed / job.durationMs) * 100));
              const remainSec = Math.max(
                0,
                Math.ceil((job.durationMs - elapsed) / 1000)
              );

              if (isReady) {
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onCollectSlot(idx)}
                    className="rounded-2xl border-2 border-emerald-500 bg-gradient-to-b from-emerald-50 to-amber-50 p-1.5 sm:p-2 flex flex-col items-center justify-between gap-1 min-h-[76px] shadow-md hover:scale-[1.03] active:scale-95 transition-transform"
                  >
                    <div className="relative">
                      <FarmProductIcon
                        productId={job.productId}
                        className="w-8 h-8 sm:w-9 sm:h-9 animate-bounce"
                      />
                    </div>
                    <span className="w-full py-0.5 rounded-lg bg-emerald-600 text-white text-[9px] sm:text-[10px] font-extrabold inline-flex items-center justify-center gap-0.5">
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                      <span>Bấm nhận</span>
                    </span>
                  </button>
                );
              }

              return (
                <div
                  key={idx}
                  className="rounded-2xl border-2 border-orange-300 bg-white p-1.5 sm:p-2 flex flex-col items-center justify-between gap-1 min-h-[76px] shadow-sm"
                >
                  <FarmProductIcon
                    productId={job.productId}
                    className="w-7 h-7 sm:w-8 sm:h-8"
                  />
                  <div className="w-full space-y-0.5">
                    <div className="flex items-center justify-between text-[9px] font-extrabold text-orange-700">
                      <span className="truncate max-w-[60%]">{meta.name}</span>
                      <span>{remainSec}s</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-orange-100 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-orange-400 to-rose-500 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recipes Grid (6 per row) */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          <div className="grid grid-cols-6 gap-1.5 sm:gap-2.5">
            {FARM_PRODUCT_CATALOG.map((product) => {
              const ownedCount = farmInventory.products[product.id] ?? 0;
              const hasIngredients = product.ingredients.every((ing) =>
                ing.kind === 'crop'
                  ? (farmInventory.crops[ing.id] ?? 0) >= ing.qty
                  : (farmInventory.produce[ing.id] ?? 0) >= ing.qty
              );
              const canCook = hasIngredients && hasFreeUnlockedSlot;
              const cookSec = Math.round(product.cookTimeMs / 1000);

              return (
                <div
                  key={product.id}
                  title={`${product.name} — ${product.description}`}
                  className="rounded-2xl border-2 border-orange-200 bg-white p-1.5 sm:p-2 shadow-sm flex flex-col items-center justify-between gap-1.5"
                >
                  <div className="w-full flex flex-col items-center gap-1">
                    <div
                      className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl border border-orange-200 flex items-center justify-center relative shrink-0"
                      style={{ backgroundColor: product.badgeHex }}
                    >
                      <FarmProductIcon
                        productId={product.id}
                        className="w-8 h-8 sm:w-9 sm:h-9"
                      />
                      <span className="absolute -top-1.5 -right-1.5 px-1 py-0.2 rounded-md bg-slate-900 text-white text-[9px] font-extrabold leading-tight">
                        x{ownedCount}
                      </span>
                    </div>

                    <h3 className="w-full text-[10px] sm:text-[11px] font-extrabold text-slate-800 text-center leading-tight line-clamp-1">
                      {product.name}
                    </h3>

                    <div className="flex items-center gap-1 text-[9px] sm:text-[10px] font-extrabold leading-none">
                      <span className="text-amber-700">{product.sellPrice} Xu</span>
                      <span className="text-slate-300">•</span>
                      <span className="text-sky-700 inline-flex items-center gap-0.5">
                        <Clock className="w-2.5 h-2.5" />
                        {cookSec}s
                      </span>
                    </div>

                    {/* Ingredients (Crops + Livestock Produce) */}
                    <div className="w-full flex flex-wrap items-center justify-center gap-1 pt-0.5">
                      {product.ingredients.map((ing) => {
                        if (ing.kind === 'crop') {
                          const have = farmInventory.crops[ing.id] ?? 0;
                          const enough = have >= ing.qty;
                          const plant = PLANT_BY_ID[ing.id];
                          return (
                            <span
                              key={`crop_${ing.id}`}
                              title={`${plant.name}: ${have}/${ing.qty}`}
                              className={`inline-flex items-center gap-0.5 px-1 py-0.5 rounded-md text-[9px] sm:text-[10px] font-bold border ${
                                enough
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                  : 'bg-rose-50 border-rose-200 text-rose-700'
                              }`}
                            >
                              <img
                                src={getPlantThumbUrl(ing.id)}
                                alt={plant.name}
                                className="w-3.5 h-3.5 object-contain [image-rendering:pixelated]"
                              />
                              <span>
                                {have}/{ing.qty}
                              </span>
                            </span>
                          );
                        }

                        const have = farmInventory.produce[ing.id] ?? 0;
                        const enough = have >= ing.qty;
                        const prod = ANIMAL_PRODUCE_BY_ID[ing.id];
                        return (
                          <span
                            key={`prod_${ing.id}`}
                            title={`${prod.name}: ${have}/${ing.qty}`}
                            className={`inline-flex items-center gap-0.5 px-1 py-0.5 rounded-md text-[9px] sm:text-[10px] font-bold border ${
                              enough
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                : 'bg-rose-50 border-rose-200 text-rose-700'
                            }`}
                          >
                            <FarmProduceIcon
                              produceId={ing.id}
                              className="w-3.5 h-3.5"
                            />
                            <span>
                              {have}/{ing.qty}
                            </span>
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!canCook}
                    onClick={() => onStartCook(product.id)}
                    className={`w-full py-1.5 px-1 rounded-xl text-[10px] sm:text-[11px] font-extrabold inline-flex items-center justify-center gap-1 transition-transform active:scale-95 ${
                      canCook
                        ? 'bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white shadow-sm'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <Flame className="w-3 h-3 shrink-0" />
                    <span className="truncate">
                      {!hasFreeUnlockedSlot ? 'Đầy ô' : 'Chế biến'}
                    </span>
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
