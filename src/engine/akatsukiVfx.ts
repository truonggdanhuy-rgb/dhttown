export const AKATSUKI_CAST_DURATION_MS = 13600;

export interface AkatsukiCastState {
  active: boolean;
  startedAt: number;
}

export interface AkatsukiPoseMetrics {
  bodyY: number;
  headY: number;
  rightHandX: number;
  rightHandY: number;
  leftHandX: number;
  leftHandY: number;
  leftLegDy: number;
  rightLegDy: number;
}

/**
 * Akatsuki Supreme Tsukuyomi Eclipse & Crow Perch timeline (0..13600ms):
 *  - 0..950ms: Right arm smoothly extends outward for the crow perch; left hand tucks to chest
 *  - 950..13050ms: Holds iconic extended-arm crow perch steady across the 10-second Eclipse spectacle
 *  - 13050..13600ms: Smoothly eases arm back to neutral stance
 */
export function getAkatsukiPoseMetrics(elapsedMs: number): AkatsukiPoseMetrics {
  const e = Math.max(0, Math.min(AKATSUKI_CAST_DURATION_MS, elapsedMs));

  if (e < 950) {
    const t = e / 950;
    const ease = 1 - Math.pow(1 - t, 2);
    return {
      bodyY: 0,
      headY: 0,
      leftHandX: Math.round(33 + ease * 10),
      leftHandY: Math.round(73 - ease * 9),
      rightHandX: Math.round(62 + ease * 12),
      rightHandY: Math.round(73 - ease * 18),
      leftLegDy: 0,
      rightLegDy: 0,
    };
  }

  if (e < 13050) {
    return {
      bodyY: 0,
      headY: 0,
      leftHandX: 43,
      leftHandY: 64,
      rightHandX: 74,
      rightHandY: 55,
      leftLegDy: 0,
      rightLegDy: 0,
    };
  }

  const outT = (e - 13050) / (AKATSUKI_CAST_DURATION_MS - 13050);
  const easeOut = 1 - outT;
  return {
    bodyY: 0,
    headY: 0,
    leftHandX: Math.round(33 + easeOut * 10),
    leftHandY: Math.round(73 - easeOut * 9),
    rightHandX: Math.round(62 + easeOut * 12),
    rightHandY: Math.round(73 - easeOut * 18),
    leftLegDy: 0,
    rightLegDy: 0,
  };
}

/**
 * Discrete cache-friendly frame index for renderBase2ToCanvas
 * so map player sprite caches stay compact.
 */
export function computeAkatsukiCastFrame(elapsedMs: number): {
  pFrame: number;
  pSampleTick: number;
} {
  const e = Math.max(0, Math.min(AKATSUKI_CAST_DURATION_MS - 1, elapsedMs));
  if (e < 950) {
    const idx = Math.min(3, Math.floor((e / 950) * 4));
    return { pFrame: idx, pSampleTick: idx * 240 + 110 };
  }
  if (e < 13050) {
    return { pFrame: 4, pSampleTick: 2000 };
  }
  return { pFrame: 5, pSampleTick: 13320 };
}

/**
 * Dramatic Akatsuki Eclipse & Crow Flock Web Audio SFX:
 * deep shinobi resonance -> eclipse chime -> blood moon shimmer.
 */
export function playAkatsukiCastSound(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bassOsc.type = 'sawtooth';
    bassOsc.frequency.setValueAtTime(105, now + 0.05);
    bassOsc.frequency.exponentialRampToValueAtTime(55, now + 2.5);
    bassGain.gain.setValueAtTime(0.001, now + 0.05);
    bassGain.gain.linearRampToValueAtTime(0.085, now + 0.45);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 2.65);

    const bassFilter = ctx.createBiquadFilter();
    bassFilter.type = 'lowpass';
    bassFilter.frequency.setValueAtTime(320, now + 0.05);
    bassOsc.connect(bassFilter);
    bassFilter.connect(bassGain);
    bassGain.connect(ctx.destination);
    bassOsc.start(now + 0.05);
    bassOsc.stop(now + 2.75);

    const notes = [
      { t: 0.4, f: 523.25, dur: 0.55, vol: 0.09 },
      { t: 0.85, f: 659.25, dur: 0.65, vol: 0.095 },
      { t: 2.25, f: 1174.66, dur: 1.15, vol: 0.12 },
      { t: 2.42, f: 1760.0, dur: 0.95, vol: 0.095 },
      { t: 2.8, f: 1318.51, dur: 0.85, vol: 0.08 },
    ];
    for (let i = 0; i < notes.length; i++) {
      const n = notes[i];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      gain.gain.setValueAtTime(0.001, now + n.t);
      gain.gain.linearRampToValueAtTime(n.vol, now + n.t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.dur + 0.04);
    }

    window.setTimeout(() => {
      void ctx.close();
    }, 4400);
  } catch {
    // Audio optional
  }
}

// ============================================================================
// CRISP FULL-HD PIXEL ART SPRITES (PRE-BAKED ONCE, ZERO PER-FRAME ALLOCATION)
// ============================================================================

const CROW_PALETTE: Record<string, string> = {
  O: '#09090B',
  K: '#18181B',
  B: '#27272A',
  V: '#334155', // deep slate-indigo wing feather tone
  H: '#475569',
  M: '#94A3B8', // crisp moonlight silver rim highlight so crows pop clearly
  E: '#CBD5E1', // bright upper-wing glint
  S: '#64748B',
  L: '#E2E8F0',
  R: '#EF4444',
  W: '#FFFFFF',
};

// 20x14 Flying Pixel Crow — Wings Raised (silver-rimmed wingtips for high contrast)
const CROW_FLY_UP_ROWS = [
  '.OOO............OOO.',
  'OEEBBO........OBBEEO',
  'OMMBBKO......OKBBMMO',
  '.OKHBVKO....OKVBHKO.',
  '..OKBBBOO..OOBBBKO..',
  '...OKKBBBBBBBBKKO...',
  '....OKBKMRWKKMSO....',
  '....OKKBBBBBBBSLO...',
  '...OKKBBBBBBKKOO....',
  '..OKKKBBBBKKO.......',
  '.OKK.OKKKO..........',
  'OOO..O..O...........',
];

// 20x14 Flying Pixel Crow — Wings Level Glide
const CROW_FLY_MID_ROWS = [
  '....................',
  '....................',
  '..OOOOOO....OOOOOO..',
  '.OEEBBBBKOOOKBBBBEEO',
  'OMMBBVKBBBBBBKVBBMMO',
  '.OKKKKKBRWKKBBKKKKO.',
  '...OKKBBBBBBBBBSLO..',
  '..OKKBBBBKKKKO.OO...',
  '.OKK.OKKKKO.........',
  'OOO...O..O..........',
  '....................',
  '....................',
];

// 20x14 Flying Pixel Crow — Wings Swept Down
const CROW_FLY_DOWN_ROWS = [
  '....................',
  '.......OOOOOO.......',
  '.....OKEBBBBKO......',
  '....OKBBRWKBSLO.....',
  '....OKKBBBBBSOO.....',
  '...OKBKKKKKKBKO.....',
  '.OOMBVKO..OKVBMOO...',
  'OEEBHKO....OKHBEEO..',
  'OMMBKO......OKBMMO..',
  'OKKO..........OKKO..',
  'OO..............OO..',
  '....................',
];

// 16x13 Perched Pixel Crow with crisp silver-rimmed wing & glowing crimson eye
const CROW_PERCH_ROWS = [
  '.......OOOOO....',
  '.....OOMEEEKO...',
  '...OLSKBBRWKO...',
  '...OOSKBBBBBKO..',
  '.....OKBMHHBKO..',
  '.....OKMBBVBKKO.',
  '.....OKBBBBBBKO.',
  '......OKBBBBKKO.',
  '......OKKBBKKKO.',
  '.......OKKK.KKKO',
  '.......O..O..KKO',
  '......OO..OO..OO',
];

// 24x11 Authentic 3-lobe Akatsuki crimson-white cloud
const SKY_CLOUD_SMALL_ROWS = [
  '........OOOOOO..........',
  '......OOWWWWWWO.........',
  '..OOOOOWWRRRRWWOOOO.....',
  '.OOWWWWRRRRRRRWWWWOO....',
  'OWWRRRRRRRQRRRRRRRRWO...',
  'OWRRRRRRRRRRRRRRRRRWWO..',
  'OWWRRRRRRRRRRRRRRRRRWWO.',
  '.OWWRRRRRRRRRRRRRRRRWWO.',
  '..OOWWWWWWWWWWWWWWWWWOO.',
  '....OOOOOOOOOOOOOOOOO...',
];

const SKY_CLOUD_PALETTE: Record<string, string> = {
  O: '#2D0A14',
  W: '#FFFFFF',
  R: '#DC2626',
  Q: '#F87171',
};

// 44x15 Billowing multi-puff sky clouds lit with glowing crimson-rose moonlight
const STORM_CLOUD_BANK_ROWS = [
  '...............OOOOOOOOO....................',
  '............OOOMMMMMMMMMOOO.................',
  '.......OOOOOMMMBBBBBBBBBMOOOOO..............',
  '.....OOMMMMBBBBHHHHHHBBBBMMMMMOOO...........',
  '..OOOMMBBBHHHHHBBBBBBHHHHHBBBBMMMOOO........',
  '.OMMMBBHHBBBBBBBBBBBBBBBBBBBBHHBBBMMOO......',
  'OMMBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBMO.....',
  'OMBBBBBKKKKKKKKKKKKBBBBBBBBBBKKKKKKBBBMO....',
  '.OMKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKMO.....',
  '..OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO......',
];

const STORM_CLOUD_PALETTE: Record<string, string> = {
  O: '#2A0B24',
  M: '#FB7185', // glowing blood-moon rim light on top of cloud puffs
  H: '#BE185D', // warm crimson-magenta upper cloud puff
  B: '#581C48', // rich plum-violet cloud body
  K: '#361032', // cloud underside shadow
};

const crowFlyCache = new Map<'up' | 'mid' | 'down', HTMLCanvasElement>();
let cachedCrowPerch: HTMLCanvasElement | null = null;
let cachedSkyCloud: HTMLCanvasElement | null = null;
let cachedStormBank: HTMLCanvasElement | null = null;
let cachedSunSprite: HTMLCanvasElement | null = null;
let cachedSilverMoonSprite: HTMLCanvasElement | null = null;
let cachedBloodMoonSprites: HTMLCanvasElement[] | null = null;
let cachedSkyBackdrop: HTMLCanvasElement | null = null;

function buildPixelSprite(
  rows: string[],
  palette: Record<string, string>
): HTMLCanvasElement {
  const h = rows.length;
  const w = rows[0]?.length ?? 1;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.') continue;
        const col = palette[ch];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return c;
}

function getCrowFlySprite(flap: 'up' | 'mid' | 'down'): HTMLCanvasElement {
  const hit = crowFlyCache.get(flap);
  if (hit) return hit;
  const rows =
    flap === 'up'
      ? CROW_FLY_UP_ROWS
      : flap === 'mid'
        ? CROW_FLY_MID_ROWS
        : CROW_FLY_DOWN_ROWS;
  const sprite = buildPixelSprite(rows, CROW_PALETTE);
  crowFlyCache.set(flap, sprite);
  return sprite;
}

function getCrowPerchSprite(): HTMLCanvasElement {
  if (!cachedCrowPerch) {
    cachedCrowPerch = buildPixelSprite(CROW_PERCH_ROWS, CROW_PALETTE);
  }
  return cachedCrowPerch;
}

function getSkyCloudSprite(): HTMLCanvasElement {
  if (!cachedSkyCloud) {
    cachedSkyCloud = buildPixelSprite(SKY_CLOUD_SMALL_ROWS, SKY_CLOUD_PALETTE);
  }
  return cachedSkyCloud;
}

function getStormBankSprite(): HTMLCanvasElement {
  if (!cachedStormBank) {
    cachedStormBank = buildPixelSprite(STORM_CLOUD_BANK_ROWS, STORM_CLOUD_PALETTE);
  }
  return cachedStormBank;
}

/**
 * Draw crisp Pixel-HD Crow anywhere (used by both passive companion and cast swarm).
 * Center anchor (x, y) for fly; bottom-center claw perch anchor for perch.
 */
export function drawAkatsukiCompanionCrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tick: number,
  mode: 'fly' | 'perch' = 'fly',
  scale = 1,
  flipX = false
): void {
  const sprite =
    mode === 'perch'
      ? getCrowPerchSprite()
      : getCrowFlySprite(
          (['up', 'mid', 'down', 'mid'] as const)[Math.floor(tick / 135) % 4]
        );

  const w = Math.round(sprite.width * scale);
  const h = Math.round(sprite.height * scale);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (flipX) {
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(-1, 1);
    ctx.drawImage(
      sprite,
      Math.round(-w / 2),
      mode === 'perch' ? -h : Math.round(-h / 2),
      w,
      h
    );
  } else {
    ctx.drawImage(
      sprite,
      Math.round(x - w / 2),
      mode === 'perch' ? Math.round(y - h) : Math.round(y - h / 2),
      w,
      h
    );
  }
  ctx.restore();
}

/**
 * Pre-bake wide glowing Crimson-Twilight pixel sky (~360x216) with smooth feathered edge alpha
 * so black/silver-highlighted crows pop out clearly against the crimson mist.
 */
function getSkyBackdropCanvas(): HTMLCanvasElement {
  if (cachedSkyBackdrop) return cachedSkyBackdrop;
  const W = 360;
  const H = 216;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    const cx = W / 2;
    const cy = H * 0.54;
    for (let y = 0; y < H; y += 2) {
      for (let x = 0; x < W; x += 2) {
        const nx = (x - cx) / (W * 0.49);
        const ny = (y - cy) / (H * 0.49);
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;

        // Smooth edge feathering via continuous alpha + subtle pixel step (no harsh dark checkerboard border)
        const edgeFade = d > 0.58 ? Math.max(0, 1 - (d - 0.58) / 0.42) : 1;
        const vert = y / H;
        ctx.globalAlpha = edgeFade * 0.78;
        if (vert < 0.28) {
          ctx.fillStyle = '#311238';
        } else if (vert < 0.54) {
          ctx.fillStyle = '#5B163C';
        } else if (vert < 0.78) {
          ctx.fillStyle = '#881D37';
        } else {
          ctx.fillStyle = '#A8263C';
        }
        ctx.fillRect(x, y, 2, 2);
      }
    }

    // Crisp twinkling night stars across upper crimson-plum twilight
    const stars: Array<[number, number, string]> = [
      [70, 34, '#FFFFFF'], [96, 22, '#FDE047'], [122, 46, '#FFFFFF'],
      [148, 26, '#FCA5A5'], [216, 28, '#FFFFFF'], [242, 46, '#FDE047'],
      [272, 24, '#FFFFFF'], [296, 40, '#FCA5A5'], [76, 68, '#FFFFFF'],
      [286, 72, '#FFFFFF'], [58, 96, '#FCA5A5'], [302, 92, '#FFFFFF'],
      [108, 86, '#FFFFFF'], [254, 84, '#FDE047'],
    ];
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy, col] = stars[i];
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = col;
      ctx.fillRect(sx, sy, 2, 2);
    }
  }
  cachedSkyBackdrop = c;
  return c;
}

/**
 * 44x44 Pixel-HD Golden Sun orb for Eclipse Merge
 */
function getSunSprite(): HTMLCanvasElement {
  if (cachedSunSprite) return cachedSunSprite;
  const size = 44;
  const cx = 21.5;
  const cy = 21.5;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 21) continue;
        if (d > 17.5) {
          if ((x + y) % 2 === 0) {
            ctx.fillStyle = '#EA580C';
            ctx.fillRect(x, y, 1, 1);
          }
        } else if (d > 14.5) {
          ctx.fillStyle = '#F97316';
          ctx.fillRect(x, y, 1, 1);
        } else if (d > 9.5) {
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(x, y, 1, 1);
        } else {
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }
  cachedSunSprite = c;
  return c;
}

/**
 * 42x42 Pixel-HD Silver Moon orb for Eclipse Merge
 */
function getSilverMoonSprite(): HTMLCanvasElement {
  if (cachedSilverMoonSprite) return cachedSilverMoonSprite;
  const size = 42;
  const cx = 20.5;
  const cy = 20.5;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > 19) continue;
        if (d > 16.5) {
          ctx.fillStyle = '#475569';
          ctx.fillRect(x, y, 1, 1);
        } else {
          const crater1 = Math.hypot(x - 15, y - 14) < 3.2;
          const crater2 = Math.hypot(x - 26, y - 24) < 3.8;
          const crater3 = Math.hypot(x - 16, y - 27) < 2.2;
          if (crater1 || crater2 || crater3) {
            ctx.fillStyle = '#94A3B8';
          } else if (dx + dy < -6) {
            ctx.fillStyle = '#FFFFFF';
          } else {
            ctx.fillStyle = '#E2E8F0';
          }
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }
  cachedSilverMoonSprite = c;
  return c;
}

/**
 * Pre-bake 8 rotation frames of a MASSIVE 88x88 Pixel-HD Crimson Tsukuyomi Blood Moon
 * with true circular glowing crimson corona (no rectangular cross artifacts!).
 */
function getBloodMoonSprite(frameIdx: number): HTMLCanvasElement {
  if (!cachedBloodMoonSprites) {
    cachedBloodMoonSprites = [];
    const size = 88;
    const cx = 43.5;
    const cy = 43.5;
    const outerCoronaR = 43;
    const discR = 34;
    const rimR = 31.5;

    for (let f = 0; f < 8; f++) {
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = false;
        for (let y = 0; y < size; y++) {
          for (let x = 0; x < size; x++) {
            const dx = x - cx;
            const dy = y - cy;
            const d = Math.hypot(dx, dy);
            if (d > outerCoronaR) continue;

            if (d > discR) {
              // Smooth circular outer corona glow
              const coronaT = 1 - (d - discR) / (outerCoronaR - discR);
              ctx.globalAlpha = coronaT * 0.42;
              ctx.fillStyle = d > discR + 4 ? '#EF4444' : '#F87171';
              ctx.fillRect(x, y, 1, 1);
              continue;
            }
            ctx.globalAlpha = 1;
            if (d > rimR) {
              ctx.fillStyle = '#450A0A';
              ctx.fillRect(x, y, 1, 1);
            } else if (d > 26.5) {
              ctx.fillStyle = '#991B1B';
              ctx.fillRect(x, y, 1, 1);
            } else if (Math.abs(d - 16.5) < 0.85 || Math.abs(d - 24.5) < 0.72) {
              ctx.fillStyle = '#180406';
              ctx.fillRect(x, y, 1, 1);
            } else if (d > 4.2) {
              const crater =
                Math.hypot(x - 31, y - 30) < 3.4 ||
                Math.hypot(x - 57, y - 51) < 4.1;
              if (crater) {
                ctx.fillStyle = '#B91C1C';
              } else if (d > 17) {
                ctx.fillStyle = '#DC2626';
              } else {
                ctx.fillStyle = '#EF4444';
              }
              ctx.fillRect(x, y, 1, 1);
            } else if (d > 2.2) {
              ctx.fillStyle = '#180406';
              ctx.fillRect(x, y, 1, 1);
            } else {
              ctx.fillStyle = '#FECACA';
              ctx.fillRect(x, y, 1, 1);
            }
          }
        }

        ctx.globalAlpha = 1;
        // Central Sharingan pupil
        ctx.fillStyle = '#09090B';
        ctx.fillRect(42, 42, 4, 4);
        ctx.fillStyle = '#FCA5A5';
        ctx.fillRect(43, 43, 2, 2);

        // 3 Rotating Sharingan Tomoe on inner ring (r=16.5)
        const baseAng = (f / 8) * ((Math.PI * 2) / 3);
        for (let k = 0; k < 3; k++) {
          const ang = baseAng + k * ((Math.PI * 2) / 3);
          const tx = Math.round(cx + Math.cos(ang) * 16.5);
          const ty = Math.round(cy + Math.sin(ang) * 16.5);
          ctx.fillStyle = '#09090B';
          ctx.fillRect(tx - 2, ty - 2, 4, 4);
          const tailAng = ang + 0.34;
          const tailX = Math.round(cx + Math.cos(tailAng) * 17.5);
          const tailY = Math.round(cy + Math.sin(tailAng) * 17.5);
          ctx.fillRect(tailX - 1, tailY - 1, 3, 3);
        }
      }
      cachedBloodMoonSprites.push(c);
    }
  }
  return cachedBloodMoonSprites[((frameIdx % 8) + 8) % 8];
}

// ============================================================================
// CROW FLOCK FLIGHT PATHS (WIDE SKY + CIRCLING CHARACTER FOR FULL 10s HOLD)
// ============================================================================

interface CrowSwarmSpec {
  delay: number;
  startX: number;
  startY: number;
  orbitX: number;
  orbitY: number;
  rx: number;
  ry: number;
  speed: number;
  phase: number;
  flipDir: boolean;
}

const CROW_SWARM_BACK: ReadonlyArray<CrowSwarmSpec> = [
  { delay: 2550, startX: 22, startY: -44, orbitX: -84, orbitY: -102, rx: 28, ry: 12, speed: 0.0014, phase: 0.2, flipDir: true },
  { delay: 2700, startX: 22, startY: -44, orbitX: 88, orbitY: -108, rx: 32, ry: 14, speed: 0.0013, phase: 1.1, flipDir: false },
  { delay: 2900, startX: -12, startY: -48, orbitX: -118, orbitY: -66, rx: 24, ry: 16, speed: 0.0016, phase: 2.0, flipDir: true },
  { delay: 3050, startX: 16, startY: -50, orbitX: 118, orbitY: -68, rx: 26, ry: 15, speed: 0.0015, phase: 2.8, flipDir: false },
  { delay: 3250, startX: 0, startY: -56, orbitX: -52, orbitY: -138, rx: 34, ry: 10, speed: 0.0012, phase: 3.6, flipDir: false },
  { delay: 3400, startX: 10, startY: -56, orbitX: 54, orbitY: -136, rx: 34, ry: 11, speed: 0.0012, phase: 4.3, flipDir: true },
  { delay: 3650, startX: -20, startY: -40, orbitX: -136, orbitY: -118, rx: 20, ry: 12, speed: 0.0017, phase: 5.1, flipDir: true },
  { delay: 3800, startX: 20, startY: -40, orbitX: 136, orbitY: -116, rx: 22, ry: 12, speed: 0.0016, phase: 0.8, flipDir: false },
];

const CROW_SWARM_FRONT: ReadonlyArray<CrowSwarmSpec> = [
  { delay: 2620, startX: 24, startY: -43, orbitX: -64, orbitY: -44, rx: 20, ry: 12, speed: 0.0018, phase: 0.4, flipDir: true },
  { delay: 2820, startX: 24, startY: -43, orbitX: 68, orbitY: -48, rx: 22, ry: 12, speed: 0.0017, phase: 1.9, flipDir: false },
  { delay: 3120, startX: 24, startY: -43, orbitX: -88, orbitY: -12, rx: 22, ry: 11, speed: 0.0015, phase: 2.7, flipDir: true },
  { delay: 3320, startX: 24, startY: -43, orbitX: 90, orbitY: -14, rx: 22, ry: 11, speed: 0.0015, phase: 3.5, flipDir: false },
  { delay: 3580, startX: 0, startY: -52, orbitX: -68, orbitY: -86, rx: 22, ry: 12, speed: 0.0014, phase: 4.1, flipDir: false },
  { delay: 3780, startX: 8, startY: -52, orbitX: 72, orbitY: -88, rx: 22, ry: 12, speed: 0.0014, phase: 5.0, flipDir: true },
  { delay: 4050, startX: -14, startY: -36, orbitX: -118, orbitY: -56, rx: 20, ry: 14, speed: 0.0016, phase: 1.3, flipDir: true },
  { delay: 4250, startX: 14, startY: -36, orbitX: 118, orbitY: -58, rx: 20, ry: 14, speed: 0.0016, phase: 2.4, flipDir: false },
];

const FEATHER_SPECS: ReadonlyArray<{
  dx: number;
  period: number;
  phase: number;
  crimson: boolean;
}> = [
  { dx: -115, period: 1900, phase: 0.08, crimson: false },
  { dx: -86, period: 2150, phase: 0.34, crimson: true },
  { dx: -58, period: 1750, phase: 0.62, crimson: false },
  { dx: -32, period: 2050, phase: 0.19, crimson: false },
  { dx: -8, period: 1850, phase: 0.51, crimson: true },
  { dx: 18, period: 1980, phase: 0.83, crimson: false },
  { dx: 44, period: 1780, phase: 0.27, crimson: true },
  { dx: 72, period: 2100, phase: 0.69, crimson: false },
  { dx: 98, period: 1880, phase: 0.42, crimson: true },
  { dx: 122, period: 2000, phase: 0.77, crimson: false },
];

function getAkatsukiAppearAlpha(elapsedMs: number): number {
  if (elapsedMs < 360) return Math.max(0, elapsedMs / 360);
  if (elapsedMs > AKATSUKI_CAST_DURATION_MS - 520) {
    return Math.max(0, (AKATSUKI_CAST_DURATION_MS - elapsedMs) / 520);
  }
  return 1;
}

function drawCrowSwarmLayer(
  ctx: CanvasRenderingContext2D,
  charX: number,
  charY: number,
  elapsedMs: number,
  alpha: number,
  specs: ReadonlyArray<CrowSwarmSpec>
): void {
  if (elapsedMs < 2500) return;

  const steppedMs = Math.floor(elapsedMs / 45) * 45;
  ctx.save();
  for (let i = 0; i < specs.length; i++) {
    const sp = specs[i];
    const age = steppedMs - sp.delay;
    if (age < 0) continue;

    // 0..950ms burst outward from character/perch into wide scenic flight orbit, then hold circling smoothly!
    const launchP = Math.min(1, age / 950);
    const easeOut = 1 - Math.pow(1 - launchP, 2);

    const ang = steppedMs * sp.speed + sp.phase;
    const targetX = sp.orbitX + Math.cos(ang) * sp.rx;
    const targetY = sp.orbitY + Math.sin(ang) * sp.ry;

    const px = Math.round(charX + sp.startX + (targetX - sp.startX) * easeOut);
    const py = Math.round(charY + sp.startY + (targetY - sp.startY) * easeOut);
    const localTick = steppedMs + i * 165;
    const facingRight = Math.sin(ang) < 0 ? sp.flipDir : !sp.flipDir;

    ctx.globalAlpha = alpha * Math.min(0.98, 0.4 + launchP * 0.6);
    drawAkatsukiCompanionCrow(ctx, px, py, localTick, 'fly', 1.2, facingRight);
  }
  ctx.restore();
}

/**
 * Wide atmospheric cloudy sky + Sun/Moon eclipse merge into Crimson Blood Moon + back crow flock (NO ground circle).
 */
export function drawAkatsukiBackEffects(
  ctx: CanvasRenderingContext2D,
  charX: number,
  charY: number,
  elapsedMs: number
): void {
  const alpha = getAkatsukiAppearAlpha(elapsedMs);
  if (alpha <= 0.03) return;

  const cx = Math.round(charX);
  const cy = Math.round(charY);

  // 1. Wide crimson-plum twilight sky backdrop behind the character (NO ground shadow/platform under feet)
  const sky = getSkyBackdropCanvas();
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = alpha * 0.86;
  ctx.drawImage(sky, cx - Math.round(sky.width / 2), cy - 196);

  // 2. Rolling billowing twilight cloud banks & crisp Akatsuki red clouds across the wide sky
  const stormBank = getStormBankSprite();
  const skyCloud = getSkyCloudSprite();
  const cloudDrift = Math.floor(elapsedMs / 60) * 0.6;
  const bankPositions: ReadonlyArray<{ x: number; y: number; scale: number; speed: number; a: number }> = [
    { x: -120, y: -158, scale: 2, speed: 0.25, a: 0.72 },
    { x: 42, y: -162, scale: 2, speed: -0.22, a: 0.7 },
    { x: -132, y: -74, scale: 2, speed: 0.32, a: 0.78 },
    { x: 46, y: -70, scale: 2, speed: -0.28, a: 0.78 },
  ];
  for (let i = 0; i < bankPositions.length; i++) {
    const bp = bankPositions[i];
    const bx = Math.round(cx + bp.x + Math.sin(cloudDrift * 0.015 * bp.speed + i) * 10);
    const by = Math.round(cy + bp.y);
    ctx.globalAlpha = alpha * bp.a;
    ctx.drawImage(
      stormBank,
      bx,
      by,
      stormBank.width * bp.scale,
      stormBank.height * bp.scale
    );
  }

  const redCloudPositions: ReadonlyArray<{ dx: number; dy: number; phase: number }> = [
    { dx: -116, dy: -116, phase: 0.2 },
    { dx: 112, dy: -118, phase: 1.5 },
    { dx: -108, dy: -26, phase: 2.8 },
    { dx: 112, dy: -28, phase: 4.1 },
  ];
  for (let i = 0; i < redCloudPositions.length; i++) {
    const rc = redCloudPositions[i];
    const rx = Math.round(cx + rc.dx + Math.sin(elapsedMs * 0.0014 + rc.phase) * 7);
    const ry = Math.round(cy + rc.dy + Math.cos(elapsedMs * 0.0018 + rc.phase) * 2);
    ctx.globalAlpha = alpha * 0.86;
    ctx.drawImage(
      skyCloud,
      rx - skyCloud.width,
      ry - skyCloud.height,
      skyCloud.width * 2,
      skyCloud.height * 2
    );
  }

  // 3. Celestial Sun + Moon Convergence -> Eclipse Merge -> Massive Crimson Blood Moon (held 10s!)
  const moonCx = cx;
  const moonCy = cy - 122;

  if (elapsedMs < 2450) {
    // 0..2450ms: Golden Sun slides from left, Silver Moon slides from right to meet at center!
    const t = Math.min(1, elapsedMs / 2250);
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const sep = Math.round((1 - ease) * 96);

    const sun = getSunSprite();
    const moon = getSilverMoonSprite();
    const sunX = moonCx - sep - Math.round(sun.width / 2);
    const sunY = moonCy - Math.round(sun.height / 2);
    const moonX = moonCx + sep - Math.round(moon.width / 2);
    const moonY = moonCy - Math.round(moon.height / 2);

    ctx.globalAlpha = alpha * Math.max(0.25, 1 - Math.max(0, (elapsedMs - 1950) / 500));
    ctx.drawImage(sun, sunX, sunY);
    ctx.drawImage(moon, moonX, moonY);

    // Expanding crimson-gold eclipse corona ring as Sun & Moon lock together (1750..2450ms)
    if (elapsedMs >= 1750) {
      const ep = (elapsedMs - 1750) / 700;
      const ringR = Math.round(22 + ep * 32);
      ctx.globalAlpha = alpha * Math.sin(ep * Math.PI) * 0.85;
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(moonCx - ringR, moonCy - 2, ringR * 2, 4);
      ctx.fillRect(moonCx - 2, moonCy - ringR, 4, ringR * 2);
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(moonCx - 14, moonCy - 14, 28, 28);
    }
  }

  if (elapsedMs >= 2200) {
    // Merged massive Crimson Blood Moon / Tsukuyomi with circular corona (2200..13600ms -> >10s full glory!)
    const emerge = Math.min(1, (elapsedMs - 2200) / 550);
    const moonFrame = Math.floor(elapsedMs / 240) % 8;
    const bloodMoon = getBloodMoonSprite(moonFrame);
    const bx = moonCx - Math.round(bloodMoon.width / 2);
    const by = moonCy - Math.round(bloodMoon.height / 2);

    ctx.globalAlpha = alpha * Math.min(0.98, 0.35 + emerge * 0.63);
    ctx.drawImage(bloodMoon, bx, by);
  }
  ctx.restore();

  // 4. Back Crow Swarm flying through clouds & Blood Moon sky
  drawCrowSwarmLayer(ctx, charX, charY, elapsedMs, alpha, CROW_SWARM_BACK);
}

/**
 * Draw companion crow flying onto character's outstretched hand & perching for 10s,
 * plus wide swirling front crow flock & drifting raven/crimson feathers.
 */
export function drawAkatsukiFrontEffects(
  ctx: CanvasRenderingContext2D,
  charX: number,
  charY: number,
  elapsedMs: number
): void {
  const alpha = getAkatsukiAppearAlpha(elapsedMs);
  if (alpha <= 0.03) return;

  const cx = Math.round(charX);
  const cy = Math.round(charY);
  const pose = getAkatsukiPoseMetrics(elapsedMs);
  const handWorldX = cx + (pose.rightHandX - 48);
  const handWorldY = cy + (pose.rightHandY - 98);

  // 1. Companion Crow flies from left idle hover spot to perch squarely on character's extended hand!
  const idleCrowX = cx - 35;
  const idleCrowY = cy - 53;

  ctx.save();
  ctx.globalAlpha = alpha;
  if (elapsedMs < 1100) {
    // Arc smoothly from idle shoulder hover to extended hand perch
    const t = Math.min(1, elapsedMs / 1100);
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const arcY = -Math.sin(t * Math.PI) * 16;
    const fx = Math.round(idleCrowX + (handWorldX - idleCrowX) * ease);
    const fy = Math.round(idleCrowY + (handWorldY - 7 - idleCrowY) * ease + arcY);
    drawAkatsukiCompanionCrow(ctx, fx, fy, elapsedMs, 'fly', 1, true);
  } else if (elapsedMs < 13050) {
    // Perched proudly right on top of the outstretched hand for the full 10-second hold!
    const headBob = Math.floor(elapsedMs / 900) % 4 === 2 ? -1 : 0;
    drawAkatsukiCompanionCrow(
      ctx,
      handWorldX + 1,
      handWorldY + 1 + headBob,
      elapsedMs,
      'perch',
      1,
      false
    );
  } else {
    // Return flight smoothly back toward idle shoulder hover
    const t = Math.min(1, (elapsedMs - 13050) / (AKATSUKI_CAST_DURATION_MS - 13050));
    const ease = 1 - Math.pow(1 - t, 2);
    const fx = Math.round(handWorldX + (idleCrowX - handWorldX) * ease);
    const fy = Math.round(handWorldY - 7 + (idleCrowY - (handWorldY - 7)) * ease);
    drawAkatsukiCompanionCrow(ctx, fx, fy, elapsedMs, 'fly', 1, false);
  }
  ctx.restore();

  // 2. Burst of crisp animated crows gradually fanning out around character & Blood Moon
  drawCrowSwarmLayer(ctx, charX, charY, elapsedMs, alpha, CROW_SWARM_FRONT);

  // 3. Drifting black raven & crimson feathers across the wide sky
  if (elapsedMs >= 2600) {
    const fElapsed = Math.floor((elapsedMs - 2600) / 65) * 65;
    ctx.save();
    for (let i = 0; i < FEATHER_SPECS.length; i++) {
      const sp = FEATHER_SPECS[i];
      const p = (((fElapsed / sp.period + sp.phase) % 1) + 1) % 1;
      const fx = Math.round(cx + sp.dx + Math.sin(p * Math.PI * 2 + i) * 7);
      const fy = Math.round(cy - 138 + p * 155);
      const fAlpha = Math.sin(p * Math.PI) * alpha * 0.92;
      if (fAlpha <= 0.1) continue;

      ctx.globalAlpha = fAlpha;
      if (sp.crimson) {
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(fx - 1, fy, 3, 1);
        ctx.fillRect(fx, fy - 1, 1, 3);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(fx, fy, 1, 1);
      } else {
        ctx.fillStyle = '#18181B';
        ctx.fillRect(fx, fy, 3, 1);
        ctx.fillRect(fx + 1, fy + 1, 3, 1);
        ctx.fillStyle = '#3F3F46';
        ctx.fillRect(fx + 1, fy, 1, 1);
      }
    }
    ctx.restore();
  }
}
