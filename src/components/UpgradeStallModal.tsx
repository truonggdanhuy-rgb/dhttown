import React, { useState } from 'react';
import {
  Check,
  Coins,
  Flame,
  Lock,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import {
  ORE_BY_ID,
  ORE_CATALOG,
  OreInventoryMap,
} from '../data/miningCatalog';
import {
  canAffordUpgradeTier,
  getScepterTierSpec,
  HOA_THAN_SCEPTER_META,
  ScepterLevel,
} from '../data/upgradeCatalog';
import {
  getOreThumbUrl,
  getScepterThumbUrl,
} from '../engine/mineralSpriteRenderer';

interface UpgradeStallModalProps {
  coins: number;
  oreInventory: OreInventoryMap;
  hoaThanLevel: ScepterLevel;
  isHoaThanEquipped: boolean;
  onBuyLevel1: () => void;
  onUpgradeLevel2: () => void;
  onToggleEquip: () => void;
  onClose: () => void;
}

export const UpgradeStallModal: React.FC<UpgradeStallModalProps> = ({
  coins,
  oreInventory,
  hoaThanLevel,
  isHoaThanEquipped,
  onBuyLevel1,
  onUpgradeLevel2,
  onToggleEquip,
  onClose,
}) => {
  const [notice, setNotice] = useState<string | null>(null);
  const [selectedRelic, setSelectedRelic] = useState(false);

  const tier1 = getScepterTierSpec(1);
  const tier2 = getScepterTierSpec(2);
  const tier3 = getScepterTierSpec(3);

  const previewLv: 1 | 2 = hoaThanLevel >= 2 ? 2 : 1;
  const scepterThumb = getScepterThumbUrl(previewLv);
  const scepterLv1Thumb = getScepterThumbUrl(1);
  const scepterLv2Thumb = getScepterThumbUrl(2);

  const canBuyLv1 = hoaThanLevel === 0 && canAffordUpgradeTier(tier1, coins, oreInventory);
  const canUpgradeLv2 = hoaThanLevel === 1 && canAffordUpgradeTier(tier2, coins, oreInventory);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((cur) => (cur === msg ? null : cur));
    }, 2800);
  };

  const handleBuyLv1 = () => {
    if (!canBuyLv1) return;
    onBuyLevel1();
    showNotice('Đã sở hữu Quyền trượng Hỏa Thần (Cấp 1)! Đã lưu vào V.Phẩm Nâng cấp.');
  };

  const handleUpgradeLv2 = () => {
    if (!canUpgradeLv2) return;
    onUpgradeLevel2();
    showNotice('Nâng cấp vĩnh viễn thành công lên Cấp 2 · Hỏa Thần Thức Tỉnh!');
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[94vw] sm:max-w-4xl max-h-[88dvh] rounded-3xl border-4 border-stone-900 bg-[#FFF8F0] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Season 1 Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-[#450A0A] via-[#7F1D1D] to-[#B45309] text-white border-b-2 border-stone-900">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-extrabold leading-tight truncate">
                  Season {HOA_THAN_SCEPTER_META.seasonNumber} · {HOA_THAN_SCEPTER_META.name}
                </h2>
              </div>
              <p className="text-[11px] text-amber-100/85 truncate">
                {HOA_THAN_SCEPTER_META.subtitle} · Lô số 5 Xóm Củi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black/35 border border-amber-200/30 text-amber-100 font-bold text-xs sm:text-sm tabular-nums">
              <Coins className="w-4 h-4 text-yellow-300" />
              <span>{coins.toLocaleString()} Xu</span>
            </div>
            <button
              type="button"
              aria-label="Đóng quầy nâng cấp"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4">
          {/* Player Ore Shard Balance Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white rounded-2xl border border-amber-200/90 p-2.5 shadow-sm">
            {ORE_CATALOG.map((ore) => (
              <div
                key={ore.id}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-amber-50/60 border border-amber-200/60"
              >
                <img
                  src={getOreThumbUrl(ore.id)}
                  alt={ore.name}
                  className="w-7 h-7 object-contain [image-rendering:pixelated] shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-stone-600 truncate">
                    {ore.name}
                  </div>
                  <div className="text-xs font-black text-stone-900 tabular-nums">
                    x{oreInventory[ore.id] ?? 0}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {notice && (
            <div
              role="status"
              className="rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-extrabold text-emerald-800 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {!selectedRelic ? (
            /* Step 1: Clickable Season 1 Quyền trượng Hỏa Thần Panel */
            <div
              role="button"
              tabIndex={0}
              onClick={() => setSelectedRelic(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedRelic(true);
                }
              }}
              className="group cursor-pointer rounded-2xl border-2 border-red-300 hover:border-red-500 bg-gradient-to-br from-rose-50 via-[#FFFBF4] to-amber-50 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4 shadow-sm hover:shadow-md transition-all"
            >
              <div className="w-28 h-28 sm:w-32 sm:h-32 shrink-0 rounded-2xl bg-gradient-to-b from-[#450A0A] to-[#7F1D1D] border-2 border-amber-400/80 flex items-center justify-center p-2.5 shadow-inner relative">
                <img
                  src={scepterThumb}
                  alt={HOA_THAN_SCEPTER_META.name}
                  className="w-full h-full object-contain [image-rendering:pixelated] group-hover:scale-105 transition-transform"
                />
                {hoaThanLevel > 0 && (
                  <span className="absolute -bottom-2 px-2 py-0.5 rounded-lg bg-amber-400 border border-stone-900 text-stone-950 text-[10px] font-black shadow">
                    Lv.{hoaThanLevel}
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0 text-center sm:text-left space-y-2">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="px-2 py-0.5 rounded-lg bg-red-700 text-white text-[10px] font-black uppercase tracking-wide">
                    Season {HOA_THAN_SCEPTER_META.seasonNumber}
                  </span>
                  <h3 className="text-base sm:text-lg font-black text-stone-900">
                    {HOA_THAN_SCEPTER_META.name}
                  </h3>
                  {hoaThanLevel === 0 ? (
                    <span className="px-2 py-0.5 rounded-lg bg-stone-200 text-stone-700 text-[11px] font-extrabold">
                      Chưa sở hữu
                    </span>
                  ) : hoaThanLevel === 1 ? (
                    <span className="px-2 py-0.5 rounded-lg bg-orange-100 text-orange-800 border border-orange-300 text-[11px] font-extrabold">
                      Đang ở Cấp 1 (Base)
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-lg bg-red-600 text-white text-[11px] font-extrabold inline-flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Cấp 2 · Vĩnh viễn
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                  {HOA_THAN_SCEPTER_META.subtitle}
                </p>
                <p className="text-[11px] font-semibold text-red-800/90">
                  Khi trang bị sẽ tạm ẩn đồ cầm tay khác và mở khóa hành động "{HOA_THAN_SCEPTER_META.actionName}".
                </p>

                <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                  <span className="min-h-[40px] px-4 py-2 rounded-xl bg-red-700 group-hover:bg-red-800 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 shadow-sm transition-colors">
                    <Flame className="w-4 h-4 text-amber-300" />
                    <span>Bấm vào để xem các cấp & nâng cấp</span>
                  </span>

                  {hoaThanLevel > 0 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleEquip();
                      }}
                      className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 transition-transform active:scale-95 ${
                        isHoaThanEquipped
                          ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm'
                          : 'bg-stone-800 hover:bg-stone-900 text-white shadow-sm'
                      }`}
                    >
                      <Wand2 className="w-4 h-4" />
                      <span>
                        {isHoaThanEquipped
                          ? 'Đang trang bị (Cất)'
                          : 'Trang bị lên tay'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Step 2: Detailed Tiers View after clicking the scepter panel */
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl border border-red-200 px-3.5 py-2.5 shadow-sm">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => setSelectedRelic(false)}
                    className="min-h-[36px] px-3 py-1 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-extrabold transition-colors shrink-0"
                  >
                    ← Quay lại
                  </button>
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={scepterThumb}
                      alt={HOA_THAN_SCEPTER_META.name}
                      className="w-7 h-7 object-contain [image-rendering:pixelated] shrink-0"
                    />
                    <span className="text-sm font-black text-stone-900 truncate">
                      {HOA_THAN_SCEPTER_META.name}
                    </span>
                  </div>
                </div>

                {hoaThanLevel > 0 && (
                  <button
                    type="button"
                    onClick={onToggleEquip}
                    className={`min-h-[36px] px-3.5 py-1 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-transform active:scale-95 ${
                      isHoaThanEquipped
                        ? 'bg-amber-500 hover:bg-amber-600 text-white'
                        : 'bg-red-700 hover:bg-red-800 text-white'
                    }`}
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>
                      {isHoaThanEquipped
                        ? 'Đang trang bị (Cất khỏi tay)'
                        : 'Trang bị lên tay'}
                    </span>
                  </button>
                )}
              </div>

              {/* Progression Tier Cards: Level 1 -> Level 2 -> Level 3 Coming Soon */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Tier 1 */}
            <div
              className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-3 ${
                hoaThanLevel >= 1
                  ? 'border-emerald-300 bg-emerald-50/50'
                  : canBuyLv1
                    ? 'border-amber-400 bg-white shadow-sm'
                    : 'border-stone-200 bg-white'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-lg bg-orange-600 text-white text-[11px] font-black">
                    Cấp 1 (Base)
                  </span>
                  {hoaThanLevel >= 1 && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700">
                      <Check className="w-3.5 h-3.5" />
                      Đã mở
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="w-12 h-12 rounded-xl bg-[#FAF1E2] border border-amber-200 flex items-center justify-center p-1 shrink-0">
                    <img
                      src={scepterLv1Thumb}
                      alt={tier1.label}
                      className="w-full h-full object-contain [image-rendering:pixelated]"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-stone-900 truncate">
                      {tier1.label}
                    </div>
                    <div className="text-[11px] text-stone-600">
                      Đóm lửa 3 giây · Bấm lại để thi triển
                    </div>
                  </div>
                </div>

                <ul className="space-y-1 text-[11px] text-stone-700">
                  {tier1.highlights.map((eff) => (
                    <li key={eff} className="flex items-start gap-1.5">
                      <span className="text-orange-500 font-black mt-0.5">•</span>
                      <span>{eff}</span>
                    </li>
                  ))}
                </ul>

                {/* Costs */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] font-bold tabular-nums ${
                      coins >= tier1.coins
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-rose-50 border-rose-200 text-rose-700'
                    }`}
                  >
                    <Coins className="w-3 h-3 text-amber-500" />
                    {tier1.coins.toLocaleString()} Xu
                  </span>
                  {tier1.ingredients.map((req) => {
                    const ore = ORE_BY_ID[req.oreId];
                    const have = oreInventory[req.oreId] ?? 0;
                    const enough = have >= req.qty;
                    return (
                      <span
                        key={req.oreId}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] font-bold tabular-nums ${
                          enough
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-rose-50 border-rose-200 text-rose-700'
                        }`}
                      >
                        <img
                          src={getOreThumbUrl(req.oreId)}
                          alt={ore.name}
                          className="w-3.5 h-3.5 object-contain [image-rendering:pixelated]"
                        />
                        {ore.name.replace('Mảnh ', '')}: {have}/{req.qty}
                      </span>
                    );
                  })}
                </div>
              </div>

              {hoaThanLevel === 0 ? (
                <button
                  type="button"
                  disabled={!canBuyLv1}
                  onClick={handleBuyLv1}
                  className={`w-full min-h-[40px] px-3 py-2 rounded-xl text-xs font-extrabold transition-transform active:scale-95 ${
                    canBuyLv1
                      ? 'bg-orange-600 hover:bg-orange-700 text-white shadow-sm'
                      : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                  }`}
                >
                  Mua Cấp 1 (Base)
                </button>
              ) : (
                <div className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-extrabold flex items-center justify-center gap-1.5">
                  <Check className="w-4 h-4" />
                  <span>Đã sở hữu Cấp 1</span>
                </div>
              )}
            </div>

            {/* Tier 2 */}
            <div
              className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-3 ${
                hoaThanLevel >= 2
                  ? 'border-red-400 bg-gradient-to-b from-red-50/70 to-amber-50/60'
                  : canUpgradeLv2
                    ? 'border-red-400 bg-white shadow-sm'
                    : 'border-stone-200 bg-white'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-lg bg-red-700 text-white text-[11px] font-black">
                    Cấp 2 · Vĩnh viễn
                  </span>
                  {hoaThanLevel >= 2 && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-red-700">
                      <Sparkles className="w-3.5 h-3.5" />
                      Đã thức tỉnh
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="w-12 h-12 rounded-xl bg-[#450A0A] border border-amber-400 flex items-center justify-center p-1 shrink-0">
                    <img
                      src={scepterLv2Thumb}
                      alt={tier2.label}
                      className="w-full h-full object-contain [image-rendering:pixelated]"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-stone-900 truncate">
                      {tier2.label}
                    </div>
                    <div className="text-[11px] text-stone-600">
                      Lửa lớn 5 giây · Hào quang & tàn lửa bước đi
                    </div>
                  </div>
                </div>

                <ul className="space-y-1 text-[11px] text-stone-700">
                  {tier2.highlights.map((eff) => (
                    <li key={eff} className="flex items-start gap-1.5">
                      <span className="text-red-600 font-black mt-0.5">•</span>
                      <span>{eff}</span>
                    </li>
                  ))}
                </ul>

                {/* Costs */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] font-bold tabular-nums ${
                      coins >= tier2.coins
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-rose-50 border-rose-200 text-rose-700'
                    }`}
                  >
                    <Coins className="w-3 h-3 text-amber-500" />
                    {tier2.coins.toLocaleString()} Xu
                  </span>
                  {tier2.ingredients.map((req) => {
                    const ore = ORE_BY_ID[req.oreId];
                    const have = oreInventory[req.oreId] ?? 0;
                    const enough = have >= req.qty;
                    return (
                      <span
                        key={req.oreId}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] font-bold tabular-nums ${
                          enough
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-rose-50 border-rose-200 text-rose-700'
                        }`}
                      >
                        <img
                          src={getOreThumbUrl(req.oreId)}
                          alt={ore.name}
                          className="w-3.5 h-3.5 object-contain [image-rendering:pixelated]"
                        />
                        {ore.name.replace('Mảnh ', '')}: {have}/{req.qty}
                      </span>
                    );
                  })}
                </div>
              </div>

              {hoaThanLevel === 0 ? (
                <div className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-stone-100 text-stone-500 text-xs font-bold flex items-center justify-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Cần sở hữu Cấp 1 trước</span>
                </div>
              ) : hoaThanLevel === 1 ? (
                <button
                  type="button"
                  disabled={!canUpgradeLv2}
                  onClick={handleUpgradeLv2}
                  className={`w-full min-h-[40px] px-3 py-2 rounded-xl text-xs font-extrabold transition-transform active:scale-95 ${
                    canUpgradeLv2
                      ? 'bg-red-700 hover:bg-red-800 text-white shadow-sm'
                      : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                  }`}
                >
                  Nâng cấp Cấp 2 (Vĩnh viễn)
                </button>
              ) : (
                <div className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-red-100 text-red-800 text-xs font-extrabold flex items-center justify-center gap-1.5">
                  <Check className="w-4 h-4" />
                  <span>Đã nâng cấp vĩnh viễn</span>
                </div>
              )}
            </div>

            {/* Tier 3: Coming Soon */}
            <div className="rounded-2xl border-2 border-dashed border-stone-300 bg-stone-100/75 p-3.5 flex flex-col justify-between gap-3 opacity-85">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-lg bg-stone-700 text-white text-[11px] font-black">
                    Cấp 3
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-amber-200 text-stone-900 text-[10px] font-black uppercase tracking-wide">
                    Coming Soon
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="w-12 h-12 rounded-xl bg-stone-200 border border-stone-300 flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5 text-stone-500" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-stone-800 truncate">
                      {tier3.label}
                    </div>
                    <div className="text-[11px] text-stone-500">
                      Sức mạnh Hỏa Thần tối thượng
                    </div>
                  </div>
                </div>

                <ul className="space-y-1 text-[11px] text-stone-600">
                  {tier3.highlights.map((eff) => (
                    <li key={eff} className="flex items-start gap-1.5">
                      <span className="text-stone-400 font-black mt-0.5">•</span>
                      <span>{eff}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-stone-200 text-stone-600 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Coming Soon</span>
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
