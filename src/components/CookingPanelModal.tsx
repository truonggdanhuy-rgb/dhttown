import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  CupSoda,
  Flame,
  PackagePlus,
  Plus,
  Sparkles,
  Thermometer,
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
  toi_bam: 'Tỏi',
};

function playCookingTickSound(
  kind: 'drop' | 'heat' | 'season' | 'done' | 'fail'
) {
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
    osc.type =
      kind === 'done' ? 'triangle' : kind === 'fail' ? 'sawtooth' : 'sine';
    const freq =
      kind === 'drop'
        ? 520
        : kind === 'heat'
          ? 340
          : kind === 'season'
            ? 740
            : kind === 'fail'
              ? 185
              : 880;
    osc.frequency.setValueAtTime(freq, now);
    if (kind === 'done') {
      osc.frequency.setValueAtTime(1174.66, now + 0.08);
    } else if (kind === 'fail') {
      osc.frequency.linearRampToValueAtTime(115, now + 0.25);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.05, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + (kind === 'done' || kind === 'fail' ? 0.28 : 0.14)
    );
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
  const [addedSeasonings, setAddedSeasonings] = useState<IngredientId[]>([]);
  const [activeMethod, setActiveMethod] = useState<CookingMethodId | null>(null);
  const [needleRatio, setNeedleRatio] = useState<number>(0); // 0..1 sweeping temperature needle
  const [dishCompleted, setDishCompleted] = useState<boolean>(false);
  const [dragHoverTarget, setDragHoverTarget] = useState<'vessel' | 'pot' | null>(
    null
  );
  const [statusToast, setStatusToast] = useState<{
    text: string;
    tone: 'error' | 'success';
  } | null>(null);
  const [dragGhost, setDragGhost] = useState<DragGhostState | null>(null);

  const potDropRef = useRef<HTMLDivElement | null>(null);
  const vesselDropRef = useRef<HTMLDivElement | null>(null);
  const dragGhostRef = useRef<DragGhostState | null>(null);
  dragGhostRef.current = dragGhost;
  const needleRatioRef = useRef<number>(0);
  needleRatioRef.current = needleRatio;

  const resetPrepState = useCallback(() => {
    setSelectedVessel(null);
    setAddedMains([]);
    setAddedSeasonings([]);
    setActiveMethod(null);
    setNeedleRatio(0);
    setDishCompleted(false);
  }, []);

  useEffect(() => {
    if (
      acceptedOrders.length > 0 &&
      !acceptedOrders.some((o) => o.orderId === selectedOrderId)
    ) {
      setSelectedOrderId(acceptedOrders[0].orderId);
      resetPrepState();
      setStatusToast(null);
    }
  }, [acceptedOrders, selectedOrderId, resetPrepState]);

  const showQuickToast = useCallback(
    (text: string, tone: 'error' | 'success' = 'error') => {
      setStatusToast({ text, tone });
    },
    []
  );

  useEffect(() => {
    if (!statusToast) return;
    const t = window.setTimeout(() => setStatusToast(null), 2000);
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
    resetPrepState();
    setStatusToast(null);
  };

  const vesselMatched = Boolean(activeDish && selectedVessel === activeDish.vesselId);
  const allMainsAdded = Boolean(
    activeDish && activeDish.mainIngredients.every((id) => addedMains.includes(id))
  );
  const allSeasoningsAdded = Boolean(
    activeDish && activeDish.seasonings.every((id) => addedSeasonings.includes(id))
  );
  const readyForHeat = vesselMatched && allMainsAdded && allSeasoningsAdded;
  const methodMatched = Boolean(
    activeDish && readyForHeat && activeMethod === activeDish.cookingMethod
  );

  // Smooth ping-pong Temperature Slider needle when stove is turned on
  useEffect(() => {
    if (!activeDish || !methodMatched || dishCompleted) return;
    const methodMeta = COOKING_METHOD_BY_ID[activeDish.cookingMethod];
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const phase = (elapsed % (methodMeta.needlePeriodMs * 2)) / methodMeta.needlePeriodMs;
      const ratio = phase <= 1 ? phase : 2 - phase;
      setNeedleRatio(ratio);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeDish, methodMatched, dishCompleted]);

  // Auto-close panel & deliver dish right after completing the dish
  useEffect(() => {
    if (!dishCompleted || !activeOrder) return;
    const timer = window.setTimeout(() => {
      onServeFinishedDish(activeOrder);
    }, 620);
    return () => window.clearTimeout(timer);
  }, [dishCompleted, activeOrder, onServeFinishedDish]);

  const handleLockTemperature = useCallback(() => {
    if (!activeDish || !methodMatched || dishCompleted) return;
    const meta = COOKING_METHOD_BY_ID[activeDish.cookingMethod];
    const currentTemp = Math.round(
      meta.minTemp + (meta.maxTemp - meta.minTemp) * needleRatioRef.current
    );

    if (currentTemp >= meta.targetMinTemp && currentTemp <= meta.targetMaxTemp) {
      playCookingTickSound('done');
      setDishCompleted(true);
      showQuickToast(`Chuẩn ${currentTemp}°C! Hoàn thành món!`, 'success');
    } else {
      playCookingTickSound('fail');
      const reason =
        currentTemp < meta.targetMinTemp
          ? `Chưa đủ nhiệt (${currentTemp}°C)! Thất bại - mất nguyên liệu, nấu lại!`
          : `Quá lửa cháy khét (${currentTemp}°C)! Thất bại - mất nguyên liệu, nấu lại!`;
      resetPrepState();
      showQuickToast(reason, 'error');
    }
  }, [activeDish, methodMatched, dishCompleted, resetPrepState, showQuickToast]);

  // Spacebar shortcut for locking temperature
  useEffect(() => {
    if (!methodMatched || dishCompleted) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleLockTemperature();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [methodMatched, dishCompleted, handleLockTemperature]);

  const handleSelectVessel = (vesselId: VesselId) => {
    if (!activeDish) {
      showQuickToast('Hãy chạm bàn khách để nhận đơn trước!');
      return;
    }
    if (vesselId !== activeDish.vesselId) {
      showQuickToast(`Món này cần ${VESSEL_BY_ID[activeDish.vesselId].name}!`);
      return;
    }
    setSelectedVessel(vesselId);
    setStatusToast(null);
    playCookingTickSound('drop');
  };

  const handleAddIngredient = (ingId: IngredientId) => {
    const meta = INGREDIENT_BY_ID[ingId];
    if (!meta) return;

    // Only allow buying when stock is completely 0
    if ((pantryStock[ingId] ?? 0) <= 0) {
      onRestockIngredient(ingId);
      return;
    }

    if (!activeDish) {
      showQuickToast('Hãy chạm bàn khách để nhận đơn trước!');
      return;
    }

    if (meta.category === 'seasoning') {
      if (!activeDish.seasonings.includes(ingId)) {
        showQuickToast(`Món này không cần ${meta.name}`);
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
      showQuickToast(`Món này không cần ${meta.name}`);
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
    if (!activeDish) {
      showQuickToast('Hãy chạm bàn khách để nhận đơn trước!');
      return;
    }
    if (!vesselMatched) {
      showQuickToast(`Đặt ${VESSEL_BY_ID[activeDish.vesselId].name} trước!`);
      return;
    }
    if (!allMainsAdded) {
      showQuickToast('Cho đủ nguyên liệu chính vào nồi trước!');
      return;
    }
    if (!allSeasoningsAdded) {
      showQuickToast('Nêm đủ gia vị trước khi bật bếp!');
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
      return (
        x >= rect.left - 14 &&
        x <= rect.right + 14 &&
        y >= rect.top - 14 &&
        y <= rect.bottom + 14
      );
    };

    const onPointerMove = (e: PointerEvent) => {
      const cur = dragGhostRef.current;
      if (!cur) return;
      const moved = Math.hypot(e.clientX - cur.startX, e.clientY - cur.startY);
      const isNowDragging = cur.dragging || moved > 7;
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
        if (cur.kind === 'vessel') {
          // Both the vessel staging slot AND the central prep counter accept bowls/plates!
          setDragHoverTarget(overVessel ? 'vessel' : overPot ? 'pot' : null);
        } else {
          setDragHoverTarget(overPot ? 'pot' : null);
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const cur = dragGhostRef.current;
      if (!cur) return;
      setDragGhost(null);
      setDragHoverTarget(null);

      if (cur.dragging) {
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
        if (cur.kind === 'vessel') {
          if (overVessel || overPot) {
            actionsRef.current.handleSelectVessel(cur.id as VesselId);
          }
        } else {
          if (overPot) {
            actionsRef.current.handleAddIngredient(cur.id as IngredientId);
          }
        }
      } else {
        // Quick tap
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

  const activeMethodMeta = activeDish
    ? COOKING_METHOD_BY_ID[activeDish.cookingMethod]
    : null;
  const currentTempDisplay = activeMethodMeta
    ? Math.round(
        activeMethodMeta.minTemp +
          (activeMethodMeta.maxTemp - activeMethodMeta.minTemp) * needleRatio
      )
    : 0;
  const targetLeftPct = activeMethodMeta
    ? ((activeMethodMeta.targetMinTemp - activeMethodMeta.minTemp) /
        (activeMethodMeta.maxTemp - activeMethodMeta.minTemp)) *
      100
    : 45;
  const targetWidthPct = activeMethodMeta
    ? ((activeMethodMeta.targetMaxTemp - activeMethodMeta.targetMinTemp) /
        (activeMethodMeta.maxTemp - activeMethodMeta.minTemp)) *
      100
    : 18;
  const isNeedleInZone = activeMethodMeta
    ? currentTempDisplay >= activeMethodMeta.targetMinTemp &&
      currentTempDisplay <= activeMethodMeta.targetMaxTemp
    : false;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 backdrop-blur-[2px] p-1 sm:p-2 select-none"
      onClick={onClose}
    >
      <div
        className="w-[98vw] max-w-[1060px] h-[94dvh] max-h-[660px] rounded-2xl border-2 border-slate-800 bg-[#EEF2F6] shadow-2xl flex flex-col overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Visual Order & Recipe Bar */}
        <div className="h-11 px-2 sm:px-3 bg-slate-900 text-white border-b border-slate-700 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5 min-w-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {acceptedOrders.length === 0 ? (
              <span className="text-[11px] font-bold text-amber-300 whitespace-nowrap px-1">
                Chạm vào món trên đầu khách để nhận đơn · Hết nguyên liệu sẽ hiện dấu +
              </span>
            ) : (
              acceptedOrders.map((ord) => {
                const isSel = activeOrder?.orderId === ord.orderId;
                return (
                  <button
                    key={ord.orderId}
                    type="button"
                    onClick={() => switchOrder(ord.orderId)}
                    className={`h-7 px-2 rounded-lg text-[11px] font-extrabold whitespace-nowrap inline-flex items-center gap-1.5 border transition-colors shrink-0 ${
                      isSel
                        ? 'bg-amber-400 text-slate-950 border-amber-300'
                        : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    <DishPlateArt dishId={ord.dishId} size={22} />
                    <span>{ord.tableLabel}</span>
                  </button>
                );
              })
            )}

            {/* Pixel HD Recipe Strip */}
            {activeDish && stationMode === 'food' && (
              <div className="hidden sm:flex items-center gap-1 bg-slate-800/90 border border-slate-700 rounded-lg px-2 py-0.5 ml-1 shrink-0">
                <div
                  title={VESSEL_BY_ID[activeDish.vesselId].name}
                  className={`relative p-0.5 rounded ${
                    vesselMatched ? 'bg-emerald-500/25 ring-1 ring-emerald-400' : ''
                  }`}
                >
                  <VesselIcon id={activeDish.vesselId} size={22} />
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
                <span className="text-slate-500 text-[10px]">→</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold inline-flex items-center gap-0.5 ${
                    dishCompleted
                      ? 'bg-emerald-500 text-slate-950'
                      : methodMatched
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-orange-500/25 text-orange-200'
                  }`}
                >
                  <Flame className="w-2.5 h-2.5" />
                  {SHORT_METHOD_LABEL[activeDish.cookingMethod]}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {activeDish && missingCostForOrder > 0 && (
              <button
                type="button"
                disabled={coins < missingCostForOrder}
                onClick={() => onRestockMissingForOrder(activeDish.id)}
                title="Mua nhanh nguyên liệu đang hết (=0) cho món này"
                className={`h-7 px-2 rounded-lg text-[11px] font-bold whitespace-nowrap inline-flex items-center gap-1 ${
                  coins >= missingCostForOrder
                    ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <PackagePlus className="w-3.5 h-3.5" />
                <span>+{missingCostForOrder} Xu</span>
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
              {activeDish.seasonings.map((id) => (
                <div
                  key={id}
                  className={`p-0.5 rounded ${
                    addedSeasonings.includes(id)
                      ? 'bg-emerald-100 ring-1 ring-emerald-500 opacity-50'
                      : ''
                  }`}
                >
                  <IngredientIcon id={id} size={16} />
                </div>
              ))}
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                  dishCompleted
                    ? 'bg-emerald-600 text-white'
                    : 'bg-orange-100 text-orange-800'
                }`}
              >
                {SHORT_METHOD_LABEL[activeDish.cookingMethod]}
              </span>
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
          <div className="flex-1 min-h-0 grid grid-cols-12 gap-2 p-2 overflow-hidden">
            {/* LEFT: Interactive Kitchen Counter & Temperature Slider (5 cols) */}
            <div className="col-span-5 h-full min-h-0 bg-white rounded-xl border border-slate-200 p-2 flex flex-col justify-between gap-1.5 shadow-sm overflow-hidden">
              {/* Row 1: 4 Draggable/Tappable Pixel HD Vessels + Plating Mat */}
              <div className="grid grid-cols-12 gap-1.5 shrink-0">
                <div className="col-span-8 grid grid-cols-4 gap-1">
                  {VESSEL_CATALOG.map((v) => {
                    const isSel = selectedVessel === v.id;
                    const isNeed = activeDish?.vesselId === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        draggable={false}
                        title={`Kéo hoặc chạm: ${v.name}`}
                        onPointerDown={(e) => {
                          if (dishCompleted) return;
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
                        className={`rounded-lg border p-1 flex flex-col items-center justify-center transition-all touch-none cursor-grab active:cursor-grabbing ${
                          isSel
                            ? 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-400'
                            : isNeed
                              ? 'border-amber-400 bg-amber-50/70'
                              : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                        }`}
                      >
                        <VesselIcon id={v.id} size={28} />
                      </button>
                    );
                  })}
                </div>

                {/* Vessel Staging Slot (also accepts drops!) */}
                <div
                  ref={vesselDropRef}
                  className={`col-span-4 rounded-lg border-2 border-dashed flex items-center justify-center transition-colors ${
                    vesselMatched
                      ? 'border-emerald-500 bg-emerald-50'
                      : dragHoverTarget === 'vessel'
                        ? 'border-sky-500 bg-sky-100 ring-2 ring-sky-300'
                        : dragGhost?.kind === 'vessel' && dragGhost.dragging
                          ? 'border-sky-400 bg-sky-50'
                          : 'border-slate-300 bg-slate-50'
                  }`}
                >
                  {dishCompleted && activeDish ? (
                    <DishPlateArt dishId={activeDish.id} size={40} />
                  ) : selectedVessel ? (
                    <VesselIcon id={selectedVessel} size={34} />
                  ) : (
                    <span className="text-[9px] font-bold text-slate-400 text-center leading-tight px-1">
                      Kéo Tô/Dĩa
                    </span>
                  )}
                </div>
              </div>

              {/* Row 2: Visual Induction Cookware & Temperature Gauge Station */}
              <div
                ref={potDropRef}
                className={`relative flex-1 min-h-0 rounded-xl border-2 p-2 flex flex-col items-center justify-between overflow-hidden transition-colors ${
                  dishCompleted
                    ? 'border-emerald-500 bg-emerald-50'
                    : dragHoverTarget === 'pot'
                      ? 'border-amber-400 bg-amber-950/90 ring-2 ring-amber-300'
                      : methodMatched
                        ? 'border-orange-500 bg-slate-900'
                        : 'border-slate-700 bg-slate-900'
                }`}
              >
                {statusToast && (
                  <div className="absolute top-1.5 inset-x-2 z-10 text-center pointer-events-none">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-md text-white text-[10px] font-bold shadow ${
                        statusToast.tone === 'success'
                          ? 'bg-emerald-600'
                          : 'bg-rose-600'
                      }`}
                    >
                      {statusToast.text}
                    </span>
                  </div>
                )}

                {dishCompleted && activeOrder && activeDish ? (
                  <div className="my-auto flex flex-col items-center gap-1.5 text-center w-full">
                    <DishPlateArt dishId={activeDish.id} size={64} />
                    <div className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-emerald-600 text-white text-xs font-extrabold shadow">
                      <Check className="w-3.5 h-3.5" />
                      <span>Đang tự mang ra {activeOrder.tableLabel}...</span>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Cookware Prep Bowl / Pan */}
                    <div className="w-full flex-1 min-h-0 flex items-center justify-center relative">
                      <div
                        className={`w-full h-full max-h-[106px] rounded-2xl border-4 flex flex-wrap items-center justify-center content-center gap-1.5 px-2 py-1 transition-all ${
                          methodMatched
                            ? 'border-orange-300 bg-gradient-to-b from-amber-950/85 to-orange-950/95 shadow-inner'
                            : 'border-slate-400 bg-gradient-to-b from-slate-800 to-slate-950 shadow-inner'
                        }`}
                      >
                        {addedMains.length === 0 && addedSeasonings.length === 0 ? (
                          <span className="text-[11px] font-semibold text-slate-400 text-center px-2">
                            {vesselMatched
                              ? 'Chạm / kéo nguyên liệu & gia vị vào bếp'
                              : 'Kéo / chạm Tô hoặc Dĩa trước rồi thêm nguyên liệu'}
                          </span>
                        ) : (
                          [...addedMains, ...addedSeasonings].map((id) => (
                            <div
                              key={id}
                              className="w-8 h-8 rounded-lg bg-white/95 border border-slate-300 flex items-center justify-center shadow"
                            >
                              <IngredientIcon id={id} size={26} />
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Interactive Temperature Slider (Thanh Trượt Nhiệt Độ) */}
                    {methodMatched && activeMethodMeta ? (
                      <div className="w-full shrink-0 pt-1.5 flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-[10px] font-extrabold">
                          <span className="inline-flex items-center gap-1 text-amber-300">
                            <Thermometer className="w-3.5 h-3.5 text-orange-400" />
                            <span>
                              Chuẩn: {activeMethodMeta.targetMinTemp}°–
                              {activeMethodMeta.targetMaxTemp}°C
                            </span>
                          </span>
                          <span
                            className={`tabular-nums px-1.5 py-0.5 rounded ${
                              isNeedleInZone
                                ? 'bg-emerald-500 text-slate-950'
                                : 'bg-slate-800 text-slate-200'
                            }`}
                          >
                            {currentTempDisplay}°C
                          </span>
                        </div>

                        {/* Temperature Track */}
                        <div
                          onClick={handleLockTemperature}
                          className="relative w-full h-5 rounded-full bg-slate-800 border border-slate-600 overflow-hidden cursor-pointer"
                        >
                          {/* Cold -> Warm -> Hot gradient backdrop */}
                          <div
                            className="absolute inset-0 opacity-75"
                            style={{
                              background:
                                'linear-gradient(90deg, #38BDF8 0%, #FACC15 35%, #F97316 70%, #EF4444 100%)',
                            }}
                          />
                          {/* Target Emerald Sweet-Spot Zone */}
                          <div
                            className="absolute inset-y-0 bg-emerald-500/85 border-x-2 border-white shadow-[0_0_8px_rgba(16,185,129,0.9)]"
                            style={{
                              left: `${targetLeftPct}%`,
                              width: `${targetWidthPct}%`,
                            }}
                          />
                          {/* Sweeping Needle Indicator */}
                          <div
                            className="absolute top-0 bottom-0 w-1.5 -ml-[3px] bg-white border border-slate-950 shadow-md"
                            style={{ left: `${needleRatio * 100}%` }}
                          />
                        </div>

                        <button
                          type="button"
                          onClick={handleLockTemperature}
                          className={`w-full py-1.5 rounded-lg text-xs font-extrabold transition-transform active:scale-[0.98] shadow ${
                            isNeedleInZone
                              ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                              : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                          }`}
                        >
                          Chốt Nhiệt Độ! (Space)
                        </button>
                      </div>
                    ) : (
                      <div className="w-full flex items-center justify-between gap-2 shrink-0 pt-1 text-[10px] font-bold text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Thermometer className="w-3.5 h-3.5 text-slate-500" />
                          <span>
                            {readyForHeat
                              ? 'Bấm chế độ nấu bên dưới để canh nhiệt!'
                              : 'Đủ tô/dĩa + nguyên liệu + gia vị để bật bếp'}
                          </span>
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Row 3: 4 Cooking Method Switches */}
              <div className="grid grid-cols-4 gap-1 shrink-0">
                {COOKING_METHOD_CATALOG.map((m) => {
                  const isActive = activeMethod === m.id;
                  const isTarget = activeDish?.cookingMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      disabled={!activeDish || dishCompleted || methodMatched}
                      onClick={() => handleSelectCookingMethod(m.id)}
                      className={`py-1.5 px-1 rounded-lg text-[10px] sm:text-[11px] font-extrabold border inline-flex items-center justify-center gap-1 transition-all whitespace-nowrap ${
                        isActive
                          ? 'bg-orange-600 text-white border-orange-700'
                          : isTarget && readyForHeat && !activeMethod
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

              {/* Row 4: 8 Pixel HD Seasoning Bottles (ONLY show + when stock === 0!) */}
              <div className="grid grid-cols-8 gap-1 shrink-0">
                {SEASONING_INGREDIENTS.map((seas) => {
                  const qty = pantryStock[seas.id] ?? 0;
                  const isNeeded = activeDish?.seasonings.includes(seas.id);
                  const isDone = addedSeasonings.includes(seas.id);
                  const shouldGlow = Boolean(
                    allMainsAdded && isNeeded && !isDone && qty > 0
                  );
                  return (
                    <div
                      key={seas.id}
                      className={`relative rounded-lg border p-0.5 flex flex-col items-center justify-center transition-all ${
                        isDone
                          ? 'border-emerald-500 bg-emerald-50 opacity-60'
                          : shouldGlow
                            ? 'border-amber-500 bg-amber-100 ring-1 ring-amber-400'
                            : qty <= 0
                              ? 'border-rose-300 bg-rose-50'
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <button
                        type="button"
                        draggable={false}
                        title={
                          qty <= 0
                            ? `${seas.name} đã hết — bấm + để mua (+${seas.restockQty} · ${seas.restockPackPrice} Xu)`
                            : `${seas.name} (Còn: ${qty})`
                        }
                        onPointerDown={(e) => {
                          if (dishCompleted) return;
                          e.preventDefault();
                          if (qty <= 0) return;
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
                        className="w-full flex flex-col items-center justify-center p-0.5 touch-none"
                      >
                        <IngredientIcon id={seas.id} size={22} />
                        <span className="text-[8px] font-bold text-slate-700 leading-none mt-0.5 truncate max-w-full">
                          {SHORT_SEASONING_LABEL[seas.id] ?? seas.name}
                        </span>
                      </button>

                      {qty <= 0 ? (
                        <button
                          type="button"
                          title={`Mua thêm ${seas.name} (+${seas.restockQty} · ${seas.restockPackPrice} Xu)`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onRestockIngredient(seas.id);
                          }}
                          className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow"
                        >
                          <Plus className="w-2.5 h-2.5" />
                        </button>
                      ) : (
                        <span className="absolute -top-1 -right-1 min-w-[14px] h-[14px] px-0.5 rounded-full bg-slate-800 text-white text-[8px] font-extrabold flex items-center justify-center tabular-nums pointer-events-none">
                          {qty}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* RIGHT: Full Visual All-In-One Pixel HD Pantry (7 cols, 6x4 = 24 items, ZERO scrolling!) */}
            <div className="col-span-7 h-full min-h-0 bg-white rounded-xl border border-slate-200 p-2 grid grid-cols-6 grid-rows-4 gap-1.5 shadow-sm overflow-hidden">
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
                            ? 'border-rose-300 bg-rose-50/70'
                            : 'border-slate-200 bg-slate-50/70 hover:bg-white'
                    }`}
                  >
                    {/* Main visual drag/tap target (adds 1 to pot; if stock===0 does NOT auto-buy unless user clicks +) */}
                    <button
                      type="button"
                      draggable={false}
                      title={
                        stock <= 0
                          ? `Hết ${ing.name}! Bấm nút + để mua +${ing.restockQty} (${ing.restockPackPrice} Xu)`
                          : `${ing.name} (Còn: ${stock})`
                      }
                      onPointerDown={(e) => {
                        if (dishCompleted) return;
                        e.preventDefault();
                        if (stock <= 0) {
                          showQuickToast(`Hết ${ing.name}! Bấm dấu + để mua thêm.`);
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
                      <IngredientIcon id={ing.id} size={32} />
                      <span className="text-[9px] font-bold text-slate-800 leading-tight mt-0.5 truncate max-w-full">
                        {ing.name}
                      </span>
                    </button>

                    {/* Top-right Stock Badge: plain non-clickable count when >0; clickable + ONLY when stock <= 0 */}
                    {stock <= 0 ? (
                      <button
                        type="button"
                        title={`Mua +${ing.restockQty} ${ing.name} (${ing.restockPackPrice} Xu)`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onRestockIngredient(ing.id);
                        }}
                        className="absolute top-1 right-1 h-[18px] px-1 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-[9px] font-extrabold inline-flex items-center gap-0.5 shadow"
                      >
                        <Plus className="w-2.5 h-2.5" />
                        <span>{ing.restockPackPrice}</span>
                      </button>
                    ) : (
                      <span
                        className={`absolute top-1 right-1 min-w-[18px] h-[16px] px-1 rounded-md text-[9px] font-extrabold tabular-nums inline-flex items-center justify-center pointer-events-none ${
                          stock <= 3
                            ? 'bg-amber-500 text-white'
                            : 'bg-slate-800/85 text-white'
                        }`}
                      >
                        {stock}
                      </span>
                    )}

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

      {/* Floating Pointer Drag Ghost */}
      {dragGhost && dragGhost.dragging && (
        <div
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 drop-shadow-xl"
          style={{ left: dragGhost.x, top: dragGhost.y }}
        >
          <div className="w-12 h-12 rounded-xl bg-white/95 border-2 border-amber-400 flex items-center justify-center shadow-xl">
            {dragGhost.kind === 'vessel' ? (
              <VesselIcon id={dragGhost.id as VesselId} size={38} />
            ) : (
              <IngredientIcon id={dragGhost.id as IngredientId} size={36} />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
