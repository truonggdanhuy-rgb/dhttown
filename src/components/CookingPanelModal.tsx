import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Coins,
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
  onRefundIngredients?: (ingredientIds: IngredientId[]) => void;
  onRestockIngredient: (ingredientId: IngredientId, qty: 1 | 5) => void;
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
  onRefundIngredients,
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
  const [restockPickerIngId, setRestockPickerIngId] =
    useState<IngredientId | null>(null);

  const potDropRef = useRef<HTMLDivElement | null>(null);
  const vesselDropRef = useRef<HTMLDivElement | null>(null);
  const dragGhostRef = useRef<DragGhostState | null>(null);
  dragGhostRef.current = dragGhost;
  const needleRatioRef = useRef<number>(0);
  needleRatioRef.current = needleRatio;
  const uncommittedIngsRef = useRef<IngredientId[]>([]);
  const lastAppliedInitialOrderIdRef = useRef<string | null>(initialOrderId);
  const onRefundIngredientsRef = useRef(onRefundIngredients);
  onRefundIngredientsRef.current = onRefundIngredients;

  const refundUncommittedIngredients = useCallback(() => {
    if (uncommittedIngsRef.current.length === 0) return;
    const toRefund = uncommittedIngsRef.current;
    uncommittedIngsRef.current = [];
    onRefundIngredientsRef.current?.(toRefund);
  }, []);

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

  useEffect(() => {
    if (!initialOrderId) {
      lastAppliedInitialOrderIdRef.current = null;
      return;
    }
    if (lastAppliedInitialOrderIdRef.current === initialOrderId) return;
    const ord = acceptedOrders.find((o) => o.orderId === initialOrderId);
    if (!ord) return;
    lastAppliedInitialOrderIdRef.current = initialOrderId;
    refundUncommittedIngredients();
    setSelectedOrderId(ord.orderId);
    setStationMode(DISH_BY_ID[ord.dishId].station);
    resetPrepState();
    setStatusToast(null);
  }, [initialOrderId, acceptedOrders, resetPrepState, refundUncommittedIngredients]);

  useEffect(() => {
    if (
      acceptedOrders.length > 0 &&
      !acceptedOrders.some((o) => o.orderId === selectedOrderId)
    ) {
      const nextOrd = acceptedOrders[0];
      refundUncommittedIngredients();
      setSelectedOrderId(nextOrd.orderId);
      setStationMode(DISH_BY_ID[nextOrd.dishId].station);
      resetPrepState();
      setStatusToast(null);
    }
  }, [acceptedOrders, selectedOrderId, resetPrepState, refundUncommittedIngredients]);

  useEffect(() => {
    return () => {
      refundUncommittedIngredients();
    };
  }, [refundUncommittedIngredients]);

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
    refundUncommittedIngredients();
    setSelectedOrderId(nextId);
    resetPrepState();
    setStatusToast(null);
  };

  const handleSafeClose = useCallback(() => {
    refundUncommittedIngredients();
    onClose();
  }, [refundUncommittedIngredients, onClose]);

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

  const inStage2Phase = Boolean(hasTwoStages && stage1Done);
  const readyForStage1 =
    vesselMatched && allMainsAdded && allSeasoningsAdded && !stage1Done;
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
        uncommittedIngsRef.current = [];
        playCookingTickSound('stage1');
        setStage1Done(true);
        setActiveMethod(null);
        setNeedleRatio(0);
        showQuickToast(
          `Chuẩn ${currentVal}${unit}! Xong Bước 1 — thêm kem & topping Bước 2!`,
          'success'
        );
      } else {
        uncommittedIngsRef.current = [];
        playCookingTickSound('done');
        setDishCompleted(true);
        showQuickToast(`Chuẩn ${currentVal}${unit}! Hoàn thành món!`, 'success');
      }
    } else {
      uncommittedIngsRef.current = [];
      playCookingTickSound('fail');
      if (hasTwoStages && stage1Done) {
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

  useEffect(() => {
    if (!methodMatched || dishCompleted || restockPickerIngId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleLockTemperature();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [methodMatched, dishCompleted, restockPickerIngId, handleLockTemperature]);

  useEffect(() => {
    if (!restockPickerIngId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setRestockPickerIngId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [restockPickerIngId]);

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
      setRestockPickerIngId(ingId);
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

    if (activeDish.station === 'food' && meta.category === 'seasoning') {
      if (!activeDish.seasonings.includes(ingId)) {
        showQuickToast(`Món này không cần ${meta.name}`);
        return;
      }
      if (addedSeasonings.includes(ingId)) return;
      if (!onConsumeIngredient(ingId)) {
        setRestockPickerIngId(ingId);
        return;
      }
      uncommittedIngsRef.current.push(ingId);
      setAddedSeasonings((prev) => [...prev, ingId]);
      setStatusToast(null);
      playCookingTickSound('season');
      return;
    }

    if (hasTwoStages && stage1Done) {
      const s2 = activeDish.stage2Ingredients ?? [];
      if (!s2.includes(ingId)) {
        showQuickToast(`Bước 2 không cần ${meta.name}`);
        return;
      }
      if (addedStage2.includes(ingId)) return;
      if (!onConsumeIngredient(ingId)) {
        setRestockPickerIngId(ingId);
        return;
      }
      uncommittedIngsRef.current.push(ingId);
      setAddedStage2((prev) => [...prev, ingId]);
      setStatusToast(null);
      playCookingTickSound('season');
      return;
    }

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

    if (!activeDish.mainIngredients.includes(ingId)) {
      showQuickToast(`Món này không cần ${meta.name}`);
      return;
    }
    if (addedMains.includes(ingId)) return;
    if (!onConsumeIngredient(ingId)) {
      setRestockPickerIngId(ingId);
      return;
    }
    uncommittedIngsRef.current.push(ingId);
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
  const pickerMeta = restockPickerIngId
    ? INGREDIENT_BY_ID[restockPickerIngId] ?? null
    : null;

  const handleConfirmRestock = (ingId: IngredientId, qty: 1 | 5) => {
    const meta = INGREDIENT_BY_ID[ingId];
    if (!meta) return;
    const cost = meta.unitPrice * qty;
    if (coins < cost) {
      showQuickToast(`Cần ${cost} Xu để mua ${qty} ${meta.name}!`, 'error');
      return;
    }
    onRestockIngredient(ingId, qty);
    setRestockPickerIngId(null);
    playCookingTickSound('drop');
    showQuickToast(`Đã nhập +${qty} ${meta.name}!`, 'success');
  };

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
            ? 'border-2 border-emerald-500 bg-emerald-50/90 opacity-70'
            : needed && stock > 0
              ? isDrinks
                ? 'border-2 border-cyan-500 bg-cyan-50 ring-2 ring-cyan-300/60 shadow-sm'
                : 'border-2 border-amber-500 bg-amber-50 ring-2 ring-amber-300/70 shadow-sm'
              : needed && stock <= 0
                ? 'border-2 border-rose-500 bg-rose-50/95 ring-1 ring-rose-300'
                : stock <= 0
                  ? isDrinks
                    ? 'border-sky-200/80 bg-slate-100/80'
                    : 'border-amber-900/15 bg-stone-100/85'
                  : isDrinks
                    ? 'border-sky-200 bg-white/95 hover:bg-sky-50 shadow-[0_2px_0_rgba(14,116,144,0.12)]'
                    : 'border-amber-900/20 bg-[#FFFDF9] hover:bg-amber-50/80 shadow-[0_2px_0_rgba(120,53,15,0.12)]'
        }`}
      >
        <button
          type="button"
          draggable={false}
          title={
            stock <= 0
              ? `Hết ${ing.name}! Bấm + để mua thêm`
              : `${ing.name} (Còn: ${stock})`
          }
          onPointerDown={(e) => {
            if (dishCompleted) return;
            e.preventDefault();
            if (stock <= 0) {
              setRestockPickerIngId(ing.id);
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
            stock <= 0 && !needed && !isAdded ? 'opacity-55' : ''
          }`}
        >
          <IngredientIcon id={ing.id} size={opts?.compact ? 25 : 29} />
          <span className="text-[8.5px] sm:text-[9px] font-bold text-slate-800 leading-tight mt-0.5 truncate max-w-full px-0.5">
            {opts?.compact ? (ing.shortName ?? ing.name) : ing.name}
          </span>
        </button>

        {stock <= 0 ? (
          <button
            type="button"
            aria-label={`Mua thêm ${ing.name}`}
            title={`Mua thêm ${ing.name}`}
            onClick={(e) => {
              e.stopPropagation();
              setRestockPickerIngId(ing.id);
            }}
            className="absolute top-0.5 right-0.5 w-[20px] h-[20px] rounded-md bg-rose-600 hover:bg-rose-700 active:scale-95 text-white inline-flex items-center justify-center shadow-sm"
          >
            <Plus className="w-3 h-3 stroke-[2.75]" />
          </button>
        ) : (
          <span
            className={`absolute top-0.5 right-0.5 min-w-[17px] h-[15px] px-1 rounded-md text-[8.5px] font-extrabold tabular-nums inline-flex items-center justify-center pointer-events-none ${
              stock <= 3
                ? 'bg-amber-500 text-white'
                : isDrinks
                  ? 'bg-sky-900/85 text-white'
                  : 'bg-[#4A2E1A]/90 text-[#FEF3C7]'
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
      onClick={handleSafeClose}
    >
      <div
        className={`w-[98vw] max-w-[1120px] h-[95dvh] max-h-[690px] rounded-2xl border-2 shadow-2xl flex flex-col overflow-hidden relative transition-colors ${
          isDrinks
            ? 'bg-gradient-to-b from-[#DFEFFA] to-[#CDE4F4] border-[#164E63]'
            : 'bg-gradient-to-b from-[#F5E6D3] to-[#E9D5BC] border-[#5C3A21]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Compact Top Header Bar (h-10 so counters & stove get generous space) */}
        <div
          className={`h-10 px-2 sm:px-3 text-white border-b flex items-center justify-between gap-2 shrink-0 ${
            isDrinks
              ? 'bg-[#0F2233] border-[#254A66]'
              : 'bg-[#281A12] border-[#523524]'
          }`}
        >
          <div className="flex items-center gap-1.5 min-w-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {/* Compact Station Switcher */}
            <div className="flex items-center p-0.5 rounded-lg bg-black/35 border border-white/10 shrink-0">
              <button
                type="button"
                onClick={() => setStationMode('food')}
                className={`h-6.5 px-2 rounded-md text-[10.5px] font-extrabold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 ${
                  !isDrinks
                    ? 'bg-gradient-to-b from-amber-400 to-orange-500 text-stone-950 shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Utensils className="w-3 h-3" />
                <span>Bếp Món Ăn</span>
              </button>
              <button
                type="button"
                onClick={() => setStationMode('drinks')}
                className={`h-6.5 px-2 rounded-md text-[10.5px] font-extrabold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 ${
                  isDrinks
                    ? 'bg-gradient-to-b from-sky-300 to-cyan-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <CupSoda className="w-3 h-3" />
                <span>Quầy Món Nước</span>
              </button>
            </div>

            {acceptedOrders.length === 0 ? (
              <span className="text-[10.5px] font-semibold text-amber-200/90 whitespace-nowrap px-1">
                Chạm món trên đầu khách để nhận đơn!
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
                    className={`h-7 px-1.5 rounded-lg text-[10.5px] font-extrabold whitespace-nowrap inline-flex items-center gap-1 border transition-colors shrink-0 ${
                      isSel
                        ? ordIsDrink
                          ? 'bg-sky-400 text-slate-950 border-sky-200 shadow-sm'
                          : 'bg-amber-400 text-stone-950 border-amber-200 shadow-sm'
                        : 'bg-white/10 text-slate-100 border-white/15 hover:bg-white/15'
                    }`}
                  >
                    <DishPlateArt dishId={ord.dishId} size={19} />
                    <span>{ord.tableLabel}</span>
                  </button>
                );
              })
            )}

            {/* Compact Recipe Chain */}
            {activeDish && (
              <div className="hidden lg:flex items-center gap-1 bg-black/30 border border-white/10 rounded-lg px-1.5 py-0.5 shrink-0">
                <div
                  title={VESSEL_BY_ID[activeDish.vesselId].name}
                  className={`relative p-0.5 rounded ${
                    vesselMatched ? 'bg-emerald-500/25 ring-1 ring-emerald-400' : ''
                  }`}
                >
                  <VesselIcon id={activeDish.vesselId} size={17} />
                </div>
                <span className="text-slate-500 text-[9px]">+</span>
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
                      <IngredientIcon id={id} size={16} />
                    </div>
                  );
                })}
                {activeDish.seasonings.length > 0 && (
                  <>
                    <span className="text-slate-500 text-[9px]">+</span>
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
                          <IngredientIcon id={id} size={15} />
                        </div>
                      );
                    })}
                  </>
                )}
                <span className="text-slate-400 text-[9px]">→</span>
                <span
                  className={`px-1 py-0.5 rounded text-[9.5px] font-bold ${
                    dishCompleted || stage1Done
                      ? 'bg-emerald-500 text-slate-950'
                      : methodMatched && !inStage2Phase
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-white/10 text-amber-200'
                  }`}
                >
                  {COOKING_METHOD_BY_ID[activeDish.cookingMethod].shortLabel}
                </span>

                {hasTwoStages && activeDish.stage2Ingredients && activeDish.stage2Method && (
                  <>
                    <span className="text-sky-300 text-[9px] font-bold px-0.5">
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
                          <IngredientIcon id={id} size={15} />
                        </div>
                      );
                    })}
                    <span className="text-slate-400 text-[9px]">→</span>
                    <span
                      className={`px-1 py-0.5 rounded text-[9.5px] font-bold ${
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
            <span className="hidden sm:inline-flex items-center gap-1 h-6.5 px-2 rounded-lg bg-black/35 border border-white/10 text-amber-300 text-[10.5px] font-extrabold tabular-nums whitespace-nowrap">
              <Coins className="w-3 h-3 text-amber-400" />
              <span>{coins} Xu</span>
            </span>

            {activeDish && missingCostForOrder > 0 && (
              <button
                type="button"
                disabled={coins < missingCostForOrder}
                onClick={() => onRestockMissingForOrder(activeDish.id)}
                title="Mua nhanh nguyên liệu đang thiếu cho đơn này"
                className={`h-6.5 px-2 rounded-lg text-[10.5px] font-bold whitespace-nowrap inline-flex items-center gap-1 ${
                  coins >= missingCostForOrder
                    ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <PackagePlus className="w-3 h-3" />
                <span>Đủ món</span>
              </button>
            )}

            <button
              type="button"
              aria-label="Đóng"
              onClick={handleSafeClose}
              className="w-6.5 h-6.5 rounded-lg bg-white/10 hover:bg-rose-600 flex items-center justify-center transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Compact mobile & tablet recipe strip */}
        {activeDish && (
          <div
            className={`lg:hidden h-7 px-2 border-b flex items-center justify-between gap-2 shrink-0 overflow-x-auto [scrollbar-width:none] ${
              isDrinks
                ? 'bg-[#EAF5FC] border-[#9EC8E2]'
                : 'bg-[#FAF0E2] border-[#D4B38D]'
            }`}
          >
            <div className="flex items-center gap-1 shrink-0">
              <div
                className={`p-0.5 rounded ${
                  vesselMatched ? 'bg-emerald-100 ring-1 ring-emerald-500' : ''
                }`}
              >
                <VesselIcon id={activeDish.vesselId} size={16} />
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
                  <IngredientIcon id={id} size={15} />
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
                  <IngredientIcon id={id} size={14} />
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
                      <IngredientIcon id={id} size={14} />
                    </div>
                  ))}
                  <span className="px-1 py-0.5 rounded text-[9px] font-extrabold bg-violet-100 text-violet-800">
                    {COOKING_METHOD_BY_ID[activeDish.stage2Method].shortLabel}
                  </span>
                </>
              )}
            </div>
            <span className="text-[10px] font-bold text-slate-800 shrink-0">
              {activeDish.name}
            </span>
          </div>
        )}

        {/* Main 12-Col Balanced Counter Workspace (6 cols left + 6 cols right so nothing truncates or clips) */}
        <div className="flex-1 min-h-0 grid grid-cols-12 gap-2 p-2 overflow-hidden">
          {/* LEFT WORKBENCH (6 cols) */}
          <div
            className={`col-span-6 h-full min-h-0 rounded-xl border-2 p-1.5 flex flex-col gap-1.5 shadow-inner overflow-hidden ${
              isDrinks
                ? 'bg-gradient-to-b from-[#F4FAFF] via-[#EAF5FC] to-[#DCEEF9] border-[#6FAFD4]'
                : 'bg-gradient-to-b from-[#FFFBF4] via-[#F7EBDC] to-[#EEDAC2] border-[#B88655]'
            }`}
          >
            {/* Row 1: Vessel Rack + Staging Mat */}
            <div
              className={`grid grid-cols-12 gap-1.5 p-1 rounded-xl border shrink-0 ${
                isDrinks
                  ? 'bg-[#D7ECF9]/85 border-[#8CC0DF]'
                  : 'bg-[#E5CEB2]/85 border-[#C19363]'
              }`}
            >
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
                      className={`rounded-lg border px-0.5 py-0.5 flex flex-col items-center justify-center transition-all touch-none cursor-grab active:cursor-grabbing ${
                        isSel
                          ? 'border-emerald-600 bg-emerald-50 ring-1 ring-emerald-400 shadow-sm'
                          : isNeed
                            ? isDrinks
                              ? 'border-2 border-cyan-500 bg-white shadow-sm'
                              : 'border-2 border-amber-500 bg-white shadow-sm'
                            : isDrinks
                              ? 'border-sky-200 bg-white/95 hover:bg-white'
                              : 'border-amber-900/20 bg-[#FFFDF8] hover:bg-white'
                      }`}
                    >
                      <VesselIcon id={v.id} size={23} />
                      <span className="text-[8px] font-bold text-slate-700 leading-tight mt-0.5 truncate max-w-full">
                        {v.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                ref={vesselDropRef}
                className={`col-span-4 rounded-lg border-2 border-dashed flex flex-col items-center justify-center transition-colors px-1 py-0.5 ${
                  vesselMatched
                    ? 'border-emerald-500 bg-emerald-50/90'
                    : dragHoverTarget === 'vessel'
                      ? 'border-sky-500 bg-sky-100 ring-2 ring-sky-300'
                      : dragGhost?.kind === 'vessel' && dragGhost.dragging
                        ? 'border-sky-400 bg-sky-50'
                        : isDrinks
                          ? 'border-[#73B0D4] bg-[#F7FCFF]'
                          : 'border-[#B8895B] bg-[#FFFDF9]'
                }`}
              >
                {dishCompleted && activeDish ? (
                  <DishPlateArt dishId={activeDish.id} size={34} />
                ) : selectedVessel ? (
                  <>
                    <VesselIcon id={selectedVessel} size={26} />
                    <span className="text-[8px] font-extrabold text-emerald-700 leading-none mt-0.5 truncate max-w-full">
                      {VESSEL_BY_ID[selectedVessel].name}
                    </span>
                  </>
                ) : (
                  <span
                    className={`text-[9px] font-bold text-center leading-tight ${
                      isDrinks ? 'text-sky-700/80' : 'text-amber-900/75'
                    }`}
                  >
                    {isDrinks ? 'Đế Lót Ly' : 'Khay Bày'}
                  </span>
                )}
              </div>
            </div>

            {/* Row 2: Bright, Authentic Prep Counter (Tiled Backsplash + Stainless Stove / Marble Barista Deck) */}
            <div
              ref={potDropRef}
              className={`relative flex-1 min-h-[106px] rounded-xl border-2 flex flex-col justify-between overflow-hidden transition-colors ${
                dishCompleted
                  ? 'border-emerald-500 bg-gradient-to-b from-emerald-50 to-emerald-100'
                  : dragHoverTarget === 'pot'
                    ? isDrinks
                      ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-300'
                      : 'border-amber-500 bg-amber-50 ring-2 ring-amber-300'
                    : isDrinks
                      ? 'border-[#7CB7D8] bg-[#F3FAFF]'
                      : 'border-[#C69363] bg-[#FFF9F0]'
              }`}
            >
              {/* Realistic Kitchen Backsplash Tiles (upper 52%) + Stainless / Marble Countertop Deck (lower 48%) */}
              {!dishCompleted && (
                <>
                  <div
                    className="absolute inset-x-0 top-0 h-[52%] pointer-events-none"
                    style={{
                      backgroundColor: isDrinks ? '#ECF7FE' : '#FFF7EC',
                      backgroundImage: isDrinks
                        ? 'linear-gradient(to right, rgba(125,184,219,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(125,184,219,0.22) 1px, transparent 1px)'
                        : 'linear-gradient(to right, rgba(198,147,99,0.20) 1px, transparent 1px), linear-gradient(to bottom, rgba(198,147,99,0.20) 1px, transparent 1px)',
                      backgroundSize: '26px 18px',
                    }}
                  />
                  <div
                    className={`absolute inset-x-0 bottom-0 h-[48%] border-t-2 pointer-events-none ${
                      isDrinks
                        ? 'bg-gradient-to-b from-[#DCEEF8] to-[#C8E2F2] border-[#93C5E2]'
                        : 'bg-gradient-to-b from-[#E5E7EB] via-[#D6DCE2] to-[#C2C9D2] border-[#9CA3AF]'
                    }`}
                  />
                </>
              )}

              {/* Toast & Mismatch Overlays */}
              {statusToast && (
                <div className="absolute top-1.5 inset-x-2 z-20 text-center pointer-events-none">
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

              {stationMismatch && activeDish && !dishCompleted && (
                <button
                  type="button"
                  onClick={() => setStationMode(activeDish.station)}
                  className="absolute top-1.5 inset-x-2 z-20 mx-auto max-w-fit px-2.5 py-0.5 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 text-[10px] font-extrabold shadow"
                >
                  Đơn "{activeDish.name}" ở{' '}
                  {activeDish.station === 'drinks' ? 'Quầy Nước' : 'Bếp Ăn'} · Bấm về
                </button>
              )}

              {dishCompleted && activeOrder && activeDish ? (
                <div className="relative z-10 my-auto flex flex-col items-center gap-1.5 text-center w-full p-2">
                  <DishPlateArt dishId={activeDish.id} size={62} />
                  <div className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-emerald-600 text-white text-xs font-extrabold shadow">
                    <Check className="w-3.5 h-3.5" />
                    <span>Đang tự mang ra {activeOrder.tableLabel}...</span>
                  </div>
                </div>
              ) : (
                <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-3 py-1.5">
                  {/* Compact 2-stage indicator when crafting layered drinks */}
                  {activeDish && hasTwoStages && activeDish.station === stationMode && (
                    <div className="flex items-center gap-1.5 mb-1 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[9.5px] font-extrabold border ${
                          stage1Done
                            ? 'bg-emerald-100 border-emerald-400 text-emerald-800'
                            : 'bg-sky-100 border-sky-400 text-sky-900'
                        }`}
                      >
                        {stage1Done ? 'Bước 1: Cốt ✓' : 'Bước 1: Pha Cốt'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[9.5px] font-extrabold border ${
                          stage1Done
                            ? 'bg-violet-100 border-violet-500 text-violet-900'
                            : 'bg-white/80 border-slate-300 text-slate-500'
                        }`}
                      >
                        Bước 2: Kem & Topping
                      </span>
                    </div>
                  )}

                  {/* Authentic Centerpiece Cookware / Crystal Barista Mixing Vessel */}
                  <div className="relative w-full max-w-[380px] flex items-center justify-center">
                    {/* Gas Burner Grate & Flame Glow underneath (Food) OR Stainless Drip Mat (Drinks) */}
                    {isDrinks ? (
                      <div
                        className={`absolute -bottom-2 inset-x-8 h-3.5 rounded-full border transition-all ${
                          methodMatched
                            ? 'bg-cyan-300/55 border-cyan-500 shadow-[0_0_12px_rgba(34,211,238,0.65)]'
                            : 'bg-[#CBDCE8] border-[#96B8CE]'
                        }`}
                      />
                    ) : (
                      <div className="absolute -bottom-2.5 inset-x-10 flex flex-col items-center pointer-events-none">
                        <div
                          className={`w-full h-3.5 rounded-full border-2 transition-all ${
                            methodMatched
                              ? 'bg-gradient-to-r from-orange-500 via-amber-300 to-orange-500 border-orange-700 shadow-[0_0_14px_rgba(249,115,22,0.85)]'
                              : 'bg-[#475569] border-[#334155]'
                          }`}
                        />
                      </div>
                    )}

                    {/* Left & Right Pan / Shaker Handles */}
                    <div
                      className={`hidden sm:flex items-center justify-center w-4 h-6 rounded-l-lg border-y-2 border-l-2 shrink-0 ${
                        isDrinks
                          ? 'bg-gradient-to-b from-[#E2E8F0] to-[#94A3B8] border-[#475569]'
                          : 'bg-gradient-to-b from-[#A16236] to-[#6B3A19] border-[#451A03]'
                      }`}
                    />

                    {/* Bright High-Contrast Interior Vessel */}
                    <div
                      className={`relative flex-1 min-h-[68px] max-h-[86px] rounded-[18px] border-[3px] px-2.5 py-1.5 flex flex-wrap items-center justify-center content-center gap-1.5 shadow-md transition-all ${
                        isDrinks
                          ? methodMatched
                            ? 'border-[#0284C7] bg-gradient-to-b from-[#FFFFFF] via-[#E6F7FF] to-[#CCEFFF] shadow-[inset_0_2px_8px_rgba(14,165,233,0.22)]'
                            : 'border-[#6488A1] bg-gradient-to-b from-[#FFFFFF] via-[#F4FAFF] to-[#E3F2FD]'
                          : methodMatched
                            ? 'border-[#B45309] bg-gradient-to-b from-[#FFFDF7] via-[#FEF3C7] to-[#FDE68A] shadow-[inset_0_2px_10px_rgba(234,88,12,0.25)]'
                            : 'border-[#9A5B2C] bg-gradient-to-b from-[#FFFDF9] via-[#FAF3E8] to-[#F1E2CC]'
                      }`}
                    >
                      {addedMains.length === 0 &&
                      addedSeasonings.length === 0 &&
                      addedStage2.length === 0 ? (
                        <span
                          className={`text-[11px] font-bold text-center px-2 ${
                            isDrinks ? 'text-sky-900/70' : 'text-amber-950/65'
                          }`}
                        >
                          {vesselMatched
                            ? isDrinks
                              ? 'Thả syrup, cốt trà, đá & topping vào bình pha'
                              : 'Thả nguyên liệu & gia vị vào chảo nấu'
                            : isDrinks
                              ? 'Chọn Ly / Tách / Tô Bingsu ở trên trước'
                              : 'Chọn Tô / Dĩa / Nồi ở trên trước'}
                        </span>
                      ) : inStage2Phase ? (
                        <>
                          <span className="px-2 py-0.5 rounded-md bg-emerald-100 border border-emerald-500 text-emerald-900 text-[10px] font-extrabold">
                            Cốt B1 ✓
                          </span>
                          {addedStage2.map((id) => (
                            <div
                              key={`s2_${id}`}
                              className="w-7.5 h-7.5 rounded-lg bg-white border border-violet-300 flex items-center justify-center shadow-sm"
                            >
                              <IngredientIcon id={id} size={23} />
                            </div>
                          ))}
                        </>
                      ) : (
                        [...addedMains, ...addedSeasonings].map((id) => (
                          <div
                            key={id}
                            className={`w-7.5 h-7.5 rounded-lg bg-white border flex items-center justify-center shadow-sm ${
                              isDrinks ? 'border-sky-300' : 'border-amber-300'
                            }`}
                          >
                            <IngredientIcon id={id} size={23} />
                          </div>
                        ))
                      )}
                    </div>

                    <div
                      className={`hidden sm:flex items-center justify-center w-4 h-6 rounded-r-lg border-y-2 border-r-2 shrink-0 ${
                        isDrinks
                          ? 'bg-gradient-to-b from-[#E2E8F0] to-[#94A3B8] border-[#475569]'
                          : 'bg-gradient-to-b from-[#A16236] to-[#6B3A19] border-[#451A03]'
                      }`}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Row 3: Dedicated Unclipped Gauge & Action Strip (Never Overlapped or Cut Off!) */}
            {!dishCompleted && (
              <div
                className={`shrink-0 rounded-xl border px-2.5 py-1.5 flex flex-col gap-1 ${
                  isDrinks
                    ? 'bg-white/95 border-[#89C0DF]'
                    : 'bg-[#FFFDF8] border-[#C99B6B]'
                }`}
              >
                {methodMatched && activeMethodMeta ? (
                  <>
                    <div className="flex items-center justify-between text-[10.5px] font-extrabold">
                      <span
                        className={`inline-flex items-center gap-1 ${
                          isDrinks ? 'text-sky-900' : 'text-amber-950'
                        }`}
                      >
                        {isDrinks ? (
                          <Gauge className="w-3.5 h-3.5 text-sky-600" />
                        ) : (
                          <Thermometer className="w-3.5 h-3.5 text-orange-600" />
                        )}
                        <span className="tabular-nums">
                          Chuẩn: {activeMethodMeta.targetMinTemp}
                          {isDrinks ? '%' : '°'}–{activeMethodMeta.targetMaxTemp}
                          {isDrinks ? '%' : '°C'}
                        </span>
                      </span>
                      <span
                        className={`tabular-nums px-2 py-0.5 rounded-md font-extrabold ${
                          isNeedleInZone
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-800 text-white'
                        }`}
                      >
                        {currentGaugeDisplay}
                        {isDrinks ? '%' : '°C'}
                      </span>
                    </div>

                    <div
                      onClick={handleLockTemperature}
                      className="relative w-full h-4.5 rounded-full bg-slate-200 border border-slate-400 overflow-hidden cursor-pointer"
                    >
                      <div
                        className="absolute inset-0 opacity-85"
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
                        className="absolute top-0 bottom-0 w-2 -ml-1 bg-white border-2 border-slate-950 shadow-md"
                        style={{ left: `${needleRatio * 100}%` }}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleLockTemperature}
                      className={`w-full py-1.5 rounded-lg text-xs font-extrabold transition-transform active:scale-[0.98] shadow ${
                        isNeedleInZone
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                          : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                      }`}
                    >
                      {isDrinks
                        ? inStage2Phase
                          ? 'Chốt Topping Bước 2! (Space)'
                          : 'Chốt Pha Chế! (Space)'
                        : 'Chốt Nhiệt Độ! (Space)'}
                    </button>
                  </>
                ) : (
                  <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold text-slate-600 py-0.5">
                    <span className="inline-flex items-center gap-1.5 truncate">
                      {isDrinks ? (
                        <Gauge className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                      ) : (
                        <Thermometer className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                      )}
                      <span className="truncate">
                        {readyForCurrentMethod
                          ? isDrinks
                            ? 'Bấm máy pha chế bên dưới để canh chuẩn!'
                            : 'Bấm nút bếp bên dưới để canh nhiệt!'
                          : inStage2Phase
                            ? 'Thêm đủ kem & topping Bước 2 để bật máy'
                            : isDrinks
                              ? 'Đủ ly + nguyên liệu Bước 1 để bật máy'
                              : 'Đủ dụng cụ + nguyên liệu + gia vị để bật bếp'}
                      </span>
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Row 4: Full-Label Appliance Controls (No Truncation) */}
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
                    className={`py-1.5 px-1 rounded-lg text-[10.5px] font-extrabold border border-b-2 inline-flex items-center justify-center gap-1 transition-all whitespace-nowrap ${
                      isActive
                        ? isDrinks
                          ? 'bg-sky-600 text-white border-sky-800 shadow-inner'
                          : 'bg-orange-600 text-white border-orange-800 shadow-inner'
                        : isTarget && readyForCurrentMethod && !activeMethod
                          ? isDrinks
                            ? 'bg-cyan-100 text-sky-950 border-cyan-600 ring-2 ring-cyan-300'
                            : 'bg-amber-100 text-amber-950 border-amber-600 ring-2 ring-amber-300'
                          : isDrinks
                            ? 'bg-white text-slate-700 border-sky-300 hover:bg-sky-50'
                            : 'bg-[#FFFDF9] text-stone-800 border-amber-900/25 hover:bg-amber-50'
                    }`}
                  >
                    {isDrinks ? (
                      <CupSoda className="w-3 h-3 shrink-0" />
                    ) : (
                      <Flame className="w-3 h-3 shrink-0" />
                    )}
                    <span>{m.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Row 5: Oak Spice Shelf (Food) OR Chilled Drink Tray (Drinks) */}
            <div
              className={`rounded-xl border p-1 shrink-0 ${
                isDrinks
                  ? 'bg-[#C9E5F5] border-[#7DB8DB]'
                  : 'bg-[#DFC6A6] border-[#B68857]'
              }`}
            >
              {isDrinks ? (
                <div className="grid grid-cols-6 gap-1">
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
                            ? 'border-2 border-emerald-500 bg-emerald-50 opacity-70'
                            : shouldGlow
                              ? 'border-2 border-cyan-500 bg-cyan-50 ring-2 ring-cyan-300/70 shadow-sm'
                              : isNeeded && !isDone && qty <= 0
                                ? 'border-2 border-rose-500 bg-rose-50 ring-1 ring-rose-300'
                                : qty <= 0
                                  ? 'border-sky-200 bg-slate-100/85'
                                  : 'border-sky-200 bg-white/95 hover:bg-sky-50'
                        }`}
                      >
                        <button
                          type="button"
                          draggable={false}
                          title={
                            qty <= 0
                              ? `${item.name} đã hết — bấm + để mua thêm`
                              : `${item.name} (Còn: ${qty})`
                          }
                          onPointerDown={(e) => {
                            if (dishCompleted) return;
                            e.preventDefault();
                            if (qty <= 0) {
                              setRestockPickerIngId(item.id);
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
                            qty <= 0 && !isNeeded && !isDone ? 'opacity-55' : ''
                          }`}
                        >
                          <IngredientIcon id={item.id} size={20} />
                          <span className="text-[7.5px] font-bold text-slate-700 leading-none mt-0.5 truncate max-w-full">
                            {item.shortName ?? item.name}
                          </span>
                        </button>

                        {qty <= 0 ? (
                          <button
                            type="button"
                            aria-label={`Mua thêm ${item.name}`}
                            title={`Mua thêm ${item.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setRestockPickerIngId(item.id);
                            }}
                            className="absolute -top-1 -right-1 w-[18px] h-[18px] rounded-md bg-rose-600 hover:bg-rose-700 active:scale-95 text-white inline-flex items-center justify-center shadow"
                          >
                            <Plus className="w-3 h-3 stroke-[2.75]" />
                          </button>
                        ) : (
                          <span className="absolute -top-1 -right-1 min-w-[15px] h-[14px] px-0.5 rounded-full bg-sky-900 text-white text-[8px] font-extrabold flex items-center justify-center tabular-nums pointer-events-none">
                            {qty}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-8 gap-1">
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
                            ? 'border-2 border-emerald-500 bg-emerald-50 opacity-70'
                            : shouldGlow
                              ? 'border-2 border-amber-500 bg-amber-50 ring-2 ring-amber-300/75 shadow-sm'
                              : isNeeded && !isDone && qty <= 0
                                ? 'border-2 border-rose-500 bg-rose-50 ring-1 ring-rose-300'
                                : qty <= 0
                                  ? 'border-amber-900/15 bg-stone-100/85'
                                  : 'border-amber-900/20 bg-[#FFFDF9] hover:bg-amber-50'
                        }`}
                      >
                        <button
                          type="button"
                          draggable={false}
                          title={
                            qty <= 0
                              ? `${seas.name} đã hết — bấm + để mua thêm`
                              : `${seas.name} (Còn: ${qty})`
                          }
                          onPointerDown={(e) => {
                            if (dishCompleted) return;
                            e.preventDefault();
                            if (qty <= 0) {
                              setRestockPickerIngId(seas.id);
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
                            qty <= 0 && !isNeeded && !isDone ? 'opacity-55' : ''
                          }`}
                        >
                          <IngredientIcon id={seas.id} size={20} />
                          <span className="text-[7.5px] font-bold text-slate-700 leading-none mt-0.5 truncate max-w-full">
                            {seas.shortName ?? seas.name}
                          </span>
                        </button>

                        {qty <= 0 ? (
                          <button
                            type="button"
                            aria-label={`Mua thêm ${seas.name}`}
                            title={`Mua thêm ${seas.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setRestockPickerIngId(seas.id);
                            }}
                            className="absolute -top-1 -right-1 w-[18px] h-[18px] rounded-md bg-rose-600 hover:bg-rose-700 active:scale-95 text-white inline-flex items-center justify-center shadow"
                          >
                            <Plus className="w-3 h-3 stroke-[2.75]" />
                          </button>
                        ) : (
                          <span className="absolute -top-1 -right-1 min-w-[15px] h-[14px] px-0.5 rounded-full bg-[#4A2E1A] text-[#FEF3C7] text-[8px] font-extrabold flex items-center justify-center tabular-nums pointer-events-none">
                            {qty}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT PANTRY (6 cols, clean full-height 6x4 shelves without extra header text) */}
          <div
            className={`col-span-6 h-full min-h-0 rounded-xl border-2 p-2 grid grid-cols-6 grid-rows-4 gap-1.5 shadow-inner overflow-hidden ${
              isDrinks
                ? 'bg-gradient-to-b from-[#E0F2FE] via-[#D2EAF9] to-[#C2E1F5] border-[#6FAFD4]'
                : 'bg-gradient-to-b from-[#EAD7BE] via-[#E1C9AA] to-[#D6B995] border-[#B88655]'
            }`}
          >
            {isDrinks
              ? DRINK_RIGHT_INGREDIENTS.map((ing) =>
                  renderIngredientTile(ing, { compact: true })
                )
              : FOOD_MAIN_INGREDIENTS.map((ing) => renderIngredientTile(ing))}
          </div>
        </div>

        {/* Quantity Restock Picker Modal (Choose 1 or 5 — Prices Shown Here Only) */}
        {pickerMeta && (
          <div
            className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/55 backdrop-blur-[1px] p-3"
            onClick={() => setRestockPickerIngId(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-[330px] rounded-2xl border-2 p-4 shadow-2xl flex flex-col gap-3 ${
                isDrinks
                  ? 'bg-[#F4FAFF] border-sky-700 text-slate-900'
                  : 'bg-[#FFFBF4] border-[#6E3D1C] text-stone-900'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${
                      isDrinks
                        ? 'bg-sky-50 border-sky-200'
                        : 'bg-amber-50 border-amber-200'
                    }`}
                  >
                    <IngredientIcon id={pickerMeta.id} size={38} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-extrabold leading-tight truncate">
                      Nhập {pickerMeta.name}
                    </h4>
                    <p className="text-xs font-semibold text-slate-600 mt-0.5 tabular-nums">
                      Đơn giá: {pickerMeta.unitPrice} Xu / phần · Hiện có:{' '}
                      {coins} Xu
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Đóng bảng mua nguyên liệu"
                  onClick={() => setRestockPickerIngId(null)}
                  className="w-7 h-7 rounded-lg bg-slate-200/80 hover:bg-rose-500 hover:text-white flex items-center justify-center transition-colors shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {([1, 5] as const).map((qty) => {
                  const totalCost = pickerMeta.unitPrice * qty;
                  const canAfford = coins >= totalCost;
                  return (
                    <button
                      key={qty}
                      type="button"
                      disabled={!canAfford}
                      onClick={() => handleConfirmRestock(pickerMeta.id, qty)}
                      className={`rounded-xl border-2 py-2.5 px-3 flex flex-col items-center justify-center gap-1 transition-all ${
                        canAfford
                          ? isDrinks
                            ? 'bg-white border-sky-500 hover:bg-sky-50 active:scale-[0.98] shadow-sm'
                            : 'bg-white border-amber-600 hover:bg-amber-50 active:scale-[0.98] shadow-sm'
                          : 'bg-slate-100 border-slate-200 opacity-55 cursor-not-allowed'
                      }`}
                    >
                      <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                        Mua x{qty}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-extrabold tabular-nums ${
                          canAfford ? 'text-amber-700' : 'text-rose-600'
                        }`}
                      >
                        <Coins className="w-3.5 h-3.5 text-amber-500" />
                        <span>{totalCost} Xu</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setRestockPickerIngId(null)}
                className="w-full py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold transition-colors"
              >
                Đóng
              </button>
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
