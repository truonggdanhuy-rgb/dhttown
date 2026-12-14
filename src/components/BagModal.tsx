import React from 'react';
import { Backpack, Check, Coins, Move, PackageMinus, X } from 'lucide-react';
import { FURNITURE_CATALOG } from '../data/catalog';
import { renderFurnitureThumbDataUrl } from '../engine/furnitureRenderer';
import { FurnitureItemId } from '../types/avatar';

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
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-sky-600 to-indigo-600 text-white border-b-2 border-sky-900">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <Backpack className="w-4 h-4" />
            </div>
            <h2 className="text-sm sm:text-base font-extrabold leading-tight">
              Túi nội thất
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-950/30 text-yellow-200 font-bold text-xs">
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
              <Move className="w-4 h-4" />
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
