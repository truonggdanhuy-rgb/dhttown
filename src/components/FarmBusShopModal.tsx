import React, { useEffect, useState } from 'react';
import { Bus, Coins, Heart, ShoppingBag, Sparkles, Sprout, X } from 'lucide-react';
import {
  ANIMAL_PRODUCE_CATALOG,
  AnimalProduceId,
  CROP_SELL_PRICES,
  FARM_PRODUCT_CATALOG,
  FARM_SUPPLY_CATALOG,
  FarmAnimalState,
  FarmInventoryState,
  FarmProductId,
  FarmSupplyId,
  LIVESTOCK_CATALOG,
  LivestockSpecies,
} from '../data/farmCatalog';
import { PLANT_CATALOG, PlantId } from '../data/plantCatalog';
import { getLivestockThumbUrl } from '../engine/livestockSpriteRenderer';
import {
  getPlantThumbUrl,
  warmPlantSprites,
} from '../engine/plantSpriteRenderer';
import {
  FarmProduceIcon,
  FarmProductIcon,
  FarmSupplyIcon,
} from './FarmItemIcon';

interface FarmBusShopModalProps {
  coins: number;
  farmInventory: FarmInventoryState;
  animals: FarmAnimalState[];
  onBuyLivestock: (species: LivestockSpecies) => void;
  onBuySupply: (supplyId: FarmSupplyId) => void;
  onSellCrop: (plantId: PlantId) => void;
  onSellProduce: (produceId: AnimalProduceId) => void;
  onSellProduct: (productId: FarmProductId) => void;
  onClose: () => void;
}

export const FarmBusShopModal: React.FC<FarmBusShopModalProps> = ({
  coins,
  farmInventory,
  animals,
  onBuyLivestock,
  onBuySupply,
  onSellCrop,
  onSellProduce,
  onSellProduct,
  onClose,
}) => {
  const [tab, setTab] = useState<'buy' | 'sell' | 'prices'>('buy');

  useEffect(() => {
    warmPlantSprites();
  }, []);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[94vw] sm:max-w-5xl max-h-[88dvh] rounded-3xl border-4 border-teal-900 bg-[#FFFDF7] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-teal-700 to-emerald-600 text-white border-b-2 border-teal-950">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <Bus className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold leading-tight">
                Quầy Xe Bus Lưu Động
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-teal-950/40 border border-teal-200/40 text-amber-100 font-bold text-xs sm:text-sm">
              <Coins className="w-4 h-4 text-yellow-300" />
              <span>{coins} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng quầy xe bus"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mode Switch */}
        <div className="px-4 pt-2.5 pb-2 border-b border-teal-100 bg-teal-50/50 flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab('buy')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-colors ${
              tab === 'buy'
                ? 'bg-teal-700 text-white shadow-sm'
                : 'bg-white text-teal-950 border border-teal-200 hover:bg-teal-100/60'
            }`}
          >
            Mua Vật Nuôi & Vật Tư
          </button>
          <button
            type="button"
            onClick={() => setTab('sell')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-colors ${
              tab === 'sell'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-white text-amber-950 border border-amber-200 hover:bg-amber-50'
            }`}
          >
            Thu Mua Nông Sản & Thành Phẩm
          </button>
          <button
            type="button"
            onClick={() => setTab('prices')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-colors ${
              tab === 'prices'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'bg-white text-emerald-950 border border-emerald-200 hover:bg-emerald-50'
            }`}
          >
            Bảng Giá Hạt & Cây
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5">
          {tab === 'buy' ? (
            <div className="space-y-4">
              {/* Section 1: Mua Vật Nuôi Nông Trại */}
              <div>
                <h3 className="text-xs font-extrabold text-amber-900 mb-2 flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose-500" />
                  <span>Vật Nuôi Nông Trại (Lớn sau 2h • Cần cho ăn đủ & bán đúng hạn trước khi già chết)</span>
                </h3>
                <div className="grid grid-cols-6 gap-2">
                  {LIVESTOCK_CATALOG.map((spec) => {
                    const count = animals.filter(
                      (a) => a.species === spec.species
                    ).length;
                    const isFull = count >= spec.maxCount;
                    const canBuy = !isFull && coins >= spec.buyPrice;
                    const thumbUrl = getLivestockThumbUrl(spec.species, 'baby');
                    return (
                      <div
                        key={spec.species}
                        className="rounded-2xl border-2 border-amber-300 bg-white p-1.5 shadow-sm flex flex-col items-center text-center"
                      >
                        <div className="w-full aspect-square rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center relative">
                          <img
                            src={thumbUrl}
                            alt={spec.babyName}
                            className="w-10 h-10 object-contain [image-rendering:pixelated]"
                          />
                          <span className="absolute top-1 right-1 px-1 py-0.5 rounded bg-slate-900 text-white text-[9px] font-extrabold tabular-nums">
                            {count}/{spec.maxCount}
                          </span>
                        </div>
                        <h4 className="mt-1.5 text-[11px] font-extrabold text-slate-800 truncate w-full">
                          {spec.babyName}
                        </h4>
                        <p className="mt-0.5 text-[9px] text-slate-500 leading-tight line-clamp-2">
                          {Math.round(spec.productIntervalMs / 3_600_000)}h/món · Bán {spec.sellDays}–{spec.lifespanDays}d (+{spec.sellPrice} Xu)
                        </p>
                        <button
                          type="button"
                          disabled={!canBuy}
                          onClick={() => onBuyLivestock(spec.species)}
                          className={`mt-1.5 w-full py-1 px-1 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-transform active:scale-95 ${
                            canBuy
                              ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm'
                              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          <ShoppingBag className="w-3 h-3 shrink-0" />
                          <span>
                            {isFull ? 'Đầy chuồng' : `${spec.buyPrice} Xu`}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Vật tư, Thức ăn & Thuốc */}
              <div>
                <h3 className="text-xs font-extrabold text-teal-900 mb-2">
                  Thức Ăn, Thuốc & Vật Tư
                </h3>
                <div className="grid grid-cols-6 gap-2">
                  {FARM_SUPPLY_CATALOG.map((item) => {
                    const owned = farmInventory.supplies[item.id] ?? 0;
                    const canAfford = coins >= item.buyPrice;
                    return (
                      <div
                        key={item.id}
                        className="rounded-2xl border-2 border-teal-200 bg-white p-1.5 shadow-sm flex flex-col items-center text-center"
                      >
                        <div className="w-full aspect-square rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center relative">
                          <FarmSupplyIcon supplyId={item.id} className="w-10 h-10" />
                          <span className="absolute top-1 right-1 px-1 py-0.5 rounded bg-slate-900 text-white text-[9px] font-extrabold tabular-nums">
                            {owned}
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-[11px] font-extrabold text-slate-800 truncate w-full">
                          {item.name}
                        </h3>
                        <p className="mt-0.5 text-[9px] text-slate-500 leading-tight line-clamp-2">
                          {item.description}
                        </p>
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onBuySupply(item.id)}
                          className={`mt-1.5 w-full py-1 px-1 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-transform active:scale-95 ${
                            canAfford
                              ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm'
                              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          <ShoppingBag className="w-3 h-3 shrink-0" />
                          <span>{item.buyPrice} Xu</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : tab === 'sell' ? (
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-extrabold text-rose-900 mb-2 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                  <span>Thành phẩm nhà bếp (Lời cao hơn bán thô)</span>
                </h3>
                <div className="grid grid-cols-6 gap-2">
                  {FARM_PRODUCT_CATALOG.map((product) => {
                    const qty = farmInventory.products[product.id] ?? 0;
                    return (
                      <div
                        key={product.id}
                        className={`rounded-xl border-2 p-1.5 flex flex-col items-center ${
                          qty > 0
                            ? 'border-rose-300 bg-white'
                            : 'border-slate-200 bg-slate-50 opacity-60'
                        }`}
                      >
                        <div className="relative">
                          <FarmProductIcon productId={product.id} className="w-10 h-10" />
                          <span className="absolute -top-1 -right-2 px-1 rounded bg-slate-900 text-white text-[10px] font-bold tabular-nums">
                            x{qty}
                          </span>
                        </div>
                        <p className="mt-1 text-[10px] font-extrabold text-slate-800 truncate w-full text-center">
                          {product.name}
                        </p>
                        <button
                          type="button"
                          disabled={qty <= 0}
                          onClick={() => onSellProduct(product.id)}
                          className={`mt-1 w-full py-1 rounded-lg text-[10px] font-extrabold tabular-nums ${
                            qty > 0
                              ? 'bg-amber-400 hover:bg-amber-500 text-amber-950'
                              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          +{product.sellPrice} Xu
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-extrabold text-amber-900 mb-2">
                  Sản phẩm chăn nuôi (Bán thô)
                </h3>
                <div className="grid grid-cols-6 gap-2">
                  {ANIMAL_PRODUCE_CATALOG.map((prod) => {
                    const qty = farmInventory.produce[prod.id] ?? 0;
                    return (
                      <div
                        key={prod.id}
                        className={`rounded-xl border-2 p-1.5 flex flex-col items-center ${
                          qty > 0
                            ? 'border-amber-300 bg-white'
                            : 'border-slate-200 bg-slate-50 opacity-60'
                        }`}
                      >
                        <div className="relative">
                          <FarmProduceIcon produceId={prod.id} className="w-10 h-10" />
                          <span className="absolute -top-1 -right-2 px-1 rounded bg-slate-900 text-white text-[10px] font-bold tabular-nums">
                            x{qty}
                          </span>
                        </div>
                        <p className="mt-1 text-[10px] font-extrabold text-slate-800 truncate w-full text-center">
                          {prod.name}
                        </p>
                        <button
                          type="button"
                          disabled={qty <= 0}
                          onClick={() => onSellProduce(prod.id)}
                          className={`mt-1 w-full py-1 rounded-lg text-[10px] font-extrabold tabular-nums ${
                            qty > 0
                              ? 'bg-amber-400 hover:bg-amber-500 text-amber-950'
                              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          +{prod.sellPrice} Xu
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-extrabold text-emerald-900 mb-2">
                  Nông sản thu hoạch (Bán thô)
                </h3>
                <div className="grid grid-cols-6 gap-2">
                  {PLANT_CATALOG.map((plant) => {
                    const qty = farmInventory.crops[plant.id] ?? 0;
                    const price = CROP_SELL_PRICES[plant.id];
                    return (
                      <div
                        key={plant.id}
                        className={`rounded-xl border-2 p-1.5 flex flex-col items-center ${
                          qty > 0
                            ? 'border-emerald-300 bg-white'
                            : 'border-slate-200 bg-slate-50 opacity-60'
                        }`}
                      >
                        <div className="relative">
                          <img
                            src={getPlantThumbUrl(plant.id)}
                            alt={plant.name}
                            className="w-10 h-10 object-contain [image-rendering:pixelated]"
                          />
                          <span className="absolute -top-1 -right-2 px-1 rounded bg-slate-900 text-white text-[10px] font-bold tabular-nums">
                            x{qty}
                          </span>
                        </div>
                        <p className="mt-1 text-[10px] font-extrabold text-slate-800 truncate w-full text-center">
                          {plant.name}
                        </p>
                        <button
                          type="button"
                          disabled={qty <= 0}
                          onClick={() => onSellCrop(plant.id)}
                          className={`mt-1 w-full py-1 rounded-lg text-[10px] font-extrabold tabular-nums ${
                            qty > 0
                              ? 'bg-amber-400 hover:bg-amber-500 text-amber-950'
                              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          +{price} Xu
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
                <Sprout className="w-4 h-4 text-emerald-600" />
                <span>Bảng Niêm Yết Giá Hạt Giống, Thời Gian Chín & Giá Bán Thô</span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {PLANT_CATALOG.map((plant) => {
                  const growSec = Math.round(plant.growMs / 1000);
                  const rawProfit = plant.sellPrice - plant.seedPrice;
                  return (
                    <div
                      key={plant.id}
                      className="rounded-xl border border-emerald-200 bg-white p-1.5 flex flex-col items-center text-center shadow-sm"
                    >
                      <img
                        src={getPlantThumbUrl(plant.id)}
                        alt={plant.name}
                        className="w-10 h-10 object-contain bg-emerald-50 rounded-lg p-1 [image-rendering:pixelated]"
                      />
                      <p className="mt-1 text-[11px] font-extrabold text-slate-800 truncate w-full">
                        {plant.name}
                      </p>
                      <p className="text-[9px] font-bold text-slate-500 tabular-nums">
                        <span className="text-rose-600">-{plant.seedPrice} Xu</span> · {growSec}s
                      </p>
                      <p className="text-[9px] font-extrabold text-emerald-700 tabular-nums">
                        +{plant.sellPrice} Xu (+{rawProfit})
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
