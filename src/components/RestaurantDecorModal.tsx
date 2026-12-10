import React, { useState } from 'react';
import { Check, Coins, Paintbrush, ShoppingBag, X } from 'lucide-react';
import {
  RESTAURANT_FLOOR_THEMES,
  RESTAURANT_WALL_THEMES,
  RestaurantFloorId,
  RestaurantWallId,
} from '../data/restaurantCatalog';

interface RestaurantDecorModalProps {
  coins: number;
  currentWallId: RestaurantWallId;
  currentFloorId: RestaurantFloorId;
  unlockedWalls: RestaurantWallId[];
  unlockedFloors: RestaurantFloorId[];
  onBuyWall: (id: RestaurantWallId) => void;
  onEquipWall: (id: RestaurantWallId) => void;
  onBuyFloor: (id: RestaurantFloorId) => void;
  onEquipFloor: (id: RestaurantFloorId) => void;
  onClose: () => void;
}

export const RestaurantDecorModal: React.FC<RestaurantDecorModalProps> = ({
  coins,
  currentWallId,
  currentFloorId,
  unlockedWalls,
  unlockedFloors,
  onBuyWall,
  onEquipWall,
  onBuyFloor,
  onEquipFloor,
  onClose,
}) => {
  const [tab, setTab] = useState<'wall' | 'floor'>('wall');

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[86dvh] rounded-2xl border-2 border-slate-800 bg-white shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 bg-slate-900 text-white border-b border-slate-700">
          <div className="flex items-center gap-2.5">
            <Paintbrush className="w-4 h-4 text-amber-300" />
            <h2 className="text-sm sm:text-base font-bold">
              Decor Tường &amp; Sàn Quán Xá
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 border border-slate-700 text-amber-200 font-bold text-xs sm:text-sm tabular-nums">
              <Coins className="w-4 h-4 text-amber-400" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng bảng decor quán"
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 p-0.5 rounded-lg bg-white border border-slate-200">
            <button
              type="button"
              onClick={() => setTab('wall')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-colors ${
                tab === 'wall'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Tường Quán ({RESTAURANT_WALL_THEMES.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('floor')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-colors ${
                tab === 'floor'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Sàn Quán ({RESTAURANT_FLOOR_THEMES.length})
            </button>
          </div>

          <span className="text-xs font-medium text-slate-600">
            Căn bếp chữ L giữ cố định hiện đại
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {tab === 'wall'
            ? RESTAURANT_WALL_THEMES.map((theme) => {
                const owned = unlockedWalls.includes(theme.id);
                const equipped = currentWallId === theme.id;
                const canAfford = coins >= theme.price;
                return (
                  <div
                    key={theme.id}
                    className={`rounded-xl border-2 p-2.5 flex flex-col justify-between ${
                      equipped
                        ? 'border-emerald-600 bg-emerald-50/60'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div>
                      <div
                        className="w-full h-16 rounded-lg border border-slate-300 relative overflow-hidden"
                        style={{ backgroundColor: theme.primaryHex }}
                      >
                        <div
                          className="absolute inset-x-0 bottom-0 h-5 border-t-2"
                          style={{
                            backgroundColor: theme.secondaryHex,
                            borderColor: theme.trimHex,
                          }}
                        />
                      </div>
                      <p className="text-xs font-bold text-slate-900 mt-2">
                        {theme.name}
                      </p>
                    </div>

                    {owned ? (
                      <button
                        type="button"
                        disabled={equipped}
                        onClick={() => onEquipWall(theme.id)}
                        className={`mt-2.5 w-full py-1.5 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1 ${
                          equipped
                            ? 'bg-emerald-600 text-white cursor-default'
                            : 'bg-slate-800 hover:bg-slate-900 text-white'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{equipped ? 'Đang dùng' : 'Áp dụng'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyWall(theme.id)}
                        className={`mt-2.5 w-full py-1.5 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1 tabular-nums ${
                          canAfford
                            ? 'bg-amber-600 hover:bg-amber-700 text-white'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{theme.price} Xu</span>
                      </button>
                    )}
                  </div>
                );
              })
            : RESTAURANT_FLOOR_THEMES.map((theme) => {
                const owned = unlockedFloors.includes(theme.id);
                const equipped = currentFloorId === theme.id;
                const canAfford = coins >= theme.price;
                return (
                  <div
                    key={theme.id}
                    className={`rounded-xl border-2 p-2.5 flex flex-col justify-between ${
                      equipped
                        ? 'border-emerald-600 bg-emerald-50/60'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div>
                      <div
                        className="w-full h-16 rounded-lg border border-slate-300 grid grid-cols-4 grid-rows-2 overflow-hidden"
                        style={{ backgroundColor: theme.primaryHex }}
                      >
                        {Array.from({ length: 8 }).map((_, idx) => (
                          <div
                            key={idx}
                            className="border border-black/10"
                            style={{
                              backgroundColor:
                                idx % 2 === 0 ? theme.primaryHex : theme.secondaryHex,
                            }}
                          />
                        ))}
                      </div>
                      <p className="text-xs font-bold text-slate-900 mt-2">
                        {theme.name}
                      </p>
                    </div>

                    {owned ? (
                      <button
                        type="button"
                        disabled={equipped}
                        onClick={() => onEquipFloor(theme.id)}
                        className={`mt-2.5 w-full py-1.5 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1 ${
                          equipped
                            ? 'bg-emerald-600 text-white cursor-default'
                            : 'bg-slate-800 hover:bg-slate-900 text-white'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{equipped ? 'Đang dùng' : 'Áp dụng'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyFloor(theme.id)}
                        className={`mt-2.5 w-full py-1.5 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1 tabular-nums ${
                          canAfford
                            ? 'bg-amber-600 hover:bg-amber-700 text-white'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{theme.price} Xu</span>
                      </button>
                    )}
                  </div>
                );
              })}
        </div>
      </div>
    </div>
  );
};
