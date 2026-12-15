import React, { useState } from 'react';
import {
  Armchair,
  Check,
  Coins,
  Home,
  Lock,
  ShoppingBag,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { FURNITURE_CATALOG, FURNITURE_CATEGORIES } from '../data/catalog';
import {
  RESTAURANT_DECOR_CATALOG,
  RESTAURANT_FLOOR_THEMES,
  RESTAURANT_WALL_THEMES,
  RestaurantDecorItemId,
  RestaurantFloorId,
  RestaurantWallId,
} from '../data/restaurantCatalog';
import { renderFurnitureThumbDataUrl } from '../engine/furnitureRenderer';
import { renderRestaurantDecorThumbDataUrl } from '../engine/restaurantRenderer';
import { FurnitureCategory, FurnitureItemId } from '../types/avatar';

interface FurnitureStoreModalProps {
  coins: number;
  houseInventoryCounts: Record<FurnitureItemId, number>;
  restaurantDecorInventory: Record<RestaurantDecorItemId, number>;
  unlockedRestaurantWalls: RestaurantWallId[];
  unlockedRestaurantFloors: RestaurantFloorId[];
  onBuyHouseItem: (itemId: FurnitureItemId) => void;
  onBuyRestaurantDecor: (itemId: RestaurantDecorItemId) => void;
  onBuyRestaurantWall: (wallId: RestaurantWallId) => void;
  onBuyRestaurantFloor: (floorId: RestaurantFloorId) => void;
  onClose: () => void;
}

type StoreSection = 'house' | 'restaurant';
type RestaurantTab = 'decor' | 'wall' | 'floor';

export const FurnitureStoreModal: React.FC<FurnitureStoreModalProps> = ({
  coins,
  houseInventoryCounts,
  restaurantDecorInventory,
  unlockedRestaurantWalls,
  unlockedRestaurantFloors,
  onBuyHouseItem,
  onBuyRestaurantDecor,
  onBuyRestaurantWall,
  onBuyRestaurantFloor,
  onClose,
}) => {
  const [section, setSection] = useState<StoreSection>('house');
  const [houseCat, setHouseCat] = useState<FurnitureCategory>('wall');
  const [restaurantTab, setRestaurantTab] = useState<RestaurantTab>('decor');

  const houseItems = [
    ...FURNITURE_CATALOG.filter(
      (item) => item.shop !== 'sanrio' && item.category === houseCat
    ),
  ].reverse();
  const restaurantDecorList = [...RESTAURANT_DECOR_CATALOG].reverse();
  const restaurantWallList = [...RESTAURANT_WALL_THEMES].reverse();
  const restaurantFloorList = [...RESTAURANT_FLOOR_THEMES].reverse();

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[95vw] sm:max-w-5xl max-h-[86dvh] rounded-3xl border-4 border-[#234E46] bg-[#FCFBF7] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Nordic Sage & Honey-Oak Boutique Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-[#2A6F63] via-[#348577] to-[#245A52] text-white border-b-2 border-[#183B35]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-300/20 border border-amber-200/40 flex items-center justify-center shrink-0">
              <Armchair className="w-4 h-4 text-amber-200" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold tracking-tight leading-tight truncate">
                Tiệm Nội Thất
              </h2>
              <p className="hidden sm:block text-[11px] font-medium text-emerald-100/85 truncate">
                Mua sắm nội thất cho Nhà riêng &amp; Quán xá
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-black/25 border border-amber-200/35 text-amber-100 font-bold text-xs sm:text-sm tabular-nums">
              <Coins className="w-3.5 h-3.5 text-yellow-300" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng tiệm nội thất"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scope Switcher (Nội Thất Nhà / Nội Thất Quán) + Sub-Category Bar */}
        <div className="px-3 sm:px-4 py-2 bg-[#F1ECE0] border-b border-[#DED5C3] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white border border-[#D8CEBA] self-start shrink-0">
            <button
              type="button"
              onClick={() => setSection('house')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors ${
                section === 'house'
                  ? 'bg-[#2A6F63] text-white shadow-sm'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Home className="w-3.5 h-3.5 shrink-0" />
              <span>Nội Thất Nhà</span>
            </button>
            <button
              type="button"
              onClick={() => setSection('restaurant')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors ${
                section === 'restaurant'
                  ? 'bg-[#C25E28] text-white shadow-sm'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <UtensilsCrossed className="w-3.5 h-3.5 shrink-0" />
              <span>Nội Thất Quán</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
            {section === 'house' ? (
              FURNITURE_CATEGORIES.map((cat) => {
                const active = houseCat === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setHouseCat(cat.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 border transition-colors ${
                      active
                        ? 'bg-[#348577] text-white border-[#1F544B] shadow-sm'
                        : 'bg-white text-slate-700 border-[#D8CEBA] hover:bg-emerald-50/70'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setRestaurantTab('decor')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 border transition-colors ${
                    restaurantTab === 'decor'
                      ? 'bg-[#C25E28] text-white border-[#8E3F16] shadow-sm'
                      : 'bg-white text-slate-700 border-[#D8CEBA] hover:bg-amber-50'
                  }`}
                >
                  Đồ Decor ({RESTAURANT_DECOR_CATALOG.length})
                </button>
                <button
                  type="button"
                  onClick={() => setRestaurantTab('wall')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 border transition-colors ${
                    restaurantTab === 'wall'
                      ? 'bg-[#C25E28] text-white border-[#8E3F16] shadow-sm'
                      : 'bg-white text-slate-700 border-[#D8CEBA] hover:bg-amber-50'
                  }`}
                >
                  Tường Quán ({RESTAURANT_WALL_THEMES.length})
                </button>
                <button
                  type="button"
                  onClick={() => setRestaurantTab('floor')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 border transition-colors ${
                    restaurantTab === 'floor'
                      ? 'bg-[#C25E28] text-white border-[#8E3F16] shadow-sm'
                      : 'bg-white text-slate-700 border-[#D8CEBA] hover:bg-amber-50'
                  }`}
                >
                  Sàn Quán ({RESTAURANT_FLOOR_THEMES.length})
                </button>
              </>
            )}
          </div>
        </div>

        {/* 6 Items Per Row Responsive Catalog Grid */}
        <div className="flex-1 overflow-y-auto p-2.5 sm:p-4">
          <div className="grid grid-cols-6 gap-1.5 sm:gap-2.5">
            {section === 'house'
              ? houseItems.map((item) => {
                  const owned = houseInventoryCounts[item.id] ?? 0;
                  const isPaint =
                    item.category === 'floor_paint' ||
                    item.category === 'wall_paint';
                  const isLocked = isPaint && owned >= 5;
                  const canAfford = coins >= item.price && !isLocked;

                  return (
                    <div
                      key={item.id}
                      title={`${item.name} — ${item.hint}`}
                      className="flex flex-col justify-between rounded-2xl border-2 border-[#E3DCCB] bg-white hover:border-[#6DB5A6] p-1.5 shadow-sm transition-colors"
                    >
                      <div>
                        <div className="w-full aspect-square rounded-xl bg-[#FAF5EA] border border-[#EAE1CF] flex items-center justify-center relative overflow-hidden p-1">
                          <img
                            src={renderFurnitureThumbDataUrl(item.id)}
                            alt={item.name}
                            className="pixelated max-w-[84%] max-h-[84%] object-contain"
                          />
                          <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded-md bg-slate-900/75 text-white text-[9px] font-bold tabular-nums">
                            {owned}
                          </span>
                        </div>

                        <p className="mt-1.5 text-[10px] sm:text-[11px] leading-[1.2] font-extrabold text-slate-800 line-clamp-2 min-h-[26px] w-full text-center">
                          {item.name}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={() => onBuyHouseItem(item.id)}
                        className={`mt-1.5 w-full py-1 px-1 rounded-xl text-[10px] font-extrabold inline-flex items-center justify-center gap-0.5 tabular-nums transition-transform active:scale-95 ${
                          isLocked
                            ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                            : canAfford
                              ? 'bg-[#2A6F63] hover:bg-[#225B51] text-white shadow-sm'
                              : 'bg-slate-200 hover:bg-slate-300 text-slate-600'
                        }`}
                      >
                        {isLocked ? (
                          <>
                            <Lock className="w-3 h-3 shrink-0" />
                            <span>Đã đủ 5</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3 h-3 shrink-0" />
                            <span>{item.price.toLocaleString()}</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })
              : restaurantTab === 'decor'
                ? restaurantDecorList.map((item) => {
                    const owned = restaurantDecorInventory[item.id] ?? 0;
                    const canAfford = coins >= item.price;

                    return (
                      <div
                        key={item.id}
                        title={item.name}
                        className="flex flex-col justify-between rounded-2xl border-2 border-[#E3DCCB] bg-white hover:border-[#D98254] p-1.5 shadow-sm transition-colors"
                      >
                        <div>
                          <div className="w-full aspect-square rounded-xl bg-[#FAF5EA] border border-[#EAE1CF] flex items-center justify-center relative overflow-hidden p-1">
                            <img
                              src={renderRestaurantDecorThumbDataUrl(item.id)}
                              alt={item.name}
                              className="pixelated max-w-[86%] max-h-[86%] object-contain"
                            />
                            <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded-md bg-slate-900/75 text-white text-[9px] font-bold tabular-nums">
                              {owned}
                            </span>
                          </div>

                          <p className="mt-1.5 text-[10px] sm:text-[11px] leading-[1.2] font-extrabold text-slate-800 line-clamp-2 min-h-[26px] w-full text-center">
                            {item.name}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onBuyRestaurantDecor(item.id)}
                          className={`mt-1.5 w-full py-1 px-1 rounded-xl text-[10px] font-extrabold inline-flex items-center justify-center gap-0.5 tabular-nums transition-transform active:scale-95 ${
                            canAfford
                              ? 'bg-[#C25E28] hover:bg-[#A64D1E] text-white shadow-sm'
                              : 'bg-slate-200 hover:bg-slate-300 text-slate-600'
                          }`}
                        >
                          <ShoppingBag className="w-3 h-3 shrink-0" />
                          <span>{item.price.toLocaleString()}</span>
                        </button>
                      </div>
                    );
                  })
                : restaurantTab === 'wall'
                  ? restaurantWallList.map((theme) => {
                      const owned = unlockedRestaurantWalls.includes(theme.id);
                      const canAfford = coins >= theme.price;

                      return (
                        <div
                          key={theme.id}
                          title={theme.name}
                          className={`flex flex-col justify-between rounded-2xl border-2 p-1.5 transition-colors ${
                            owned
                              ? 'border-emerald-500 bg-emerald-50/50'
                              : 'border-[#E3DCCB] bg-white hover:border-[#D98254]'
                          }`}
                        >
                          <div>
                            <div
                              className="w-full aspect-square rounded-xl border border-slate-300 relative overflow-hidden"
                              style={{ backgroundColor: theme.primaryHex }}
                            >
                              <div
                                className="absolute inset-x-0 bottom-0 h-[32%] border-t-2"
                                style={{
                                  backgroundColor: theme.secondaryHex,
                                  borderColor: theme.trimHex,
                                }}
                              />
                            </div>
                            <p className="mt-1.5 text-[10px] sm:text-[11px] leading-[1.2] font-extrabold text-slate-800 line-clamp-2 min-h-[26px] w-full text-center">
                              {theme.name}
                            </p>
                          </div>

                          {owned ? (
                            <button
                              type="button"
                              disabled
                              className="mt-1.5 w-full py-1 px-1 rounded-xl text-[10px] font-extrabold inline-flex items-center justify-center gap-0.5 bg-emerald-600 text-white cursor-default"
                            >
                              <Check className="w-3 h-3 shrink-0" />
                              <span>Đã có</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onBuyRestaurantWall(theme.id)}
                              className={`mt-1.5 w-full py-1 px-1 rounded-xl text-[10px] font-extrabold inline-flex items-center justify-center gap-0.5 tabular-nums transition-transform active:scale-95 ${
                                canAfford
                                  ? 'bg-[#C25E28] hover:bg-[#A64D1E] text-white shadow-sm'
                                  : 'bg-slate-200 hover:bg-slate-300 text-slate-600'
                              }`}
                            >
                              <ShoppingBag className="w-3 h-3 shrink-0" />
                              <span>{theme.price.toLocaleString()}</span>
                            </button>
                          )}
                        </div>
                      );
                    })
                  : restaurantFloorList.map((theme) => {
                      const owned = unlockedRestaurantFloors.includes(theme.id);
                      const canAfford = coins >= theme.price;

                      return (
                        <div
                          key={theme.id}
                          title={theme.name}
                          className={`flex flex-col justify-between rounded-2xl border-2 p-1.5 transition-colors ${
                            owned
                              ? 'border-emerald-500 bg-emerald-50/50'
                              : 'border-[#E3DCCB] bg-white hover:border-[#D98254]'
                          }`}
                        >
                          <div>
                            <div
                              className="w-full aspect-square rounded-xl border border-slate-300 grid grid-cols-3 grid-rows-3 overflow-hidden"
                              style={{ backgroundColor: theme.primaryHex }}
                            >
                              {Array.from({ length: 9 }).map((_, idx) => (
                                <div
                                  key={idx}
                                  className="border border-black/10"
                                  style={{
                                    backgroundColor:
                                      idx % 2 === 0
                                        ? theme.primaryHex
                                        : theme.secondaryHex,
                                  }}
                                />
                              ))}
                            </div>
                            <p className="mt-1.5 text-[10px] sm:text-[11px] leading-[1.2] font-extrabold text-slate-800 line-clamp-2 min-h-[26px] w-full text-center">
                              {theme.name}
                            </p>
                          </div>

                          {owned ? (
                            <button
                              type="button"
                              disabled
                              className="mt-1.5 w-full py-1 px-1 rounded-xl text-[10px] font-extrabold inline-flex items-center justify-center gap-0.5 bg-emerald-600 text-white cursor-default"
                            >
                              <Check className="w-3 h-3 shrink-0" />
                              <span>Đã có</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onBuyRestaurantFloor(theme.id)}
                              className={`mt-1.5 w-full py-1 px-1 rounded-xl text-[10px] font-extrabold inline-flex items-center justify-center gap-0.5 tabular-nums transition-transform active:scale-95 ${
                                canAfford
                                  ? 'bg-[#C25E28] hover:bg-[#A64D1E] text-white shadow-sm'
                                  : 'bg-slate-200 hover:bg-slate-300 text-slate-600'
                              }`}
                            >
                              <ShoppingBag className="w-3 h-3 shrink-0" />
                              <span>{theme.price.toLocaleString()}</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
          </div>
        </div>
      </div>
    </div>
  );
};
