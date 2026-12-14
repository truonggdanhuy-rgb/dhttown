import React from 'react';
import { ArrowUp, Cloud, Coins, Flame, Hand, PartyPopper, ScrollText, Sparkles, Sun } from 'lucide-react';
import { ACTION_OPTIONS } from '../data/catalog';
import { CharacterAction } from '../types/avatar';

const TearDrop: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M12 2.5C12 2.5 6 10 6 14.5a6 6 0 0 0 12 0C18 10 12 2.5 12 2.5Z" />
  </svg>
);

interface ActionMenuProps {
  activeAction: CharacterAction | null;
  onSelectAction: (action: CharacterAction) => void;
  hasHoaThanEquipped?: boolean;
  hoaThanLevel?: 1 | 2 | 3;
  onCastHoaThan?: () => void;
  spiritFlyActive?: boolean;
  onCastSpiritFly?: () => void;
  hasRitaEscanorEquipped?: boolean;
  ritaEscanorLevel?: 1 | 2 | 3;
  onCastRitaEscanor?: () => void;
  hasThuongQuanFullSet?: boolean;
  onCastThuongQuan?: () => void;
  hasPhucThanFullSet?: boolean;
  onCastPhucThan?: () => void;
  hasAkatsukiFullSet?: boolean;
  onCastAkatsuki?: () => void;
  onClose: () => void;
}

const ACTION_ICON_MAP: Record<string, React.ReactNode> = {
  jump: <ArrowUp className="w-5 h-5" />,
  cheer: <PartyPopper className="w-5 h-5" />,
  wave: <Hand className="w-5 h-5" />,
  cry: <TearDrop className="w-5 h-5" />,
};

export const ActionMenu: React.FC<ActionMenuProps> = ({
  activeAction,
  onSelectAction,
  hasHoaThanEquipped = false,
  hoaThanLevel = 1,
  onCastHoaThan,
  spiritFlyActive = false,
  onCastSpiritFly,
  hasRitaEscanorEquipped = false,
  ritaEscanorLevel = 1,
  onCastRitaEscanor,
  hasThuongQuanFullSet = false,
  onCastThuongQuan,
  hasPhucThanFullSet = false,
  onCastPhucThan,
  hasAkatsukiFullSet = false,
  onCastAkatsuki,
  onClose,
}) => {
  const showSpiritFly = Boolean(
    hasHoaThanEquipped && hoaThanLevel === 3 && onCastSpiritFly
  );
  const showHoaThan = Boolean(hasHoaThanEquipped && onCastHoaThan);
  const showRitaEscanor = Boolean(hasRitaEscanorEquipped && onCastRitaEscanor);
  const showThuongQuan = Boolean(hasThuongQuanFullSet && onCastThuongQuan);
  const showPhucThan = Boolean(hasPhucThanFullSet && onCastPhucThan);
  const showAkatsuki = Boolean(hasAkatsukiFullSet && onCastAkatsuki);
  const totalActions =
    ACTION_OPTIONS.length +
    (showHoaThan ? 1 : 0) +
    (showSpiritFly ? 1 : 0) +
    (showRitaEscanor ? 1 : 0) +
    (showThuongQuan ? 1 : 0) +
    (showPhucThan ? 1 : 0) +
    (showAkatsuki ? 1 : 0);

  const gridColsClass =
    totalActions === 4
      ? 'grid-cols-4'
      : totalActions === 5
        ? 'grid-cols-5'
        : totalActions === 6
          ? 'grid-cols-3'
          : 'grid-cols-4';

  const containerWidthClass =
    totalActions >= 6
      ? 'w-[min(92vw,340px)]'
      : totalActions === 5
        ? 'w-[min(92vw,368px)]'
        : 'w-[min(86vw,300px)]';

  return (
    <div
      className="fixed inset-0 z-40 flex items-start justify-end p-2 sm:p-3"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`mt-11 mr-0.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-xl p-2 ${containerWidthClass}`}
      >
        <div className={`grid gap-1.5 ${gridColsClass}`}>
          {ACTION_OPTIONS.map((act) => {
            const isSelected = activeAction === act.id;
            return (
              <button
                key={act.id}
                type="button"
                onClick={() => {
                  onSelectAction(act.id);
                  onClose();
                }}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1.5 rounded-xl border text-center transition-colors ${
                  isSelected
                    ? 'bg-sky-50 border-sky-500 text-sky-900'
                    : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className={isSelected ? 'text-sky-600' : 'text-slate-600'}>
                  {ACTION_ICON_MAP[act.id]}
                </span>
                <span className="text-[11px] font-semibold leading-tight">
                  {act.label}
                </span>
              </button>
            );
          })}

          {showHoaThan && (
            <button
              type="button"
              onClick={() => {
                onCastHoaThan!();
                onClose();
              }}
              className="flex flex-col items-center justify-center gap-1 py-2.5 px-1.5 rounded-xl border border-red-400 bg-gradient-to-b from-amber-50 via-orange-50 to-red-100 text-red-900 hover:from-amber-100 hover:to-red-200 text-center transition-transform active:scale-95 shadow-sm"
            >
              <span className="text-red-600 relative inline-flex items-center justify-center">
                <Flame className="w-5 h-5 fill-orange-400 text-red-600" />
                {hoaThanLevel >= 2 && (
                  <span className="-top-1.5 -right-2.5 absolute px-1 rounded bg-red-600 text-[8px] font-black text-white leading-tight">
                    {hoaThanLevel}
                  </span>
                )}
              </span>
              <span className="text-[11px] font-extrabold leading-tight whitespace-nowrap">
                Hỏa Thần
              </span>
            </button>
          )}

          {showSpiritFly && (
            <button
              type="button"
              onClick={() => {
                onCastSpiritFly!();
                onClose();
              }}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1.5 rounded-xl border text-center transition-transform active:scale-95 shadow-sm ${
                spiritFlyActive
                  ? 'border-orange-600 bg-gradient-to-b from-orange-200 via-amber-100 to-red-200 text-red-950 ring-2 ring-orange-400/70'
                  : 'border-orange-400 bg-gradient-to-b from-yellow-50 via-orange-50 to-red-100 text-red-900 hover:from-yellow-100 hover:to-red-200'
              }`}
            >
              <span className="text-orange-600 relative inline-flex items-center justify-center">
                <Sparkles className="w-5 h-5 fill-amber-300 text-orange-600" />
              </span>
              <span className="text-[10.5px] font-extrabold leading-tight whitespace-nowrap">
                Tinh linh lửa
              </span>
            </button>
          )}

          {showRitaEscanor && (
            <button
              type="button"
              onClick={() => {
                onCastRitaEscanor!();
                onClose();
              }}
              className="flex flex-col items-center justify-center gap-1 py-2.5 px-1.5 rounded-xl border border-amber-500 bg-gradient-to-b from-yellow-50 via-amber-100 to-orange-100 text-amber-950 hover:from-yellow-100 hover:to-orange-200 text-center transition-transform active:scale-95 shadow-sm"
            >
              <span className="text-amber-600 relative inline-flex items-center justify-center">
                <Sun className="w-5 h-5 fill-yellow-400 text-orange-600" />
                {ritaEscanorLevel >= 2 && (
                  <span className="-top-1.5 -right-2.5 absolute px-1 rounded bg-amber-600 text-[8px] font-black text-white leading-tight">
                    {ritaEscanorLevel}
                  </span>
                )}
              </span>
              <span className="text-[10.5px] font-extrabold leading-tight whitespace-nowrap">
                Rìu Rita
              </span>
            </button>
          )}

          {showThuongQuan && (
            <button
              type="button"
              onClick={() => {
                onCastThuongQuan!();
                onClose();
              }}
              className="flex flex-col items-center justify-center gap-1 py-2.5 px-1.5 rounded-xl border border-violet-400 bg-gradient-to-b from-indigo-50 via-violet-50 to-amber-50 text-indigo-950 hover:from-indigo-100 hover:to-violet-100 text-center transition-transform active:scale-95 shadow-sm"
            >
              <span className="text-violet-700 relative inline-flex items-center justify-center">
                <ScrollText className="w-5 h-5 text-violet-700" />
              </span>
              <span className="text-[10.5px] font-extrabold leading-tight whitespace-nowrap">
                Thượng Quan
              </span>
            </button>
          )}

          {showPhucThan && (
            <button
              type="button"
              onClick={() => {
                onCastPhucThan!();
                onClose();
              }}
              className="flex flex-col items-center justify-center gap-1 py-2.5 px-1.5 rounded-xl border border-amber-400 bg-gradient-to-b from-amber-50 via-yellow-50 to-red-100 text-red-950 hover:from-amber-100 hover:to-red-200 text-center transition-transform active:scale-95 shadow-sm"
            >
              <span className="text-amber-600 relative inline-flex items-center justify-center">
                <Coins className="w-5 h-5 text-amber-600" />
              </span>
              <span className="text-[10.5px] font-extrabold leading-tight whitespace-nowrap">
                Phúc Thần
              </span>
            </button>
          )}

          {showAkatsuki && (
            <button
              type="button"
              onClick={() => {
                onCastAkatsuki!();
                onClose();
              }}
              className="flex flex-col items-center justify-center gap-1 py-2.5 px-1.5 rounded-xl border border-red-600 bg-gradient-to-b from-slate-900 via-zinc-900 to-red-950 text-red-100 hover:from-zinc-800 hover:to-red-900 text-center transition-transform active:scale-95 shadow-sm"
            >
              <span className="text-red-500 relative inline-flex items-center justify-center">
                <Cloud className="w-5 h-5 fill-red-500 text-white" />
              </span>
              <span className="text-[10.5px] font-extrabold leading-tight whitespace-nowrap">
                Akatsuki
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
