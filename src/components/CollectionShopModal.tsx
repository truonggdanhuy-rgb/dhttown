import React, { useEffect, useState } from 'react';
import {
  Anchor,
  ArrowLeft,
  BookOpen,
  Check,
  Coins,
  Crown,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import {
  FIXED_COLOR_HAIR_IDS,
  FashionSetBundle,
  HairSalonItem,
  NARUTO_ACCESSORY_ITEMS,
  NARUTO_HAIR_ITEMS,
  NARUTO_SET_BUNDLES,
  ONE_PIECE_SET_BUNDLES,
  ToyShopItem,
} from '../data/catalog';
import { HairStyleId, HeadwearId, SetId } from '../types/avatar';
import { MannequinThumb } from './MannequinThumb';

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
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-gradient-to-r from-[#BAE6FD] via-[#E0F2FE] to-[#FEF9C3] border-b-2 border-[#7DD3FC]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#FDE047] border-2 border-[#F59E0B] shadow-[0_2px_0_rgba(217,119,6,0.35)] flex items-center justify-center shrink-0">
              <Anchor className="w-4 h-4 text-[#92400E]" />
            </div>
            <h2 className="text-sm sm:text-base font-extrabold tracking-tight text-[#0369A1] leading-tight truncate">
              Cửa Hàng Sưu Tập
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/95 border-2 border-[#F59E0B] text-[#92400E] font-extrabold text-xs sm:text-sm tabular-nums shadow-sm">
              <Coins className="w-4 h-4 text-[#D97706]" />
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
