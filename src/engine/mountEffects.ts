import {
  AvatarConfig,
  BASE2_CENTER_X,
  BASE2_TOP_PAD,
  CharacterAction,
  MountId,
} from '../types/avatar';
import {
  drawCuuKiemHoangKimCluster,
  getMountMotionMetrics,
  isMountVisibleForAction,
} from './mountRenderer';

interface MountParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  kind:
    | 'flame'
    | 'smoke'
    | 'cyan_spark'
    | 'skate_streak'
    | 'dandelion_seed'
    | 'pollen'
    | 'wind_streak'
    | 'sakura_petal'
    | 'pink_sparkle'
    | 'gold_spark'
    | 'gold_streak'
    | 'crystal_petal'
    | 'crystal_star'
    | 'crystal_shard'
    | 'lunar_star'
    | 'lunar_cloud';
  size: number;
}

export interface MountVfxController {
  particles: MountParticle[];
  emitAccumMs: number;
  lastX: number;
  lastY: number;
  initialized: boolean;
  swordFan: number;
  swordTravelDist: number;
  swordBurst: number;
  swordIdleSettleMs: number;
}

export function createMountVfxController(): MountVfxController {
  return {
    particles: [],
    emitAccumMs: 0,
    lastX: 0,
    lastY: 0,
    initialized: false,
    swordFan: 1,
    swordTravelDist: 0,
    swordBurst: 0,
    swordIdleSettleMs: 0,
  };
}

const SWORD_IDLE_CYCLE_TOTAL_MS = 4450;

function computeSwordIdleCycleState(cycleMs: number): {
  fan: number;
  burst: number;
} {
  const t = ((cycleMs % SWORD_IDLE_CYCLE_TOTAL_MS) + SWORD_IDLE_CYCLE_TOTAL_MS) % SWORD_IDLE_CYCLE_TOTAL_MS;
  if (t < 3000) {
    return { fan: 1, burst: 0 };
  }
  if (t < 3460) {
    // Smoothly gather all 7 swords inward
    const p = (t - 3000) / 460;
    const ease = p * p * (3 - 2 * p);
    return {
      fan: Math.max(0, 1 - ease),
      burst: 0.08 * ease,
    };
  }
  if (t < 3640) {
    // Brief concentrated charge pause before explosive burst
    const p = (t - 3460) / 180;
    return {
      fan: 0,
      burst: 0.12 + 0.24 * p,
    };
  }
  if (t < 3880) {
    // Fast explosive snap-open + intense flash
    const p = (t - 3640) / 240;
    const snapFan = 1 - Math.pow(1 - p, 3.2);
    const burst = Math.max(0, 1 - (t - 3640) / 780);
    return {
      fan: Math.min(1.04, snapFan),
      burst,
    };
  }
  // Smooth flash fade-out after burst
  return {
    fan: 1,
    burst: Math.max(0, 1 - (t - 3640) / 780),
  };
}

export interface MountWorldTransform {
  offsetX: number;
  offsetY: number;
}

/**
 * Pure crisp integer world offset (zero cache bloat).
 * - Bánh Xe Patin: completely steady when standing still; crisp integer carving during walk.
 * - Ván Phản Lực: gentle integer left-right hover glide when idle; steady forward cruise when moving.
 * - Bồ Công Anh: dreamy breeze micro-drift when floating idle.
 * - Thất Kiếm Hoàng Kim: serene aerial sword-hover drift when idle.
 */
export function getMountWorldTransform(
  mountId: MountId | undefined,
  action: CharacterAction,
  tick: number,
  liftYOffset = 0
): MountWorldTransform {
  if (!isMountVisibleForAction(mountId, action) || liftYOffset > 1.5) {
    return { offsetX: 0, offsetY: 0 };
  }

  if (mountId === 'jet_hoverboard' && action === 'idle') {
    const ang = ((tick % 2000) / 2000) * Math.PI * 2;
    return {
      offsetX: Math.round(Math.sin(ang) * 4),
      offsetY: 0,
    };
  }

  if (mountId === 'dandelion_mount' && action === 'idle') {
    const ang = ((tick % 2400) / 2400) * Math.PI * 2;
    return {
      offsetX: Math.round(Math.sin(ang) * 2),
      offsetY: 0,
    };
  }

  if (mountId === 'spring_broom' && action === 'idle') {
    const ang = ((tick % 2200) / 2200) * Math.PI * 2;
    return {
      offsetX: Math.round(Math.sin(ang) * 2),
      offsetY: 0,
    };
  }

  if (mountId === 'lung_nguyet_toa' && action === 'idle') {
    const ang = ((tick % 2400) / 2400) * Math.PI * 2;
    return {
      offsetX: Math.round(Math.sin(ang) * 2),
      offsetY: 0,
    };
  }

  if (mountId === 'cuu_kiem_hoang_kim' && action === 'idle') {
    const ang = ((tick % 2400) / 2400) * Math.PI * 2;
    return {
      offsetX: Math.round(Math.sin(ang) * 1.5),
      offsetY: 0,
    };
  }

  return { offsetX: 0, offsetY: 0 };
}

/**
 * Authentic forward-leaning flight tilt ("nhoài người") when gliding/soaring on airborne mounts.
 */
export function getMountFlightLeanAngle(
  mountId: MountId | undefined,
  action: CharacterAction,
  dirX: number,
  tick: number
): number {
  if (
    (mountId !== 'dandelion_mount' &&
      mountId !== 'spring_broom' &&
      mountId !== 'lung_nguyet_toa' &&
      mountId !== 'cuu_kiem_hoang_kim') ||
    !isMountVisibleForAction(mountId, action)
  ) {
    return 0;
  }
  if (mountId === 'cuu_kiem_hoang_kim') {
    if (action === 'walk' || action === 'serve_cloche') {
      const wave = Math.sin(tick * 0.011) * 0.014;
      if (dirX > 0.15) return 0.16 + wave;
      if (dirX < -0.15) return -0.16 + wave;
      return 0.08 + Math.sin(tick * 0.008) * 0.016;
    }
    if (action === 'idle') {
      return Math.sin(((tick % 2400) / 2400) * Math.PI * 2) * 0.025;
    }
    return 0;
  }
  if (mountId === 'spring_broom' || mountId === 'lung_nguyet_toa') {
    if (action === 'walk' || action === 'serve_cloche') {
      const wave = Math.sin(tick * 0.01) * 0.015;
      if (dirX > 0.15) return 0.14 + wave;
      if (dirX < -0.15) return -0.14 + wave;
      return 0.09 + Math.sin(tick * 0.008) * 0.018;
    }
    if (action === 'idle') {
      return Math.sin(((tick % 2400) / 2400) * Math.PI * 2) * 0.035;
    }
    return 0;
  }
  if (action === 'walk' || action === 'serve_cloche') {
    const wave = Math.sin(tick * 0.011) * 0.018;
    if (dirX > 0.15) return 0.21 + wave;
    if (dirX < -0.15) return -0.21 + wave;
    return 0.13 + Math.sin(tick * 0.009) * 0.02;
  }
  if (action === 'idle') {
    return Math.sin(((tick % 2200) / 2200) * Math.PI * 2) * 0.045;
  }
  return 0;
}

export function updateMountVfxController(
  ctrl: MountVfxController,
  dt: number,
  mountId: MountId | undefined,
  action: CharacterAction,
  playerX: number,
  playerY: number,
  dirX: number,
  dirY: number,
  tick: number,
  liftYOffset = 0
): void {
  // Update existing particles first
  for (let i = ctrl.particles.length - 1; i >= 0; i--) {
    const p = ctrl.particles[i];
    p.life += dt;
    if (p.life >= p.maxLife) {
      ctrl.particles.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'smoke') {
      p.vy -= 14 * dt; // gently rise as exhaust cools
      p.vx *= 1 - 1.8 * dt;
    } else if (p.kind === 'flame') {
      p.vx *= 1 - 2.4 * dt;
      p.vy *= 1 - 2.0 * dt;
    } else if (p.kind === 'dandelion_seed') {
      p.x += Math.sin(p.life * 6 + p.size) * 10 * dt;
      p.vy += Math.cos(p.life * 4) * 5 * dt;
    } else if (p.kind === 'pollen') {
      p.vy -= 6 * dt;
      p.x += Math.sin(p.life * 8) * 7 * dt;
    } else if (p.kind === 'sakura_petal') {
      p.x += Math.sin(p.life * 6.5 + p.size) * 14 * dt;
      p.vy += Math.cos(p.life * 4.5) * 6 * dt;
    } else if (p.kind === 'pink_sparkle') {
      p.vy -= 5 * dt;
    } else if (p.kind === 'gold_spark') {
      p.vy -= 10 * dt;
      p.vx *= 1 - 1.6 * dt;
    } else if (p.kind === 'gold_streak') {
      p.vx *= 1 - 2.2 * dt;
    } else if (p.kind === 'lunar_star') {
      p.vy -= 8 * dt;
      p.x += Math.sin(p.life * 6 + p.size) * 7 * dt;
    } else if (p.kind === 'lunar_cloud') {
      p.vx *= 1 - 1.4 * dt;
      p.vy -= 4 * dt;
    }
  }

  // Decay sword burst/fan cleanly if mount hidden or unequipped
  if (!isMountVisibleForAction(mountId, action) || liftYOffset > 1.5) {
    ctrl.initialized = false;
    ctrl.swordBurst = Math.max(0, ctrl.swordBurst - dt * 3.5);
    return;
  }

  const isMoving = action === 'walk' || action === 'serve_cloche';
  if (!ctrl.initialized) {
    ctrl.lastX = playerX;
    ctrl.lastY = playerY;
    ctrl.initialized = true;
  }

  const moveDist = Math.hypot(playerX - ctrl.lastX, playerY - ctrl.lastY);
  ctrl.lastX = playerX;
  ctrl.lastY = playerY;

  const metrics = getMountMotionMetrics(mountId, action, tick);
  const mt = getMountWorldTransform(mountId, action, tick, liftYOffset);
  const emitterX = playerX + mt.offsetX;
  const emitterY = playerY + mt.offsetY;
  ctrl.emitAccumMs += dt * 1000;

  if (mountId === 'roller_skates') {
    if (isMoving && ctrl.emitAccumMs >= 36 && ctrl.particles.length < 44) {
      ctrl.emitAccumMs = 0;
      const backX = -dirX;
      const backY = -dirY;
      // Dual crisp skate glide streaks trailing left & right wider wheels
      for (const side of [-7, 7]) {
        ctrl.particles.push({
          x: emitterX + side + backX * 4,
          y: emitterY - 1 + backY * 2,
          vx: backX * 8,
          vy: backY * 4,
          life: 0,
          maxLife: 0.34,
          kind: 'skate_streak',
          size: 2,
        });
      }
      if (Math.floor(tick / 70) % 3 === 0) {
        ctrl.particles.push({
          x: emitterX + Math.sin(tick * 0.03) * 8,
          y: emitterY - 2,
          vx: backX * 20,
          vy: -12 + backY * 8,
          life: 0,
          maxLife: 0.28,
          kind: 'cyan_spark',
          size: 1,
        });
      }
    }
    return;
  }

  if (mountId === 'dandelion_mount') {
    const interval = isMoving ? 42 : 120;
    if (ctrl.emitAccumMs >= interval && ctrl.particles.length < 52) {
      ctrl.emitAccumMs = 0;
      const len = Math.hypot(dirX, dirY) || 1;
      const bx = -(dirX / len);
      const by = -(dirY / len);
      const jitter = Math.sin(tick * 0.037);
      const puffX = emitterX + 24 + jitter * 5;
      const puffY = emitterY - 90 - metrics.boardLiftPx * 0.45 + Math.cos(tick * 0.023) * 4;

      // Floating dandelion parachute seeds released from the fluffy sphere
      ctrl.particles.push({
        x: puffX,
        y: puffY,
        vx: isMoving ? bx * (26 + moveDist * 1.4) + jitter * 12 : -8 + jitter * 14,
        vy: isMoving ? by * 16 + 8 : 9 + Math.abs(jitter) * 6,
        life: 0,
        maxLife: isMoving ? 0.95 : 1.25,
        kind: 'dandelion_seed',
        size: Math.floor(tick / 90) % 2 === 0 ? 2 : 1,
      });

      // Warm golden pollen motes drifting around character & stem
      if (isMoving || Math.floor(tick / 120) % 2 === 0) {
        ctrl.particles.push({
          x: emitterX + 8 + Math.sin(tick * 0.06) * 20,
          y: emitterY - 56 - Math.abs(jitter) * 26,
          vx: isMoving ? bx * 18 + jitter * 6 : jitter * 6,
          vy: -6 + by * 8,
          life: 0,
          maxLife: 0.72,
          kind: 'pollen',
          size: 1,
        });
      }

      // Crisp breeze speed streaks when soaring rapidly
      if (isMoving) {
        ctrl.particles.push({
          x: emitterX + bx * 10 + jitter * 12,
          y: emitterY - 40 - Math.abs(Math.cos(tick * 0.04)) * 42,
          vx: bx * 48,
          vy: by * 24,
          life: 0,
          maxLife: 0.28,
          kind: 'wind_streak',
          size: 5,
        });
      }
    }
    return;
  }

  if (mountId === 'spring_broom') {
    const interval = isMoving ? 40 : 105;
    if (ctrl.emitAccumMs >= interval && ctrl.particles.length < 56) {
      ctrl.emitAccumMs = 0;
      const len = Math.hypot(dirX, dirY) || 1;
      const bx = -(dirX / len);
      const by = -(dirY / len);
      const jitter = Math.sin(tick * 0.041);
      const broomY = emitterY - metrics.boardLiftPx - 16;

      // Floating sakura cherry blossom petals drifting from wide spiral crook & broom tail
      ctrl.particles.push({
        x: emitterX + (Math.floor(tick / 80) % 2 === 0 ? -42 : 40) + jitter * 8,
        y: broomY - 6 + Math.cos(tick * 0.029) * 12,
        vx: isMoving ? bx * (24 + moveDist * 1.3) + jitter * 10 : -7 + jitter * 12,
        vy: isMoving ? by * 14 + 11 : 12 + Math.abs(jitter) * 5,
        life: 0,
        maxLife: isMoving ? 0.9 : 1.2,
        kind: 'sakura_petal',
        size: Math.floor(tick / 90) % 2 === 0 ? 2 : 1,
      });

      // Glowing lavender-pink spring sparkles matching reference art
      if (isMoving || Math.floor(tick / 110) % 2 === 0) {
        ctrl.particles.push({
          x: emitterX + Math.sin(tick * 0.057) * 44,
          y: broomY - Math.abs(jitter) * 24,
          vx: isMoving ? bx * 16 : jitter * 5,
          vy: -7 + by * 6,
          life: 0,
          maxLife: 0.65,
          kind: 'pink_sparkle',
          size: 2,
        });
      }

      if (isMoving) {
        ctrl.particles.push({
          x: emitterX + bx * 12 + jitter * 14,
          y: broomY - Math.cos(tick * 0.03) * 18,
          vx: bx * 46,
          vy: by * 22,
          life: 0,
          maxLife: 0.26,
          kind: 'wind_streak',
          size: 5,
        });
      }
    }
    return;
  }

  if (mountId === 'jet_hoverboard') {
    const boardGroundY = emitterY - metrics.boardLiftPx + 2;
    const interval = isMoving ? 24 : 58;
    if (ctrl.emitAccumMs >= interval && ctrl.particles.length < 64) {
      ctrl.emitAccumMs = 0;
      const len = Math.hypot(dirX, dirY) || 1;
      const bx = -(dirX / len);
      const by = -(dirY / len);
      const jitter = Math.sin(tick * 0.043);

      // Twin rear jet flame + smoke bursts
      const emitterOffsets = isMoving
        ? [bx * 10 - 6, bx * 10 + 6]
        : [-11, 11];

      for (const ex of emitterOffsets) {
        // Fiery jet ember
        ctrl.particles.push({
          x: emitterX + ex + jitter * 1.5,
          y: boardGroundY + (isMoving ? by * 4 : 1),
          vx: isMoving ? bx * (38 + moveDist * 2) + jitter * 8 : jitter * 6,
          vy: isMoving ? by * 24 + 8 : 16,
          life: 0,
          maxLife: isMoving ? 0.26 : 0.22,
          kind: 'flame',
          size: isMoving ? 3 : 2,
        });

        // Soft billowing pixel smoke puff
        if (isMoving || Math.floor(tick / 60) % 2 === 0) {
          ctrl.particles.push({
            x: emitterX + ex + bx * 4 - jitter * 1.5,
            y: boardGroundY + 2 + by * 3,
            vx: isMoving ? bx * 26 + jitter * 10 : jitter * 9,
            vy: isMoving ? by * 14 - 4 : -6,
            life: 0,
            maxLife: isMoving ? 0.52 : 0.45,
            kind: 'smoke',
            size: isMoving ? 4 : 3,
          });
        }
      }

      // Flashing cyan neon energy sparks from the 4 hover turbines
      if (isMoving || Math.floor(tick / 90) % 2 === 0) {
        const sideSign = Math.floor(tick / 45) % 2 === 0 ? -1 : 1;
        ctrl.particles.push({
          x: emitterX + sideSign * (18 + Math.abs(jitter) * 4),
          y: boardGroundY - 1,
          vx: isMoving ? bx * 34 : sideSign * 6,
          vy: isMoving ? by * 18 - 6 : -8,
          life: 0,
          maxLife: 0.32,
          kind: 'cyan_spark',
          size: 2,
        });
      }
    }
    return;
  }

  if (mountId === 'cuu_kiem_hoang_kim') {
    const isActuallyMoving = isMoving || moveDist > 0.45;
    const backY = emitterY + metrics.bodyYOffset - 40;

    if (isActuallyMoving) {
      ctrl.swordIdleSettleMs = 0;
      ctrl.swordFan = Math.min(1, ctrl.swordFan + dt * 7);
      ctrl.swordBurst = Math.max(0, ctrl.swordBurst - dt * 3.2);
    } else {
      const prevIdleMs = ctrl.swordIdleSettleMs;
      let nextIdleMs = prevIdleMs + dt * 1000;

      // Trigger radial golden burst sparks right when the 7 swords snap open at 3.64s!
      if (prevIdleMs < 3640 && nextIdleMs >= 3640 && ctrl.particles.length < 72) {
        const burstAnglesDeg = [0, 48, -48, 94, -94, 138, -138];
        for (let i = 0; i < burstAnglesDeg.length; i++) {
          const rad = ((burstAnglesDeg[i] - 90) * Math.PI) / 180;
          const cosA = Math.cos(rad);
          const sinA = Math.sin(rad);
          ctrl.particles.push({
            x: emitterX + cosA * 18,
            y: backY + sinA * 18,
            vx: cosA * 74,
            vy: sinA * 74,
            life: 0,
            maxLife: 0.34,
            kind: 'gold_streak',
            size: 6,
          });
          ctrl.particles.push({
            x: emitterX + cosA * 24,
            y: backY + sinA * 24,
            vx: cosA * 48,
            vy: sinA * 48 - 6,
            life: 0,
            maxLife: 0.48,
            kind: 'gold_spark',
            size: 3,
          });
        }
      }

      if (nextIdleMs >= SWORD_IDLE_CYCLE_TOTAL_MS) {
        nextIdleMs = nextIdleMs % SWORD_IDLE_CYCLE_TOTAL_MS;
      }
      ctrl.swordIdleSettleMs = nextIdleMs;
      const cycle = computeSwordIdleCycleState(nextIdleMs);
      ctrl.swordFan = cycle.fan;
      ctrl.swordBurst = cycle.burst;
    }

    const interval = isActuallyMoving ? 36 : 95;
    if (ctrl.emitAccumMs >= interval && ctrl.particles.length < 64) {
      ctrl.emitAccumMs = 0;
      const len = Math.hypot(dirX, dirY) || 1;
      const bx = -(dirX / len);
      const by = -(dirY / len);
      const jitter = Math.sin(tick * 0.047);

      ctrl.particles.push({
        x: emitterX + jitter * 38 * Math.max(0.25, ctrl.swordFan),
        y: backY + Math.cos(tick * 0.037) * 32 * Math.max(0.25, ctrl.swordFan),
        vx: isActuallyMoving ? bx * (30 + moveDist * 1.4) + jitter * 8 : jitter * 6,
        vy: isActuallyMoving ? by * 16 - 4 : -8,
        life: 0,
        maxLife: isActuallyMoving ? 0.5 : 0.72,
        kind: 'gold_spark',
        size: 2,
      });

      if (isActuallyMoving) {
        ctrl.particles.push({
          x: emitterX + bx * 12 + jitter * 20,
          y: backY + Math.cos(tick * 0.05) * 24,
          vx: bx * 64,
          vy: by * 28,
          life: 0,
          maxLife: 0.25,
          kind: 'gold_streak',
          size: 6,
        });
      }
    }
    return;
  }

  if (mountId === 'crystal_flower') {
    const isActuallyMoving = isMoving || moveDist > 0.45;
    const interval = isActuallyMoving ? 34 : 85;
    if (ctrl.emitAccumMs >= interval && ctrl.particles.length < 86) {
      ctrl.emitAccumMs = 0;
      const len = Math.hypot(dirX, dirY) || 1;
      const bx = -(dirX / len);
      const by = -(dirY / len);
      const jitter = Math.sin(tick * 0.043);
      const canopyCenterY = emitterY + metrics.bodyYOffset - 78;

      ctrl.particles.push({
        x: emitterX + jitter * 56,
        y: canopyCenterY + Math.cos(tick * 0.031) * 58,
        vx: isActuallyMoving ? bx * (26 + moveDist * 1.1) + jitter * 6 : jitter * 6,
        vy: isActuallyMoving ? by * 12 - 6 : -11,
        life: 0,
        maxLife: isActuallyMoving ? 0.72 : 1.05,
        kind: Math.floor(tick / 110) % 3 === 0 ? 'crystal_shard' : 'crystal_star',
        size: Math.floor(tick / 160) % 2 === 0 ? 3 : 2,
      });

      if (Math.floor(tick / 110) % 2 === 0 || isActuallyMoving) {
        ctrl.particles.push({
          x: emitterX + Math.cos(tick * 0.05) * 52,
          y: emitterY + metrics.bodyYOffset - 42 + jitter * 44,
          vx: isActuallyMoving ? bx * 32 - 6 : -8 + jitter * 7,
          vy: 15,
          life: 0,
          maxLife: 0.98,
          kind: 'crystal_petal',
          size: 2,
        });
      }

      if (isActuallyMoving) {
        ctrl.particles.push({
          x: emitterX + bx * 14 + jitter * 36,
          y: canopyCenterY + Math.cos(tick * 0.05) * 44,
          vx: bx * 58,
          vy: by * 24,
          life: 0,
          maxLife: 0.28,
          kind: 'wind_streak',
          size: 7,
        });
      }
    }
  } else if (mountId === 'lung_nguyet_toa') {
    const isActuallyMoving = isMoving || moveDist > 0.45;
    const interval = isActuallyMoving ? 34 : 78;
    if (ctrl.emitAccumMs >= interval && ctrl.particles.length < 80) {
      ctrl.emitAccumMs = 0;
      const len = Math.hypot(dirX, dirY) || 1;
      const bx = -(dirX / len);
      const by = -(dirY / len);
      const jitter = Math.sin(tick * 0.045);
      const moonCenterY = emitterY + metrics.bodyYOffset - 54;

      ctrl.particles.push({
        x: emitterX + jitter * 48,
        y: moonCenterY + Math.cos(tick * 0.033) * 44,
        vx: isActuallyMoving ? bx * (26 + moveDist * 1.1) + jitter * 6 : jitter * 6,
        vy: isActuallyMoving ? by * 12 - 5 : -9,
        life: 0,
        maxLife: isActuallyMoving ? 0.68 : 1.05,
        kind: Math.floor(tick / 120) % 2 === 0 ? 'lunar_star' : 'gold_spark',
        size: Math.floor(tick / 150) % 2 === 0 ? 3 : 2,
      });

      if (Math.floor(tick / 140) % 2 === 0 || isActuallyMoving) {
        ctrl.particles.push({
          x: emitterX + (Math.floor(tick / 90) % 2 === 0 ? -34 : 30) + jitter * 12,
          y: emitterY + metrics.bodyYOffset - 10 + Math.cos(tick * 0.04) * 14,
          vx: isActuallyMoving ? bx * 22 - 4 : jitter * 7,
          vy: -4,
          life: 0,
          maxLife: 0.85,
          kind: 'lunar_cloud',
          size: Math.floor(tick / 180) % 2 === 0 ? 4 : 3,
        });
      }

      if (isActuallyMoving) {
        ctrl.particles.push({
          x: emitterX + bx * 14 + jitter * 32,
          y: moonCenterY + Math.cos(tick * 0.05) * 34,
          vx: bx * 54,
          vy: by * 22,
          life: 0,
          maxLife: 0.28,
          kind: 'gold_streak',
          size: 7,
        });
      }
    }
  }
}

export function drawMountGroundVfx(
  ctx: CanvasRenderingContext2D,
  ctrl: MountVfxController,
  config: AvatarConfig,
  playerX: number,
  playerY: number,
  action: CharacterAction,
  tick: number,
  liftYOffset = 0
): void {
  const mountId = config.mountId;
  if (!isMountVisibleForAction(mountId, action) || liftYOffset > 1.5) return;

  const metrics = getMountMotionMetrics(mountId, action, tick);
  const mt = getMountWorldTransform(mountId, action, tick, liftYOffset);

  // 1. World-space ground shadow & hoverboard cyan ground repulsor pools / dandelion ground breeze glow
  if (mountId === 'jet_hoverboard') {
    const px = Math.round(playerX + mt.offsetX);
    const py = Math.round(playerY + 1 + mt.offsetY * 0.25);
    const pulse = (Math.sin((tick / 140) * Math.PI) + 1) * 0.5;
    const flash = Math.floor(tick / 95) % 2 === 0;

    // Ground dark hover shadow
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.fillRect(px - 18, py - 1, 36, 3);
    ctx.fillRect(px - 14, py - 2, 28, 5);

    // 4 glowing cyan hover-pad light rings projected onto the ground!
    const podOffsets = [-20, -10, 10, 20];
    for (let i = 0; i < podOffsets.length; i++) {
      const gx = px + podOffsets[i];
      const gy = py + (i === 0 || i === 3 ? 1 : -1);
      const bright = (i + (flash ? 0 : 1)) % 2 === 0;
      ctx.globalAlpha = 0.35 + pulse * 0.3;
      ctx.fillStyle = bright ? '#22D3EE' : '#06B6D4';
      ctx.fillRect(gx - 4, gy, 8, 2);
      ctx.globalAlpha = 0.55 + pulse * 0.35;
      ctx.fillStyle = bright ? '#E0F2FE' : '#67E8F9';
      ctx.fillRect(gx - 2, gy, 4, 1);
    }
    ctx.restore();
  } else if (mountId === 'dandelion_mount') {
    const px = Math.round(playerX + mt.offsetX);
    const py = Math.round(playerY + 1);
    const pulse = (Math.sin((tick / 260) * Math.PI) + 1) * 0.5;
    ctx.save();
    ctx.globalAlpha = 0.2 + pulse * 0.1;
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(px - 10, py, 20, 2);
    ctx.fillRect(px - 7, py - 1, 14, 3);
    ctx.globalAlpha = 0.25 + pulse * 0.15;
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(px - 14, py + 1, 4, 1);
    ctx.fillRect(px + 10, py, 4, 1);
    ctx.restore();
  } else if (mountId === 'spring_broom') {
    const px = Math.round(playerX + mt.offsetX);
    const py = Math.round(playerY + 1);
    const pulse = (Math.sin((tick / 240) * Math.PI) + 1) * 0.5;
    ctx.save();
    ctx.globalAlpha = 0.22 + pulse * 0.08;
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(px - 20, py, 40, 2);
    ctx.fillRect(px - 14, py - 1, 28, 3);
    ctx.globalAlpha = 0.3 + pulse * 0.15;
    ctx.fillStyle = '#FBCFE8';
    ctx.fillRect(px - 28, py + 1, 4, 1);
    ctx.fillRect(px + 24, py, 4, 1);
    ctx.restore();
  } else if (mountId === 'cuu_kiem_hoang_kim') {
    const px = Math.round(playerX + mt.offsetX);
    const py = Math.round(playerY + 1);
    const pulse = (Math.sin((tick / 240) * Math.PI) + 1) * 0.5;
    ctx.save();
    ctx.globalAlpha = 0.22 + pulse * 0.08;
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(px - 14, py, 28, 2);
    ctx.fillRect(px - 10, py - 1, 20, 3);
    ctx.globalAlpha = 0.45 + pulse * 0.16;
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(px - 20, py + 1, 6, 1);
    ctx.fillRect(px + 14, py + 1, 6, 1);
    ctx.restore();

    // Khi nhân vật quay mặt về trước: 7 kiếm nằm SAU lưng (vẽ trước nhân vật).
    // Khi quay lưng lại (view === 'back'): 7 kiếm nằm SAU lưng = GẦN camera hơn thân người,
    // nên sẽ được vẽ đè lên lưng ở drawPremiumAvatarEffects -> drawMountBackViewEffects.
    if (config.view !== 'back') {
      const clusterX = Math.round(playerX + mt.offsetX);
      const clusterY = Math.round(playerY + mt.offsetY + metrics.bodyYOffset - 40);
      const dirGuess =
        ctrl.particles.length > 0 && Math.abs(ctrl.particles[0].vx) > 4
          ? -Math.sign(ctrl.particles[0].vx)
          : 0;
      const lean = getMountFlightLeanAngle(mountId, action, dirGuess, tick) * 0.55;
      ctx.save();
      if (lean !== 0) {
        const pivotY = Math.round(playerY + mt.offsetY - 36);
        ctx.translate(clusterX, pivotY);
        ctx.rotate(lean);
        ctx.translate(-clusterX, -pivotY);
      }
      drawCuuKiemHoangKimCluster(
        ctx,
        clusterX,
        clusterY,
        ctrl.swordFan,
        1,
        ctrl.swordBurst,
        tick
      );
      ctx.restore();
    }
  } else if (mountId === 'crystal_flower') {
    const px = Math.round(playerX + mt.offsetX);
    const py = Math.round(playerY + 1);
    const pulse = (Math.sin((tick / 280) * Math.PI) + 1) * 0.5;
    ctx.save();
    ctx.globalAlpha = 0.25 + pulse * 0.08;
    ctx.fillStyle = '#1E1B4B';
    ctx.fillRect(px - 34, py, 68, 2);
    ctx.fillRect(px - 24, py - 1, 48, 4);
    ctx.globalAlpha = 0.52 + pulse * 0.24;
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(px - 40, py + 1, 14, 1);
    ctx.fillRect(px + 26, py + 1, 14, 1);
    ctx.fillStyle = '#DDD6FE';
    ctx.fillRect(px - 18, py + 2, 36, 1);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(px - 8, py + 1, 16, 1);
    ctx.restore();
  } else if (mountId === 'lung_nguyet_toa') {
    const px = Math.round(playerX + mt.offsetX);
    const py = Math.round(playerY + 1);
    const pulse = (Math.sin((tick / 260) * Math.PI) + 1) * 0.5;
    ctx.save();
    ctx.globalAlpha = 0.24 + pulse * 0.08;
    ctx.fillStyle = '#064E3B';
    ctx.fillRect(px - 30, py, 60, 2);
    ctx.fillRect(px - 20, py - 1, 40, 4);
    ctx.globalAlpha = 0.5 + pulse * 0.22;
    ctx.fillStyle = '#99F6E4';
    ctx.fillRect(px - 36, py + 1, 12, 1);
    ctx.fillRect(px + 24, py + 1, 12, 1);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(px - 16, py + 2, 32, 1);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(px - 7, py + 1, 14, 1);
    ctx.restore();
  }

  // 2. Render world-space particles
  if (ctrl.particles.length > 0) {
    ctx.save();
    for (const p of ctrl.particles) {
      const t = p.life / p.maxLife;
      const alpha = Math.max(0, 1 - t);
      const rx = Math.round(p.x);
      const ry = Math.round(p.y);

      if (p.kind === 'skate_streak') {
        ctx.globalAlpha = alpha * 0.72;
        ctx.fillStyle = t < 0.35 ? '#FFFFFF' : '#BAE6FD';
        ctx.fillRect(rx - 1, ry, 3, 1);
        ctx.fillStyle = '#F87171';
        ctx.globalAlpha = alpha * 0.35;
        ctx.fillRect(rx, ry + 1, 2, 1);
      } else if (p.kind === 'smoke') {
        const sz = p.size + (t > 0.45 ? 1 : 0);
        ctx.globalAlpha = alpha * 0.58;
        ctx.fillStyle = t < 0.3 ? '#F1F5F9' : t < 0.65 ? '#CBD5E1' : '#64748B';
        ctx.fillRect(rx - Math.floor(sz / 2), ry - Math.floor(sz / 2), sz, sz);
      } else if (p.kind === 'flame') {
        ctx.globalAlpha = alpha * 0.92;
        ctx.fillStyle = t < 0.25 ? '#FFFFFF' : t < 0.55 ? '#FDE047' : t < 0.8 ? '#F97316' : '#EF4444';
        const sz = Math.max(1, Math.round(p.size * (1 - t * 0.4)));
        ctx.fillRect(rx - Math.floor(sz / 2), ry - Math.floor(sz / 2), sz, sz);
      } else if (p.kind === 'cyan_spark') {
        ctx.globalAlpha = alpha * 0.95;
        ctx.fillStyle = t < 0.4 ? '#FFFFFF' : '#22D3EE';
        ctx.fillRect(rx, ry, p.size, 1);
        ctx.fillRect(rx, ry, 1, p.size);
      } else if (p.kind === 'dandelion_seed') {
        ctx.globalAlpha = alpha * 0.92;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(rx - 2, ry - 1, 1, 1);
        ctx.fillRect(rx + 2, ry - 1, 1, 1);
        ctx.fillRect(rx, ry - 2, 1, 1);
        ctx.fillStyle = '#F0F9FF';
        ctx.fillRect(rx - 1, ry, 3, 1);
        ctx.fillStyle = '#FDE047';
        ctx.fillRect(rx, ry + 1, 1, p.size);
      } else if (p.kind === 'pollen') {
        ctx.globalAlpha = alpha * 0.85;
        ctx.fillStyle = t < 0.5 ? '#FEF08A' : '#FFFFFF';
        ctx.fillRect(rx, ry, 2, 2);
      } else if (p.kind === 'wind_streak') {
        ctx.globalAlpha = alpha * 0.68;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(rx - 2, ry, p.size, 1);
        ctx.fillStyle = '#BAE6FD';
        ctx.fillRect(rx, ry + 1, Math.max(2, p.size - 2), 1);
      } else if (p.kind === 'sakura_petal') {
        ctx.globalAlpha = alpha * 0.92;
        ctx.fillStyle = t < 0.5 ? '#FCE7F3' : '#FBCFE8';
        ctx.fillRect(rx, ry, p.size + 1, 1);
        ctx.fillStyle = '#F472B6';
        ctx.fillRect(rx + 1, ry + 1, p.size, 1);
      } else if (p.kind === 'pink_sparkle') {
        ctx.globalAlpha = alpha * 0.9;
        ctx.fillStyle = '#F0ABFC';
        ctx.fillRect(rx - 1, ry, 3, 1);
        ctx.fillRect(rx, ry - 1, 1, 3);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(rx, ry, 1, 1);
      } else if (p.kind === 'gold_spark') {
        ctx.globalAlpha = alpha * 0.95;
        ctx.fillStyle = t < 0.35 ? '#FFFFFF' : '#FDE047';
        ctx.fillRect(rx - p.size, ry, p.size * 2 + 1, 1);
        ctx.fillRect(rx, ry - p.size, 1, p.size * 2 + 1);
      } else if (p.kind === 'gold_streak') {
        ctx.globalAlpha = alpha * 0.78;
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(rx - 2, ry, p.size, 1);
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(rx - 1, ry + 1, Math.max(2, p.size - 2), 1);
      } else if (p.kind === 'crystal_star') {
        ctx.globalAlpha = alpha * 0.96;
        ctx.fillStyle = t < 0.35 ? '#FFFFFF' : t < 0.7 ? '#BAE6FD' : '#DDD6FE';
        ctx.fillRect(rx - p.size, ry, p.size * 2 + 1, 1);
        ctx.fillRect(rx, ry - p.size, 1, p.size * 2 + 1);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(rx, ry, 1, 1);
      } else if (p.kind === 'crystal_shard') {
        ctx.globalAlpha = alpha * 0.9;
        ctx.fillStyle = '#E0F2FE';
        ctx.fillRect(rx, ry - 1, 1, 3);
        ctx.fillRect(rx - 1, ry, 3, 1);
        ctx.fillStyle = '#C4B5FD';
        ctx.fillRect(rx, ry + 1, 1, 1);
      } else if (p.kind === 'crystal_petal') {
        ctx.globalAlpha = alpha * 0.92;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(rx, ry, 2, 1);
        ctx.fillStyle = '#BAE6FD';
        ctx.fillRect(rx + 1, ry + 1, 2, 1);
        ctx.fillStyle = '#DDD6FE';
        ctx.fillRect(rx, ry + 1, 1, 1);
      } else if (p.kind === 'lunar_star') {
        ctx.globalAlpha = alpha * 0.96;
        ctx.fillStyle = t < 0.4 ? '#FFFFFF' : t < 0.75 ? '#A7F3D0' : '#FEF08A';
        ctx.fillRect(rx - p.size, ry, p.size * 2 + 1, 1);
        ctx.fillRect(rx, ry - p.size, 1, p.size * 2 + 1);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(rx, ry, 1, 1);
      } else if (p.kind === 'lunar_cloud') {
        ctx.globalAlpha = alpha * 0.65;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(rx - p.size, ry, p.size * 2, 2);
        ctx.fillStyle = '#ECFDF5';
        ctx.fillRect(rx - p.size + 1, ry - 1, Math.max(2, p.size * 2 - 2), 1);
      }
    }
    ctx.restore();
  }

  // 3. Real-time 60fps jet thruster flame cones & flashing cyan lights directly on the board
  if (mountId === 'jet_hoverboard') {
    const isMoving = action === 'walk' || action === 'serve_cloche';
    const boardCenterX = Math.round(playerX + mt.offsetX);
    const boardY = Math.round(playerY + mt.offsetY - metrics.boardLiftPx);
    const flicker = Math.floor(tick / 45) % 3;
    const flash = Math.floor(tick / 85) % 2 === 0;

    ctx.save();
    // Twin under-board jet fire plumes ("hiệu ứng khói lửa")
    for (const nx of [-11, 8]) {
      const fx = boardCenterX + nx;
      const fy = boardY + 1;
      const len = (isMoving ? 5 : 3) + (flicker === 1 ? 1 : 0);
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(fx, fy, 3, len);
      ctx.fillStyle = '#F97316';
      ctx.fillRect(fx, fy, 3, Math.max(2, len - 1));
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(fx + 1, fy, 1, Math.max(1, len - 1));
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(fx + 1, fy, 1, 1);
    }

    // Flashing blue/cyan energy bursts on the 4 corner repulsor turbines
    const pods = [
      { x: -20, y: -5 + metrics.boardTiltPx },
      { x: 18, y: -5 - metrics.boardTiltPx },
      { x: -23, y: 2 + metrics.boardTiltPx },
      { x: 21, y: 2 - metrics.boardTiltPx },
    ];
    for (let i = 0; i < pods.length; i++) {
      const pd = pods[i];
      const active = (Math.floor(tick / 90) + i) % 2 === 0;
      if (!active) continue;
      const lx = boardCenterX + pd.x;
      const ly = boardY + pd.y;
      ctx.globalAlpha = flash ? 0.95 : 0.72;
      ctx.fillStyle = '#22D3EE';
      ctx.fillRect(lx - 2, ly, 5, 1);
      ctx.fillRect(lx, ly - 1, 1, 3);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(lx, ly, 1, 1);
    }
    ctx.restore();
  }
}

/**
 * Self-contained overlay for UI previews (e.g. AvatarCanvas inside PhoneOverlay),
 * drawing jet flames, rising smoke puffs, and dandelion floating parachute seeds cleanly.
 */
export function drawMountPreviewEffects(
  ctx: CanvasRenderingContext2D,
  config: AvatarConfig,
  originX: number,
  originY: number,
  tick: number,
  scale: number,
  action: CharacterAction
): void {
  const mountId = config.mountId;
  if (!isMountVisibleForAction(mountId, action)) return;

  const metrics = getMountMotionMetrics(mountId, action, tick);
  const mt = getMountWorldTransform(mountId, action, tick);
  const cx = originX + (BASE2_CENTER_X + mt.offsetX) * scale;
  const groundY = originY + (98 + BASE2_TOP_PAD + mt.offsetY) * scale;

  ctx.save();
  if (mountId === 'roller_skates') {
    if (action === 'walk') {
      const step = Math.floor(tick / 90) % 4;
      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = 0.75;
      ctx.fillRect(Math.round(cx - (12 + step * 2) * scale), Math.round(groundY - 2 * scale), Math.round(4 * scale), Math.max(1, Math.round(scale)));
      ctx.fillStyle = '#7DD3FC';
      ctx.globalAlpha = 0.65;
      ctx.fillRect(Math.round(cx - (16 + step * 2) * scale), Math.round(groundY - 1 * scale), Math.round(5 * scale), Math.max(1, Math.round(scale)));
    }
    ctx.restore();
    return;
  }

  if (mountId === 'dandelion_mount') {
    const isMoving = action === 'walk' || action === 'serve_cloche';
    const pxUnit = Math.max(1, Math.round(scale));
    const seedSpecs = [
      { bx: -26, by: -64, driftX: -14, driftY: 20, period: 2200, phase: 0.05 },
      { bx: 30, by: -88, driftX: -18, driftY: 22, period: 2500, phase: 0.34 },
      { bx: -18, by: -42, driftX: -12, driftY: 18, period: 2050, phase: 0.61 },
      { bx: 24, by: -52, driftX: -16, driftY: 24, period: 2350, phase: 0.85 },
    ];
    for (let i = 0; i < seedSpecs.length; i++) {
      const sp = seedSpecs[i];
      const p = (((tick / sp.period) + sp.phase) % 1 + 1) % 1;
      const sx = cx + (sp.bx + sp.driftX * p + Math.sin(p * Math.PI * 3 + i) * 3) * scale;
      const sy = groundY + (sp.by + sp.driftY * p) * scale;
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.9;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.round(sx - 2 * scale), Math.round(sy - scale), pxUnit, pxUnit);
      ctx.fillRect(Math.round(sx + 2 * scale), Math.round(sy - scale), pxUnit, pxUnit);
      ctx.fillRect(Math.round(sx), Math.round(sy - 2 * scale), pxUnit, pxUnit);
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(Math.round(sx - scale), Math.round(sy), Math.round(3 * scale), pxUnit);
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(Math.round(sx), Math.round(sy + scale), pxUnit, Math.round(2 * scale));
    }
    if (isMoving) {
      for (let i = 0; i < 3; i++) {
        const p = (((tick / 420) + i * 0.33) % 1 + 1) % 1;
        const wx = cx + (-10 - p * 28) * scale;
        const wy = groundY + (-22 - i * 18) * scale;
        ctx.globalAlpha = (1 - p) * 0.72;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(Math.round(wx), Math.round(wy), Math.round(7 * scale), pxUnit);
      }
    }
    ctx.restore();
    return;
  }

  if (mountId === 'spring_broom') {
    const isMoving = action === 'walk' || action === 'serve_cloche';
    const pxUnit = Math.max(1, Math.round(scale));
    const petalSpecs = [
      { bx: -42, by: -46, driftX: -10, driftY: 22, period: 2100, phase: 0.08 },
      { bx: 44, by: -36, driftX: -14, driftY: 20, period: 2400, phase: 0.39 },
      { bx: -26, by: -58, driftX: -8, driftY: 24, period: 2250, phase: 0.66 },
      { bx: 32, by: -24, driftX: -12, driftY: 18, period: 1950, phase: 0.91 },
    ];
    for (let i = 0; i < petalSpecs.length; i++) {
      const sp = petalSpecs[i];
      const p = (((tick / sp.period) + sp.phase) % 1 + 1) % 1;
      const sx = cx + (sp.bx + sp.driftX * p + Math.sin(p * Math.PI * 3 + i) * 3) * scale;
      const sy = groundY + (sp.by + sp.driftY * p) * scale;
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.92;
      ctx.fillStyle = '#FCE7F3';
      ctx.fillRect(Math.round(sx), Math.round(sy), Math.round(2 * scale), pxUnit);
      ctx.fillStyle = '#F472B6';
      ctx.fillRect(Math.round(sx + scale), Math.round(sy + scale), pxUnit, pxUnit);
    }
    // Twinkling lavender-pink sparkles around spiral & broom bristles
    const sparkSpots = [
      { x: -38, y: -30, phase: 0 },
      { x: 32, y: -22, phase: 1 },
      { x: -16, y: -48, phase: 2 },
    ];
    for (const sp of sparkSpots) {
      const blink = Math.floor(tick / 240 + sp.phase) % 2 === 0;
      ctx.globalAlpha = blink ? 0.9 : 0.4;
      ctx.fillStyle = '#F0ABFC';
      ctx.fillRect(Math.round(cx + (sp.x - 1) * scale), Math.round(groundY + sp.y * scale), Math.round(3 * scale), pxUnit);
      ctx.fillRect(Math.round(cx + sp.x * scale), Math.round(groundY + (sp.y - 1) * scale), pxUnit, Math.round(3 * scale));
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.round(cx + sp.x * scale), Math.round(groundY + sp.y * scale), pxUnit, pxUnit);
    }
    if (isMoving) {
      for (let i = 0; i < 3; i++) {
        const p = (((tick / 420) + i * 0.33) % 1 + 1) % 1;
        const wx = cx + (-12 - p * 26) * scale;
        const wy = groundY + (-18 - i * 14) * scale;
        ctx.globalAlpha = (1 - p) * 0.72;
        ctx.fillStyle = '#FCE7F3';
        ctx.fillRect(Math.round(wx), Math.round(wy), Math.round(7 * scale), pxUnit);
      }
    }
    ctx.restore();
    return;
  }

  if (mountId === 'jet_hoverboard') {
    const boardY = groundY - metrics.boardLiftPx * scale;
    const flicker = Math.floor(tick / 50) % 3;
    const flash = Math.floor(tick / 95) % 2 === 0;

    // Ground cyan glow pool
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = '#22D3EE';
    ctx.fillRect(
      Math.round(cx - 22 * scale),
      Math.round(groundY),
      Math.round(44 * scale),
      Math.max(1, Math.round(2 * scale))
    );

    // Animated rising pixel smoke puffs
    for (let i = 0; i < 4; i++) {
      const p = (((tick / 760) + i * 0.25) % 1 + 1) % 1;
      const sx = cx + (i % 2 === 0 ? -13 : 11) * scale + Math.sin(p * 6 + i) * 3 * scale;
      const sy = boardY + (4 - p * 12) * scale;
      ctx.globalAlpha = (1 - p) * 0.55;
      ctx.fillStyle = p < 0.4 ? '#F1F5F9' : '#94A3B8';
      const sz = Math.round((2 + p * 2) * scale);
      ctx.fillRect(Math.round(sx), Math.round(sy), sz, sz);
    }

    // Twin fiery jet exhaust plumes
    for (const nx of [-11, 8]) {
      const fx = Math.round(cx + nx * scale);
      const fy = Math.round(boardY + 1 * scale);
      const len = 3 + (flicker === 1 ? 2 : flicker === 2 ? 1 : 0);
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(fx, fy, Math.round(3 * scale), Math.round(len * scale));
      ctx.fillStyle = '#F97316';
      ctx.fillRect(fx, fy, Math.round(3 * scale), Math.round(Math.max(1, len - 1) * scale));
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(fx + Math.round(scale), fy, Math.round(scale), Math.round(Math.max(1, len - 1) * scale));
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(fx + Math.round(scale), fy, Math.round(scale), Math.round(scale));
    }

    if (flash) {
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#A5F3FC';
      ctx.fillRect(Math.round(cx - 23 * scale), Math.round(boardY - 4 * scale), Math.round(3 * scale), Math.max(1, Math.round(scale)));
      ctx.fillRect(Math.round(cx + 20 * scale), Math.round(boardY + 2 * scale), Math.round(3 * scale), Math.max(1, Math.round(scale)));
    }
  } else if (mountId === 'cuu_kiem_hoang_kim') {
    const isMoving = action === 'walk' || action === 'serve_cloche';
    const previewCycle =
      action === 'idle'
        ? computeSwordIdleCycleState(tick)
        : { fan: 1, burst: 0 };
    if (config.view === 'back') {
      const backClusterY = groundY + (metrics.bodyYOffset - 40) * scale;
      drawCuuKiemHoangKimCluster(
        ctx,
        cx,
        backClusterY,
        previewCycle.fan,
        scale * 0.42,
        previewCycle.burst,
        tick
      );
    }

    // Subtle front-layer golden sword-qi sparks around character in UI preview
    const pxUnit = Math.max(1, Math.round(scale));
    const sparkSpots = [
      { x: -24, y: -62, phase: 0 },
      { x: 24, y: -56, phase: 1 },
      { x: -18, y: -28, phase: 2 },
      { x: 20, y: -32, phase: 3 },
    ];
    for (const sp of sparkSpots) {
      const blink = Math.floor(tick / 200 + sp.phase) % 2 === 0;
      ctx.globalAlpha = blink ? 0.9 : 0.35;
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(Math.round(cx + (sp.x - 1) * scale), Math.round(groundY + sp.y * scale), Math.round(3 * scale), pxUnit);
      ctx.fillRect(Math.round(cx + sp.x * scale), Math.round(groundY + (sp.y - 1) * scale), pxUnit, Math.round(3 * scale));
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.round(cx + sp.x * scale), Math.round(groundY + sp.y * scale), pxUnit, pxUnit);
    }
    if (isMoving) {
      for (let i = 0; i < 3; i++) {
        const p = (((tick / 360) + i * 0.33) % 1 + 1) % 1;
        const wx = cx + (-10 - p * 26) * scale;
        const wy = groundY + (-34 - i * 15) * scale;
        ctx.globalAlpha = (1 - p) * 0.8;
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(Math.round(wx), Math.round(wy), Math.round(7 * scale), pxUnit);
      }
    }
  } else if (mountId === 'crystal_flower') {
    const isMoving = action === 'walk' || action === 'serve_cloche';
    const pxUnit = Math.max(1, Math.round(scale));

    // Iridescent crystal petals floating calmly from the colossal pavilion roses
    const petalSpecs = [
      { bx: -50, by: -82, driftX: -6, driftY: 20, period: 2600, phase: 0.05 },
      { bx: 48, by: -98, driftX: -5, driftY: 22, period: 2900, phase: 0.36 },
      { bx: -38, by: -36, driftX: -7, driftY: 18, period: 2500, phase: 0.64 },
      { bx: 44, by: -44, driftX: -4, driftY: 18, period: 2800, phase: 0.88 },
    ];
    for (let i = 0; i < petalSpecs.length; i++) {
      const sp = petalSpecs[i];
      const p = (((tick / sp.period) + sp.phase) % 1 + 1) % 1;
      const sx = cx + (sp.bx + sp.driftX * p) * scale;
      const sy = groundY + (sp.by + sp.driftY * p) * scale;
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.88;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.round(sx), Math.round(sy), Math.round(2.4 * scale), pxUnit);
      ctx.fillStyle = i % 2 === 0 ? '#BAE6FD' : '#DDD6FE';
      ctx.fillRect(Math.round(sx + scale), Math.round(sy + scale), Math.round(2.4 * scale), pxUnit);
    }

    // Twinkling 4-point prism stars around the giant crystal cupola, crescent moon & roses
    const starSpots = [
      { x: -48, y: -136, phase: 0 },
      { x: 46, y: -154, phase: 1 },
      { x: 54, y: -108, phase: 2 },
      { x: -46, y: -32, phase: 3 },
      { x: 42, y: -42, phase: 4 },
      { x: 0, y: -168, phase: 5 },
      { x: -24, y: -18, phase: 2 },
    ];
    for (const sp of starSpots) {
      const blink = Math.floor(tick / 190 + sp.phase) % 2 === 0;
      ctx.globalAlpha = blink ? 0.98 : 0.4;
      ctx.fillStyle = sp.phase % 2 === 0 ? '#BAE6FD' : '#E9D5FF';
      ctx.fillRect(Math.round(cx + (sp.x - 2) * scale), Math.round(groundY + sp.y * scale), Math.round(5 * scale), pxUnit);
      ctx.fillRect(Math.round(cx + sp.x * scale), Math.round(groundY + (sp.y - 2) * scale), pxUnit, Math.round(5 * scale));
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.round(cx + (sp.x - 0.5) * scale), Math.round(groundY + (sp.y - 0.5) * scale), Math.max(1, Math.round(scale * 1.3)), Math.max(1, Math.round(scale * 1.3)));
    }

    if (isMoving) {
      for (let i = 0; i < 3; i++) {
        const p = (((tick / 380) + i * 0.33) % 1 + 1) % 1;
        const wx = cx + (-18 - p * 36) * scale;
        const wy = groundY + (-32 - i * 34) * scale;
        ctx.globalAlpha = (1 - p) * 0.8;
        ctx.fillStyle = i % 2 === 0 ? '#E0F2FE' : '#DDD6FE';
        ctx.fillRect(Math.round(wx), Math.round(wy), Math.round(10 * scale), pxUnit);
      }
    }
  } else if (mountId === 'lung_nguyet_toa') {
    const isMoving = action === 'walk' || action === 'serve_cloche';
    const pxUnit = Math.max(1, Math.round(scale));

    // Drifting pearlescent cloud wisps
    const cloudSpecs = [
      { bx: -46, by: -30, driftX: -8, driftY: -12, period: 2700, phase: 0.1 },
      { bx: 38, by: -76, driftX: 8, driftY: -10, period: 2500, phase: 0.52 },
      { bx: -24, by: -14, driftX: -6, driftY: 12, period: 2300, phase: 0.78 },
    ];
    for (const cw of cloudSpecs) {
      const p = (((tick / cw.period) + cw.phase) % 1 + 1) % 1;
      const wx = cx + (cw.bx + cw.driftX * p) * scale;
      const wy = groundY + (cw.by + cw.driftY * p) * scale;
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.72;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.round(wx - 3 * scale), Math.round(wy), Math.round(6 * scale), Math.round(2 * scale));
      ctx.fillRect(Math.round(wx - 2 * scale), Math.round(wy - scale), Math.round(4 * scale), pxUnit);
    }

    // Twinkling emerald & gold lunar star sparkles around crescent & crown
    const starSpots = [
      { x: -2, y: -128, phase: 0, gold: false },
      { x: 22, y: -110, phase: 1, gold: true },
      { x: -46, y: -64, phase: 2, gold: false },
      { x: -34, y: -12, phase: 3, gold: true },
      { x: 36, y: -22, phase: 4, gold: false },
      { x: 4, y: -6, phase: 5, gold: false },
    ];
    for (const sp of starSpots) {
      const blink = Math.floor(tick / 190 + sp.phase) % 2 === 0;
      ctx.globalAlpha = blink ? 0.96 : 0.38;
      ctx.fillStyle = sp.gold ? '#FEF08A' : '#A7F3D0';
      ctx.fillRect(Math.round(cx + (sp.x - 2) * scale), Math.round(groundY + sp.y * scale), Math.round(5 * scale), pxUnit);
      ctx.fillRect(Math.round(cx + sp.x * scale), Math.round(groundY + (sp.y - 2) * scale), pxUnit, Math.round(5 * scale));
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.round(cx + (sp.x - 0.5) * scale), Math.round(groundY + (sp.y - 0.5) * scale), Math.max(1, Math.round(scale * 1.3)), Math.max(1, Math.round(scale * 1.3)));
    }

    if (isMoving) {
      for (let i = 0; i < 3; i++) {
        const p = (((tick / 380) + i * 0.33) % 1 + 1) % 1;
        const wx = cx + (-16 - p * 34) * scale;
        const wy = groundY + (-24 - i * 28) * scale;
        ctx.globalAlpha = (1 - p) * 0.78;
        ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#99F6E4';
        ctx.fillRect(Math.round(wx), Math.round(wy), Math.round(9 * scale), pxUnit);
      }
    }
  }
  ctx.restore();
}

/**
 * Draws behind-character mount visuals in UI previews (AvatarCanvas) before blitting sprite.
 * Skipped when view === 'back' because the swords sit on the character's back (facing camera).
 */
export function drawMountPreviewBackEffects(
  ctx: CanvasRenderingContext2D,
  config: AvatarConfig,
  originX: number,
  originY: number,
  tick: number,
  scale: number,
  action: CharacterAction
): void {
  const mountId = config.mountId;
  if (
    mountId !== 'cuu_kiem_hoang_kim' ||
    config.view === 'back' ||
    !isMountVisibleForAction(mountId, action)
  ) {
    return;
  }

  const metrics = getMountMotionMetrics(mountId, action, tick);
  const mt = getMountWorldTransform(mountId, action, tick);
  const cx = originX + (BASE2_CENTER_X + mt.offsetX) * scale;
  const groundY = originY + (98 + BASE2_TOP_PAD + mt.offsetY) * scale;
  const clusterY = groundY + (metrics.bodyYOffset - 40) * scale;
  const previewCycle =
    action === 'idle'
      ? computeSwordIdleCycleState(tick)
      : { fan: 1, burst: 0 };

  drawCuuKiemHoangKimCluster(
    ctx,
    cx,
    clusterY,
    previewCycle.fan,
    scale * 0.42,
    previewCycle.burst,
    tick
  );
}

/**
 * Draws back-mounted visual effects AFTER the player sprite when facing away (`view === 'back'`).
 * Caller (drawPremiumAvatarEffects) is already inside BASE2 local space (+BASE2_SIDE_PAD, +BASE2_TOP_PAD).
 */
export function drawMountBackViewEffects(
  ctx: CanvasRenderingContext2D,
  config: AvatarConfig,
  tick: number,
  action: CharacterAction,
  mountVfx?: MountVfxController
): void {
  const mountId = config.mountId;
  if (
    mountId !== 'cuu_kiem_hoang_kim' ||
    config.view !== 'back' ||
    !isMountVisibleForAction(mountId, action)
  ) {
    return;
  }

  const metrics = getMountMotionMetrics(mountId, action, tick);
  const fan = mountVfx ? mountVfx.swordFan : 1;
  const burst = mountVfx ? mountVfx.swordBurst : 0;
  drawCuuKiemHoangKimCluster(
    ctx,
    48,
    58 + metrics.bodyYOffset,
    fan,
    1,
    burst,
    tick
  );
}
