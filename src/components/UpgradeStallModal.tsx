import React, { useState } from 'react';
import {
  Check,
  Clock,
  Coins,
  Flame,
  Info,
  Lock,
  Sparkles,
  Sun,
  Wand2,
  X,
} from 'lucide-react';
import { ORE_BY_ID, OreInventoryMap } from '../data/miningCatalog';
import {
  canAffordUpgradeTier,
  getUpgradeItemMeta,
  SEASONAL_UPGRADE_ITEMS,
  UpgradeItemId,
  UpgradeLevel,
} from '../data/upgradeCatalog';
import {
  getOreThumbUrl,
  getUpgradeItemThumbUrl,
} from '../engine/mineralSpriteRenderer';

interface UpgradeStallModalProps {
  coins: number;
  oreInventory: OreInventoryMap;
  hoaThanLevel: UpgradeLevel;
  ritaEscanorLevel: UpgradeLevel;
  equippedUpgradeId: UpgradeItemId | null;
  onBuyHoaThanLevel1: () => void;
  onUpgradeHoaThanLevel2: () => void;
  onUpgradeHoaThanLevel3: () => void;
  onBuyRitaEscanorLevel1: () => void;
  onUpgradeRitaEscanorLevel2: () => void;
  onUpgradeRitaEscanorLevel3: () => void;
  onToggleEquipItem: (itemId: UpgradeItemId) => void;
  onClose: () => void;
}

export const UpgradeStallModal: React.FC<UpgradeStallModalProps> = ({
  coins,
  oreInventory,
  hoaThanLevel,
  ritaEscanorLevel,
  equippedUpgradeId,
  onBuyHoaThanLevel1,
  onUpgradeHoaThanLevel2,
  onUpgradeHoaThanLevel3,
  onBuyRitaEscanorLevel1,
  onUpgradeRitaEscanorLevel2,
  onUpgradeRitaEscanorLevel3,
  onToggleEquipItem,
  onClose,
}) => {
  const [notice, setNotice] = useState<string | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<UpgradeItemId | null>(null);
  const [infoTier, setInfoTier] = useState<1 | 2 | 3 | null>(null);

  const getItemLevel = (id: UpgradeItemId): UpgradeLevel =>
    id === 'rita_escanor_axe' ? ritaEscanorLevel : hoaThanLevel;

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((cur) => (cur === msg ? null : cur));
    }, 2800);
  };

  const toggleInfo = (lv: 1 | 2 | 3) => {
    setInfoTier((cur) => (cur === lv ? null : lv));
  };

  const activeMeta = selectedItemId ? getUpgradeItemMeta(selectedItemId) : null;
  const activeLevel: UpgradeLevel = selectedItemId ? getItemLevel(selectedItemId) : 0;
  const isSelectedEquipped =
    selectedItemId !== null &&
    equippedUpgradeId === selectedItemId &&
    activeLevel > 0;

  const activePreviewLv: 1 | 2 | 3 =
    activeLevel >= 3 ? 3 : activeLevel === 2 ? 2 : 1;

  const activeInfoSpec =
    activeMeta && infoTier
      ? activeMeta.tiers.find((t) => t.level === infoTier) ?? null
      : null;

  const handleActionForTier = (itemId: UpgradeItemId, level: 1 | 2 | 3) => {
    const meta = getUpgradeItemMeta(itemId);
    const tier = meta.tiers.find((t) => t.level === level);
    if (!tier || tier.comingSoon) return;
    if (!canAffordUpgradeTier(tier, coins, oreInventory)) return;

    if (itemId === 'rita_escanor_axe') {
      if (level === 1 && ritaEscanorLevel === 0) {
        onBuyRitaEscanorLevel1();
        showNotice(
          'Đã sở hữu Rìu Rita Escanor (Cấp 1 · Base)! Đã lưu vào V.Phẩm Nâng cấp.'
        );
      } else if (level === 2 && ritaEscanorLevel === 1) {
        onUpgradeRitaEscanorLevel2();
        showNotice(
          'Nâng cấp vĩnh viễn thành công lên Rìu Rita Cấp 2 · Mặt Trời Khổng Lồ!'
        );
      } else if (level === 3 && ritaEscanorLevel === 2) {
        onUpgradeRitaEscanorLevel3();
        showNotice(
          'Đột phá tối thượng! Rìu Rita Escanor đã lên Cấp 3 · Trảm Liệt Địa Cầu!'
        );
      }
      return;
    }

    if (level === 1 && hoaThanLevel === 0) {
      onBuyHoaThanLevel1();
      showNotice(
        'Đã sở hữu Quyền trượng Hỏa Thần (Cấp 1)! Đã lưu vào V.Phẩm Nâng cấp.'
      );
    } else if (level === 2 && hoaThanLevel === 1) {
      onUpgradeHoaThanLevel2();
      showNotice(
        'Nâng cấp vĩnh viễn thành công lên Cấp 2 · Hỏa Thần Thức Tỉnh!'
      );
    } else if (level === 3 && hoaThanLevel === 2) {
      onUpgradeHoaThanLevel3();
      showNotice('Đột phá tối thượng! Quyền trượng Hỏa Thần đã lên Cấp 3!');
    }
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
                Season 1 &amp; Season 2 · Lô số 5 Thị Trấn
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

          {!activeMeta ? (
            /* Step 1: Seasonal Relic Showcase List (Season 2 + Season 1) */
            <div className="space-y-3">
              {SEASONAL_UPGRADE_ITEMS.map((item) => {
                const itemLv = getItemLevel(item.id);
                const isEquipped =
                  equippedUpgradeId === item.id && itemLv > 0;
                const previewLv: 1 | 2 | 3 =
                  itemLv >= 3 ? 3 : itemLv === 2 ? 2 : 1;
                const thumb = getUpgradeItemThumbUrl(item.id, previewLv);
                const isSeason2 = item.seasonNumber === 2;

                return (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setSelectedItemId(item.id);
                      setInfoTier(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedItemId(item.id);
                        setInfoTier(null);
                      }
                    }}
                    className={`group cursor-pointer rounded-2xl border-2 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4 shadow-sm hover:shadow-md transition-all ${
                      isSeason2
                        ? 'border-amber-400 hover:border-amber-500 bg-gradient-to-br from-amber-50 via-[#FFFDF7] to-yellow-50'
                        : 'border-red-300 hover:border-red-500 bg-gradient-to-br from-rose-50 via-[#FFFBF4] to-amber-50'
                    }`}
                  >
                    <div
                      className={`w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-2xl border-2 border-amber-400/85 flex items-center justify-center p-2 shadow-inner relative ${
                        isSeason2
                          ? 'bg-gradient-to-b from-[#451A03] to-[#92400E]'
                          : 'bg-gradient-to-b from-[#450A0A] to-[#7F1D1D]'
                      }`}
                    >
                      <img
                        src={thumb}
                        alt={item.name}
                        className="w-full h-full object-contain [image-rendering:pixelated] group-hover:scale-105 transition-transform"
                      />
                      {itemLv > 0 && (
                        <span className="absolute -bottom-2 px-2 py-0.5 rounded-lg bg-amber-400 border border-stone-900 text-stone-950 text-[10px] font-black shadow">
                          Lv.{itemLv}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 text-center sm:text-left space-y-1.5">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-lg text-white text-[10px] font-black uppercase tracking-wide ${
                            isSeason2 ? 'bg-amber-600' : 'bg-red-700'
                          }`}
                        >
                          Season {item.seasonNumber}
                        </span>
                        {isSeason2 && (
                          <span className="px-2 py-0.5 rounded-lg bg-yellow-400 text-stone-950 border border-amber-600/40 text-[10px] font-black uppercase">
                            Mới
                          </span>
                        )}
                        <h3 className="text-base sm:text-lg font-black text-stone-900">
                          {item.name}
                        </h3>
                        {itemLv === 0 ? (
                          <span className="px-2 py-0.5 rounded-lg bg-stone-200 text-stone-700 text-[11px] font-extrabold">
                            Chưa sở hữu
                          </span>
                        ) : itemLv === 1 ? (
                          <span className="px-2 py-0.5 rounded-lg bg-orange-100 text-orange-800 border border-orange-300 text-[11px] font-extrabold">
                            Cấp 1 (Base)
                          </span>
                        ) : itemLv === 2 ? (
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
                        {item.subtitle}
                      </p>

                      <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <span
                          className={`min-h-[38px] px-4 py-1.5 rounded-xl text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 shadow-sm transition-colors ${
                            isSeason2
                              ? 'bg-amber-600 group-hover:bg-amber-700'
                              : 'bg-red-700 group-hover:bg-red-800'
                          }`}
                        >
                          {isSeason2 ? (
                            <Sun className="w-4 h-4 text-yellow-200" />
                          ) : (
                            <Flame className="w-4 h-4 text-amber-300" />
                          )}
                          <span>Bấm vào để xem các cấp &amp; nâng cấp</span>
                        </span>

                        {itemLv > 0 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleEquipItem(item.id);
                            }}
                            className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 transition-transform active:scale-95 ${
                              isEquipped
                                ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm'
                                : 'bg-stone-800 hover:bg-stone-900 text-white shadow-sm'
                            }`}
                          >
                            <Wand2 className="w-4 h-4" />
                            <span>
                              {isEquipped
                                ? 'Đang trang bị (Cất)'
                                : 'Trang bị lên tay'}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Step 2: Compact Single-Row 3-Tier View */
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl border border-amber-200 px-3 py-2 shadow-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedItemId(null);
                      setInfoTier(null);
                    }}
                    className="min-h-[34px] px-2.5 py-1 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-extrabold transition-colors shrink-0"
                  >
                    ← Quay lại
                  </button>
                  <img
                    src={getUpgradeItemThumbUrl(activeMeta.id, activePreviewLv)}
                    alt={activeMeta.name}
                    className="w-6 h-6 object-contain [image-rendering:pixelated] shrink-0"
                  />
                  <span className="px-1.5 py-0.5 rounded-md bg-stone-800 text-white text-[10px] font-black uppercase shrink-0">
                    S{activeMeta.seasonNumber}
                  </span>
                  <span className="text-xs sm:text-sm font-black text-stone-900 truncate">
                    {activeMeta.name}
                  </span>
                </div>

                {activeLevel > 0 && (
                  <button
                    type="button"
                    onClick={() => onToggleEquipItem(activeMeta.id)}
                    className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-transform active:scale-95 ${
                      isSelectedEquipped
                        ? 'bg-amber-500 hover:bg-amber-600 text-white'
                        : 'bg-red-700 hover:bg-red-800 text-white'
                    }`}
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>
                      {isSelectedEquipped
                        ? 'Đang trang bị (Cất)'
                        : 'Trang bị lên tay'}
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
                      <span>
                        {activeInfoSpec.comingSoon
                          ? `Thông tin ${activeInfoSpec.label}:`
                          : `Mở khóa ở ${activeInfoSpec.label}:`}
                      </span>
                    </div>
                    <ul className="space-y-0.5 text-[11px] font-medium text-stone-800">
                      {activeInfoSpec.highlights.map((eff) => (
                        <li key={eff} className="flex items-start gap-1.5">
                          <span className="text-amber-600 font-black">•</span>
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
                {activeMeta.tiers.map((tier) => {
                  const isOwned = !tier.comingSoon && activeLevel >= tier.level;
                  const isPrevUnlocked = activeLevel >= tier.level - 1;
                  const canCraft =
                    !tier.comingSoon &&
                    activeLevel === tier.level - 1 &&
                    canAffordUpgradeTier(tier, coins, oreInventory);
                  const thumb = getUpgradeItemThumbUrl(activeMeta.id, tier.level);

                  const badgeBg =
                    tier.level === 1
                      ? 'bg-orange-600'
                      : tier.level === 2
                        ? 'bg-red-700'
                        : 'bg-gradient-to-r from-red-800 to-amber-600';

                  const iconBg =
                    activeMeta.id === 'rita_escanor_axe'
                      ? 'bg-gradient-to-b from-[#451A03] to-[#92400E] border-amber-400'
                      : tier.level === 1
                        ? 'bg-[#FAF1E2] border-amber-200'
                        : tier.level === 2
                          ? 'bg-[#450A0A] border-amber-400'
                          : 'bg-gradient-to-b from-[#450A0A] to-[#7F1D1D] border-amber-400';

                  if (tier.comingSoon) {
                    return (
                      <div
                        key={tier.level}
                        className="rounded-2xl border-2 border-stone-300 bg-gradient-to-b from-stone-100 to-amber-50/50 p-2 sm:p-3 flex flex-col justify-between gap-2"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-1">
                            <span className="px-1.5 py-0.5 rounded-md bg-stone-700 text-amber-200 text-[10px] sm:text-[11px] font-black">
                              Cấp {tier.level}
                            </span>
                            <button
                              type="button"
                              aria-label={`Xem chi tiết Cấp ${tier.level}`}
                              onClick={() => toggleInfo(tier.level)}
                              className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                                infoTier === tier.level
                                  ? 'bg-amber-500 border-amber-600 text-white'
                                  : 'bg-white hover:bg-amber-100 border-stone-300 text-stone-700'
                              }`}
                            >
                              <Info className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <div
                              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center p-1 shrink-0 relative overflow-hidden ${iconBg}`}
                            >
                              <img
                                src={thumb}
                                alt={tier.label}
                                className="w-full h-full object-contain [image-rendering:pixelated] opacity-40 blur-[0.5px]"
                              />
                              <Lock className="w-3.5 h-3.5 text-amber-200 absolute" />
                            </div>
                            <div className="text-[11px] sm:text-xs font-extrabold text-stone-800 leading-tight">
                              {tier.label}
                            </div>
                          </div>

                          <div className="rounded-lg bg-stone-200/75 border border-stone-300 px-2 py-1.5 text-[10px] font-bold text-stone-600 text-center">
                            Sắp ra mắt
                          </div>
                        </div>

                        <div className="w-full min-h-[34px] px-2 py-1.5 rounded-xl bg-stone-200 text-stone-600 text-[10px] sm:text-xs font-black flex items-center justify-center gap-1 cursor-not-allowed">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>Coming Soon</span>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={tier.level}
                      className={`rounded-2xl border-2 p-2 sm:p-3 flex flex-col justify-between gap-2 ${
                        isOwned
                          ? tier.level === 3
                            ? 'border-amber-500 bg-gradient-to-b from-amber-50 via-rose-50/70 to-red-50'
                            : tier.level === 2
                              ? 'border-red-400 bg-gradient-to-b from-red-50/70 to-amber-50/60'
                              : 'border-emerald-300 bg-emerald-50/60'
                          : canCraft
                            ? 'border-amber-400 bg-white shadow-sm'
                            : 'border-stone-200 bg-white'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`px-1.5 py-0.5 rounded-md text-white text-[10px] sm:text-[11px] font-black ${badgeBg}`}
                          >
                            Cấp {tier.level}
                          </span>
                          <button
                            type="button"
                            aria-label={`Xem chi tiết Cấp ${tier.level}`}
                            onClick={() => toggleInfo(tier.level)}
                            className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                              infoTier === tier.level
                                ? 'bg-amber-500 border-amber-600 text-white'
                                : 'bg-stone-100 hover:bg-amber-100 border-stone-300 text-stone-700'
                            }`}
                          >
                            <Info className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <div
                            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center p-1 shrink-0 ${iconBg}`}
                          >
                            <img
                              src={thumb}
                              alt={tier.label}
                              className="w-full h-full object-contain [image-rendering:pixelated]"
                            />
                          </div>
                          <div className="text-[11px] sm:text-xs font-extrabold text-stone-900 leading-tight">
                            {tier.label}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1">
                          <span
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[10px] font-bold tabular-nums ${
                              coins >= tier.coins
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                : 'bg-rose-50 border-rose-200 text-rose-700'
                            }`}
                          >
                            <Coins className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                            {tier.coins.toLocaleString()}
                          </span>
                          {tier.ingredients.map((req) => {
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

                      {!isPrevUnlocked ? (
                        <div className="w-full min-h-[34px] px-2 py-1.5 rounded-xl bg-stone-100 text-stone-500 text-[10px] sm:text-[11px] font-bold flex items-center justify-center gap-1">
                          <Lock className="w-3 h-3 shrink-0" />
                          <span>Cần Cấp {tier.level - 1}</span>
                        </div>
                      ) : !isOwned ? (
                        <button
                          type="button"
                          disabled={!canCraft}
                          onClick={() =>
                            handleActionForTier(activeMeta.id, tier.level)
                          }
                          className={`w-full min-h-[34px] px-2 py-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold transition-transform active:scale-95 ${
                            canCraft
                              ? tier.level === 3
                                ? 'bg-gradient-to-r from-red-700 to-amber-600 hover:from-red-800 hover:to-amber-700 text-white shadow-sm'
                                : tier.level === 2
                                  ? 'bg-red-700 hover:bg-red-800 text-white shadow-sm'
                                  : 'bg-orange-600 hover:bg-orange-700 text-white shadow-sm'
                              : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                          }`}
                        >
                          {tier.level === 1
                            ? 'Mua Cấp 1'
                            : `Nâng Cấp ${tier.level}`}
                        </button>
                      ) : (
                        <div
                          className={`w-full min-h-[34px] px-2 py-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1 ${
                            tier.level === 3
                              ? 'bg-amber-100 text-amber-900'
                              : tier.level === 2
                                ? 'bg-red-100 text-red-800'
                                : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {tier.level === 3
                              ? 'Đã tối thượng'
                              : tier.level === 2
                                ? 'Đã thức tỉnh'
                                : 'Đã sở hữu'}
                          </span>
                        </div>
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
  );
};
