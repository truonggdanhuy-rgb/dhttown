import React from 'react';
import { Anchor, Fish, Sparkles } from 'lucide-react';
import { FishingHudState } from '../engine/fishingEngine';

interface FishingHudControlProps {
  hud: FishingHudState;
  onCast: () => void;
  onPull: () => void;
}

export const FishingHudControl: React.FC<FishingHudControlProps> = ({
  hud,
  onCast,
  onPull,
}) => {
  if (!hud.visible) return null;

  const staminaLine = (
    <div className="text-[11px] font-bold tracking-tight text-white drop-shadow-[0_1px_2px_rgba(15,23,42,0.85)] tabular-nums text-right">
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
        <div className="w-36 h-2 rounded-full bg-slate-900/80 border border-white/60 overflow-hidden shadow">
          <div
            className={`h-full transition-none ${
              hud.rarity === 'rare'
                ? 'bg-gradient-to-r from-amber-400 to-rose-500'
                : 'bg-gradient-to-r from-emerald-400 to-amber-400'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <button
          type="button"
          onClick={onPull}
          className="min-w-[132px] min-h-[52px] px-6 py-3 rounded-2xl border-2 border-white bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 hover:brightness-110 text-white font-black text-base tracking-wide shadow-2xl flex items-center justify-center gap-2 transition-transform active:scale-95 animate-bounce"
        >
          <Fish className="w-5 h-5" />
          <span>KÉO!</span>
        </button>
      </div>
    );
  }

  if (hud.phase === 'caught' && hud.caughtFish) {
    return (
      <div className="fixed bottom-12 sm:bottom-14 right-3 sm:right-5 z-30 flex flex-col items-end gap-1.5">
        {staminaLine}
        <div className="px-3.5 py-2 rounded-2xl border-2 border-emerald-300 bg-emerald-600/95 text-white shadow-xl flex items-center gap-2 text-xs sm:text-sm font-extrabold">
          <Sparkles className="w-4 h-4 text-yellow-200 shrink-0" />
          <span>
            Câu được {hud.caughtFish.name} ({hud.caughtFish.rarityLabel}) +1!
          </span>
        </div>
        {hud.canCast && (
          <button
            type="button"
            onClick={onCast}
            className="min-w-[132px] min-h-[48px] px-5 py-2.5 rounded-2xl border-2 border-cyan-100 bg-gradient-to-r from-cyan-600 to-teal-500 hover:brightness-110 text-white font-extrabold text-sm shadow-xl flex items-center justify-center gap-2 transition-transform active:scale-95"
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
        <div className="px-3.5 py-2 rounded-2xl border border-rose-200 bg-rose-600/95 text-white shadow-xl text-xs font-extrabold">
          {hud.message ?? 'Cá chạy mất rồi!'}
        </div>
        {hud.canCast && (
          <button
            type="button"
            onClick={onCast}
            className="min-w-[132px] min-h-[48px] px-5 py-2.5 rounded-2xl border-2 border-cyan-100 bg-gradient-to-r from-cyan-600 to-teal-500 hover:brightness-110 text-white font-extrabold text-sm shadow-xl flex items-center justify-center gap-2 transition-transform active:scale-95"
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
    return (
      <div className="fixed bottom-12 sm:bottom-14 right-3 sm:right-5 z-30 flex flex-col items-end gap-1.5">
        {staminaLine}
        <div className="min-w-[128px] min-h-[44px] px-4 py-2.5 rounded-2xl border-2 border-cyan-200 bg-slate-900/80 text-cyan-100 font-bold text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2">
          <Fish className="w-4 h-4 text-cyan-300" />
          <span>
            {hud.phase === 'nibbling'
              ? 'Cá đang rỉa mồi...'
              : hud.phase === 'shadow_ready'
                ? 'Thấy bóng cá rồi...'
                : 'Đang chờ cá...'}
          </span>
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
          className="min-w-[132px] min-h-[48px] px-5 py-2.5 rounded-2xl border-2 border-cyan-100 bg-gradient-to-r from-cyan-600 to-teal-500 hover:brightness-110 text-white font-extrabold text-sm shadow-xl flex items-center justify-center gap-2 transition-transform active:scale-95"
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
          className="min-w-[148px] min-h-[44px] px-4 py-2.5 rounded-2xl border border-slate-500 bg-slate-900/80 text-slate-300 font-bold text-xs shadow-lg cursor-not-allowed text-center"
        >
          Hết lượt · Làm vườn hoặc chờ hồi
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
          className="min-w-[132px] min-h-[44px] px-4 py-2.5 rounded-2xl border border-slate-500 bg-slate-900/80 text-slate-200 font-bold text-xs shadow-lg cursor-not-allowed tabular-nums"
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
