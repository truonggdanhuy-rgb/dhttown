import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import {
  PLANT_BY_ID,
  PLANT_CATALOG,
  PlantedCropState,
  PlantId,
} from '../data/plantCatalog';
import { getPlantThumbUrl, warmPlantSprites } from '../engine/plantSpriteRenderer';

export type GardenDragTool =
  | {
      kind: 'seed';
      plantId: PlantId;
      originSlotIndex: number;
      sweepActivated: boolean;
      clientX: number;
      clientY: number;
    }
  | {
      kind: 'sickle';
      originSlotIndex: number;
      sweepActivated: boolean;
      clientX: number;
      clientY: number;
    };

export const SickleSvg: React.FC<{ className?: string }> = ({
  className = 'w-7 h-7',
}) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    {/* Warm wooden handle */}
    <path
      d="M7 29L14 22"
      stroke="#5C3216"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M7 29L14 22"
      stroke="#C68446"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    {/* Brass ferrule */}
    <circle cx="14.5" cy="21.5" r="2.6" fill="#F59E0B" stroke="#78350F" strokeWidth="1.2" />
    {/* Curved Hay Day silver scythe/sickle blade */}
    <path
      d="M15 20C21 21 29 16 28 7C25 11 19 14 14 16L15 20Z"
      fill="#E2E8F0"
      stroke="#1E293B"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M16.5 18.2C21.5 18.5 26.5 14.5 27.2 9.2"
      stroke="#FFFFFF"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
  </svg>
);

interface PlantRadialMenuProps {
  slotIndex: number;
  anchorX: number;
  anchorY: number;
  coins: number;
  plantedCrop: PlantedCropState | null;
  dragTool: GardenDragTool | null;
  onSelectPlantTap: (slotIndex: number, plantId: PlantId) => void;
  onHarvestOrClearTap: (slotIndex: number, isMature: boolean) => void;
  onStartDragTool: (tool: GardenDragTool) => void;
  onOutOfCoins: (neededCoins: number, itemName: string) => void;
  onClose: () => void;
}

export const PlantRadialMenu: React.FC<PlantRadialMenuProps> = ({
  slotIndex,
  anchorX,
  anchorY,
  coins,
  plantedCrop,
  dragTool,
  onSelectPlantTap,
  onHarvestOrClearTap,
  onStartDragTool,
  onOutOfCoins,
  onClose,
}) => {
  const [hoveredPlant, setHoveredPlant] = useState<PlantId | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const dragPressRef = useRef<{
    startX: number;
    startY: number;
    kind: 'seed' | 'sickle';
    plantId?: PlantId;
    promoted: boolean;
  } | null>(null);

  useEffect(() => {
    warmPlantSprites();
  }, []);

  useEffect(() => {
    if (!plantedCrop) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [plantedCrop]);

  // Promote a held press into a live drag-sweep tool once pointer moves > 6px
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const p = dragPressRef.current;
      if (!p || p.promoted) return;
      if (Math.hypot(e.clientX - p.startX, e.clientY - p.startY) > 6) {
        p.promoted = true;
        if (p.kind === 'seed' && p.plantId) {
          onStartDragTool({
            kind: 'seed',
            plantId: p.plantId,
            originSlotIndex: slotIndex,
            sweepActivated: false,
            clientX: e.clientX,
            clientY: e.clientY,
          });
        } else if (p.kind === 'sickle') {
          onStartDragTool({
            kind: 'sickle',
            originSlotIndex: slotIndex,
            sweepActivated: false,
            clientX: e.clientX,
            clientY: e.clientY,
          });
        }
      }
    };

    const onUp = () => {
      const p = dragPressRef.current;
      if (!p) return;
      if (!p.promoted) {
        // Quick tap without dragging -> immediately act on origin pot only
        if (p.kind === 'seed' && p.plantId) {
          onSelectPlantTap(slotIndex, p.plantId);
        } else if (p.kind === 'sickle') {
          onHarvestOrClearTap(slotIndex, true);
        }
      }
      dragPressRef.current = null;
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [slotIndex, onSelectPlantTap, onHarvestOrClearTap, onStartDragTool]);

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 720;

  const flipDown = anchorY < 164;
  const cx = Math.max(158, Math.min(vw - 158, anchorX));
  const cy = flipDown
    ? Math.max(40, Math.min(vh - 168, anchorY))
    : Math.max(164, Math.min(vh - 54, anchorY));

  const fanNodes = useMemo(() => {
    const innerCount = 6;
    const outerCount = PLANT_CATALOG.length - innerCount;
    const rInner = 84;
    const rOuter = 138;

    const nodes: Array<{
      plant: (typeof PLANT_CATALOG)[number];
      x: number;
      y: number;
    }> = [];

    for (let i = 0; i < innerCount; i++) {
      const t = i / (innerCount - 1);
      const deg = flipDown ? 156 - t * 132 : -156 + t * 132;
      const rad = (deg * Math.PI) / 180;
      nodes.push({
        plant: PLANT_CATALOG[i],
        x: cx + Math.cos(rad) * rInner,
        y: cy + Math.sin(rad) * rInner,
      });
    }

    for (let j = 0; j < outerCount; j++) {
      const t = outerCount > 1 ? j / (outerCount - 1) : 0.5;
      const deg = flipDown ? 168 - t * 156 : -168 + t * 156;
      const rad = (deg * Math.PI) / 180;
      nodes.push({
        plant: PLANT_CATALOG[innerCount + j],
        x: cx + Math.cos(rad) * rOuter,
        y: cy + Math.sin(rad) * rOuter,
      });
    }

    return nodes;
  }, [cx, cy, flipDown]);

  // While actively dragging a seed or sickle across the garden, render only the floating tool ghost
  if (dragTool) {
    return (
      <div className="fixed inset-0 z-50 pointer-events-none select-none">
        <div
          className="fixed -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
          style={{ left: dragTool.clientX, top: dragTool.clientY }}
        >
          {dragTool.kind === 'sickle' ? (
            <div
              className={`w-14 h-14 rounded-2xl border-2 shadow-2xl flex items-center justify-center -rotate-12 transition-colors ${
                dragTool.sweepActivated
                  ? 'bg-amber-100/95 border-amber-500'
                  : 'bg-white/90 border-slate-400'
              }`}
            >
              <SickleSvg className="w-10 h-10" />
            </div>
          ) : (
            <div
              className={`w-11 h-11 rounded-2xl border-2 shadow-2xl flex items-center justify-center transition-colors ${
                dragTool.sweepActivated
                  ? 'bg-emerald-50/95 border-emerald-500'
                  : 'bg-white/92 border-slate-400'
              }`}
            >
              <img
                src={getPlantThumbUrl(dragTool.plantId)}
                alt={PLANT_BY_ID[dragTool.plantId].name}
                className="w-8 h-8 object-contain"
              />
            </div>
          )}
          <span
            className={`absolute top-full mt-1.5 px-2 py-0.5 rounded-md text-[10px] font-extrabold whitespace-nowrap shadow ${
              dragTool.sweepActivated
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900/90 text-amber-300'
            }`}
          >
            {dragTool.sweepActivated
              ? dragTool.kind === 'sickle'
                ? 'Kéo gặt'
                : `Kéo rải (-${PLANT_BY_ID[dragTool.plantId].seedPrice} Xu/chậu)`
              : `Chạm chậu #${dragTool.originSlotIndex + 1} trước`}
          </span>
        </div>
      </div>
    );
  }

  // Occupied pot: either Hay Day Sickle (when mature) or Countdown + Remove (when growing)
  if (plantedCrop) {
    const meta = PLANT_BY_ID[plantedCrop.plantId];
    const elapsed = Math.max(0, now - plantedCrop.plantedAt);
    const remainingSec = Math.max(0, Math.ceil((meta.growMs - elapsed) / 1000));
    const isMature = elapsed >= meta.growMs;
    const dy = flipDown ? 64 : -68;
    const panelTop = Math.max(48, Math.min(vh - 48, cy + dy));

    if (isMature) {
      return (
        <div className="fixed inset-0 z-40 touch-none select-none" onClick={onClose}>
          <div
            className="fixed -translate-x-1/2 -translate-y-1/2 flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-slate-900/88 backdrop-blur-md border border-amber-400/50 shadow-2xl text-white"
            style={{ left: cx, top: panelTop }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pr-0.5">
              <p className="text-xs font-extrabold leading-tight">{meta.name}</p>
              <p className="text-[10px] font-semibold text-amber-300">
                Kéo từ chậu #{slotIndex + 1} để gặt
              </p>
            </div>

            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                dragPressRef.current = {
                  startX: e.clientX,
                  startY: e.clientY,
                  kind: 'sickle',
                  promoted: false,
                };
              }}
              title="Bấm để gặt hoặc kéo từ chậu này sang các chậu chín khác"
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-100 to-amber-300 border-2 border-amber-700 shadow-lg flex items-center justify-center cursor-grab active:cursor-grabbing hover:scale-105 active:scale-95 transition-transform touch-none"
            >
              <SickleSvg className="w-8 h-8 pointer-events-none" />
            </button>

            <button
              type="button"
              aria-label="Đóng"
              onClick={onClose}
              className="w-7 h-7 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      );
    }

    const thumb = getPlantThumbUrl(plantedCrop.plantId);
    return (
      <div className="fixed inset-0 z-40 touch-none select-none" onClick={onClose}>
        <div
          className="fixed -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-900/88 backdrop-blur-md border border-white/20 shadow-2xl text-white"
          style={{ left: cx, top: panelTop }}
          onClick={(e) => e.stopPropagation()}
        >
          <img
            src={thumb}
            alt={meta.name}
            className="w-9 h-9 object-contain bg-white/10 rounded-xl p-1"
          />
          <div className="pr-1">
            <p className="text-xs font-extrabold leading-tight">{meta.name}</p>
            <p className="text-[11px] font-semibold text-emerald-300">
              Đang lớn • {remainingSec}s
            </p>
          </div>

          <button
            type="button"
            onClick={() => onHarvestOrClearTap(slotIndex, false)}
            className="px-2.5 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1 bg-rose-500/90 hover:bg-rose-600 text-white active:scale-95 transition-transform"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Nhổ</span>
          </button>

          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="w-7 h-7 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  const activeHoverMeta = hoveredPlant ? PLANT_BY_ID[hoveredPlant] : null;
  const hoverCanAfford = activeHoverMeta ? coins >= activeHoverMeta.seedPrice : true;

  return (
    <div className="fixed inset-0 z-40 touch-none select-none" onClick={onClose}>
      {/* Subtle translucent radial fan backdrop wedge */}
      <svg
        className="fixed inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="fanGlow" cx="50%" cy="50%" r="50%">
            <stop offset="15%" stopColor="rgba(15, 23, 42, 0.08)" />
            <stop offset="72%" stopColor="rgba(15, 23, 42, 0.34)" />
            <stop offset="100%" stopColor="rgba(15, 23, 42, 0.0)" />
          </radialGradient>
        </defs>
        <path
          d={
            flipDown
              ? `M ${cx} ${cy} L ${cx - 142} ${cy + 24} A 144 144 0 0 0 ${cx + 142} ${cy + 24} Z`
              : `M ${cx} ${cy} L ${cx - 142} ${cy - 24} A 144 144 0 0 1 ${cx + 142} ${cy - 24} Z`
          }
          fill="url(#fanGlow)"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.2"
        />
      </svg>

      {/* Center anchor badge + close button */}
      <div
        className="fixed -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1"
        style={{ left: cx, top: cy }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Đóng chọn cây"
          onClick={onClose}
          className="w-8 h-8 rounded-full bg-slate-900/85 hover:bg-slate-800 text-white border-2 border-white/40 shadow-xl flex items-center justify-center backdrop-blur-md transition-transform active:scale-90"
        >
          <X className="w-3.5 h-3.5" />
        </button>

        {activeHoverMeta && (
          <div className="px-2.5 py-1 rounded-xl bg-slate-900/94 text-white text-center whitespace-nowrap shadow-xl border border-white/20">
            <p className="text-[11px] font-extrabold leading-tight">
              {activeHoverMeta.name}{' '}
              <span className={hoverCanAfford ? 'text-amber-300' : 'text-rose-400'}>
                ({activeHoverMeta.seedPrice} Xu)
              </span>
            </p>
            <p className="text-[9px] font-bold text-slate-300 leading-tight">
              {hoverCanAfford
                ? `Chín ${Math.round(activeHoverMeta.growMs / 1000)}s • Bán thô +${activeHoverMeta.sellPrice} Xu`
                : 'Hết xu! Không đủ để gieo hạt này'}
            </p>
          </div>
        )}
      </div>

      {/* Compact Radial Seed Buttons with tiny corner coin price tag */}
      {fanNodes.map(({ plant, x, y }) => {
        const thumb = getPlantThumbUrl(plant.id);
        const isHovered = hoveredPlant === plant.id;
        const canAfford = coins >= plant.seedPrice;

        return (
          <button
            key={plant.id}
            type="button"
            title={`${plant.name} • Hạt ${plant.seedPrice} Xu • Chín ${Math.round(plant.growMs / 1000)}s • Bán thô +${plant.sellPrice} Xu`}
            aria-label={`${plant.name} (${plant.seedPrice} Xu)`}
            onMouseEnter={() => setHoveredPlant(plant.id)}
            onMouseLeave={() => setHoveredPlant(null)}
            onPointerDown={(e) => {
              e.stopPropagation();
              if (!canAfford) {
                onOutOfCoins(plant.seedPrice, `gieo hạt ${plant.name}`);
                return;
              }
              dragPressRef.current = {
                startX: e.clientX,
                startY: e.clientY,
                kind: 'seed',
                plantId: plant.id,
                promoted: false,
              };
            }}
            onClick={(e) => e.stopPropagation()}
            style={{
              left: x,
              top: y,
              background: isHovered
                ? 'radial-gradient(circle at 50% 42%, rgba(255,255,255,0.30), rgba(16, 48, 32, 0.52))'
                : 'radial-gradient(circle at 50% 42%, rgba(255,255,255,0.20), rgba(15, 38, 26, 0.40))',
              borderColor: !canAfford
                ? 'rgba(252, 165, 165, 0.85)'
                : isHovered
                  ? plant.accentHex
                  : 'rgba(255,255,255,0.45)',
            }}
            className={`fixed -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-xl border-[1.5px] backdrop-blur-[3px] shadow-md flex items-center justify-center transition-transform duration-150 touch-none ${
              canAfford
                ? 'cursor-grab active:cursor-grabbing'
                : 'opacity-55 cursor-not-allowed'
            } ${isHovered ? 'scale-115 shadow-xl z-10' : 'hover:scale-108'} active:scale-95`}
          >
            <img
              src={thumb}
              alt={plant.name}
              className="w-9 h-9 object-contain pointer-events-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]"
            />
            <span
              className={`absolute -bottom-1 -right-1 px-1 rounded text-[9px] font-black leading-tight border pointer-events-none tabular-nums ${
                canAfford
                  ? 'bg-amber-300/95 text-amber-950 border-amber-700/70'
                  : 'bg-rose-500 text-white border-rose-800'
              }`}
            >
              {plant.seedPrice}
            </span>
          </button>
        );
      })}
    </div>
  );
};
