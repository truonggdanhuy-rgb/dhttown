import React from 'react';
import { Anchor, Fish, Sparkles } from 'lucide-react';
import { FishingHudState } from '../engine/fishingEngine';

interface FishingHudControlProps {
  hud: FishingHudState;
  onCast: () => void;
  onPull: () => void;
}

const SHADOW_SIZE_LABEL: Record<NonNullable<FishingHudState['shadowSize']>, string> = {
  small: 'Bóng nhỏ',
  medium: 'Bóng vừa',
  large: 'Bóng lớn',
};

export const FishingHudControl: React.FC<FishingHudControlProps> = ({
  hud,
  onCast,
  onPull,
}) => {
  if (!hud.visible) return null;

  const staminaLine = (
    <div className="text-[11px] font-bold tracking-tight text-white drop-shadow-[0_1px_2px_rgba(15,23,42,0.9)] tabular-nums text-right">
      <span>
        Thể lực câu: {hud.stamina}/{hud.maxStamina}
      </span>
      {hud.stamina < hud.maxStamina && hud.regenSecLeft > 0 && (
        <span className="text-cyan-200"> · Hồi +1 sau {hud.regenSecLeft}s</span>
      )}
    </div>
  );

  if (hud.phase === 'biting') {
    const pct = Math.max(4, Math.min(100, Math.round(hud.biteProgress * 100)));
    return (
      <div className="fixed bottom-12 sm:bottom-14 right-3 sm:right-5 z-30 flex flex-col items-end gap-1.5">
        <div className="text-[11px] font-bold text-amber-100 drop-shadow-[0_1px_2px_rgba(15,23,42,0.9)] tabular-nums">
          {hud.shadowSize ? `${SHADOW_SIZE_LABEL[hud.shadowSize]} đang cắn câu!` : 'Cá đang cắn câu!'}
        </div>
        <div className="w-40 h-2.5 rounded-sm bg-slate-900/90 border border-white/70 overflow-hidden shadow">
          <div
            className={`h-full transition-none ${
              hud.rarity === 'rare'
                ? 'bg-gradient-to-r from-amber-300 to-rose-500'
                : 'bg-gradient-to-r from-emerald-400 to-amber-400'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <button
          type="button"
          onClick={onPull}
          className="min-w-[144px] min-h-[52px] px-6 py-3 rounded-xl border-2 border-white bg-gradient-to-r from-rose-600 via-orange-500 to-amber-500 hover:brightness-110 text-white font-black text-base tracking-wide shadow-2xl flex items-center justify-center gap-2 transition-transform active:scale-95 whitespace-nowrap shrink-0"
        >
          <Fish className="w-5 h-5" />
          <span>GIẬT CẦN!</span>
        </button>
      </div>
    );
  }

  if (hud.phase === 'reeling') {
    const pct = Math.max(8, Math.min(100, Math.round(hud.reelProgress * 100)));
    return (
      <div className="fixed bottom-12 sm:bottom-14 right-3 sm:right-5 z-30 flex flex-col items-end gap-1.5">
        <div className="text-[11px] font-bold text-amber-100 drop-shadow-[0_1px_2px_rgba(15,23,42,0.9)] tabular-nums">
          {hud.perfectHook ? 'Giật chuẩn! · ' : ''}
          Thu dây {pct}%
        </div>
        <div className="w-40 h-2.5 rounded-sm bg-slate-900/90 border border-amber-200/80 overflow-hidden shadow">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400 transition-none"
            style={{ width: `${pct}%` }}
          />
        </div>
        <button
          type="button"
          onClick={onPull}
          className="min-w-[144px] min-h-[50px] px-6 py-2.5 rounded-xl border-2 border-amber-200 bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 text-white font-black text-sm tracking-wide shadow-2xl flex items-center justify-center gap-2 transition-transform active:scale-95 whitespace-nowrap shrink-0"
        >
          <Fish className="w-4 h-4" />
          <span>THU DÂY!</span>
        </button>
      </div>
    );
  }

  if (hud.phase === 'caught' && hud.caughtFish) {
    return (
      <div className="fixed bottom-12 sm:bottom-14 right-3 sm:right-5 z-30 flex flex-col items-end gap-1.5">
        {staminaLine}
        <div className="px-3.5 py-2 rounded-xl border border-emerald-300 bg-emerald-700/95 text-white shadow-xl flex items-center gap-2 text-xs sm:text-sm font-bold">
          <Sparkles className="w-4 h-4 text-yellow-200 shrink-0" />
          <span>
            {hud.perfectHook ? 'Giật chuẩn! · ' : ''}
            {hud.caughtFish.name} ({hud.caughtFish.rarityLabel}) +1
          </span>
        </div>
        {hud.canCast && (
          <button
            type="button"
            onClick={onCast}
            className="min-w-[136px] min-h-[48px] px-5 py-2.5 rounded-xl border-2 border-cyan-100 bg-gradient-to-r from-cyan-600 to-teal-500 hover:brightness-110 text-white font-extrabold text-sm shadow-xl flex items-center justify-center gap-2 transition-transform active:scale-95 whitespace-nowrap shrink-0"
          >
            <Anchor className="w-4 h-4" />
            <span>Quăng câu</span>
          </button>
        )}
      </div>
    );
  }

  if (hud.phase === 'escaped') {
    return (
      <div className="fixed bottom-12 sm:bottom-14 right-3 sm:right-5 z-30 flex flex-col items-end gap-1.5">
        {staminaLine}
        <div className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-700/95 text-white shadow-xl text-xs font-bold">
          {hud.message ?? 'Cá giật đứt mồi chạy mất rồi!'}
        </div>
        {hud.canCast && (
          <button
            type="button"
            onClick={onCast}
            className="min-w-[136px] min-h-[48px] px-5 py-2.5 rounded-xl border-2 border-cyan-100 bg-gradient-to-r from-cyan-600 to-teal-500 hover:brightness-110 text-white font-extrabold text-sm shadow-xl flex items-center justify-center gap-2 transition-transform active:scale-95 whitespace-nowrap shrink-0"
          >
            <Anchor className="w-4 h-4" />
            <span>Quăng câu</span>
          </button>
        )}
      </div>
    );
  }

  if (
    hud.phase === 'casting' ||
    hud.phase === 'waiting_shadow' ||
    sessionIsWaiting(hud.phase)
  ) {
    const statusLabel =
      hud.phase === 'nibbling'
        ? 'Cá đang rỉa mồi...'
        : hud.phase === 'shadow_ready'
          ? hud.shadowSize
            ? `Thấy ${SHADOW_SIZE_LABEL[hud.shadowSize].toLowerCase()} bơi tới...`
            : 'Thấy bóng cá bơi tới...'
          : hud.phase === 'casting'
            ? 'Đang vung cần...'
            : 'Đang chờ cá cắn mồi...';

    return (
      <div className="fixed bottom-12 sm:bottom-14 right-3 sm:right-5 z-30 flex flex-col items-end gap-1.5">
        {staminaLine}
        {hud.message && (
          <div className="px-3 py-1.5 rounded-lg border border-amber-300/80 bg-amber-950/90 text-amber-200 text-[11px] font-bold shadow">
            {hud.message}
          </div>
        )}
        <div className="min-w-[144px] min-h-[44px] px-4 py-2.5 rounded-xl border border-cyan-200/80 bg-slate-900/85 text-cyan-100 font-bold text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 whitespace-nowrap shrink-0">
          <Fish className="w-4 h-4 text-cyan-300" />
          <span>{statusLabel}</span>
        </div>
      </div>
    );
  }

  if (hud.canCast) {
    return (
      <div className="fixed bottom-12 sm:bottom-14 right-3 sm:right-5 z-30 flex flex-col items-end gap-1.5">
        {staminaLine}
        <button
          type="button"
          onClick={onCast}
          className="min-w-[136px] min-h-[48px] px-5 py-2.5 rounded-xl border-2 border-cyan-100 bg-gradient-to-r from-cyan-600 to-teal-500 hover:brightness-110 text-white font-extrabold text-sm shadow-xl flex items-center justify-center gap-2 transition-transform active:scale-95 whitespace-nowrap shrink-0"
        >
          <Anchor className="w-4 h-4" />
          <span>Quăng câu</span>
        </button>
      </div>
    );
  }

  if (hud.stamina <= 0) {
    return (
      <div className="fixed bottom-12 sm:bottom-14 right-3 sm:right-5 z-30 flex flex-col items-end gap-1.5">
        {staminaLine}
        <button
          type="button"
          disabled
          className="min-w-[152px] min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-500 bg-slate-900/85 text-slate-300 font-bold text-xs shadow-lg cursor-not-allowed text-center whitespace-nowrap shrink-0"
        >
          Hết lượt · Chờ hồi thể lực
        </button>
      </div>
    );
  }

  if (hud.cooldownSecLeft > 0) {
    return (
      <div className="fixed bottom-12 sm:bottom-14 right-3 sm:right-5 z-30 flex flex-col items-end gap-1.5">
        {staminaLine}
        <button
          type="button"
          disabled
          className="min-w-[144px] min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-500 bg-slate-900/85 text-slate-200 font-bold text-xs shadow-lg cursor-not-allowed tabular-nums whitespace-nowrap shrink-0"
        >
          Chuẩn bị cần ({hud.cooldownSecLeft}s)...
        </button>
      </div>
    );
  }

  return null;
};

function sessionIsWaiting(phase: FishingHudState['phase']): boolean {
  return phase === 'shadow_ready' || phase === 'nibbling';
}
