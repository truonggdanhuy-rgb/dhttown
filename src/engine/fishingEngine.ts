import {
  FISH_PULL_WINDOW_MS,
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
  rarity?: FishSpeciesMeta['rarity'];
  caughtFish?: FishSpeciesMeta;
  message?: string;
}

export interface FishingSession {
  phase: FishingPhase;
  spot: FishingSpot | null;
  phaseStartAt: number;
  shadowAt: number;
  nibbleTimes: number[];
  nextNibbleIdx: number;
  lastNibblePulseAt: number;
  biteAt: number;
  biteEndAt: number;
  resultEndAt: number;
  species: FishSpeciesMeta | null;
}

export function createFishingSession(): FishingSession {
  return {
    phase: 'idle',
    spot: null,
    phaseStartAt: 0,
    shadowAt: 0,
    nibbleTimes: [],
    nextNibbleIdx: 0,
    lastNibblePulseAt: 0,
    biteAt: 0,
    biteEndAt: 0,
    resultEndAt: 0,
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
  // Normalize facing direction fallback from view if zero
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
      // On wooden dock: water is West, East, and South
      if (y >= PIER_WALK_RECT.y2 - 42 && (fy > -0.25 || view === 'front')) {
        return {
          bobberX: Math.round(x + fx * 10),
          bobberY: Math.round(Math.max(PIER_WALK_RECT.y2 + 28, y + 66)),
          dirX: fx,
          dirY: 1,
        };
      }
      if (x <= PIER_WALK_RECT.x1 + 32 && fx < -0.25) {
        return {
          bobberX: PIER_WALK_RECT.x1 - 58,
          bobberY: Math.round(Math.max(RIVER_TOP_Y + 26, y + 16)),
          dirX: -1,
          dirY: 0.25,
        };
      }
      if (x >= PIER_WALK_RECT.x2 - 32 && fx > 0.25) {
        return {
          bobberX: PIER_WALK_RECT.x2 + 58,
          bobberY: Math.round(Math.max(RIVER_TOP_Y + 26, y + 16)),
          dirX: 1,
          dirY: 0.25,
        };
      }
      return null;
    }

    // Riverbank shoreline: must stand close to river and face downward toward river water
    if (y >= RIVER_SHORE_Y - 42 && y <= RIVER_SHORE_Y + 2) {
      if (view === 'front' || fy > 0.2) {
        const bx = Math.max(120, Math.min(XOM_CUI_W - 120, x + fx * 18));
        const by = Math.max(RIVER_TOP_Y + 46, y + 68);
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

  // Garden duck pond + wooden pier detection
  const onPier =
    x >= FARM_POND_PIER.x1 - 16 &&
    x <= FARM_POND_PIER.x2 + 8 &&
    y >= FARM_POND_PIER.y1 - 8 &&
    y <= FARM_POND_PIER.y2 + 8;

  // Quick coarse bounding check around pond
  if (
    x < FARM_DUCK_POND.x1 - 56 ||
    x > FARM_DUCK_POND.x2 + 56 ||
    y < FARM_DUCK_POND.y1 - 56 ||
    y > FARM_DUCK_POND.y2 + 56
  ) {
    return null;
  }

  // Verify player is genuinely close to pond shoreline (or on pier)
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

  // Find best deep-water cast point aligned with player's facing direction
  let bestScore = -1;
  let bestPoint: FishingSpot | null = null;
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2;
    const ux = Math.cos(ang);
    const uy = Math.sin(ang);
    const dot = ux * fx + uy * fy;
    if (dot < 0.25) continue;

    for (const dist of [74, 62, 86]) {
      const wx = x + ux * dist;
      const wy = y + uy * dist;
      if (isDeepPondWater(wx, wy)) {
        const score = dot - Math.abs(dist - 74) * 0.002;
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
  now: number
) {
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
    t += 950 + Math.round(Math.random() * 400);
  }
  const biteAt = nibbleTimes[nibbleTimes.length - 1] + 680;
  const biteDuration = FISH_PULL_WINDOW_MS[species.rarity];

  session.phase = 'casting';
  session.spot = { ...spot };
  session.phaseStartAt = now;
  session.shadowAt = shadowAppearAt;
  session.nibbleTimes = nibbleTimes;
  session.nextNibbleIdx = 0;
  session.lastNibblePulseAt = 0;
  session.biteAt = biteAt;
  session.biteEndAt = biteAt + biteDuration;
  session.resultEndAt = 0;
  session.species = species;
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
  session.resultEndAt = now + 1350;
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
}

export function updateFishingSession(
  session: FishingSession,
  now: number,
  isMoving: boolean,
  hasRodEquipped: boolean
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
      session.resultEndAt = now + 1100;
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
  now: number
): FishingHudState {
  if (!hasRodEquipped) {
    return { visible: false, phase: 'idle', canCast: false, biteProgress: 0 };
  }

  if (session.phase === 'biting') {
    const total = Math.max(1, session.biteEndAt - session.biteAt);
    const rem = Math.max(0, session.biteEndAt - now);
    return {
      visible: true,
      phase: 'biting',
      canCast: false,
      biteProgress: rem / total,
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
    };
  }

  if (session.phase === 'caught' && session.species) {
    return {
      visible: true,
      phase: 'caught',
      canCast: Boolean(nearbySpot) && now >= session.phaseStartAt + 650,
      biteProgress: 0,
      caughtFish: session.species,
    };
  }

  if (session.phase === 'escaped') {
    return {
      visible: true,
      phase: 'escaped',
      canCast: Boolean(nearbySpot),
      biteProgress: 0,
      message: 'Cá chạy mất rồi!',
    };
  }

  if (nearbySpot) {
    return {
      visible: true,
      phase: 'idle',
      canCast: true,
      biteProgress: 0,
    };
  }

  return { visible: false, phase: 'idle', canCast: false, biteProgress: 0 };
}

function getShadowDims(size: FishShadowSize): { rx: number; ry: number } {
  if (size === 'large') return { rx: 19, ry: 7.5 };
  if (size === 'medium') return { rx: 13, ry: 5.5 };
  return { rx: 8.5, ry: 3.8 };
}

/**
 * Draws active world-space fishing visuals:
 * - Curved/bent bamboo rod from player's hands
 * - Fishing line connecting rod tip to bobber
 * - Play-Together style fish shadows (bé / vừa / to)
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
  const handY = Math.round(playerY - 29);

  // Rod tip extends toward cast direction; bends heavily downward when fish bites!
  const isBiting = session.phase === 'biting';
  const nibbleDelta = now - session.lastNibblePulseAt;
  const isNibblingNow =
    session.phase === 'nibbling' && nibbleDelta >= 0 && nibbleDelta < 340;
  const isCasting = session.phase === 'casting';
  const isCaught = session.phase === 'caught';

  const tugShake = isBiting ? Math.sin(tick * 0.055) * 3.5 : 0;
  const bendDown = isBiting ? 16 : isNibblingNow ? 4 : 0;

  const baseTipX = playerX + spot.dirX * 38;
  const baseTipY =
    playerY -
    62 +
    (spot.dirY > 0.35 ? 10 : spot.dirY < -0.35 ? -6 : 0) +
    bendDown +
    tugShake;

  const castArcLift = isCasting
    ? Math.sin(((now - session.phaseStartAt) / 280) * Math.PI) * -14
    : 0;
  const tipX = Math.round(baseTipX);
  const tipY = Math.round(baseTipY + castArcLift);

  // 1. Draw Bamboo Rod (with arched curve — bows dramatically when biting!)
  const archLift = isBiting ? 22 : 9;
  const rodSteps = 26;
  for (let i = 0; i <= rodSteps; i++) {
    const t = i / rodSteps;
    const rx = Math.round(handX + (tipX - handX) * t);
    const ry = Math.round(
      handY + (tipY - handY) * t - Math.sin(t * Math.PI) * archLift
    );
    ctx.fillStyle = '#2A1A0B';
    ctx.fillRect(rx - 1, ry - 1, 3, 3);
    ctx.fillStyle = t < 0.2 ? '#78350F' : '#EAB308';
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
    const p = nibbleDelta / 340;
    bobY = Math.round(spot.bobberY + Math.sin(p * Math.PI) * 5);
  } else if (isBiting) {
    bobY = Math.round(spot.bobberY + 5 + Math.sin(tick * 0.045) * 2.5);
    bobX = Math.round(spot.bobberX + Math.cos(tick * 0.05) * 2);
  } else if (!isCaught && session.phase !== 'escaped') {
    bobY = Math.round(spot.bobberY + Math.sin(tick * 0.005) * 1.4);
  }

  // 2. Draw Fish Shadow beneath water (appears 3s after cast: bé / vừa / to)
  const showShadow =
    (session.phase === 'shadow_ready' ||
      session.phase === 'nibbling' ||
      session.phase === 'biting') &&
    session.species;

  if (showShadow && session.species) {
    const dims = getShadowDims(session.species.shadowSize);
    // Swim angle facing bobber
    const approachAng = Math.atan2(-spot.dirY, -spot.dirX) + Math.PI;
    let distFromBobber = 24 + Math.sin(tick * 0.003) * 4;
    if (isNibblingNow) {
      const p = nibbleDelta / 340;
      distFromBobber = 24 * (1 - Math.sin(p * Math.PI) * 0.88);
    } else if (isBiting) {
      distFromBobber = 3 + Math.sin(tick * 0.03) * 2;
    }

    const sx = Math.round(spot.bobberX + Math.cos(approachAng) * distFromBobber);
    const sy = Math.round(spot.bobberY + Math.sin(approachAng) * distFromBobber + 6);

    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(approachAng);
    ctx.fillStyle = 'rgba(12, 34, 52, 0.44)';
    ctx.beginPath();
    ctx.ellipse(0, 0, dims.rx, dims.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    // Tail triangle shadow
    ctx.beginPath();
    ctx.moveTo(-dims.rx + 2, 0);
    ctx.lineTo(-dims.rx - dims.ry * 0.9, -dims.ry * 0.72);
    ctx.lineTo(-dims.rx - dims.ry * 0.9, dims.ry * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 3. Draw Water Ripples around bobber
  if (!isCasting && !isCaught) {
    if (isNibblingNow) {
      const p = nibbleDelta / 340;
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

    // Line up to leaping fish
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.88)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(fx, fy);
    ctx.stroke();

    // Crisp Pixel Sprite of the Caught Creature!
    const fishSprite = getFishSpriteCanvas(session.species.id);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      fishSprite,
      Math.round(fx - fishSprite.width / 2),
      Math.round(fy - fishSprite.height / 2)
    );

    // Sparkling water droplets & golden +1 label above fish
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
    // Taut line (with slight sag while waiting, straight & vibrating when biting)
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

    // Red-and-white cork bobber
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
