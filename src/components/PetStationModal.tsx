import React from 'react';
import { Coins, PawPrint, X } from 'lucide-react';
import { PET_CATALOG, PetId } from '../data/petCatalog';
import { getPetThumbUrl } from '../engine/petRenderer';

interface PetStationModalProps {
  coins: number;
  ownedPets: PetId[];
  equippedPetId: PetId | null;
  onBuyPet: (petId: PetId) => void;
  onToggleEquipPet: (petId: PetId) => void;
  onClose: () => void;
}

export const PetStationModal: React.FC<PetStationModalProps> = ({
  coins,
  ownedPets,
  equippedPetId,
  onBuyPet,
  onToggleEquipPet,
  onClose,
}) => {
  const ownedSet = new Set<PetId>(ownedPets);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[96vw] lg:max-w-4xl max-h-[88dvh] rounded-3xl border-4 border-[#1F3A3D] bg-[#FFFDF7] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-[#245953] via-[#1F4A45] to-[#173734] text-white border-b-2 border-[#122B28]">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-300/20 border border-amber-200/40 flex items-center justify-center shrink-0">
              <PawPrint className="w-4 h-4 text-amber-200" />
            </div>
            <h2 className="text-sm sm:text-base font-extrabold leading-tight text-amber-100 truncate">
              Trạm Thú Cưng
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-black/30 border border-amber-200/35 text-amber-100 font-bold text-xs tabular-nums">
              <Coins className="w-3.5 h-3.5 text-yellow-300" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng trạm thú cưng"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Compact 6-per-row Grid */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
            {PET_CATALOG.map((pet) => {
              const isOwned = ownedSet.has(pet.id);
              const isEquipped = equippedPetId === pet.id;
              const canAfford = coins >= pet.priceCoins;
              const thumb = getPetThumbUrl(pet.id);

              return (
                <div
                  key={pet.id}
                  className={`rounded-2xl border-2 p-2 flex flex-col items-center gap-1.5 shadow-sm transition-colors ${
                    isEquipped
                      ? 'border-emerald-500 bg-emerald-50/75'
                      : isOwned
                        ? 'border-sky-300 bg-sky-50/35'
                        : 'border-[#D9C7A7] bg-[#FFFBF2]'
                  }`}
                >
                  <div className="w-full aspect-square rounded-xl bg-gradient-to-b from-[#EAF4F0] to-[#D5EAE2] border border-[#B3D5C9] flex items-center justify-center p-1.5">
                    <img
                      src={thumb}
                      alt={pet.name}
                      className="w-full h-full object-contain [image-rendering:pixelated]"
                    />
                  </div>

                  <h3 className="text-[11px] font-extrabold text-slate-900 text-center leading-tight line-clamp-2 min-h-[28px] flex items-center">
                    {pet.name}
                  </h3>

                  {isOwned ? (
                    <button
                      type="button"
                      onClick={() => onToggleEquipPet(pet.id)}
                      className={`w-full min-h-[32px] px-2 py-1 rounded-xl text-[11px] font-extrabold inline-flex items-center justify-center whitespace-nowrap transition-transform active:scale-95 ${
                        isEquipped
                          ? 'bg-amber-500 hover:bg-amber-600 text-white'
                          : 'bg-[#245953] hover:bg-[#1B433E] text-white'
                      }`}
                    >
                      {isEquipped ? 'Cho nghỉ' : 'Dẫn theo'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuyPet(pet.id)}
                      className={`w-full min-h-[32px] px-2 py-1 rounded-xl text-[11px] font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap tabular-nums transition-transform active:scale-95 ${
                        canAfford
                          ? 'bg-[#245953] hover:bg-[#1B433E] text-white'
                          : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <Coins className="w-3 h-3 text-yellow-300 shrink-0" />
                      <span>{pet.priceCoins.toLocaleString()} Xu</span>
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
