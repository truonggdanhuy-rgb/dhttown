import React from 'react';
import { ArrowUp, Hand, PartyPopper, TearDrop } from './ActionIcons';
import { ACTION_OPTIONS } from '../data/catalog';
import { CharacterAction } from '../types/avatar';

interface ActionMenuProps {
  activeAction: CharacterAction | null;
  onSelectAction: (action: CharacterAction) => void;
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
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-30 flex items-start justify-end p-2 sm:p-3"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="mt-11 mr-0.5 w-[min(86vw,300px)] rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-xl p-2"
      >
        <div className="grid grid-cols-4 gap-1.5">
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
        </div>
      </div>
    </div>
  );
};
