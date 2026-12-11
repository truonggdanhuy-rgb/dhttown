import { BASE2_CENTER_X, BASE2_TOP_PAD, renderBase2ToCanvas } from './base2Renderer';
import { isConstrainedPerfMode } from './performanceSettings';
import { drawPremiumAvatarEffects } from './premiumEffects';
import { AvatarConfig, CharacterAction, ViewDirection } from '../types/avatar';
import {
  clampWalkableTarget,
  findXomCuiPath,
  isXomCuiWalkable,
  Point2D,
  RIVER_TOP_Y,
} from './xomCuiWorld';

export type NpcRole =
  | 'vendor_ganh'
  | 'tray_vendor'
  | 'push_haycart'
  | 'carry_hoe'
  | 'walk_dog'
  | 'carry_rice'
  | 'kid_buyer'
  | 'fisherman';

export type NpcEmote =
  | 'none'
  | 'wave'
  | 'heart'
  | 'snack'
  | 'fish'
  | 'boot'
  | 'alert'
  | 'note';

type NpcBehaviorState =
  | 'patrol'
  | 'pause_idle'
  | 'rest_shade'
  | 'social_wave'
  | 'react_player'
  | 'seeking_vendor'
  | 'buying_snack'
  | 'selling_snack'
  | 'watching_fisher'
  | 'fishing_wait'
  | 'fishing_nibble'
  | 'fishing_catch';

export interface VillageNpc {
  id: string;
  role: NpcRole;
  config: AvatarConfig;
  x: number;
  y: number;
  view: ViewDirection;
  action: CharacterAction;
  speed: number;
  dirSign: 1 | -1;
  waypoints: Point2D[];
  routeIndex: number;
  patrolRoutes: Point2D[];
  state: NpcBehaviorState;
  stateUntil: number;
  socialCooldownUntil: number;
  playerReactCooldownUntil: number;
  lastGreetedId: string | null;
  hungerCooldownUntil: number;
  restCooldownUntil: number;
  partnerId: string | null;
  emote: NpcEmote;
  emoteUntil: number;
  hasPinwheelUntil: number;
  fishOutcome: 'fish' | 'boot';
  fisherSpot: 'left' | 'dock' | 'right';
  dogX: number;
  dogY: number;
  dogColor: 'gold' | 'spotted';
  lastProgressX: number;
  lastProgressY: number;
  stuckElapsed: number;
  spriteCanvas: HTMLCanvasElement;
}

// =========================================================================
// ZERO-LAG DISCRETE SPRITE FRAME CACHE (0 runtime redraws after warmup)
// =========================================================================

const npcFrameCache = new Map<string, HTMLCanvasElement>();

export function clearNpcFrameCache(): void {
  npcFrameCache.forEach((c) => {
    c.width = 0;
    c.height = 0;
  });
  npcFrameCache.clear();
}

function getQuantizedFrame(
  action: CharacterAction,
  tick: number
): { frameIdx: number; sampleTick: number } {
  if (action === 'walk') {
    const idx = Math.floor(((tick % 640) / 640) * 6);
    return { frameIdx: idx, sampleTick: idx * 107 + 30 };
  }
  if (action === 'wave') {
    const idx = Math.floor(((tick % 942) / 942) * 4);
    return { frameIdx: idx, sampleTick: idx * 235 + 40 };
  }
  if (action === 'cheer') {
    const idx = Math.floor(tick / 190) % 2;
    return { frameIdx: idx, sampleTick: idx * 190 + 20 };
  }
  if (action === 'jump') {
    const idx = Math.floor(((tick % 680) / 680) * 5);
    return { frameIdx: idx, sampleTick: idx * 136 + 20 };
  }
  if (action === 'sit') {
    const idx = Math.floor(tick / 650) % 2;
    return { frameIdx: idx, sampleTick: idx * 650 + 20 };
  }
  // idle
  const idx = Math.floor(tick / 650) % 2;
  return { frameIdx: idx, sampleTick: idx * 650 + 20 };
}

function getCachedNpcFrame(
  npc: VillageNpc,
  tick: number,
  bakeBudget: { left: number }
): HTMLCanvasElement {
  const { frameIdx, sampleTick } = getQuantizedFrame(npc.action, tick);
  const key = `${npc.id}|${npc.view}|${npc.action}|${frameIdx}`;
  const hit = npcFrameCache.get(key);
  if (hit) return hit;

  // Throttle new bakes to avoid frame spikes during warmup; reuse frame 0 if budget used
  const fallbackKey = `${npc.id}|${npc.view}|${npc.action}|0`;
  if (bakeBudget.left <= 0) {
    const fb = npcFrameCache.get(fallbackKey);
    if (fb) return fb;
  }

  const c = document.createElement('canvas');
  renderBase2ToCanvas(c, { ...npc.config, view: npc.view }, 1, {
    action: npc.action,
    tick: sampleTick,
    skipEffects: true,
  });
  const maxNpcCache = isConstrainedPerfMode() ? 140 : 360;
  if (npcFrameCache.size >= maxNpcCache) {
    clearNpcFrameCache();
  }
  npcFrameCache.set(key, c);
  bakeBudget.left--;
  return c;
}

function makeBaseNpcConfig(patch: Partial<AvatarConfig>): AvatarConfig {
  return {
    name: '',
    view: 'front',
    skinTone: 'peach',
    headwearId: 'none',
    hairStyle: 'ba_ba_non_la_male',
    hairColor: '#2D241E',
    eyeStyle: 'round_shine',
    eyeColor: '#1E1B18',
    mouthStyle: 'gentle_smile',
    blush: false,
    topId: 'ba_ba_male_top',
    bottomId: 'ba_ba_male_bottom',
    setId: 'ba_ba_male',
    mascotId: 'none',
    shoesId: 'none',
    handId: 'none',
    backId: 'none',
    ...patch,
  };
}

const ROAD_Y_TOP = 482;
const ROAD_Y_LOW = 502;
const RIVER_LANE_Y = 1108;

export function createXomCuiNpcs(): VillageNpc[] {
  const specs: Array<{
    id: string;
    role: NpcRole;
    startX: number;
    startY: number;
    speed: number;
    patrolRoutes: Point2D[];
    config: AvatarConfig;
    dogColor?: 'gold' | 'spotted';
    fisherSpot?: 'left' | 'dock' | 'right';
  }> = [
    {
      id: 'npc_ganh_1',
      role: 'vendor_ganh',
      startX: 1020,
      startY: ROAD_Y_LOW,
      speed: 56,
      patrolRoutes: [
        { x: 410, y: 496 },
        { x: 1360, y: 492 },
        { x: 2170, y: 498 },
        { x: 2820, y: 494 },
        { x: 3920, y: 498 },
        { x: 2240, y: 496 },
      ],
      config: makeBaseNpcConfig({
        skinTone: 'warm_tan',
        hairStyle: 'ba_ba_non_la_female',
        setId: 'ba_ba_female',
        topId: 'ba_ba_female_top',
        bottomId: 'ba_ba_female_bottom',
      }),
    },
    {
      id: 'npc_haycart_1',
      role: 'push_haycart',
      startX: 1720,
      startY: ROAD_Y_TOP,
      speed: 50,
      patrolRoutes: [
        { x: 640, y: 486 },
        { x: 1940, y: 486 },
        { x: 3420, y: 486 },
        { x: 2380, y: 488 },
      ],
      config: makeBaseNpcConfig({
        skinTone: 'honey',
        hairStyle: 'ba_ba_non_la_male',
        setId: 'ba_ba_male',
        topId: 'ba_ba_male_top',
        bottomId: 'ba_ba_male_bottom',
        eyeStyle: 'thick_brow_shine',
      }),
    },
    {
      id: 'npc_hoe_1',
      role: 'carry_hoe',
      startX: 2940,
      startY: ROAD_Y_TOP,
      speed: 62,
      patrolRoutes: [
        { x: 2320, y: 484 },
        { x: 3940, y: 486 },
        { x: 2680, y: 488 },
        { x: 1180, y: 486 },
      ],
      config: makeBaseNpcConfig({
        skinTone: 'warm_tan',
        hairStyle: 'ba_ba_non_la_male',
        setId: 'viet_xanh_male',
        topId: 'viet_xanh_male_top',
        bottomId: 'viet_xanh_male_bottom',
      }),
    },
    {
      id: 'npc_dog_1',
      role: 'walk_dog',
      startX: 2240,
      startY: 508,
      speed: 68,
      dogColor: 'gold',
      patrolRoutes: [
        { x: 1480, y: 496 },
        { x: 1035, y: 496 },
        { x: 1035, y: 804 },
        { x: 740, y: 804 }, // walks past Trạm Thú Cưng!
        { x: 430, y: 804 },
        { x: 430, y: 1110 },
        { x: 2170, y: RIVER_LANE_Y - 12 },
        { x: 2170, y: 520 },
      ],
      config: makeBaseNpcConfig({
        skinTone: 'fair',
        hairStyle: 'f_side_ponytail',
        hairColor: '#2D241E',
        setId: 'viet_do_female',
        topId: 'viet_do_female_top',
        bottomId: 'viet_do_female_bottom',
        mouthStyle: 'open_happy',
      }),
    },
    {
      id: 'npc_rice_1',
      role: 'carry_rice',
      startX: 3560,
      startY: ROAD_Y_LOW,
      speed: 55,
      patrolRoutes: [
        { x: 4040, y: 496 },
        { x: 2860, y: 494 },
        { x: 1760, y: 496 },
        { x: 740, y: 494 },
      ],
      config: makeBaseNpcConfig({
        skinTone: 'warm_tan',
        hairStyle: 'ba_ba_hair_female',
        hairColor: '#2D241E',
        setId: 'ba_ba_female',
        topId: 'ba_ba_female_top',
        bottomId: 'ba_ba_female_bottom',
      }),
    },
    {
      id: 'npc_tray_1',
      role: 'tray_vendor',
      startX: 2168,
      startY: 556,
      speed: 58,
      patrolRoutes: [
        { x: 2168, y: 492 },
        { x: 2710, y: 490 },
        { x: 2710, y: 804 }, // passes Tiệm Tóc Chị Hai & Sài Gòn Tân Thời
        { x: 3440, y: 804 }, // passes Trạm Y Tế
        { x: 3680, y: 804 },
        { x: 3680, y: RIVER_LANE_Y },
        { x: 3880, y: RIVER_LANE_Y }, // passes Quầy Cần Câu
        { x: 2210, y: RIVER_LANE_Y + 6 },
        { x: 1480, y: RIVER_LANE_Y },
        { x: 1480, y: 804 },
        { x: 240, y: 804 }, // passes west boulevard
      ],
      config: makeBaseNpcConfig({
        skinTone: 'peach',
        hairStyle: 'm_neat_part',
        hairColor: '#2D241E',
        setId: 'viet_do_male',
        topId: 'viet_do_male_top',
        bottomId: 'viet_do_male_bottom',
      }),
    },
    {
      id: 'npc_kid_1',
      role: 'kid_buyer',
      startX: 2040,
      startY: 486,
      speed: 86,
      patrolRoutes: [
        { x: 1480, y: 486 },
        { x: 1480, y: 802 },
        { x: 1240, y: 740 }, // plays hopscotch in front of Tiệm Đồ Chơi!
        { x: 2170, y: 802 },
        { x: 2980, y: 802 },
        { x: 2170, y: 492 },
      ],
      config: makeBaseNpcConfig({
        skinTone: 'fair',
        hairStyle: 'f_twintails_bow',
        hairColor: '#2D241E',
        eyeStyle: 'anima',
        mouthStyle: 'open_happy',
        blush: true,
        setId: 'academy_uniform_female',
        topId: 'academy_blouse',
        bottomId: 'academy_skirt',
        shoesId: 'white_sneakers',
      }),
    },
    {
      id: 'npc_kid_2',
      role: 'kid_buyer',
      startX: 1180,
      startY: 484,
      speed: 88,
      patrolRoutes: [
        { x: 430, y: 486 },
        { x: 430, y: 802 },
        { x: 1260, y: 802 },
        { x: 1035, y: 802 },
        { x: 1035, y: 1108 },
        { x: 2170, y: 1108 },
      ],
      config: makeBaseNpcConfig({
        skinTone: 'peach',
        hairStyle: 'm_bowl_cut',
        hairColor: '#2D241E',
        eyeStyle: 'anima',
        mouthStyle: 'open_happy',
        setId: 'none',
        topId: 'starter_tee',
        bottomId: 'starter_shorts',
        shoesId: 'red_high_tops',
      }),
    },
    {
      id: 'npc_kid_3',
      role: 'kid_buyer',
      startX: 2560,
      startY: RIVER_LANE_Y,
      speed: 84,
      patrolRoutes: [
        { x: 3680, y: RIVER_LANE_Y },
        { x: 3680, y: 802 },
        { x: 2710, y: 802 },
        { x: 2710, y: 1108 },
        { x: 2210, y: RIVER_LANE_Y + 6 },
      ],
      config: makeBaseNpcConfig({
        skinTone: 'warm_tan',
        hairStyle: 'm_spiky_tousled',
        hairColor: '#2D241E',
        eyeStyle: 'round_shine',
        mouthStyle: 'cat',
        setId: 'none',
        topId: 'hoodie_sky',
        bottomId: 'starter_shorts',
        shoesId: 'white_sneakers',
      }),
    },
    {
      id: 'npc_fisher_left',
      role: 'fisherman',
      fisherSpot: 'left',
      startX: 910,
      startY: 1134,
      speed: 0,
      patrolRoutes: [{ x: 910, y: 1134 }],
      config: makeBaseNpcConfig({
        skinTone: 'honey',
        hairStyle: 'ba_ba_non_la_male',
        setId: 'ba_ba_male',
        topId: 'ba_ba_male_top',
        bottomId: 'ba_ba_male_bottom',
        eyeStyle: 'calm',
      }),
    },
    {
      id: 'npc_fisher_dock',
      role: 'fisherman',
      fisherSpot: 'dock',
      startX: 2152,
      startY: 1244,
      speed: 0,
      patrolRoutes: [{ x: 2152, y: 1244 }],
      config: makeBaseNpcConfig({
        skinTone: 'warm_tan',
        hairStyle: 'viet_xanh_hair_male',
        setId: 'viet_xanh_male',
        topId: 'viet_xanh_male_top',
        bottomId: 'viet_xanh_male_bottom',
        eyeStyle: 'happy_wink',
        mouthStyle: 'open_happy',
      }),
    },
    {
      id: 'npc_fisher_right',
      role: 'fisherman',
      fisherSpot: 'right',
      startX: 3390,
      startY: 1134,
      speed: 0,
      patrolRoutes: [{ x: 3390, y: 1134 }],
      config: makeBaseNpcConfig({
        skinTone: 'peach',
        hairStyle: 'ba_ba_non_la_male',
        setId: 'viet_do_male',
        topId: 'viet_do_male_top',
        bottomId: 'viet_do_male_bottom',
        eyeStyle: 'sleepy',
        mouthStyle: 'cat',
      }),
    },
  ];

  const now = performance.now();
  return specs.map((sp, idx) => {
    const isFisher = sp.role === 'fisherman';
    const initialAction: CharacterAction = isFisher
      ? sp.fisherSpot === 'dock'
        ? 'sit'
        : 'idle'
      : 'walk';

    // Pre-bake ONLY frame 0 on startup (12 fast calls total) so startup is instantaneous!
    const initCanvas = document.createElement('canvas');
    renderBase2ToCanvas(initCanvas, sp.config, 1, {
      action: initialAction,
      tick: 30,
      skipEffects: true,
    });
    npcFrameCache.set(`${sp.id}|front|${initialAction}|0`, initCanvas);

    return {
      id: sp.id,
      role: sp.role,
      config: sp.config,
      x: sp.startX,
      y: sp.startY,
      view: 'front',
      action: initialAction,
      speed: sp.speed,
      dirSign: idx % 2 === 0 ? 1 : -1,
      waypoints: [],
      routeIndex: idx % sp.patrolRoutes.length,
      patrolRoutes: sp.patrolRoutes,
      state: isFisher ? 'fishing_wait' : 'patrol',
      stateUntil: isFisher ? now + 3500 + idx * 1700 : 0,
      socialCooldownUntil: now + 3000 + idx * 1400,
      playerReactCooldownUntil: now + 2000,
      lastGreetedId: null,
      hungerCooldownUntil: now + 8000 + idx * 3500,
      restCooldownUntil: now + 15000 + idx * 4200,
      partnerId: null,
      emote: 'none',
      emoteUntil: 0,
      hasPinwheelUntil: 0,
      fishOutcome: 'fish',
      fisherSpot: sp.fisherSpot ?? 'left',
      dogX: sp.startX + 26,
      dogY: sp.startY + 8,
      dogColor: sp.dogColor ?? 'gold',
      lastProgressX: sp.startX,
      lastProgressY: sp.startY,
      stuckElapsed: 0,
      spriteCanvas: initCanvas,
    };
  });
}

function buildSmartWaypoints(
  sx: number,
  sy: number,
  tx: number,
  ty: number
): Point2D[] {
  // Use clear North-South neighborhood lanes when crossing zones
  const isUpper = (y: number) => y < 560;
  const isLower = (y: number) => y > 960;
  if ((isUpper(sy) && isLower(ty)) || (isLower(sy) && isUpper(ty))) {
    const corridors = [430, 1035, 1480, 2170, 2710, 3200, 3680];
    let bestX = corridors[3];
    let bestCost = 1e9;
    for (const cx of corridors) {
      const cost = Math.abs(sx - cx) + Math.abs(tx - cx);
      if (cost < bestCost) {
        bestCost = cost;
        bestX = cx;
      }
    }
    const midY1 = isUpper(sy) ? 494 : RIVER_LANE_Y;
    const midY2 = isLower(ty) ? RIVER_LANE_Y : 494;
    return [
      { x: bestX, y: midY1 },
      { x: bestX, y: midY2 },
      { x: tx, y: ty },
    ];
  }

  const res = findXomCuiPath(sx, sy, tx, ty);
  return res.waypoints.length > 0 ? res.waypoints : [{ x: tx, y: ty }];
}

function stepTowardsSmart(
  npc: VillageNpc,
  tx: number,
  ty: number,
  dt: number,
  allNpcs: VillageNpc[],
  playerX: number,
  playerY: number
): boolean {
  // Recover immediately if an NPC ever ended up on an unwalkable tile
  if (!isXomCuiWalkable(npc.x, npc.y)) {
    const safe = clampWalkableTarget(npc.x, npc.y);
    npc.x = safe.x;
    npc.y = safe.y;
  }

  const prevX = npc.x;
  const prevY = npc.y;
  const dx = tx - npc.x;
  const dy = ty - npc.y;
  const dist = Math.hypot(dx, dy);
  const step = npc.speed * dt;
  if (dist <= step + 2) {
    if (isXomCuiWalkable(tx, ty)) {
      npc.x = tx;
      npc.y = ty;
    }
    if (Math.abs(dx) > 0.25) npc.dirSign = dx >= 0 ? 1 : -1;
    npc.view = dy < -Math.max(4, Math.abs(dx) * 1.15) ? 'back' : 'front';
    return true;
  }

  // Unit target vector
  const dirX = dx / dist;
  const dirY = dy / dist;
  let vx = dirX;
  let vy = dirY;

  // Anti-overlap personal-space steering around other NPCs & Player!
  let sepX = 0;
  let sepY = 0;
  for (const other of allNpcs) {
    if (other.id === npc.id) continue;
    const ox = npc.x - other.x;
    const oy = npc.y - other.y;
    const od = Math.hypot(ox, oy);
    if (od > 0.1 && od < 46) {
      const weight = (46 - od) / 46;
      sepX += (ox / od) * weight * 0.85;
      sepY += (oy / od) * weight * 0.45;
    }
  }
  const px = npc.x - playerX;
  const py = npc.y - playerY;
  const pd = Math.hypot(px, py);
  if (pd > 0.1 && pd < 50) {
    const w = (50 - pd) / 50;
    sepX += (px / pd) * w * 1.0;
    sepY += (py / pd) * w * 0.55;
  }

  vx += sepX * 0.7;
  vy += sepY * 0.7;
  const vLen = Math.hypot(vx, vy) || 1;
  vx /= vLen;
  vy /= vLen;

  const nx = npc.x + vx * step;
  const ny = npc.y + vy * step;

  if (isXomCuiWalkable(nx, ny)) {
    npc.x = nx;
    npc.y = ny;
  } else if (isXomCuiWalkable(nx, npc.y)) {
    npc.x = nx;
  } else if (isXomCuiWalkable(npc.x, ny)) {
    npc.y = ny;
  } else {
    // Try pure target direction or perpendicular wall-slide (NEVER walk into walls!)
    const tryDirs: Array<[number, number]> = [
      [dirX, dirY],
      [-dirY, dirX],
      [dirY, -dirX],
    ];
    for (const [cx, cy] of tryDirs) {
      const txStep = npc.x + cx * step;
      const tyStep = npc.y + cy * step;
      if (isXomCuiWalkable(txStep, tyStep)) {
        npc.x = txStep;
        npc.y = tyStep;
        break;
      }
      if (isXomCuiWalkable(txStep, npc.y)) {
        npc.x = txStep;
        break;
      }
      if (isXomCuiWalkable(npc.x, tyStep)) {
        npc.y = tyStep;
        break;
      }
    }
  }

  const movedX = npc.x - prevX;
  const movedY = npc.y - prevY;
  if (Math.abs(movedX) > 0.1) {
    npc.dirSign = movedX >= 0 ? 1 : -1;
  } else if (Math.abs(dx) > 0.5) {
    npc.dirSign = dx >= 0 ? 1 : -1;
  }

  // Strictly 2-direction facing ('front' | 'back'):
  // Face 'back' ONLY when moving predominantly UPWARD; horizontal & downward walks always face 'front'!
  if (movedY < -0.2 && -movedY > Math.abs(movedX) * 1.15) {
    npc.view = 'back';
  } else if (Math.hypot(movedX, movedY) > 0.08) {
    npc.view = 'front';
  } else {
    npc.view = dy < -Math.max(4, Math.abs(dx) * 1.15) ? 'back' : 'front';
  }
  return false;
}

export interface ViewBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

function isNpcInView(npc: VillageNpc, vb: ViewBounds): boolean {
  return (
    npc.x >= vb.minX &&
    npc.x <= vb.maxX &&
    npc.y >= vb.minY &&
    npc.y <= vb.maxY
  );
}

export function updateXomCuiNpcs(
  npcs: VillageNpc[],
  dt: number,
  now: number,
  tick: number,
  playerX: number,
  playerY: number,
  playerAction: CharacterAction,
  viewBounds: ViewBounds,
  lowQuality = false
) {
  const byId = new Map<string, VillageNpc>();
  for (const n of npcs) byId.set(n.id, n);

  const vendors = npcs.filter(
    (n) => n.role === 'vendor_ganh' || n.role === 'tray_vendor'
  );
  const fishers = npcs.filter((n) => n.role === 'fisherman');

  for (const npc of npcs) {
    const inView = isNpcInView(npc, viewBounds);

    // Offscreen culling: skip animation & complex AI, while strictly staying on walkable roads!
    if (!inView) {
      if (npc.role !== 'fisherman' && npc.state === 'patrol') {
        if (!isXomCuiWalkable(npc.x, npc.y)) {
          const safe = clampWalkableTarget(npc.x, npc.y);
          npc.x = safe.x;
          npc.y = safe.y;
          npc.waypoints = [];
        }
        if (npc.waypoints.length === 0) {
          npc.routeIndex = (npc.routeIndex + 1) % npc.patrolRoutes.length;
          const pt = npc.patrolRoutes[npc.routeIndex];
          npc.waypoints = buildSmartWaypoints(npc.x, npc.y, pt.x, pt.y);
        }
        const wp = npc.waypoints[0];
        if (wp) {
          const dx = wp.x - npc.x;
          const dy = wp.y - npc.y;
          const dist = Math.hypot(dx, dy);
          const step = npc.speed * dt;
          if (dist <= step + 2) {
            if (isXomCuiWalkable(wp.x, wp.y)) {
              npc.x = wp.x;
              npc.y = wp.y;
            }
            npc.waypoints.shift();
          } else {
            const nx = npc.x + (dx / dist) * step;
            const ny = npc.y + (dy / dist) * step;
            if (isXomCuiWalkable(nx, ny)) {
              npc.x = nx;
              npc.y = ny;
            } else if (isXomCuiWalkable(nx, npc.y)) {
              npc.x = nx;
            } else if (isXomCuiWalkable(npc.x, ny)) {
              npc.y = ny;
            } else {
              // Recompute valid A* route around obstacle
              const dest = npc.patrolRoutes[npc.routeIndex];
              npc.waypoints = buildSmartWaypoints(npc.x, npc.y, dest.x, dest.y);
            }
            npc.view =
              dy < -Math.max(4, Math.abs(dx) * 1.15) ? 'back' : 'front';
          }
          if (npc.role === 'walk_dog') {
            npc.dogX = npc.x + (dx >= 0 ? 26 : -26);
            npc.dogY = npc.y + 8;
          }
        }
      }
      continue;
    }

    // 1. Fishermen loop + spectator notification
    if (npc.role === 'fisherman') {
      npc.view = 'front';
      if (npc.state === 'fishing_wait') {
        npc.action = npc.fisherSpot === 'dock' ? 'sit' : 'idle';
        if (now >= npc.stateUntil) {
          npc.state = 'fishing_nibble';
          npc.stateUntil = now + 1500;
          npc.emote = 'alert';
          npc.emoteUntil = now + 1400;
        }
      } else if (npc.state === 'fishing_nibble') {
        npc.action = 'idle';
        if (now >= npc.stateUntil) {
          npc.fishOutcome = Math.random() < 0.72 ? 'fish' : 'boot';
          npc.state = 'fishing_catch';
          npc.stateUntil = now + 2700;
          npc.action = npc.fishOutcome === 'fish' ? 'cheer' : 'jump';
          npc.emote = npc.fishOutcome === 'fish' ? 'fish' : 'boot';
          npc.emoteUntil = now + 2600;

          // Nearby kids or walkers react to the dramatic catch!
          for (const other of npcs) {
            if (
              other.id !== npc.id &&
              other.role !== 'fisherman' &&
              (other.state === 'patrol' || other.state === 'watching_fisher') &&
              Math.hypot(other.x - npc.x, other.y - npc.y) < 220
            ) {
              other.state = 'watching_fisher';
              other.partnerId = npc.id;
              other.stateUntil = now + 2500;
              other.view = 'front';
              other.action = npc.fishOutcome === 'fish' ? 'cheer' : 'jump';
              other.emote = npc.fishOutcome === 'fish' ? 'heart' : 'note';
              other.emoteUntil = now + 2200;
            }
          }
        }
      } else if (npc.state === 'fishing_catch') {
        if (now >= npc.stateUntil) {
          npc.state = 'fishing_wait';
          npc.stateUntil = now + 6000 + Math.random() * 8000;
          npc.action = npc.fisherSpot === 'dock' ? 'sit' : 'idle';
          npc.emote = 'none';
        }
      }
      continue;
    }

    // 2. React intelligently if the Player performs wave / cheer / jump nearby!
    if (
      (playerAction === 'wave' ||
        playerAction === 'cheer' ||
        playerAction === 'jump') &&
      now > npc.playerReactCooldownUntil &&
      (npc.state === 'patrol' || npc.state === 'pause_idle' || npc.state === 'rest_shade') &&
      Math.hypot(npc.x - playerX, npc.y - playerY) < 175
    ) {
      npc.state = 'react_player';
      npc.stateUntil = now + 1850;
      npc.playerReactCooldownUntil = now + 5000;
      npc.socialCooldownUntil = now + 9000;
      npc.view = 'front';
      npc.action = playerAction;
      npc.emote =
        playerAction === 'wave'
          ? 'wave'
          : playerAction === 'cheer'
            ? 'heart'
            : 'note';
      npc.emoteUntil = now + 1800;
      continue;
    }

    // 3. Timed state transitions
    if (
      npc.state === 'social_wave' ||
      npc.state === 'react_player' ||
      npc.state === 'pause_idle' ||
      npc.state === 'rest_shade'
    ) {
      if (now >= npc.stateUntil) {
        npc.state = 'patrol';
        npc.partnerId = null;
        npc.action = 'walk';
      }
      continue;
    }

    if (npc.state === 'selling_snack') {
      npc.view = 'front';
      npc.action = 'wave';
      if (now >= npc.stateUntil) {
        npc.state = 'patrol';
        npc.partnerId = null;
        npc.action = 'walk';
        npc.socialCooldownUntil = now + 10000;
      }
      continue;
    }

    if (npc.state === 'buying_snack') {
      npc.view = 'front';
      npc.action = now > npc.stateUntil - 950 ? 'jump' : 'idle';
      if (now >= npc.stateUntil) {
        npc.state = 'patrol';
        npc.partnerId = null;
        npc.action = 'walk';
        if (npc.role === 'kid_buyer') {
          npc.hasPinwheelUntil = now + 24000;
        }
        npc.hungerCooldownUntil = now + 22000 + Math.random() * 14000;
        npc.socialCooldownUntil = now + 12000;
      }
      continue;
    }

    if (npc.state === 'watching_fisher') {
      npc.view = 'front';
      const f = npc.partnerId ? byId.get(npc.partnerId) : null;
      if (f && f.state === 'fishing_catch') {
        npc.action = f.fishOutcome === 'fish' ? 'cheer' : 'jump';
      }
      if (now >= npc.stateUntil) {
        npc.state = 'patrol';
        npc.partnerId = null;
        npc.action = 'walk';
        npc.socialCooldownUntil = now + 10000;
      }
      continue;
    }

    // 4. Customer seeking street vendor (Kids + hungry villagers!)
    if (npc.state === 'seeking_vendor') {
      const v = npc.partnerId ? byId.get(npc.partnerId) : null;
      if (
        !v ||
        now > npc.stateUntil ||
        (v.state !== 'patrol' && v.state !== 'pause_idle' && v.state !== 'selling_snack')
      ) {
        npc.state = 'patrol';
        npc.partnerId = null;
        npc.waypoints = [];
        npc.stuckElapsed = 0;
      } else {
        const meetX = v.x + (npc.x < v.x ? -34 : 34);
        const meetY = v.y + 4;
        if (npc.waypoints.length === 0) {
          npc.waypoints = buildSmartWaypoints(npc.x, npc.y, meetX, meetY);
        }
        const wp = npc.waypoints[0] ?? { x: meetX, y: meetY };
        const arrived = stepTowardsSmart(npc, wp.x, wp.y, dt, npcs, playerX, playerY);
        if (arrived && npc.waypoints.length > 0) {
          npc.waypoints.shift();
        }
        if (Math.hypot(npc.x - npc.lastProgressX, npc.y - npc.lastProgressY) > 6) {
          npc.lastProgressX = npc.x;
          npc.lastProgressY = npc.y;
          npc.stuckElapsed = 0;
        } else {
          npc.stuckElapsed += dt;
          if (npc.stuckElapsed > 0.7) {
            npc.state = 'patrol';
            npc.partnerId = null;
            npc.waypoints = [];
            npc.stuckElapsed = 0;
            npc.hungerCooldownUntil = now + 10000;
          }
        }
        npc.action = 'walk';
        if (Math.hypot(npc.x - v.x, npc.y - v.y) < 48) {
          npc.state = 'buying_snack';
          npc.stateUntil = now + 2500;
          npc.waypoints = [];
          npc.stuckElapsed = 0;
          npc.emote = 'snack';
          npc.emoteUntil = now + 2400;
          v.state = 'selling_snack';
          v.partnerId = npc.id;
          v.stateUntil = now + 2500;
          v.emote = 'heart';
          v.emoteUntil = now + 2100;
        }
      }
      if (npc.role === 'walk_dog') {
        npc.dogX += (npc.x + npc.dirSign * 26 - npc.dogX) * Math.min(1, dt * 6);
        npc.dogY += (npc.y + 8 - npc.dogY) * Math.min(1, dt * 6);
      }
      continue;
    }

    // 5. Intelligent goal selection & patrol
    npc.action = 'walk';
    if (npc.waypoints.length === 0) {
      // Hungry villager or kid seeks nearby street vendor
      if (
        npc.role !== 'vendor_ganh' &&
        npc.role !== 'tray_vendor' &&
        now > npc.hungerCooldownUntil &&
        Math.random() < (npc.role === 'kid_buyer' ? 0.55 : 0.35)
      ) {
        const freeVendor = vendors.find(
          (v) =>
            (v.state === 'patrol' || v.state === 'pause_idle') &&
            Math.hypot(v.x - npc.x, v.y - npc.y) < 620
        );
        if (freeVendor) {
          npc.state = 'seeking_vendor';
          npc.partnerId = freeVendor.id;
          npc.stateUntil = now + 6500;
          npc.waypoints = buildSmartWaypoints(
            npc.x,
            npc.y,
            freeVendor.x,
            freeVendor.y
          );
          npc.stuckElapsed = 0;
          continue;
        }
      }

      // Hardworking farmers occasionally walk to Cây Đa shade to rest
      if (
        (npc.role === 'push_haycart' ||
          npc.role === 'carry_hoe' ||
          npc.role === 'carry_rice') &&
        now > npc.restCooldownUntil &&
        Math.random() < 0.3
      ) {
        npc.restCooldownUntil = now + 30000 + Math.random() * 15000;
        const shadeX = 1480 + Math.round((Math.random() - 0.5) * 140);
        npc.waypoints = buildSmartWaypoints(npc.x, npc.y, shadeX, 492);
        npc.partnerId = 'shade_goal';
      } else {
        npc.routeIndex = (npc.routeIndex + 1) % npc.patrolRoutes.length;
        const nextPt = npc.patrolRoutes[npc.routeIndex];
        npc.waypoints = buildSmartWaypoints(npc.x, npc.y, nextPt.x, nextPt.y);
      }
    }

    const wp = npc.waypoints[0];
    if (wp) {
      const done = stepTowardsSmart(npc, wp.x, wp.y, dt, npcs, playerX, playerY);
      if (Math.hypot(npc.x - npc.lastProgressX, npc.y - npc.lastProgressY) > 6) {
        npc.lastProgressX = npc.x;
        npc.lastProgressY = npc.y;
        npc.stuckElapsed = 0;
      } else {
        npc.stuckElapsed += dt;
        if (npc.stuckElapsed > 0.75) {
          npc.stuckElapsed = 0;
          npc.routeIndex = (npc.routeIndex + 1) % npc.patrolRoutes.length;
          const nextPt = npc.patrolRoutes[npc.routeIndex];
          npc.waypoints = buildSmartWaypoints(npc.x, npc.y, nextPt.x, nextPt.y);
        }
      }

      if (done) {
        npc.waypoints.shift();
        if (npc.waypoints.length === 0) {
          if (npc.partnerId === 'shade_goal') {
            npc.partnerId = null;
            npc.state = 'rest_shade';
            npc.stateUntil = now + 3200;
            npc.view = 'front';
            npc.action = 'idle';
            npc.emote = 'note';
            npc.emoteUntil = now + 2200;
          } else {
            const nearFisher = fishers.find(
              (f) => Math.hypot(f.x - npc.x, f.y - npc.y) < 180
            );
            if (npc.role === 'kid_buyer' && nearFisher && Math.random() < 0.7) {
              npc.state = 'watching_fisher';
              npc.partnerId = nearFisher.id;
              npc.stateUntil = now + 3800;
              npc.emote = 'note';
              npc.emoteUntil = now + 2200;
            } else if (
              (npc.role === 'vendor_ganh' || npc.role === 'tray_vendor') &&
              Math.random() < 0.55
            ) {
              // Vendors pause at village spots & call out snacks
              npc.state = 'pause_idle';
              npc.stateUntil = now + 2400;
              npc.view = 'front';
              npc.action = 'idle';
              npc.emote = 'snack';
              npc.emoteUntil = now + 2000;
            } else if (Math.random() < 0.32) {
              npc.state = 'pause_idle';
              npc.stateUntil = now + 1400 + Math.random() * 1200;
              npc.view = 'front';
              npc.action = 'idle';
            }
          }
        }
      }
    }

    // 6. Smart puppy behavior: sniffs around, greets player if close
    if (npc.role === 'walk_dog') {
      const nearPlayer = Math.hypot(npc.x - playerX, npc.y - playerY) < 110;
      const targetDogX = nearPlayer
        ? (npc.x + playerX) * 0.5
        : npc.x + npc.dirSign * 28;
      const targetDogY = nearPlayer ? (npc.y + playerY) * 0.5 + 4 : npc.y + 8;
      npc.dogX += (targetDogX - npc.dogX) * Math.min(1, dt * 6.5);
      npc.dogY += (targetDogY - npc.dogY) * Math.min(1, dt * 6.5);
    }
  }

  // 7. Social greeting with memory (only check visible NPCs!)
  for (let i = 0; i < npcs.length; i++) {
    const a = npcs[i];
    if (!isNpcInView(a, viewBounds)) continue;
    if (a.state !== 'patrol' || now < a.socialCooldownUntil) continue;

    // Friendly wave to Player when passing close
    const distToPlayer = Math.hypot(a.x - playerX, a.y - playerY);
    if (distToPlayer < 88 && now > a.playerReactCooldownUntil) {
      a.state = 'social_wave';
      a.stateUntil = now + 1650;
      a.socialCooldownUntil = now + 15000;
      a.playerReactCooldownUntil = now + 18000;
      a.view = 'front';
      a.action = 'wave';
      a.emote = a.role === 'kid_buyer' ? 'heart' : 'wave';
      a.emoteUntil = now + 1600;
      continue;
    }

    for (let j = i + 1; j < npcs.length; j++) {
      const b = npcs[j];
      if (!isNpcInView(b, viewBounds)) continue;
      if (b.state !== 'patrol' || now < b.socialCooldownUntil) continue;
      if (a.lastGreetedId === b.id && b.lastGreetedId === a.id) continue;

      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (dist < 76 && Math.abs(a.y - b.y) < 34) {
        if (Math.random() < 0.6) {
          const dur = 1650;
          a.state = 'social_wave';
          a.stateUntil = now + dur;
          a.socialCooldownUntil = now + 16000 + Math.random() * 8000;
          a.lastGreetedId = b.id;
          a.view = 'front';
          a.action = 'wave';
          a.emote = 'wave';
          a.emoteUntil = dur + now;

          b.state = 'social_wave';
          b.stateUntil = now + dur;
          b.socialCooldownUntil = now + 16000 + Math.random() * 8000;
          b.lastGreetedId = a.id;
          b.view = 'front';
          b.action = 'wave';
          b.emote = Math.random() < 0.45 ? 'heart' : 'wave';
          b.emoteUntil = dur + now;
          break;
        } else {
          a.socialCooldownUntil = now + 4500;
          b.socialCooldownUntil = now + 4500;
        }
      }
    }
  }

  // 8. Pause animation updates when NPC is offscreen; only animate visible NPCs!
  const bakeBudget = { left: lowQuality ? 1 : 2 };
  for (const npc of npcs) {
    if (!isNpcInView(npc, viewBounds)) continue;
    npc.spriteCanvas = getCachedNpcFrame(npc, tick, bakeBudget);
  }
}

// =========================================================================
// PIXEL-ART WORK PROPS, PET PUPPY, FISHING GEAR & TINY ICON BUBBLES (NO TEXT!)
// =========================================================================

function drawPixelDog(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: 1 | -1,
  isWalking: boolean,
  tick: number,
  color: 'gold' | 'spotted'
) {
  const dx = Math.round(x);
  const dy = Math.round(y);
  const step = isWalking ? Math.round(Math.sin(tick * 0.015) * 2) : 0;
  const wag = Math.round(Math.sin(tick * 0.022) * 2);

  const fur = color === 'gold' ? '#EAB354' : '#F8FAFC';
  const furDark = color === 'gold' ? '#B46924' : '#CBD5E1';
  const spot = color === 'gold' ? '#9A541A' : '#475569';
  const outline = '#2E1B0E';

  ctx.fillStyle = 'rgba(20, 40, 18, 0.25)';
  ctx.fillRect(dx - 8, dy + 1, 16, 4);

  ctx.fillStyle = outline;
  ctx.fillRect(dx - dir * 8, dy - 9 + wag, 4, 3);
  ctx.fillStyle = fur;
  ctx.fillRect(dx - dir * 7, dy - 8 + wag, 3, 2);

  ctx.fillStyle = outline;
  ctx.fillRect(dx - 7, dy - 9, 14, 7);
  ctx.fillStyle = fur;
  ctx.fillRect(dx - 6, dy - 8, 12, 5);
  ctx.fillStyle = spot;
  ctx.fillRect(dx - 2, dy - 8, 4, 3);

  ctx.fillStyle = outline;
  ctx.fillRect(dx - 5, dy - 3 + step, 3, 4);
  ctx.fillRect(dx + 2, dy - 3 - step, 3, 4);
  ctx.fillStyle = furDark;
  ctx.fillRect(dx - 4, dy - 3 + step, 1, 3);
  ctx.fillRect(dx + 3, dy - 3 - step, 1, 3);

  const hx = dx + dir * 5;
  ctx.fillStyle = outline;
  ctx.fillRect(hx - 4, dy - 14, 9, 8);
  ctx.fillStyle = fur;
  ctx.fillRect(hx - 3, dy - 13, 7, 6);
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(hx - 2, dy - 7, 5, 2);
  ctx.fillStyle = spot;
  ctx.fillRect(hx - dir * 2, dy - 12, 3, 4);
  ctx.fillStyle = '#1E1B18';
  ctx.fillRect(hx + dir * 1, dy - 11, 1, 1);
  ctx.fillRect(hx + dir * 3, dy - 10, 1, 1);
}

function drawHayWheelbarrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: 1 | -1,
  tick: number,
  isWalking: boolean
) {
  // Positioned cleanly beside the farmer so it never covers his shoes/legs!
  const cx = Math.round(x + dir * 31);
  const cy = Math.round(y + 1);
  const bounce = isWalking ? Math.round(Math.abs(Math.sin(tick * 0.01)) * 1) : 0;

  ctx.fillStyle = 'rgba(30, 24, 14, 0.25)';
  ctx.fillRect(cx - 14, cy - 1, 28, 5);

  // Push handle connecting smoothly to farmer's side hand
  ctx.fillStyle = '#4A2B16';
  ctx.fillRect(dir > 0 ? cx - 22 : cx + 10, cy - 19 - bounce, 14, 3);
  ctx.fillStyle = '#9A6338';
  ctx.fillRect(dir > 0 ? cx - 21 : cx + 11, cy - 18 - bounce, 12, 1);

  ctx.fillStyle = '#3B2010';
  ctx.fillRect(cx - 12, cy - 17 - bounce, 24, 11);
  ctx.fillStyle = '#A86E3E';
  ctx.fillRect(cx - 11, cy - 16 - bounce, 22, 9);
  ctx.fillStyle = '#C98C56';
  ctx.fillRect(cx - 10, cy - 15 - bounce, 20, 2);

  ctx.fillStyle = '#855818';
  ctx.fillRect(cx - 11, cy - 24 - bounce, 22, 9);
  ctx.fillStyle = '#EAB308';
  ctx.fillRect(cx - 10, cy - 23 - bounce, 20, 7);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(cx - 7, cy - 25 - bounce, 14, 4);
  ctx.fillRect(cx - 4, cy - 27 - bounce, 8, 2);

  const wx = cx + dir * 9;
  const wy = cy - 4;
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(wx - 4, wy - 4, 9, 9);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(wx - 2, wy - 2, 5, 5);
  ctx.fillStyle = '#475569';
  ctx.fillRect(wx, wy, 1, 1);
}

function drawGanhHang(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  isWalking: boolean,
  isSelling: boolean,
  tick: number
) {
  const cx = Math.round(x);
  const cy = Math.round(y);
  const sway = isWalking ? Math.round(Math.sin(tick * 0.011) * 2) : 0;
  const bob = isWalking ? Math.round(Math.abs(Math.sin(tick * 0.01)) * -2) : 0;

  if (isSelling) {
    for (const bx of [cx - 24, cx + 14]) {
      ctx.fillStyle = '#4A2B16';
      ctx.fillRect(bx, cy - 9, 12, 9);
      ctx.fillStyle = '#D4A359';
      ctx.fillRect(bx + 1, cy - 8, 10, 7);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(bx + 2, cy - 11, 4, 3);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(bx + 6, cy - 10, 4, 3);
    }
    return;
  }

  ctx.fillStyle = '#4A2B16';
  ctx.fillRect(cx - 26, cy - 33 + bob, 52, 3);
  ctx.fillStyle = '#EAB354';
  ctx.fillRect(cx - 25, cy - 32 + bob, 50, 1);

  for (const bx of [cx - 25 + sway, cx + 15 - sway]) {
    ctx.fillStyle = '#6B4223';
    ctx.fillRect(bx + 2, cy - 30 + bob, 1, 13);
    ctx.fillRect(bx + 8, cy - 30 + bob, 1, 13);
    ctx.fillStyle = '#4A2B16';
    ctx.fillRect(bx, cy - 18 + bob, 11, 9);
    ctx.fillStyle = '#D4A359';
    ctx.fillRect(bx + 1, cy - 17 + bob, 9, 7);
    ctx.fillStyle = '#A67532';
    ctx.fillRect(bx + 1, cy - 14 + bob, 9, 1);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(bx + 2, cy - 20 + bob, 4, 3);
    ctx.fillStyle = '#F43F5E';
    ctx.fillRect(bx + 6, cy - 19 + bob, 3, 2);
  }
}

function drawCarryHoe(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: 1 | -1
) {
  const cx = Math.round(x);
  const cy = Math.round(y);
  const x0 = cx - dir * 10;
  const y0 = cy - 14;
  const x1 = cx + dir * 14;
  const y1 = cy - 52;
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = Math.round(x0 + (x1 - x0) * t);
    const py = Math.round(y0 + (y1 - y0) * t);
    ctx.fillStyle = '#3B2010';
    ctx.fillRect(px - 1, py, 3, 2);
    ctx.fillStyle = '#A86E3E';
    ctx.fillRect(px, py, 2, 1);
  }
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(x1 - (dir > 0 ? 2 : 7), y1 - 3, 10, 6);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(x1 - (dir > 0 ? 1 : 6), y1 - 2, 8, 4);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x1 - (dir > 0 ? 1 : 6), y1 - 2, 8, 1);
}

function drawRiceBundle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: 1 | -1
) {
  const cx = Math.round(x + dir * 7);
  const cy = Math.round(y - 24);
  ctx.fillStyle = '#713F12';
  ctx.fillRect(cx - 9, cy - 5, 18, 10);
  ctx.fillStyle = '#EAB308';
  ctx.fillRect(cx - 8, cy - 4, 16, 8);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(cx - 6, cy - 3, 12, 3);
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(cx - 1, cy - 5, 3, 10);
}

function drawSnackTray(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const cx = Math.round(x);
  const cy = Math.round(y - 22);
  ctx.fillStyle = '#4A2B16';
  ctx.fillRect(cx - 13, cy - 3, 26, 7);
  ctx.fillStyle = '#DEB068';
  ctx.fillRect(cx - 12, cy - 2, 24, 5);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(cx - 9, cy - 6, 5, 4);
  ctx.fillRect(cx - 2, cy - 6, 5, 4);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(cx + 5, cy - 6, 5, 4);
  ctx.fillStyle = '#F43F5E';
  ctx.fillRect(cx - 5, cy - 8, 4, 3);
}

function drawFishingGear(
  ctx: CanvasRenderingContext2D,
  npc: VillageNpc,
  tick: number
) {
  const cx = Math.round(npc.x);
  const cy = Math.round(npc.y);

  if (npc.fisherSpot !== 'dock') {
    ctx.fillStyle = '#3B2010';
    ctx.fillRect(cx - 20, cy - 11, 11, 11);
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(cx - 19, cy - 10, 9, 9);
    ctx.fillStyle = '#7DD3FC';
    ctx.fillRect(cx - 18, cy - 10, 7, 2);
  }

  const tugY =
    npc.state === 'fishing_nibble'
      ? Math.round(Math.sin(tick * 0.04) * 3)
      : npc.state === 'fishing_catch'
        ? -14
        : 0;

  const handX = cx + 8;
  const handY = cy - 24;
  const tipX = cx + 48;
  const tipY = cy - 42 + tugY;

  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const rx = Math.round(handX + (tipX - handX) * t);
    const ry = Math.round(
      handY + (tipY - handY) * t - Math.sin(t * Math.PI) * 10
    );
    ctx.fillStyle = '#3B2810';
    ctx.fillRect(rx, ry, 2, 2);
    ctx.fillStyle = '#C9A25E';
    ctx.fillRect(rx, ry, 1, 1);
  }

  const waterY = Math.max(RIVER_TOP_Y + 26, cy + 44);
  const bobY =
    npc.state === 'fishing_nibble'
      ? Math.round(Math.sin(tick * 0.035) * 4)
      : Math.round(Math.sin(tick * 0.004 + cx) * 1.5);

  if (npc.state === 'fishing_catch') {
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.8)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(tipX + 4, tipY + 26);
    ctx.stroke();

    const catchX = tipX + 4;
    const catchY = tipY + 28 + Math.round(Math.sin(tick * 0.025) * 3);
    if (npc.fishOutcome === 'fish') {
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(catchX - 6, catchY - 4, 12, 8);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(catchX - 5, catchY - 3, 9, 6);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(catchX + 4, catchY - 2, 3, 4);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(catchX - 3, catchY - 2, 2, 2);
    } else {
      ctx.fillStyle = '#2E1B0E';
      ctx.fillRect(catchX - 4, catchY - 4, 8, 10);
      ctx.fillStyle = '#9A5B3C';
      ctx.fillRect(catchX - 3, catchY - 3, 6, 8);
      ctx.fillRect(catchX - 3, catchY + 2, 9, 4);
    }
  } else {
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.72)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(tipX + 6, waterY + bobY);
    ctx.stroke();

    const rx = tipX + 6;
    const ry = waterY + bobY;
    ctx.fillStyle =
      npc.state === 'fishing_nibble'
        ? 'rgba(255, 255, 255, 0.85)'
        : 'rgba(224, 247, 255, 0.55)';
    const ripW = npc.state === 'fishing_nibble' ? 16 : 10;
    ctx.fillRect(rx - ripW / 2, ry + 2, ripW, 2);

    ctx.fillStyle = '#1E293B';
    ctx.fillRect(rx - 2, ry - 4, 5, 7);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(rx - 1, ry - 3, 3, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(rx - 1, ry, 3, 2);
  }
}

function drawPinwheel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tick: number
) {
  const px = Math.round(x + 15);
  const py = Math.round(y - 34);
  ctx.fillStyle = '#78350F';
  ctx.fillRect(px, py + 4, 2, 16);
  const spin = Math.floor(tick / 120) % 2;
  ctx.fillStyle = spin === 0 ? '#EF4444' : '#3B82F6';
  ctx.fillRect(px - 4, py, 5, 4);
  ctx.fillRect(px + 1, py + 4, 5, 4);
  ctx.fillStyle = spin === 0 ? '#FACC15' : '#22C55E';
  ctx.fillRect(px + 1, py, 5, 4);
  ctx.fillRect(px - 4, py + 4, 5, 4);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(px, py + 3, 2, 2);
}

function drawPixelEmoteBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  emote: NpcEmote
) {
  if (emote === 'none') return;
  const bx = Math.round(x - 11);
  const by = Math.round(y - 90);

  ctx.fillStyle = '#1E293B';
  ctx.fillRect(bx, by, 22, 18);
  ctx.fillRect(bx + 9, by + 18, 4, 3);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(bx + 1, by + 1, 20, 16);
  ctx.fillRect(bx + 10, by + 17, 2, 3);

  const cx = bx + 11;
  const cy = by + 9;
  if (emote === 'wave') {
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(cx - 4, cy - 3, 8, 7);
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(cx - 3, cy - 4, 2, 4);
    ctx.fillRect(cx, cy - 5, 2, 5);
    ctx.fillRect(cx + 3, cy - 3, 2, 4);
  } else if (emote === 'heart') {
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(cx - 4, cy - 3, 3, 3);
    ctx.fillRect(cx + 1, cy - 3, 3, 3);
    ctx.fillRect(cx - 4, cy - 1, 8, 3);
    ctx.fillRect(cx - 2, cy + 2, 4, 2);
  } else if (emote === 'snack') {
    ctx.fillStyle = '#EC4899';
    ctx.fillRect(cx - 4, cy - 3, 8, 5);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(cx - 3, cy + 1, 6, 3);
  } else if (emote === 'fish') {
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(cx - 5, cy - 2, 7, 5);
    ctx.fillRect(cx + 2, cy - 3, 3, 7);
  } else if (emote === 'boot') {
    ctx.fillStyle = '#9A5B3C';
    ctx.fillRect(cx - 3, cy - 4, 4, 7);
    ctx.fillRect(cx - 3, cy + 1, 7, 3);
  } else if (emote === 'alert') {
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(cx - 1, cy - 5, 3, 6);
    ctx.fillRect(cx - 1, cy + 3, 3, 2);
  } else if (emote === 'note') {
    ctx.fillStyle = '#10B981';
    ctx.fillRect(cx - 3, cy + 1, 3, 3);
    ctx.fillRect(cx - 1, cy - 4, 2, 6);
    ctx.fillRect(cx, cy - 4, 4, 2);
  }
}

export function drawVillageNpc(
  ctx: CanvasRenderingContext2D,
  npc: VillageNpc,
  now: number,
  tick: number
) {
  const isWalking = npc.action === 'walk';

  if (npc.role === 'walk_dog') {
    ctx.strokeStyle = 'rgba(120, 53, 15, 0.72)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(Math.round(npc.x + npc.dirSign * 12), Math.round(npc.y - 22));
    ctx.lineTo(Math.round(npc.dogX + npc.dirSign * 4), Math.round(npc.dogY - 8));
    ctx.stroke();

    if (npc.dogY < npc.y) {
      drawPixelDog(ctx, npc.dogX, npc.dogY, npc.dirSign, isWalking, tick, npc.dogColor);
    }
  }

  if (npc.role === 'carry_hoe') {
    drawCarryHoe(ctx, npc.x, npc.y, npc.dirSign);
  }
  if (npc.role === 'vendor_ganh') {
    drawGanhHang(
      ctx,
      npc.x,
      npc.y,
      isWalking,
      npc.state === 'selling_snack',
      tick
    );
  }

  const npcDrawX = Math.round(npc.x - BASE2_CENTER_X);
  const npcDrawY = Math.round(npc.y - (98 + BASE2_TOP_PAD));
  ctx.drawImage(npc.spriteCanvas, npcDrawX, npcDrawY);
  drawPremiumAvatarEffects(
    ctx,
    { ...npc.config, view: npc.view },
    npcDrawX,
    npcDrawY,
    tick,
    1,
    npc.action
  );

  if (npc.role === 'push_haycart') {
    drawHayWheelbarrow(ctx, npc.x, npc.y, npc.dirSign, tick, isWalking);
  } else if (npc.role === 'carry_rice') {
    drawRiceBundle(ctx, npc.x, npc.y, npc.dirSign);
  } else if (npc.role === 'tray_vendor') {
    drawSnackTray(ctx, npc.x, npc.y);
  } else if (npc.role === 'fisherman') {
    drawFishingGear(ctx, npc, tick);
  } else if (npc.role === 'kid_buyer' && now < npc.hasPinwheelUntil) {
    drawPinwheel(ctx, npc.x, npc.y, tick);
  }

  if (npc.role === 'walk_dog' && npc.dogY >= npc.y) {
    drawPixelDog(ctx, npc.dogX, npc.dogY, npc.dirSign, isWalking, tick, npc.dogColor);
  }

  if (npc.emote !== 'none' && now < npc.emoteUntil) {
    drawPixelEmoteBubble(ctx, npc.x, npc.y, npc.emote);
  }
}
