import React, { useMemo, useState } from 'react';
import { Backpack, Check, Coins, Move, PackageMinus, X, ArrowDownLeft, ArrowUpRight, Landmark, Sparkles, ArrowUp, Cloud, Flame, Gift, Hand, PartyPopper, ScrollText, Sun } from 'lucide-react';
import { FURNITURE_CATALOG, ACTION_OPTIONS } from '../data/catalog';
import { renderFurnitureThumbDataUrl } from '../engine/furnitureRenderer';
import { FurnitureItemId, CharacterAction } from '../types/avatar';

// ===== MERGED FROM: src/components/BagModal.tsx =====
interface BagModalProps {
  coins: number;
  inventoryCounts: Record<FurnitureItemId, number>;
  placedCounts: Record<FurnitureItemId, number>;
  isEditMode: boolean;
  onToggleEditMode: () => void;
  onPlaceFromBag: (itemId: FurnitureItemId) => void;
  onClose: () => void;
}

export const BagModal: React.FC<BagModalProps> = ({
  coins,
  inventoryCounts,
  placedCounts,
  isEditMode,
  onToggleEditMode,
  onPlaceFromBag,
  onClose,
}) => {
  const ownedItems = FURNITURE_CATALOG.filter(
    (item) => (inventoryCounts[item.id] ?? 0) > 0
  );

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[84dvh] rounded-3xl border-4 border-sky-900 bg-[#F8FBFF] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Bag Header with 4-way Arrow Edit Toggle */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-sky-600 to-indigo-600 text-white border-b-2 border-sky-900">
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center">
              <Backpack className="w-3.5 h-3.5" />
            </div>
            <h2 className="text-[11px] sm:text-xs font-extrabold leading-tight">
              Túi nội thất
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-950/30 text-yellow-200 font-bold text-xs">
              <Coins className="w-3.5 h-3.5 text-yellow-300" />
              <span>{coins} Xu</span>
            </div>

            <button
              type="button"
              aria-label="Chế độ chỉnh sửa phòng"
              title="Chỉnh sửa phòng (Kéo / Đặt / Cất đồ)"
              onClick={onToggleEditMode}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-extrabold text-xs border-2 transition-all active:scale-95 ${
                isEditMode
                  ? 'bg-amber-400 border-amber-800 text-slate-900 shadow-md'
                  : 'bg-white text-sky-900 border-sky-200 hover:bg-amber-100'
              }`}
            >
              <Move className="w-3.5 h-3.5" />
              <span>{isEditMode ? 'Đang sửa' : 'Chỉnh sửa'}</span>
            </button>

            <button
              type="button"
              aria-label="Đóng túi"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 5-6 Items Per Row Owned Grid */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          {ownedItems.length === 0 ? (
            <div className="py-10 text-center text-slate-500">
              <p className="text-sm font-bold">Túi nội thất đang trống.</p>
            </div>
          ) : (
            <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
              {ownedItems.map((item) => {
                const total = inventoryCounts[item.id] ?? 0;
                const placed = placedCounts[item.id] ?? 0;
                const available = Math.max(0, total - placed);

                return (
                  <div
                    key={item.id}
                    title={item.name}
                    className="flex flex-col items-center rounded-2xl border-2 border-slate-200 bg-white p-1.5 shadow-sm"
                  >
                    <div className="w-full aspect-square rounded-xl bg-[#FAF3DC] border border-amber-100 flex items-center justify-center relative overflow-hidden">
                      <img
                        src={renderFurnitureThumbDataUrl(item.id)}
                        alt={item.name}
                        className="pixelated max-w-[84%] max-h-[84%] object-contain"
                      />
                      <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded-md bg-slate-900/80 text-white text-[9px] font-bold">
                        {available}/{total}
                      </span>
                    </div>

                    <p className="mt-1.5 text-[10px] sm:text-[11px] leading-[1.2] font-extrabold text-slate-800 line-clamp-2 min-h-[26px] w-full text-center">
                      {item.name}
                    </p>

                    <button
                      type="button"
                      disabled={available <= 0}
                      onClick={() => onPlaceFromBag(item.id)}
                      className={`mt-1.5 w-full py-1 px-1.5 rounded-xl text-[10px] font-extrabold transition-all active:scale-95 ${
                        available > 0
                          ? 'bg-sky-600 hover:bg-sky-700 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {available > 0 ? 'Đặt' : 'Đã đặt'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface EditModeDockProps {
  inventoryCounts: Record<FurnitureItemId, number>;
  placedCounts: Record<FurnitureItemId, number>;
  selectedItemName: string | null;
  onPlaceFromBag: (itemId: FurnitureItemId) => void;
  onStoreSelected: () => void;
  onOpenFullBag: () => void;
  onExitEditMode: () => void;
}

export const EditModeDock: React.FC<EditModeDockProps> = ({
  inventoryCounts,
  placedCounts,
  selectedItemName,
  onPlaceFromBag,
  onStoreSelected,
  onOpenFullBag,
  onExitEditMode,
}) => {
  const ownedItems = FURNITURE_CATALOG.filter(
    (item) => (inventoryCounts[item.id] ?? 0) > 0
  );

  return (
    <div className="fixed bottom-2 left-2 z-30 max-w-[calc(100vw-6rem)] flex flex-col gap-1.5">
      {/* Selected Placed Item Action Bar */}
      {selectedItemName && (
        <div className="self-start flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-900/90 text-white border border-slate-700 shadow-lg">
          <span className="text-[11px] font-bold text-amber-300">
            {selectedItemName}
          </span>
          <button
            type="button"
            onClick={onStoreSelected}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-[10px] font-extrabold transition-colors"
          >
            <PackageMinus className="w-3 h-3" />
            <span>Cất vào túi</span>
          </button>
        </div>
      )}

      {/* Compact Quick-Place Edit Tray */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-white/95 border border-amber-700 shadow-xl overflow-x-auto">
        <button
          type="button"
          onClick={onOpenFullBag}
          title="Mở túi đầy đủ"
          className="px-2 py-1.5 rounded-lg bg-sky-100 hover:bg-sky-200 text-sky-900 text-[11px] font-extrabold flex items-center gap-1 shrink-0"
        >
          <Backpack className="w-3.5 h-3.5" />
          <span>Túi</span>
        </button>

        {ownedItems.map((item) => {
          const total = inventoryCounts[item.id] ?? 0;
          const placed = placedCounts[item.id] ?? 0;
          const available = Math.max(0, total - placed);
          return (
            <button
              key={item.id}
              type="button"
              disabled={available <= 0}
              onClick={() => onPlaceFromBag(item.id)}
              title={`${item.name} (Còn ${available})`}
              className={`relative w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 transition-transform active:scale-95 ${
                available > 0
                  ? 'bg-[#FAF3DC] border-amber-400 hover:border-amber-600'
                  : 'bg-slate-100 border-slate-200 opacity-45 cursor-not-allowed'
              }`}
            >
              <img
                src={renderFurnitureThumbDataUrl(item.id)}
                alt={item.name}
                className="pixelated max-w-[26px] max-h-[26px] object-contain"
              />
              <span className="absolute -top-1 -right-1 min-w-[14px] h-[14px] px-0.5 rounded-full bg-slate-900 text-white text-[9px] font-bold flex items-center justify-center">
                {available}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onExitEditMode}
          className="px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-extrabold flex items-center gap-1 shrink-0 shadow-sm"
        >
          <Check className="w-3.5 h-3.5" />
          <span>Xong</span>
        </button>
      </div>
    </div>
  );
};

// ===== MERGED FROM: src/components/BankModal.tsx =====
export const BANK_DAILY_RATE = 0.015; // 1.5% / ngày
export const BANK_MAX_PRINCIPAL_FOR_INTEREST = 10_000; // Trần tiền gốc được hưởng lãi
export const BANK_MAX_DAILY_INTEREST = 150; // Trần lãi mỗi ngày (10,000 * 1.5% = 150 Xu)
export const BANK_MAX_OFFLINE_DAYS = 7; // Chốt lãi tối đa 7 ngày khi quay lại

export interface BankTxRecord {
  id: string;
  kind: 'deposit' | 'withdraw' | 'interest';
  amount: number;
  dateLabel: string;
}

export interface BankState {
  deposited: number; // Xu đang gửi
  pendingInterest: number; // Lãi đã sinh chờ nhận
  lastInterestDate: string; // YYYY-MM-DD
  totalInterestEarned: number;
  history: BankTxRecord[];
}

export function getBankTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getBankDateLabel(dateKey = getBankTodayKey()): string {
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}/${parts[1]}`;
}

export const DEFAULT_BANK_STATE: BankState = {
  deposited: 0,
  pendingInterest: 0,
  lastInterestDate: '',
  totalInterestEarned: 0,
  history: [],
};

function daysBetweenDateKeys(a: string, b: string): number {
  if (!a || !b) return 0;
  const da = Date.parse(`${a}T00:00:00`);
  const db = Date.parse(`${b}T00:00:00`);
  if (!Number.isFinite(da) || !Number.isFinite(db)) return 0;
  return Math.max(0, Math.floor((db - da) / 86_400_000));
}

export function estimateDailyInterest(deposited: number): number {
  if (deposited <= 0) return 0;
  const eligible = Math.min(BANK_MAX_PRINCIPAL_FOR_INTEREST, Math.floor(deposited));
  return Math.min(BANK_MAX_DAILY_INTEREST, Math.floor(eligible * BANK_DAILY_RATE));
}

/**
 * Safely settles elapsed daily interest up to BANK_MAX_OFFLINE_DAYS.
 */
export function settleBankInterest(state: BankState): BankState {
  const today = getBankTodayKey();
  if (!state.lastInterestDate) {
    return { ...state, lastInterestDate: today };
  }
  const elapsed = daysBetweenDateKeys(state.lastInterestDate, today);
  if (elapsed <= 0) return state;

  const days = Math.min(BANK_MAX_OFFLINE_DAYS, elapsed);
  const daily = estimateDailyInterest(state.deposited);
  const gained = daily * days;

  if (gained <= 0) {
    return { ...state, lastInterestDate: today };
  }

  return {
    ...state,
    pendingInterest: state.pendingInterest + gained,
    lastInterestDate: today,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function parseSavedBankState(parsed: any): BankState {
  if (!parsed || typeof parsed !== 'object') {
    return settleBankInterest({ ...DEFAULT_BANK_STATE });
  }
  const deposited =
    typeof parsed.deposited === 'number' && Number.isFinite(parsed.deposited)
      ? Math.max(0, Math.floor(parsed.deposited))
      : 0;
  const pendingInterest =
    typeof parsed.pendingInterest === 'number' && Number.isFinite(parsed.pendingInterest)
      ? Math.max(0, Math.floor(parsed.pendingInterest))
      : 0;
  const totalInterestEarned =
    typeof parsed.totalInterestEarned === 'number' &&
    Number.isFinite(parsed.totalInterestEarned)
      ? Math.max(0, Math.floor(parsed.totalInterestEarned))
      : 0;
  const lastInterestDate =
    typeof parsed.lastInterestDate === 'string' ? parsed.lastInterestDate : '';
  const history: BankTxRecord[] = Array.isArray(parsed.history)
    ? parsed.history
        .filter(
          (r: unknown): r is BankTxRecord =>
            Boolean(r) &&
            typeof r === 'object' &&
            typeof (r as BankTxRecord).amount === 'number' &&
            ((r as BankTxRecord).kind === 'deposit' ||
              (r as BankTxRecord).kind === 'withdraw' ||
              (r as BankTxRecord).kind === 'interest')
        )
        .slice(0, 6)
    : [];

  return settleBankInterest({
    deposited,
    pendingInterest,
    lastInterestDate,
    totalInterestEarned,
    history,
  });
}

interface BankModalProps {
  coins: number;
  bankState: BankState;
  onDeposit: (amount: number) => void;
  onWithdraw: (amount: number) => void;
  onClaimInterest: () => void;
  onClose: () => void;
}

export const BankModal: React.FC<BankModalProps> = ({
  coins,
  bankState,
  onDeposit,
  onWithdraw,
  onClaimInterest,
  onClose,
}) => {
  const [mode, setMode] = useState<'deposit' | 'withdraw'>('deposit');
  const [amountRaw, setAmountRaw] = useState<string>('');
  const [notice, setNotice] = useState<string | null>(null);

  const maxAvailable = mode === 'deposit' ? coins : bankState.deposited;
  const parsedAmount = Math.max(0, Math.floor(Number(amountRaw) || 0));
  const clampedAmount = Math.min(maxAvailable, parsedAmount);
  const tomorrowInterest = useMemo(
    () => estimateDailyInterest(bankState.deposited),
    [bankState.deposited]
  );

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((cur) => (cur === msg ? null : cur));
    }, 2200);
  };

  const applyFraction = (fraction: number) => {
    const val = Math.floor(maxAvailable * fraction);
    setAmountRaw(val > 0 ? String(val) : '');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (clampedAmount <= 0) return;
    if (mode === 'deposit') {
      onDeposit(clampedAmount);
      showNotice(`Đã gửi +${clampedAmount.toLocaleString()} Xu`);
    } else {
      onWithdraw(clampedAmount);
      showNotice(`Đã rút ${clampedAmount.toLocaleString()} Xu`);
    }
    setAmountRaw('');
  };

  const handleClaim = () => {
    if (bankState.pendingInterest <= 0) return;
    const gain = bankState.pendingInterest;
    onClaimInterest();
    showNotice(`Đã nhận lãi +${gain.toLocaleString()} Xu`);
  };

  const visibleHistory = bankState.history.slice(0, 4);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 backdrop-blur-[2px] p-3"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] rounded-2xl border border-zinc-200/90 bg-[#F6F6F4] text-zinc-900 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Minimal Neutral Header Strip (no oversized headline) */}
        <div className="px-3 py-1.5 bg-white border-b border-zinc-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-zinc-800">
            <div className="w-6 h-6 rounded-lg bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-700">
              <Landmark className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-bold tracking-wide text-zinc-700">
              Ngân hàng · Tiết kiệm
            </span>
          </div>
          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="w-6 h-6 rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 flex items-center justify-center transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Single-Panel Compact Content */}
        <div className="p-3.5 space-y-3">
          {/* Account Summary Row */}
          <div className="rounded-xl border border-zinc-200 bg-white p-3 grid grid-cols-2 gap-3">
            <div>
              <div className="text-[11px] font-medium text-zinc-500">
                Tiền gửi
              </div>
              <div className="mt-0.5 text-xl font-bold tracking-tight text-zinc-900 tabular-nums">
                {bankState.deposited.toLocaleString()}
                <span className="ml-1 text-xs font-semibold text-zinc-400">Xu</span>
              </div>
            </div>

            <div className="border-l border-zinc-100 pl-3">
              <div className="text-[11px] font-medium text-zinc-500">
                Ví tiền mặt
              </div>
              <div className="mt-0.5 text-xl font-bold tracking-tight text-zinc-700 tabular-nums">
                {coins.toLocaleString()}
                <span className="ml-1 text-xs font-semibold text-zinc-400">Xu</span>
              </div>
            </div>

            {/* Accrued Interest Row */}
            <div className="col-span-2 pt-2.5 border-t border-zinc-100 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-zinc-500">
                  Lãi chờ nhận ·{' '}
                  <span className="text-emerald-700 font-semibold tabular-nums">
                    +{(BANK_DAILY_RATE * 100).toFixed(1)}%/ngày
                  </span>
                </div>
                <div className="mt-0.5 flex items-baseline gap-2 tabular-nums">
                  <span className="text-sm font-bold text-emerald-700">
                    +{bankState.pendingInterest.toLocaleString()} Xu
                  </span>
                  <span className="text-[11px] text-zinc-400">
                    Dự kiến +{tomorrowInterest} Xu/ngày
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={bankState.pendingInterest <= 0}
                onClick={handleClaim}
                className={`h-8 px-3 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap transition-colors shrink-0 ${
                  bankState.pendingInterest > 0
                    ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                    : 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                <span>Nhận lãi</span>
              </button>
            </div>
          </div>

          {/* Deposit / Withdraw Form */}
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-zinc-200 bg-white p-3 space-y-2.5"
          >
            <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-zinc-100">
              <button
                type="button"
                onClick={() => {
                  setMode('deposit');
                  setAmountRaw('');
                }}
                className={`h-8 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
                  mode === 'deposit'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-800'
                }`}
              >
                <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-700" />
                <span>Gửi tiền</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('withdraw');
                  setAmountRaw('');
                }}
                className={`h-8 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
                  mode === 'withdraw'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-800'
                }`}
              >
                <ArrowUpRight className="w-3.5 h-3.5 text-zinc-600" />
                <span>Rút tiền</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="number"
                  min={0}
                  max={maxAvailable}
                  inputMode="numeric"
                  placeholder={`Tối đa ${maxAvailable.toLocaleString()}`}
                  value={amountRaw}
                  onChange={(e) => setAmountRaw(e.target.value)}
                  className="w-full h-9 pl-3 pr-9 rounded-lg border border-zinc-200 bg-zinc-50 focus:bg-white focus:border-zinc-400 focus:outline-none text-sm font-semibold text-zinc-900 tabular-nums"
                />
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-zinc-400">
                  Xu
                </span>
              </div>

              <button
                type="submit"
                disabled={clampedAmount <= 0}
                className={`h-9 px-4 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                  clampedAmount > 0
                    ? mode === 'deposit'
                      ? 'bg-zinc-900 hover:bg-zinc-800 text-white'
                      : 'bg-zinc-800 hover:bg-zinc-700 text-white'
                    : 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
                }`}
              >
                {mode === 'deposit' ? 'Gửi vào' : 'Rút ra'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1">
                {[
                  { label: '25%', f: 0.25 },
                  { label: '50%', f: 0.5 },
                  { label: 'Tối đa', f: 1 },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    disabled={maxAvailable <= 0}
                    onClick={() => applyFraction(opt.f)}
                    className="h-6 px-2 rounded-md border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 disabled:opacity-40 text-[10.5px] font-semibold text-zinc-600 tabular-nums"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <span className="text-[10px] text-zinc-400 tabular-nums">
                Trần lãi: {BANK_MAX_DAILY_INTEREST} Xu/ngày
              </span>
            </div>

            {notice && (
              <div className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1">
                {notice}
              </div>
            )}
          </form>

          {/* Compact Policy & Mini Statement */}
          <div className="rounded-xl border border-zinc-200 bg-white px-3 py-2.5 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-zinc-600">
                Giao dịch gần đây
              </span>
              <span className="text-[10.5px] text-zinc-400 tabular-nums">
                Tổng lời: +{bankState.totalInterestEarned.toLocaleString()} Xu
              </span>
            </div>

            {visibleHistory.length === 0 ? (
              <div className="py-1.5 text-[11px] text-zinc-400 text-center">
                Chưa có giao dịch nào.
              </div>
            ) : (
              <div className="divide-y divide-zinc-100">
                {visibleHistory.map((tx) => (
                  <div
                    key={tx.id}
                    className="py-1 flex items-center justify-between text-[11px] tabular-nums"
                  >
                    <span className="text-zinc-600 font-medium">
                      {tx.kind === 'deposit'
                        ? 'Gửi tiết kiệm'
                        : tx.kind === 'withdraw'
                          ? 'Rút về ví'
                          : 'Tiền lãi ngày'}
                      <span className="ml-1.5 text-[10px] text-zinc-400">
                        {tx.dateLabel}
                      </span>
                    </span>
                    <span
                      className={`font-bold ${
                        tx.kind === 'withdraw'
                          ? 'text-zinc-700'
                          : 'text-emerald-700'
                      }`}
                    >
                      {tx.kind === 'withdraw' ? '-' : '+'}
                      {tx.amount.toLocaleString()} Xu
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ===== MERGED FROM: src/components/ActionMenu.tsx =====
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
  showGiftRain?: boolean;
  onGiftRainClick?: () => void;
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
  showGiftRain = false,
  onGiftRainClick,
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
    (showAkatsuki ? 1 : 0) +
    (showGiftRain ? 1 : 0);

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

          {showGiftRain && (
            <button
              type="button"
              onClick={() => {
                onGiftRainClick?.();
                onClose();
              }}
              className="relative flex flex-col items-center justify-center gap-1 py-2.5 px-1.5 rounded-xl border border-amber-400 bg-gradient-to-b from-sky-100 via-white to-amber-100 text-sky-950 hover:from-sky-200 hover:to-amber-200 text-center transition-transform active:scale-95 shadow-sm"
            >
              <span className="absolute -top-1.5 right-0.5 px-1 rounded bg-gradient-to-r from-amber-500 to-rose-500 text-[7px] font-black text-white leading-tight uppercase">
                Lv 3
              </span>
              <span className="text-sky-600 relative inline-flex items-center justify-center">
                <Gift className="w-5 h-5" />
                <Sparkles className="w-2.5 h-2.5 text-amber-500 absolute -top-1 -right-1.5" />
              </span>
              <span className="text-[10px] font-extrabold leading-tight whitespace-nowrap">
                Mưa quà tặng
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
