import React, { useState } from 'react';
import {
  Coins,
  Feather,
  Footprints,
  HeartPulse,
  Lock,
  PawPrint,
  Stethoscope,
  X,
} from 'lucide-react';
import { PET_CATALOG, PetId, PetRank } from '../data/petCatalog';
import { getPetThumbUrl } from '../engine/petRenderer';

interface PetStationModalProps {
  coins: number;
  ownedPets: PetId[];
  equippedPetId: PetId | null;
  onBuyPet: (petId: PetId) => void;
  onToggleEquipPet: (petId: PetId) => void;
  onClose: () => void;
}

type StationMainTab = 'pets' | 'vet';
type PetCategoryFilter = 'all' | 'ground' | 'flying';

function getRankBadgeClass(rank: PetRank): string {
  if (rank === 'S') {
    return 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white shadow-sm';
  }
  if (rank === 'A') {
    return 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-sm';
  }
  return 'bg-sky-600 text-white shadow-sm';
}

function getCardFrameClass(rank: PetRank, isEquipped: boolean, isOwned: boolean): string {
  if (isEquipped) {
    return 'border-emerald-500 bg-emerald-50/80 shadow-sm';
  }
  if (isOwned) {
    return 'border-sky-400 bg-sky-50/45 shadow-sm';
  }
  if (rank === 'S') {
    return 'border-amber-400 bg-gradient-to-b from-amber-50/80 to-white shadow-sm';
  }
  if (rank === 'A') {
    return 'border-violet-300 bg-gradient-to-b from-violet-50/55 to-white shadow-sm';
  }
  return 'border-[#D9C7A7] bg-[#FFFBF2] shadow-sm';
}

const VET_UPCOMING_ITEMS = [
  {
    id: 'kham_benh',
    title: 'Khám Sức Khỏe',
    desc: 'Kiểm tra thể trạng & độ thân thiện của thú cưng.',
  },
  {
    id: 'thuoc_bo',
    title: 'Thuốc Bổ & Dinh Dưỡng',
    desc: 'Thức ăn đặc biệt giúp thú cưng luôn tràn đầy năng lượng.',
  },
  {
    id: 'tiem_phong',
    title: 'Tiêm Phòng & Chữa Trị',
    desc: 'Bảo vệ thú cưng khỏi ốm vặt trong các chuyến phiêu lưu.',
  },
  {
    id: 'spa_pet',
    title: 'Spa & Phụ Kiện',
    desc: 'Chải lông, làm đẹp và phụ kiện trang trí riêng cho pet.',
  },
];

const FLYING_PET_SLOTS = [
  { id: 'fly_1', label: 'Thú bay #1' },
  { id: 'fly_2', label: 'Thú bay #2' },
  { id: 'fly_3', label: 'Thú bay #3' },
  { id: 'fly_4', label: 'Thú bay #4' },
  { id: 'fly_5', label: 'Thú bay #5' },
  { id: 'fly_6', label: 'Thú bay #6' },
];

export const PetStationModal: React.FC<PetStationModalProps> = ({
  coins,
  ownedPets,
  equippedPetId,
  onBuyPet,
  onToggleEquipPet,
  onClose,
}) => {
  const [mainTab, setMainTab] = useState<StationMainTab>('pets');
  const [petFilter, setPetFilter] = useState<PetCategoryFilter>('all');

  const ownedSet = new Set<PetId>(ownedPets);
  const groundPets = PET_CATALOG.filter((p) => p.category === 'ground');

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[98vw] lg:max-w-5xl max-h-[92dvh] rounded-3xl border-4 border-[#1F3A3D] bg-[#FFFDF7] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-[#245953] via-[#1F4A45] to-[#173734] text-white border-b-2 border-[#122B28]">
          <div className="flex items-center gap-2.5 min-w-0">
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

        {/* Main Navigation Bar: Thú Cưng vs Thú Y (Coming Soon) */}
        <div className="px-3 sm:px-5 pt-3 pb-2 bg-[#F4EFE4] border-b border-[#DFD4BE] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#E7DEC9]">
            <button
              type="button"
              onClick={() => setMainTab('pets')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                mainTab === 'pets'
                  ? 'bg-[#245953] text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <PawPrint className="w-3.5 h-3.5" />
              <span>Thú Cưng ({PET_CATALOG.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setMainTab('vet')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                mainTab === 'vet'
                  ? 'bg-[#245953] text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <Stethoscope className="w-3.5 h-3.5" />
              <span>Thú Y</span>
              <span className="text-[10px] font-bold opacity-80">· Coming soon</span>
            </button>
          </div>

          {mainTab === 'pets' && (
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#E7DEC9]">
              <button
                type="button"
                onClick={() => setPetFilter('all')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold whitespace-nowrap transition-colors ${
                  petFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tất cả
              </button>
              <button
                type="button"
                onClick={() => setPetFilter('ground')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 whitespace-nowrap transition-colors ${
                  petFilter === 'ground'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Footprints className="w-3 h-3 text-emerald-700" />
                <span>Pet Bộ ({groundPets.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setPetFilter('flying')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 whitespace-nowrap transition-colors ${
                  petFilter === 'flying'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Feather className="w-3 h-3 text-sky-600" />
                <span>Pet Bay (Coming soon)</span>
              </button>
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-5">
          {mainTab === 'pets' ? (
            <>
              {/* Section 1: Pet Bộ (6 per row, no duplicate spotlight banner) */}
              {petFilter !== 'flying' && (
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 px-0.5">
                    <div className="flex items-center gap-2">
                      <Footprints className="w-4 h-4 text-[#245953]" />
                      <h3 className="text-xs sm:text-sm font-extrabold text-slate-900">
                        Pet Bộ
                      </h3>
                      <span className="text-[11px] font-semibold text-slate-500">
                        Đồng hành mặt đất · 6 thú cưng mỗi hàng
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-violet-700 tabular-nums">
                      {groundPets.length} thú cưng (Hạng A &amp; S)
                    </span>
                  </div>

                  <div className="grid grid-cols-6 gap-1 sm:gap-2.5">
                    {groundPets.map((pet) => {
                      const isOwned = ownedSet.has(pet.id);
                      const isEquipped = equippedPetId === pet.id;
                      const canAfford = coins >= pet.priceCoins;
                      const thumb = getPetThumbUrl(pet.id);

                      return (
                        <div
                          key={pet.id}
                          title={pet.description}
                          className={`rounded-xl sm:rounded-2xl border-2 p-1 sm:p-2 flex flex-col items-center gap-1 sm:gap-1.5 min-w-0 transition-colors ${getCardFrameClass(
                            pet.rank,
                            isEquipped,
                            isOwned
                          )}`}
                        >
                          <div className="w-full aspect-square rounded-lg sm:rounded-xl bg-gradient-to-b from-[#EAF4F0] to-[#D5EAE2] border border-[#B3D5C9] flex items-center justify-center p-1 sm:p-1.5 relative overflow-hidden">
                            <img
                              src={thumb}
                              alt={pet.name}
                              className="w-full h-full object-contain [image-rendering:pixelated]"
                            />
                            <span
                              className={`absolute top-0.5 left-0.5 sm:top-1 sm:left-1 px-1 sm:px-1.5 py-0.5 rounded text-[8px] sm:text-[9px] font-extrabold inline-flex items-center gap-0.5 ${getRankBadgeClass(pet.rank)}`}
                            >
                              {pet.rank}
                            </span>
                            {isEquipped && (
                              <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 px-1 sm:px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[7px] sm:text-[9px] font-extrabold">
                                Đang đi
                              </span>
                            )}
                          </div>

                          <h4 className="text-[9px] sm:text-[11px] font-extrabold text-slate-900 text-center leading-tight line-clamp-1 w-full">
                            {pet.name}
                          </h4>

                          <p className="hidden sm:block text-[10px] font-semibold text-slate-500 text-center whitespace-nowrap">
                            Hạng {pet.rank} ·{' '}
                            {pet.gait === 'bipedal'
                              ? 'Đi 2 chân'
                              : pet.gait === 'slime'
                                ? 'Nhún dẻo'
                                : 'Chạy 4 chân'}
                          </p>

                          {isOwned ? (
                            <button
                              type="button"
                              onClick={() => onToggleEquipPet(pet.id)}
                              className={`w-full min-h-[26px] sm:min-h-[32px] px-1 sm:px-2 py-0.5 sm:py-1 rounded-lg sm:rounded-xl text-[9px] sm:text-[11px] font-extrabold inline-flex items-center justify-center whitespace-nowrap transition-transform active:scale-95 ${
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
                              className={`w-full min-h-[26px] sm:min-h-[32px] px-1 sm:px-2 py-0.5 sm:py-1 rounded-lg sm:rounded-xl text-[9px] sm:text-[11px] font-extrabold inline-flex items-center justify-center gap-0.5 sm:gap-1 whitespace-nowrap tabular-nums transition-transform active:scale-95 ${
                                canAfford
                                  ? 'bg-[#245953] hover:bg-[#1B433E] text-white'
                                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <Coins className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-yellow-300 shrink-0" />
                              <span>{pet.priceCoins.toLocaleString()}</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Section 2: Pet Bay (Coming Soon) */}
              {petFilter !== 'ground' && (
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 px-0.5">
                    <div className="flex items-center gap-2">
                      <Feather className="w-4 h-4 text-sky-600" />
                      <h3 className="text-xs sm:text-sm font-extrabold text-slate-900">
                        Pet Bay
                      </h3>
                      <span className="text-[11px] font-semibold text-sky-700">
                        Coming soon · Sắp ra mắt
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl border-2 border-dashed border-sky-200 bg-sky-50/45 p-3 sm:p-4 space-y-3">
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Dòng thú cưng biết bay đồng hành trên không cùng nhân vật đang được thiết kế ở bản cập nhật tới.
                    </p>
                    <div className="grid grid-cols-6 gap-1 sm:gap-2.5">
                      {FLYING_PET_SLOTS.map((slot) => (
                        <div
                          key={slot.id}
                          className="rounded-xl sm:rounded-2xl border border-sky-200/80 bg-white/70 p-1 sm:p-2 flex flex-col items-center gap-1 sm:gap-1.5 opacity-80 min-w-0"
                        >
                          <div className="w-full aspect-square rounded-lg sm:rounded-xl bg-gradient-to-b from-sky-100/70 to-indigo-50/70 border border-sky-200/70 flex flex-col items-center justify-center gap-0.5 sm:gap-1 text-sky-500">
                            <Feather className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                            <Lock className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-slate-400" />
                          </div>
                          <span className="text-[8px] sm:text-[10px] font-bold text-slate-500 whitespace-nowrap truncate max-w-full">
                            Coming soon
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}
            </>
          ) : (
            /* Tab: Thú Y (Coming Soon) */
            <div className="space-y-4">
              <div className="rounded-2xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50/80 via-white to-teal-50/60 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#245953]/10 border border-[#245953]/25 flex items-center justify-center shrink-0">
                  <HeartPulse className="w-7 h-7 text-[#245953]" />
                </div>
                <div className="flex-1 text-center sm:text-left space-y-1">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                      Khu Vực Thú Y
                    </h3>
                    <span className="text-xs font-extrabold text-amber-700">
                      Coming soon · Sau này sẽ mở bán
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Phòng khám và cửa hàng vật phẩm chăm sóc thú cưng tại Thị Trấn đang được hoàn thiện. Bạn sẽ sớm có thể mua thuốc bổ, khám sức khỏe và sắm phụ kiện cho thú cưng tại đây.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {VET_UPCOMING_ITEMS.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[#DFD4BE] bg-[#FFFBF2] p-3.5 flex flex-col justify-between gap-2.5"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <Stethoscope className="w-4 h-4 text-[#245953]" />
                        <span className="text-[10px] font-bold text-slate-400">
                          Coming soon
                        </span>
                      </div>
                      <h4 className="text-xs font-extrabold text-slate-900">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-[#EAE0CE] flex items-center gap-1.5 text-[11px] font-bold text-slate-400">
                      <Lock className="w-3 h-3" />
                      <span>Chưa mở bán</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
