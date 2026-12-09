import React, { useState } from 'react';
import {
  Check,
  Coins,
  Flame,
  Info,
  Lock,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import {
  ORE_BY_ID,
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
  onUpgradeLevel3: () => void;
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
  onUpgradeLevel3,
  onToggleEquip,
  onClose,
}) => {
  const [notice, setNotice] = useState<string | null>(null);
  const [selectedRelic, setSelectedRelic] = useState(false);
  const [infoTier, setInfoTier] = useState<1 | 2 | 3 | null>(null);

  const tier1 = getScepterTierSpec(1);
  const tier2 = getScepterTierSpec(2);
  const tier3 = getScepterTierSpec(3);

  const previewLv: 1 | 2 | 3 =
    hoaThanLevel >= 3 ? 3 : hoaThanLevel === 2 ? 2 : 1;
  const scepterThumb = getScepterThumbUrl(previewLv);
  const scepterLv1Thumb = getScepterThumbUrl(1);
  const scepterLv2Thumb = getScepterThumbUrl(2);
  const scepterLv3Thumb = getScepterThumbUrl(3);

  const canBuyLv1 = hoaThanLevel === 0 && canAffordUpgradeTier(tier1, coins, oreInventory);
  const canUpgradeLv2 = hoaThanLevel === 1 && canAffordUpgradeTier(tier2, coins, oreInventory);
  const canUpgradeLv3 = hoaThanLevel === 2 && canAffordUpgradeTier(tier3, coins, oreInventory);

  const activeInfoSpec =
    infoTier === 1 ? tier1 : infoTier === 2 ? tier2 : infoTier === 3 ? tier3 : null;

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

  const handleUpgradeLv3 = () => {
    if (!canUpgradeLv3) return;
    onUpgradeLevel3();
    showNotice('Đột phá tối thượng! Quyền trượng Hỏa Thần đã lên Cấp 3!');
  };

  const toggleInfo = (lv: 1 | 2 | 3) => {
    setInfoTier((cur) => (cur === lv ? null : lv));
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[96vw] sm:max-w-4xl max-h-[88dvh] rounded-3xl border-4 border-stone-900 bg-[#FFF8F0] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-[#450A0A] via-[#7F1D1D] to-[#B45309] text-white border-b-2 border-stone-900">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold leading-tight truncate">
                Quầy Nâng Cấp
              </h2>
              <p className="text-[11px] text-amber-100/85 truncate">
                Season {HOA_THAN_SCEPTER_META.seasonNumber} · Lô số 5 Thị Trấn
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
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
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
              <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-2xl bg-gradient-to-b from-[#450A0A] to-[#7F1D1D] border-2 border-amber-400/80 flex items-center justify-center p-2.5 shadow-inner relative">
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

              <div className="flex-1 min-w-0 text-center sm:text-left space-y-1.5">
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
                      Cấp 1 (Base)
                    </span>
                  ) : hoaThanLevel === 2 ? (
                    <span className="px-2 py-0.5 rounded-lg bg-red-600 text-white text-[11px] font-extrabold inline-flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Cấp 2 · Vĩnh viễn
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-red-700 to-amber-600 text-white text-[11px] font-extrabold inline-flex items-center gap-1 shadow-sm">
                      <Sparkles className="w-3 h-3" />
                      Cấp 3 · Tối thượng
                    </span>
                  )}
                </div>

                <p className="text-xs text-stone-700 leading-relaxed">
                  {HOA_THAN_SCEPTER_META.subtitle}
                </p>

                <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="min-h-[38px] px-4 py-1.5 rounded-xl bg-red-700 group-hover:bg-red-800 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 shadow-sm transition-colors">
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
                      className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 transition-transform active:scale-95 ${
                        isHoaThanEquipped
                          ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm'
                          : 'bg-stone-800 hover:bg-stone-900 text-white shadow-sm'
                      }`}
                    >
                      <Wand2 className="w-4 h-4" />
                      <span>
                        {isHoaThanEquipped ? 'Đang trang bị (Cất)' : 'Trang bị lên tay'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Step 2: Compact Single-Row 3-Tier View */
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl border border-red-200 px-3 py-2 shadow-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRelic(false);
                      setInfoTier(null);
                    }}
                    className="min-h-[34px] px-2.5 py-1 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-extrabold transition-colors shrink-0"
                  >
                    ← Quay lại
                  </button>
                  <img
                    src={scepterThumb}
                    alt={HOA_THAN_SCEPTER_META.name}
                    className="w-6 h-6 object-contain [image-rendering:pixelated] shrink-0"
                  />
                  <span className="text-xs sm:text-sm font-black text-stone-900 truncate">
                    {HOA_THAN_SCEPTER_META.name}
                  </span>
                </div>

                {hoaThanLevel > 0 && (
                  <button
                    type="button"
                    onClick={onToggleEquip}
                    className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-transform active:scale-95 ${
                      isHoaThanEquipped
                        ? 'bg-amber-500 hover:bg-amber-600 text-white'
                        : 'bg-red-700 hover:bg-red-800 text-white'
                    }`}
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>
                      {isHoaThanEquipped ? 'Đang trang bị (Cất)' : 'Trang bị lên tay'}
                    </span>
                  </button>
                )}
              </div>

              {/* Info Box toggled by clicking 'i' on any tier */}
              {activeInfoSpec && (
                <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/95 px-3.5 py-2.5 shadow-sm flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-black text-amber-950">
                      <Info className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>Mở khóa ở {activeInfoSpec.label}:</span>
                    </div>
                    <ul className="space-y-0.5 text-[11px] font-medium text-stone-800">
                      {activeInfoSpec.highlights.map((eff) => (
                        <li key={eff} className="flex items-start gap-1.5">
                          <span className="text-red-600 font-black">•</span>
                          <span>{eff}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    aria-label="Đóng thông tin cấp"
                    onClick={() => setInfoTier(null)}
                    className="w-7 h-7 rounded-lg bg-amber-200/70 hover:bg-amber-300 text-amber-950 flex items-center justify-center shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* 3 Tiers in 1 Compact Horizontal Row */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3 items-stretch">
                {/* Tier 1 */}
                <div
                  className={`rounded-2xl border-2 p-2 sm:p-3 flex flex-col justify-between gap-2 ${
                    hoaThanLevel >= 1
                      ? 'border-emerald-300 bg-emerald-50/60'
                      : canBuyLv1
                        ? 'border-amber-400 bg-white shadow-sm'
                        : 'border-stone-200 bg-white'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-1">
                      <span className="px-1.5 py-0.5 rounded-md bg-orange-600 text-white text-[10px] sm:text-[11px] font-black">
                        Cấp 1
                      </span>
                      <button
                        type="button"
                        aria-label="Xem chi tiết Cấp 1"
                        onClick={() => toggleInfo(1)}
                        className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                          infoTier === 1
                            ? 'bg-amber-500 border-amber-600 text-white'
                            : 'bg-stone-100 hover:bg-amber-100 border-stone-300 text-stone-700'
                        }`}
                      >
                        <Info className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#FAF1E2] border border-amber-200 flex items-center justify-center p-1 shrink-0">
                        <img
                          src={scepterLv1Thumb}
                          alt={tier1.label}
                          className="w-full h-full object-contain [image-rendering:pixelated]"
                        />
                      </div>
                      <div className="text-[11px] sm:text-xs font-extrabold text-stone-900 leading-tight">
                        {tier1.label}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      <span
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[10px] font-bold tabular-nums ${
                          coins >= tier1.coins
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-rose-50 border-rose-200 text-rose-700'
                        }`}
                      >
                        <Coins className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                        {tier1.coins.toLocaleString()}
                      </span>
                      {tier1.ingredients.map((req) => {
                        const ore = ORE_BY_ID[req.oreId];
                        const have = oreInventory[req.oreId] ?? 0;
                        const enough = have >= req.qty;
                        return (
                          <span
                            key={req.oreId}
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[10px] font-bold tabular-nums ${
                              enough
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                : 'bg-rose-50 border-rose-200 text-rose-700'
                            }`}
                          >
                            <img
                              src={getOreThumbUrl(req.oreId)}
                              alt={ore.name}
                              className="w-3 h-3 object-contain [image-rendering:pixelated] shrink-0"
                            />
                            {have}/{req.qty}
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
                      className={`w-full min-h-[34px] px-2 py-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold transition-transform active:scale-95 ${
                        canBuyLv1
                          ? 'bg-orange-600 hover:bg-orange-700 text-white shadow-sm'
                          : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                      }`}
                    >
                      Mua Cấp 1
                    </button>
                  ) : (
                    <div className="w-full min-h-[34px] px-2 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1">
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>Đã sở hữu</span>
                    </div>
                  )}
                </div>

                {/* Tier 2 */}
                <div
                  className={`rounded-2xl border-2 p-2 sm:p-3 flex flex-col justify-between gap-2 ${
                    hoaThanLevel >= 2
                      ? 'border-red-400 bg-gradient-to-b from-red-50/70 to-amber-50/60'
                      : canUpgradeLv2
                        ? 'border-red-400 bg-white shadow-sm'
                        : 'border-stone-200 bg-white'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-1">
                      <span className="px-1.5 py-0.5 rounded-md bg-red-700 text-white text-[10px] sm:text-[11px] font-black">
                        Cấp 2
                      </span>
                      <button
                        type="button"
                        aria-label="Xem chi tiết Cấp 2"
                        onClick={() => toggleInfo(2)}
                        className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                          infoTier === 2
                            ? 'bg-amber-500 border-amber-600 text-white'
                            : 'bg-stone-100 hover:bg-amber-100 border-stone-300 text-stone-700'
                        }`}
                      >
                        <Info className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#450A0A] border border-amber-400 flex items-center justify-center p-1 shrink-0">
                        <img
                          src={scepterLv2Thumb}
                          alt={tier2.label}
                          className="w-full h-full object-contain [image-rendering:pixelated]"
                        />
                      </div>
                      <div className="text-[11px] sm:text-xs font-extrabold text-stone-900 leading-tight">
                        {tier2.label}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      <span
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[10px] font-bold tabular-nums ${
                          coins >= tier2.coins
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-rose-50 border-rose-200 text-rose-700'
                        }`}
                      >
                        <Coins className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                        {tier2.coins.toLocaleString()}
                      </span>
                      {tier2.ingredients.map((req) => {
                        const ore = ORE_BY_ID[req.oreId];
                        const have = oreInventory[req.oreId] ?? 0;
                        const enough = have >= req.qty;
                        return (
                          <span
                            key={req.oreId}
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[10px] font-bold tabular-nums ${
                              enough
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                : 'bg-rose-50 border-rose-200 text-rose-700'
                            }`}
                          >
                            <img
                              src={getOreThumbUrl(req.oreId)}
                              alt={ore.name}
                              className="w-3 h-3 object-contain [image-rendering:pixelated] shrink-0"
                            />
                            {have}/{req.qty}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {hoaThanLevel === 0 ? (
                    <div className="w-full min-h-[34px] px-2 py-1.5 rounded-xl bg-stone-100 text-stone-500 text-[10px] sm:text-[11px] font-bold flex items-center justify-center gap-1">
                      <Lock className="w-3 h-3 shrink-0" />
                      <span>Cần Cấp 1</span>
                    </div>
                  ) : hoaThanLevel === 1 ? (
                    <button
                      type="button"
                      disabled={!canUpgradeLv2}
                      onClick={handleUpgradeLv2}
                      className={`w-full min-h-[34px] px-2 py-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold transition-transform active:scale-95 ${
                        canUpgradeLv2
                          ? 'bg-red-700 hover:bg-red-800 text-white shadow-sm'
                          : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                      }`}
                    >
                      Nâng Cấp 2
                    </button>
                  ) : (
                    <div className="w-full min-h-[34px] px-2 py-1.5 rounded-xl bg-red-100 text-red-800 text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1">
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>Đã thức tỉnh</span>
                    </div>
                  )}
                </div>

                {/* Tier 3: Supreme */}
                <div
                  className={`rounded-2xl border-2 p-2 sm:p-3 flex flex-col justify-between gap-2 ${
                    hoaThanLevel >= 3
                      ? 'border-amber-500 bg-gradient-to-b from-amber-50 via-rose-50/70 to-red-50'
                      : canUpgradeLv3
                        ? 'border-amber-500 bg-white shadow-sm'
                        : 'border-stone-200 bg-white'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-1">
                      <span className="px-1.5 py-0.5 rounded-md bg-gradient-to-r from-red-800 to-amber-600 text-white text-[10px] sm:text-[11px] font-black">
                        Cấp 3
                      </span>
                      <button
                        type="button"
                        aria-label="Xem chi tiết Cấp 3"
                        onClick={() => toggleInfo(3)}
                        className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                          infoTier === 3
                            ? 'bg-amber-500 border-amber-600 text-white'
                            : 'bg-stone-100 hover:bg-amber-100 border-stone-300 text-stone-700'
                        }`}
                      >
                        <Info className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-b from-[#450A0A] to-[#7F1D1D] border border-amber-400 flex items-center justify-center p-1 shrink-0">
                        <img
                          src={scepterLv3Thumb}
                          alt={tier3.label}
                          className="w-full h-full object-contain [image-rendering:pixelated]"
                        />
                      </div>
                      <div className="text-[11px] sm:text-xs font-extrabold text-stone-900 leading-tight">
                        {tier3.label}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      <span
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[10px] font-bold tabular-nums ${
                          coins >= tier3.coins
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-rose-50 border-rose-200 text-rose-700'
                        }`}
                      >
                        <Coins className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                        {tier3.coins.toLocaleString()}
                      </span>
                      {tier3.ingredients.map((req) => {
                        const ore = ORE_BY_ID[req.oreId];
                        const have = oreInventory[req.oreId] ?? 0;
                        const enough = have >= req.qty;
                        return (
                          <span
                            key={req.oreId}
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[10px] font-bold tabular-nums ${
                              enough
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                : 'bg-rose-50 border-rose-200 text-rose-700'
                            }`}
                          >
                            <img
                              src={getOreThumbUrl(req.oreId)}
                              alt={ore.name}
                              className="w-3 h-3 object-contain [image-rendering:pixelated] shrink-0"
                            />
                            {have}/{req.qty}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {hoaThanLevel < 2 ? (
                    <div className="w-full min-h-[34px] px-2 py-1.5 rounded-xl bg-stone-100 text-stone-500 text-[10px] sm:text-[11px] font-bold flex items-center justify-center gap-1">
                      <Lock className="w-3 h-3 shrink-0" />
                      <span>Cần Cấp 2</span>
                    </div>
                  ) : hoaThanLevel === 2 ? (
                    <button
                      type="button"
                      disabled={!canUpgradeLv3}
                      onClick={handleUpgradeLv3}
                      className={`w-full min-h-[34px] px-2 py-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold transition-transform active:scale-95 ${
                        canUpgradeLv3
                          ? 'bg-gradient-to-r from-red-700 to-amber-600 hover:from-red-800 hover:to-amber-700 text-white shadow-sm'
                          : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                      }`}
                    >
                      Nâng Cấp 3
                    </button>
                  ) : (
                    <div className="w-full min-h-[34px] px-2 py-1.5 rounded-xl bg-amber-100 text-amber-900 text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1">
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>Đã tối thượng</span>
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

