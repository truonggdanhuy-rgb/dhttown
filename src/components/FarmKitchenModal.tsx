import React, { useEffect } from 'react';
import { ChefHat, Coins, Flame, X } from 'lucide-react';
import {
  ANIMAL_PRODUCE_BY_ID,
  FARM_PRODUCT_CATALOG,
  FarmInventoryState,
  FarmProductId,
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
  onCookProduct: (productId: FarmProductId) => void;
  onClose: () => void;
}

export const FarmKitchenModal: React.FC<FarmKitchenModalProps> = ({
  coins,
  farmInventory,
  onCookProduct,
  onClose,
}) => {
  useEffect(() => {
    warmPlantSprites();
  }, []);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88dvh] rounded-3xl border-4 border-rose-900 bg-[#FFFDF8] shadow-2xl flex flex-col overflow-hidden"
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
                Nhà Bếp Nông Trại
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

        {/* Recipes Grid */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {FARM_PRODUCT_CATALOG.map((product) => {
              const ownedCount = farmInventory.products[product.id] ?? 0;
              const canCook = product.ingredients.every((ing) =>
                ing.kind === 'crop'
                  ? (farmInventory.crops[ing.id] ?? 0) >= ing.qty
                  : (farmInventory.produce[ing.id] ?? 0) >= ing.qty
              );

              return (
                <div
                  key={product.id}
                  className="rounded-2xl border-2 border-orange-200 bg-white p-3 shadow-sm flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="w-14 h-14 rounded-xl border border-orange-200 flex items-center justify-center shrink-0 relative"
                      style={{ backgroundColor: product.badgeHex }}
                    >
                      <FarmProductIcon
                        productId={product.id}
                        className="w-11 h-11"
                      />
                      <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-lg bg-slate-900 text-white text-[10px] font-extrabold">
                        x{ownedCount}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-slate-800 truncate">
                          {product.name}
                        </h3>
                        <span className="text-[11px] font-extrabold text-amber-700 whitespace-nowrap">
                          Giá bán: {product.sellPrice} Xu
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {product.description}
                      </p>

                      {/* Ingredients (Crops + Livestock Produce) */}
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {product.ingredients.map((ing) => {
                          if (ing.kind === 'crop') {
                            const have = farmInventory.crops[ing.id] ?? 0;
                            const enough = have >= ing.qty;
                            const plant = PLANT_BY_ID[ing.id];
                            return (
                              <span
                                key={`crop_${ing.id}`}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold border ${
                                  enough
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                    : 'bg-rose-50 border-rose-200 text-rose-700'
                                }`}
                              >
                                <img
                                  src={getPlantThumbUrl(ing.id)}
                                  alt={plant.name}
                                  className="w-4 h-4 object-contain [image-rendering:pixelated]"
                                />
                                <span>
                                  {plant.name}: {have}/{ing.qty}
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
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold border ${
                                enough
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                  : 'bg-rose-50 border-rose-200 text-rose-700'
                              }`}
                            >
                              <FarmProduceIcon
                                produceId={ing.id}
                                className="w-4 h-4"
                              />
                              <span>
                                {prod.name}: {have}/{ing.qty}
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!canCook}
                    onClick={() => onCookProduct(product.id)}
                    className={`w-full py-2 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-transform active:scale-95 ${
                      canCook
                        ? 'bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white shadow-sm'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>Chế biến ngay</span>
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
