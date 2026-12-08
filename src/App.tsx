import React, { useEffect, useMemo, useState } from 'react';
import {
  Backpack,
  Home,
  Minus,
  Plus,
  RotateCw,
  Smartphone,
  Smile,
  Store,
  Trees,
} from 'lucide-react';
import { ActionMenu } from './components/ActionMenu';
import { BagModal, EditModeDock } from './components/BagModal';
import { HouseGameplayCanvas } from './components/HouseGameplayCanvas';
import { PhoneOverlay } from './components/PhoneOverlay';
import { ShopModal } from './components/ShopModal';
import { XomCuiCanvas } from './components/XomCuiCanvas';
import {
  DEFAULT_AVATAR_CONFIG,
  DEFAULT_HOUSE_THEMES,
  FURNITURE_CATALOG,
} from './data/catalog';
import { HOUSE_ROOMS_META, RoomDef, RoomId } from './engine/houseWorld';
import {
  AvatarConfig,
  CharacterAction,
  FloorPatternId,
  FurnitureItemId,
  HouseThemeMap,
  PlacedFurnitureItem,
  WallPatternId,
} from './types/avatar';

const EMPTY_INVENTORY = Object.fromEntries(
  FURNITURE_CATALOG.map((item) => [item.id, 0])
) as Record<FurnitureItemId, number>;

const FLOOR_PAINT_PATTERN_MAP: Partial<Record<FurnitureItemId, FloorPatternId>> = {
  paint_floor_vn_tile: 'vn_tile',
  paint_floor_jp_tatami: 'jp_tatami',
  paint_floor_eu_herringbone: 'eu_herringbone',
  paint_floor_med_terracotta: 'med_terracotta',
  paint_floor_nordic_cream: 'nordic_cream',
};

const WALL_PAINT_PATTERN_MAP: Partial<Record<FurnitureItemId, WallPatternId>> = {
  paint_wall_daisy: 'daisy',
  paint_wall_nordic_sage: 'nordic_sage',
  paint_wall_jp_shoji: 'jp_shoji',
  paint_wall_eu_wainscot: 'eu_wainscot',
  paint_wall_med_lime: 'med_lime',
};

export default function App() {
  const [config, setConfig] = useState<AvatarConfig>(DEFAULT_AVATAR_CONFIG);
  const [manualAction, setManualAction] = useState<CharacterAction | null>(
    null
  );
  const [houseThemes, setHouseThemes] =
    useState<HouseThemeMap>(DEFAULT_HOUSE_THEMES);
  const [activeRoomId, setActiveRoomId] = useState<RoomDef['id']>('living');

  const [phoneOpen, setPhoneOpen] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);

  const [coins, setCoins] = useState<number>(100);
  const [inventoryCounts, setInventoryCounts] =
    useState<Record<FurnitureItemId, number>>(EMPTY_INVENTORY);
  const [placedItems, setPlacedItems] = useState<PlacedFurnitureItem[]>([]);
  const [shopOpen, setShopOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(
    null
  );
  const [sittingInstanceId, setSittingInstanceId] = useState<string | null>(
    null
  );
  const [activeMap, setActiveMap] = useState<'house' | 'xom_cui'>('xom_cui');
  const [zoom, setZoom] = useState<number>(1);
  const [isPortrait, setIsPortrait] = useState(false);

  const handleSwitchMap = (nextMap: 'house' | 'xom_cui') => {
    if (nextMap === activeMap) return;
    setActiveMap(nextMap);
    setBagOpen(false);
    setShopOpen(false);
    setIsEditMode(false);
    setSelectedInstanceId(null);
    setSittingInstanceId(null);
    setManualAction(null);
    setZoom((z) =>
      nextMap === 'house' ? Math.max(1, Math.min(2.5, z)) : Math.max(0.55, Math.min(2.5, z))
    );
  };

  const adjustZoom = (delta: number) => {
    const minZ = activeMap === 'xom_cui' ? 0.55 : 1;
    setZoom((prev) =>
      Math.max(minZ, Math.min(2.5, Number((prev + delta).toFixed(2))))
    );
  };

  useEffect(() => {
    const checkOrientation = () => {
      setIsPortrait(
        window.innerHeight > window.innerWidth && window.innerWidth < 900
      );
    };
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    return () => window.removeEventListener('resize', checkOrientation);
  }, []);

  const placedCounts = useMemo(() => {
    const counts: Record<FurnitureItemId, number> = { ...EMPTY_INVENTORY };
    for (const item of placedItems) {
      counts[item.itemId] = (counts[item.itemId] ?? 0) + 1;
    }
    return counts;
  }, [placedItems]);

  // Apply placed paint buckets dynamically over base houseThemes
  const effectiveHouseThemes = useMemo<HouseThemeMap>(() => {
    const next: HouseThemeMap = {};
    for (const [rid, style] of Object.entries(houseThemes)) {
      next[rid] = { ...style, wallPattern: undefined, floorPattern: undefined };
    }
    for (const item of placedItems) {
      if (!next[item.roomId]) continue;
      const floorPat = FLOOR_PAINT_PATTERN_MAP[item.itemId];
      if (floorPat) {
        next[item.roomId] = {
          ...next[item.roomId],
          floorPattern: floorPat,
        };
      }
      const wallPat = WALL_PAINT_PATTERN_MAP[item.itemId];
      if (wallPat) {
        next[item.roomId] = {
          ...next[item.roomId],
          wallPattern: wallPat,
        };
      }
    }
    return next;
  }, [houseThemes, placedItems]);

  const handleSelectAction = (act: CharacterAction) => {
    setSittingInstanceId(null);
    setManualAction((prev) => (prev === act ? null : act));
  };

  const handleUpdateRoomTheme = (
    roomId: RoomDef['id'],
    patch: Partial<{ wallColor: string; wainscotColor: string; floorColor: string }>
  ) => {
    setHouseThemes((prev) => ({
      ...prev,
      [roomId]: {
        ...prev[roomId],
        ...patch,
      },
    }));
  };

  const handleBuyItem = (itemId: FurnitureItemId) => {
    const meta = FURNITURE_CATALOG.find((c) => c.id === itemId);
    if (!meta || coins < meta.price) return;
    const isPaint =
      meta.category === 'floor_paint' || meta.category === 'wall_paint';
    if (isPaint && (inventoryCounts[itemId] ?? 0) >= 5) return;

    setCoins((c) => c - meta.price);
    setInventoryCounts((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] ?? 0) + 1,
    }));
  };

  const handlePlaceFromBag = (itemId: FurnitureItemId) => {
    const total = inventoryCounts[itemId] ?? 0;
    const placed = placedCounts[itemId] ?? 0;
    if (total - placed <= 0) return;

    const meta = FURNITURE_CATALOG.find((c) => c.id === itemId);
    if (!meta) return;

    const isPaint =
      meta.category === 'floor_paint' || meta.category === 'wall_paint';
    let targetRoom: RoomId = activeRoomId;

    // One floor paint & one wall paint per room
    if (isPaint) {
      const roomHasSameCategoryPaint = (rid: RoomId) =>
        placedItems.some((it) => {
          const itMeta = FURNITURE_CATALOG.find((c) => c.id === it.itemId);
          return it.roomId === rid && itMeta?.category === meta.category;
        });

      if (roomHasSameCategoryPaint(targetRoom)) {
        const altRoom = HOUSE_ROOMS_META.find(
          (r) => !roomHasSameCategoryPaint(r.id)
        );
        if (!altRoom) return;
        targetRoom = altRoom.id;
      }
    }

    const sameRoomCount = placedItems.filter(
      (it) => it.roomId === targetRoom
    ).length;
    const staggerX = ((sameRoomCount % 5) - 2) * 0.1;

    const newInstance: PlacedFurnitureItem = {
      instanceId: `${itemId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      itemId,
      roomId: targetRoom,
      rx: Math.max(0.15, Math.min(0.85, 0.5 + staggerX)),
      ry: meta.category === 'wall' ? 0.45 : isPaint ? 0.78 : 0.55,
    };

    setPlacedItems((prev) => [...prev, newInstance]);
    setSelectedInstanceId(newInstance.instanceId);
    setBagOpen(false);
    setShopOpen(false);
    setPhoneOpen(false);
    setActionMenuOpen(false);
    setIsEditMode(true);
  };

  const handleMoveInstance = (
    instanceId: string,
    roomId: RoomId,
    rx: number,
    ry: number,
    supportInstanceId?: string
  ) => {
    setPlacedItems((prev) => {
      const target = prev.find((it) => it.instanceId === instanceId);
      if (!target) return prev;

      const meta = FURNITURE_CATALOG.find((c) => c.id === target.itemId);
      const isPaint =
        meta?.category === 'floor_paint' || meta?.category === 'wall_paint';

      let finalRoomId = roomId;
      if (isPaint && finalRoomId !== target.roomId && meta) {
        const occupied = prev.some((it) => {
          if (it.instanceId === instanceId) return false;
          const itMeta = FURNITURE_CATALOG.find((c) => c.id === it.itemId);
          return it.roomId === finalRoomId && itMeta?.category === meta.category;
        });
        if (occupied) {
          finalRoomId = target.roomId as RoomId;
        }
      }

      return prev.map((it) => {
        if (it.instanceId === instanceId) {
          return {
            ...it,
            roomId: finalRoomId,
            rx,
            ry,
            supportInstanceId,
          };
        }
        // Keep stacked items in the same room if their support parent moves between rooms
        if (it.supportInstanceId === instanceId) {
          return {
            ...it,
            roomId: finalRoomId,
          };
        }
        return it;
      });
    });
  };

  const handleStoreSelected = () => {
    if (!selectedInstanceId) return;
    if (sittingInstanceId === selectedInstanceId) {
      setSittingInstanceId(null);
    }
    setPlacedItems((prev) => {
      const target = prev.find((it) => it.instanceId === selectedInstanceId);
      if (!target) return prev;
      return prev
        .filter((it) => it.instanceId !== selectedInstanceId)
        .map((it) =>
          it.supportInstanceId === selectedInstanceId
            ? {
                ...it,
                supportInstanceId: undefined,
                rx: target.rx,
                ry: target.ry,
              }
            : it
        );
    });
    setSelectedInstanceId(null);
  };

  const selectedPlacedItem = placedItems.find(
    (it) => it.instanceId === selectedInstanceId
  );
  const selectedItemName = selectedPlacedItem
    ? FURNITURE_CATALOG.find((c) => c.id === selectedPlacedItem.itemId)?.name ??
      null
    : null;

  return (
    <main
      className={`relative w-dvw h-dvh overflow-hidden select-none ${
        activeMap === 'xom_cui' ? 'bg-[#3C8E38]' : 'bg-[#4A3423]'
      }`}
    >
      {/* Fullscreen Gameplay Map */}
      {activeMap === 'xom_cui' ? (
        <XomCuiCanvas
          config={config}
          manualAction={manualAction}
          onClearManualAction={() => setManualAction(null)}
          zoom={zoom}
          onZoomChange={setZoom}
        />
      ) : (
        <HouseGameplayCanvas
          config={config}
          manualAction={manualAction}
          onClearManualAction={() => setManualAction(null)}
          houseThemes={effectiveHouseThemes}
          onActiveRoomChange={setActiveRoomId}
          placedItems={placedItems}
          isEditMode={isEditMode}
          selectedInstanceId={selectedInstanceId}
          onSelectInstance={setSelectedInstanceId}
          onMoveInstance={handleMoveInstance}
          sittingInstanceId={sittingInstanceId}
          onSitOnChair={setSittingInstanceId}
          zoom={zoom}
          onZoomChange={setZoom}
        />
      )}

      {/* Top-Left Compact HUD: Map Switcher + House Furniture Tools */}
      <div className="fixed top-2 left-2 sm:top-2.5 sm:left-2.5 z-20 flex items-center gap-1.5">
        <div className="flex items-center rounded-xl border border-slate-700 bg-white/95 p-0.5 shadow-md">
          <button
            type="button"
            onClick={() => handleSwitchMap('xom_cui')}
            className={`flex items-center gap-1 h-7 sm:h-8 px-2.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
              activeMap === 'xom_cui'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-700 hover:bg-emerald-50'
            }`}
          >
            <Trees className="w-3.5 h-3.5 shrink-0" />
            <span>Xóm Củi</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMap('house')}
            className={`flex items-center gap-1 h-7 sm:h-8 px-2.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
              activeMap === 'house'
                ? 'bg-amber-600 text-white'
                : 'text-slate-700 hover:bg-amber-50'
            }`}
          >
            <Home className="w-3.5 h-3.5 shrink-0" />
            <span>Về Nhà</span>
          </button>
        </div>

        {activeMap === 'house' && (
          <>
            <button
              type="button"
              aria-label="Túi nội thất"
              onClick={() => {
                setShopOpen(false);
                setPhoneOpen(false);
                setActionMenuOpen(false);
                setBagOpen((v) => !v);
              }}
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl border shadow-md flex items-center justify-center transition-transform active:scale-95 ${
                bagOpen || isEditMode
                  ? 'bg-sky-500 border-sky-900 text-white'
                  : 'bg-white/95 border-slate-700 text-slate-800 hover:bg-sky-50'
              }`}
            >
              <Backpack className="w-4 h-4" />
            </button>

            <button
              type="button"
              aria-label="Shop nội thất"
              onClick={() => {
                setBagOpen(false);
                setPhoneOpen(false);
                setActionMenuOpen(false);
                setShopOpen((v) => !v);
              }}
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl border shadow-md flex items-center justify-center transition-transform active:scale-95 ${
                shopOpen
                  ? 'bg-amber-400 border-amber-800 text-slate-900'
                  : 'bg-white/95 border-slate-700 text-amber-800 hover:bg-amber-50'
              }`}
            >
              <Store className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {/* Top-Right Compact Zoom Controls */}
      <div className="fixed top-2 right-2 sm:top-2.5 sm:right-2.5 z-20 flex items-center gap-1 rounded-xl border border-slate-700 bg-white/95 p-0.5 shadow-md">
        <button
          type="button"
          aria-label="Thu nhỏ"
          onClick={() => adjustZoom(-0.2)}
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-slate-800 hover:bg-slate-100 active:scale-95"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          aria-label="Phóng to"
          onClick={() => adjustZoom(0.2)}
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-slate-800 hover:bg-slate-100 active:scale-95"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Bottom-Right Compact HUD: Action + Phone */}
      <div className="fixed bottom-2 right-2 sm:bottom-2.5 sm:right-2.5 z-20 flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Hành động"
          onClick={() => {
            setPhoneOpen(false);
            setShopOpen(false);
            setBagOpen(false);
            setActionMenuOpen((v) => !v);
          }}
          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl border shadow-md flex items-center justify-center transition-transform active:scale-95 ${
            actionMenuOpen || manualAction
              ? 'bg-amber-400 border-amber-700 text-slate-900'
              : 'bg-white/95 border-slate-700 text-slate-800 hover:bg-amber-50'
          }`}
        >
          <Smile className="w-4 h-4" />
        </button>

        <button
          type="button"
          aria-label="Điện thoại"
          onClick={() => {
            setActionMenuOpen(false);
            setShopOpen(false);
            setBagOpen(false);
            setPhoneOpen((v) => !v);
          }}
          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl border shadow-md flex items-center justify-center transition-transform active:scale-95 ${
            phoneOpen
              ? 'bg-sky-500 border-sky-800 text-white'
              : 'bg-slate-900 border-slate-700 text-white hover:bg-slate-800'
          }`}
        >
          <Smartphone className="w-4 h-4" />
        </button>
      </div>

      {/* Room Edit Mode Quick Dock */}
      {activeMap === 'house' &&
        isEditMode &&
        !bagOpen &&
        !shopOpen &&
        !phoneOpen && (
          <EditModeDock
            inventoryCounts={inventoryCounts}
            placedCounts={placedCounts}
            selectedItemName={selectedItemName}
            onPlaceFromBag={handlePlaceFromBag}
            onStoreSelected={handleStoreSelected}
            onOpenFullBag={() => setBagOpen(true)}
            onExitEditMode={() => {
              setIsEditMode(false);
              setSelectedInstanceId(null);
            }}
          />
        )}

      {/* Action Popover */}
      {actionMenuOpen && (
        <ActionMenu
          activeAction={manualAction}
          onSelectAction={handleSelectAction}
          onClose={() => setActionMenuOpen(false)}
        />
      )}

      {/* Furniture Shop Modal */}
      {activeMap === 'house' && shopOpen && (
        <ShopModal
          coins={coins}
          inventoryCounts={inventoryCounts}
          onBuyItem={handleBuyItem}
          onClose={() => setShopOpen(false)}
        />
      )}

      {/* Furniture Bag Modal */}
      {activeMap === 'house' && bagOpen && (
        <BagModal
          coins={coins}
          inventoryCounts={inventoryCounts}
          placedCounts={placedCounts}
          isEditMode={isEditMode}
          onToggleEditMode={() => {
            setIsEditMode((v) => !v);
            setSelectedInstanceId(null);
            setBagOpen(false);
          }}
          onPlaceFromBag={handlePlaceFromBag}
          onClose={() => setBagOpen(false)}
        />
      )}

      {/* Landscape Smartphone Overlay */}
      {phoneOpen && (
        <PhoneOverlay
          config={config}
          onUpdateConfig={setConfig}
          activeAction={manualAction}
          onSelectAction={handleSelectAction}
          houseThemes={effectiveHouseThemes}
          onUpdateRoomTheme={handleUpdateRoomTheme}
          initialRoomId={activeRoomId}
          onClose={() => setPhoneOpen(false)}
        />
      )}

      {/* Landscape-Only Guard on Portrait Phones */}
      {isPortrait && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center text-white">
          <div className="w-16 h-16 rounded-2xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center mb-4">
            <RotateCw className="w-8 h-8 text-sky-300" />
          </div>
          <p className="text-base font-bold">Xoay ngang màn hình để chơi</p>
        </div>
      )}
    </main>
  );
}
