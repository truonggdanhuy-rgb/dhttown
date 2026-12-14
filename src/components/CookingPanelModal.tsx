import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  CupSoda,
  Flame,
  Gauge,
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
  DRINK_RIGHT_SHELF_IDS,
  DRINK_TRAY_IDS,
  getAllDishIngredients,
  INGREDIENT_BY_ID,
  INGREDIENT_CATALOG,
  IngredientId,
  isTwoStageDish,
  StationMode,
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

const FOOD_MAIN_INGREDIENTS = INGREDIENT_CATALOG.filter(
  (i) => i.stations.includes('food') && i.category !== 'seasoning'
);
const FOOD_SEASONING_INGREDIENTS = INGREDIENT_CATALOG.filter(
  (i) => i.stations.includes('food') && i.category === 'seasoning'
);
const FOOD_VESSELS = VESSEL_CATALOG.filter((v) => v.station === 'food');
const DRINK_VESSELS = VESSEL_CATALOG.filter((v) => v.station === 'drinks');
const FOOD_METHODS = COOKING_METHOD_CATALOG.filter((m) => m.station === 'food');
const DRINK_METHODS = COOKING_METHOD_CATALOG.filter(
  (m) => m.station === 'drinks'
);

const DRINK_TRAY_INGREDIENTS = DRINK_TRAY_IDS.map((id) => INGREDIENT_BY_ID[id]);
const DRINK_RIGHT_INGREDIENTS = DRINK_RIGHT_SHELF_IDS.map(
  (id) => INGREDIENT_BY_ID[id]
);

function playCookingTickSound(
  kind: 'drop' | 'heat' | 'season' | 'stage1' | 'done' | 'fail'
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
      kind === 'done' || kind === 'stage1'
        ? 'triangle'
        : kind === 'fail'
          ? 'sawtooth'
          : 'sine';
    const freq =
      kind === 'drop'
        ? 520
        : kind === 'heat'
          ? 360
          : kind === 'season'
            ? 740
            : kind === 'stage1'
              ? 680
              : kind === 'fail'
                ? 185
                : 880;
    osc.frequency.setValueAtTime(freq, now);
    if (kind === 'done') {
      osc.frequency.setValueAtTime(1174.66, now + 0.08);
    } else if (kind === 'stage1') {
      osc.frequency.setValueAtTime(880, now + 0.07);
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
  const initialOrder =
    acceptedOrders.find((o) => o.orderId === initialOrderId) ??
    acceptedOrders[0] ??
    null;

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    initialOrder?.orderId ?? null
  );
  const [stationMode, setStationMode] = useState<StationMode>(() =>
    initialOrder ? DISH_BY_ID[initialOrder.dishId].station : 'food'
  );

  // Active cooking / drink-bar prep state
  const [selectedVessel, setSelectedVessel] = useState<VesselId | null>(null);
  const [addedMains, setAddedMains] = useState<IngredientId[]>([]);
  const [addedSeasonings, setAddedSeasonings] = useState<IngredientId[]>([]);
  const [stage1Done, setStage1Done] = useState<boolean>(false);
  const [addedStage2, setAddedStage2] = useState<IngredientId[]>([]);
  const [activeMethod, setActiveMethod] = useState<CookingMethodId | null>(null);
  const [needleRatio, setNeedleRatio] = useState<number>(0);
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
    setStage1Done(false);
    setAddedStage2([]);
    setActiveMethod(null);
    setNeedleRatio(0);
    setDishCompleted(false);
  }, []);

  // Sync when modal opens with a specific initialOrderId
  useEffect(() => {
    if (!initialOrderId) return;
    const ord = acceptedOrders.find((o) => o.orderId === initialOrderId);
    if (!ord) return;
    setSelectedOrderId(ord.orderId);
    setStationMode(DISH_BY_ID[ord.dishId].station);
    resetPrepState();
    setStatusToast(null);
  }, [initialOrderId, acceptedOrders, resetPrepState]);

  useEffect(() => {
    if (
      acceptedOrders.length > 0 &&
      !acceptedOrders.some((o) => o.orderId === selectedOrderId)
    ) {
      const nextOrd = acceptedOrders[0];
      setSelectedOrderId(nextOrd.orderId);
      setStationMode(DISH_BY_ID[nextOrd.dishId].station);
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
    const t = window.setTimeout(() => setStatusToast(null), 2200);
    return () => window.clearTimeout(t);
  }, [statusToast]);

  const activeOrder =
    acceptedOrders.find((o) => o.orderId === selectedOrderId) ??
    acceptedOrders[0] ??
    null;
  const activeDish = activeOrder ? DISH_BY_ID[activeOrder.dishId] : null;
  const hasTwoStages = Boolean(activeDish && isTwoStageDish(activeDish));

  const switchOrder = (nextId: string) => {
    const nextOrd = acceptedOrders.find((o) => o.orderId === nextId);
    if (!nextOrd) return;
    setStationMode(DISH_BY_ID[nextOrd.dishId].station);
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
  const allStage2Added = Boolean(
    activeDish &&
      (!hasTwoStages ||
        (activeDish.stage2Ingredients ?? []).every((id) =>
          addedStage2.includes(id)
        ))
  );

  // Current active stage for heat/barista gauge
  const inStage2Phase = Boolean(hasTwoStages && stage1Done);
  const readyForStage1 = vesselMatched && allMainsAdded && allSeasoningsAdded && !stage1Done;
  const readyForStage2 = Boolean(inStage2Phase && allStage2Added);
  const readyForCurrentMethod = inStage2Phase ? readyForStage2 : readyForStage1;
  const currentTargetMethodId: CookingMethodId | null = activeDish
    ? inStage2Phase
      ? activeDish.stage2Method ?? null
      : activeDish.cookingMethod
    : null;
  const methodMatched = Boolean(
    activeDish &&
      readyForCurrentMethod &&
      currentTargetMethodId &&
      activeMethod === currentTargetMethodId
  );

  // Smooth ping-pong Gauge Needle when stove/barista machine is active
  useEffect(() => {
    if (!activeDish || !methodMatched || dishCompleted || !currentTargetMethodId) {
      return;
    }
    const methodMeta = COOKING_METHOD_BY_ID[currentTargetMethodId];
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const phase =
        (elapsed % (methodMeta.needlePeriodMs * 2)) / methodMeta.needlePeriodMs;
      const ratio = phase <= 1 ? phase : 2 - phase;
      setNeedleRatio(ratio);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeDish, methodMatched, dishCompleted, currentTargetMethodId]);

  // Auto-close panel & deliver dish right after completing the dish
  useEffect(() => {
    if (!dishCompleted || !activeOrder) return;
    const timer = window.setTimeout(() => {
      onServeFinishedDish(activeOrder);
    }, 620);
    return () => window.clearTimeout(timer);
  }, [dishCompleted, activeOrder, onServeFinishedDish]);

  const handleLockTemperature = useCallback(() => {
    if (!activeDish || !methodMatched || dishCompleted || !currentTargetMethodId) {
      return;
    }
    const meta = COOKING_METHOD_BY_ID[currentTargetMethodId];
    const currentVal = Math.round(
      meta.minTemp + (meta.maxTemp - meta.minTemp) * needleRatioRef.current
    );
    const unit = activeDish.station === 'drinks' ? '%' : '°C';

    if (currentVal >= meta.targetMinTemp && currentVal <= meta.targetMaxTemp) {
      if (hasTwoStages && !stage1Done) {
        playCookingTickSound('stage1');
        setStage1Done(true);
        setActiveMethod(null);
        setNeedleRatio(0);
        showQuickToast(
          `Chuẩn ${currentVal}${unit}! Xong Bước 1 — thêm kem & topping Bước 2!`,
          'success'
        );
      } else {
        playCookingTickSound('done');
        setDishCompleted(true);
        showQuickToast(`Chuẩn ${currentVal}${unit}! Hoàn thành món!`, 'success');
      }
    } else {
      playCookingTickSound('fail');
      if (hasTwoStages && stage1Done) {
        // Fair Stage-2 failure: only reset Stage 2 toppings & method, keep Stage 1 base!
        setAddedStage2([]);
        setActiveMethod(null);
        setNeedleRatio(0);
        showQuickToast(
          `Lệch nhịp Bước 2 (${currentVal}${unit})! Mất topping Bước 2, làm lại Bước 2!`,
          'error'
        );
      } else {
        const reason =
          activeDish.station === 'drinks'
            ? `Lệch chuẩn pha chế (${currentVal}%)! Thất bại - mất nguyên liệu, làm lại!`
            : currentVal < meta.targetMinTemp
              ? `Chưa đủ nhiệt (${currentVal}°C)! Thất bại - mất nguyên liệu, nấu lại!`
              : `Quá lửa cháy khét (${currentVal}°C)! Thất bại - mất nguyên liệu, nấu lại!`;
        resetPrepState();
        showQuickToast(reason, 'error');
      }
    }
  }, [
    activeDish,
    methodMatched,
    dishCompleted,
    currentTargetMethodId,
    hasTwoStages,
    stage1Done,
    resetPrepState,
    showQuickToast,
  ]);

  // Spacebar shortcut for locking gauge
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
    if (activeDish.station !== stationMode) {
      showQuickToast(
        `Đơn này ở ${activeDish.station === 'drinks' ? 'Quầy Nước' : 'Bếp Ăn'}!`
      );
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

    if ((pantryStock[ingId] ?? 0) <= 0) {
      onRestockIngredient(ingId);
      return;
    }

    if (!activeDish) {
      showQuickToast('Hãy chạm bàn khách để nhận đơn trước!');
      return;
    }

    if (activeDish.station !== stationMode) {
      showQuickToast(
        `Đơn "${activeDish.name}" thuộc ${activeDish.station === 'drinks' ? 'Quầy Nước' : 'Bếp Ăn'}!`
      );
      return;
    }

    // Food seasoning handling
    if (activeDish.station === 'food' && meta.category === 'seasoning') {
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

    // 2-stage Drink Stage 2 handling
    if (hasTwoStages && stage1Done) {
      const s2 = activeDish.stage2Ingredients ?? [];
      if (!s2.includes(ingId)) {
        showQuickToast(`Bước 2 không cần ${meta.name}`);
        return;
      }
      if (addedStage2.includes(ingId)) return;
      if (!onConsumeIngredient(ingId)) {
        showQuickToast(`Hết ${meta.name}!`);
        return;
      }
      setAddedStage2((prev) => [...prev, ingId]);
      setStatusToast(null);
      playCookingTickSound('season');
      return;
    }

    // If user taps a Stage 2 ingredient before Stage 1 is completed
    if (
      hasTwoStages &&
      !stage1Done &&
      activeDish.stage2Ingredients?.includes(ingId) &&
      !activeDish.mainIngredients.includes(ingId)
    ) {
      showQuickToast(
        `Hoàn thành Bước 1 (${COOKING_METHOD_BY_ID[activeDish.cookingMethod].shortLabel}) trước rồi mới thêm ${meta.name}!`
      );
      return;
    }

    // Stage 1 main ingredient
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
    if (activeDish.station !== stationMode) {
      showQuickToast(
        `Đơn này thuộc ${activeDish.station === 'drinks' ? 'Quầy Nước' : 'Bếp Ăn'}!`
      );
      return;
    }
    if (!vesselMatched) {
      showQuickToast(`Đặt ${VESSEL_BY_ID[activeDish.vesselId].name} trước!`);
      return;
    }
    if (!inStage2Phase) {
      if (!allMainsAdded) {
        showQuickToast(
          activeDish.station === 'drinks'
            ? 'Cho đủ nguyên liệu Bước 1 vào ly trước!'
            : 'Cho đủ nguyên liệu chính vào nồi trước!'
        );
        return;
      }
      if (!allSeasoningsAdded) {
        showQuickToast('Nêm đủ gia vị trước khi bật bếp!');
        return;
      }
      if (methodId !== activeDish.cookingMethod) {
        showQuickToast(
          `Chọn ${COOKING_METHOD_BY_ID[activeDish.cookingMethod].shortLabel}!`
        );
        return;
      }
      setActiveMethod(methodId);
      setStatusToast(null);
      playCookingTickSound('heat');
      return;
    }

    // Stage 2 method
    if (!allStage2Added) {
      showQuickToast('Thêm đủ kem & topping Bước 2 trước!');
      return;
    }
    const targetM2 = activeDish.stage2Method;
    if (!targetM2 || methodId !== targetM2) {
      showQuickToast(
        `Chọn ${targetM2 ? COOKING_METHOD_BY_ID[targetM2].shortLabel : 'máy Bước 2'}!`
      );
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
    ? getAllDishIngredients(activeDish)
        .filter((id) => (pantryStock[id] ?? 0) <= 0)
        .reduce((sum, id) => sum + (INGREDIENT_BY_ID[id]?.restockPackPrice ?? 0), 0)
    : 0;

  const activeMethodMeta = currentTargetMethodId
    ? COOKING_METHOD_BY_ID[currentTargetMethodId]
    : null;
  const currentGaugeDisplay = activeMethodMeta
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
    : 22;
  const isNeedleInZone = activeMethodMeta
    ? currentGaugeDisplay >= activeMethodMeta.targetMinTemp &&
      currentGaugeDisplay <= activeMethodMeta.targetMaxTemp
    : false;

  const isDrinks = stationMode === 'drinks';
  const stationMismatch = Boolean(activeDish && activeDish.station !== stationMode);
  const currentVessels = isDrinks ? DRINK_VESSELS : FOOD_VESSELS;
  const currentMethods = isDrinks ? DRINK_METHODS : FOOD_METHODS;

  const renderIngredientTile = (
    ing: (typeof INGREDIENT_CATALOG)[number],
    opts?: { compact?: boolean }
  ) => {
    const stock = pantryStock[ing.id] ?? 0;
    const isStage1Needed = Boolean(
      activeDish &&
        activeDish.station === stationMode &&
        !inStage2Phase &&
        activeDish.mainIngredients.includes(ing.id)
    );
    const isStage2Needed = Boolean(
      activeDish &&
        activeDish.station === stationMode &&
        inStage2Phase &&
        activeDish.stage2Ingredients?.includes(ing.id)
    );
    const needed = isStage1Needed || isStage2Needed;
    const isAdded = inStage2Phase
      ? addedStage2.includes(ing.id)
      : addedMains.includes(ing.id);

    return (
      <div
        key={ing.id}
        className={`relative rounded-xl border flex flex-col items-center justify-center transition-all select-none overflow-hidden ${
          isAdded
            ? 'border-2 border-emerald-500 bg-emerald-100/80 opacity-65'
            : needed && stock > 0
              ? 'border-2 border-amber-500 bg-amber-100 ring-2 ring-amber-300/75 shadow-sm'
              : needed && stock <= 0
                ? 'border-2 border-rose-500 bg-rose-50 ring-2 ring-rose-300/75'
                : stock <= 0
                  ? 'border-slate-200 bg-slate-100/85'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
        }`}
      >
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
          className={`w-full h-full flex flex-col items-center justify-center p-0.5 sm:p-1 touch-none ${
            stock <= 0 && !needed && !isAdded ? 'opacity-60' : ''
          }`}
        >
          <IngredientIcon id={ing.id} size={opts?.compact ? 26 : 31} />
          <span className="text-[8.5px] sm:text-[9px] font-bold text-slate-800 leading-tight mt-0.5 truncate max-w-full px-0.5">
            {opts?.compact ? (ing.shortName ?? ing.name) : ing.name}
          </span>
        </button>

        {stock <= 0 ? (
          <button
            type="button"
            title={`Mua +${ing.restockQty} ${ing.name} (${ing.restockPackPrice} Xu)`}
            onClick={(e) => {
              e.stopPropagation();
              onRestockIngredient(ing.id);
            }}
            className="absolute top-0.5 right-0.5 h-[19px] px-1.5 rounded-md bg-rose-600 hover:bg-rose-700 active:scale-95 text-white text-[9px] font-extrabold inline-flex items-center gap-0.5 shadow"
          >
            <Plus className="w-2.5 h-2.5" />
            <span>{ing.restockPackPrice}</span>
          </button>
        ) : (
          <span
            className={`absolute top-0.5 right-0.5 min-w-[16px] h-[15px] px-1 rounded-md text-[8.5px] font-extrabold tabular-nums inline-flex items-center justify-center pointer-events-none ${
              stock <= 3
                ? 'bg-amber-500 text-white'
                : 'bg-slate-800/85 text-white'
            }`}
          >
            {stock}
          </span>
        )}

        {isAdded && (
          <span className="absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-emerald-600 text-white flex items-center justify-center pointer-events-none">
            <Check className="w-2.5 h-2.5" />
          </span>
        )}
        {!isAdded && needed && (
          <Sparkles className="w-2.5 h-2.5 text-amber-500 absolute top-0.5 left-0.5 pointer-events-none" />
        )}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 backdrop-blur-[2px] p-1 sm:p-2 select-none"
      onClick={onClose}
    >
      <div
        className={`w-[98vw] max-w-[1060px] h-[94dvh] max-h-[660px] rounded-2xl border-2 shadow-2xl flex flex-col overflow-hidden relative ${
          isDrinks
            ? 'bg-[#E6F4FC] border-sky-900'
            : 'bg-[#FBF1E4] border-amber-950'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Visual Order & Recipe Bar */}
        <div className="h-11 px-2 sm:px-3 bg-slate-900 text-white border-b border-slate-700 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5 min-w-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {acceptedOrders.length === 0 ? (
              <span className="text-[11px] font-bold text-amber-300 whitespace-nowrap px-1">
                Chạm món trên đầu khách để nhận đơn · Tự mở Bếp hoặc Quầy Nước!
              </span>
            ) : (
              acceptedOrders.map((ord) => {
                const isSel = activeOrder?.orderId === ord.orderId;
                const ordDish = DISH_BY_ID[ord.dishId];
                const ordIsDrink = ordDish.station === 'drinks';
                return (
                  <button
                    key={ord.orderId}
                    type="button"
                    onClick={() => switchOrder(ord.orderId)}
                    className={`h-7 px-2 rounded-lg text-[11px] font-extrabold whitespace-nowrap inline-flex items-center gap-1.5 border transition-colors shrink-0 ${
                      isSel
                        ? ordIsDrink
                          ? 'bg-sky-400 text-slate-950 border-sky-300'
                          : 'bg-amber-400 text-slate-950 border-amber-300'
                        : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    <DishPlateArt dishId={ord.dishId} size={22} />
                    <span>{ord.tableLabel}</span>
                  </button>
                );
              })
            )}

            {/* Visual Recipe Strip (Food OR 1-Stage/2-Stage Drink) */}
            {activeDish && (
              <div className="hidden sm:flex items-center gap-1 bg-slate-800/90 border border-slate-700 rounded-lg px-2 py-0.5 ml-1 shrink-0">
                <div
                  title={VESSEL_BY_ID[activeDish.vesselId].name}
                  className={`relative p-0.5 rounded ${
                    vesselMatched ? 'bg-emerald-500/25 ring-1 ring-emerald-400' : ''
                  }`}
                >
                  <VesselIcon id={activeDish.vesselId} size={21} />
                </div>
                <span className="text-slate-500 text-[10px]">+</span>
                {activeDish.mainIngredients.map((id) => {
                  const done = addedMains.includes(id) || stage1Done;
                  return (
                    <div
                      key={id}
                      title={INGREDIENT_BY_ID[id].name}
                      className={`relative p-0.5 rounded ${
                        done ? 'bg-emerald-500/25 ring-1 ring-emerald-400 opacity-55' : ''
                      }`}
                    >
                      <IngredientIcon id={id} size={19} />
                    </div>
                  );
                })}
                {activeDish.seasonings.length > 0 && (
                  <>
                    <span className="text-slate-500 text-[10px]">+</span>
                    {activeDish.seasonings.map((id) => {
                      const done = addedSeasonings.includes(id);
                      return (
                        <div
                          key={id}
                          title={INGREDIENT_BY_ID[id].name}
                          className={`relative p-0.5 rounded ${
                            done
                              ? 'bg-emerald-500/25 ring-1 ring-emerald-400 opacity-55'
                              : ''
                          }`}
                        >
                          <IngredientIcon id={id} size={17} />
                        </div>
                      );
                    })}
                  </>
                )}
                <span className="text-slate-500 text-[10px]">→</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold inline-flex items-center gap-0.5 ${
                    dishCompleted || stage1Done
                      ? 'bg-emerald-500 text-slate-950'
                      : methodMatched && !inStage2Phase
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-orange-500/25 text-orange-200'
                  }`}
                >
                  {COOKING_METHOD_BY_ID[activeDish.cookingMethod].shortLabel}
                </span>

                {hasTwoStages && activeDish.stage2Ingredients && activeDish.stage2Method && (
                  <>
                    <span className="text-sky-400 text-[10px] font-bold px-0.5">
                      | B2:
                    </span>
                    {activeDish.stage2Ingredients.map((id) => {
                      const done = addedStage2.includes(id);
                      return (
                        <div
                          key={id}
                          title={INGREDIENT_BY_ID[id].name}
                          className={`relative p-0.5 rounded ${
                            done
                              ? 'bg-emerald-500/25 ring-1 ring-emerald-400 opacity-55'
                              : inStage2Phase
                                ? 'bg-amber-400/20 ring-1 ring-amber-300'
                                : 'opacity-70'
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
                          : methodMatched && inStage2Phase
                            ? 'bg-sky-400 text-slate-950'
                            : 'bg-violet-500/30 text-violet-200'
                      }`}
                    >
                      {COOKING_METHOD_BY_ID[activeDish.stage2Method].shortLabel}
                    </span>
                  </>
                )}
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

            {/* Toggle Button between Food Kitchen & Drink Bar (always present!) */}
            <button
              type="button"
              onClick={() =>
                setStationMode((m) => (m === 'food' ? 'drinks' : 'food'))
              }
              title={
                isDrinks
                  ? 'Chuyển sang Bếp Món Ăn'
                  : 'Chuyển sang Quầy Pha Chế & Bingsu'
              }
              className={`h-7 px-2.5 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                isDrinks
                  ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                  : 'bg-sky-400 text-slate-950 hover:bg-sky-300'
              }`}
            >
              {isDrinks ? (
                <>
                  <Utensils className="w-3.5 h-3.5" />
                  <span>Bếp Ăn</span>
                </>
              ) : (
                <>
                  <CupSoda className="w-3.5 h-3.5" />
                  <span>Quầy Nước</span>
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
        {activeDish && (
          <div
            className={`sm:hidden h-8 px-2 border-b flex items-center justify-between gap-2 shrink-0 overflow-x-auto [scrollbar-width:none] ${
              activeDish.station === 'drinks'
                ? 'bg-sky-50 border-sky-200'
                : 'bg-amber-50 border-amber-200'
            }`}
          >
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
                    addedMains.includes(id) || stage1Done
                      ? 'bg-emerald-100 ring-1 ring-emerald-500 opacity-50'
                      : ''
                  }`}
                >
                  <IngredientIcon id={id} size={17} />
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
                  <IngredientIcon id={id} size={15} />
                </div>
              ))}
              <span
                className={`px-1 py-0.5 rounded text-[9px] font-extrabold ${
                  dishCompleted || stage1Done
                    ? 'bg-emerald-600 text-white'
                    : 'bg-orange-100 text-orange-800'
                }`}
              >
                {COOKING_METHOD_BY_ID[activeDish.cookingMethod].shortLabel}
              </span>
              {hasTwoStages && activeDish.stage2Ingredients && activeDish.stage2Method && (
                <>
                  <span className="text-[9px] font-bold text-slate-500">+</span>
                  {activeDish.stage2Ingredients.map((id) => (
                    <div
                      key={id}
                      className={`p-0.5 rounded ${
                        addedStage2.includes(id)
                          ? 'bg-emerald-100 ring-1 ring-emerald-500 opacity-50'
                          : ''
                      }`}
                    >
                      <IngredientIcon id={id} size={16} />
                    </div>
                  ))}
                  <span className="px-1 py-0.5 rounded text-[9px] font-extrabold bg-violet-100 text-violet-800">
                    {COOKING_METHOD_BY_ID[activeDish.stage2Method].shortLabel}
                  </span>
                </>
              )}
            </div>
            <span className="text-[10px] font-bold text-slate-700 shrink-0">
              {activeDish.name}
            </span>
          </div>
        )}

        {/* Main 12-Col Station Workspace (Zero-Scroll for iPad & Desktop) */}
        <div className="flex-1 min-h-0 grid grid-cols-12 gap-2 p-2 overflow-hidden">
          {/* LEFT: Interactive Prep Station, Gauge, Machines & Trays (5 cols) */}
          <div
            className={`col-span-5 h-full min-h-0 rounded-xl border p-2 flex flex-col justify-between gap-1.5 shadow-sm overflow-hidden ${
              isDrinks
                ? 'bg-[#F4FAFF] border-sky-300/90'
                : 'bg-[#FFFBF5] border-amber-300/90'
            }`}
          >
            {/* Row 1: 4 Vessels + Staging Slot */}
            <div className="grid grid-cols-12 gap-1.5 shrink-0">
              <div className="col-span-8 grid grid-cols-4 gap-1">
                {currentVessels.map((v) => {
                  const isSel = selectedVessel === v.id;
                  const isNeed =
                    !stationMismatch && activeDish?.vesselId === v.id;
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
                          ? 'border-emerald-500 bg-emerald-100/80 ring-1 ring-emerald-400'
                          : isNeed
                            ? 'border-2 border-amber-500 bg-amber-100'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <VesselIcon id={v.id} size={28} />
                    </button>
                  );
                })}
              </div>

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
                    {isDrinks ? 'Đặt Ly/Tô' : 'Kéo Tô/Dĩa'}
                  </span>
                )}
              </div>
            </div>

            {/* Row 2: Cookware / Barista Shaker Station + Precision Gauge */}
            <div
              ref={potDropRef}
              className={`relative flex-1 min-h-0 rounded-xl border-2 p-2 flex flex-col items-center justify-between overflow-hidden transition-colors ${
                dishCompleted
                  ? 'border-emerald-500 bg-emerald-50'
                  : dragHoverTarget === 'pot'
                    ? 'border-amber-400 bg-amber-950/90 ring-2 ring-amber-300'
                    : methodMatched
                      ? isDrinks
                        ? 'border-sky-400 bg-slate-900'
                        : 'border-orange-500 bg-stone-900'
                      : isDrinks
                        ? 'border-sky-700/80 bg-slate-900'
                        : 'border-amber-900/75 bg-stone-900'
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

              {/* Quick mismatch helper if player switched station manually */}
              {stationMismatch && activeDish && !dishCompleted && (
                <button
                  type="button"
                  onClick={() => setStationMode(activeDish.station)}
                  className="absolute top-1.5 inset-x-2 z-10 mx-auto max-w-fit px-2.5 py-0.5 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 text-[10px] font-extrabold shadow"
                >
                  Đơn "{activeDish.name}" ở{' '}
                  {activeDish.station === 'drinks' ? 'Quầy Nước' : 'Bếp Ăn'} · Bấm về
                </button>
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
                  {/* Stage Header Tag for 2-stage drinks */}
                  {activeDish && hasTwoStages && activeDish.station === stationMode && (
                    <div className="w-full flex items-center justify-between text-[10px] font-extrabold shrink-0 mb-0.5">
                      <span
                        className={`px-1.5 py-0.5 rounded ${
                          stage1Done
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-sky-500/25 text-sky-200'
                        }`}
                      >
                        {stage1Done
                          ? 'Bước 1: Xong Cốt ✓'
                          : 'Bước 1/2: Pha Cốt Nền'}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded ${
                          stage1Done
                            ? 'bg-violet-500/35 text-violet-200 ring-1 ring-violet-400'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        Bước 2/2: Kem & Topping
                      </span>
                    </div>
                  )}

                  {/* Active Mix / Cookware Bowl */}
                  <div className="w-full flex-1 min-h-0 flex items-center justify-center relative">
                    <div
                      className={`w-full h-full max-h-[100px] rounded-2xl border-4 flex flex-wrap items-center justify-center content-center gap-1.5 px-2 py-1 transition-all ${
                        methodMatched
                          ? isDrinks
                            ? 'border-sky-300 bg-gradient-to-b from-slate-800 to-sky-950 shadow-inner'
                            : 'border-orange-300 bg-gradient-to-b from-stone-800 to-amber-950 shadow-inner'
                          : isDrinks
                            ? 'border-sky-400/60 bg-gradient-to-b from-slate-800 to-slate-950 shadow-inner'
                            : 'border-amber-500/50 bg-gradient-to-b from-stone-800 to-stone-950 shadow-inner'
                      }`}
                    >
                      {addedMains.length === 0 &&
                      addedSeasonings.length === 0 &&
                      addedStage2.length === 0 ? (
                        <span className="text-[11px] font-semibold text-slate-400 text-center px-2">
                          {vesselMatched
                            ? isDrinks
                              ? 'Chạm / kéo syrup, cốt trà, đá, topping vào ly'
                              : 'Chạm / kéo nguyên liệu & gia vị vào bếp'
                            : isDrinks
                              ? 'Chọn Ly / Tách / Tô Bingsu trước rồi pha chế'
                              : 'Kéo / chạm Tô hoặc Dĩa trước rồi thêm nguyên liệu'}
                        </span>
                      ) : inStage2Phase ? (
                        <>
                          <span className="px-2 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400 text-emerald-200 text-[10px] font-extrabold">
                            Cốt B1 ✓
                          </span>
                          {addedStage2.map((id) => (
                            <div
                              key={`s2_${id}`}
                              className="w-8 h-8 rounded-lg bg-white/95 border border-violet-300 flex items-center justify-center shadow"
                            >
                              <IngredientIcon id={id} size={25} />
                            </div>
                          ))}
                        </>
                      ) : (
                        [...addedMains, ...addedSeasonings].map((id) => (
                          <div
                            key={id}
                            className="w-8 h-8 rounded-lg bg-white/95 border border-slate-300 flex items-center justify-center shadow"
                          >
                            <IngredientIcon id={id} size={25} />
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Interactive Precision Gauge */}
                  {methodMatched && activeMethodMeta ? (
                    <div className="w-full shrink-0 pt-1.5 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-[10px] font-extrabold">
                        <span className="inline-flex items-center gap-1 text-amber-300">
                          {isDrinks ? (
                            <Gauge className="w-3.5 h-3.5 text-sky-400" />
                          ) : (
                            <Thermometer className="w-3.5 h-3.5 text-orange-400" />
                          )}
                          <span>
                            Chuẩn: {activeMethodMeta.targetMinTemp}
                            {isDrinks ? '%' : '°'}–{activeMethodMeta.targetMaxTemp}
                            {isDrinks ? '%' : '°C'}
                          </span>
                        </span>
                        <span
                          className={`tabular-nums px-1.5 py-0.5 rounded ${
                            isNeedleInZone
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-slate-800 text-slate-200'
                          }`}
                        >
                          {currentGaugeDisplay}
                          {isDrinks ? '%' : '°C'}
                        </span>
                      </div>

                      <div
                        onClick={handleLockTemperature}
                        className="relative w-full h-5 rounded-full bg-slate-800 border border-slate-600 overflow-hidden cursor-pointer"
                      >
                        <div
                          className="absolute inset-0 opacity-75"
                          style={{
                            background: isDrinks
                              ? 'linear-gradient(90deg, #38BDF8 0%, #34D399 45%, #A855F7 80%, #F43F5E 100%)'
                              : 'linear-gradient(90deg, #38BDF8 0%, #FACC15 35%, #F97316 70%, #EF4444 100%)',
                          }}
                        />
                        <div
                          className="absolute inset-y-0 bg-emerald-500/85 border-x-2 border-white shadow-[0_0_8px_rgba(16,185,129,0.9)]"
                          style={{
                            left: `${targetLeftPct}%`,
                            width: `${targetWidthPct}%`,
                          }}
                        />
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
                        {isDrinks
                          ? inStage2Phase
                            ? 'Chốt Topping Bước 2! (Space)'
                            : 'Chốt Pha Chế! (Space)'
                          : 'Chốt Nhiệt Độ! (Space)'}
                      </button>
                    </div>
                  ) : (
                    <div className="w-full flex items-center justify-between gap-2 shrink-0 pt-1 text-[10px] font-bold text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        {isDrinks ? (
                          <Gauge className="w-3.5 h-3.5 text-slate-500" />
                        ) : (
                          <Thermometer className="w-3.5 h-3.5 text-slate-500" />
                        )}
                        <span>
                          {readyForCurrentMethod
                            ? isDrinks
                              ? 'Bấm máy pha chế bên dưới để canh chuẩn!'
                              : 'Bấm chế độ nấu bên dưới để canh nhiệt!'
                            : inStage2Phase
                              ? 'Thêm đủ kem & topping Bước 2 để hoàn thiện'
                              : isDrinks
                                ? 'Đủ ly + nguyên liệu Bước 1 để bật máy pha'
                                : 'Đủ tô/dĩa + nguyên liệu + gia vị để bật bếp'}
                        </span>
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Row 3: 4 Food Methods OR 4 Drink Bar Machines */}
            <div className="grid grid-cols-4 gap-1 shrink-0">
              {currentMethods.map((m) => {
                const isActive = activeMethod === m.id;
                const isTarget =
                  !stationMismatch && currentTargetMethodId === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={!activeDish || dishCompleted || methodMatched}
                    onClick={() => handleSelectCookingMethod(m.id)}
                    className={`py-1.5 px-1 rounded-lg text-[10px] sm:text-[11px] font-extrabold border inline-flex items-center justify-center gap-1 transition-all whitespace-nowrap ${
                      isActive
                        ? isDrinks
                          ? 'bg-sky-600 text-white border-sky-700'
                          : 'bg-orange-600 text-white border-orange-700'
                        : isTarget && readyForCurrentMethod && !activeMethod
                          ? 'bg-amber-100 text-amber-950 border-amber-500 ring-2 ring-amber-400 animate-pulse'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {isDrinks ? (
                      <CupSoda className="w-3 h-3 shrink-0" />
                    ) : (
                      <Flame className="w-3 h-3 shrink-0" />
                    )}
                    <span className="truncate">{m.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Row 4: 8 Food Seasoning Bottles OR 6 Drink Ice/Sugar/Cream Trays */}
            {isDrinks ? (
              <div className="grid grid-cols-6 gap-1 shrink-0">
                {DRINK_TRAY_INGREDIENTS.map((item) => {
                  const qty = pantryStock[item.id] ?? 0;
                  const isNeeded = Boolean(
                    !stationMismatch &&
                      activeDish &&
                      (inStage2Phase
                        ? activeDish.stage2Ingredients?.includes(item.id)
                        : activeDish.mainIngredients.includes(item.id))
                  );
                  const isDone = inStage2Phase
                    ? addedStage2.includes(item.id)
                    : addedMains.includes(item.id);
                  const shouldGlow = Boolean(isNeeded && !isDone && qty > 0);
                  return (
                    <div
                      key={item.id}
                      className={`relative rounded-lg border p-0.5 flex flex-col items-center justify-center transition-all ${
                        isDone
                          ? 'border-2 border-emerald-500 bg-emerald-100/80 opacity-65'
                          : shouldGlow
                            ? 'border-2 border-amber-500 bg-amber-100 ring-2 ring-amber-300/75 shadow-sm'
                            : isNeeded && !isDone && qty <= 0
                              ? 'border-2 border-rose-500 bg-rose-50 ring-2 ring-rose-300/75'
                              : qty <= 0
                                ? 'border-slate-200 bg-slate-100/85'
                                : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <button
                        type="button"
                        draggable={false}
                        title={
                          qty <= 0
                            ? `${item.name} đã hết — bấm + để mua (+${item.restockQty} · ${item.restockPackPrice} Xu)`
                            : `${item.name} (Còn: ${qty})`
                        }
                        onPointerDown={(e) => {
                          if (dishCompleted) return;
                          e.preventDefault();
                          if (qty <= 0) {
                            showQuickToast(
                              `Hết ${item.name}! Bấm dấu + để mua (+${item.restockQty} · ${item.restockPackPrice} Xu).`
                            );
                            return;
                          }
                          setDragGhost({
                            kind: 'ingredient',
                            id: item.id,
                            x: e.clientX,
                            y: e.clientY,
                            startX: e.clientX,
                            startY: e.clientY,
                            dragging: false,
                          });
                        }}
                        className={`w-full flex flex-col items-center justify-center p-0.5 touch-none ${
                          qty <= 0 && !isNeeded && !isDone ? 'opacity-60' : ''
                        }`}
                      >
                        <IngredientIcon id={item.id} size={22} />
                        <span className="text-[8px] font-bold text-slate-700 leading-none mt-0.5 truncate max-w-full">
                          {item.shortName ?? item.name}
                        </span>
                      </button>

                      {qty <= 0 ? (
                        <button
                          type="button"
                          title={`Mua thêm ${item.name} (+${item.restockQty} · ${item.restockPackPrice} Xu)`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onRestockIngredient(item.id);
                          }}
                          className="absolute -top-1 -right-1 h-[18px] px-1 rounded-md bg-rose-600 hover:bg-rose-700 active:scale-95 text-white text-[8.5px] font-extrabold inline-flex items-center gap-0.5 shadow"
                        >
                          <Plus className="w-2.5 h-2.5" />
                          <span>{item.restockPackPrice}</span>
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
            ) : (
              <div className="grid grid-cols-8 gap-1 shrink-0">
                {FOOD_SEASONING_INGREDIENTS.map((seas) => {
                  const qty = pantryStock[seas.id] ?? 0;
                  const isNeeded =
                    !stationMismatch && activeDish?.seasonings.includes(seas.id);
                  const isDone = addedSeasonings.includes(seas.id);
                  const shouldGlow = Boolean(
                    allMainsAdded && isNeeded && !isDone && qty > 0
                  );
                  return (
                    <div
                      key={seas.id}
                      className={`relative rounded-lg border p-0.5 flex flex-col items-center justify-center transition-all ${
                        isDone
                          ? 'border-2 border-emerald-500 bg-emerald-100/80 opacity-65'
                          : shouldGlow
                            ? 'border-2 border-amber-500 bg-amber-100 ring-2 ring-amber-300/75 shadow-sm'
                            : isNeeded && !isDone && qty <= 0
                              ? 'border-2 border-rose-500 bg-rose-50 ring-2 ring-rose-300/75'
                              : qty <= 0
                                ? 'border-slate-200 bg-slate-100/85'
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
                          if (qty <= 0) {
                            showQuickToast(
                              `Hết ${seas.name}! Bấm dấu + để mua (+${seas.restockQty} · ${seas.restockPackPrice} Xu).`
                            );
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
                        className={`w-full flex flex-col items-center justify-center p-0.5 touch-none ${
                          qty <= 0 && !isNeeded && !isDone ? 'opacity-60' : ''
                        }`}
                      >
                        <IngredientIcon id={seas.id} size={22} />
                        <span className="text-[8px] font-bold text-slate-700 leading-none mt-0.5 truncate max-w-full">
                          {seas.shortName ?? seas.name}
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
                          className="absolute -top-1 -right-1 h-[18px] px-1 rounded-md bg-rose-600 hover:bg-rose-700 active:scale-95 text-white text-[8.5px] font-extrabold inline-flex items-center gap-0.5 shadow"
                        >
                          <Plus className="w-2.5 h-2.5" />
                          <span>{seas.restockPackPrice}</span>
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
            )}
          </div>

          {/* RIGHT: 6x4 Visual Pantry (Food) OR 6x4 Barista Syrup, Base & Topping Shelves (Drinks) */}
          <div
            className={`col-span-7 h-full min-h-0 rounded-xl border p-1.5 sm:p-2 grid grid-cols-6 grid-rows-4 gap-1 sm:gap-1.5 shadow-sm overflow-hidden ${
              isDrinks
                ? 'bg-[#F4FAFF] border-sky-300/90'
                : 'bg-[#FFFBF5] border-amber-300/90'
            }`}
          >
            {isDrinks
              ? DRINK_RIGHT_INGREDIENTS.map((ing) =>
                  renderIngredientTile(ing, { compact: true })
                )
              : FOOD_MAIN_INGREDIENTS.map((ing) => renderIngredientTile(ing))}
          </div>
        </div>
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
