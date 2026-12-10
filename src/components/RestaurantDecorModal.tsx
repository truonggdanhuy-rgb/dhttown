import React, { useState } from 'react';
import { Backpack, Check, Coins, ShoppingBag, X } from 'lucide-react';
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
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-800 border border-slate-700 text-amber-200 font-bold text-xs tabular-nums">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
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
              onClick={() => setTab('wall')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors ${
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
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors ${
                tab === 'floor'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Sàn Quán ({RESTAURANT_FLOOR_THEMES.length})
            </button>
          </div>

          <span className="text-[11px] font-semibold text-slate-500">
            4 bàn &amp; 2 ghế sau bàn giữ vị trí cố định
          </span>
        </div>

        {/* Strictly 6 items per row */}
        <div className="flex-1 overflow-y-auto p-2.5 sm:p-4">
          <div className="grid grid-cols-6 gap-1.5 sm:gap-2.5">
            {tab === 'wall'
              ? RESTAURANT_WALL_THEMES.map((theme) => {
                  const owned = unlockedWalls.includes(theme.id);
                  const equipped = currentWallId === theme.id;
                  const canAfford = coins >= theme.price;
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
                        <p className="text-[10px] sm:text-[11px] font-bold text-slate-900 mt-1.5 truncate text-center">
                          {theme.name}
                        </p>
                      </div>

                      {owned ? (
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
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onBuyWall(theme.id)}
                          className={`mt-1.5 w-full py-1 px-1 rounded-xl text-[10px] font-extrabold inline-flex items-center justify-center gap-0.5 tabular-nums transition-colors ${
                            canAfford
                              ? 'bg-amber-600 hover:bg-amber-700 text-white'
                              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          <ShoppingBag className="w-3 h-3 shrink-0" />
                          <span>{theme.price}</span>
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
                        <p className="text-[10px] sm:text-[11px] font-bold text-slate-900 mt-1.5 truncate text-center">
                          {theme.name}
                        </p>
                      </div>

                      {owned ? (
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
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onBuyFloor(theme.id)}
                          className={`mt-1.5 w-full py-1 px-1 rounded-xl text-[10px] font-extrabold inline-flex items-center justify-center gap-0.5 tabular-nums transition-colors ${
                            canAfford
                              ? 'bg-amber-600 hover:bg-amber-700 text-white'
                              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          <ShoppingBag className="w-3 h-3 shrink-0" />
                          <span>{theme.price}</span>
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
