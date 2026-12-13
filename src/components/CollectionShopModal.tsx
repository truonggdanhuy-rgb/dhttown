import React, { useEffect, useState } from 'react';
import {
  Anchor,
  ArrowLeft,
  BookOpen,
  Coins,
  Compass,
  Sparkles,
  X,
} from 'lucide-react';

interface CollectionShopModalProps {
  coins: number;
  onClose: () => void;
}

type BookPhase = 'shelf' | 'opening' | 'open';

const ONE_PIECE_COVER_URL =
  'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/nx21-tXMN3Y20PIL9.jpg';

const UPCOMING_ONE_PIECE_SETS = [
  {
    id: 'luffy',
    title: 'Monkey D. Luffy',
    subtitle: 'Áo đỏ & Mũ Rơm huyền thoại',
    accentBg: 'from-rose-50 to-amber-50',
    borderColor: 'border-rose-300',
    emblem: 'straw_hat' as const,
  },
  {
    id: 'zoro',
    title: 'Roronoa Zoro',
    subtitle: 'Áo choàng kiếm sĩ Tam Kiếm Phái',
    accentBg: 'from-emerald-50 to-lime-50',
    borderColor: 'border-emerald-300',
    emblem: 'katana' as const,
  },
  {
    id: 'nami',
    title: 'Nami · Hoa Tiêu',
    subtitle: 'Trang phục Grand Line & Log Pose',
    accentBg: 'from-orange-50 to-sky-50',
    borderColor: 'border-orange-300',
    emblem: 'compass' as const,
  },
  {
    id: 'chopper',
    title: 'Tony Tony Chopper',
    subtitle: 'Mũ tuần lộc hồng & ba lô bác sĩ',
    accentBg: 'from-sky-50 to-pink-50',
    borderColor: 'border-sky-300',
    emblem: 'chopper_hat' as const,
  },
];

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

const SetTeaserEmblem: React.FC<{
  kind: (typeof UPCOMING_ONE_PIECE_SETS)[number]['emblem'];
}> = ({ kind }) => {
  if (kind === 'straw_hat') {
    return (
      <svg viewBox="0 0 64 64" className="w-10 h-10 drop-shadow-sm" aria-hidden="true">
        <path
          d="M16 36 C18 16, 46 16, 48 36 Z"
          fill="#FACC15"
          stroke="#7C2D12"
          strokeWidth="3"
        />
        <path
          d="M17 31 Q32 29 47 31 L48 36 Q32 34 16 36 Z"
          fill="#EF4444"
          stroke="#7C2D12"
          strokeWidth="2.5"
        />
        <ellipse
          cx="32"
          cy="37"
          rx="26"
          ry="7"
          fill="#FDE047"
          stroke="#7C2D12"
          strokeWidth="3"
        />
      </svg>
    );
  }
  if (kind === 'katana') {
    return (
      <svg viewBox="0 0 64 64" className="w-10 h-10 drop-shadow-sm" aria-hidden="true">
        <line x1="12" y1="50" x2="52" y2="14" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
        <line x1="12" y1="50" x2="52" y2="14" stroke="#F1F5F9" strokeWidth="3" strokeLinecap="round" />
        <line x1="52" y1="50" x2="12" y2="14" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
        <line x1="52" y1="50" x2="12" y2="14" stroke="#F1F5F9" strokeWidth="3" strokeLinecap="round" />
        <circle cx="32" cy="32" r="7" fill="#10B981" stroke="#065F46" strokeWidth="2.5" />
      </svg>
    );
  }
  if (kind === 'compass') {
    return (
      <svg viewBox="0 0 64 64" className="w-10 h-10 drop-shadow-sm" aria-hidden="true">
        <circle cx="32" cy="32" r="20" fill="#FB923C" stroke="#9A3412" strokeWidth="3" />
        <circle cx="32" cy="32" r="14" fill="#FFFBEB" stroke="#9A3412" strokeWidth="2.5" />
        <polygon points="32,19 37,32 32,45 27,32" fill="#EF4444" stroke="#9A3412" strokeWidth="2" />
        <circle cx="32" cy="32" r="3" fill="#9A3412" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className="w-10 h-10 drop-shadow-sm" aria-hidden="true">
      <path
        d="M18 36 C18 18, 46 18, 46 36 Z"
        fill="#F472B6"
        stroke="#9D174D"
        strokeWidth="3"
      />
      <ellipse cx="32" cy="37" rx="23" ry="7" fill="#F9A8D4" stroke="#9D174D" strokeWidth="3" />
      <line x1="27" y1="26" x2="37" y2="34" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="37" y1="26" x2="27" y2="34" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
};

export const CollectionShopModal: React.FC<CollectionShopModalProps> = ({
  coins,
  onClose,
}) => {
  const [bookPhase, setBookPhase] = useState<BookPhase>('shelf');
  const [coverImgFailed, setCoverImgFailed] = useState(false);

  useEffect(() => {
    if (bookPhase !== 'opening') return;
    const timer = window.setTimeout(() => {
      setBookPhase('open');
    }, 480);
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
          animation: opSpreadReveal 280ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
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

        {/* Bright Sunny Bookcase Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 bg-gradient-to-b from-[#F0F9FF] via-[#FFFDF7] to-[#FEF3C7]">
          {bookPhase === 'shelf' && (
            <div className="rounded-2xl border-[3px] border-[#E5A952] bg-gradient-to-b from-[#FFE8BE] via-[#F9D69B] to-[#F1C47B] p-3 sm:p-4 shadow-[inset_0_3px_10px_rgba(217,119,6,0.12),0_5px_0_#DDA04B]">
              {/* Guaranteed 4 Books Per Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 items-stretch">
                {/* SLOT 1 (Top-Left Corner): ONE PIECE BOOK */}
                <button
                  type="button"
                  onClick={handleOpenOnePieceBook}
                  className="group relative flex flex-col aspect-[3/4] rounded-r-xl rounded-l-sm border-[2.5px] border-[#B45309] bg-[#FFFBEB] shadow-[4px_5px_0_rgba(180,83,9,0.28)] hover:-translate-y-1.5 hover:rotate-[-1deg] active:translate-y-0 transition-transform duration-200 overflow-hidden text-left cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300"
                >
                  {/* Cover Artwork + Reliable SVG Fallback */}
                  {!coverImgFailed ? (
                    <img
                      src={ONE_PIECE_COVER_URL}
                      alt="Bìa sổ One Piece"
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

                  {/* Gold Corner Clasps */}
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 border-t-[2.5px] border-r-[2.5px] border-[#FACC15] rounded-tr-sm z-10" />

                  {/* Bright Crimson Bookmark Ribbon */}
                  <div className="absolute top-0 right-3 w-3 h-7 bg-[#EF4444] border-x border-b border-[#B91C1C] z-10 shadow-sm" />

                  {/* Bright Cream Anime Nameplate */}
                  <div className="relative z-10 mt-auto pl-4 pr-2.5 py-2 bg-[#FFFDF7]/95 border-t-2 border-[#F59E0B]">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span className="inline-block px-1.5 py-0.5 rounded bg-[#FEF08A] border border-[#F59E0B] text-[9px] font-black uppercase tracking-wider text-[#92400E]">
                        Tập 01
                      </span>
                      <span className="text-[10px] font-bold text-[#0284C7] transition-transform group-hover:translate-x-0.5">
                        Mở sổ →
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-black tracking-tight text-[#B91C1C] leading-tight">
                      ONE PIECE
                    </h3>
                  </div>
                </button>

                {/* SLOTS 2, 3, 4: Light sunlit bays keeping 4-per-row spacing */}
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

              {/* Bright Honey Cedar Shelf Plank Trim */}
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
                    Đang mở sổ One Piece...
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

          {/* OPENED BOOK TWO-PAGE SPREAD (BRIGHT SKY & CREAM) */}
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
                  <span>Sổ Bộ Sưu Tập · ONE PIECE</span>
                </div>
              </div>

              {/* Bright Grand Line Ocean-Blue Open Book Hardcover */}
              <div className="rounded-3xl border-[3px] border-[#0284C7] bg-gradient-to-r from-[#38BDF8] via-[#0EA5E9] to-[#38BDF8] p-2 sm:p-3 shadow-[0_6px_0_#7DD3FC]">
                <div className="grid grid-cols-1 md:grid-cols-2 rounded-2xl border-2 border-[#BAE6FD] bg-[#FFFDF7] overflow-hidden relative">
                  <div
                    aria-hidden="true"
                    className="hidden md:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 bg-gradient-to-r from-transparent via-amber-400/20 to-transparent pointer-events-none z-10"
                  />

                  {/* LEFT PAGE: One Piece World Intro */}
                  <div className="p-3.5 sm:p-4 border-b-2 md:border-b-0 md:border-r-2 border-amber-200/80 flex flex-col justify-between bg-gradient-to-br from-[#FFFDF7] to-[#FEF3C7]/45">
                    <div>
                      <div className="flex items-center justify-between mb-2.5">
                        <span className="text-[11px] font-black uppercase tracking-wider text-[#DC2626]">
                          Trang 01 · Grand Line
                        </span>
                        <span className="text-[11px] font-bold text-[#0284C7]">
                          Bộ sưu tập Anime
                        </span>
                      </div>

                      <div className="relative h-40 sm:h-48 rounded-2xl border-2 border-[#F59E0B] overflow-hidden shadow-[3px_3px_0_#FDE68A] mb-3 bg-[#E0F2FE]">
                        {!coverImgFailed ? (
                          <img
                            src={ONE_PIECE_COVER_URL}
                            alt="One Piece"
                            referrerPolicy="no-referrer"
                            onError={() => setCoverImgFailed(true)}
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <OnePieceArtworkFallback />
                        )}
                        <div className="absolute inset-x-0 bottom-0 px-3 py-2 bg-[#FFFDF7]/90 border-t border-[#F59E0B]">
                          <h3 className="text-lg sm:text-xl font-black text-[#B91C1C] tracking-tight leading-none">
                            ONE PIECE
                          </h3>
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
                        Tất cả trang phục, mũ và phụ kiện lấy cảm hứng từ băng Hải Tặc Mũ Rơm sẽ được bày bán độc quyền ngay bên trong cuốn sổ này.
                      </p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-amber-200/80 flex items-center justify-between text-[11px] font-bold text-amber-800/80">
                      <span>Cửa Hàng Sưu Tập · Tàu Sunny</span>
                      <span>Tập #01</span>
                    </div>
                  </div>

                  {/* RIGHT PAGE: Panel Các Set One Piece (Coming Soon) */}
                  <div className="p-3.5 sm:p-4 bg-gradient-to-bl from-[#FFFDF7] to-[#E0F2FE]/45 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <h4 className="text-sm sm:text-base font-black text-[#0369A1] tracking-tight">
                          CÁC SET ONE PIECE
                        </h4>
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#FEF08A] border-2 border-[#F59E0B] shadow-[0_2px_0_rgba(217,119,6,0.25)] text-[11px] font-black uppercase tracking-wide text-[#92400E] -rotate-2">
                          Coming Soon
                        </span>
                      </div>

                      <div className="mb-3 px-3 py-2 rounded-xl bg-[#E0F2FE] text-[#0369A1] border-2 border-[#7DD3FC] flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-[#F59E0B] shrink-0" />
                        <span className="text-xs font-bold truncate">
                          Các set cosplay One Piece đang được chế tác cực nét!
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        {UPCOMING_ONE_PIECE_SETS.map((item) => (
                          <div
                            key={item.id}
                            className={`rounded-2xl border-2 ${item.borderColor} bg-gradient-to-b ${item.accentBg} p-2.5 shadow-[0_2px_0_rgba(148,163,184,0.25)] flex flex-col justify-between`}
                          >
                            <div className="flex flex-col items-center text-center pt-0.5 pb-1.5">
                              <div className="w-12 h-12 rounded-2xl bg-white/95 border border-amber-200 flex items-center justify-center mb-1.5 shadow-sm">
                                <SetTeaserEmblem kind={item.emblem} />
                              </div>
                              <p className="text-xs font-black text-slate-800 leading-tight">
                                {item.title}
                              </p>
                              <p className="mt-0.5 text-[10px] font-semibold text-slate-600 line-clamp-2">
                                {item.subtitle}
                              </p>
                            </div>

                            <div className="mt-1 py-1 px-2 rounded-lg bg-white/85 border border-amber-300/80 text-center text-[10px] font-black uppercase tracking-wider text-[#B45309]">
                              Coming Soon
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-sky-200/80 flex items-center justify-between text-[11px] font-bold text-[#0369A1]/80">
                      <span>Trang 02 · Danh sách Set</span>
                      <span>Sắp mở bán</span>
                    </div>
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
