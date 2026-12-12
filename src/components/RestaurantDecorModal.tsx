import React, { useState } from 'react';
import { Backpack, Check, Coins, Move, X } from 'lucide-react';
import {
  PlacedRestaurantDecorItem,
  RESTAURANT_DECOR_CATALOG,
  RESTAURANT_FLOOR_THEMES,
  RESTAURANT_WALL_THEMES,
  RestaurantDecorItemId,
  RestaurantFloorId,
  RestaurantWallId,
} from '../data/restaurantCatalog';
import { renderRestaurantDecorThumbDataUrl } from '../engine/restaurantRenderer';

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
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 text-white border-b border-slate-700">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
              <Backpack className="w-4 h-4 text-amber-300" />
            </div>
            <h2 className="text-sm sm:text-base font-extrabold">
              Túi Nội Thất Quán
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-800 border border-slate-700 text-amber-200 font-bold text-xs tabular-nums">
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
              <Move className="w-4 h-4" />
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

        <div className="px-3 sm:px-4 py-2 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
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
