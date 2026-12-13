import React, { useEffect, useState } from 'react';
import {
  Anchor,
  ArrowLeft,
  BookOpen,
  Check,
  Coins,
  Compass,
  Crown,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import {
  FashionSetBundle,
  ONE_PIECE_SET_BUNDLES,
} from '../data/catalog';
import { HairStyleId, SetId } from '../types/avatar';
import { MannequinThumb } from './MannequinThumb';

interface CollectionShopModalProps {
  coins: number;
  ownedPresets: string[];
  currentSetId: SetId;
  currentHairStyle: HairStyleId;
  onBuySetBundle: (bundle: FashionSetBundle) => void;
  onEquipSetBundle: (bundle: FashionSetBundle) => void;
  onClose: () => void;
}

type BookPhase = 'shelf' | 'opening' | 'open';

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

export const CollectionShopModal: React.FC<CollectionShopModalProps> = ({
  coins,
  ownedPresets,
  currentSetId,
  currentHairStyle,
  onBuySetBundle,
  onEquipSetBundle,
  onClose,
}) => {
  const [bookPhase, setBookPhase] = useState<BookPhase>('shelf');
  const [coverImgFailed, setCoverImgFailed] = useState(false);

  const ownedSet = new Set(ownedPresets);

  useEffect(() => {
    if (bookPhase !== 'opening') return;
    const timer = window.setTimeout(() => {
      setBookPhase('open');
    }, 460);
    return () => window.clearTimeout(timer);
  }, [bookPhase]);

  const handleOpenOnePieceBook = () => {
    if (bookPhase !== 'shelf') return;
    setBookPhase('opening');
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-sky-900/25 backdrop-blur-[2px] p-2 sm:p-4"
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
        className="w-full max-w-[95vw] sm:max-w-4xl max-h-[90dvh] rounded-3xl border-[3px] border-[#38BDF8] bg-[#FFFDF7] shadow-[0_14px_34px_rgba(14,165,233,0.22),0_5px_0_#7DD3FC] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Compact Bright Sunny Header */}
        <div className="flex items-center justify-between gap-2 px-3.5 sm:px-4 py-2 bg-gradient-to-r from-[#BAE6FD] via-[#E0F2FE] to-[#FEF9C3] border-b-2 border-[#7DD3FC]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#FDE047] border-2 border-[#F59E0B] shadow-[0_2px_0_rgba(217,119,6,0.35)] flex items-center justify-center shrink-0">
              <Anchor className="w-4 h-4 text-[#92400E]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold tracking-tight text-[#0369A1] leading-tight truncate">
                Cửa Hàng Sưu Tập
              </h2>
              <p className="text-[11px] font-semibold text-[#0284C7] leading-tight truncate">
                Các sổ bên dưới đang đợi bạn khám phá đó!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/95 border-2 border-[#F59E0B] text-[#92400E] font-extrabold text-xs font-mono-num shadow-sm">
              <Coins className="w-3.5 h-3.5 text-[#D97706]" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng Cửa Hàng Sưu Tập"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-[#FB7185] hover:bg-[#F43F5E] border-2 border-[#E11D48]/50 shadow-[0_2px_0_rgba(225,29,72,0.3)] text-white flex items-center justify-center transition-transform active:translate-y-0.5 cursor-pointer"
            >
              <X className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Bright Sunny Bookcase / Open Book Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 bg-gradient-to-b from-[#F0F9FF] via-[#FFFDF7] to-[#FEF3C7]">
          {bookPhase === 'shelf' && (
            <div className="rounded-2xl border-[3px] border-[#E5A952] bg-gradient-to-b from-[#FFE8BE] via-[#F9D69B] to-[#F1C47B] p-3 sm:p-4 shadow-[inset_0_3px_10px_rgba(217,119,6,0.12),0_5px_0_#DDA04B]">
              {/* 4 Books Per Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 items-stretch">
                {/* SLOT 1: QUYỂN ONE PIECE */}
                <button
                  type="button"
                  onClick={handleOpenOnePieceBook}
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

                  {/* Left Hardcover Coral-Red Spine */}
                  <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-[#DC2626] via-[#EF4444] to-[#B91C1C] border-r-2 border-[#991B1B]/60 z-10 flex flex-col justify-between py-3">
                    <span className="block h-1 bg-[#FDE047]" />
                    <span className="block h-1 bg-[#FDE047]" />
                    <span className="block h-1 bg-[#FDE047]" />
                  </div>

                  {/* Gold Corner Clasp */}
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 border-t-[2.5px] border-r-[2.5px] border-[#FACC15] rounded-tr-sm z-10" />

                  {/* Bright Crimson Bookmark Ribbon */}
                  <div className="absolute top-0 right-3 w-3 h-7 bg-[#EF4444] border-x border-b border-[#B91C1C] z-10 shadow-sm" />

                  {/* Bright Cream Nameplate */}
                  <div className="relative z-10 mt-auto pl-4 pr-2.5 py-2 bg-[#FFFDF7]/95 border-t-2 border-[#F59E0B]">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span className="inline-block px-1.5 py-0.5 rounded bg-[#FEF08A] border border-[#F59E0B] text-[9px] font-black text-[#92400E]">
                        Quyển One Piece
                      </span>
                      <span className="text-[10px] font-bold text-[#0284C7] transition-transform group-hover:translate-x-0.5 shrink-0">
                        Mở →
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-black tracking-tight text-[#B91C1C] leading-tight">
                      ONE PIECE
                    </h3>
                  </div>
                </button>

                {/* SLOTS 2, 3, 4 */}
                {[2, 3, 4].map((slotNum) => (
                  <div
                    key={slotNum}
                    aria-hidden="true"
                    className="aspect-[3/4] rounded-xl border-2 border-dashed border-[#B45309]/25 bg-[#FFFDF7]/60 flex flex-col items-center justify-center p-3 text-center select-none"
                  >
                    <BookOpen className="w-7 h-7 text-[#B45309]/30 mb-1.5" />
                    <span className="text-[11px] font-bold text-[#92400E]/45">
                      Ô sổ #{slotNum}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-3 h-2.5 rounded-full bg-gradient-to-b from-[#F5C178] to-[#D99B48] border border-[#B45309]/35" />
            </div>
          )}

          {/* ANIMATED BOOK-OPENING TRANSITION */}
          {bookPhase === 'opening' && (
            <div className="min-h-[340px] flex items-center justify-center py-4">
              <div className="relative w-52 sm:w-60 aspect-[3/4]">
                <div className="absolute inset-0 rounded-r-2xl rounded-l-sm border-[3px] border-[#38BDF8] bg-[#FFFDF7] shadow-[8px_10px_24px_rgba(14,165,233,0.22)] flex flex-col items-center justify-center p-5 text-center">
                  <Sparkles className="w-8 h-8 text-amber-500 animate-pulse mb-2" />
                  <p className="text-sm font-black text-[#0369A1]">
                    Đang mở Quyển One Piece...
                  </p>
                </div>

                <div className="animate-op-book-flip absolute inset-0 rounded-r-xl rounded-l-sm border-[3px] border-[#B45309] bg-[#FFFBEB] overflow-hidden shadow-xl">
                  {!coverImgFailed ? (
                    <img
                      src={ONE_PIECE_COVER_URL}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <OnePieceArtworkFallback />
                  )}
                  <div className="absolute inset-x-0 bottom-0 p-2.5 bg-[#FFFDF7]/95 border-t-2 border-[#F59E0B]">
                    <span className="text-base font-black text-[#B91C1C] tracking-tight">
                      ONE PIECE
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* OPENED BOOK: CLEAN VISUAL SHOP GRID (5 SETS PER ROW) */}
          {bookPhase === 'open' && (
            <div className="animate-op-spread-in space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setBookPhase('shelf')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#E0F2FE] border-2 border-[#38BDF8] shadow-[0_2px_0_#7DD3FC] text-xs sm:text-sm font-extrabold text-[#0369A1] active:translate-y-0.5 transition-transform cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Đóng sổ · Về kệ sách</span>
                </button>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#FEF08A] border-2 border-[#F59E0B] text-xs font-black text-[#92400E]">
                  <Compass className="w-3.5 h-3.5 text-[#DC2626]" />
                  <span>Quyển One Piece</span>
                </div>
              </div>

              <div className="rounded-3xl border-[3px] border-[#0284C7] bg-gradient-to-r from-[#38BDF8] via-[#0EA5E9] to-[#38BDF8] p-2 shadow-[0_6px_0_#7DD3FC]">
                <div className="rounded-2xl border-2 border-[#BAE6FD] bg-[#FFFDF7] p-3 sm:p-4">
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    {ONE_PIECE_SET_BUNDLES.map((bundle) => {
                      const isOwned = ownedSet.has(bundle.presetId);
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
                              ? 'border-emerald-600 bg-emerald-50/80 shadow-md'
                              : isOwned
                                ? 'border-amber-400 bg-amber-50/45 shadow-sm'
                                : 'border-amber-300 bg-gradient-to-b from-amber-50/65 to-white shadow-sm'
                          }`}
                        >
                          <div className="w-full aspect-[5/6] rounded-xl border bg-gradient-to-b from-[#FFF8DC] to-[#F7E7B8] border-amber-200 relative flex items-center justify-center overflow-hidden">
                            <MannequinThumb
                              patch={bundle.apply}
                              alt={bundle.label}
                              className="w-full h-full object-contain"
                            />

                            <span
                              title="Premium"
                              aria-label="Premium"
                              className="absolute top-1 left-1 w-5 h-5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-sm"
                            >
                              <Crown className="w-3 h-3" />
                            </span>

                            {isOwned && (
                              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                                <Check className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>

                          <p
                            title={bundle.label}
                            className="mt-1.5 mb-1.5 text-[11px] leading-[1.2] font-extrabold text-slate-900 line-clamp-1 text-center"
                          >
                            {bundle.label}
                          </p>

                          {isOwned ? (
                            <button
                              type="button"
                              disabled={isEquipped}
                              onClick={() => onEquipSetBundle(bundle)}
                              className={`mt-auto w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-transform active:scale-95 ${
                                isEquipped
                                  ? 'bg-emerald-600 text-white cursor-default'
                                  : 'bg-sky-600 hover:bg-sky-700 text-white shadow-sm cursor-pointer'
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
                                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-sm cursor-pointer'
                                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <ShoppingBag className="w-3 h-3 shrink-0" />
                              <span>{bundle.price.toLocaleString()} Xu</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
