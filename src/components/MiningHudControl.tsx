import React from 'react';
import { Coins, Hammer, Pickaxe, Sparkles, Wrench, X } from 'lucide-react';
import {
  getPickaxeRepairCost,
  OreMeta,
  PICKAXE_MAX_DURABILITY,
  WOODEN_PICKAXE_ITEM,
} from '../data/miningCatalog';
import { getOreThumbUrl, getPickaxeThumbUrl } from '../engine/mineralSpriteRenderer';

export interface MiningDropNotice {
  id: number;
  ore: OreMeta;
  durabilityAfter: number;
}

export interface BrokenPickaxePrompt {
  mode: 'broken' | 'unowned' | 'unequipped';
}

interface MiningHudControlProps {
  ownsPickaxe: boolean;
  isHoldingPickaxe: boolean;
  pickaxeDurability: number;
  coins: number;
  nearbyOreLabel: string | null;
  isMining: boolean;
  miningProgress: number; // 0..1
  dropNotice: MiningDropNotice | null;
  prompt: BrokenPickaxePrompt | null;
  onStartMining: () => void;
  onEquipPickaxe: () => void;
  onRepairPickaxe: () => boolean;
  onGoToXomCui: () => void;
  onDismissPrompt: () => void;
}

export const MiningHudControl: React.FC<MiningHudControlProps> = ({
  ownsPickaxe,
  isHoldingPickaxe,
  pickaxeDurability,
  coins,
  nearbyOreLabel,
  isMining,
  miningProgress,
  dropNotice,
  prompt,
  onStartMining,
  onEquipPickaxe,
  onRepairPickaxe,
  onGoToXomCui,
  onDismissPrompt,
}) => {
  const repairCost = getPickaxeRepairCost(pickaxeDurability);
  const canAffordRepair = coins >= repairCost;
  const pct = Math.max(0, Math.min(100, Math.round(miningProgress * 100)));

  return (
    <>
      {/* Bottom-right Desert Mining HUD */}
      <div className="fixed bottom-10 sm:bottom-12 right-3 sm:right-5 z-30 flex flex-col items-end gap-1.5">
        {dropNotice && (
          <div
            className={`px-3 py-1.5 rounded-2xl border-2 shadow-xl flex items-center gap-2 text-xs sm:text-sm font-extrabold ${
              dropNotice.ore.rarity === 'mythic'
                ? 'border-sky-300 bg-sky-700/95 text-white'
                : dropNotice.ore.rarity === 'rare'
                  ? 'border-purple-300 bg-purple-700/95 text-white'
                  : dropNotice.ore.rarity === 'uncommon'
                    ? 'border-amber-200 bg-amber-600/95 text-white'
                    : 'border-orange-200 bg-stone-800/95 text-amber-100'
            }`}
          >
            <img
              src={getOreThumbUrl(dropNotice.ore.id)}
              alt={dropNotice.ore.name}
              className="w-5 h-5 object-contain [image-rendering:pixelated] shrink-0"
            />
            <span>+1 {dropNotice.ore.name}!</span>
            {dropNotice.durabilityAfter <= 0 && (
              <span className="text-rose-200 font-black">· Cuốc đã hỏng!</span>
            )}
          </div>
        )}

        {ownsPickaxe && (
          <div className="text-[11px] font-bold tracking-tight text-white drop-shadow-[0_1px_2px_rgba(15,23,42,0.9)] tabular-nums text-right">
            Độ bền cuốc:{' '}
            <span
              className={
                pickaxeDurability <= 0
                  ? 'text-rose-300 font-black'
                  : pickaxeDurability <= 8
                    ? 'text-amber-300'
                    : 'text-emerald-200'
              }
            >
              {pickaxeDurability}/{PICKAXE_MAX_DURABILITY}
            </span>
          </div>
        )}

        {isMining ? (
          <div className="flex flex-col items-end gap-1.5">
            <div className="w-36 h-2 rounded-full bg-stone-900/85 border border-amber-200/70 overflow-hidden shadow">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-none"
                style={{ width: `${Math.max(8, pct)}%` }}
              />
            </div>
            <div className="min-w-[136px] min-h-[44px] px-4 py-2 rounded-2xl border-2 border-amber-200 bg-stone-900/90 text-amber-100 font-extrabold text-xs sm:text-sm shadow-xl flex items-center justify-center gap-2">
              <Hammer className="w-4 h-4 text-amber-300 animate-bounce" />
              <span>Đang đào quặng...</span>
            </div>
          </div>
        ) : (
          nearbyOreLabel && (
            <div className="flex flex-col items-end gap-1">
              {!ownsPickaxe ? (
                <button
                  type="button"
                  onClick={onStartMining}
                  className="min-w-[144px] min-h-[46px] px-4 py-2.5 rounded-2xl border-2 border-amber-200 bg-stone-800/95 hover:bg-stone-700 text-amber-100 font-extrabold text-xs sm:text-sm shadow-xl flex items-center justify-center gap-2 transition-transform active:scale-95"
                >
                  <Pickaxe className="w-4 h-4 text-amber-300" />
                  <span>Cần Cuốc Gỗ (Lò Rèn)</span>
                </button>
              ) : pickaxeDurability <= 0 ? (
                <button
                  type="button"
                  onClick={onStartMining}
                  className="min-w-[148px] min-h-[46px] px-4 py-2.5 rounded-2xl border-2 border-rose-200 bg-rose-600/95 hover:bg-rose-500 text-white font-extrabold text-xs sm:text-sm shadow-xl flex items-center justify-center gap-2 transition-transform active:scale-95"
                >
                  <Wrench className="w-4 h-4" />
                  <span>Cuốc hỏng · Sửa ({repairCost} Xu)</span>
                </button>
              ) : !isHoldingPickaxe ? (
                <button
                  type="button"
                  onClick={onEquipPickaxe}
                  className="min-w-[144px] min-h-[46px] px-4 py-2.5 rounded-2xl border-2 border-amber-200 bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-xs sm:text-sm shadow-xl flex items-center justify-center gap-2 transition-transform active:scale-95"
                >
                  <Pickaxe className="w-4 h-4" />
                  <span>Cầm Cuốc Gỗ</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onStartMining}
                  className="min-w-[144px] min-h-[48px] px-5 py-2.5 rounded-2xl border-2 border-amber-100 bg-gradient-to-r from-amber-600 to-orange-600 hover:brightness-110 text-white font-extrabold text-sm shadow-xl flex items-center justify-center gap-2 transition-transform active:scale-95"
                >
                  <Pickaxe className="w-4 h-4" />
                  <span>Đào khoáng sản</span>
                </button>
              )}
            </div>
          )
        )}
      </div>

      {/* Broken Pickaxe / Missing Pickaxe Dialog */}
      {prompt && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-3"
          onClick={onDismissPrompt}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl border-4 border-stone-800 bg-[#FFF8EE] shadow-2xl overflow-hidden"
          >
            <div className="px-4 py-2.5 bg-stone-800 text-white flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-extrabold">
                <Pickaxe className="w-4 h-4 text-amber-300" />
                <span>
                  {prompt.mode === 'broken'
                    ? 'Cuốc đã bị hỏng'
                    : prompt.mode === 'unequipped'
                      ? 'Chưa cầm Cuốc Gỗ'
                      : 'Chưa có Cuốc Gỗ'}
                </span>
              </div>
              <button
                type="button"
                aria-label="Đóng thông báo"
                onClick={onDismissPrompt}
                className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 flex flex-col items-center text-center gap-3">
              <div className="w-16 h-16 rounded-2xl bg-[#FFF2D6] border-2 border-amber-300 flex items-center justify-center p-2">
                <img
                  src={getPickaxeThumbUrl()}
                  alt={WOODEN_PICKAXE_ITEM.name}
                  className="w-full h-full object-contain [image-rendering:pixelated]"
                />
              </div>

              {prompt.mode === 'broken' && (
                <>
                  <p className="text-sm font-extrabold text-rose-700">
                    Cuốc hỏng, sửa với giá {repairCost} Xu
                  </p>
                  <p className="text-xs text-stone-600">
                    Độ bền cuốc hiện tại là 0/{PICKAXE_MAX_DURABILITY}. Bạn có thể sửa ngay tại đây hoặc về Lò Rèn ở Thị Trấn.
                  </p>
                  <div className="w-full flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={onDismissPrompt}
                      className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs font-extrabold"
                    >
                      Đóng
                    </button>
                    <button
                      type="button"
                      disabled={!canAffordRepair}
                      onClick={() => {
                        if (onRepairPickaxe()) {
                          onDismissPrompt();
                        }
                      }}
                      className={`flex-[1.5] min-h-[42px] px-3 py-2 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 ${
                        canAffordRepair
                          ? 'bg-orange-600 hover:bg-orange-700 text-white shadow'
                          : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                      }`}
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>Sửa với giá {repairCost} Xu</span>
                    </button>
                  </div>
                </>
              )}

              {prompt.mode === 'unowned' && (
                <>
                  <p className="text-sm font-extrabold text-stone-800">
                    Bạn cần mua Cuốc Gỗ ({WOODEN_PICKAXE_ITEM.price} Xu) để đào khoáng sản!
                  </p>
                  <p className="text-xs text-stone-600">
                    Cuốc Gỗ được bán tại Lò Rèn (mảnh đất ngay trước Tiệm Chậu ở Thị Trấn).
                  </p>
                  <div className="w-full flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={onDismissPrompt}
                      className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs font-extrabold"
                    >
                      Đóng
                    </button>
                    <button
                      type="button"
                      onClick={onGoToXomCui}
                      className="flex-[1.4] min-h-[42px] px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Về Thị Trấn</span>
                    </button>
                  </div>
                </>
              )}

              {prompt.mode === 'unequipped' && (
                <>
                  <p className="text-sm font-extrabold text-stone-800">
                    Hãy cầm Cuốc Gỗ lên tay để đào khoáng sản!
                  </p>
                  <p className="text-xs text-stone-600">
                    Bạn có thể trang bị nhanh tại đây hoặc trong Điện thoại &gt; Trang bị.
                  </p>
                  <div className="w-full flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={onDismissPrompt}
                      className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs font-extrabold"
                    >
                      Đóng
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onEquipPickaxe();
                        onDismissPrompt();
                      }}
                      className="flex-[1.4] min-h-[42px] px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow"
                    >
                      <Coins className="w-3.5 h-3.5 hidden" />
                      <Pickaxe className="w-3.5 h-3.5" />
                      <span>Cầm Cuốc Gỗ</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
