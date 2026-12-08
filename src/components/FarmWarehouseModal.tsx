import React, { useEffect, useState } from 'react';
import {
  Coins,
  Package,
  Sprout,
  UtensilsCrossed,
  Warehouse,
  X,
} from 'lucide-react';
import {
  ANIMAL_PRODUCE_CATALOG,
  AnimalProduceId,
  CROP_SELL_PRICES,
  FARM_PRODUCT_CATALOG,
  FARM_SUPPLY_CATALOG,
  FarmInventoryState,
  FarmProductId,
} from '../data/farmCatalog';
import { PLANT_CATALOG, PlantId } from '../data/plantCatalog';
import { POT_CATALOG, PotId } from '../data/potCatalog';
import {
  getPlantThumbUrl,
  warmPlantSprites,
} from '../engine/plantSpriteRenderer';
import {
  getPotThumbUrl,
  subscribePotSheetReady,
} from '../engine/potSpriteLoader';
import {
  FarmProduceIcon,
  FarmProductIcon,
  FarmSupplyIcon,
} from './FarmItemIcon';

interface FarmWarehouseModalProps {
  coins: number;
  farmInventory: FarmInventoryState;
  potInventory: Record<PotId, number>;
  onSellCrop: (plantId: PlantId) => void;
  onSellProduce: (produceId: AnimalProduceId) => void;
  onSellProduct: (productId: FarmProductId) => void;
  onClose: () => void;
}

type WarehouseTab = 'ALL' | 'crops' | 'products' | 'supplies';

export const FarmWarehouseModal: React.FC<FarmWarehouseModalProps> = ({
  coins,
  farmInventory,
  potInventory,
  onSellCrop,
  onSellProduce,
  onSellProduct,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<WarehouseTab>('ALL');
  const [, setReadyTick] = useState(0);

  useEffect(() => {
    warmPlantSprites();
    return subscribePotSheetReady(() => setReadyTick((t) => t + 1));
  }, []);

  const totalCrops =
    Object.values(farmInventory.crops).reduce((a, b) => a + b, 0) +
    Object.values(farmInventory.produce).reduce((a, b) => a + b, 0);
  const totalProducts = Object.values(farmInventory.products).reduce(
    (a, b) => a + b,
    0
  );
  const ownedPots = POT_CATALOG.filter((p) => (potInventory[p.id] ?? 0) > 0);
  const totalSupplies =
    Object.values(farmInventory.supplies).reduce((a, b) => a + b, 0) +
    ownedPots.reduce((a, p) => a + (potInventory[p.id] ?? 0), 0);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[89dvh] rounded-3xl border-4 border-amber-900 bg-[#FFFDF7] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-amber-600 via-amber-500 to-orange-500 text-white border-b-2 border-amber-900">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <Warehouse className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold leading-tight">
                Nhà Kho Nông Trại
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-950/35 border border-amber-200/40 text-amber-100 font-bold text-xs sm:text-sm">
              <Coins className="w-4 h-4 text-yellow-300" />
              <span>{coins} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng nhà kho"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="px-3.5 sm:px-5 pt-2.5 pb-2 border-b border-amber-200/70 bg-amber-50/60 flex items-center gap-1.5 overflow-x-auto">
          {(
            [
              {
                id: 'ALL',
                label: `Tất cả (${totalCrops + totalProducts + totalSupplies})`,
              },
              { id: 'crops', label: `Nông sản (${totalCrops})` },
              { id: 'products', label: `Thành phẩm (${totalProducts})` },
              { id: 'supplies', label: `Vật tư (${totalSupplies})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-amber-800 text-white shadow-sm'
                  : 'bg-white text-amber-950 border border-amber-200 hover:bg-amber-100/70'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Inventory Lists — 6 Items Per Row! */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
          {/* 1. NÔNG SẢN (15 cây trồng + 3 sản vật chăn nuôi) */}
          {(activeTab === 'ALL' || activeTab === 'crops') && (
            <section>
              <div className="flex items-center gap-1.5 mb-2">
                <Sprout className="w-4 h-4 text-emerald-600" />
                <h3 className="text-xs sm:text-sm font-extrabold text-emerald-900">
                  Nông sản
                </h3>
                <span className="text-[11px] font-bold text-emerald-700/80">
                  ({totalCrops})
                </span>
              </div>

              <div className="grid grid-cols-6 gap-1.5 sm:gap-2.5">
                {PLANT_CATALOG.map((plant) => {
                  const qty = farmInventory.crops[plant.id] ?? 0;
                  const sellPrice = CROP_SELL_PRICES[plant.id];
                  const thumbUrl = getPlantThumbUrl(plant.id);

                  return (
                    <div
                      key={plant.id}
                      title={`${plant.name} • Hạt ${plant.seedPrice} Xu • Chín ${Math.round(plant.growMs / 1000)}s • Bán thô +${sellPrice} Xu`}
                      className={`rounded-2xl border-2 p-1.5 sm:p-2 flex flex-col items-center transition-opacity ${
                        qty > 0
                          ? 'border-emerald-300 bg-white shadow-sm'
                          : 'border-slate-200 bg-slate-50/70 opacity-65'
                      }`}
                    >
                      <div className="w-full aspect-square max-h-14 rounded-xl bg-emerald-50/70 border border-emerald-100 flex items-center justify-center relative">
                        <img
                          src={thumbUrl}
                          alt={plant.name}
                          className="w-10 h-10 sm:w-12 sm:h-12 object-contain [image-rendering:pixelated]"
                        />
                        <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-lg bg-slate-900 text-white text-[10px] font-extrabold leading-none">
                          x{qty}
                        </span>
                      </div>
                      <p className="mt-1 text-[10px] sm:text-xs font-extrabold text-slate-800 truncate w-full text-center">
                        {plant.name}
                      </p>
                      <button
                        type="button"
                        disabled={qty <= 0}
                        onClick={() => onSellCrop(plant.id)}
                        className={`mt-1 w-full py-0.5 sm:py-1 rounded-lg text-[10px] font-extrabold transition-colors ${
                          qty > 0
                            ? 'bg-amber-400 hover:bg-amber-500 text-amber-950'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Bán +{sellPrice} Xu
                      </button>
                    </div>
                  );
                })}

                {ANIMAL_PRODUCE_CATALOG.map((prod) => {
                  const qty = farmInventory.produce[prod.id] ?? 0;
                  return (
                    <div
                      key={prod.id}
                      className={`rounded-2xl border-2 p-1.5 sm:p-2 flex flex-col items-center transition-opacity ${
                        qty > 0
                          ? 'border-amber-300 bg-white shadow-sm'
                          : 'border-slate-200 bg-slate-50/70 opacity-65'
                      }`}
                    >
                      <div className="w-full aspect-square max-h-14 rounded-xl bg-amber-50/70 border border-amber-100 flex items-center justify-center relative">
                        <FarmProduceIcon
                          produceId={prod.id}
                          className="w-9 h-9 sm:w-11 sm:h-11"
                        />
                        <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-lg bg-slate-900 text-white text-[10px] font-extrabold leading-none">
                          x{qty}
                        </span>
                      </div>
                      <p className="mt-1 text-[10px] sm:text-xs font-extrabold text-slate-800 truncate w-full text-center">
                        {prod.name}
                      </p>
                      <button
                        type="button"
                        disabled={qty <= 0}
                        onClick={() => onSellProduce(prod.id)}
                        className={`mt-1 w-full py-0.5 sm:py-1 rounded-lg text-[10px] font-extrabold transition-colors ${
                          qty > 0
                            ? 'bg-amber-400 hover:bg-amber-500 text-amber-950'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Bán +{prod.sellPrice} Xu
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 2. THÀNH PHẨM (Đã chế biến từ Nhà Bếp) */}
          {(activeTab === 'ALL' || activeTab === 'products') && (
            <section>
              <div className="flex items-center gap-1.5 mb-2">
                <UtensilsCrossed className="w-4 h-4 text-rose-600" />
                <h3 className="text-xs sm:text-sm font-extrabold text-rose-900">
                  Thành phẩm
                </h3>
                <span className="text-[11px] font-bold text-rose-700/80">
                  ({totalProducts})
                </span>
              </div>

              <div className="grid grid-cols-6 gap-1.5 sm:gap-2.5">
                {FARM_PRODUCT_CATALOG.map((product) => {
                  const qty = farmInventory.products[product.id] ?? 0;
                  return (
                    <div
                      key={product.id}
                      className={`rounded-2xl border-2 p-1.5 sm:p-2 flex flex-col items-center transition-opacity ${
                        qty > 0
                          ? 'border-rose-300 bg-white shadow-sm'
                          : 'border-slate-200 bg-slate-50/70 opacity-65'
                      }`}
                    >
                      <div className="w-full aspect-square max-h-14 rounded-xl bg-rose-50/70 border border-rose-100 flex items-center justify-center relative">
                        <FarmProductIcon
                          productId={product.id}
                          className="w-9 h-9 sm:w-11 sm:h-11"
                        />
                        <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-lg bg-slate-900 text-white text-[10px] font-extrabold leading-none">
                          x{qty}
                        </span>
                      </div>
                      <p className="mt-1 text-[10px] sm:text-xs font-extrabold text-slate-800 truncate w-full text-center">
                        {product.name}
                      </p>
                      <button
                        type="button"
                        disabled={qty <= 0}
                        onClick={() => onSellProduct(product.id)}
                        className={`mt-1 w-full py-0.5 sm:py-1 rounded-lg text-[10px] font-extrabold transition-colors ${
                          qty > 0
                            ? 'bg-amber-400 hover:bg-amber-500 text-amber-950'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Bán +{product.sellPrice} Xu
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 3. VẬT TƯ (Thức ăn gia súc/gia cầm, thuốc, phân bón, chậu...) */}
          {(activeTab === 'ALL' || activeTab === 'supplies') && (
            <section>
              <div className="flex items-center gap-1.5 mb-2">
                <Package className="w-4 h-4 text-sky-600" />
                <h3 className="text-xs sm:text-sm font-extrabold text-sky-900">
                  Vật tư
                </h3>
                <span className="text-[11px] font-bold text-sky-700/80">
                  ({totalSupplies})
                </span>
              </div>

              <div className="grid grid-cols-6 gap-1.5 sm:gap-2.5">
                {FARM_SUPPLY_CATALOG.map((supply) => {
                  const qty = farmInventory.supplies[supply.id] ?? 0;
                  return (
                    <div
                      key={supply.id}
                      className={`rounded-2xl border-2 p-1.5 sm:p-2 flex flex-col items-center transition-opacity ${
                        qty > 0
                          ? 'border-sky-300 bg-white shadow-sm'
                          : 'border-slate-200 bg-slate-50/70 opacity-65'
                      }`}
                    >
                      <div className="w-full aspect-square max-h-14 rounded-xl bg-sky-50/70 border border-sky-100 flex items-center justify-center relative">
                        <FarmSupplyIcon
                          supplyId={supply.id}
                          className="w-9 h-9 sm:w-11 sm:h-11"
                        />
                        <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-lg bg-slate-900 text-white text-[10px] font-extrabold leading-none">
                          x{qty}
                        </span>
                      </div>
                      <p className="mt-1 text-[10px] sm:text-xs font-extrabold text-slate-800 truncate w-full text-center">
                        {supply.name}
                      </p>
                      <span className="mt-1 text-[10px] font-bold text-slate-500">
                        Vật tư
                      </span>
                    </div>
                  );
                })}

                {ownedPots.map((pot) => {
                  const qty = potInventory[pot.id] ?? 0;
                  const potUrl = getPotThumbUrl(pot.id);
                  return (
                    <div
                      key={pot.id}
                      className="rounded-2xl border-2 border-amber-300 bg-white shadow-sm p-1.5 sm:p-2 flex flex-col items-center"
                    >
                      <div className="w-full aspect-square max-h-14 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center relative">
                        {potUrl && (
                          <img
                            src={potUrl}
                            alt={pot.name}
                            className="w-10 h-10 sm:w-12 sm:h-12 object-contain"
                          />
                        )}
                        <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-lg bg-slate-900 text-white text-[10px] font-extrabold leading-none">
                          x{qty}
                        </span>
                      </div>
                      <p className="mt-1 text-[10px] sm:text-xs font-extrabold text-slate-800 truncate w-full text-center">
                        {pot.name}
                      </p>
                      <span className="mt-1 text-[10px] font-bold text-amber-700">
                        Chậu ({pot.rank})
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
