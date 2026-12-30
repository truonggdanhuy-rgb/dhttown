import React, { useEffect, useState } from 'react';
import { Calendar, Coins, Lock, Send, Sparkles, User, X } from 'lucide-react';
import {
  CompactAvatarAppearance,
  toRemoteAvatarConfig,
} from '../engine/multiplayerClient';
import { AvatarCanvas } from './AvatarCanvas';

export interface SelectedRemotePlayer {
  pid: string;
  characterName: string;
  createdAt?: number;
  appearance: CompactAvatarAppearance;
}

export interface PlayerNoticeToast {
  id: number;
  kind: 'gift_received' | 'gift_sent' | 'error' | 'coming_soon';
  message: string;
}

interface PlayerInteractOverlayProps {
  selectedPlayer: SelectedRemotePlayer | null;
  fanAnchorRef: React.RefObject<HTMLDivElement | null>;
  initialScreenPos: { x: number; y: number } | null;
  coins: number;
  isSendingGift: boolean;
  notice: PlayerNoticeToast | null;
  onDismissNotice: () => void;
  onCloseFan: () => void;
  onSendCoinGift: (
    target: SelectedRemotePlayer,
    amount: number
  ) => Promise<void> | void;
}

const QUICK_GIFT_AMOUNTS = [100, 500, 1000, 5000, 10000];

function formatCreatedAtDate(ts?: number): string {
  if (!ts || !Number.isFinite(ts) || ts <= 0) {
    return 'Đang cập nhật';
  }
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) {
    return 'Đang cập nhật';
  }
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

/**
 * Icon Bao Lì Xì đỏ viền vàng có đồng xu ở giữa (thuần icon, không text)
 */
const LiXiEnvelopeIcon: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6',
}) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <rect
      x="6"
      y="3.5"
      width="20"
      height="25"
      rx="3.2"
      fill="#DC2626"
      stroke="#FEF08A"
      strokeWidth="2"
    />
    <path
      d="M6.8 9.2L16 14.8l9.2-5.6"
      fill="#B91C1C"
      stroke="#FDE047"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <circle
      cx="16"
      cy="17.2"
      r="4.2"
      fill="#FDE047"
      stroke="#92400E"
      strokeWidth="1.3"
    />
    <rect x="14.9" y="16.1" width="2.2" height="2.2" rx="0.4" fill="#B45309" />
  </svg>
);

/**
 * Icon chữ "i" thông tin rõ nét (thuần icon, không text)
 */
const InfoGlyphIcon: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="12" cy="6.6" r="1.75" fill="currentColor" />
    <rect x="10.4" y="10.4" width="3.2" height="8.4" rx="1.6" fill="currentColor" />
  </svg>
);

/**
 * Icon Hành động đôi (2 nhân vật + trái tim ở giữa, thuần icon, không text)
 */
const DuoActionIcon: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6',
}) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <circle cx="9.5" cy="12" r="3.1" fill="#E2E8F0" />
    <path
      d="M4.5 23.5c0-3 2.2-5.2 5-5.2s5 2.2 5 5.2"
      fill="#CBD5E1"
    />
    <circle cx="22.5" cy="12" r="3.1" fill="#E2E8F0" />
    <path
      d="M17.5 23.5c0-3 2.2-5.2 5-5.2s5 2.2 5 5.2"
      fill="#CBD5E1"
    />
    <path
      d="M16 11.8c-.9-1.3-2.9-1.2-3.6.3-.6 1.3.2 2.9 3.6 5.1 3.4-2.2 4.2-3.8 3.6-5.1-.7-1.5-2.7-1.6-3.6-.3z"
      fill="#FB7185"
      stroke="#FFE4E6"
      strokeWidth="0.9"
    />
  </svg>
);

export const PlayerInteractOverlay: React.FC<PlayerInteractOverlayProps> = ({
  selectedPlayer,
  fanAnchorRef,
  initialScreenPos,
  coins,
  isSendingGift,
  notice,
  onDismissNotice,
  onCloseFan,
  onSendCoinGift,
}) => {
  const [giftModalTarget, setGiftModalTarget] =
    useState<SelectedRemotePlayer | null>(null);
  const [infoModalTarget, setInfoModalTarget] =
    useState<SelectedRemotePlayer | null>(null);
  const [amountInput, setAmountInput] = useState<string>('500');
  const [localError, setLocalError] = useState<string | null>(null);
  const [comingSoonHintOpen, setComingSoonHintOpen] = useState(false);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => {
      onDismissNotice();
    }, 3600);
    return () => window.clearTimeout(t);
  }, [notice, onDismissNotice]);

  useEffect(() => {
    if (!comingSoonHintOpen) return;
    const t = window.setTimeout(() => {
      setComingSoonHintOpen(false);
    }, 2400);
    return () => window.clearTimeout(t);
  }, [comingSoonHintOpen]);

  const openGiftModal = () => {
    if (!selectedPlayer) return;
    setGiftModalTarget(selectedPlayer);
    setInfoModalTarget(null);
    setLocalError(null);
    setAmountInput(coins >= 500 ? '500' : coins >= 100 ? '100' : String(Math.max(1, coins)));
    onCloseFan();
  };

  const openInfoModal = () => {
    if (!selectedPlayer) return;
    setInfoModalTarget(selectedPlayer);
    setGiftModalTarget(null);
    onCloseFan();
  };

  const handleComingSoonClick = () => {
    setComingSoonHintOpen(true);
    onCloseFan();
  };

  const parsedAmount = Math.floor(Number(amountInput.replace(/[^0-9]/g, '')) || 0);

  const handleSubmitGift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!giftModalTarget || isSendingGift) return;
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setLocalError('Vui lòng nhập số Xu lớn hơn 0.');
      return;
    }
    if (parsedAmount > coins) {
      setLocalError('Bạn không đủ Xu để lì xì số lượng này.');
      return;
    }
    setLocalError(null);
    await onSendCoinGift(giftModalTarget, parsedAmount);
    setGiftModalTarget(null);
  };

  const initTransform = initialScreenPos
    ? `translate3d(${Math.round(initialScreenPos.x)}px, ${Math.round(initialScreenPos.y)}px, 0)`
    : 'translate3d(-9999px, -9999px, 0)';

  return (
    <>
      {/* Fan Menu: 3 icon tròn xếp hình quạt phía trên đối phương (hoàn toàn không text) */}
      {selectedPlayer && !giftModalTarget && !infoModalTarget && (
        <div
          ref={fanAnchorRef}
          style={{ transform: initTransform }}
          className="fixed top-0 left-0 z-30 pointer-events-none select-none will-change-transform"
        >
          {/* Vòng cung nền hình quạt mờ phía sau 3 nút */}
          <svg
            width="144"
            height="92"
            viewBox="-72 -76 144 92"
            className="absolute -left-[72px] -top-[76px] pointer-events-none drop-shadow-[0_4px_12px_rgba(15,23,42,0.28)]"
            aria-hidden="true"
          >
            <path
              d="M -56 -12 A 58 58 0 0 1 56 -12 L 26 2 A 26 26 0 0 0 -26 2 Z"
              fill="rgba(15, 23, 42, 0.42)"
              stroke="rgba(255, 255, 255, 0.36)"
              strokeWidth="1.5"
            />
          </svg>

          {/* 1. Nút tròn Lì Xì (góc quạt trái: -46°) */}
          <button
            type="button"
            aria-label="Lì xì Xu"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              openGiftModal();
            }}
            style={{ transform: 'translate(-50%, -50%) translate(-40px, -36px)' }}
            className="pointer-events-auto absolute w-11 h-11 rounded-full bg-gradient-to-b from-[#EF4444] to-[#B91C1C] border-2 border-[#FDE047] shadow-[0_6px_14px_rgba(185,28,28,0.45)] flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
          >
            <LiXiEnvelopeIcon className="w-6 h-6" />
          </button>

          {/* 2. Nút tròn chữ i (góc quạt giữa: 0°) */}
          <button
            type="button"
            aria-label="Xem thông tin"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              openInfoModal();
            }}
            style={{ transform: 'translate(-50%, -50%) translate(0px, -54px)' }}
            className="pointer-events-auto absolute w-11 h-11 rounded-full bg-gradient-to-b from-[#38BDF8] to-[#0284C7] border-2 border-white text-white shadow-[0_6px_14px_rgba(2,132,199,0.45)] flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
          >
            <InfoGlyphIcon className="w-6 h-6" />
          </button>

          {/* 3. Nút tròn Hành động đôi (góc quạt phải: +46°, Coming Soon - chỉ icon) */}
          <button
            type="button"
            aria-label="Hành động đôi (Coming Soon)"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              handleComingSoonClick();
            }}
            style={{ transform: 'translate(-50%, -50%) translate(40px, -36px)' }}
            className="pointer-events-auto absolute w-11 h-11 rounded-full bg-gradient-to-b from-slate-600 to-slate-800 border-2 border-slate-300/80 shadow-[0_6px_14px_rgba(15,23,42,0.45)] flex items-center justify-center opacity-90 transition-transform hover:scale-105 active:scale-95"
          >
            <DuoActionIcon className="w-6 h-6" />
            <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-amber-400 border border-slate-900 flex items-center justify-center text-slate-950">
              <Lock className="w-2.5 h-2.5" strokeWidth={2.5} />
            </span>
          </button>
        </div>
      )}

      {/* Modal Tặng Xu (Lì Xì) */}
      {giftModalTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4 select-none"
          onClick={() => !isSendingGift && setGiftModalTarget(null)}
        >
          <form
            onSubmit={handleSubmitGift}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[340px] rounded-[24px] border-2 border-[#F59E0B] bg-gradient-to-b from-[#FFF7ED] to-[#FEF2F2] shadow-2xl overflow-hidden"
          >
            <div className="bg-gradient-to-r from-[#DC2626] via-[#B91C1C] to-[#991B1B] px-4 py-3 flex items-center justify-between text-white border-b border-amber-300/60">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-300/20 border border-amber-300/70 flex items-center justify-center">
                  <LiXiEnvelopeIcon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-black tracking-wide leading-tight">
                    Lì Xì Tặng Xu
                  </h3>
                  <p className="text-[11px] font-bold text-amber-200 leading-tight mt-0.5">
                    Gửi cho: {giftModalTarget.characterName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isSendingGift}
                onClick={() => setGiftModalTarget(null)}
                className="w-7 h-7 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-amber-100/80 border border-amber-300/80 text-xs font-extrabold text-amber-950">
                <span className="inline-flex items-center gap-1.5">
                  <Coins className="w-4 h-4 text-amber-600" />
                  <span>Số Xu của bạn</span>
                </span>
                <span className="tabular-nums font-black text-amber-800">
                  {coins.toLocaleString()} Xu
                </span>
              </div>

              <div>
                <label
                  htmlFor="lixi-amount-input"
                  className="block text-[11px] font-extrabold text-slate-700 mb-1"
                >
                  Nhập số Xu muốn tặng
                </label>
                <div className="relative">
                  <input
                    id="lixi-amount-input"
                    type="text"
                    inputMode="numeric"
                    autoFocus
                    value={amountInput}
                    onChange={(e) => {
                      const clean = e.target.value.replace(/[^0-9]/g, '');
                      setAmountInput(clean);
                      setLocalError(null);
                    }}
                    placeholder="Ví dụ: 500"
                    className="w-full h-11 pl-3.5 pr-12 rounded-xl border-2 border-amber-300 bg-white text-slate-900 text-base font-black tabular-nums focus:outline-none focus:border-red-500"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-black text-amber-700">
                    Xu
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {QUICK_GIFT_AMOUNTS.map((amt) => {
                  const disabled = amt > coins || isSendingGift;
                  const active = parsedAmount === amt;
                  return (
                    <button
                      key={amt}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        setAmountInput(String(amt));
                        setLocalError(null);
                      }}
                      className={`py-1.5 rounded-lg border text-[11px] font-extrabold tabular-nums transition-all ${
                        active
                          ? 'bg-red-600 border-red-800 text-white shadow-sm'
                          : disabled
                            ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                            : 'bg-white border-amber-300 text-amber-900 hover:bg-amber-50 active:scale-95'
                      }`}
                    >
                      {amt >= 1000 ? `${amt / 1000}k` : amt}
                    </button>
                  );
                })}
              </div>

              {localError && (
                <p className="text-xs font-bold text-red-600 bg-red-100/80 border border-red-200 rounded-lg px-2.5 py-1.5">
                  {localError}
                </p>
              )}

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={isSendingGift}
                  onClick={() => setGiftModalTarget(null)}
                  className="flex-1 h-10 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-extrabold transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSendingGift || parsedAmount <= 0 || parsedAmount > coins}
                  className="flex-[1.5] h-10 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] hover:from-[#EF4444] hover:to-[#DC2626] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-black shadow-md flex items-center justify-center gap-1.5 transition-all active:scale-[0.98]"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {isSendingGift
                      ? 'Đang gửi...'
                      : `Gửi ${parsedAmount > 0 ? parsedAmount.toLocaleString() : ''} Xu`}
                  </span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Modal Xem Thông Tin Đối Phương (Tên & Ngày tạo tài khoản) */}
      {infoModalTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4 select-none"
          onClick={() => setInfoModalTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[300px] rounded-[24px] border-2 border-[#D9C3A3] bg-[#FFFBF4] shadow-2xl overflow-hidden"
          >
            <div className="bg-gradient-to-r from-[#0284C7] to-[#0369A1] px-4 py-2.5 flex items-center justify-between text-white">
              <span className="text-xs font-black tracking-wide inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                <span>Thông tin người chơi</span>
              </span>
              <button
                type="button"
                onClick={() => setInfoModalTarget(null)}
                className="w-7 h-7 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 flex flex-col items-center gap-3">
              <div className="w-[110px] h-[116px] rounded-2xl border border-[#DCE8F2] bg-gradient-to-b from-[#6CC4EE] via-[#BCE6FA] to-[#87BA6B] flex items-center justify-center overflow-hidden shadow-inner">
                <AvatarCanvas
                  config={toRemoteAvatarConfig(
                    infoModalTarget.appearance,
                    'front',
                    infoModalTarget.characterName
                  )}
                  scale={0.8}
                  action="idle"
                />
              </div>

              <div className="w-full space-y-2">
                <div className="rounded-xl bg-white border border-[#E6D6BC] px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#8B6B4D] inline-flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#0284C7]" />
                    <span>Tên</span>
                  </span>
                  <span className="text-xs font-black text-[#3D2818] truncate">
                    {infoModalTarget.characterName}
                  </span>
                </div>

                <div className="rounded-xl bg-white border border-[#E6D6BC] px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#8B6B4D] inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-600" />
                    <span>Ngày tạo</span>
                  </span>
                  <span className="text-xs font-black text-[#3D2818] tabular-nums">
                    {formatCreatedAtDate(infoModalTarget.createdAt)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Coming Soon Banner khi bấm nút Hành động đôi */}
      {comingSoonHintOpen && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 pointer-events-none select-none px-3.5 py-2 rounded-xl bg-slate-900/92 border border-amber-300/70 text-white shadow-xl flex items-center gap-2 text-xs font-extrabold whitespace-nowrap">
          <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span>Hành động đôi — Sắp ra mắt (Coming Soon)</span>
        </div>
      )}

      {/* Thông báo nhận/gửi Lì Xì Xu */}
      {notice && (
        <div
          onClick={onDismissNotice}
          className={`fixed top-14 left-1/2 -translate-x-1/2 z-50 cursor-pointer select-none px-4 py-2.5 rounded-2xl border-2 shadow-xl flex items-center gap-2 text-xs font-black whitespace-nowrap max-w-[92vw] ${
            notice.kind === 'gift_received'
              ? 'bg-gradient-to-r from-[#DC2626] to-[#B91C1C] border-[#FDE047] text-white'
              : notice.kind === 'gift_sent'
                ? 'bg-emerald-700 border-emerald-300 text-white'
                : 'bg-rose-800 border-rose-300 text-white'
          }`}
        >
          {notice.kind === 'gift_received' ? (
            <LiXiEnvelopeIcon className="w-5 h-5 shrink-0" />
          ) : (
            <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
          )}
          <span className="truncate">{notice.message}</span>
        </div>
      )}
    </>
  );
};
