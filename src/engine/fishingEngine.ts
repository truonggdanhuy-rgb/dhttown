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
  playCastWhooshSound,
  playCatchSuccessSound,
  playEarlyTugSound,
  playFishEscapeSound,
  playHookSetSound,
  playNibblePlopSound,
  playReelTickSound,
  unlockFishingAudio,
} from './fishingAudio';
import { getFishSpriteCanvas } from './fishSpriteRenderer';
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
  | 'reeling'
  | 'caught'
  | 'escaped';

export interface SplashDroplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  z: number;
  vz: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface WaterRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
  color: string;
  lineWidth: number;
}

export interface WaterBubble {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

export interface FishingHudState {
  visible: boolean;
  phase: FishingPhase;
  canCast: boolean;
  biteProgress: number; // 0..1 remaining time during biting
  reelProgress: number; // 0..1 haul progress during reeling
  stamina: number;
  maxStamina: number;
  regenSecLeft: number;
  cooldownSecLeft: number;
  rarity?: FishSpeciesMeta['rarity'];
  shadowSize?: FishShadowSize;
  caughtFish?: FishSpeciesMeta;
  perfectHook?: boolean;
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
  reelProgress: number;
  reelSpeed: number;
  lastReelTickAt: number;
  lastReelSplashAt: number;
  perfectHook: boolean;
  earlyPullUntil: number;
  earlyTwitchAt: number;
  resultEndAt: number;
  cooldownEndAt: number;
  staminaDeducted: boolean;
  species: FishSpeciesMeta | null;
  // Particle physics state
  lastSimAt: number;
  droplets: SplashDroplet[];
  rings: WaterRing[];
  bubbles: WaterBubble[];
  fishFightX: number;
  fishFightY: number;
}

const CAST_DURATION_MS = 340;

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
    reelProgress: 0,
    reelSpeed: 1.25,
    lastReelTickAt: 0,
    lastReelSplashAt: 0,
    perfectHook: false,
    earlyPullUntil: 0,
    earlyTwitchAt: 0,
    resultEndAt: 0,
    cooldownEndAt: 0,
    staminaDeducted: false,
    species: null,
    lastSimAt: 0,
    droplets: [],
    rings: [],
    bubbles: [],
    fishFightX: 0,
    fishFightY: 0,
  };
}

function spawnSplashBurst(
  session: FishingSession,
  x: number,
  y: number,
  count: number,
  speedScale = 1,
  bright = false
) {
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = (18 + Math.random() * 44) * speedScale;
    session.droplets.push({
      x: x + (Math.random() - 0.5) * 6,
      y: y + (Math.random() - 0.5) * 4,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd * 0.48,
      z: 2 + Math.random() * 4,
      vz: (65 + Math.random() * 75) * speedScale,
      size: 1.3 + Math.random() * 1.4,
      life: 0,
      maxLife: 0.34 + Math.random() * 0.24,
      color: bright
        ? i % 2 === 0
          ? '#FFFFFF'
          : '#FEF08A'
        : i % 3 === 0
          ? '#FFFFFF'
          : '#BAE6FD',
    });
  }
}

function spawnWaterRing(
  session: FishingSession,
  x: number,
  y: number,
  maxR: number,
  color = 'rgba(224, 247, 255, 0.85)',
  lineWidth = 1.6,
  maxLife = 0.72
) {
  session.rings.push({
    x,
    y,
    r: 3,
    maxR,
    life: 0,
    maxLife,
    color,
    lineWidth,
  });
}

function spawnBubbles(
  session: FishingSession,
  x: number,
  y: number,
  count: number
) {
  for (let i = 0; i < count; i++) {
    session.bubbles.push({
      x: x + (Math.random() - 0.5) * 14,
      y: y + (Math.random() - 0.5) * 6,
      vx: (Math.random() - 0.5) * 10,
      vy: -(16 + Math.random() * 18),
      r: 1.1 + Math.random() * 1.2,
      life: 0,
      maxLife: 0.45 + Math.random() * 0.35,
    });
  }
}

export function detectFishingSpot(
  _map: 'xom_cui',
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
  const shadowAppearAt = now + CAST_DURATION_MS + 3000; // 3 seconds after cast lands
  const firstNibbleAt = shadowAppearAt + 2000; // 2 seconds after shadow appears

  const nibbleTimes: number[] = [];
  let t = firstNibbleAt;
  for (let i = 0; i < nibbleCount; i++) {
    nibbleTimes.push(t);
    t += 1120 + Math.round(Math.random() * 640);
  }
  const biteAt = nibbleTimes[nibbleTimes.length - 1] + 720;
  const biteDuration = FISH_PULL_WINDOW_MS[species.rarity];

  session.phase = 'casting';
  session.spot = { ...spot };
  session.phaseStartAt = now;
  session.shadowAt = shadowAppearAt;
  session.shadowAngleOffset =
    (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.58);
  session.nibbleTimes = nibbleTimes;
  session.nextNibbleIdx = 0;
  session.lastNibblePulseAt = 0;
  session.biteAt = biteAt;
  session.biteEndAt = biteAt + biteDuration;
  session.reelProgress = 0;
  session.reelSpeed =
    species.rarity === 'rare' ? 1.05 : species.rarity === 'medium' ? 1.28 : 1.55;
  session.lastReelTickAt = 0;
  session.lastReelSplashAt = 0;
  session.perfectHook = false;
  session.earlyPullUntil = 0;
  session.earlyTwitchAt = 0;
  session.resultEndAt = 0;
  session.staminaDeducted = false;
  session.species = species;
  session.droplets = [];
  session.rings = [];
  session.bubbles = [];
  session.lastSimAt = now;
  session.fishFightX = spot.bobberX;
  session.fishFightY = spot.bobberY;

  playCastWhooshSound();
  return true;
}

function finalizeCatch(
  session: FishingSession,
  now: number,
  onCatchFish?: (fish: FishSpeciesMeta) => void
) {
  if (!session.species) return;
  const caught = session.species;
  session.phase = 'caught';
  session.phaseStartAt = now;
  session.resultEndAt = now + 1500;
  session.cooldownEndAt = now + FISHING_CAST_COOLDOWN_MS;

  const splashX = session.fishFightX || session.spot?.bobberX || 0;
  const splashY = session.fishFightY || session.spot?.bobberY || 0;
  spawnSplashBurst(
    session,
    splashX,
    splashY,
    caught.rarity === 'rare' ? 18 : 12,
    1.15,
    caught.rarity === 'rare'
  );
  spawnWaterRing(
    session,
    splashX,
    splashY + 2,
    caught.rarity === 'rare' ? 34 : 24,
    caught.rarity === 'rare'
      ? 'rgba(254, 240, 138, 0.92)'
      : 'rgba(255, 255, 255, 0.88)',
    2.2,
    0.85
  );

  playCatchSuccessSound(caught.rarity === 'rare');
  onCatchFish?.(caught);
}

export function pullFishingLine(
  session: FishingSession,
  now: number,
  onCatchFish: (fish: FishSpeciesMeta) => void
): boolean {
  unlockFishingAudio();

  if (session.phase === 'biting' && session.species) {
    const total = Math.max(1, session.biteEndAt - session.biteAt);
    const rem = Math.max(0, session.biteEndAt - now);
    session.perfectHook = rem / total >= 0.58;
    session.phase = 'reeling';
    session.phaseStartAt = now;
    session.reelProgress = session.perfectHook ? 0.34 : 0.22;
    session.lastReelTickAt = now;
    session.lastReelSplashAt = now;
    session.earlyPullUntil = 0;

    if (session.spot) {
      session.fishFightX = session.spot.bobberX;
      session.fishFightY = session.spot.bobberY;
      spawnSplashBurst(
        session,
        session.spot.bobberX,
        session.spot.bobberY,
        12,
        1.1,
        true
      );
      spawnWaterRing(
        session,
        session.spot.bobberX,
        session.spot.bobberY + 2,
        28,
        'rgba(254, 240, 138, 0.95)',
        2.4,
        0.65
      );
    }
    playHookSetSound();
    return true;
  }

  if (session.phase === 'reeling' && session.species) {
    // Active tapping during the reeling fight speeds up hauling the fish in
    session.reelProgress = Math.min(1, session.reelProgress + 0.22);
    playReelTickSound(0.65 + session.reelProgress * 0.35);
    if (session.spot) {
      spawnSplashBurst(
        session,
        session.fishFightX || session.spot.bobberX,
        session.fishFightY || session.spot.bobberY,
        5,
        0.85,
        session.species.rarity === 'rare'
      );
    }
    if (session.reelProgress >= 1) {
      finalizeCatch(session, now, onCatchFish);
    }
    return true;
  }

  if (
    session.phase === 'waiting_shadow' ||
    session.phase === 'shadow_ready' ||
    session.phase === 'nibbling'
  ) {
    // Realistic premature tug feedback without penalizing stamina or economy
    session.earlyPullUntil = now + 1200;
    session.earlyTwitchAt = now;
    if (session.spot) {
      spawnSplashBurst(session, session.spot.bobberX, session.spot.bobberY, 4, 0.55);
      spawnWaterRing(
        session,
        session.spot.bobberX,
        session.spot.bobberY + 2,
        16,
        'rgba(224, 247, 255, 0.78)',
        1.4,
        0.55
      );
    }
    playEarlyTugSound();
    return false;
  }

  return false;
}

export function resetFishingSession(session: FishingSession) {
  session.phase = 'idle';
  session.spot = null;
  session.species = null;
  session.nibbleTimes = [];
  session.nextNibbleIdx = 0;
  session.staminaDeducted = false;
  session.reelProgress = 0;
  session.perfectHook = false;
  session.earlyPullUntil = 0;
  session.earlyTwitchAt = 0;
  session.droplets = [];
  session.rings = [];
  session.bubbles = [];
}

function stepFishingParticles(session: FishingSession, dt: number) {
  if (session.droplets.length > 0) {
    const nextDroplets: SplashDroplet[] = [];
    for (const d of session.droplets) {
      d.life += dt;
      if (d.life >= d.maxLife) continue;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.z += d.vz * dt;
      d.vz -= 290 * dt;
      if (d.z < 0) continue;
      nextDroplets.push(d);
    }
    session.droplets = nextDroplets;
  }

  if (session.rings.length > 0) {
    const nextRings: WaterRing[] = [];
    for (const r of session.rings) {
      r.life += dt;
      if (r.life >= r.maxLife) continue;
      const p = r.life / r.maxLife;
      r.r = 3 + (r.maxR - 3) * (1 - Math.pow(1 - p, 2.2));
      nextRings.push(r);
    }
    session.rings = nextRings;
  }

  if (session.bubbles.length > 0) {
    const nextBubbles: WaterBubble[] = [];
    for (const b of session.bubbles) {
      b.life += dt;
      if (b.life >= b.maxLife) continue;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      nextBubbles.push(b);
    }
    session.bubbles = nextBubbles;
  }
}

export function updateFishingSession(
  session: FishingSession,
  now: number,
  isMoving: boolean,
  hasRodEquipped: boolean,
  onCastSplashSpendStamina?: () => void,
  onCatchFish?: (fish: FishSpeciesMeta) => void
) {
  const dt =
    session.lastSimAt > 0
      ? Math.min(0.05, Math.max(0.001, (now - session.lastSimAt) / 1000))
      : 0.016;
  session.lastSimAt = now;

  const activeMidCast =
    session.phase === 'casting' ||
    session.phase === 'waiting_shadow' ||
    session.phase === 'shadow_ready' ||
    session.phase === 'nibbling' ||
    session.phase === 'biting' ||
    session.phase === 'reeling';

  if (activeMidCast && (isMoving || !hasRodEquipped)) {
    resetFishingSession(session);
    return;
  }

  stepFishingParticles(session, dt);

  if (session.phase === 'casting') {
    if (now >= session.phaseStartAt + CAST_DURATION_MS) {
      session.phase = 'waiting_shadow';
      session.phaseStartAt = now;
      if (!session.staminaDeducted) {
        session.staminaDeducted = true;
        onCastSplashSpendStamina?.();
      }
      if (session.spot) {
        spawnSplashBurst(
          session,
          session.spot.bobberX,
          session.spot.bobberY,
          10,
          0.9
        );
        spawnWaterRing(
          session,
          session.spot.bobberX,
          session.spot.bobberY + 2,
          24,
          'rgba(255, 255, 255, 0.92)',
          2,
          0.75
        );
        spawnWaterRing(
          session,
          session.spot.bobberX,
          session.spot.bobberY + 2,
          14,
          'rgba(186, 230, 253, 0.78)',
          1.4,
          0.55
        );
      }
      playCastSplashSound();
    }
  } else if (session.phase === 'waiting_shadow') {
    if (now >= session.shadowAt) {
      session.phase = 'shadow_ready';
      session.phaseStartAt = now;
    }
  } else if (session.phase === 'shadow_ready' || session.phase === 'nibbling') {
    if (
      session.nextNibbleIdx < session.nibbleTimes.length &&
      now >= session.nibbleTimes[session.nextNibbleIdx]
    ) {
      session.phase = 'nibbling';
      session.lastNibblePulseAt = now;
      session.nextNibbleIdx += 1;
      if (session.spot) {
        spawnSplashBurst(
          session,
          session.spot.bobberX,
          session.spot.bobberY,
          4,
          0.55
        );
        spawnWaterRing(
          session,
          session.spot.bobberX,
          session.spot.bobberY + 2,
          20,
          'rgba(255, 255, 255, 0.9)',
          1.9,
          0.6
        );
        spawnBubbles(session, session.spot.bobberX, session.spot.bobberY + 6, 3);
      }
      playNibblePlopSound(true);
    } else if (now >= session.biteAt) {
      session.phase = 'biting';
      if (session.spot) {
        const heavy = session.species?.rarity !== 'common';
        spawnSplashBurst(
          session,
          session.spot.bobberX,
          session.spot.bobberY,
          heavy ? 16 : 11,
          heavy ? 1.15 : 0.95,
          true
        );
        spawnWaterRing(
          session,
          session.spot.bobberX,
          session.spot.bobberY + 2,
          30,
          'rgba(254, 240, 138, 0.95)',
          2.6,
          0.7
        );
        spawnBubbles(session, session.spot.bobberX, session.spot.bobberY + 4, 4);
      }
      playBiteAlertSound(session.species?.rarity === 'rare');
    }
  } else if (session.phase === 'biting') {
    // Periodic vigorous water splashes while hooked-ready fish thrashes
    if (session.spot && now - session.lastReelSplashAt >= 180) {
      session.lastReelSplashAt = now;
      spawnSplashBurst(session, session.spot.bobberX, session.spot.bobberY, 3, 0.72, true);
      spawnWaterRing(
        session,
        session.spot.bobberX,
        session.spot.bobberY + 2,
        24,
        'rgba(254, 240, 138, 0.85)',
        2.1,
        0.48
      );
    }
    if (now >= session.biteEndAt) {
      session.phase = 'escaped';
      session.phaseStartAt = now;
      session.resultEndAt = now + 1250;
      session.cooldownEndAt = now + FISHING_CAST_COOLDOWN_MS;
      if (session.spot) {
        spawnSplashBurst(session, session.spot.bobberX, session.spot.bobberY, 10, 0.9);
        spawnWaterRing(
          session,
          session.spot.bobberX,
          session.spot.bobberY + 2,
          26,
          'rgba(224, 247, 255, 0.9)',
          2.1,
          0.75
        );
      }
      playFishEscapeSound();
    }
  } else if (session.phase === 'reeling' && session.species) {
    session.reelProgress = Math.min(1, session.reelProgress + dt * session.reelSpeed);

    if (now - session.lastReelTickAt >= 95) {
      session.lastReelTickAt = now;
      playReelTickSound(0.35 + session.reelProgress * 0.55);
    }

    if (session.spot && now - session.lastReelSplashAt >= 90) {
      session.lastReelSplashAt = now;
      const sx = session.fishFightX || session.spot.bobberX;
      const sy = session.fishFightY || session.spot.bobberY;
      spawnSplashBurst(
        session,
        sx,
        sy,
        session.species.rarity === 'rare' ? 5 : 3,
        0.95,
        session.species.rarity === 'rare'
      );
      spawnWaterRing(
        session,
        sx,
        sy + 2,
        20,
        session.species.rarity === 'rare'
          ? 'rgba(254, 240, 138, 0.88)'
          : 'rgba(255, 255, 255, 0.88)',
        2,
        0.45
      );
    }

    if (session.reelProgress >= 1) {
      finalizeCatch(session, now, onCatchFish);
    }
  } else if (session.phase === 'caught' || session.phase === 'escaped') {
    if (now >= session.resultEndAt || isMoving) {
      resetFishingSession(session);
    }
  }
}

export function getFishingCameraShake(
  session: FishingSession,
  now: number
): { x: number; y: number } {
  if (session.phase === 'biting') {
    const amp =
      session.species?.rarity === 'rare'
        ? 2.2
        : session.species?.rarity === 'medium'
          ? 1.5
          : 1.0;
    return {
      x: Math.sin(now * 0.09) * amp,
      y: Math.cos(now * 0.11) * amp * 0.7,
    };
  }
  if (session.phase === 'reeling') {
    const amp =
      session.species?.rarity === 'rare'
        ? 2.6
        : session.species?.rarity === 'medium'
          ? 1.8
          : 1.2;
    return {
      x: Math.sin(now * 0.13) * amp,
      y: Math.cos(now * 0.16) * amp * 0.8,
    };
  }
  return { x: 0, y: 0 };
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
      reelProgress: 0,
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
      reelProgress: 0,
      stamina,
      maxStamina: FISH_STAMINA_MAX,
      regenSecLeft,
      cooldownSecLeft: 0,
      rarity: session.species?.rarity,
      shadowSize: session.species?.shadowSize,
    };
  }

  if (session.phase === 'reeling') {
    return {
      visible: true,
      phase: 'reeling',
      canCast: false,
      biteProgress: 0,
      reelProgress: session.reelProgress,
      stamina,
      maxStamina: FISH_STAMINA_MAX,
      regenSecLeft,
      cooldownSecLeft: 0,
      rarity: session.species?.rarity,
      shadowSize: session.species?.shadowSize,
      perfectHook: session.perfectHook,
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
      reelProgress: 0,
      stamina,
      maxStamina: FISH_STAMINA_MAX,
      regenSecLeft,
      cooldownSecLeft: 0,
      shadowSize:
        session.phase === 'shadow_ready' || session.phase === 'nibbling'
          ? session.species?.shadowSize
          : undefined,
      message:
        now < session.earlyPullUntil
          ? 'Phao mới rung nhẹ — chờ phao chìm hẳn!'
          : undefined,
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
      reelProgress: 1,
      stamina,
      maxStamina: FISH_STAMINA_MAX,
      regenSecLeft,
      cooldownSecLeft,
      caughtFish: session.species,
      perfectHook: session.perfectHook,
    };
  }

  if (session.phase === 'escaped') {
    return {
      visible: true,
      phase: 'escaped',
      canCast: Boolean(nearbySpot) && stamina > 0 && now >= session.cooldownEndAt,
      biteProgress: 0,
      reelProgress: 0,
      stamina,
      maxStamina: FISH_STAMINA_MAX,
      regenSecLeft,
      cooldownSecLeft,
      message: 'Cá giật đứt mồi chạy mất rồi!',
    };
  }

  if (nearbySpot) {
    return {
      visible: true,
      phase: 'idle',
      canCast: stamina > 0 && now >= session.cooldownEndAt,
      biteProgress: 0,
      reelProgress: 0,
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
    reelProgress: 0,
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
  mouthOpen: number,
  isRareGlint = false
) {
  const { mouthX, tailBaseX, bodyW, tailLen, tailSpread, finLen } = dims;

  const traceSilhouette = (pad: number) => {
    const mX = mouthX + pad * 0.7;
    const bW = bodyW + pad;
    const tBase = -tailBaseX;
    const tEnd = -(tailBaseX + tailLen + pad);

    ctx.beginPath();
    ctx.moveTo(mX, -mouthOpen * 0.45);
    ctx.bezierCurveTo(
      mX * 0.65,
      -bW * 0.95,
      -tailBaseX * 0.2,
      -bW * 0.92,
      tBase,
      -bW * 0.24
    );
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
    ctx.bezierCurveTo(
      -tailBaseX * 0.2,
      bW * 0.92,
      mX * 0.65,
      bW * 0.95,
      mX,
      mouthOpen * 0.45
    );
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

  // Subtle ambient underwater halo (slightly warmer golden-amber depth tint for rare fish)
  ctx.fillStyle = isRareGlint
    ? 'rgba(120, 72, 12, 0.2)'
    : 'rgba(10, 42, 62, 0.18)';
  traceSilhouette(1.4);
  ctx.fill();
  tracePectoralFin(-1, 0.8);
  ctx.fill();
  tracePectoralFin(1, 0.8);
  ctx.fill();

  // Crisp underwater fish silhouette
  ctx.fillStyle = isRareGlint
    ? 'rgba(20, 32, 44, 0.48)'
    : 'rgba(7, 29, 46, 0.44)';
  traceSilhouette(0);
  ctx.fill();
  tracePectoralFin(-1, 0);
  ctx.fill();
  tracePectoralFin(1, 0);
  ctx.fill();
}

/**
 * Draws active world-space fishing visuals:
 * - Segmented tapered bamboo rod with whip cast, micro-twitch nibbles & heavy fighting flex
 * - Organic curved swim-in fish shadow with curious circling, nibbling, thrashing & escaping dart
 * - 2.5D water splash droplets, foam rings, rising bubbles & taut/slack line physics
 * - Dynamic leaping & wriggling fish catch with clean typographic catch banner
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

  const isCasting = session.phase === 'casting';
  const isWaitingShadow = session.phase === 'waiting_shadow';
  const isShadowReady = session.phase === 'shadow_ready';
  const nibbleDelta = now - session.lastNibblePulseAt;
  const isNibblingNow =
    session.phase === 'nibbling' && nibbleDelta >= 0 && nibbleDelta < 380;
  const isBiting = session.phase === 'biting';
  const isReeling = session.phase === 'reeling';
  const isCaught = session.phase === 'caught';
  const isEscaped = session.phase === 'escaped';

  const earlyDelta = now - session.earlyTwitchAt;
  const isEarlyTwitch = earlyDelta >= 0 && earlyDelta < 260;

  // Dynamic fish fighting coordinates during reeling
  let bobX = spot.bobberX;
  let bobY = spot.bobberY;

  if (isCasting) {
    const p = Math.min(1, (now - session.phaseStartAt) / CAST_DURATION_MS);
    const easeP = 1 - Math.pow(1 - p, 2);
    const tipTempX = playerX + spot.dirX * 52;
    const tipTempY = playerY - 78;
    bobX = Math.round(tipTempX + (spot.bobberX - tipTempX) * easeP);
    bobY = Math.round(
      tipTempY + (spot.bobberY - tipTempY) * easeP - Math.sin(easeP * Math.PI) * 32
    );
  } else if (isNibblingNow) {
    const p = nibbleDelta / 380;
    bobY = Math.round(spot.bobberY + Math.sin(p * Math.PI) * 5.5);
  } else if (isBiting) {
    bobY = Math.round(spot.bobberY + 6 + Math.sin(tick * 0.05) * 3.0);
    bobX = Math.round(spot.bobberX + Math.cos(tick * 0.055) * 3.2);
  } else if (isReeling) {
    const haulP = Math.min(1, session.reelProgress);
    const shoreTargetX = Math.round(playerX + spot.dirX * 26);
    const shoreTargetY = Math.round(spot.bobberY - 22);
    const thrashFreq = session.species?.rarity === 'rare' ? 0.036 : 0.028;
    const thrashAmp = (1 - haulP * 0.65) * 18;
    bobX = Math.round(
      spot.bobberX +
        (shoreTargetX - spot.bobberX) * haulP +
        Math.sin(now * thrashFreq) * thrashAmp
    );
    bobY = Math.round(
      spot.bobberY +
        (shoreTargetY - spot.bobberY) * haulP +
        Math.cos(now * thrashFreq * 1.3) * 4.5
    );
    session.fishFightX = bobX;
    session.fishFightY = bobY;
  } else if (isEarlyTwitch) {
    const p = earlyDelta / 260;
    bobY = Math.round(spot.bobberY - Math.sin(p * Math.PI) * 6);
  } else if (!isCaught && !isEscaped) {
    const floatBob = Math.sin(tick * 0.0045) * 1.4;
    const currentDrift = Math.sin(tick * 0.0022) * 1.2;
    const castLandingDelta = now - session.phaseStartAt;
    const landingSettle =
      isWaitingShadow && castLandingDelta < 450
        ? Math.sin((castLandingDelta / 450) * Math.PI * 3) *
          (1 - castLandingDelta / 450) *
          4
        : 0;
    bobX = Math.round(spot.bobberX + currentDrift);
    bobY = Math.round(spot.bobberY + floatBob + landingSettle);
  }

  // Rod Tip Kinematics (whips back on cast, bends steeply toward active fish fight!)
  let castTipOffsetX = 0;
  let castTipOffsetY = 0;
  if (isCasting) {
    const p = Math.min(1, (now - session.phaseStartAt) / CAST_DURATION_MS);
    if (p < 0.35) {
      // Backswing windup
      const bp = p / 0.35;
      castTipOffsetX = -spot.dirX * 22 * Math.sin(bp * Math.PI * 0.5);
      castTipOffsetY = -14 * Math.sin(bp * Math.PI * 0.5);
    } else {
      // Snap forward whip
      const fp = (p - 0.35) / 0.65;
      castTipOffsetX = spot.dirX * (Math.sin(fp * Math.PI) * 10 - (1 - fp) * 20);
      castTipOffsetY = -Math.sin(fp * Math.PI) * 16;
    }
  }

  const tugShakeX = isReeling
    ? (bobX - spot.bobberX) * 0.32
    : isBiting
      ? Math.sin(tick * 0.06) * 3.0
      : 0;
  const tugShakeY = isBiting
    ? Math.sin(tick * 0.055) * 4.2
    : isReeling
      ? Math.sin(tick * 0.07) * 3.5
      : 0;

  const bendDown = isReeling
    ? 22
    : isBiting
      ? 20
      : isNibblingNow
        ? 5.5
        : isEarlyTwitch
          ? -11
          : isCaught
            ? -8
            : isEscaped
              ? -12 * Math.max(0, 1 - (now - session.phaseStartAt) / 360)
              : Math.sin(tick * 0.003) * 1.1;

  const baseTipX = playerX + spot.dirX * 52 + castTipOffsetX + tugShakeX;
  const baseTipY =
    playerY -
    76 +
    (spot.dirY > 0.35 ? 12 : spot.dirY < -0.35 ? -8 : 0) +
    bendDown +
    castTipOffsetY +
    tugShakeY;

  const tipX = Math.round(baseTipX);
  const tipY = Math.round(baseTipY);

  // 1. Draw Long Tapered Bamboo Rod (curved quadratic flex + cork grip + brass reel + dark nodes)
  const archLift = isReeling ? 30 : isBiting ? 27 : isEarlyTwitch ? 8 : 12;
  const rodCtrlX = (handX + tipX) / 2 + (isReeling ? tugShakeX * 0.35 : 0);
  const rodCtrlY = (handY + tipY) / 2 - archLift;
  const rodSteps = 38;
  for (let i = 0; i <= rodSteps; i++) {
    const t = i / rodSteps;
    const inv = 1 - t;
    const rx = Math.round(
      inv * inv * handX + 2 * inv * t * rodCtrlX + t * t * tipX
    );
    const ry = Math.round(
      inv * inv * handY + 2 * inv * t * rodCtrlY + t * t * tipY
    );
    // Dark outline
    ctx.fillStyle = '#2A1A0B';
    const outlineSize = t < 0.25 ? 4 : t < 0.72 ? 3 : 2;
    ctx.fillRect(rx - 1, ry - 1, outlineSize, outlineSize);
    // Tapered shaft color
    const isNode = i > 7 && i % 8 === 0;
    ctx.fillStyle =
      t < 0.22
        ? '#92400E'
        : isNode
          ? '#713F12'
          : t > 0.75
            ? '#FEF08A'
            : '#EAB308';
    ctx.fillRect(rx, ry, t < 0.25 ? 2 : 1.5, t < 0.25 ? 2 : 1.5);
  }
  // Small brass reel near cork grip
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(handX - 2, handY + 1, 5, 5);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(handX - 1, handY + 2, 3, 3);

  // 2. Underwater Fish Shadow (swims in organically from deep water, circles curiously, nibbles & darts away!)
  const showShadow =
    (isShadowReady ||
      session.phase === 'nibbling' ||
      isBiting ||
      isReeling ||
      isEscaped) &&
    session.species;

  if (showShadow && session.species) {
    const dims = getShadowDims(session.species.shadowSize);
    const isRare = session.species.rarity === 'rare';
    const baseOutward = Math.atan2(spot.dirY, spot.dirX) + session.shadowAngleOffset;

    let swimInFactor = 1;
    if (isShadowReady) {
      const elapsedReady = Math.max(0, now - session.shadowAt);
      swimInFactor = Math.min(1, elapsedReady / 1350);
    }

    const orbitWobble =
      isShadowReady || session.phase === 'nibbling'
        ? Math.sin(tick * 0.0021) * 0.36
        : 0;
    const waterOutwardAng = baseOutward + orbitWobble;

    let mouthGap =
      11 + Math.sin(tick * 0.0032) * 2.5 + (1 - swimInFactor) * 44;
    let alphaScale = Math.min(1, 0.25 + swimInFactor * 0.75);

    if (isNibblingNow) {
      const p = nibbleDelta / 380;
      mouthGap = 11 * (1 - Math.sin(p * Math.PI) * 0.94);
    } else if (isBiting || isReeling) {
      mouthGap = 0.5 + Math.sin(tick * 0.03) * 1.2;
    } else if (isEscaped) {
      const ep = Math.min(1, (now - session.phaseStartAt) / 720);
      mouthGap = 6 + ep * 78;
      alphaScale = Math.max(0, 1 - ep);
    }

    if (alphaScale > 0.02) {
      const centerDist = dims.mouthX + mouthGap;
      const sx = isReeling
        ? bobX + Math.cos(waterOutwardAng) * dims.mouthX * 0.6
        : bobX + Math.cos(waterOutwardAng) * centerDist;
      const sy = isReeling
        ? bobY + 3 + Math.sin(waterOutwardAng) * dims.mouthX * 0.6
        : bobY + Math.sin(waterOutwardAng) * centerDist + 3;

      // Face toward bobber normally; flip outward away from shore when escaping!
      const rawFaceAng = isEscaped
        ? Math.atan2(sy - (bobY + 1), sx - bobX)
        : Math.atan2(bobY + 1 - sy, bobX - sx);
      const sCurveYaw =
        swimInFactor < 1
          ? Math.sin(tick * 0.015) * 0.18 * (1 - swimInFactor)
          : 0;

      const wagSpeed = isEscaped
        ? 0.065
        : isReeling
          ? 0.055
          : isBiting
            ? 0.045
            : isNibblingNow
              ? 0.032
              : 0.012;
      const wagAmp = isEscaped
        ? 4.0
        : isReeling
          ? 3.6
          : isBiting
            ? 3.2
            : isNibblingNow
              ? 2.4
              : 1.8;
      const tailWag = Math.sin(tick * wagSpeed) * wagAmp;
      const finFlutter = Math.sin(tick * wagSpeed * 0.8 + 0.6) * 1.2;
      const mouthOpen = isNibblingNow
        ? Math.sin((nibbleDelta / 380) * Math.PI) * 1.4
        : isBiting || isReeling
          ? 1.3
          : 0;

      ctx.save();
      ctx.globalAlpha = alphaScale;
      ctx.translate(sx, sy);
      ctx.rotate(rawFaceAng + sCurveYaw);
      drawGracefulFishShadow(ctx, dims, tailWag, finFlutter, mouthOpen, isRare);
      ctx.restore();
    }
  }

  // 3. Draw Dynamic Water Rings, Rising Bubbles & Resting Ripple
  for (const r of session.rings) {
    const p = r.life / r.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - p);
    ctx.strokeStyle = r.color;
    ctx.lineWidth = r.lineWidth * (1 - p * 0.45);
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  for (const b of session.bubbles) {
    const p = b.life / b.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, (1 - p) * 0.85);
    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (!isCasting && !isCaught && !isEscaped && !isReeling) {
    if (isBiting) {
      const p = (tick % 360) / 360;
      const rad = 7 + p * 21;
      ctx.save();
      ctx.strokeStyle = `rgba(254, 240, 138, ${(1 - p) * 0.92})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(bobX, bobY + 2, rad, rad * 0.46, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      const idleRip = 6.5 + Math.sin(tick * 0.005) * 1.8;
      ctx.save();
      ctx.strokeStyle = 'rgba(224, 247, 255, 0.5)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(bobX, bobY + 2, idleRip, idleRip * 0.44, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 4. Draw 2.5D Water Splash Droplets
  for (const d of session.droplets) {
    const p = d.life / d.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - p);
    ctx.fillStyle = d.color;
    ctx.fillRect(
      Math.round(d.x - d.size / 2),
      Math.round(d.y - d.z - d.size / 2),
      Math.max(1.5, d.size),
      Math.max(1.5, d.size)
    );
    ctx.restore();
  }

  // 5. Fishing Line, Bobber, Bite "!" Exclamation, Escape Recoil, or Leaping Caught Fish
  if (isCaught && session.species) {
    const p = Math.min(1, (now - session.phaseStartAt) / 620);
    const startX = session.fishFightX || spot.bobberX;
    const startY = session.fishFightY || spot.bobberY;
    const jumpArc = Math.sin(p * Math.PI) * 48;
    const fx = Math.round(startX + (playerX - startX) * p * 0.52);
    const fy = Math.round(startY - 12 - p * 44 - jumpArc);

    ctx.strokeStyle = 'rgba(248, 250, 252, 0.9)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(fx, fy);
    ctx.stroke();

    const fishSprite = getFishSpriteCanvas(session.species.id);
    const wriggleRot = p < 1 ? Math.sin(now * 0.04) * 0.28 : Math.sin(now * 0.012) * 0.08;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(fx, fy);
    ctx.rotate(wriggleRot);
    ctx.drawImage(
      fishSprite,
      Math.round(-fishSprite.width / 2),
      Math.round(-fishSprite.height / 2)
    );
    ctx.restore();

    // Clean un-pilled crisp catch banner above the fish
    ctx.save();
    const labelY = Math.round(fy - fishSprite.height / 2 - 16);
    ctx.font = '700 11px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const text = session.perfectHook
      ? `Giật chuẩn! +1 ${session.species.name}`
      : `+1 ${session.species.name}`;
    const textW = ctx.measureText(text).width + 16;
    ctx.fillStyle =
      session.species.rarity === 'rare'
        ? '#B45309'
        : session.species.rarity === 'medium'
          ? '#0369A1'
          : '#047857';
    ctx.fillRect(Math.round(fx - textW / 2), labelY - 10, Math.round(textW), 20);
    ctx.strokeStyle =
      session.species.rarity === 'rare' ? '#FDE047' : '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(Math.round(fx - textW / 2), labelY - 10, Math.round(textW), 20);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(text, fx, labelY + 0.5);
    ctx.restore();
  } else if (isEscaped) {
    // Snapped slack line whipping back upward in the air
    const ep = Math.min(1, (now - session.phaseStartAt) / 420);
    if (ep < 1) {
      const snapEndX = Math.round(tipX + (spot.bobberX - tipX) * (1 - ep) * 0.45);
      const snapEndY = Math.round(
        tipY + 18 + Math.sin(ep * Math.PI) * 14
      );
      ctx.save();
      ctx.globalAlpha = 1 - ep;
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.quadraticCurveTo(
        tipX + spot.dirX * 14,
        tipY + 8 - Math.sin(ep * Math.PI * 2) * 10,
        snapEndX,
        snapEndY
      );
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // Taut vibrating line when biting/reeling; gentle wind-swayed catenary sag while waiting
    ctx.strokeStyle =
      isBiting || isReeling
        ? 'rgba(254, 240, 138, 0.96)'
        : 'rgba(248, 250, 252, 0.86)';
    ctx.lineWidth = isBiting || isReeling ? 1.55 : 1.1;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    if (isBiting || isReeling) {
      ctx.lineTo(bobX, bobY - 3);
    } else {
      const midX = (tipX + bobX) / 2 + Math.sin(tick * 0.0028) * 2.5;
      const midY = (tipY + bobY) / 2 + (isEarlyTwitch ? 2 : 9);
      ctx.quadraticCurveTo(midX, midY, bobX, bobY - 3);
    }
    ctx.stroke();

    // Bobber with realistic depth immersion & nibble tilt
    const sinkOffset = isReeling
      ? 4
      : isBiting
        ? 4
        : isNibblingNow
          ? 2
          : isEarlyTwitch
            ? -2
            : 0;
    const tiltRad = isNibblingNow
      ? Math.sin((nibbleDelta / 380) * Math.PI) * 0.28 * (spot.dirX >= 0 ? 1 : -1)
      : isBiting
        ? Math.sin(tick * 0.05) * 0.35
        : 0;

    ctx.save();
    ctx.translate(bobX, bobY + sinkOffset);
    ctx.rotate(tiltRad);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-3, -5, 6, Math.max(4, 8 - sinkOffset));
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(-2, -4, 4, 3);
    if (!isBiting && !isReeling) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-2, -1, 4, 3);
    }
    ctx.restore();

    // Crisp "!" visual alert right above the bobber when fish bites!
    if (isBiting) {
      const bounce = Math.abs(Math.sin(tick * 0.015)) * 4;
      const ax = bobX;
      const ay = bobY - 22 - bounce;
      ctx.save();
      ctx.fillStyle = session.species?.rarity === 'rare' ? '#F59E0B' : '#EF4444';
      ctx.fillRect(ax - 7, ay - 11, 14, 18);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(ax - 7, ay - 11, 14, 18);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 13px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', ax, ay - 1.5);
      ctx.restore();
    }
  }
  void view;
}
