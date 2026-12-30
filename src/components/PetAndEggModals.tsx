import React, { useState } from 'react';
import { Coins, Feather, Footprints, HeartPulse, Lock, PawPrint, Stethoscope, X, Check, Egg, FlaskConical, Info, Sparkles } from 'lucide-react';
import { PET_CATALOG, PetId, PetRank, EGG_BUFF_PRICE, EGG_ESSENCE_PRICE, EGG_PET_BY_ID, EGG_PET_CATALOG, EggPetId, OwnedEggPet } from '../data/petCatalog';
import { getPetThumbUrl, getEggPetThumbUrl } from '../engine/petRenderer';

// ===== MERGED FROM: src/components/PetStationModal.tsx =====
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
  const townPets = PET_CATALOG.filter((p) => p.shop !== 'sanrio');
  const groundPets = [
    ...townPets.filter((p) => p.category === 'ground'),
  ].reverse();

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
        <div className="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-[#245953] via-[#1F4A45] to-[#173734] text-white border-b-2 border-[#122B28]">
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-amber-300/20 border border-amber-200/40 flex items-center justify-center shrink-0">
              <PawPrint className="w-3.5 h-3.5 text-amber-200" />
            </div>
            <h2 className="text-[11px] sm:text-xs font-extrabold leading-tight text-amber-100 truncate">
              Trạm Thú Cưng
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-black/30 border border-amber-200/35 text-amber-100 font-bold text-xs tabular-nums">
              <Coins className="w-3.5 h-3.5 text-yellow-300" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng trạm thú cưng"
              onClick={onClose}
              className="w-6 h-6 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-3.5 h-3.5" />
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
              <span>Thú Cưng ({townPets.length})</span>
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
                      <span className="text-[11px] font-bold text-amber-700">
                        Bậc S sẽ có hiệu ứng nhé!
                      </span>
                    </div>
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

                          <h4 className="text-[9px] sm:text-[11px] font-extrabold text-slate-900 text-center leading-[1.2] line-clamp-2 min-h-[24px] w-full flex items-center justify-center">
                            {pet.name}
                          </h4>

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

// ===== MERGED FROM: src/components/EggStationModal.tsx =====
// ============================================================================
// 1. TRẠM TRỨNG MODAL — Buy Eggs (3 Eggs in 1 Row + Info Popover)
// ============================================================================
// ============================================================================
// 1. TRẠM TRỨNG MODAL — Buy Eggs (3 Eggs in 1 Row + Info Popover)
// ============================================================================

interface EggStationModalProps {
  coins: number;
  ownedEggs: OwnedEggPet[];
  onBuyEgg: (eggId: EggPetId) => void;
  onClose: () => void;
}

export const EggStationModal: React.FC<EggStationModalProps> = ({
  coins,
  ownedEggs,
  onBuyEgg,
  onClose,
}) => {
  const [showInfo, setShowInfo] = useState(false);
  const ownedSet = new Set<EggPetId>(ownedEggs.map((e) => e.id));

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[96vw] sm:max-w-2xl max-h-[90dvh] rounded-3xl border-[3px] border-[#2C4A5E] bg-[#FFFDF7] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Compact Header */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-[#2E6F95] to-[#1E4E6E] text-white border-b border-[#183D56] shrink-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-sky-200/20 border border-sky-200/40 flex items-center justify-center shrink-0">
              <Egg className="w-3.5 h-3.5 text-sky-100" />
            </div>
            <h2 className="text-xs font-extrabold tracking-tight text-white truncate">
              Trạm Trứng
            </h2>
            <button
              type="button"
              onClick={() => setShowInfo((v) => !v)}
              title="Giới thiệu Trạm Trứng"
              className={`ml-0.5 w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
                showInfo
                  ? 'bg-amber-300 text-slate-900 border-amber-200'
                  : 'bg-white/15 hover:bg-white/25 text-white border-white/35'
              }`}
            >
              <Info className="w-3 h-3" strokeWidth={2.5} />
            </button>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-900/35 border border-white/15 text-[11px] font-extrabold text-amber-200 tabular-nums">
              <Coins className="w-3 h-3 text-amber-300" />
              {coins.toLocaleString()}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="w-6 h-6 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-3 sm:p-4 overflow-y-auto space-y-3">
          {/* Concise Easy-to-Read Concept Card (toggled by tiny "i" button) */}
          {showInfo && (
            <div className="rounded-2xl border border-sky-200 bg-sky-50/90 p-3 text-[11.5px] leading-relaxed text-slate-700 space-y-1.5 relative">
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold text-sky-900 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                  Thú Cưng Trứng là gì?
                </span>
                <button
                  type="button"
                  onClick={() => setShowInfo(false)}
                  className="text-sky-700 hover:text-sky-950 font-bold text-[10px]"
                >
                  Đóng
                </button>
              </div>
              <p>
                Mua trứng tại <strong>Trạm Trứng</strong> đồng giá{' '}
                <strong>2.000 Xu</strong>, quả trứng sẽ lập tức đi theo bên cạnh
                bạn như một người bạn đồng hành riêng biệt với thú cưng thường.
              </p>
              <p>
                Chạm trực tiếp vào trứng hoặc mở ứng dụng <strong>Trứng</strong>{' '}
                trên điện thoại để <strong>cho ăn &amp; đặt tên</strong>. Cho ăn
                lần đầu trứng sẽ nở thành <strong>Cấp 1</strong>, tiếp tục chăm
                sóc để lớn dần lên <strong>Cấp 2</strong> và <strong>Cấp 3</strong>{' '}
                với ngoại hình to đẹp và hiệu ứng lấp lánh hơn.
              </p>
              <p>
                Khi thú cưng trứng đạt <strong>Cấp 3</strong>, bạn có thể ghé{' '}
                <strong>Trạm Y Tế</strong> để <strong>Buff trứng</strong>, nâng
                tầm ngoại hình hoàng gia và mở khóa hiệu ứng đặc biệt!
              </p>
            </div>
          )}

          {/* 3 Eggs in 1 Row */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {EGG_PET_CATALOG.map((egg) => {
              const isOwned = ownedSet.has(egg.id);
              const isOpen = egg.open;
              const canAfford = coins >= egg.priceCoins;
              const thumbUrl = getEggPetThumbUrl(egg.id, 0, false);

              return (
                <div
                  key={egg.id}
                  className={`rounded-2xl border-2 p-2 sm:p-3 flex flex-col items-center gap-2 transition-shadow ${
                    isOwned
                      ? 'border-emerald-400 bg-emerald-50/70'
                      : isOpen
                        ? 'border-sky-300 bg-gradient-to-b from-sky-50/80 to-white shadow-sm'
                        : 'border-slate-200 bg-slate-50/75 opacity-85'
                  }`}
                >
                  <div className="relative w-full aspect-square rounded-xl bg-white border border-slate-200/80 flex items-center justify-center p-2 overflow-hidden">
                    <img
                      src={thumbUrl}
                      alt={egg.name}
                      className={`w-full h-full object-contain ${
                        isOpen ? '' : 'opacity-60 grayscale-[35%]'
                      }`}
                    />
                    {!isOpen && (
                      <span className="absolute inset-0 flex items-center justify-center bg-slate-900/15">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-900/75 text-white text-[9px] font-extrabold">
                          <Lock className="w-2.5 h-2.5" />
                          Soon
                        </span>
                      </span>
                    )}
                    {isOwned && (
                      <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-emerald-600 text-white text-[9px] font-extrabold inline-flex items-center gap-0.5">
                        <Check className="w-2.5 h-2.5" />
                        Đã có
                      </span>
                    )}
                  </div>

                  <div className="text-center space-y-0.5 w-full">
                    <h3 className="text-[11px] sm:text-xs font-extrabold text-slate-900 leading-tight line-clamp-2">
                      {egg.name}
                    </h3>
                    <p className="text-[10px] font-bold text-amber-700 inline-flex items-center gap-1 justify-center">
                      <Coins className="w-3 h-3 text-amber-500" />
                      {egg.priceCoins.toLocaleString()} Xu
                    </p>
                  </div>

                  {!isOpen ? (
                    <button
                      type="button"
                      disabled
                      className="w-full min-h-[30px] rounded-xl bg-slate-200 text-slate-500 text-[10px] font-extrabold cursor-not-allowed"
                    >
                      Coming Soon
                    </button>
                  ) : isOwned ? (
                    <button
                      type="button"
                      disabled
                      className="w-full min-h-[30px] rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-extrabold"
                    >
                      Đang sở hữu
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuyEgg(egg.id)}
                      className={`w-full min-h-[30px] rounded-xl text-[10.5px] font-extrabold transition-transform active:scale-95 ${
                        canAfford
                          ? 'bg-sky-600 hover:bg-sky-700 text-white shadow-sm'
                          : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {canAfford ? 'Mua trứng' : 'Thiếu Xu'}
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

// ============================================================================
// 2. TRẠM Y TẾ MODAL — 2 Panels: Tinh chất (Test Lv 3) & Buff trứng
// ============================================================================

interface ClinicModalProps {
  coins: number;
  ownedEggs: OwnedEggPet[];
  onBuffEgg: (eggId: EggPetId) => void;
  onUseEggEssence: (eggId: EggPetId) => void;
  onClose: () => void;
}

type ClinicTab = 'essence' | 'buff';

export const ClinicModal: React.FC<ClinicModalProps> = ({
  coins,
  ownedEggs,
  onBuffEgg,
  onUseEggEssence,
  onClose,
}) => {
  const [tab, setTab] = useState<ClinicTab>('essence');
  const [confirmEggId, setConfirmEggId] = useState<EggPetId | null>(null);

  const confirmEgg = confirmEggId
    ? ownedEggs.find((e) => e.id === confirmEggId) ?? null
    : null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[96vw] sm:max-w-2xl max-h-[90dvh] rounded-3xl border-[3px] border-[#1F4A45] bg-[#FFFDF7] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Compact Header */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-[#0F766E] to-[#115E59] text-white border-b border-[#134E4A] shrink-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-emerald-200/20 border border-emerald-200/40 flex items-center justify-center shrink-0">
              <Stethoscope className="w-3.5 h-3.5 text-emerald-100" />
            </div>
            <h2 className="text-xs font-extrabold tracking-tight text-white truncate">
              Trạm Y Tế
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-900/35 border border-white/15 text-[11px] font-extrabold text-amber-200 tabular-nums">
              <Coins className="w-3 h-3 text-amber-300" />
              {coins.toLocaleString()}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="w-6 h-6 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Two Clean Tabs */}
        <div className="grid grid-cols-2 gap-1.5 p-2 bg-[#F0F7F5] border-b border-teal-100 shrink-0">
          <button
            type="button"
            onClick={() => {
              setTab('essence');
              setConfirmEggId(null);
            }}
            className={`min-h-[34px] rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-all ${
              tab === 'essence'
                ? 'bg-teal-700 text-white shadow-sm'
                : 'bg-white text-teal-900 border border-teal-200 hover:bg-teal-50'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            Tinh chất
          </button>
          <button
            type="button"
            onClick={() => setTab('buff')}
            className={`min-h-[34px] rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-all ${
              tab === 'buff'
                ? 'bg-teal-700 text-white shadow-sm'
                : 'bg-white text-teal-900 border border-teal-200 hover:bg-teal-50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Buff trứng
          </button>
        </div>

        {/* Panel Content */}
        <div className="p-3 sm:p-4 overflow-y-auto flex-1">
          {tab === 'essence' ? (
            <div className="space-y-3">
              {/* Featured Test Item Card: Tinh chất Trứng */}
              <div className="rounded-2xl border-2 border-cyan-300 bg-gradient-to-r from-cyan-50 via-white to-sky-50 p-3 flex items-center gap-3 shadow-sm">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400 via-sky-500 to-indigo-600 border-2 border-white shadow-md flex items-center justify-center shrink-0 relative">
                  <FlaskConical className="w-7 h-7 text-white" strokeWidth={2.2} />
                  <Sparkles className="w-3.5 h-3.5 text-amber-200 absolute top-1 right-1" />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3 className="text-xs sm:text-sm font-extrabold text-slate-900">
                      Tinh chất Trứng
                    </h3>
                    <span className="px-1.5 py-0.5 rounded bg-amber-400 text-amber-950 text-[9px] font-black uppercase tracking-wide">
                      Test
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">
                    Dùng trực tiếp cho thú cưng trứng để tăng thẳng lên{' '}
                    <strong>Cấp 3 (Tối đa)</strong> ngay lập tức và đầy cây no.
                  </p>
                  <p className="text-[11px] font-extrabold text-amber-700 inline-flex items-center gap-1 pt-0.5">
                    <Coins className="w-3.5 h-3.5 text-amber-500" />
                    {EGG_ESSENCE_PRICE.toLocaleString()} Xu / lần dùng
                  </p>
                </div>
              </div>

              {/* Choose owned egg pet to apply Tinh chất Trứng */}
              {ownedEggs.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 p-6 text-center space-y-1.5">
                  <p className="text-xs font-bold text-slate-700">
                    Bạn chưa có thú cưng trứng nào. Ghé Trạm Trứng mua trứng trước
                    nhé!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {ownedEggs.map((egg) => {
                    const meta = EGG_PET_BY_ID[egg.id];
                    const isMax = egg.level === 3;
                    const canAfford = coins >= EGG_ESSENCE_PRICE;
                    const thumbUrl = getEggPetThumbUrl(egg.id, egg.level, egg.buffed);

                    return (
                      <div
                        key={egg.id}
                        className={`rounded-2xl border-2 p-2 sm:p-2.5 flex flex-col items-center gap-1.5 text-center ${
                          isMax
                            ? 'border-emerald-300 bg-emerald-50/60'
                            : 'border-cyan-300 bg-white shadow-sm'
                        }`}
                      >
                        <div className="relative w-full aspect-square rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center p-1.5">
                          <img
                            src={thumbUrl}
                            alt={egg.name}
                            className="w-full h-full object-contain"
                          />
                          <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-slate-900/75 text-white text-[9px] font-extrabold">
                            {egg.level === 0 ? 'Trứng' : `Lv ${egg.level}`}
                          </span>
                        </div>
                        <p className="text-[11px] font-extrabold text-slate-900 truncate w-full">
                          {egg.name || meta.defaultPetName}
                        </p>
                        {isMax ? (
                          <span className="w-full min-h-[28px] rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-300 text-[9.5px] font-extrabold inline-flex items-center justify-center gap-0.5">
                            <Check className="w-3 h-3" />
                            Đã cấp 3
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onUseEggEssence(egg.id)}
                            className={`w-full min-h-[28px] rounded-xl text-[9.5px] sm:text-[10px] font-extrabold transition-transform active:scale-95 ${
                              canAfford
                                ? 'bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-700 hover:to-sky-700 text-white shadow-sm'
                                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            {canAfford ? 'Lên Cấp 3' : 'Thiếu Xu'}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : ownedEggs.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 p-8 text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 text-sky-600 flex items-center justify-center mx-auto shadow-sm">
                <Egg className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-slate-700">
                Bạn chưa sở hữu thú cưng trứng nào. Ghé Trạm Trứng để nhận nuôi!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {ownedEggs.map((egg) => {
                  const meta = EGG_PET_BY_ID[egg.id];
                  const isMax = egg.level === 3;
                  const canBuff = isMax && !egg.buffed;
                  const thumbUrl = getEggPetThumbUrl(egg.id, egg.level, egg.buffed);

                  return (
                    <button
                      key={egg.id}
                      type="button"
                      onClick={() => {
                        if (canBuff) setConfirmEggId(egg.id);
                      }}
                      className={`rounded-2xl border-2 p-2 sm:p-2.5 flex flex-col items-center gap-1.5 text-center transition-all ${
                        egg.buffed
                          ? 'border-amber-400 bg-gradient-to-b from-amber-50 to-white shadow-sm cursor-default'
                          : canBuff
                            ? 'border-teal-400 bg-teal-50/60 hover:bg-teal-50 hover:shadow-md active:scale-95'
                            : 'border-slate-200 bg-slate-50/80 opacity-80 cursor-default'
                      }`}
                    >
                      <div className="relative w-full aspect-square rounded-xl bg-white border border-slate-200/80 flex items-center justify-center p-1.5">
                        <img
                          src={thumbUrl}
                          alt={egg.name}
                          className="w-full h-full object-contain"
                        />
                        <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-slate-900/75 text-white text-[9px] font-extrabold">
                          {egg.level === 0 ? 'Trứng' : `Lv ${egg.level}`}
                        </span>
                        {egg.buffed && (
                          <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-amber-500 text-white text-[8.5px] font-extrabold">
                            Buffed
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-extrabold text-slate-900 truncate w-full">
                        {egg.name || meta.defaultPetName}
                      </p>
                      {egg.buffed ? (
                        <span className="text-[9.5px] font-extrabold text-amber-700 inline-flex items-center gap-0.5">
                          <Check className="w-3 h-3" />
                          Đã Buff
                        </span>
                      ) : canBuff ? (
                        <span className="px-2 py-0.5 rounded-lg bg-teal-700 text-white text-[9.5px] font-extrabold inline-flex items-center gap-1">
                          <Coins className="w-2.5 h-2.5 text-amber-300" />
                          {EGG_BUFF_PRICE.toLocaleString()} Xu
                        </span>
                      ) : (
                        <span className="text-[9.5px] font-bold text-slate-500">
                          Cần cấp 3
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Confirmation Prompt */}
              {confirmEgg && (
                <div className="rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-amber-50 via-white to-sky-50 p-3 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={getEggPetThumbUrl(confirmEgg.id, 3, true)}
                      alt="Buff preview"
                      className="w-12 h-12 rounded-xl bg-white border border-amber-200 object-contain shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-slate-900">
                        Bạn muốn buff trứng này?
                      </p>
                      <p className="text-[10.5px] font-bold text-amber-800">
                        {confirmEgg.name} · Phí{' '}
                        <strong>{EGG_BUFF_PRICE.toLocaleString()} Xu</strong>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => setConfirmEggId(null)}
                      className="flex-1 sm:flex-none min-h-[34px] px-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-extrabold"
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      disabled={coins < EGG_BUFF_PRICE}
                      onClick={() => {
                        onBuffEgg(confirmEgg.id);
                        setConfirmEggId(null);
                      }}
                      className={`flex-1 sm:flex-none min-h-[34px] px-4 rounded-xl text-xs font-extrabold transition-transform active:scale-95 ${
                        coins >= EGG_BUFF_PRICE
                          ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-sm'
                          : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {coins >= EGG_BUFF_PRICE ? 'Xác nhận' : 'Thiếu Xu'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
