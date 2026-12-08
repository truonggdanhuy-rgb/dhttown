import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles, Trash2, X } from 'lucide-react';
import {
  PLANT_BY_ID,
  PLANT_CATALOG,
  PLANT_GROW_MS,
  PlantedCropState,
  PlantId,
} from '../data/plantCatalog';
import { getPlantThumbUrl, warmPlantSprites } from '../engine/plantSpriteRenderer';

interface PlantRadialMenuProps {
  slotIndex: number;
  anchorX: number;
  anchorY: number;
  plantedCrop: PlantedCropState | null;
  onSelectPlant: (slotIndex: number, plantId: PlantId) => void;
  onHarvestOrClear: (slotIndex: number, isMature: boolean) => void;
  onClose: () => void;
}

export const PlantRadialMenu: React.FC<PlantRadialMenuProps> = ({
  slotIndex,
  anchorX,
  anchorY,
  plantedCrop,
  onSelectPlant,
  onHarvestOrClear,
  onClose,
}) => {
  const [hoveredPlant, setHoveredPlant] = useState<PlantId | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    warmPlantSprites();
  }, []);

  useEffect(() => {
    if (!plantedCrop) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [plantedCrop]);

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 720;

  // Flip fan downward if the pot is near the top edge of the screen
  const flipDown = anchorY < 165;
  const cx = Math.max(152, Math.min(vw - 152, anchorX));
  const cy = flipDown
    ? Math.max(36, Math.min(vh - 170, anchorY))
    : Math.max(162, Math.min(vh - 54, anchorY));

  // 2-tier fan layout: 4 inner + 5 outer surrounding the pot cleanly
  const fanNodes = useMemo(() => {
    const innerCount = 4;
    const outerCount = 5;
    const rInner = 74;
    const rOuter = 128;

    const nodes: Array<{
      plant: (typeof PLANT_CATALOG)[number];
      x: number;
      y: number;
    }> = [];

    for (let i = 0; i < innerCount; i++) {
      const t = i / (innerCount - 1);
      const deg = flipDown ? 152 - t * 124 : -152 + t * 124;
      const rad = (deg * Math.PI) / 180;
      nodes.push({
        plant: PLANT_CATALOG[i],
        x: cx + Math.cos(rad) * rInner,
        y: cy + Math.sin(rad) * rInner,
      });
    }

    for (let j = 0; j < outerCount; j++) {
      const t = j / (outerCount - 1);
      const deg = flipDown ? 164 - t * 148 : -164 + t * 148;
      const rad = (deg * Math.PI) / 180;
      nodes.push({
        plant: PLANT_CATALOG[innerCount + j],
        x: cx + Math.cos(rad) * rOuter,
        y: cy + Math.sin(rad) * rOuter,
      });
    }

    return nodes;
  }, [cx, cy, flipDown]);

  if (plantedCrop) {
    const meta = PLANT_BY_ID[plantedCrop.plantId];
    const elapsed = Math.max(0, now - plantedCrop.plantedAt);
    const remainingSec = Math.ceil((PLANT_GROW_MS - elapsed) / 1000);
    const isMature = elapsed >= PLANT_GROW_MS;
    const thumb = getPlantThumbUrl(plantedCrop.plantId);
    const dy = flipDown ? 64 : -68;

    return (
      <div className="fixed inset-0 z-40" onClick={onClose}>
        <div
          className="fixed -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-900/88 backdrop-blur-md border border-white/20 shadow-2xl text-white"
          style={{ left: cx, top: Math.max(48, Math.min(vh - 48, cy + dy)) }}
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
              {isMature ? 'Đã lớn' : `Đang lớn • ${remainingSec}s`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onHarvestOrClear(slotIndex, isMature)}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1 transition-transform active:scale-95 ${
              isMature
                ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                : 'bg-rose-500/90 hover:bg-rose-600 text-white'
            }`}
          >
            {isMature ? (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Thu hoạch</span>
              </>
            ) : (
              <>
                <Trash2 className="w-3.5 h-3.5" />
                <span>Nhổ</span>
              </>
            )}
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

  return (
    <div className="fixed inset-0 z-40" onClick={onClose}>
      {/* Subtle translucent radial fan backdrop wedge */}
      <svg
        className="fixed inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="fanGlow" cx="50%" cy="50%" r="50%">
            <stop offset="15%" stopColor="rgba(15, 23, 42, 0.10)" />
            <stop offset="68%" stopColor="rgba(15, 23, 42, 0.42)" />
            <stop offset="100%" stopColor="rgba(15, 23, 42, 0.0)" />
          </radialGradient>
        </defs>
        <path
          d={
            flipDown
              ? `M ${cx} ${cy} L ${cx - 156} ${cy + 26} A 158 158 0 0 0 ${cx + 156} ${cy + 26} Z`
              : `M ${cx} ${cy} L ${cx - 156} ${cy - 26} A 158 158 0 0 1 ${cx + 156} ${cy - 26} Z`
          }
          fill="url(#fanGlow)"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.5"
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
          className="w-9 h-9 rounded-full bg-slate-900/85 hover:bg-slate-800 text-white border-2 border-white/40 shadow-xl flex items-center justify-center backdrop-blur-md transition-transform active:scale-90"
        >
          <X className="w-4 h-4" />
        </button>

        {activeHoverMeta && (
          <span className="px-2 py-0.5 rounded-lg bg-slate-900/90 text-white text-[11px] font-extrabold whitespace-nowrap shadow-lg border border-white/20">
            {activeHoverMeta.name}
          </span>
        )}
      </div>

      {/* 9 Modern Fan Buttons */}
      {fanNodes.map(({ plant, x, y }) => {
        const thumb = getPlantThumbUrl(plant.id);
        const isHovered = hoveredPlant === plant.id;

        return (
          <button
            key={plant.id}
            type="button"
            onMouseEnter={() => setHoveredPlant(plant.id)}
            onMouseLeave={() => setHoveredPlant(null)}
            onClick={(e) => {
              e.stopPropagation();
              onSelectPlant(slotIndex, plant.id);
            }}
            style={{
              left: x,
              top: y,
              borderColor: isHovered ? plant.accentHex : 'rgba(255,255,255,0.75)',
            }}
            className={`fixed -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-2xl border-2 bg-white/92 backdrop-blur-md shadow-xl flex flex-col items-center justify-center transition-all duration-150 ${
              isHovered ? 'scale-115 shadow-2xl z-10' : 'hover:scale-110'
            } active:scale-95`}
          >
            <img
              src={thumb}
              alt={plant.name}
              className="w-8 h-8 object-contain pointer-events-none"
            />
            <span className="pointer-events-none absolute -bottom-4 px-1.5 py-0.2 rounded-md bg-slate-900/85 text-white text-[9px] font-bold whitespace-nowrap shadow">
              {plant.name}
            </span>
          </button>
        );
      })}
    </div>
  );
};
