import {
  FISH_PULL_WINDOW_MS,
  FISH_STAMINA_MAX,
  FISH_STAMINA_REGEN_MS,
  FISHING_CAST_COOLDOWN_MS,
  FishShadowSize,
  FishSpeciesMeta,
  pickRandomFishSpecies,
} from '../data/fishingCatalog';
import { AvatarConfig } from '../types/avatar';
import {
  playBiteAlertSound,
  playCastSplashSound,
  playCatchSuccessSound,
  playFishEscapeSound,
  playNibblePlopSound,
  unlockFishingAudio,
} from './fishingAudio';
import { getFishSpriteCanvas } from './fishSpriteRenderer';
import {
  FARM_DUCK_POND,
  FARM_POND_PIER,
  isInsideFarmPondWater,
} from './gardenWorld';
import {
  PIER_WALK_RECT,
  RIVER_SHORE_Y,
  RIVER_TOP_Y,
  XOM_CUI_W,
} from './xomCuiWorld';

export interface FishingSpot {
  bobberX: number;
  bobberY: number;
  dirX: number;
  dirY: number;
}

export type FishingPhase =
  | 'idle'
  | 'casting'
  | 'waiting_shadow'
  | 'shadow_ready'
  | 'nibbling'
  | 'biting'
  | 'caught'
  | 'escaped';

export interface FishingHudState {
  visible: boolean;
  phase: FishingPhase;
  canCast: boolean;
  biteProgress: number; // 0..1 remaining time during biting
  stamina: number;
  maxStamina: number;
  regenSecLeft: number;
  cooldownSecLeft: number;
  rarity?: FishSpeciesMeta['rarity'];
  caughtFish?: FishSpeciesMeta;
  message?: string;
}

export interface FishingSession {
  phase: FishingPhase;
  spot: FishingSpot | null;
  phaseStartAt: number;
  shadowAt: number;
  shadowAngleOffset: number;
  nibbleTimes: number[];
  nextNibbleIdx: number;
  lastNibblePulseAt: number;
  biteAt: number;
  biteEndAt: number;
  resultEndAt: number;
  cooldownEndAt: number;
  staminaDeducted: boolean;
  species: FishSpeciesMeta | null;
}

export function createFishingSession(): FishingSession {
  return {
    phase: 'idle',
    spot: null,
    phaseStartAt: 0,
    shadowAt: 0,
    shadowAngleOffset: 0.35,
    nibbleTimes: [],
    nextNibbleIdx: 0,
    lastNibblePulseAt: 0,
    biteAt: 0,
    biteEndAt: 0,
    resultEndAt: 0,
    cooldownEndAt: 0,
    staminaDeducted: false,
    species: null,
  };
}

function isDeepPondWater(x: number, y: number): boolean {
  if (!isInsideFarmPondWater(x, y)) return false;
  const cx = (FARM_DUCK_POND.x1 + FARM_DUCK_POND.x2) / 2;
  const cy = (FARM_DUCK_POND.y1 + FARM_DUCK_POND.y2) / 2;
  const rx = (FARM_DUCK_POND.x2 - FARM_DUCK_POND.x1) * 0.47;
  const ry = (FARM_DUCK_POND.y2 - FARM_DUCK_POND.y1) * 0.44;
  const dx = (x - cx) / rx;
  const dy = (y - cy) / ry;
  const ang = Math.atan2(dy, dx);
  const wobble = 1 + 0.05 * Math.sin(ang * 3 + 0.5) + 0.03 * Math.cos(ang * 5);
  return Math.hypot(dx, dy) / wobble <= 0.86;
}

export function detectFishingSpot(
  map: 'xom_cui' | 'garden',
  x: number,
  y: number,
  view: AvatarConfig['view'],
  dirX: number,
  dirY: number
): FishingSpot | null {
  let fx = dirX;
  let fy = dirY;
  const flen = Math.hypot(fx, fy);
  if (flen < 0.05) {
    fx = 0;
    fy = view === 'back' ? -1 : 1;
  } else {
    fx /= flen;
    fy /= flen;
  }

  if (map === 'xom_cui') {
    const onDock =
      x >= PIER_WALK_RECT.x1 - 8 &&
      x <= PIER_WALK_RECT.x2 + 8 &&
      y > RIVER_SHORE_Y + 2;

    if (onDock) {
      if (y >= PIER_WALK_RECT.y2 - 42 && (fy > -0.25 || view === 'front')) {
        return {
          bobberX: Math.round(x + fx * 12),
          bobberY: Math.round(Math.max(PIER_WALK_RECT.y2 + 34, y + 72)),
          dirX: fx,
          dirY: 1,
        };
      }
      if (x <= PIER_WALK_RECT.x1 + 32 && fx < -0.25) {
        return {
          bobberX: PIER_WALK_RECT.x1 - 64,
          bobberY: Math.round(Math.max(RIVER_TOP_Y + 28, y + 16)),
          dirX: -1,
          dirY: 0.25,
        };
      }
      if (x >= PIER_WALK_RECT.x2 - 32 && fx > 0.25) {
        return {
          bobberX: PIER_WALK_RECT.x2 + 64,
          bobberY: Math.round(Math.max(RIVER_TOP_Y + 28, y + 16)),
          dirX: 1,
          dirY: 0.25,
        };
      }
      return null;
    }

    if (y >= RIVER_SHORE_Y - 42 && y <= RIVER_SHORE_Y + 2) {
      if (view === 'front' || fy > 0.2) {
        const bx = Math.max(120, Math.min(XOM_CUI_W - 120, x + fx * 18));
        const by = Math.max(RIVER_TOP_Y + 48, y + 72);
        return {
          bobberX: Math.round(bx),
          bobberY: Math.round(by),
          dirX: fx,
          dirY: 1,
        };
      }
    }
    return null;
  }

  const onPier =
    x >= FARM_POND_PIER.x1 - 16 &&
    x <= FARM_POND_PIER.x2 + 8 &&
    y >= FARM_POND_PIER.y1 - 8 &&
    y <= FARM_POND_PIER.y2 + 8;

  if (
    x < FARM_DUCK_POND.x1 - 56 ||
    x > FARM_DUCK_POND.x2 + 56 ||
    y < FARM_DUCK_POND.y1 - 56 ||
    y > FARM_DUCK_POND.y2 + 56
  ) {
    return null;
  }

  let nearWater = onPier && x >= FARM_POND_PIER.x1 + 20;
  if (!nearWater) {
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      if (
        isInsideFarmPondWater(x + Math.cos(ang) * 44, y + Math.sin(ang) * 44) ||
        isInsideFarmPondWater(x + Math.cos(ang) * 26, y + Math.sin(ang) * 26)
      ) {
        nearWater = true;
        break;
      }
    }
  }
  if (!nearWater) return null;

  let bestScore = -1;
  let bestPoint: FishingSpot | null = null;
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2;
    const ux = Math.cos(ang);
    const uy = Math.sin(ang);
    const dot = ux * fx + uy * fy;
    if (dot < 0.25) continue;

    for (const dist of [78, 66, 90]) {
      const wx = x + ux * dist;
      const wy = y + uy * dist;
      if (isDeepPondWater(wx, wy)) {
        const score = dot - Math.abs(dist - 78) * 0.002;
        if (score > bestScore) {
          bestScore = score;
          bestPoint = {
            bobberX: Math.round(wx),
            bobberY: Math.round(wy),
            dirX: ux,
            dirY: uy,
          };
        }
        break;
      }
    }
  }

  return bestPoint;
}

export function startFishingCast(
  session: FishingSession,
  spot: FishingSpot,
  now: number,
  stamina: number
): boolean {
  if (stamina <= 0 || now < session.cooldownEndAt) {
    return false;
  }
  unlockFishingAudio();
  const species = pickRandomFishSpecies();
  const nibbleCount = 1 + Math.floor(Math.random() * 3); // 1-3 random nibbles
  const castDuration = 280;
  const shadowAppearAt = now + castDuration + 3000; // 3 seconds after cast lands
  const firstNibbleAt = shadowAppearAt + 2000; // 2 seconds after shadow appears

  const nibbleTimes: number[] = [];
  let t = firstNibbleAt;
  for (let i = 0; i < nibbleCount; i++) {
    nibbleTimes.push(t);
    t += 1150 + Math.round(Math.random() * 600);
  }
  const biteAt = nibbleTimes[nibbleTimes.length - 1] + 720;
  const biteDuration = FISH_PULL_WINDOW_MS[species.rarity];

  session.phase = 'casting';
  session.spot = { ...spot };
  session.phaseStartAt = now;
  session.shadowAt = shadowAppearAt;
  session.shadowAngleOffset = (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.55);
  session.nibbleTimes = nibbleTimes;
  session.nextNibbleIdx = 0;
  session.lastNibblePulseAt = 0;
  session.biteAt = biteAt;
  session.biteEndAt = biteAt + biteDuration;
  session.resultEndAt = 0;
  session.staminaDeducted = false;
  session.species = species;
  return true;
}

export function pullFishingLine(
  session: FishingSession,
  now: number,
  onCatchFish: (fish: FishSpeciesMeta) => void
): boolean {
  if (session.phase !== 'biting' || !session.species) return false;
  unlockFishingAudio();
  const caught = session.species;
  session.phase = 'caught';
  session.phaseStartAt = now;
  session.resultEndAt = now + 1450;
  session.cooldownEndAt = now + FISHING_CAST_COOLDOWN_MS;
  playCatchSuccessSound(caught.rarity === 'rare');
  onCatchFish(caught);
  return true;
}

export function resetFishingSession(session: FishingSession) {
  session.phase = 'idle';
  session.spot = null;
  session.species = null;
  session.nibbleTimes = [];
  session.nextNibbleIdx = 0;
  session.staminaDeducted = false;
}

export function updateFishingSession(
  session: FishingSession,
  now: number,
  isMoving: boolean,
  hasRodEquipped: boolean,
  onCastSplashSpendStamina?: () => void
) {
  const activeMidCast =
    session.phase === 'casting' ||
    session.phase === 'waiting_shadow' ||
    session.phase === 'shadow_ready' ||
    session.phase === 'nibbling' ||
    session.phase === 'biting';

  if (activeMidCast && (isMoving || !hasRodEquipped)) {
    resetFishingSession(session);
    return;
  }

  if (session.phase === 'casting') {
    if (now >= session.phaseStartAt + 280) {
      session.phase = 'waiting_shadow';
      if (!session.staminaDeducted) {
        session.staminaDeducted = true;
        onCastSplashSpendStamina?.();
      }
      playCastSplashSound();
    }
  } else if (session.phase === 'waiting_shadow') {
    if (now >= session.shadowAt) {
      session.phase = 'shadow_ready';
    }
  } else if (session.phase === 'shadow_ready' || session.phase === 'nibbling') {
    if (
      session.nextNibbleIdx < session.nibbleTimes.length &&
      now >= session.nibbleTimes[session.nextNibbleIdx]
    ) {
      session.phase = 'nibbling';
      session.lastNibblePulseAt = now;
      session.nextNibbleIdx += 1;
      playNibblePlopSound(true);
    } else if (now >= session.biteAt) {
      session.phase = 'biting';
      playBiteAlertSound();
    }
  } else if (session.phase === 'biting') {
    if (now >= session.biteEndAt) {
      session.phase = 'escaped';
      session.phaseStartAt = now;
      session.resultEndAt = now + 1150;
      session.cooldownEndAt = now + FISHING_CAST_COOLDOWN_MS;
      playFishEscapeSound();
    }
  } else if (session.phase === 'caught' || session.phase === 'escaped') {
    if (now >= session.resultEndAt || isMoving) {
      resetFishingSession(session);
    }
  }
}

export function getFishingHudSnapshot(
  session: FishingSession,
  nearbySpot: FishingSpot | null,
  hasRodEquipped: boolean,
  now: number,
  stamina: number,
  staminaUpdatedAt: number,
  wallNow: number
): FishingHudState {
  const regenSecLeft =
    stamina >= FISH_STAMINA_MAX
      ? 0
      : Math.max(
          1,
          Math.ceil(
            (FISH_STAMINA_REGEN_MS - Math.max(0, wallNow - staminaUpdatedAt)) /
              1000
          )
        );
  const cooldownSecLeft =
    now < session.cooldownEndAt
      ? Math.max(1, Math.ceil((session.cooldownEndAt - now) / 1000))
      : 0;

  if (!hasRodEquipped) {
    return {
      visible: false,
      phase: 'idle',
      canCast: false,
      biteProgress: 0,
      stamina,
      maxStamina: FISH_STAMINA_MAX,
      regenSecLeft,
      cooldownSecLeft: 0,
    };
  }

  if (session.phase === 'biting') {
    const total = Math.max(1, session.biteEndAt - session.biteAt);
    const rem = Math.max(0, session.biteEndAt - now);
    return {
      visible: true,
      phase: 'biting',
      canCast: false,
      biteProgress: rem / total,
      stamina,
      maxStamina: FISH_STAMINA_MAX,
      regenSecLeft,
      cooldownSecLeft: 0,
      rarity: session.species?.rarity,
    };
  }

  if (
    session.phase === 'casting' ||
    session.phase === 'waiting_shadow' ||
    session.phase === 'shadow_ready' ||
    session.phase === 'nibbling'
  ) {
    return {
      visible: true,
      phase: session.phase,
      canCast: false,
      biteProgress: 0,
      stamina,
      maxStamina: FISH_STAMINA_MAX,
      regenSecLeft,
      cooldownSecLeft: 0,
    };
  }

  if (session.phase === 'caught' && session.species) {
    return {
      visible: true,
      phase: 'caught',
      canCast:
        Boolean(nearbySpot) &&
        stamina > 0 &&
        now >= session.cooldownEndAt &&
        now >= session.phaseStartAt + 750,
      biteProgress: 0,
      stamina,
      maxStamina: FISH_STAMINA_MAX,
      regenSecLeft,
      cooldownSecLeft,
      caughtFish: session.species,
    };
  }

  if (session.phase === 'escaped') {
    return {
      visible: true,
      phase: 'escaped',
      canCast: Boolean(nearbySpot) && stamina > 0 && now >= session.cooldownEndAt,
      biteProgress: 0,
      stamina,
      maxStamina: FISH_STAMINA_MAX,
      regenSecLeft,
      cooldownSecLeft,
      message: 'Cá chạy mất rồi!',
    };
  }

  if (nearbySpot) {
    return {
      visible: true,
      phase: 'idle',
      canCast: stamina > 0 && now >= session.cooldownEndAt,
      biteProgress: 0,
      stamina,
      maxStamina: FISH_STAMINA_MAX,
      regenSecLeft,
      cooldownSecLeft,
    };
  }

  return {
    visible: false,
    phase: 'idle',
    canCast: false,
    biteProgress: 0,
    stamina,
    maxStamina: FISH_STAMINA_MAX,
    regenSecLeft,
    cooldownSecLeft: 0,
  };
}

interface ShadowDimensions {
  mouthX: number;
  tailBaseX: number;
  bodyW: number;
  tailLen: number;
  tailSpread: number;
  finLen: number;
}

function getShadowDims(size: FishShadowSize): ShadowDimensions {
  if (size === 'large') {
    return {
      mouthX: 16,
      tailBaseX: 14,
      bodyW: 7.4,
      tailLen: 10.5,
      tailSpread: 7.8,
      finLen: 6.2,
    };
  }
  if (size === 'medium') {
    return {
      mouthX: 11.5,
      tailBaseX: 10,
      bodyW: 5.3,
      tailLen: 7.8,
      tailSpread: 5.8,
      finLen: 4.5,
    };
  }
  return {
    mouthX: 7.5,
    tailBaseX: 6.8,
    bodyW: 3.6,
    tailLen: 5.4,
    tailSpread: 4.1,
    finLen: 3.1,
  };
}

function drawGracefulFishShadow(
  ctx: CanvasRenderingContext2D,
  dims: ShadowDimensions,
  tailWag: number,
  finFlutter: number,
  mouthOpen: number
) {
  const { mouthX, tailBaseX, bodyW, tailLen, tailSpread, finLen } = dims;

  const traceSilhouette = (pad: number) => {
    const mX = mouthX + pad * 0.7;
    const bW = bodyW + pad;
    const tBase = -tailBaseX;
    const tEnd = -(tailBaseX + tailLen + pad);

    // Body + streamlined head tapering to caudal peduncle
    ctx.beginPath();
    ctx.moveTo(mX, -mouthOpen * 0.45);
    // Upper shoulder curve
    ctx.bezierCurveTo(
      mX * 0.65,
      -bW * 0.95,
      -tailBaseX * 0.2,
      -bW * 0.92,
      tBase,
      -bW * 0.24
    );
    // Swaying forked tail fin (upper & lower lobes)
    ctx.quadraticCurveTo(
      tBase - tailLen * 0.55,
      -tailSpread * 0.78 + tailWag,
      tEnd,
      -tailSpread - pad * 0.5 + tailWag
    );
    ctx.quadraticCurveTo(
      tBase - tailLen * 0.45,
      tailWag * 0.6,
      tBase - tailLen * 0.42,
      tailWag * 0.5
    );
    ctx.quadraticCurveTo(
      tBase - tailLen * 0.55,
      tailSpread * 0.78 + tailWag,
      tEnd,
      tailSpread + pad * 0.5 + tailWag
    );
    ctx.quadraticCurveTo(
      tBase - tailLen * 0.55,
      bW * 0.55 + tailWag * 0.4,
      tBase,
      bW * 0.24
    );
    // Lower belly curve back to mouth
    ctx.bezierCurveTo(
      -tailBaseX * 0.2,
      bW * 0.92,
      mX * 0.65,
      bW * 0.95,
      mX,
      mouthOpen * 0.45
    );
    // Snout/mouth tip
    ctx.quadraticCurveTo(mX + 1.5, 0, mX, -mouthOpen * 0.45);
    ctx.closePath();
  };

  const tracePectoralFin = (side: -1 | 1, pad: number) => {
    const fx = mouthX * 0.28;
    const fy = side * bodyW * 0.62;
    const flutter = side * finFlutter;
    ctx.beginPath();
    ctx.moveTo(fx + finLen * 0.2, fy);
    ctx.quadraticCurveTo(
      fx - finLen * 0.25,
      fy + side * (finLen + pad) + flutter,
      fx - finLen * 0.85,
      fy + side * (finLen * 0.72 + pad) + flutter * 0.7
    );
    ctx.quadraticCurveTo(
      fx - finLen * 0.5,
      fy + side * 0.5,
      fx - finLen * 0.35,
      fy * 0.65
    );
    ctx.closePath();
  };

  // Soft translucent underwater edge halo
  ctx.fillStyle = 'rgba(10, 42, 62, 0.18)';
  traceSilhouette(1.4);
  ctx.fill();
  tracePectoralFin(-1, 0.8);
  ctx.fill();
  tracePectoralFin(1, 0.8);
  ctx.fill();

  // Crisp core underwater fish silhouette
  ctx.fillStyle = 'rgba(7, 29, 46, 0.44)';
  traceSilhouette(0);
  ctx.fill();
  tracePectoralFin(-1, 0);
  ctx.fill();
  tracePectoralFin(1, 0);
  ctx.fill();
}

/**
 * Draws active world-space fishing visuals:
 * - Long curved/bent bamboo rod from player's hands
 * - Fishing line connecting rod tip to bobber
 * - Play-Together style fish shadows (bé / vừa / to) facing & nibbling with their MOUTH
 * - Nibble dart & bobber submerge + water ripples
 * - Caught pixel fish leaping up out of water with +1 tag
 */
export function drawActiveFishingWorld(
  ctx: CanvasRenderingContext2D,
  session: FishingSession,
  playerX: number,
  playerY: number,
  view: AvatarConfig['view'],
  now: number,
  tick: number
) {
  if (session.phase === 'idle' || !session.spot) return;

  const spot = session.spot;
  const handX = Math.round(playerX + spot.dirX * 8);
  const handY = Math.round(playerY - 28);

  const isBiting = session.phase === 'biting';
  const nibbleDelta = now - session.lastNibblePulseAt;
  const isNibblingNow =
    session.phase === 'nibbling' && nibbleDelta >= 0 && nibbleDelta < 360;
  const isCasting = session.phase === 'casting';
  const isCaught = session.phase === 'caught';

  const tugShake = isBiting ? Math.sin(tick * 0.055) * 3.8 : 0;
  const bendDown = isBiting ? 20 : isNibblingNow ? 5 : 0;

  // Long graceful rod reaching out toward cast direction
  const baseTipX = playerX + spot.dirX * 52;
  const baseTipY =
    playerY -
    76 +
    (spot.dirY > 0.35 ? 12 : spot.dirY < -0.35 ? -8 : 0) +
    bendDown +
    tugShake;

  const castArcLift = isCasting
    ? Math.sin(((now - session.phaseStartAt) / 280) * Math.PI) * -16
    : 0;
  const tipX = Math.round(baseTipX);
  const tipY = Math.round(baseTipY + castArcLift);

  // 1. Draw Long Bamboo Rod (with arched curve & joints — bows dramatically when biting!)
  const archLift = isBiting ? 26 : 11;
  const rodSteps = 34;
  for (let i = 0; i <= rodSteps; i++) {
    const t = i / rodSteps;
    const rx = Math.round(handX + (tipX - handX) * t);
    const ry = Math.round(
      handY + (tipY - handY) * t - Math.sin(t * Math.PI) * archLift
    );
    ctx.fillStyle = '#2A1A0B';
    ctx.fillRect(rx - 1, ry - 1, 3, 3);
    ctx.fillStyle =
      t < 0.2 ? '#78350F' : i > 6 && i % 7 === 0 ? '#713F12' : '#EAB308';
    ctx.fillRect(rx, ry, 2, 2);
  }

  // Bobber current coordinates
  let bobX = spot.bobberX;
  let bobY = spot.bobberY;
  if (isCasting) {
    const p = Math.min(1, (now - session.phaseStartAt) / 280);
    bobX = Math.round(tipX + (spot.bobberX - tipX) * p);
    bobY = Math.round(
      tipY + (spot.bobberY - tipY) * p - Math.sin(p * Math.PI) * 28
    );
  } else if (isNibblingNow) {
    const p = nibbleDelta / 360;
    bobY = Math.round(spot.bobberY + Math.sin(p * Math.PI) * 5);
  } else if (isBiting) {
    bobY = Math.round(spot.bobberY + 5 + Math.sin(tick * 0.045) * 2.5);
    bobX = Math.round(spot.bobberX + Math.cos(tick * 0.05) * 2);
  } else if (!isCaught && session.phase !== 'escaped') {
    bobY = Math.round(spot.bobberY + Math.sin(tick * 0.005) * 1.4);
  }

  // 2. Draw Fish Shadow beneath water (nibbles with MOUTH pointing right at bobber!)
  const showShadow =
    (session.phase === 'shadow_ready' ||
      session.phase === 'nibbling' ||
      session.phase === 'biting') &&
    session.species;

  if (showShadow && session.species) {
    const dims = getShadowDims(session.species.shadowSize);
    // Place fish further out in water relative to bobber, so it always faces BACK toward bobber
    const waterOutwardAng =
      Math.atan2(spot.dirY, spot.dirX) + session.shadowAngleOffset;

    let mouthGap = 11 + Math.sin(tick * 0.0032) * 2.4;
    if (isNibblingNow) {
      const p = nibbleDelta / 360;
      mouthGap = 11 * (1 - Math.sin(p * Math.PI) * 0.94);
    } else if (isBiting) {
      mouthGap = 0.5 + Math.sin(tick * 0.03) * 1.2;
    }

    const centerDist = dims.mouthX + mouthGap;
    const sx = bobX + Math.cos(waterOutwardAng) * centerDist;
    const sy = bobY + Math.sin(waterOutwardAng) * centerDist + 3;

    // Angle strictly from fish center (sx, sy) toward bobber (bobX, bobY + 1) -> +X MOUTH touches bobber!
    const faceAng = Math.atan2(bobY + 1 - sy, bobX - sx);

    const wagSpeed = isBiting ? 0.045 : isNibblingNow ? 0.032 : 0.011;
    const wagAmp = isBiting ? 3.2 : isNibblingNow ? 2.4 : 1.7;
    const tailWag = Math.sin(tick * wagSpeed) * wagAmp;
    const finFlutter = Math.sin(tick * wagSpeed * 0.8 + 0.6) * 1.2;
    const mouthOpen = isNibblingNow ? Math.sin((nibbleDelta / 360) * Math.PI) * 1.4 : isBiting ? 1.2 : 0;

    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(faceAng);
    drawGracefulFishShadow(ctx, dims, tailWag, finFlutter, mouthOpen);
    ctx.restore();
  }

  // 3. Draw Water Ripples around bobber
  if (!isCasting && !isCaught) {
    if (isNibblingNow) {
      const p = nibbleDelta / 360;
      const rad = 6 + p * 16;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - p) * 0.9})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(spot.bobberX, spot.bobberY + 2, rad, rad * 0.48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (isBiting) {
      const p = (tick % 380) / 380;
      const rad = 8 + p * 22;
      ctx.save();
      ctx.strokeStyle = `rgba(254, 240, 138, ${(1 - p) * 0.95})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(bobX, bobY + 2, rad, rad * 0.48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      const idleRip = 7 + Math.sin(tick * 0.005) * 2;
      ctx.save();
      ctx.strokeStyle = 'rgba(224, 247, 255, 0.52)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(bobX, bobY + 2, idleRip, idleRip * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 4. Fishing Line & Bobber (or Leaping Caught Fish)
  if (isCaught && session.species) {
    const p = Math.min(1, (now - session.phaseStartAt) / 620);
    const jumpArc = Math.sin(p * Math.PI) * 44;
    const fx = Math.round(spot.bobberX + (playerX - spot.bobberX) * p * 0.45);
    const fy = Math.round(spot.bobberY - 12 - p * 42 - jumpArc);

    ctx.strokeStyle = 'rgba(248, 250, 252, 0.88)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(fx, fy);
    ctx.stroke();

    const fishSprite = getFishSpriteCanvas(session.species.id);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      fishSprite,
      Math.round(fx - fishSprite.width / 2),
      Math.round(fy - fishSprite.height / 2)
    );

    const labelY = Math.round(fy - fishSprite.height / 2 - 14);
    ctx.font = 'bold 11px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const text = `+1 ${session.species.name}`;
    const textW = ctx.measureText(text).width + 14;
    ctx.fillStyle =
      session.species.rarity === 'rare'
        ? '#F59E0B'
        : session.species.rarity === 'medium'
          ? '#0284C7'
          : '#059669';
    ctx.beginPath();
    ctx.roundRect(fx - textW / 2, labelY - 10, textW, 20, 8);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(text, fx, labelY + 0.5);
    ctx.restore();
  } else if (session.phase !== 'escaped') {
    ctx.strokeStyle = isBiting
      ? 'rgba(254, 240, 138, 0.95)'
      : 'rgba(248, 250, 252, 0.85)';
    ctx.lineWidth = isBiting ? 1.5 : 1.1;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    if (isBiting) {
      ctx.lineTo(bobX, bobY - 3);
    } else {
      const midX = (tipX + bobX) / 2;
      const midY = (tipY + bobY) / 2 + 8;
      ctx.quadraticCurveTo(midX, midY, bobX, bobY - 3);
    }
    ctx.stroke();

    const sinkOffset = isBiting ? 3 : isNibblingNow ? 2 : 0;
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(bobX - 3, bobY - 5 + sinkOffset, 6, 8 - sinkOffset);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(bobX - 2, bobY - 4 + sinkOffset, 4, 3);
    if (!isBiting) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(bobX - 2, bobY - 1 + sinkOffset, 4, 3);
    }
  }
  void view;
}
