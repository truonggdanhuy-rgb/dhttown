import React, { useState } from 'react';
import {
  Clock,
  Coins,
  FlaskConical,
  HeartPulse,
  ShoppingBag,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import {
  ANIMAL_PRODUCE_BY_ID,
  ANIMAL_STARVE_DEATH_MS,
  DAY_MS,
  FARM_SUPPLY_CATALOG,
  FarmAnimalState,
  FarmInventoryState,
  LIVESTOCK_BY_SPECIES,
  LivestockGroup,
} from '../data/farmCatalog';
import { getLivestockThumbUrl } from '../engine/livestockSpriteRenderer';
import { FarmSupplyIcon } from './FarmItemIcon';

interface AnimalActionModalProps {
  animal: FarmAnimalState;
  allAnimals: FarmAnimalState[];
  farmInventory: FarmInventoryState;
  onConfirmCureAll: () => void;
  onConfirmFeedGroup: (group: LivestockGroup) => void;
  onUseTestMedicine: (animalId: string) => void;
  onSellAnimal: (animalId: string) => void;
  onGoToBusShop: () => void;
  onClose: () => void;
}

function formatDurationShort(ms: number): string {
  const clamped = Math.max(0, ms);
  const totalMinutes = Math.ceil(clamped / 60_000);
  if (totalMinutes >= 60) {
    const hrs = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    return mins > 0 ? `${hrs}g ${mins}p` : `${hrs} tiếng`;
  }
  return `${Math.max(1, totalMinutes)} phút`;
}

export const AnimalActionModal: React.FC<AnimalActionModalProps> = ({
  animal,
  allAnimals,
  farmInventory,
  onConfirmCureAll,
  onConfirmFeedGroup,
  onUseTestMedicine,
  onSellAnimal,
  onGoToBusShop,
  onClose,
}) => {
  const [confirmStep, setConfirmStep] = useState<'none' | 'cure' | 'feed'>(
    'none'
  );

  const spec = LIVESTOCK_BY_SPECIES[animal.species];
  const produceMeta = ANIMAL_PRODUCE_BY_ID[spec.produceId];
  const isBaby = animal.stage === 'baby';
  const isHungry = animal.hungerRemainingMs <= 0;
  const thumbUrl = getLivestockThumbUrl(animal.species, animal.stage);

  const now = Date.now();
  const adultBaseAt = animal.maturedAt ?? animal.purchasedAt;
  const adultOwnedMs = isBaby ? 0 : Math.max(0, now - adultBaseAt);
  const sellThresholdMs = spec.sellDays * DAY_MS;
  const lifespanMs = spec.lifespanDays * DAY_MS;
  const canSell = !isBaby && adultOwnedMs >= sellThresholdMs;
  const remainSellMs = Math.max(0, sellThresholdMs - adultOwnedMs);
  const remainDaysCeil = Math.max(1, Math.ceil(remainSellMs / DAY_MS));
  const remainLifeMs = Math.max(0, lifespanMs - adultOwnedMs);
  const starvingElapsedMs = isHungry ? Math.max(0, animal.starvingElapsedMs ?? 0) : 0;
  const remainStarveMs = Math.max(0, ANIMAL_STARVE_DEATH_MS - starvingElapsedMs);
  const testMedicinePrice =
    FARM_SUPPLY_CATALOG.find((s) => s.id === 'thuoc_test_thu')?.buyPrice ?? 15;

  const growthPct = isBaby
    ? Math.min(100, Math.round((animal.growthProgressMs / spec.babyGrowMs) * 100))
    : 100;
  const prodPct = !isBaby
    ? Math.min(
        100,
        Math.round((animal.productionProgressMs / spec.productIntervalMs) * 100)
      )
    : 0;

  // Group counts for bulk prompt ("N thuốc" / "N túi thức ăn")
  const sickCount = allAnimals.filter((a) => a.isSick).length;
  const hungryInGroupCount = allAnimals.filter(
    (a) => LIVESTOCK_BY_SPECIES[a.species].group === spec.group && a.hungerRemainingMs <= 0
  ).length;

  const medicineOwned = farmInventory.supplies.thuoc_chua_benh ?? 0;
  const feedOwned = farmInventory.supplies[spec.feedSupplyId] ?? 0;
  const testMedicineOwned = farmInventory.supplies.thuoc_test_thu ?? 0;
  const feedName =
    spec.group === 'poultry' ? 'Thức ăn gia cầm' : 'Thức ăn gia súc';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-3"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl border-4 border-amber-900 bg-[#FFFDF8] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-amber-600 to-orange-500 text-white border-b-2 border-amber-900">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-white/90 border border-amber-900/30 flex items-center justify-center">
              <img
                src={thumbUrl}
                alt={spec.name}
                className="w-9 h-9 object-contain [image-rendering:pixelated]"
              />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold leading-tight">
                {isBaby ? spec.babyName : spec.adultName}
              </h2>
              <p className="text-[11px] font-bold text-amber-100">
                {isBaby ? 'Trạng thái: Bé (2 tiếng trưởng thành)' : `Trưởng thành • Cho ${produceMeta.name}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-3">
          {/* Status Pills */}
          <div className="flex flex-wrap gap-1.5">
            {animal.isSick ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-lime-100 border border-lime-500 text-lime-950 text-xs font-extrabold">
                🤒 Đang bị bệnh
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold">
                Khỏe mạnh
              </span>
            )}

            {isHungry ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-100 border border-amber-400 text-amber-950 text-xs font-extrabold">
                😞 Đang đói
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-sky-50 border border-sky-300 text-sky-900 text-xs font-bold">
                Đang no (còn {formatDurationShort(animal.hungerRemainingMs)})
              </span>
            )}
          </div>

          {/* Priority Alert if both sick and hungry */}
          {animal.isSick && isHungry && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800">
              Vật nuôi đang vừa bệnh vừa đói — cần ưu tiên chữa bệnh trước!
            </div>
          )}

          {/* Hunger Starvation Death Warning */}
          {isHungry && !animal.isSick && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900">
              Đang đói — ngưng lớn/tạo sản phẩm! Nếu bỏ đói quá {formatDurationShort(remainStarveMs)} nữa thú sẽ chết (bỏ đi).
            </div>
          )}

          {/* Growth OR Production Progress */}
          {isBaby ? (
            <div className="rounded-2xl border-2 border-amber-200 bg-amber-50/70 p-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-extrabold text-amber-950">
                <span>Tiến trình lớn</span>
                <span>
                  {growthPct}% ({formatDurationShort(spec.babyGrowMs - animal.growthProgressMs)} còn lại)
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-amber-200/80 overflow-hidden border border-amber-900/20">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all"
                  style={{ width: `${growthPct}%` }}
                />
              </div>
              <p className="text-[11px] font-semibold text-amber-900/80">
                {animal.isSick
                  ? 'Thanh lớn đang tạm dừng vì bé đang bệnh — hãy chữa bệnh trước!'
                  : isHungry
                    ? 'Thanh lớn đang tạm dừng vì bé đang đói. Mỗi túi thức ăn làm bé no 1 tiếng (cần cho ăn 2 lần).'
                    : 'Đang tiêu hóa no bụng và lớn lên từng phút!'}
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-sky-200 bg-sky-50/70 p-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-extrabold text-sky-950">
                <span>Sản xuất: {produceMeta.name}</span>
                <span>{prodPct}%</span>
              </div>
              <div className="w-full h-3 rounded-full bg-sky-200/80 overflow-hidden border border-sky-900/20">
                <div
                  className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all"
                  style={{ width: `${prodPct}%` }}
                />
              </div>
              <p className="text-[11px] font-semibold text-sky-900/80">
                {animal.isSick
                  ? 'Đang bệnh nên tạm ngưng tạo sản phẩm — hãy chữa bệnh ngay!'
                  : isHungry
                    ? 'Đang đói nên tạm ngưng tạo sản phẩm — hãy cho ăn để tiếp tục!'
                    : `Chu kỳ chuẩn: ${Math.round(spec.productIntervalMs / 3_600_000)} tiếng / 1 ${produceMeta.name}.`}
              </p>
            </div>
          )}

          {/* Confirmation Dialog OR Primary Action */}
          {confirmStep === 'cure' ? (
            <div className="rounded-2xl border-2 border-rose-400 bg-rose-50 p-3 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <FarmSupplyIcon supplyId="thuoc_chua_benh" className="w-9 h-9 shrink-0" />
                <div>
                  <p className="text-xs sm:text-sm font-extrabold text-rose-950">
                    Bạn có đồng ý dùng {sickCount} thuốc chữa bệnh?
                  </p>
                  <p className="text-[11px] font-bold text-rose-800">
                    Đang có trong kho: {medicineOwned} lọ thuốc
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {medicineOwned >= sickCount ? (
                  <button
                    type="button"
                    onClick={() => {
                      onConfirmCureAll();
                      setConfirmStep('none');
                    }}
                    className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold"
                  >
                    Đồng ý dùng {sickCount} thuốc
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onGoToBusShop}
                    className="flex-1 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Thiếu thuốc — Ra Xe Bus mua</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setConfirmStep('none')}
                  className="px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-bold"
                >
                  Hủy
                </button>
              </div>
            </div>
          ) : confirmStep === 'feed' ? (
            <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-3 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <FarmSupplyIcon supplyId={spec.feedSupplyId} className="w-9 h-9 shrink-0" />
                <div>
                  <p className="text-xs sm:text-sm font-extrabold text-emerald-950">
                    Bạn có đồng ý rải {hungryInGroupCount} túi thức ăn?
                  </p>
                  <p className="text-[11px] font-bold text-emerald-800">
                    {feedName} trong kho: {feedOwned} túi
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {feedOwned >= hungryInGroupCount ? (
                  <button
                    type="button"
                    onClick={() => {
                      onConfirmFeedGroup(spec.group);
                      setConfirmStep('none');
                    }}
                    className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold"
                  >
                    Đồng ý rải {hungryInGroupCount} túi
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onGoToBusShop}
                    className="flex-1 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Thiếu cám — Ra Xe Bus mua</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setConfirmStep('none')}
                  className="px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-bold"
                >
                  Hủy
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {animal.isSick ? (
                <button
                  type="button"
                  onClick={() => setConfirmStep('cure')}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-red-500 hover:from-rose-600 hover:to-red-600 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-sm"
                >
                  <HeartPulse className="w-4 h-4" />
                  <span>Chữa bệnh ({sickCount} con bệnh)</span>
                </button>
              ) : isHungry ? (
                <button
                  type="button"
                  onClick={() => setConfirmStep('feed')}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-lime-600 hover:from-emerald-600 hover:to-lime-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-sm"
                >
                  <Utensils className="w-4 h-4" />
                  <span>Cho ăn ({hungryInGroupCount} con đang đói)</span>
                </button>
              ) : (
                <div className="w-full py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 text-xs font-bold text-center">
                  Vật nuôi đang no — chỉ cho ăn tiếp khi thanh no về 0
                </div>
              )}

              {/* Quick Baby Growth Test Medicine */}
              {isBaby && (
                <div className="flex items-center gap-2">
                  {testMedicineOwned > 0 ? (
                    <button
                      type="button"
                      onClick={() => onUseTestMedicine(animal.id)}
                      className="flex-1 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <FlaskConical className="w-3.5 h-3.5" />
                      <span>Dùng Thuốc Test Thú — Lớn ngay ({testMedicineOwned})</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onGoToBusShop}
                      className="flex-1 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-300 text-purple-900 text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                      <span>Mua Thuốc Test Thú ({testMedicinePrice} Xu) ở Xe Bus để test lớn ngay</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Sell Timer & Sell Action */}
          <div className="pt-2 border-t border-amber-200/80 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              {isBaby ? (
                <span>
                  Lớn rồi nuôi {spec.sellDays}–{spec.lifespanDays} ngày để bán (quá {spec.lifespanDays} ngày sẽ già chết)
                </span>
              ) : canSell ? (
                <span className="text-emerald-700 font-extrabold">
                  Đủ {spec.sellDays} ngày — Bán ngay! Còn {formatDurationShort(remainLifeMs)} trước tuổi già
                </span>
              ) : (
                <span>
                  Bán sau {remainDaysCeil}/{spec.sellDays} ngày (già chết ở ngày {spec.lifespanDays})
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={!canSell}
              onClick={() => onSellAnimal(animal.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1 shrink-0 ${
                canSell
                  ? 'bg-amber-400 hover:bg-amber-500 text-amber-950 shadow-sm'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Coins className="w-3.5 h-3.5" />
              <span>Bán +{spec.sellPrice} Xu</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
