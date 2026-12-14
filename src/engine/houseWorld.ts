import { FurnitureCatalogItem, PlacedFurnitureItem } from '../types/avatar';

export const BASE_WORLD_H = 640;
export const HOUSE_CELL_W = 36;
export const HOUSE_CELL_H = 24;

export type RoomId = 'living' | 'kitchen' | 'lounge' | 'bedroom' | 'bathroom';

export interface RoomRect {
  id: RoomId;
  label: string;
  sizeTag: 'Rộng' | 'Nhỏ (Chờ decor)';
  x1: number;
  x2: number;
  wallTopY: number;
  floorTopY: number;
  floorBottomY: number;
  isTiled: boolean;
}

export interface HorizontalDoor {
  id: string;
  x1: number;
  x2: number;
  wallCapY1: number;
  wallCapY2: number;
  floorTopY: number;
  roomTop: RoomId;
  roomBottom: RoomId;
}

export interface VerticalDoor {
  id: string;
  wallX1: number;
  wallX2: number;
  y1: number;
  y2: number;
  roomLeft: RoomId;
  roomRight: RoomId;
}

export interface WalkBox {
  x1: number;
  x2: number;
  y1: number;
  y2: number;
  roomId?: RoomId;
}

export interface HouseLayout {
  bufW: number;
  bufH: number;
  outerBorder: number;
  wallCapThick: number;
  topWallFaceH: number;
  midWallFaceH: number;
  midCapY1: number;
  midCapY2: number;
  midFloorTopY: number;
  bottomCapY1: number;
  rooms: RoomRect[];
  hDoors: HorizontalDoor[];
  vDoors: VerticalDoor[];
  walkBoxes: WalkBox[];
}

const CHAR_HALF_W = 16;
const CHAR_FOOT_PAD_TOP = 6;
const CHAR_FOOT_PAD_BOT = 4;

export function buildHouseLayout(bufW: number, bufH: number): HouseLayout {
  const outerBorder = 12;
  const wallCapThick = 16;
  const topWallFaceH = 66; // Tall top wall for larger 1x1 & 2x1 wall decor
  const midWallFaceH = 68; // Tall middle wall for larger 1x1 & 2x1 wall decor

  const topWallCapEnd = outerBorder;
  const topFloorTop = topWallCapEnd + topWallFaceH;
  const midCapY1 = Math.round(bufH * 0.475);
  const midCapY2 = midCapY1 + wallCapThick;
  const midFloorTopY = midCapY2 + midWallFaceH;
  const bottomCapY1 = bufH - outerBorder;

  const innerW = bufW - outerBorder * 2;

  // Top row splits: Bedroom (33%), Kitchen (26%), Lounge (41%)
  const div1X1 = outerBorder + Math.round(innerW * 0.33);
  const div1X2 = div1X1 + wallCapThick;
  const div2X1 = div1X2 + Math.round(innerW * 0.26);
  const div2X2 = div2X1 + wallCapThick;

  // Bottom row splits: Living wide (69%), Bathroom WC small (31%)
  const div3X1 = outerBorder + Math.round(innerW * 0.69);
  const div3X2 = div3X1 + wallCapThick;

  const rooms: RoomRect[] = [
    {
      id: 'bedroom',
      label: 'Phòng ngủ',
      sizeTag: 'Rộng',
      x1: outerBorder,
      x2: div1X1,
      wallTopY: topWallCapEnd,
      floorTopY: topFloorTop,
      floorBottomY: midCapY1,
      isTiled: false,
    },
    {
      id: 'kitchen',
      label: 'Gian Bếp',
      sizeTag: 'Nhỏ (Chờ decor)',
      x1: div1X2,
      x2: div2X1,
      wallTopY: topWallCapEnd,
      floorTopY: topFloorTop,
      floorBottomY: midCapY1,
      isTiled: true,
    },
    {
      id: 'lounge',
      label: 'Phòng sinh hoạt',
      sizeTag: 'Rộng',
      x1: div2X2,
      x2: bufW - outerBorder,
      wallTopY: topWallCapEnd,
      floorTopY: topFloorTop,
      floorBottomY: midCapY1,
      isTiled: false,
    },
    {
      id: 'living',
      label: 'Phòng khách',
      sizeTag: 'Rộng',
      x1: outerBorder,
      x2: div3X1,
      wallTopY: midCapY2,
      floorTopY: midFloorTopY,
      floorBottomY: bottomCapY1,
      isTiled: false,
    },
    {
      id: 'bathroom',
      label: 'Phòng WC',
      sizeTag: 'Nhỏ (Chờ decor)',
      x1: div3X2,
      x2: bufW - outerBorder,
      wallTopY: midCapY2,
      floorTopY: midFloorTopY,
      floorBottomY: bottomCapY1,
      isTiled: true,
    },
  ];

  // Horizontal cutout doorways along middle dividing wall
  const doorW = 60;
  const hDoor1Center = Math.round((outerBorder + div1X1) * 0.45);
  const hDoor2Center = Math.round((div1X2 + div2X1) * 0.5);

  const hDoors: HorizontalDoor[] = [
    {
      id: 'bed_living',
      x1: hDoor1Center - Math.floor(doorW / 2),
      x2: hDoor1Center + Math.ceil(doorW / 2),
      wallCapY1: midCapY1,
      wallCapY2: midCapY2,
      floorTopY: midFloorTopY,
      roomTop: 'bedroom',
      roomBottom: 'living',
    },
    {
      id: 'kitchen_living',
      x1: hDoor2Center - Math.floor(doorW / 2),
      x2: hDoor2Center + Math.ceil(doorW / 2),
      wallCapY1: midCapY1,
      wallCapY2: midCapY2,
      floorTopY: midFloorTopY,
      roomTop: 'kitchen',
      roomBottom: 'living',
    },
  ];

  // Vertical cutout doorways between adjacent rooms in the same row
  const vDoorTopY1 = midCapY1 - 78;
  const vDoorTopY2 = midCapY1 - 18;
  const vDoorBotY1 = bottomCapY1 - 86;
  const vDoorBotY2 = bottomCapY1 - 22;

  const vDoors: VerticalDoor[] = [
    {
      id: 'bed_kitchen',
      wallX1: div1X1,
      wallX2: div1X2,
      y1: vDoorTopY1,
      y2: vDoorTopY2,
      roomLeft: 'bedroom',
      roomRight: 'kitchen',
    },
    {
      id: 'kitchen_lounge',
      wallX1: div2X1,
      wallX2: div2X2,
      y1: vDoorTopY1,
      y2: vDoorTopY2,
      roomLeft: 'kitchen',
      roomRight: 'lounge',
    },
    {
      id: 'living_bathroom',
      wallX1: div3X1,
      wallX2: div3X2,
      y1: vDoorBotY1,
      y2: vDoorBotY2,
      roomLeft: 'living',
      roomRight: 'bathroom',
    },
  ];

  const walkBoxes: WalkBox[] = [
    ...rooms.map((r) => ({
      x1: r.x1 + CHAR_HALF_W,
      x2: r.x2 - CHAR_HALF_W,
      y1: r.floorTopY + CHAR_FOOT_PAD_TOP,
      y2: r.floorBottomY - CHAR_FOOT_PAD_BOT,
      roomId: r.id,
    })),
    ...hDoors.map((d) => ({
      x1: d.x1 + 14,
      x2: d.x2 - 14,
      y1: d.wallCapY1 - CHAR_FOOT_PAD_BOT - 2,
      y2: d.floorTopY + CHAR_FOOT_PAD_TOP + 2,
    })),
    ...vDoors.map((d) => ({
      x1: d.wallX1 - CHAR_HALF_W - 2,
      x2: d.wallX2 + CHAR_HALF_W + 2,
      y1: d.y1 + 8,
      y2: d.y2 - 4,
    })),
  ];

  return {
    bufW,
    bufH,
    outerBorder,
    wallCapThick,
    topWallFaceH,
    midWallFaceH,
    midCapY1,
    midCapY2,
    midFloorTopY,
    bottomCapY1,
    rooms,
    hDoors,
    vDoors,
    walkBoxes,
  };
}

export const HOUSE_ROOMS_META: {
  id: RoomId;
  label: string;
  sizeTag: 'Rộng' | 'Nhỏ (Chờ decor)';
}[] = [
  { id: 'living', label: 'Phòng khách', sizeTag: 'Rộng' },
  { id: 'kitchen', label: 'Gian Bếp', sizeTag: 'Nhỏ (Chờ decor)' },
  { id: 'lounge', label: 'Phòng sinh hoạt', sizeTag: 'Rộng' },
  { id: 'bedroom', label: 'Phòng ngủ', sizeTag: 'Rộng' },
  { id: 'bathroom', label: 'Phòng WC', sizeTag: 'Nhỏ (Chờ decor)' },
];

export const HOUSE_ROOMS = HOUSE_ROOMS_META;

export type RoomDef = {
  id: RoomId;
  label: string;
  sizeTag: 'Rộng' | 'Nhỏ (Chờ decor)';
};

export function isPointWalkable(
  layout: HouseLayout,
  x: number,
  y: number
): boolean {
  for (const b of layout.walkBoxes) {
    if (x >= b.x1 && x <= b.x2 && y >= b.y1 && y <= b.y2) {
      return true;
    }
  }
  return false;
}

export function getRoomIdAt(
  layout: HouseLayout,
  x: number,
  y: number
): RoomId {
  for (const r of layout.rooms) {
    if (x >= r.x1 && x <= r.x2 && y >= r.wallTopY && y <= r.floorBottomY) {
      return r.id;
    }
  }
  let best: RoomId = 'living';
  let bestDist = Infinity;
  for (const r of layout.rooms) {
    const cx = (r.x1 + r.x2) / 2;
    const cy = (r.floorTopY + r.floorBottomY) / 2;
    const d = Math.hypot(x - cx, y - cy);
    if (d < bestDist) {
      bestDist = d;
      best = r.id;
    }
  }
  return best;
}

export interface Point2D {
  x: number;
  y: number;
}

function clampToRoomFloor(r: RoomRect, x: number, y: number): Point2D {
  return {
    x: Math.max(r.x1 + CHAR_HALF_W, Math.min(r.x2 - CHAR_HALF_W, x)),
    y: Math.max(
      r.floorTopY + CHAR_FOOT_PAD_TOP,
      Math.min(r.floorBottomY - CHAR_FOOT_PAD_BOT, y)
    ),
  };
}

export function buildPathToClick(
  layout: HouseLayout,
  startX: number,
  startY: number,
  rawX: number,
  rawY: number
): Point2D[] {
  const clickedHDoor = layout.hDoors.find(
    (d) =>
      rawX >= d.x1 &&
      rawX <= d.x2 &&
      rawY >= d.wallCapY1 &&
      rawY <= d.floorTopY + CHAR_FOOT_PAD_TOP
  );
  if (clickedHDoor) {
    const startRoomId = getRoomIdAt(layout, startX, startY);
    const doorPt: Point2D = {
      x: Math.max(
        clickedHDoor.x1 + 14,
        Math.min(clickedHDoor.x2 - 14, rawX)
      ),
      y: Math.max(
        clickedHDoor.wallCapY1,
        Math.min(clickedHDoor.floorTopY + CHAR_FOOT_PAD_TOP, rawY)
      ),
    };
    if (
      startRoomId === clickedHDoor.roomTop ||
      startRoomId === clickedHDoor.roomBottom
    ) {
      return [doorPt];
    }
  }

  const clickedRoom = layout.rooms.find(
    (r) =>
      rawX >= r.x1 &&
      rawX <= r.x2 &&
      rawY >= r.wallTopY &&
      rawY <= r.floorBottomY
  );
  if (!clickedRoom) return [];

  const target = clampToRoomFloor(clickedRoom, rawX, rawY);
  const startRoomId = getRoomIdAt(layout, startX, startY);

  if (startRoomId === clickedRoom.id) {
    return [target];
  }

  type Edge =
    | { kind: 'h'; door: HorizontalDoor; to: RoomId }
    | { kind: 'v'; door: VerticalDoor; to: RoomId };

  const edgesFrom = (rid: RoomId): Edge[] => {
    const list: Edge[] = [];
    for (const d of layout.hDoors) {
      if (d.roomTop === rid) list.push({ kind: 'h', door: d, to: d.roomBottom });
      else if (d.roomBottom === rid)
        list.push({ kind: 'h', door: d, to: d.roomTop });
    }
    for (const d of layout.vDoors) {
      if (d.roomLeft === rid) list.push({ kind: 'v', door: d, to: d.roomRight });
      else if (d.roomRight === rid)
        list.push({ kind: 'v', door: d, to: d.roomLeft });
    }
    return list;
  };

  const queue: { room: RoomId; path: Edge[] }[] = [
    { room: startRoomId, path: [] },
  ];
  const visited = new Set<RoomId>([startRoomId]);

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.room === clickedRoom.id) {
      const pts: Point2D[] = [];
      let prevX = startX;
      let prevY = startY;

      for (const edge of cur.path) {
        if (edge.kind === 'h') {
          const cx = (edge.door.x1 + edge.door.x2) / 2;
          const goingDown = prevY < edge.door.wallCapY1;
          if (goingDown) {
            pts.push({ x: cx, y: edge.door.wallCapY1 - 6 });
            pts.push({ x: cx, y: edge.door.floorTopY + 8 });
            prevY = edge.door.floorTopY + 8;
          } else {
            pts.push({ x: cx, y: edge.door.floorTopY + 8 });
            pts.push({ x: cx, y: edge.door.wallCapY1 - 6 });
            prevY = edge.door.wallCapY1 - 6;
          }
          prevX = cx;
        } else {
          const cy = (edge.door.y1 + edge.door.y2) / 2;
          const goingRight = prevX < edge.door.wallX1;
          if (goingRight) {
            pts.push({ x: edge.door.wallX1 - 16, y: cy });
            pts.push({ x: edge.door.wallX2 + 16, y: cy });
            prevX = edge.door.wallX2 + 16;
          } else {
            pts.push({ x: edge.door.wallX2 + 16, y: cy });
            pts.push({ x: edge.door.wallX1 - 16, y: cy });
            prevX = edge.door.wallX1 - 16;
          }
          prevY = cy;
        }
      }
      pts.push(target);
      return pts;
    }

    for (const edge of edgesFrom(cur.room)) {
      if (!visited.has(edge.to)) {
        visited.add(edge.to);
        queue.push({ room: edge.to, path: [...cur.path, edge] });
      }
    }
  }

  return [target];
}

export interface ResolvedItemPos {
  cx: number;
  groundY: number;
  topLeftX: number;
  topLeftY: number;
  room: RoomRect;
  supportInstanceId?: string;
}

function avoidWallDoorways(
  layout: HouseLayout,
  room: RoomRect,
  cx: number,
  halfW: number
): number {
  let outX = cx;
  for (const d of layout.hDoors) {
    if (d.roomBottom !== room.id) continue;
    const minBad = d.x1 - halfW - 2;
    const maxBad = d.x2 + halfW + 2;
    if (outX > minBad && outX < maxBad) {
      const distLeft = outX - minBad;
      const distRight = maxBad - outX;
      if (distLeft < distRight && minBad >= room.x1 + halfW + 4) {
        outX = minBad;
      } else if (maxBad <= room.x2 - halfW - 4) {
        outX = maxBad;
      } else {
        outX = minBad;
      }
    }
  }
  return outX;
}

export function resolvePlacedItemPos(
  layout: HouseLayout,
  item: PlacedFurnitureItem,
  meta: FurnitureCatalogItem
): ResolvedItemPos {
  const room =
    layout.rooms.find((r) => r.id === item.roomId) ?? layout.rooms[3];
  const halfW = Math.ceil(meta.widthPx / 2);
  const minX = room.x1 + halfW + 4;
  const maxX = Math.max(minX, room.x2 - halfW - 4);
  let cx = minX + Math.max(0, Math.min(1, item.rx)) * (maxX - minX);

  if (meta.category === 'wall') {
    cx = avoidWallDoorways(layout, room, cx, halfW);
    const halfH = Math.ceil(meta.heightPx / 2);
    const minY = room.wallTopY + halfH + 4;
    const maxY = Math.max(minY, room.floorTopY - halfH - 7);
    const cy = minY + Math.max(0, Math.min(1, item.ry)) * (maxY - minY);
    return {
      cx: Math.round(cx),
      groundY: room.wallTopY + 1,
      topLeftX: Math.round(cx - meta.widthPx / 2),
      topLeftY: Math.round(cy - meta.heightPx / 2),
      room,
    };
  }

  const minY = room.floorTopY + meta.footprintH;
  const maxY = Math.max(minY, room.floorBottomY - 6);
  const groundY = Math.round(
    minY + Math.max(0, Math.min(1, item.ry)) * (maxY - minY)
  );
  return {
    cx: Math.round(cx),
    groundY,
    topLeftX: Math.round(cx - meta.widthPx / 2),
    topLeftY: Math.round(groundY - meta.heightPx),
    room,
  };
}

export function resolveStackedItemPos(
  parentPos: ResolvedItemPos,
  parentMeta: FurnitureCatalogItem,
  childItem: PlacedFurnitureItem,
  childMeta: FurnitureCatalogItem
): ResolvedItemPos {
  const padX = parentMeta.surfacePadX ?? 4;
  const surfLeft = parentPos.topLeftX + padX;
  const surfRight = parentPos.topLeftX + parentMeta.widthPx - padX;
  const halfChildW = Math.ceil(childMeta.widthPx / 2);
  const minX = Math.min(parentPos.cx, surfLeft + halfChildW);
  const maxX = Math.max(parentPos.cx, surfRight - halfChildW);

  const cx =
    maxX > minX
      ? minX + Math.max(0, Math.min(1, childItem.rx)) * (maxX - minX)
      : parentPos.cx;

  const surfTop = parentPos.topLeftY + (parentMeta.surfaceTopOffsetPx ?? 2);
  const surfBot = parentPos.topLeftY + (parentMeta.surfaceBottomOffsetPx ?? 12);
  const minRestY = surfTop + 4;
  const maxRestY = Math.max(minRestY, surfBot);
  const restY =
    minRestY + Math.max(0, Math.min(1, childItem.ry)) * (maxRestY - minRestY);

  return {
    cx: Math.round(cx),
    groundY: parentPos.groundY + 0.02 + Math.max(0, Math.min(1, childItem.ry)) * 0.05,
    topLeftX: Math.round(cx - childMeta.widthPx / 2),
    topLeftY: Math.round(restY - childMeta.heightPx),
    room: parentPos.room,
    supportInstanceId: childItem.supportInstanceId,
  };
}

export function resolveAllPlacedItems(
  layout: HouseLayout,
  items: PlacedFurnitureItem[],
  catalogMap: Map<string, FurnitureCatalogItem>
): Map<string, { item: PlacedFurnitureItem; meta: FurnitureCatalogItem; pos: ResolvedItemPos }> {
  const resolved = new Map<
    string,
    { item: PlacedFurnitureItem; meta: FurnitureCatalogItem; pos: ResolvedItemPos }
  >();

  // First pass: resolve base (non-stacked) items
  for (const item of items) {
    if (item.supportInstanceId) continue;
    const meta = catalogMap.get(item.itemId);
    if (!meta) continue;
    resolved.set(item.instanceId, {
      item,
      meta,
      pos: resolvePlacedItemPos(layout, item, meta),
    });
  }

  // Second pass: resolve stacked items relative to their support parent
  for (const item of items) {
    if (!item.supportInstanceId) continue;
    const meta = catalogMap.get(item.itemId);
    if (!meta) continue;
    const parent = resolved.get(item.supportInstanceId);
    if (!parent || !parent.meta.supportsStacking) {
      resolved.set(item.instanceId, {
        item,
        meta,
        pos: resolvePlacedItemPos(layout, item, meta),
      });
      continue;
    }
    resolved.set(item.instanceId, {
      item,
      meta,
      pos: resolveStackedItemPos(parent.pos, parent.meta, item, meta),
    });
  }

  return resolved;
}

export function canStackOnParent(
  childMeta: FurnitureCatalogItem,
  parentMeta: FurnitureCatalogItem
): boolean {
  if (!childMeta.stackable || !parentMeta.supportsStacking) return false;
  const childSpan = childMeta.gridSpan ?? 1;
  const maxSpan = parentMeta.maxStackSpan ?? 1;
  return childSpan <= maxSpan;
}

export function screenPosToPlacedRoomNorm(
  layout: HouseLayout,
  meta: FurnitureCatalogItem,
  rawX: number,
  rawY: number,
  fallbackRoomId: RoomId
): { roomId: RoomId; rx: number; ry: number } {
  let targetRoom: RoomRect | undefined;
  if (meta.category === 'wall') {
    targetRoom = layout.rooms.find(
      (r) =>
        rawX >= r.x1 &&
        rawX <= r.x2 &&
        rawY >= r.wallTopY - 12 &&
        rawY <= r.floorTopY + 18
    );
  } else {
    targetRoom = layout.rooms.find(
      (r) =>
        rawX >= r.x1 &&
        rawX <= r.x2 &&
        rawY >= r.floorTopY - 10 &&
        rawY <= r.floorBottomY + 12
    );
  }

  if (!targetRoom) {
    let best: RoomRect =
      layout.rooms.find((r) => r.id === fallbackRoomId) ?? layout.rooms[3];
    let bestDist = Infinity;
    for (const r of layout.rooms) {
      const rcx = (r.x1 + r.x2) / 2;
      const rcy =
        meta.category === 'wall'
          ? (r.wallTopY + r.floorTopY) / 2
          : (r.floorTopY + r.floorBottomY) / 2;
      const d = Math.hypot(rawX - rcx, rawY - rcy);
      if (d < bestDist) {
        bestDist = d;
        best = r;
      }
    }
    targetRoom = best;
  }

  const halfW = Math.ceil(meta.widthPx / 2);
  const minX = targetRoom.x1 + halfW + 4;
  const maxX = Math.max(minX, targetRoom.x2 - halfW - 4);
  const snapX = Math.round(rawX / 6) * 6;
  let clampedX = Math.max(minX, Math.min(maxX, snapX));

  if (meta.category === 'wall') {
    clampedX = avoidWallDoorways(layout, targetRoom, clampedX, halfW);
    const halfH = Math.ceil(meta.heightPx / 2);
    const minY = targetRoom.wallTopY + halfH + 4;
    const maxY = Math.max(minY, targetRoom.floorTopY - halfH - 7);
    const snapY = Math.round(rawY / 3) * 3;
    const clampedY = Math.max(minY, Math.min(maxY, snapY));
    return {
      roomId: targetRoom.id,
      rx: maxX > minX ? (clampedX - minX) / (maxX - minX) : 0.5,
      ry: maxY > minY ? (clampedY - minY) / (maxY - minY) : 0.5,
    };
  }

  const minY = targetRoom.floorTopY + meta.footprintH;
  const maxY = Math.max(minY, targetRoom.floorBottomY - 6);
  const snapGroundY = Math.round(rawY / 4) * 4;
  const clampedY = Math.max(minY, Math.min(maxY, snapGroundY));

  return {
    roomId: targetRoom.id,
    rx: maxX > minX ? (clampedX - minX) / (maxX - minX) : 0.5,
    ry: maxY > minY ? (clampedY - minY) / (maxY - minY) : 0.5,
  };
}

export function screenPosToPlacementTarget(
  layout: HouseLayout,
  draggedItemId: string,
  meta: FurnitureCatalogItem,
  rawX: number,
  rawY: number,
  fallbackRoomId: RoomId,
  placedItems: PlacedFurnitureItem[],
  catalogMap: Map<string, FurnitureCatalogItem>
): { roomId: RoomId; rx: number; ry: number; supportInstanceId?: string } {
  if (meta.stackable) {
    const resolvedMap = resolveAllPlacedItems(layout, placedItems, catalogMap);
    const candidates = Array.from(resolvedMap.values())
      .filter(
        (entry) =>
          entry.item.instanceId !== draggedItemId &&
          !entry.item.supportInstanceId &&
          canStackOnParent(meta, entry.meta)
      )
      .sort((a, b) => b.pos.groundY - a.pos.groundY);

    for (const parent of candidates) {
      const { pos, meta: pMeta, item: pItem } = parent;
      const surfTop = pos.topLeftY + (pMeta.surfaceTopOffsetPx ?? 2);
      const surfBot = pos.topLeftY + (pMeta.surfaceBottomOffsetPx ?? 12);
      if (
        rawX >= pos.topLeftX - 4 &&
        rawX <= pos.topLeftX + pMeta.widthPx + 4 &&
        rawY >= surfTop - 10 &&
        rawY <= surfBot + 14
      ) {
        const padX = pMeta.surfacePadX ?? 4;
        const surfLeft = pos.topLeftX + padX;
        const surfRight = pos.topLeftX + pMeta.widthPx - padX;
        const halfChildW = Math.ceil(meta.widthPx / 2);
        const minX = Math.min(pos.cx, surfLeft + halfChildW);
        const maxX = Math.max(pos.cx, surfRight - halfChildW);
        const clampedX = Math.max(minX, Math.min(maxX, Math.round(rawX / 2) * 2));

        const minRestY = surfTop + 4;
        const maxRestY = Math.max(minRestY, surfBot);
        const clampedY = Math.max(minRestY, Math.min(maxRestY, Math.round(rawY)));

        return {
          roomId: pItem.roomId as RoomId,
          rx: maxX > minX ? (clampedX - minX) / (maxX - minX) : 0.5,
          ry: maxRestY > minRestY ? (clampedY - minRestY) / (maxRestY - minRestY) : 0.65,
          supportInstanceId: pItem.instanceId,
        };
      }
    }
  }

  return screenPosToPlacedRoomNorm(layout, meta, rawX, rawY, fallbackRoomId);
}
