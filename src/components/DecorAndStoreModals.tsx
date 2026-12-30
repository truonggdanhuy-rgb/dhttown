import React, { useState, useEffect } from 'react';
import { Armchair, Check, Coins, Home, Lock, ShoppingBag, UtensilsCrossed, X, Backpack, Move, Footprints, Gift, Heart, PaintBucket, PawPrint, Shirt, Sparkles, Anchor, ArrowLeft, BookOpen, Crown } from 'lucide-react';
import { FURNITURE_CATALOG, FURNITURE_CATEGORIES, BoutiqueSingleBottomItem, BoutiqueSingleTopItem, CASUAL_BOTTOM_CATALOG, CASUAL_TOP_CATALOG, FashionSetBundle, FIXED_COLOR_HAIR_IDS, getAllFashionSetBundles, HAIR_SALON_CATALOG, HairSalonItem, TOY_SHOP_CATALOG, ToyShopItem, NARUTO_ACCESSORY_ITEMS, NARUTO_HAIR_ITEMS, NARUTO_SET_BUNDLES, ONE_PIECE_SET_BUNDLES } from '../data/catalog';
import { RESTAURANT_DECOR_CATALOG, RESTAURANT_FLOOR_THEMES, RESTAURANT_WALL_THEMES, RestaurantDecorItemId, RestaurantFloorId, RestaurantWallId, PlacedRestaurantDecorItem } from '../data/restaurantCatalog';
import { renderFurnitureThumbDataUrl } from '../engine/furnitureRenderer';
import { renderRestaurantDecorThumbDataUrl } from '../engine/restaurantRenderer';
import { FurnitureCategory, FurnitureItemId, BackId, BottomId, HairStyleId, HandId, HeadwearId, SetId, TopId } from '../types/avatar';
import { PET_CATALOG, PetId } from '../data/petCatalog';
import { loadPackManifest, subscribePackLoaded } from '../engine/packLoader';
import { getPetThumbUrl } from '../engine/petRenderer';
import { SanrioCounterId } from '../engine/sanrioStoreWorld';
import { MannequinThumb } from './TownShopModals';

// ===== MERGED FROM: src/components/FurnitureStoreModal.tsx =====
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
        <div className="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-[#2A6F63] via-[#348577] to-[#245A52] text-white border-b-2 border-[#183B35]">
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-amber-300/20 border border-amber-200/40 flex items-center justify-center shrink-0">
              <Armchair className="w-3.5 h-3.5 text-amber-200" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[11px] sm:text-xs font-extrabold tracking-tight leading-tight truncate">
                Tiệm Nội Thất
              </h2>
              <p className="hidden text-[11px] font-medium text-emerald-100/85 truncate">
                Mua sắm nội thất cho Nhà riêng &amp; Quán xá
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-black/25 border border-amber-200/35 text-amber-100 font-bold text-xs sm:text-sm tabular-nums">
              <Coins className="w-3.5 h-3.5 text-yellow-300" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng tiệm nội thất"
              onClick={onClose}
              className="w-6 h-6 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Scope Switcher (Nội Thất Nhà / Nội Thất Quán) + Sub-Category Bar */}
        <div className="px-3 sm:px-3 py-1.5 bg-[#F1ECE0] border-b border-[#DED5C3] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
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

// ===== MERGED FROM: src/components/RestaurantDecorModal.tsx =====
interface RestaurantDecorModalProps {
  coins: number;
  currentWallId: RestaurantWallId;
  currentFloorId: RestaurantFloorId;
  unlockedWalls: RestaurantWallId[];
  unlockedFloors: RestaurantFloorId[];
  decorInventory: Record<RestaurantDecorItemId, number>;
  placedDecor: PlacedRestaurantDecorItem[];
  isDecorEditMode: boolean;
  onToggleDecorEditMode: () => void;
  onPlaceDecorFromBag: (itemId: RestaurantDecorItemId) => void;
  onEquipWall: (id: RestaurantWallId) => void;
  onEquipFloor: (id: RestaurantFloorId) => void;
  onClose: () => void;
}

export const RestaurantDecorModal: React.FC<RestaurantDecorModalProps> = ({
  coins,
  currentWallId,
  currentFloorId,
  unlockedWalls,
  unlockedFloors,
  decorInventory,
  placedDecor,
  isDecorEditMode,
  onToggleDecorEditMode,
  onPlaceDecorFromBag,
  onEquipWall,
  onEquipFloor,
  onClose,
}) => {
  const [tab, setTab] = useState<'wall' | 'floor' | 'decor'>('decor');

  const placedCounts = placedDecor.reduce<Record<RestaurantDecorItemId, number>>(
    (acc, item) => {
      acc[item.itemId] = (acc[item.itemId] ?? 0) + 1;
      return acc;
    },
    Object.fromEntries(
      RESTAURANT_DECOR_CATALOG.map((d) => [d.id, 0])
    ) as Record<RestaurantDecorItemId, number>
  );

  const ownedDecorItems = RESTAURANT_DECOR_CATALOG.filter(
    (item) => (decorInventory[item.id] ?? 0) > 0 || (placedCounts[item.id] ?? 0) > 0
  );
  const ownedWallThemes = RESTAURANT_WALL_THEMES.filter((theme) =>
    unlockedWalls.includes(theme.id)
  );
  const ownedFloorThemes = RESTAURANT_FLOOR_THEMES.filter((theme) =>
    unlockedFloors.includes(theme.id)
  );

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[86dvh] rounded-3xl border-2 border-slate-800 bg-[#F8FBFF] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 text-white border-b border-slate-700">
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
              <Backpack className="w-3.5 h-3.5 text-amber-300" />
            </div>
            <h2 className="text-[11px] sm:text-xs font-extrabold">
              Túi Nội Thất Quán
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-slate-800 border border-slate-700 text-amber-200 font-bold text-xs tabular-nums">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>

            <button
              type="button"
              aria-label="Di chuyển hoặc cất đồ decor"
              title="Di chuyển / Cất đồ decor trong quán"
              onClick={onToggleDecorEditMode}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl font-extrabold text-xs border transition-all active:scale-95 ${
                isDecorEditMode
                  ? 'bg-amber-400 border-amber-600 text-slate-950 shadow-md'
                  : 'bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-white border-slate-600'
              }`}
            >
              <Move className="w-3.5 h-3.5" />
              <span>{isDecorEditMode ? 'Đang sửa' : 'Chỉnh sửa'}</span>
            </button>

            <button
              type="button"
              aria-label="Đóng túi nội thất quán"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-rose-600 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-3 sm:px-3 py-1.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 p-0.5 rounded-xl bg-white border border-slate-200">
            <button
              type="button"
              onClick={() => setTab('decor')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors ${
                tab === 'decor'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Đồ Decor ({ownedDecorItems.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('wall')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors ${
                tab === 'wall'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Tường Quán ({ownedWallThemes.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('floor')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors ${
                tab === 'floor'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Sàn Quán ({ownedFloorThemes.length})
            </button>
          </div>

          <span className="text-[11px] font-semibold text-slate-500">
            Mua thêm nội thất tại Tiệm Nội Thất ở Thị Trấn
          </span>
        </div>

        {/* Strictly 6 items per row */}
        <div className="flex-1 overflow-y-auto p-2.5 sm:p-4">
          {tab === 'decor' && ownedDecorItems.length === 0 ? (
            <div className="py-10 text-center text-slate-500">
              <p className="text-sm font-bold">
                Chưa có đồ decor nào trong túi. Ghé Tiệm Nội Thất ở Thị Trấn để mua thêm nhé!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-6 gap-1.5 sm:gap-2.5">
              {tab === 'decor'
                ? ownedDecorItems.map((item) => {
                    const total = decorInventory[item.id] ?? 0;
                    const placed = placedCounts[item.id] ?? 0;
                    const available = Math.max(0, total - placed);
                    return (
                      <div
                        key={item.id}
                        title={item.name}
                        className="rounded-2xl border-2 border-slate-200 bg-white hover:border-slate-300 p-1.5 flex flex-col justify-between transition-all"
                      >
                        <div>
                          <div className="w-full aspect-square rounded-xl border border-slate-200 bg-[#FAF3DC] flex items-center justify-center relative overflow-hidden p-1">
                            <img
                              src={renderRestaurantDecorThumbDataUrl(item.id)}
                              alt={item.name}
                              className="max-w-[90%] max-h-[90%] object-contain"
                              style={{ imageRendering: 'pixelated' }}
                            />
                            <span className="absolute top-1 right-1 px-1 py-0.5 rounded-md bg-slate-900/80 text-white text-[9px] font-bold tabular-nums">
                              {available}/{total}
                            </span>
                          </div>
                          <p className="text-[10px] sm:text-[11px] font-bold text-slate-900 mt-1.5 leading-[1.2] line-clamp-2 min-h-[26px] text-center flex items-center justify-center">
                            {item.name}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={available <= 0}
                          onClick={() => onPlaceDecorFromBag(item.id)}
                          className={`mt-1.5 w-full py-1 px-1 rounded-xl text-[10px] font-extrabold transition-colors ${
                            available > 0
                              ? 'bg-sky-600 hover:bg-sky-700 text-white'
                              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          {available > 0 ? 'Đặt' : 'Đã đặt'}
                        </button>
                      </div>
                    );
                  })
                : tab === 'wall'
                  ? ownedWallThemes.map((theme) => {
                      const equipped = currentWallId === theme.id;
                      return (
                        <div
                          key={theme.id}
                          title={theme.name}
                          className={`rounded-2xl border-2 p-1.5 flex flex-col justify-between transition-all ${
                            equipped
                              ? 'border-emerald-600 bg-emerald-50/70 shadow-sm'
                              : 'border-slate-200 bg-white hover:border-slate-300'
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
                            <p className="text-[10px] sm:text-[11px] font-bold text-slate-900 mt-1.5 leading-[1.2] line-clamp-2 min-h-[26px] text-center flex items-center justify-center">
                              {theme.name}
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={equipped}
                            onClick={() => onEquipWall(theme.id)}
                            className={`mt-1.5 w-full py-1 px-1 rounded-xl text-[10px] font-extrabold inline-flex items-center justify-center gap-0.5 transition-colors ${
                              equipped
                                ? 'bg-emerald-600 text-white cursor-default'
                                : 'bg-slate-800 hover:bg-slate-900 text-white'
                            }`}
                          >
                            <Check className="w-3 h-3 shrink-0" />
                            <span className="truncate">
                              {equipped ? 'Dùng' : 'Áp'}
                            </span>
                          </button>
                        </div>
                      );
                    })
                  : ownedFloorThemes.map((theme) => {
                      const equipped = currentFloorId === theme.id;
                      return (
                        <div
                          key={theme.id}
                          title={theme.name}
                          className={`rounded-2xl border-2 p-1.5 flex flex-col justify-between transition-all ${
                            equipped
                              ? 'border-emerald-600 bg-emerald-50/70 shadow-sm'
                              : 'border-slate-200 bg-white hover:border-slate-300'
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
                            <p className="text-[10px] sm:text-[11px] font-bold text-slate-900 mt-1.5 leading-[1.2] line-clamp-2 min-h-[26px] text-center flex items-center justify-center">
                              {theme.name}
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={equipped}
                            onClick={() => onEquipFloor(theme.id)}
                            className={`mt-1.5 w-full py-1 px-1 rounded-xl text-[10px] font-extrabold inline-flex items-center justify-center gap-0.5 transition-colors ${
                              equipped
                                ? 'bg-emerald-600 text-white cursor-default'
                                : 'bg-slate-800 hover:bg-slate-900 text-white'
                            }`}
                          >
                            <Check className="w-3 h-3 shrink-0" />
                            <span className="truncate">
                              {equipped ? 'Dùng' : 'Áp'}
                            </span>
                          </button>
                        </div>
                      );
                    })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ===== MERGED FROM: src/components/SanrioShopModal.tsx =====
interface SanrioShopModalProps {
  counterId: SanrioCounterId;
  coins: number;
  // Pet Counter props
  ownedPets: PetId[];
  equippedPetId: PetId | null;
  onBuyPet: (petId: PetId) => void;
  onToggleEquipPet: (petId: PetId) => void;
  // Clothing Counter props
  ownedPresets: string[];
  ownedTops: TopId[];
  ownedBottoms: BottomId[];
  currentSetId: SetId;
  currentTopId: TopId;
  currentBottomId: BottomId;
  currentHairStyle: HairStyleId;
  onBuySetBundle: (bundle: FashionSetBundle) => void;
  onEquipSetBundle: (bundle: FashionSetBundle) => void;
  onBuyCasualTop: (item: BoutiqueSingleTopItem) => void;
  onEquipCasualTop: (topId: TopId) => void;
  onBuyCasualBottom: (item: BoutiqueSingleBottomItem) => void;
  onEquipCasualBottom: (bottomId: BottomId) => void;
  // Furniture Counter props
  houseInventoryCounts: Record<FurnitureItemId, number>;
  onBuyHouseItem: (itemId: FurnitureItemId) => void;
  // Accessories & Sanrio Hair Counter props
  ownedHands: HandId[];
  ownedBacks: BackId[];
  ownedHeadwear: HeadwearId[];
  ownedHairs: HairStyleId[];
  currentHandId: HandId;
  currentBackId: BackId;
  currentHeadwearId: HeadwearId;
  onBuyAccessory: (item: ToyShopItem) => void;
  onEquipAccessory: (item: ToyShopItem) => void;
  onBuyHair: (item: HairSalonItem) => void;
  onEquipHair: (hairId: HairStyleId) => void;
  onClose: () => void;
}

type ClothingTab = 'all' | 'melody' | 'set';
type FurnitureTab = 'all' | 'seat_table' | 'wall' | 'paint';

const COUNTER_HEADER_META: Record<
  SanrioCounterId,
  {
    title: string;
    subtitle: string;
    gradient: string;
    border: string;
    accentPill: string;
  }
> = {
  pet: {
    title: 'Quầy Thú Cưng Sanrio',
    subtitle: 'Người bạn đồng hành dễ thương độc quyền tại tiệm',
    gradient: 'from-pink-400 via-rose-400 to-emerald-400',
    border: 'border-pink-400',
    accentPill: 'bg-emerald-500 text-white',
  },
  clothing: {
    title: 'Quầy Quần Áo Sanrio',
    subtitle: 'Bộ sưu tập Melody & Set Pompompurin chính hãng',
    gradient: 'from-pink-500 via-rose-400 to-sky-400',
    border: 'border-pink-400',
    accentPill: 'bg-pink-500 text-white',
  },
  furniture: {
    title: 'Quầy Nội Thất Sanrio',
    subtitle: 'Nội thất & sơn tường sàn Hello Kitty pastel Full HD',
    gradient: 'from-sky-400 via-pink-400 to-rose-400',
    border: 'border-sky-400',
    accentPill: 'bg-sky-500 text-white',
  },
  accessories: {
    title: 'Quầy Phụ Kiện Sanrio',
    subtitle: 'Tai Hello Kitty, Mũ & Tóc nơ Pompurin & Bóng bay Sanrio',
    gradient: 'from-amber-400 via-pink-400 to-sky-400',
    border: 'border-pink-400',
    accentPill: 'bg-amber-500 text-white',
  },
};

export const SanrioShopModal: React.FC<SanrioShopModalProps> = ({
  counterId,
  coins,
  ownedPets,
  equippedPetId,
  onBuyPet,
  onToggleEquipPet,
  ownedPresets,
  ownedTops,
  ownedBottoms,
  currentSetId,
  currentTopId,
  currentBottomId,
  currentHairStyle,
  onBuySetBundle,
  onEquipSetBundle,
  onBuyCasualTop,
  onEquipCasualTop,
  onBuyCasualBottom,
  onEquipCasualBottom,
  houseInventoryCounts,
  onBuyHouseItem,
  ownedHands,
  ownedBacks,
  ownedHeadwear,
  ownedHairs,
  currentHandId,
  currentBackId,
  currentHeadwearId,
  onBuyAccessory,
  onEquipAccessory,
  onBuyHair,
  onEquipHair,
  onClose,
}) => {
  const [clothingTab, setClothingTab] = useState<ClothingTab>('all');
  const [furnitureTab, setFurnitureTab] = useState<FurnitureTab>('all');
  const [, setPackRev] = useState(0);

  useEffect(() => {
    void loadPackManifest();
    return subscribePackLoaded(() => setPackRev((v) => v + 1));
  }, []);

  const headerMeta = COUNTER_HEADER_META[counterId];

  // Compact Pet Counter (No Vet tab, bright fresh pastel pink + mint theme!)
  if (counterId === 'pet') {
    const sanrioPets = [...PET_CATALOG.filter((p) => p.shop === 'sanrio')].reverse();
    const ownedPetSet = new Set<PetId>(ownedPets);

    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/40 backdrop-blur-[2px] p-3"
        onClick={onClose}
      >
        <div
          className="relative w-full max-w-[92vw] sm:max-w-md rounded-[26px] border-[3px] border-pink-400 bg-gradient-to-b from-pink-50 via-white to-emerald-50/75 shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Delicate bow & sparkle corner frame accents */}
          <div className="pointer-events-none absolute top-11 left-2.5 text-pink-300/80">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="pointer-events-none absolute top-11 right-2.5 text-emerald-300/80">
            <Heart className="w-4 h-4 fill-pink-200/70 text-pink-300" />
          </div>

          {/* Compact Header */}
          <div className="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-pink-400 via-rose-400 to-emerald-400 text-white border-b-2 border-pink-300">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded-lg bg-white/25 border border-white/50 flex items-center justify-center shrink-0">
                <PawPrint className="w-3.5 h-3.5 text-white" />
              </div>
              <h2 className="text-[11px] sm:text-xs font-extrabold tracking-tight truncate drop-shadow-sm">
                Quầy Pet Sanrio
              </h2>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/25 border border-white/50 text-white font-extrabold text-[11px] tabular-nums">
                <Coins className="w-3 h-3 text-yellow-200" />
                <span>{coins.toLocaleString()}</span>
              </div>
              <button
                type="button"
                aria-label="Đóng quầy pet Sanrio"
                onClick={onClose}
                className="w-6 h-6 rounded-lg bg-white/20 hover:bg-white/35 flex items-center justify-center transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Ultra-Compact Pet Body (Pet Bộ only, no Thú Y) */}
          <div className="p-3 space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-800">
                <Footprints className="w-3.5 h-3.5 text-emerald-600" />
                <span>Pet Bộ Sanrio ({sanrioPets.length})</span>
              </span>
              <span className="text-[10px] font-bold text-pink-600">
                Đồng hành theo bước chân ♥
              </span>
            </div>

            <div className="space-y-2">
              {sanrioPets.map((pet) => {
                const isOwned = ownedPetSet.has(pet.id);
                const isEquipped = equippedPetId === pet.id;
                const canAfford = coins >= pet.priceCoins;
                const thumb = getPetThumbUrl(pet.id);

                return (
                  <div
                    key={pet.id}
                    className={`rounded-2xl border-2 p-2.5 flex items-center gap-3 transition-colors ${
                      isEquipped
                        ? 'border-emerald-400 bg-emerald-50/85 shadow-sm'
                        : isOwned
                          ? 'border-sky-300 bg-sky-50/75 shadow-sm'
                          : 'border-pink-200 bg-white/95 shadow-sm'
                    }`}
                  >
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-b from-emerald-100 via-sky-50 to-pink-50 border-2 border-pink-200 flex items-center justify-center p-1.5 relative shrink-0">
                      <img
                        src={thumb}
                        alt={pet.name}
                        className="w-full h-full object-contain [image-rendering:pixelated]"
                      />
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-[8px] font-extrabold leading-none shadow-sm">
                        Sanrio
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <h3 className="text-sm font-extrabold text-slate-900 truncate">
                          {pet.name}
                        </h3>
                        {isEquipped && (
                          <span className="px-1.5 py-0.5 rounded-md bg-emerald-500 text-white text-[9px] font-extrabold shrink-0">
                            Đang đi
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-bold text-emerald-700">
                        {pet.breed} · Pet bộ đi 2 chân
                      </p>
                      <p className="text-[10px] text-slate-600 leading-snug line-clamp-2">
                        {pet.description}
                      </p>

                      <div className="pt-1">
                        {isOwned ? (
                          <button
                            type="button"
                            onClick={() => onToggleEquipPet(pet.id)}
                            className={`w-full py-1.5 px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1 transition-transform active:scale-95 ${
                              isEquipped
                                ? 'bg-amber-400 hover:bg-amber-500 text-slate-950'
                                : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-sm'
                            }`}
                          >
                            {isEquipped ? 'Cho nghỉ' : 'Dẫn theo'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onBuyPet(pet.id)}
                            className={`w-full py-1.5 px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 tabular-nums transition-transform active:scale-95 ${
                              canAfford
                                ? 'bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white shadow-sm'
                                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            <Coins className="w-3.5 h-3.5 text-yellow-200 shrink-0" />
                            <span>Mua {pet.priceCoins.toLocaleString()} Xu</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Data preparation for Clothing, Furniture, Accessories
  const sanrioTops = [...CASUAL_TOP_CATALOG.filter((t) => t.shop === 'sanrio')].reverse();
  const sanrioBottoms = [...CASUAL_BOTTOM_CATALOG.filter((b) => b.shop === 'sanrio')].reverse();
  const sanrioBundles = [...getAllFashionSetBundles().filter((b) => b.shop === 'sanrio')].reverse();
  const melodyTotal = sanrioTops.length + sanrioBottoms.length;

  const sanrioFurniture = [...FURNITURE_CATALOG.filter((f) => f.shop === 'sanrio')].reverse();
  const filteredFurniture = sanrioFurniture.filter((item) => {
    if (furnitureTab === 'seat_table') {
      return item.category === 'floor';
    }
    if (furnitureTab === 'wall') return item.category === 'wall';
    if (furnitureTab === 'paint') {
      return (
        item.category === 'wall_paint' || item.category === 'floor_paint'
      );
    }
    return true;
  });

  const sanrioAccessories = [
    ...TOY_SHOP_CATALOG.filter((a) => a.shop === 'sanrio'),
  ].reverse();
  const sanrioHairs = [
    ...HAIR_SALON_CATALOG.filter((h) => h.shop === 'sanrio'),
  ].reverse();

  const ownedSetIds = new Set(ownedPresets);
  const ownedTopSet = new Set(ownedTops);
  const ownedBottomSet = new Set(ownedBottoms);
  const ownedHandSet = new Set(ownedHands);
  const ownedBackSet = new Set(ownedBacks);
  const ownedHeadSet = new Set(ownedHeadwear);
  const ownedHairSet = new Set<HairStyleId>(ownedHairs);

  const checkAccessoryOwned = (item: ToyShopItem): boolean => {
    if (item.category === 'hand') return ownedHandSet.has(item.itemId as HandId);
    if (item.category === 'back') return ownedBackSet.has(item.itemId as BackId);
    return ownedHeadSet.has(item.itemId as HeadwearId);
  };

  const checkAccessoryEquipped = (item: ToyShopItem): boolean => {
    if (item.category === 'hand') return currentHandId === item.itemId;
    if (item.category === 'back') return currentBackId === item.itemId;
    return currentHeadwearId === item.itemId;
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-[94vw] sm:max-w-3xl max-h-[86dvh] rounded-3xl border-[3px] ${headerMeta.border} bg-[#FFF9FC] shadow-2xl flex flex-col overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Bright Pastel Sanrio Header */}
        <div
          className={`flex items-center justify-between px-3 py-1.5 bg-gradient-to-r ${headerMeta.gradient} text-white border-b-2 border-pink-200/80`}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-white/25 border border-white/50 flex items-center justify-center shrink-0">
              {counterId === 'clothing' ? (
                <Shirt className="w-3.5 h-3.5 text-white" />
              ) : counterId === 'furniture' ? (
                <Armchair className="w-3.5 h-3.5 text-white" />
              ) : (
                <Gift className="w-3.5 h-3.5 text-white" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-[11px] sm:text-xs font-extrabold leading-tight truncate drop-shadow-sm">
                {headerMeta.title}
              </h2>
              <p className="hidden text-[11px] font-semibold text-white/90 truncate">
                {headerMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-white/25 border border-white/50 text-white font-extrabold text-xs sm:text-sm tabular-nums">
              <Coins className="w-3.5 h-3.5 text-yellow-200" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng quầy Sanrio"
              onClick={onClose}
              className="w-6 h-6 rounded-lg bg-white/20 hover:bg-white/35 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sub-Tabs for Clothing or Furniture */}
        {counterId === 'clothing' && (
          <div className="px-3.5 py-2 bg-pink-50/90 border-b border-pink-200 flex items-center gap-1.5 overflow-x-auto">
            {(
              [
                { id: 'all', label: `Tất cả (${melodyTotal + sanrioBundles.length})` },
                { id: 'melody', label: `Đồ Melody (${melodyTotal})` },
                { id: 'set', label: `Set (${sanrioBundles.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setClothingTab(tab.id)}
                className={`px-3 py-1 rounded-xl text-xs font-extrabold whitespace-nowrap border transition-colors ${
                  clothingTab === tab.id
                    ? 'bg-pink-500 text-white border-pink-600 shadow-sm'
                    : 'bg-white text-pink-900 border-pink-200 hover:bg-pink-100/60'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {counterId === 'furniture' && (
          <div className="px-3.5 py-2 bg-sky-50/90 border-b border-sky-200 flex items-center gap-1.5 overflow-x-auto">
            {(
              [
                { id: 'all', label: `Tất cả (${sanrioFurniture.length})` },
                { id: 'seat_table', label: 'Bàn & Ghế (2)' },
                { id: 'wall', label: 'Treo tường (2)' },
                { id: 'paint', label: 'Sơn tường & sàn (2)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFurnitureTab(tab.id)}
                className={`px-3 py-1 rounded-xl text-xs font-extrabold whitespace-nowrap border transition-colors ${
                  furnitureTab === tab.id
                    ? 'bg-sky-500 text-white border-sky-600 shadow-sm'
                    : 'bg-white text-sky-900 border-sky-200 hover:bg-sky-100/60'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
          {/* CLOTHING COUNTER */}
          {counterId === 'clothing' && (
            <>
              {(clothingTab === 'all' || clothingTab === 'melody') && (
                <section className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs sm:text-sm font-extrabold text-pink-900">
                      Trang phục My Melody
                    </h3>
                    <span className="text-[11px] font-bold text-pink-600">
                      {melodyTotal} món
                    </span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {sanrioTops.map((item) => {
                      const isOwned = ownedTopSet.has(item.id);
                      const isEquipped = isOwned && currentTopId === item.id;
                      const canAfford = coins >= item.price;
                      return (
                        <div
                          key={item.id}
                          className={`flex flex-col rounded-2xl border-2 p-1.5 transition-all ${
                            isEquipped
                              ? 'border-emerald-500 bg-emerald-50/80 shadow-sm'
                              : isOwned
                                ? 'border-sky-300 bg-sky-50/50'
                                : 'border-pink-200 bg-white shadow-sm'
                          }`}
                        >
                          <div className="w-full aspect-[5/6] rounded-xl border border-pink-100 bg-gradient-to-b from-pink-50 to-white relative flex items-center justify-center overflow-hidden">
                            <MannequinThumb
                              patch={{ topId: item.id }}
                              alt={item.label}
                              className="w-full h-full object-contain"
                            />
                            <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-pink-500 text-white text-[8px] font-extrabold leading-none">
                              Áo
                            </span>
                            {isOwned && (
                              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                                <Check className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                          <p className="mt-1.5 mb-1 text-[11px] leading-tight font-extrabold text-slate-900 text-center line-clamp-2 min-h-[26px]">
                            {item.label}
                          </p>
                          {isOwned ? (
                            <button
                              type="button"
                              disabled={isEquipped}
                              onClick={() => onEquipCasualTop(item.id)}
                              className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 ${
                                isEquipped
                                  ? 'bg-emerald-500 text-white cursor-default'
                                  : 'bg-sky-500 hover:bg-sky-600 text-white'
                              }`}
                            >
                              <Check className="w-3 h-3" />
                              <span>{isEquipped ? 'Đang mặc' : 'Mặc ngay'}</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => onBuyCasualTop(item)}
                              className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 tabular-nums ${
                                canAfford
                                  ? 'bg-pink-500 hover:bg-pink-600 text-white shadow-sm'
                                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <ShoppingBag className="w-3 h-3" />
                              <span>{item.price.toLocaleString()} Xu</span>
                            </button>
                          )}
                        </div>
                      );
                    })}

                    {sanrioBottoms.map((item) => {
                      const isOwned = ownedBottomSet.has(item.id);
                      const isEquipped = isOwned && currentBottomId === item.id;
                      const canAfford = coins >= item.price;
                      return (
                        <div
                          key={item.id}
                          className={`flex flex-col rounded-2xl border-2 p-1.5 transition-all ${
                            isEquipped
                              ? 'border-emerald-500 bg-emerald-50/80 shadow-sm'
                              : isOwned
                                ? 'border-sky-300 bg-sky-50/50'
                                : 'border-pink-200 bg-white shadow-sm'
                          }`}
                        >
                          <div className="w-full aspect-[5/6] rounded-xl border border-pink-100 bg-gradient-to-b from-pink-50 to-white relative flex items-center justify-center overflow-hidden">
                            <MannequinThumb
                              patch={{ bottomId: item.id }}
                              alt={item.label}
                              className="w-full h-full object-contain"
                            />
                            <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-rose-400 text-white text-[8px] font-extrabold leading-none">
                              Quần/Váy
                            </span>
                            {isOwned && (
                              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                                <Check className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                          <p className="mt-1.5 mb-1 text-[11px] leading-tight font-extrabold text-slate-900 text-center line-clamp-2 min-h-[26px]">
                            {item.label}
                          </p>
                          {isOwned ? (
                            <button
                              type="button"
                              disabled={isEquipped}
                              onClick={() => onEquipCasualBottom(item.id)}
                              className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 ${
                                isEquipped
                                  ? 'bg-emerald-500 text-white cursor-default'
                                  : 'bg-sky-500 hover:bg-sky-600 text-white'
                              }`}
                            >
                              <Check className="w-3 h-3" />
                              <span>{isEquipped ? 'Đang mặc' : 'Mặc ngay'}</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => onBuyCasualBottom(item)}
                              className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 tabular-nums ${
                                canAfford
                                  ? 'bg-pink-500 hover:bg-pink-600 text-white shadow-sm'
                                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <ShoppingBag className="w-3 h-3" />
                              <span>{item.price.toLocaleString()} Xu</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {(clothingTab === 'all' || clothingTab === 'set') && (
                <section className="space-y-2 pt-1 border-t border-pink-200/80 first:border-t-0 first:pt-0">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs sm:text-sm font-extrabold text-amber-900">
                      Set Pompompurin (Kèm tóc)
                    </h3>
                    <span className="text-[11px] font-bold text-amber-600">
                      {sanrioBundles.length} bộ
                    </span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {sanrioBundles.map((bundle) => {
                      const isOwned = ownedSetIds.has(bundle.presetId);
                      const isEquipped =
                        isOwned &&
                        currentSetId === bundle.apply.setId &&
                        (!bundle.apply.hairStyle ||
                          currentHairStyle === bundle.apply.hairStyle);
                      const canAfford = coins >= bundle.price;

                      return (
                        <div
                          key={bundle.presetId}
                          className={`flex flex-col rounded-2xl border-2 p-1.5 transition-all ${
                            isEquipped
                              ? 'border-emerald-500 bg-emerald-50/80 shadow-sm'
                              : isOwned
                                ? 'border-sky-300 bg-sky-50/50'
                                : 'border-amber-300 bg-gradient-to-b from-amber-50/75 to-white shadow-sm'
                          }`}
                        >
                          <div className="w-full aspect-[5/6] rounded-xl border border-amber-200 bg-gradient-to-b from-amber-50 to-white relative flex items-center justify-center overflow-hidden">
                            <MannequinThumb
                              patch={bundle.apply}
                              alt={bundle.label}
                              className="w-full h-full object-contain"
                            />
                            <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-amber-500 text-white text-[8px] font-extrabold leading-none">
                              Set
                            </span>
                            {isOwned && (
                              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                                <Check className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                          <p className="mt-1.5 mb-1 text-[11px] leading-tight font-extrabold text-slate-900 text-center line-clamp-2 min-h-[26px]">
                            {bundle.label}
                          </p>
                          {isOwned ? (
                            <button
                              type="button"
                              disabled={isEquipped}
                              onClick={() => onEquipSetBundle(bundle)}
                              className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 ${
                                isEquipped
                                  ? 'bg-emerald-500 text-white cursor-default'
                                  : 'bg-sky-500 hover:bg-sky-600 text-white'
                              }`}
                            >
                              <Check className="w-3 h-3" />
                              <span>{isEquipped ? 'Đang mặc' : 'Mặc ngay'}</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => onBuySetBundle(bundle)}
                              className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 tabular-nums ${
                                canAfford
                                  ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm'
                                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <ShoppingBag className="w-3 h-3" />
                              <span>{bundle.price.toLocaleString()} Xu</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </>
          )}

          {/* FURNITURE COUNTER */}
          {counterId === 'furniture' && (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {filteredFurniture.map((item) => {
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
                    className="flex flex-col justify-between rounded-2xl border-2 border-pink-200 bg-white hover:border-sky-400 p-1.5 shadow-sm transition-colors"
                  >
                    <div>
                      <div className="w-full aspect-square rounded-xl bg-gradient-to-b from-pink-50 to-sky-50/70 border border-pink-100 flex items-center justify-center relative overflow-hidden p-1">
                        <img
                          src={renderFurnitureThumbDataUrl(item.id)}
                          alt={item.name}
                          className="pixelated max-w-[84%] max-h-[84%] object-contain"
                        />
                        {isPaint && (
                          <span className="absolute top-1 left-1 w-4 h-4 rounded-md bg-pink-500 text-white flex items-center justify-center">
                            <PaintBucket className="w-2.5 h-2.5" />
                          </span>
                        )}
                        <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded-md bg-slate-900/75 text-white text-[9px] font-bold tabular-nums">
                          {owned}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[10px] sm:text-[11px] leading-[1.2] font-extrabold text-slate-800 line-clamp-2 min-h-[26px] text-center">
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
                            ? 'bg-gradient-to-r from-sky-500 to-pink-500 hover:from-sky-600 hover:to-pink-600 text-white shadow-sm'
                            : 'bg-slate-200 text-slate-500'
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
              })}
            </div>
          )}

          {/* ACCESSORIES COUNTER */}
          {counterId === 'accessories' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {sanrioAccessories.map((item) => {
                const isOwned = checkAccessoryOwned(item);
                const isEquipped = isOwned && checkAccessoryEquipped(item);
                const canAfford = coins >= item.price;
                const thumbPatch =
                  item.category === 'hand'
                    ? { handId: item.itemId as HandId }
                    : item.category === 'back'
                      ? { backId: item.itemId as BackId, view: 'back' as const }
                      : { headwearId: item.itemId as HeadwearId };

                return (
                  <div
                    key={item.id}
                    className={`flex flex-col rounded-2xl border-2 p-2 transition-all ${
                      isEquipped
                        ? 'border-emerald-500 bg-emerald-50/80 shadow-sm'
                        : isOwned
                          ? 'border-sky-300 bg-sky-50/50'
                          : 'border-pink-200 bg-white shadow-sm'
                    }`}
                  >
                    <div className="w-full aspect-[5/6] rounded-xl border border-pink-100 bg-gradient-to-b from-pink-50 to-amber-50/40 relative flex items-center justify-center overflow-hidden">
                      <MannequinThumb
                        patch={thumbPatch}
                        alt={item.label}
                        className="w-full h-full object-contain"
                      />
                      <span
                        className={`absolute top-1 left-1 px-1.5 py-0.5 rounded text-[8px] font-extrabold leading-none text-white ${
                          item.category === 'hand'
                            ? 'bg-sky-500'
                            : 'bg-pink-500'
                        }`}
                      >
                        {item.category === 'hand' ? 'Cầm tay' : 'Đội đầu'}
                      </span>
                      {isOwned && (
                        <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 mb-1.5 text-xs leading-tight font-extrabold text-slate-900 text-center line-clamp-2 min-h-[28px]">
                      {item.label}
                    </p>
                    {isOwned ? (
                      <button
                        type="button"
                        disabled={isEquipped}
                        onClick={() => onEquipAccessory(item)}
                        className={`mt-auto w-full py-1.5 px-2 rounded-xl text-[11px] font-extrabold inline-flex items-center justify-center gap-1 ${
                          isEquipped
                            ? 'bg-emerald-500 text-white cursor-default'
                            : 'bg-sky-500 hover:bg-sky-600 text-white'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isEquipped ? 'Đang đeo' : 'Đeo ngay'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyAccessory(item)}
                        className={`mt-auto w-full py-1.5 px-2 rounded-xl text-[11px] font-extrabold inline-flex items-center justify-center gap-1 tabular-nums ${
                          canAfford
                            ? 'bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white shadow-sm'
                            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{item.price.toLocaleString()} Xu</span>
                      </button>
                    )}
                  </div>
                );
              })}

              {sanrioHairs.map((hair) => {
                const isOwned = ownedHairSet.has(hair.id);
                const isEquipped = isOwned && currentHairStyle === hair.id;
                const canAfford = coins >= hair.price;
                const genderLabel =
                  hair.gender === 'female'
                    ? 'Nữ'
                    : hair.gender === 'male'
                      ? 'Nam'
                      : 'Unisex';

                return (
                  <div
                    key={hair.id}
                    className={`flex flex-col rounded-2xl border-2 p-2 transition-all ${
                      isEquipped
                        ? 'border-emerald-500 bg-emerald-50/80 shadow-sm'
                        : isOwned
                          ? 'border-sky-300 bg-sky-50/50'
                          : 'border-amber-200 bg-gradient-to-b from-amber-50/50 to-white shadow-sm'
                    }`}
                  >
                    <div className="w-full aspect-[5/6] rounded-xl border border-amber-100 bg-gradient-to-b from-amber-50 to-pink-50/40 relative flex items-center justify-center overflow-hidden">
                      <MannequinThumb
                        patch={{ hairStyle: hair.id }}
                        alt={hair.label}
                        className="w-full h-full object-contain"
                      />
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[8px] font-extrabold leading-none text-white bg-amber-500">
                        Tóc Sanrio
                      </span>
                      {isOwned && (
                        <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs leading-tight font-extrabold text-slate-900 text-center line-clamp-2 min-h-[28px]">
                      {hair.label}
                    </p>
                    <p className="mb-1 text-[10px] font-medium text-slate-500 text-center truncate">
                      {FIXED_COLOR_HAIR_IDS.has(hair.id) ? `${genderLabel} · Không đổi màu` : genderLabel}
                    </p>
                    {isOwned ? (
                      <button
                        type="button"
                        disabled={isEquipped}
                        onClick={() => onEquipHair(hair.id)}
                        className={`mt-auto w-full py-1.5 px-2 rounded-xl text-[11px] font-extrabold inline-flex items-center justify-center gap-1 ${
                          isEquipped
                            ? 'bg-emerald-500 text-white cursor-default'
                            : 'bg-sky-500 hover:bg-sky-600 text-white'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isEquipped ? 'Đang để' : 'Đổi tóc'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyHair(hair)}
                        className={`mt-auto w-full py-1.5 px-2 rounded-xl text-[11px] font-extrabold inline-flex items-center justify-center gap-1 tabular-nums ${
                          canAfford
                            ? 'bg-gradient-to-r from-amber-500 to-pink-500 hover:from-amber-600 hover:to-pink-600 text-white shadow-sm'
                            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{hair.price.toLocaleString()} Xu</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ===== MERGED FROM: src/components/CollectionShopModal.tsx =====
interface CollectionShopModalProps {
  coins: number;
  ownedPresets: string[];
  ownedHairs: HairStyleId[];
  ownedHeadwear: HeadwearId[];
  currentSetId: SetId;
  currentHairStyle: HairStyleId;
  currentHeadwearId: HeadwearId;
  onBuySetBundle: (bundle: FashionSetBundle) => void;
  onEquipSetBundle: (bundle: FashionSetBundle) => void;
  onBuyHair: (item: HairSalonItem) => void;
  onEquipHair: (hairId: HairStyleId) => void;
  onBuyAccessory: (item: ToyShopItem) => void;
  onEquipAccessory: (item: ToyShopItem) => void;
  onClose: () => void;
}

type BookPhase = 'shelf' | 'opening' | 'open';
type BookId = 'one_piece' | 'naruto';

const ONE_PIECE_COVER_URL =
  'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/nx21-tXMN3Y20PIL9.jpg';

const OnePieceArtworkFallback: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 240 320"
    className={`w-full h-full object-cover ${className}`}
    role="img"
    aria-label="Minh họa One Piece"
  >
    <defs>
      <linearGradient id="opSkyBright" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="60%" stopColor="#7DD3FC" />
        <stop offset="100%" stopColor="#FEF08A" />
      </linearGradient>
      <linearGradient id="opSeaBright" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0EA5E9" />
        <stop offset="100%" stopColor="#0369A1" />
      </linearGradient>
    </defs>
    <rect width="240" height="320" fill="url(#opSkyBright)" />
    <circle cx="120" cy="120" r="64" fill="#FEF9C3" opacity="0.55" />
    <circle cx="120" cy="120" r="44" fill="#FDE047" opacity="0.7" />
    <path
      d="M0 220 Q 40 202 80 220 T 160 220 T 240 220 L 240 320 L 0 320 Z"
      fill="url(#opSeaBright)"
    />
    <path
      d="M0 236 Q 55 222 110 236 T 240 232"
      fill="none"
      stroke="#E0F2FE"
      strokeWidth="4"
      strokeLinecap="round"
      opacity="0.85"
    />
    <g stroke="#7C2D12" strokeWidth="4" strokeLinecap="round">
      <line x1="68" y1="74" x2="172" y2="178" stroke="#FFFFFF" strokeWidth="14" />
      <line x1="172" y1="74" x2="68" y2="178" stroke="#FFFFFF" strokeWidth="14" />
      <line x1="68" y1="74" x2="172" y2="178" stroke="#7C2D12" strokeWidth="3.5" />
      <line x1="172" y1="74" x2="68" y2="178" stroke="#7C2D12" strokeWidth="3.5" />
    </g>
    <circle cx="120" cy="126" r="34" fill="#FFFFFF" stroke="#7C2D12" strokeWidth="3.5" />
    <rect x="100" y="148" width="40" height="22" rx="6" fill="#FFFFFF" stroke="#7C2D12" strokeWidth="3.5" />
    <line x1="100" y1="159" x2="140" y2="159" stroke="#7C2D12" strokeWidth="2.5" />
    <line x1="112" y1="148" x2="112" y2="170" stroke="#7C2D12" strokeWidth="2.5" />
    <line x1="128" y1="148" x2="128" y2="170" stroke="#7C2D12" strokeWidth="2.5" />
    <circle cx="107" cy="126" r="6.5" fill="#7C2D12" />
    <circle cx="133" cy="126" r="6.5" fill="#7C2D12" />
    <path
      d="M84 108 C 88 74, 152 74, 156 108 Z"
      fill="#FACC15"
      stroke="#7C2D12"
      strokeWidth="3.5"
    />
    <path
      d="M86 101 Q 120 97 154 101 L 156 108 Q 120 105 84 108 Z"
      fill="#EF4444"
      stroke="#7C2D12"
      strokeWidth="2.5"
    />
    <ellipse
      cx="120"
      cy="108"
      rx="54"
      ry="10"
      fill="#FDE047"
      stroke="#7C2D12"
      strokeWidth="3.5"
    />
  </svg>
);

const NarutoArtworkCover: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 240 320"
    className={`w-full h-full object-cover ${className}`}
    role="img"
    aria-label="Minh họa Naruto"
  >
    <defs>
      <linearGradient id="narutoSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1E1B2E" />
        <stop offset="52%" stopColor="#7C1D26" />
        <stop offset="100%" stopColor="#F97316" />
      </linearGradient>
      <radialGradient id="narutoMoon" cx="50%" cy="42%" r="45%">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="65%" stopColor="#FB923C" />
        <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
      </radialGradient>
    </defs>

    <rect width="240" height="320" fill="url(#narutoSky)" />
    <circle cx="128" cy="118" r="88" fill="url(#narutoMoon)" />
    <circle cx="128" cy="116" r="46" fill="#FDE047" opacity="0.92" />

    {/* Konoha Hokage Monument silhouette */}
    <path
      d="M0 245 L32 204 L68 212 L106 188 L152 202 L192 184 L240 218 L240 320 L0 320 Z"
      fill="#27131A"
      opacity="0.88"
    />
    <path
      d="M0 264 L50 242 L115 256 L175 236 L240 258 L240 320 L0 320 Z"
      fill="#140A10"
    />

    {/* Akatsuki Crimson Cloud */}
    <g transform="translate(128 118)">
      <path
        d="M-36 8 C-48 8 -52 -6 -40 -12 C-36 -24 -18 -26 -10 -15 C-2 -28 22 -28 30 -12 C46 -12 52 8 36 14 C32 24 14 26 2 20 C-10 28 -32 24 -36 8 Z"
        fill="#DC2626"
        stroke="#FFFFFF"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M-24 2 C-18 -6 -6 -4 -4 4 C-2 -2 8 -2 12 6"
        fill="none"
        stroke="#FCA5A5"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </g>

    {/* Konoha Metal Headband Emblem */}
    <g transform="translate(128 192)">
      <rect
        x="-48"
        y="-17"
        width="96"
        height="34"
        rx="6"
        fill="#CBD5E1"
        stroke="#1E293B"
        strokeWidth="3"
      />
      <rect x="-44" y="-13" width="88" height="26" rx="4" fill="#E2E8F0" />
      <circle cx="-35" cy="-6" r="2.2" fill="#475569" />
      <circle cx="-35" cy="6" r="2.2" fill="#475569" />
      <circle cx="35" cy="-6" r="2.2" fill="#475569" />
      <circle cx="35" cy="6" r="2.2" fill="#475569" />
      {/* Konoha Leaf Swirl */}
      <path
        d="M-13 5 C-13 -4 -5 -9 3 -6 C8 -4 9 3 4 6 C0 8 -5 5 -4 0 C-3 -3 1 -4 3 -1 M-13 5 L-19 10 M3 -11 L14 -8 L9 0"
        fill="none"
        stroke="#0F172A"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>

    {/* Floating sparks */}
    <circle cx="48" cy="62" r="3" fill="#FDE047" opacity="0.8" />
    <circle cx="196" cy="54" r="2.5" fill="#FDBA74" opacity="0.85" />
    <circle cx="64" cy="166" r="2" fill="#FEF08A" opacity="0.7" />
    <circle cx="194" cy="156" r="2.8" fill="#FCA5A5" opacity="0.8" />
  </svg>
);

export const CollectionShopModal: React.FC<CollectionShopModalProps> = ({
  coins,
  ownedPresets,
  ownedHairs,
  ownedHeadwear,
  currentSetId,
  currentHairStyle,
  currentHeadwearId,
  onBuySetBundle,
  onEquipSetBundle,
  onBuyHair,
  onEquipHair,
  onBuyAccessory,
  onEquipAccessory,
  onClose,
}) => {
  const [bookPhase, setBookPhase] = useState<BookPhase>('shelf');
  const [activeBook, setActiveBook] = useState<BookId>('one_piece');
  const [coverImgFailed, setCoverImgFailed] = useState(false);

  useEffect(() => {
    if (bookPhase !== 'opening') return;
    const timer = window.setTimeout(() => {
      setBookPhase('open');
    }, 460);
    return () => window.clearTimeout(timer);
  }, [bookPhase]);

  const handleOpenBook = (bookId: BookId) => {
    if (bookPhase !== 'shelf') return;
    setActiveBook(bookId);
    setBookPhase('opening');
  };

  const ownedSet = new Set(ownedPresets);
  const ownedHairSet = new Set<HairStyleId>(ownedHairs);
  const ownedHeadwearSet = new Set<HeadwearId>(ownedHeadwear);
  const activeBookLabel =
    activeBook === 'naruto' ? 'Quyển Naruto' : 'Quyển One Piece';
  const activeBookBundles = [
    ...(activeBook === 'naruto' ? NARUTO_SET_BUNDLES : ONE_PIECE_SET_BUNDLES),
  ].reverse();
  const narutoHairItems = [...NARUTO_HAIR_ITEMS].reverse();
  const narutoAccessoryItems = [...NARUTO_ACCESSORY_ITEMS].reverse();

  const renderBundleCard = (bundle: FashionSetBundle) => {
    const isOwned = ownedSet.has(bundle.presetId);
    const isEquipped =
      isOwned &&
      currentSetId === bundle.apply.setId &&
      (!bundle.apply.hairStyle || currentHairStyle === bundle.apply.hairStyle);
    const canAfford = coins >= bundle.price;
    const isSupreme = bundle.tier === 'supreme';

    return (
      <div
        key={bundle.presetId}
        className={`flex flex-col rounded-2xl border-2 p-1.5 transition-all ${
          isEquipped
            ? 'border-emerald-600 bg-emerald-50/80 shadow-md'
            : isOwned
              ? isSupreme
                ? 'border-violet-400 bg-violet-50/45 shadow-sm'
                : 'border-amber-400 bg-amber-50/45 shadow-sm'
              : isSupreme
                ? 'border-violet-300 bg-gradient-to-b from-violet-50/70 to-white shadow-sm'
                : 'border-amber-300 bg-gradient-to-b from-amber-50/65 to-white shadow-sm'
        }`}
      >
        <div
          className={`w-full aspect-[5/6] rounded-xl border relative flex items-center justify-center overflow-hidden ${
            isSupreme
              ? 'bg-gradient-to-b from-violet-100/75 to-fuchsia-50 border-violet-200'
              : 'bg-gradient-to-b from-[#FFF8DC] to-[#F7E7B8] border-amber-200'
          }`}
        >
          <MannequinThumb
            patch={bundle.apply}
            alt={bundle.label}
            className="w-full h-full object-contain"
          />

          <span
            title={isSupreme ? 'Supreme · Kèm tóc & hiệu ứng' : 'Premium · Kèm tóc'}
            aria-label={isSupreme ? 'Supreme' : 'Premium'}
            className={`absolute top-1 left-1 w-5 h-5 rounded-lg text-white flex items-center justify-center shadow-sm ${
              isSupreme
                ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600'
                : 'bg-gradient-to-r from-amber-500 to-orange-500'
            }`}
          >
            {isSupreme ? (
              <Sparkles className="w-3 h-3" />
            ) : (
              <Crown className="w-3 h-3" />
            )}
          </span>

          {isOwned && (
            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm">
              <Check className="w-2.5 h-2.5" />
            </span>
          )}
        </div>

        <p
          title={bundle.label}
          className={`mt-1.5 text-[10px] sm:text-[11px] leading-[1.2] font-extrabold text-slate-900 line-clamp-2 text-center ${
            bundle.subtitle ? 'min-h-[20px]' : 'mb-1.5 min-h-[26px]'
          }`}
        >
          {bundle.label}
        </p>

        {bundle.subtitle && (
          <p className="mb-1.5 text-[9px] leading-tight text-violet-700 font-semibold text-center line-clamp-1">
            {bundle.subtitle}
          </p>
        )}

        {isOwned ? (
          <button
            type="button"
            disabled={isEquipped}
            onClick={() => onEquipSetBundle(bundle)}
            className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-transform active:scale-95 cursor-pointer ${
              isEquipped
                ? 'bg-emerald-600 text-white cursor-default'
                : 'bg-sky-600 hover:bg-sky-700 text-white shadow-sm'
            }`}
          >
            <Check className="w-3 h-3 shrink-0" />
            <span>{isEquipped ? 'Đang mặc' : 'Mặc ngay'}</span>
          </button>
        ) : (
          <button
            type="button"
            disabled={!canAfford}
            onClick={() => onBuySetBundle(bundle)}
            className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap tabular-nums transition-transform active:scale-95 ${
              canAfford
                ? isSupreme
                  ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white shadow-sm cursor-pointer'
                  : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-sm cursor-pointer'
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            <ShoppingBag className="w-3 h-3 shrink-0" />
            <span>{bundle.price.toLocaleString()} Xu</span>
          </button>
        )}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-sky-900/30 backdrop-blur-[2px] p-2 sm:p-4"
      onClick={onClose}
    >
      <style>{`
        @keyframes opBookCoverFlip {
          0% {
            transform: perspective(1200px) rotateY(0deg) scale(1);
          }
          100% {
            transform: perspective(1200px) rotateY(-158deg) scale(1.03);
          }
        }
        @keyframes opSpreadReveal {
          0% {
            opacity: 0;
            transform: scale(0.95) translateY(6px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .animate-op-book-flip {
          transform-origin: left center;
          animation: opBookCoverFlip 460ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
          backface-visibility: hidden;
        }
        .animate-op-spread-in {
          animation: opSpreadReveal 260ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-op-book-flip,
          .animate-op-spread-in {
            animation-duration: 120ms;
          }
        }
      `}</style>

      <div
        className="w-full max-w-[95vw] sm:max-w-5xl max-h-[88dvh] rounded-3xl border-[3px] border-[#38BDF8] bg-[#FFFDF7] shadow-[0_14px_34px_rgba(14,165,233,0.22),0_5px_0_#7DD3FC] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-gradient-to-r from-[#BAE6FD] via-[#E0F2FE] to-[#FEF9C3] border-b-2 border-[#7DD3FC]">
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-[#FDE047] border-2 border-[#F59E0B] shadow-[0_2px_0_rgba(217,119,6,0.35)] flex items-center justify-center shrink-0">
              <Anchor className="w-3.5 h-3.5 text-[#92400E]" />
            </div>
            <h2 className="text-[11px] sm:text-xs font-extrabold tracking-tight text-[#0369A1] leading-tight truncate">
              Cửa Hàng Sưu Tập
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-white/95 border-2 border-[#F59E0B] text-[#92400E] font-extrabold text-xs sm:text-sm tabular-nums shadow-sm">
              <Coins className="w-3.5 h-3.5 text-[#D97706]" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng Cửa Hàng Sưu Tập"
              onClick={onClose}
              className="w-6 h-6 rounded-lg bg-[#FB7185] hover:bg-[#F43F5E] border-2 border-[#E11D48]/50 shadow-[0_2px_0_rgba(225,29,72,0.3)] text-white flex items-center justify-center transition-transform active:translate-y-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 bg-gradient-to-b from-[#F0F9FF] via-[#FFFDF7] to-[#FEF3C7]">
          {bookPhase === 'shelf' && (
            <div className="rounded-2xl border-[3px] border-[#E5A952] bg-gradient-to-b from-[#FFE8BE] via-[#F9D69B] to-[#F1C47B] p-3 sm:p-4 shadow-[inset_0_3px_10px_rgba(217,119,6,0.12),0_5px_0_#DDA04B]">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 items-stretch">
                {/* QUYỂN 1: ONE PIECE */}
                <button
                  type="button"
                  onClick={() => handleOpenBook('one_piece')}
                  className="group relative flex flex-col aspect-[3/4] rounded-r-xl rounded-l-sm border-[2.5px] border-[#B45309] bg-[#FFFBEB] shadow-[4px_5px_0_rgba(180,83,9,0.28)] hover:-translate-y-1.5 hover:rotate-[-1deg] active:translate-y-0 transition-transform duration-200 overflow-hidden text-left cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300"
                >
                  {!coverImgFailed ? (
                    <img
                      src={ONE_PIECE_COVER_URL}
                      alt="Bìa Quyển One Piece"
                      referrerPolicy="no-referrer"
                      onError={() => setCoverImgFailed(true)}
                      className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <OnePieceArtworkFallback className="absolute inset-0" />
                  )}

                  <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-[#DC2626] via-[#EF4444] to-[#B91C1C] border-r-2 border-[#991B1B]/60 z-10 flex flex-col justify-between py-3">
                    <span className="block h-1 bg-[#FDE047]" />
                    <span className="block h-1 bg-[#FDE047]" />
                    <span className="block h-1 bg-[#FDE047]" />
                  </div>

                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 border-t-[2.5px] border-r-[2.5px] border-[#FACC15] rounded-tr-sm z-10" />
                  <div className="absolute top-0 right-3 w-3 h-7 bg-[#EF4444] border-x border-b border-[#B91C1C] z-10 shadow-sm" />

                  <div className="relative z-10 mt-auto pl-4 pr-2.5 py-2 bg-[#FFFDF7]/95 border-t-2 border-[#F59E0B]">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span className="inline-block px-1.5 py-0.5 rounded bg-[#FEF08A] border border-[#F59E0B] text-[9px] font-black uppercase tracking-wider text-[#92400E]">
                        Quyển One Piece
                      </span>
                      <span className="text-[10px] font-bold text-[#0284C7] transition-transform group-hover:translate-x-0.5">
                        Mở →
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-black tracking-tight text-[#B91C1C] leading-tight">
                      ONE PIECE
                    </h3>
                  </div>
                </button>

                {/* QUYỂN 2: NARUTO */}
                <button
                  type="button"
                  onClick={() => handleOpenBook('naruto')}
                  className="group relative flex flex-col aspect-[3/4] rounded-r-xl rounded-l-sm border-[2.5px] border-[#9A3412] bg-[#FFFBEB] shadow-[4px_5px_0_rgba(154,52,18,0.28)] hover:-translate-y-1.5 hover:rotate-[-1deg] active:translate-y-0 transition-transform duration-200 overflow-hidden text-left cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
                >
                  <NarutoArtworkCover className="absolute inset-0 transition-transform duration-300 group-hover:scale-105" />

                  <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-[#C2410C] via-[#EA580C] to-[#9A3412] border-r-2 border-[#7C2D12]/60 z-10 flex flex-col justify-between py-3">
                    <span className="block h-1 bg-[#FDE047]" />
                    <span className="block h-1 bg-[#FDE047]" />
                    <span className="block h-1 bg-[#FDE047]" />
                  </div>

                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 border-t-[2.5px] border-r-[2.5px] border-[#FACC15] rounded-tr-sm z-10" />
                  <div className="absolute top-0 right-3 w-3 h-7 bg-[#DC2626] border-x border-b border-[#991B1B] z-10 shadow-sm" />

                  <div className="relative z-10 mt-auto pl-4 pr-2.5 py-2 bg-[#FFFDF7]/95 border-t-2 border-[#EA580C]">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span className="inline-block px-1.5 py-0.5 rounded bg-[#FFEDD5] border border-[#F97316] text-[9px] font-black uppercase tracking-wider text-[#9A3412]">
                        Quyển Naruto
                      </span>
                      <span className="text-[10px] font-bold text-[#EA580C] transition-transform group-hover:translate-x-0.5">
                        Mở →
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-black tracking-tight text-[#C2410C] leading-tight">
                      NARUTO
                    </h3>
                  </div>
                </button>

                {/* QUYỂN 3, 4 */}
                {[3, 4].map((slotNum) => (
                  <div
                    key={slotNum}
                    aria-hidden="true"
                    className="aspect-[3/4] rounded-xl border-2 border-dashed border-[#B45309]/25 bg-[#FFFDF7]/60 flex flex-col items-center justify-center p-3 text-center select-none"
                  >
                    <BookOpen className="w-7 h-7 text-[#B45309]/30 mb-1.5" />
                    <span className="text-[11px] font-bold text-[#92400E]/45">
                      Quyển #{slotNum}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-3 h-2.5 rounded-full bg-gradient-to-b from-[#F5C178] to-[#D99B48] border border-[#B45309]/35" />
            </div>
          )}

          {bookPhase === 'opening' && (
            <div className="min-h-[340px] flex items-center justify-center py-4">
              <div className="relative w-52 sm:w-60 aspect-[3/4]">
                <div className="absolute inset-0 rounded-r-2xl rounded-l-sm border-[3px] border-[#38BDF8] bg-[#FFFDF7] shadow-[8px_10px_24px_rgba(14,165,233,0.22)] flex flex-col items-center justify-center p-5 text-center">
                  <Sparkles className="w-8 h-8 text-amber-500 animate-pulse mb-2" />
                  <p className="text-sm font-black text-[#0369A1]">
                    {activeBookLabel}
                  </p>
                </div>

                <div
                  className={`animate-op-book-flip absolute inset-0 rounded-r-xl rounded-l-sm border-[3px] bg-[#FFFBEB] overflow-hidden shadow-xl ${
                    activeBook === 'naruto'
                      ? 'border-[#9A3412]'
                      : 'border-[#B45309]'
                  }`}
                >
                  {activeBook === 'naruto' ? (
                    <NarutoArtworkCover />
                  ) : !coverImgFailed ? (
                    <img
                      src={ONE_PIECE_COVER_URL}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <OnePieceArtworkFallback />
                  )}
                  <div
                    className={`absolute inset-x-0 bottom-0 p-2.5 bg-[#FFFDF7]/95 border-t-2 ${
                      activeBook === 'naruto'
                        ? 'border-[#EA580C]'
                        : 'border-[#F59E0B]'
                    }`}
                  >
                    <span
                      className={`text-base font-black tracking-tight ${
                        activeBook === 'naruto'
                          ? 'text-[#C2410C]'
                          : 'text-[#B91C1C]'
                      }`}
                    >
                      {activeBookLabel}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {bookPhase === 'open' && (
            <div className="animate-op-spread-in space-y-3">
              {/* Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setBookPhase('shelf')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#E0F2FE] border-2 border-[#38BDF8] shadow-[0_2px_0_#7DD3FC] text-xs sm:text-sm font-extrabold text-[#0369A1] active:translate-y-0.5 transition-transform cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Về danh sách</span>
                </button>

                <div
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border-2 text-xs font-black ${
                    activeBook === 'naruto'
                      ? 'bg-[#FFEDD5] border-[#F97316] text-[#9A3412]'
                      : 'bg-[#FEF08A] border-[#F59E0B] text-[#92400E]'
                  }`}
                >
                  {activeBook === 'naruto' ? (
                    <Sparkles className="w-3.5 h-3.5 text-[#EA580C]" />
                  ) : (
                    <Crown className="w-3.5 h-3.5 text-amber-600" />
                  )}
                  <span>{activeBookLabel}</span>
                </div>
              </div>

              {/* Clean Book Showcase */}
              <div
                className={`rounded-3xl border-[3px] p-2 sm:p-2.5 ${
                  activeBook === 'naruto'
                    ? 'border-[#EA580C] bg-gradient-to-r from-[#FB923C] via-[#F97316] to-[#FB923C] shadow-[0_6px_0_#FDBA74]'
                    : 'border-[#0284C7] bg-gradient-to-r from-[#38BDF8] via-[#0EA5E9] to-[#38BDF8] shadow-[0_6px_0_#7DD3FC]'
                }`}
              >
                <div
                  className={`rounded-2xl border-2 bg-[#FFFDF7] p-3 sm:p-4 ${
                    activeBook === 'naruto'
                      ? 'border-[#FED7AA]'
                      : 'border-[#BAE6FD]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-xs sm:text-sm font-extrabold text-amber-900 inline-flex items-center gap-1.5">
                      {activeBook === 'naruto' ? (
                        <Sparkles className="w-4 h-4 text-violet-600" />
                      ) : (
                        <Crown className="w-4 h-4 text-amber-500" />
                      )}
                      <span>Set</span>
                    </h3>
                    <span className="text-[11px] font-semibold text-amber-700">
                      {activeBookBundles.length} bộ
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    {activeBookBundles.map(renderBundleCard)}
                  </div>

                  {activeBook === 'naruto' && (
                    <div className="mt-4 pt-3.5 border-t-2 border-dashed border-[#FED7AA]">
                      <div className="flex items-center justify-between mb-2.5">
                        <h3 className="text-xs sm:text-sm font-extrabold text-[#9A3412] inline-flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-[#EA580C]" />
                          <span>Tóc & Phụ Kiện Ninja</span>
                        </h3>
                        <span className="text-[11px] font-semibold text-[#C2410C]">
                          {NARUTO_HAIR_ITEMS.length + NARUTO_ACCESSORY_ITEMS.length} món
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                        {narutoHairItems.map((item) => {
                          const isOwned = ownedHairSet.has(item.id);
                          const isEquipped = isOwned && currentHairStyle === item.id;
                          const canAfford = coins >= item.price;
                          const genderLabel =
                            item.gender === 'male'
                              ? 'Nam'
                              : item.gender === 'female'
                                ? 'Nữ'
                                : 'Unisex';

                          return (
                            <div
                              key={item.id}
                              className={`flex flex-col rounded-2xl border-2 p-1.5 transition-all ${
                                isEquipped
                                  ? 'border-emerald-600 bg-emerald-50/80 shadow-md'
                                  : isOwned
                                    ? 'border-orange-300 bg-orange-50/45 shadow-sm'
                                    : 'border-orange-200 bg-gradient-to-b from-orange-50/60 to-white shadow-sm'
                              }`}
                            >
                              <div className="w-full aspect-[5/6] rounded-xl border border-orange-200 bg-gradient-to-b from-[#FFF7ED] to-[#FFEDD5] relative flex items-center justify-center overflow-hidden">
                                <MannequinThumb
                                  patch={{ hairStyle: item.id }}
                                  alt={item.label}
                                  className="w-full h-full object-contain"
                                />
                                <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-rose-600/90 text-white text-[8px] font-extrabold leading-none">
                                  Tóc
                                </span>
                                {isOwned && (
                                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                                    <Check className="w-2.5 h-2.5" />
                                  </span>
                                )}
                              </div>

                              <p
                                title={item.label}
                                className="mt-1.5 text-[10px] sm:text-[11px] leading-[1.2] font-extrabold text-slate-900 line-clamp-2 min-h-[20px] text-center"
                              >
                                {item.label}
                              </p>
                              <p className="mb-1.5 text-[9px] font-semibold text-orange-800/75 text-center truncate">
                                {FIXED_COLOR_HAIR_IDS.has(item.id)
                                  ? `${genderLabel} · Màu cố định`
                                  : genderLabel}
                              </p>

                              {isOwned ? (
                                <button
                                  type="button"
                                  disabled={isEquipped}
                                  onClick={() => onEquipHair(item.id)}
                                  className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-transform active:scale-95 cursor-pointer ${
                                    isEquipped
                                      ? 'bg-emerald-600 text-white cursor-default'
                                      : 'bg-sky-600 hover:bg-sky-700 text-white shadow-sm'
                                  }`}
                                >
                                  <Check className="w-3 h-3 shrink-0" />
                                  <span>{isEquipped ? 'Đang để' : 'Đổi kiểu'}</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={!canAfford}
                                  onClick={() => onBuyHair(item)}
                                  className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap tabular-nums transition-transform active:scale-95 ${
                                    canAfford
                                      ? 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-sm cursor-pointer'
                                      : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                                  }`}
                                >
                                  <ShoppingBag className="w-3 h-3 shrink-0" />
                                  <span>{item.price.toLocaleString()} Xu</span>
                                </button>
                              )}
                            </div>
                          );
                        })}

                        {narutoAccessoryItems.map((item) => {
                          const headId = item.itemId as HeadwearId;
                          const isOwned = ownedHeadwearSet.has(headId);
                          const isEquipped = isOwned && currentHeadwearId === headId;
                          const canAfford = coins >= item.price;

                          return (
                            <div
                              key={item.id}
                              className={`flex flex-col rounded-2xl border-2 p-1.5 transition-all ${
                                isEquipped
                                  ? 'border-emerald-600 bg-emerald-50/80 shadow-md'
                                  : isOwned
                                    ? 'border-orange-300 bg-orange-50/45 shadow-sm'
                                    : 'border-orange-200 bg-gradient-to-b from-orange-50/60 to-white shadow-sm'
                              }`}
                            >
                              <div className="w-full aspect-[5/6] rounded-xl border border-orange-200 bg-gradient-to-b from-[#FFF7ED] to-[#FFEDD5] relative flex items-center justify-center overflow-hidden">
                                <MannequinThumb
                                  patch={{ headwearId: headId }}
                                  alt={item.label}
                                  className="w-full h-full object-contain"
                                />
                                <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-amber-600/90 text-white text-[8px] font-extrabold leading-none">
                                  Đội đầu
                                </span>
                                {isOwned && (
                                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                                    <Check className="w-2.5 h-2.5" />
                                  </span>
                                )}
                              </div>

                              <p
                                title={item.label}
                                className="mt-1.5 text-[10px] sm:text-[11px] leading-[1.2] font-extrabold text-slate-900 line-clamp-2 min-h-[20px] text-center"
                              >
                                {item.label}
                              </p>
                              <p className="mb-1.5 text-[9px] font-semibold text-orange-800/75 text-center truncate">
                                Phụ kiện Làng Lá
                              </p>

                              {isOwned ? (
                                <button
                                  type="button"
                                  disabled={isEquipped}
                                  onClick={() => onEquipAccessory(item)}
                                  className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-transform active:scale-95 cursor-pointer ${
                                    isEquipped
                                      ? 'bg-emerald-600 text-white cursor-default'
                                      : 'bg-sky-600 hover:bg-sky-700 text-white shadow-sm'
                                  }`}
                                >
                                  <Check className="w-3 h-3 shrink-0" />
                                  <span>{isEquipped ? 'Đang đeo' : 'Đeo ngay'}</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={!canAfford}
                                  onClick={() => onBuyAccessory(item)}
                                  className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap tabular-nums transition-transform active:scale-95 ${
                                    canAfford
                                      ? 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-sm cursor-pointer'
                                      : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                                  }`}
                                >
                                  <ShoppingBag className="w-3 h-3 shrink-0" />
                                  <span>{item.price.toLocaleString()} Xu</span>
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
