import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  CupSoda,
  Flame,
  PackagePlus,
  Plus,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import {
  COOKING_METHOD_BY_ID,
  COOKING_METHOD_CATALOG,
  CookingMethodId,
  DISH_BY_ID,
  DishId,
  DRINK_COMING_SOON_PREVIEW,
  INGREDIENT_BY_ID,
  INGREDIENT_CATALOG,
  IngredientId,
  VESSEL_BY_ID,
  VESSEL_CATALOG,
  VesselId,
} from '../data/restaurantCatalog';
import { DishPlateArt, IngredientIcon, VesselIcon } from './RestaurantFoodArt';

export interface ActiveRestaurantOrder {
  orderId: string;
  tableId: string;
  tableLabel: string;
  customerId: string;
  dishId: DishId;
  acceptedAt: number;
}

interface CookingPanelModalProps {
  coins: number;
  acceptedOrders: ActiveRestaurantOrder[];
  initialOrderId?: string | null;
  pantryStock: Record<IngredientId, number>;
  onConsumeIngredient: (ingredientId: IngredientId) => boolean;
  onRestockIngredient: (ingredientId: IngredientId) => void;
  onRestockMissingForOrder: (dishId: DishId) => void;
  onServeFinishedDish: (order: ActiveRestaurantOrder) => void;
  onClose: () => void;
}

interface DragGhostState {
  kind: 'ingredient' | 'vessel';
  id: IngredientId | VesselId;
  x: number;
  y: number;
  startX: number;
  startY: number;
  dragging: boolean;
}

const MAIN_INGREDIENTS = INGREDIENT_CATALOG.filter(
  (i) => i.category !== 'seasoning'
);
const SEASONING_INGREDIENTS = INGREDIENT_CATALOG.filter(
  (i) => i.category === 'seasoning'
);

const SHORT_METHOD_LABEL: Record<CookingMethodId, string> = {
  soup: 'Súp',
  fry: 'Áp chảo',
  stirfry: 'Xào lửa',
  bake: 'Nướng',
};

const SHORT_SEASONING_LABEL: Record<string, string> = {
  muoi: 'Muối',
  duong: 'Đường',
  tieu: 'Tiêu',
  dau_an: 'Dầu',
  nuoc_tuong: 'Tương',
  sot_ca: 'Cà',
  tuong_ot: 'Ớt',
};

function playCookingTickSound(kind: 'drop' | 'heat' | 'season' | 'done') {
  try {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind === 'done' ? 'triangle' : 'sine';
    const freq =
      kind === 'drop'
        ? 520
        : kind === 'heat'
          ? 340
          : kind === 'season'
            ? 740
            : 880;
    osc.frequency.setValueAtTime(freq, now);
    if (kind === 'done') {
      osc.frequency.setValueAtTime(1174.66, now + 0.08);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (kind === 'done' ? 0.28 : 0.14));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 450);
  } catch {
    // Ignore audio errors
  }
}

export const CookingPanelModal: React.FC<CookingPanelModalProps> = ({
  coins,
  acceptedOrders,
  initialOrderId = null,
  pantryStock,
  onConsumeIngredient,
  onRestockIngredient,
  onRestockMissingForOrder,
  onServeFinishedDish,
  onClose,
}) => {
  const [stationMode, setStationMode] = useState<'food' | 'drinks'>('food');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    initialOrderId ?? acceptedOrders[0]?.orderId ?? null
  );

  // Active cooking prep state
  const [selectedVessel, setSelectedVessel] = useState<VesselId | null>(null);
  const [addedMains, setAddedMains] = useState<IngredientId[]>([]);
  const [activeMethod, setActiveMethod] = useState<CookingMethodId | null>(null);
  const [cookProgress, setCookProgress] = useState<number>(0);
  const [addedSeasonings, setAddedSeasonings] = useState<IngredientId[]>([]);
  const [dragHoverTarget, setDragHoverTarget] = useState<'vessel' | 'pot' | null>(
    null
  );
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [dragGhost, setDragGhost] = useState<DragGhostState | null>(null);

  const potDropRef = useRef<HTMLDivElement | null>(null);
  const vesselDropRef = useRef<HTMLDivElement | null>(null);
  const dragGhostRef = useRef<DragGhostState | null>(null);
  dragGhostRef.current = dragGhost;

  useEffect(() => {
    if (
      acceptedOrders.length > 0 &&
      !acceptedOrders.some((o) => o.orderId === selectedOrderId)
    ) {
      setSelectedOrderId(acceptedOrders[0].orderId);
      setSelectedVessel(null);
      setAddedMains([]);
      setActiveMethod(null);
      setCookProgress(0);
      setAddedSeasonings([]);
      setStatusToast(null);
    }
  }, [acceptedOrders, selectedOrderId]);

  const showQuickToast = (msg: string) => {
    setStatusToast(msg);
  };

  useEffect(() => {
    if (!statusToast) return;
    const t = window.setTimeout(() => setStatusToast(null), 1700);
    return () => window.clearTimeout(t);
  }, [statusToast]);

  const activeOrder =
    acceptedOrders.find((o) => o.orderId === selectedOrderId) ??
    acceptedOrders[0] ??
    null;
  const activeDish = activeOrder ? DISH_BY_ID[activeOrder.dishId] : null;

  const switchOrder = (nextId: string) => {
    if (nextId === selectedOrderId) return;
    setSelectedOrderId(nextId);
    setSelectedVessel(null);
    setAddedMains([]);
    setActiveMethod(null);
    setCookProgress(0);
    setAddedSeasonings([]);
    setStatusToast(null);
  };

  // Smooth heat progress once matching mode activates
  useEffect(() => {
    if (!activeDish || !activeMethod || activeMethod !== activeDish.cookingMethod) {
      return;
    }
    if (cookProgress >= 100) return;

    const methodMeta = COOKING_METHOD_BY_ID[activeMethod];
    const start = performance.now();
    const startProg = cookProgress;
    const remainMs = Math.max(250, methodMeta.durationMs * ((100 - startProg) / 100));

    let rafId = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / remainMs);
      const nextVal = Math.min(100, Math.round(startProg + (100 - startProg) * t));
      setCookProgress(nextVal);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeMethod, activeDish, cookProgress]);

  const vesselMatched = Boolean(activeDish && selectedVessel === activeDish.vesselId);
  const allMainsAdded = Boolean(
    activeDish && activeDish.mainIngredients.every((id) => addedMains.includes(id))
  );
  const methodMatched = Boolean(
    activeDish && activeMethod === activeDish.cookingMethod
  );
  const heatFinished = methodMatched && cookProgress >= 100;
  const allSeasoningsAdded = Boolean(
    activeDish && activeDish.seasonings.every((id) => addedSeasonings.includes(id))
  );
  const dishCompleted =
    vesselMatched && allMainsAdded && heatFinished && allSeasoningsAdded;

  useEffect(() => {
    if (dishCompleted) {
      playCookingTickSound('done');
    }
  }, [dishCompleted]);

  const handleSelectVessel = (vesselId: VesselId) => {
    if (!activeDish) return;
    if (vesselId !== activeDish.vesselId) {
      showQuickToast(`Dùng ${VESSEL_BY_ID[activeDish.vesselId].name}!`);
      return;
    }
    setSelectedVessel(vesselId);
    setStatusToast(null);
    playCookingTickSound('drop');
  };

  const handleAddIngredient = (ingId: IngredientId) => {
    const meta = INGREDIENT_BY_ID[ingId];
    if (!meta) return;

    // Allow quick restock if pantry stock is 0 even without touching tiny corner button
    if ((pantryStock[ingId] ?? 0) <= 0) {
      onRestockIngredient(ingId);
      return;
    }

    if (!activeDish) return;

    if (meta.category === 'seasoning') {
      if (!methodMatched) {
        showQuickToast(
          `Bật ${SHORT_METHOD_LABEL[activeDish.cookingMethod]} trước!`
        );
        return;
      }
      if (!activeDish.seasonings.includes(ingId)) {
        showQuickToast(`Không cần ${meta.name}`);
        return;
      }
      if (addedSeasonings.includes(ingId)) return;
      if (!onConsumeIngredient(ingId)) {
        showQuickToast(`Hết ${meta.name}!`);
        return;
      }
      setAddedSeasonings((prev) => [...prev, ingId]);
      setStatusToast(null);
      playCookingTickSound('season');
      return;
    }

    if (!activeDish.mainIngredients.includes(ingId)) {
      showQuickToast(`Không cần ${meta.name}`);
      return;
    }
    if (addedMains.includes(ingId)) return;
    if (!onConsumeIngredient(ingId)) {
      showQuickToast(`Hết ${meta.name}!`);
      return;
    }
    setAddedMains((prev) => [...prev, ingId]);
    setStatusToast(null);
    playCookingTickSound('drop');
  };

  const handleSelectCookingMethod = (methodId: CookingMethodId) => {
    if (!activeDish) return;
    if (addedMains.length === 0) {
      showQuickToast('Cho nguyên liệu vào nồi trước!');
      return;
    }
    if (methodId !== activeDish.cookingMethod) {
      showQuickToast(`Chọn ${SHORT_METHOD_LABEL[activeDish.cookingMethod]}!`);
      return;
    }
    setActiveMethod(methodId);
    setStatusToast(null);
    playCookingTickSound('heat');
  };

  // Pointer-based touch/mouse drag & tap handling (works seamlessly on mobile without HTML5 scroll bugs)
  const actionsRef = useRef({
    handleAddIngredient,
    handleSelectVessel,
  });
  actionsRef.current = {
    handleAddIngredient,
    handleSelectVessel,
  };

  useEffect(() => {
    const isInsideRect = (rect: DOMRect | undefined, x: number, y: number) => {
      if (!rect) return false;
      return x >= rect.left - 10 && x <= rect.right + 10 && y >= rect.top - 10 && y <= rect.bottom + 10;
    };

    const onPointerMove = (e: PointerEvent) => {
      const cur = dragGhostRef.current;
      if (!cur) return;
      const moved = Math.hypot(e.clientX - cur.startX, e.clientY - cur.startY);
      const isNowDragging = cur.dragging || moved > 8;
      setDragGhost({
        ...cur,
        x: e.clientX,
        y: e.clientY,
        dragging: isNowDragging,
      });

      if (isNowDragging) {
        const overVessel = isInsideRect(
          vesselDropRef.current?.getBoundingClientRect(),
          e.clientX,
          e.clientY
        );
        const overPot = isInsideRect(
          potDropRef.current?.getBoundingClientRect(),
          e.clientX,
          e.clientY
        );
        setDragHoverTarget(
          cur.kind === 'vessel'
            ? overVessel
              ? 'vessel'
              : null
            : overPot
              ? 'pot'
              : null
        );
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const cur = dragGhostRef.current;
      if (!cur) return;
      setDragGhost(null);
      setDragHoverTarget(null);

      if (cur.dragging) {
        if (cur.kind === 'vessel') {
          if (
            isInsideRect(
              vesselDropRef.current?.getBoundingClientRect(),
              e.clientX,
              e.clientY
            )
          ) {
            actionsRef.current.handleSelectVessel(cur.id as VesselId);
          }
        } else {
          if (
            isInsideRect(
              potDropRef.current?.getBoundingClientRect(),
              e.clientX,
              e.clientY
            )
          ) {
            actionsRef.current.handleAddIngredient(cur.id as IngredientId);
          }
        }
      } else {
        // Quick tap!
        if (cur.kind === 'vessel') {
          actionsRef.current.handleSelectVessel(cur.id as VesselId);
        } else {
          actionsRef.current.handleAddIngredient(cur.id as IngredientId);
        }
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  const missingCostForOrder = activeDish
    ? [...activeDish.mainIngredients, ...activeDish.seasonings]
        .filter((id) => (pantryStock[id] ?? 0) <= 0)
        .reduce((sum, id) => sum + (INGREDIENT_BY_ID[id]?.restockPackPrice ?? 0), 0)
    : 0;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-1 sm:p-2 select-none"
      onClick={onClose}
    >
      <div
        className="w-[98vw] max-w-[1040px] h-[94dvh] max-h-[650px] rounded-2xl border-2 border-slate-800 bg-[#F1F5F9] shadow-2xl flex flex-col overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ultra-Slim Visual Top Strip (Zero bloated title / Xu header!) */}
        <div className="h-10 sm:h-11 px-2 sm:px-3 bg-slate-900 text-white border-b border-slate-700 flex items-center justify-between gap-2 shrink-0">
          {/* Left: Order Switcher Pills + Food/Drinks Mini Toggle */}
          <div className="flex items-center gap-1.5 min-w-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {acceptedOrders.length === 0 ? (
              <span className="text-[11px] font-bold text-amber-300 whitespace-nowrap px-1">
                Chạm bàn khách để nhận đơn · hoặc chạm nguyên liệu kho =0 để châm thêm
              </span>
            ) : (
              acceptedOrders.map((ord) => {
                const isSel = activeOrder?.orderId === ord.orderId;
                return (
                  <button
                    key={ord.orderId}
                    type="button"
                    onClick={() => switchOrder(ord.orderId)}
                    className={`h-7 px-2 rounded-lg text-[11px] font-extrabold whitespace-nowrap inline-flex items-center gap-1 border transition-colors shrink-0 ${
                      isSel
                        ? 'bg-amber-400 text-slate-950 border-amber-300'
                        : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    <DishPlateArt dishId={ord.dishId} size={20} />
                    <span>{ord.tableLabel}</span>
                  </button>
                );
              })
            )}

            {/* Inline Pure-Icon Visual Recipe Strip */}
            {activeDish && stationMode === 'food' && (
              <div className="hidden sm:flex items-center gap-1 bg-slate-800/90 border border-slate-700 rounded-lg px-2 py-0.5 ml-1 shrink-0">
                <div
                  title={VESSEL_BY_ID[activeDish.vesselId].name}
                  className={`relative p-0.5 rounded ${
                    vesselMatched ? 'bg-emerald-500/25 ring-1 ring-emerald-400' : ''
                  }`}
                >
                  <VesselIcon id={activeDish.vesselId} size={20} />
                </div>
                <span className="text-slate-500 text-[10px]">+</span>
                {activeDish.mainIngredients.map((id) => {
                  const done = addedMains.includes(id);
                  return (
                    <div
                      key={id}
                      title={INGREDIENT_BY_ID[id].name}
                      className={`relative p-0.5 rounded ${
                        done ? 'bg-emerald-500/25 ring-1 ring-emerald-400 opacity-55' : ''
                      }`}
                    >
                      <IngredientIcon id={id} size={20} />
                    </div>
                  );
                })}
                <span className="text-slate-500 text-[10px]">→</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold inline-flex items-center gap-0.5 ${
                    heatFinished
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-orange-500/25 text-orange-200'
                  }`}
                >
                  <Flame className="w-2.5 h-2.5" />
                  {SHORT_METHOD_LABEL[activeDish.cookingMethod]}
                </span>
                <span className="text-slate-500 text-[10px]">+</span>
                {activeDish.seasonings.map((id) => {
                  const done = addedSeasonings.includes(id);
                  return (
                    <div
                      key={id}
                      title={INGREDIENT_BY_ID[id].name}
                      className={`relative p-0.5 rounded ${
                        done ? 'bg-emerald-500/25 ring-1 ring-emerald-400 opacity-55' : ''
                      }`}
                    >
                      <IngredientIcon id={id} size={18} />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Quick Restock Missing + Drinks Toggle + Close */}
          <div className="flex items-center gap-1.5 shrink-0">
            {activeDish && missingCostForOrder > 0 && (
              <button
                type="button"
                disabled={coins < missingCostForOrder}
                onClick={() => onRestockMissingForOrder(activeDish.id)}
                className={`h-7 px-2 rounded-lg text-[11px] font-bold whitespace-nowrap inline-flex items-center gap-1 ${
                  coins >= missingCostForOrder
                    ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <PackagePlus className="w-3.5 h-3.5" />
                <span>+{missingCostForOrder}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                setStationMode((m) => (m === 'food' ? 'drinks' : 'food'))
              }
              title="Món Nước · Coming Soon"
              className={`h-7 px-2 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition-colors ${
                stationMode === 'drinks'
                  ? 'bg-sky-400 text-slate-950'
                  : 'bg-slate-800 text-sky-200 hover:bg-slate-700'
              }`}
            >
              {stationMode === 'drinks' ? (
                <>
                  <Utensils className="w-3.5 h-3.5" />
                  <span>Bếp</span>
                </>
              ) : (
                <>
                  <CupSoda className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Nước · Soon</span>
                </>
              )}
            </button>

            <button
              type="button"
              aria-label="Đóng"
              onClick={onClose}
              className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-rose-600 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile-only compact visual recipe bar */}
        {activeDish && stationMode === 'food' && (
          <div className="sm:hidden h-8 px-2 bg-amber-50 border-b border-amber-200 flex items-center justify-between gap-2 shrink-0 overflow-x-auto [scrollbar-width:none]">
            <div className="flex items-center gap-1 shrink-0">
              <div
                className={`p-0.5 rounded ${
                  vesselMatched ? 'bg-emerald-100 ring-1 ring-emerald-500' : ''
                }`}
              >
                <VesselIcon id={activeDish.vesselId} size={18} />
              </div>
              {activeDish.mainIngredients.map((id) => (
                <div
                  key={id}
                  className={`p-0.5 rounded ${
                    addedMains.includes(id)
                      ? 'bg-emerald-100 ring-1 ring-emerald-500 opacity-50'
                      : ''
                  }`}
                >
                  <IngredientIcon id={id} size={18} />
                </div>
              ))}
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                  heatFinished
                    ? 'bg-emerald-600 text-white'
                    : 'bg-orange-100 text-orange-800'
                }`}
              >
                {SHORT_METHOD_LABEL[activeDish.cookingMethod]}
              </span>
              {activeDish.seasonings.map((id) => (
                <div
                  key={id}
                  className={`p-0.5 rounded ${
                    addedSeasonings.includes(id)
                      ? 'bg-emerald-100 ring-1 ring-emerald-500 opacity-50'
                      : ''
                  }`}
                >
                  <IngredientIcon id={id} size={17} />
                </div>
              ))}
            </div>
            <span className="text-[10px] font-bold text-slate-600 shrink-0">
              {activeDish.name}
            </span>
          </div>
        )}

        {stationMode === 'drinks' ? (
          <div className="flex-1 p-4 flex flex-col items-center justify-center bg-gradient-to-b from-sky-50 to-white text-center">
            <CupSoda className="w-10 h-10 text-sky-500 mb-2" />
            <h3 className="text-base font-extrabold text-slate-900">
              Quầy Món Nước — Coming Soon
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 max-w-xl w-full">
              {DRINK_COMING_SOON_PREVIEW.map((d) => (
                <div
                  key={d.id}
                  className="rounded-xl border border-sky-200 bg-white p-2.5 text-left"
                >
                  <p className="text-xs font-bold text-slate-800">{d.name}</p>
                  <p className="text-[10px] font-medium text-sky-600 mt-0.5">
                    {d.note}
                  </p>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setStationMode('food')}
              className="mt-4 px-4 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold"
            >
              Quay lại Bếp
            </button>
          </div>
        ) : (
          /* NO-SCROLL Dual-Column Visual Workspace */
          <div className="flex-1 min-h-0 grid grid-cols-12 gap-2 p-2 overflow-hidden">
            {/* LEFT: Interactive Cooking Counter (5 cols) */}
            <div className="col-span-5 h-full min-h-0 bg-white rounded-xl border border-slate-200 p-2 flex flex-col justify-between gap-1.5 shadow-sm overflow-hidden">
              {/* Row 1: 4 Direct Visual Vessel Buttons + Vessel Staging Mat */}
              <div className="grid grid-cols-12 gap-1.5 shrink-0">
                <div className="col-span-8 grid grid-cols-4 gap-1">
                  {VESSEL_CATALOG.map((v) => {
                    const isSel = selectedVessel === v.id;
                    const isNeed = activeDish?.vesselId === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        title={v.name}
                        onPointerDown={(e) => {
                          if (!activeDish || dishCompleted) return;
                          e.preventDefault();
                          setDragGhost({
                            kind: 'vessel',
                            id: v.id,
                            x: e.clientX,
                            y: e.clientY,
                            startX: e.clientX,
                            startY: e.clientY,
                            dragging: false,
                          });
                        }}
                        className={`rounded-lg border p-1 flex flex-col items-center justify-center transition-all touch-none ${
                          isSel
                            ? 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-400'
                            : isNeed
                              ? 'border-amber-400 bg-amber-50/70'
                              : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                        }`}
                      >
                        <VesselIcon id={v.id} size={26} />
                      </button>
                    );
                  })}
                </div>

                {/* Vessel Staging Slot */}
                <div
                  ref={vesselDropRef}
                  className={`col-span-4 rounded-lg border-2 border-dashed flex items-center justify-center transition-colors ${
                    vesselMatched
                      ? 'border-emerald-500 bg-emerald-50'
                      : dragHoverTarget === 'vessel'
                        ? 'border-sky-500 bg-sky-50'
                        : 'border-slate-300 bg-slate-50'
                  }`}
                >
                  {dishCompleted && activeDish ? (
                    <DishPlateArt dishId={activeDish.id} size={38} />
                  ) : selectedVessel ? (
                    <VesselIcon id={selectedVessel} size={32} />
                  ) : (
                    <span className="text-[9px] font-bold text-slate-400 text-center leading-tight px-1">
                      Tô/Dĩa
                    </span>
                  )}
                </div>
              </div>

              {/* Row 2: Visual Induction Pot / Cookware Station (Drag target!) */}
              <div
                ref={potDropRef}
                className={`relative flex-1 min-h-0 rounded-xl border-2 p-2 flex flex-col items-center justify-between overflow-hidden transition-colors ${
                  dishCompleted
                    ? 'border-emerald-500 bg-emerald-50'
                    : dragHoverTarget === 'pot'
                      ? 'border-amber-400 bg-amber-50/90'
                      : methodMatched
                        ? 'border-orange-500 bg-slate-900'
                        : 'border-slate-700 bg-slate-900'
                }`}
              >
                {statusToast && (
                  <div className="absolute top-1.5 inset-x-2 z-10 text-center pointer-events-none">
                    <span className="inline-block px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-bold shadow">
                      {statusToast}
                    </span>
                  </div>
                )}

                {dishCompleted && activeOrder && activeDish ? (
                  <div className="my-auto flex flex-col items-center gap-1.5 text-center w-full">
                    <DishPlateArt dishId={activeDish.id} size={58} />
                    <button
                      type="button"
                      onClick={() => onServeFinishedDish(activeOrder)}
                      className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold shadow-md inline-flex items-center justify-center gap-1.5 active:scale-[0.98]"
                    >
                      <Check className="w-4 h-4 shrink-0" />
                      <span>Đậy Lồng Inox → {activeOrder.tableLabel}</span>
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Cookware SVG Rim & Floating Ingredients */}
                    <div className="w-full flex-1 min-h-0 flex items-center justify-center relative">
                      <div
                        className={`w-full h-full max-h-[118px] rounded-2xl border-4 flex flex-wrap items-center justify-center content-center gap-1.5 px-2 py-1 transition-all ${
                          methodMatched
                            ? 'border-slate-300 bg-gradient-to-b from-amber-950/80 to-orange-950/90 shadow-inner'
                            : 'border-slate-400 bg-gradient-to-b from-slate-800 to-slate-950 shadow-inner'
                        }`}
                      >
                        {addedMains.length === 0 && addedSeasonings.length === 0 ? (
                          <span className="text-[11px] font-semibold text-slate-400 text-center">
                            Chạm / kéo nguyên liệu vào nồi
                          </span>
                        ) : (
                          [...addedMains, ...addedSeasonings].map((id) => (
                            <div
                              key={id}
                              className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/95 border border-slate-300 flex items-center justify-center shadow"
                            >
                              <IngredientIcon id={id} size={26} />
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Bottom Flame Progress Strip */}
                    <div className="w-full flex items-center gap-2 shrink-0 pt-1">
                      <Flame
                        className={`w-3.5 h-3.5 shrink-0 ${
                          methodMatched ? 'text-orange-400 animate-pulse' : 'text-slate-600'
                        }`}
                      />
                      <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-75"
                          style={{ width: `${cookProgress}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-slate-300 tabular-nums w-7 text-right">
                        {cookProgress}%
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Row 3: 4 Compact Mode Switches */}
              <div className="grid grid-cols-4 gap-1 shrink-0">
                {COOKING_METHOD_CATALOG.map((m) => {
                  const isActive = activeMethod === m.id;
                  const isTarget = activeDish?.cookingMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      disabled={!activeDish || dishCompleted}
                      onClick={() => handleSelectCookingMethod(m.id)}
                      className={`py-1.5 px-1 rounded-lg text-[10px] sm:text-[11px] font-extrabold border inline-flex items-center justify-center gap-1 transition-all whitespace-nowrap ${
                        isActive
                          ? 'bg-orange-600 text-white border-orange-700'
                          : isTarget && addedMains.length > 0 && !activeMethod
                            ? 'bg-amber-100 text-amber-950 border-amber-500 ring-2 ring-amber-400 animate-pulse'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <Flame className="w-3 h-3 shrink-0" />
                      <span>{SHORT_METHOD_LABEL[m.id]}</span>
                    </button>
                  );
                })}
              </div>

              {/* Row 4: 7 Visual Seasoning Bottles (glow brightly when stove mode turns on!) */}
              <div className="grid grid-cols-7 gap-1 shrink-0">
                {SEASONING_INGREDIENTS.map((seas) => {
                  const qty = pantryStock[seas.id] ?? 0;
                  const isNeeded = activeDish?.seasonings.includes(seas.id);
                  const isDone = addedSeasonings.includes(seas.id);
                  const shouldGlow = Boolean(methodMatched && isNeeded && !isDone);
                  return (
                    <button
                      key={seas.id}
                      type="button"
                      title={`${seas.name} (Kho: ${qty})`}
                      onPointerDown={(e) => {
                        if (dishCompleted) return;
                        e.preventDefault();
                        if (qty <= 0) {
                          onRestockIngredient(seas.id);
                          return;
                        }
                        setDragGhost({
                          kind: 'ingredient',
                          id: seas.id,
                          x: e.clientX,
                          y: e.clientY,
                          startX: e.clientX,
                          startY: e.clientY,
                          dragging: false,
                        });
                      }}
                      className={`relative rounded-lg border p-1 flex flex-col items-center justify-center transition-all touch-none ${
                        isDone
                          ? 'border-emerald-500 bg-emerald-50 opacity-60'
                          : shouldGlow
                            ? 'border-amber-500 bg-amber-100 ring-2 ring-amber-400 shadow-md animate-pulse'
                            : qty <= 0
                              ? 'border-rose-300 bg-rose-50'
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <IngredientIcon id={seas.id} size={22} />
                      <span className="text-[8px] sm:text-[9px] font-bold text-slate-700 leading-none mt-0.5 truncate max-w-full">
                        {SHORT_SEASONING_LABEL[seas.id] ?? seas.name}
                      </span>
                      <span
                        className={`absolute -top-1 -right-1 min-w-[14px] h-[14px] px-0.5 rounded-full text-[8px] font-extrabold flex items-center justify-center tabular-nums ${
                          qty <= 0
                            ? 'bg-rose-600 text-white'
                            : 'bg-slate-800 text-white'
                        }`}
                      >
                        {qty <= 0 ? '+' : qty}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT: Full Visual All-In-One Pantry (7 cols, 5x4 grid, ZERO scrolling!) */}
            <div className="col-span-7 h-full min-h-0 bg-white rounded-xl border border-slate-200 p-2 grid grid-cols-5 grid-rows-4 gap-1.5 shadow-sm overflow-hidden">
              {MAIN_INGREDIENTS.map((ing) => {
                const stock = pantryStock[ing.id] ?? 0;
                const needed = Boolean(
                  activeDish && activeDish.mainIngredients.includes(ing.id)
                );
                const isAdded = addedMains.includes(ing.id);

                return (
                  <div
                    key={ing.id}
                    className={`relative rounded-xl border flex flex-col items-center justify-center transition-all select-none overflow-hidden ${
                      isAdded
                        ? 'border-emerald-500 bg-emerald-50/75 opacity-60'
                        : needed
                          ? 'border-amber-400 bg-amber-50/80 ring-1 ring-amber-300'
                          : stock <= 0
                            ? 'border-rose-200 bg-rose-50/50'
                            : 'border-slate-200 bg-slate-50/70 hover:bg-white'
                    }`}
                  >
                    {/* Main visual drag/tap target */}
                    <button
                      type="button"
                      title={`${ing.name} · Châm +${ing.restockQty} (${ing.restockPackPrice} Xu)`}
                      onPointerDown={(e) => {
                        if (dishCompleted) return;
                        e.preventDefault();
                        if (stock <= 0) {
                          onRestockIngredient(ing.id);
                          return;
                        }
                        setDragGhost({
                          kind: 'ingredient',
                          id: ing.id,
                          x: e.clientX,
                          y: e.clientY,
                          startX: e.clientX,
                          startY: e.clientY,
                          dragging: false,
                        });
                      }}
                      className="w-full h-full flex flex-col items-center justify-center p-1 touch-none"
                    >
                      <IngredientIcon id={ing.id} size={34} />
                      <span className="text-[9px] sm:text-[10px] font-bold text-slate-800 leading-tight mt-0.5 truncate max-w-full">
                        {ing.name}
                      </span>
                    </button>

                    {/* Top-right Stock Badge (tap `+` anytime to restock pack) */}
                    <button
                      type="button"
                      title={`Châm +${ing.restockQty} (${ing.restockPackPrice} Xu)`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onRestockIngredient(ing.id);
                      }}
                      className={`absolute top-1 right-1 min-w-[18px] h-[16px] px-1 rounded-md text-[9px] font-extrabold tabular-nums inline-flex items-center justify-center transition-colors ${
                        stock <= 0
                          ? 'bg-rose-600 text-white hover:bg-rose-700'
                          : stock <= 3
                            ? 'bg-amber-500 text-white hover:bg-amber-600'
                            : 'bg-slate-800/85 text-white hover:bg-slate-900'
                      }`}
                    >
                      {stock <= 0 ? (
                        <Plus className="w-2.5 h-2.5" />
                      ) : (
                        stock
                      )}
                    </button>

                    {isAdded && (
                      <span className="absolute top-1 left-1 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center pointer-events-none">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                    )}
                    {!isAdded && needed && (
                      <Sparkles className="w-3 h-3 text-amber-500 absolute top-1 left-1 pointer-events-none" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Floating Pointer Drag Ghost (works across touchscreen & mouse without scroll lock!) */}
      {dragGhost && dragGhost.dragging && (
        <div
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 drop-shadow-xl"
          style={{ left: dragGhost.x, top: dragGhost.y }}
        >
          <div className="w-12 h-12 rounded-xl bg-white/95 border-2 border-amber-400 flex items-center justify-center shadow-xl">
            {dragGhost.kind === 'vessel' ? (
              <VesselIcon id={dragGhost.id as VesselId} size={36} />
            ) : (
              <IngredientIcon id={dragGhost.id as IngredientId} size={36} />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
