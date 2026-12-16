const STORAGE_KEY_LOW_QUALITY = 'dhttown_low_quality_v1';

type PerfListener = () => void;

const listeners = new Set<PerfListener>();

function readStoredLowQuality(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY_LOW_QUALITY) === '1';
  } catch {
    return false;
  }
}

let lowQualityMode = readStoredLowQuality();
let autoLowTier = false;
let slowFrameStreak = 0;
let fastFrameStreak = 0;
let warmupUntil = 0;

function detectLowSpecHardware(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const mem = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : null;
  const cores =
    typeof navigator.hardwareConcurrency === 'number'
      ? navigator.hardwareConcurrency
      : null;

  if (mem !== null && mem <= 2) return true;
  if (cores !== null && cores <= 2) return true;
  return false;
}

const hardwareLowSpec = detectLowSpecHardware();

function notifyListeners(): void {
  listeners.forEach((cb) => {
    try {
      cb();
    } catch {
      // Ignore subscriber errors
    }
  });
}

export function subscribePerformanceMode(listener: PerfListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function isLowQualityMode(): boolean {
  return lowQualityMode;
}

export function isLowSpecHardware(): boolean {
  return hardwareLowSpec;
}

export function isAutoLowTier(): boolean {
  return autoLowTier;
}

export function isConstrainedPerfMode(): boolean {
  return lowQualityMode || hardwareLowSpec || autoLowTier;
}

/**
 * Grants a short grace window after entering/building a new map so initial
 * canvas baking, image decoding, and GC never trigger false low-spec lockups.
 */
export function notifyMapTransitionWarmup(durationMs = 2800): void {
  if (typeof performance === 'undefined') return;
  warmupUntil = Math.max(warmupUntil, performance.now() + durationMs);
  slowFrameStreak = 0;
  fastFrameStreak = 0;
}

export function setLowQualityMode(enabled: boolean): void {
  if (lowQualityMode === enabled) return;
  lowQualityMode = enabled;
  try {
    localStorage.setItem(STORAGE_KEY_LOW_QUALITY, enabled ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
  notifyListeners();
}

export function toggleLowQualityMode(): boolean {
  setLowQualityMode(!lowQualityMode);
  return lowQualityMode;
}

/**
 * Tracks actual CPU/GPU frame work duration (ms).
 * Ignores map-load warmup and one-off GC stalls, engages lightweight VRAM/VFX
 * mode only under sustained heavy load, and automatically recovers once smooth.
 */
export function reportFrameRenderDuration(workMs: number): void {
  if (lowQualityMode || typeof performance === 'undefined') return;
  if (performance.now() < warmupUntil) return;
  if (workMs > 180) return;

  if (!autoLowTier) {
    if (workMs > 48) {
      slowFrameStreak++;
      if (slowFrameStreak >= 28) {
        autoLowTier = true;
        slowFrameStreak = 0;
        fastFrameStreak = 0;
        notifyListeners();
      }
    } else if (workMs < 24 && slowFrameStreak > 0) {
      slowFrameStreak = Math.max(0, slowFrameStreak - 1);
    }
  } else {
    if (workMs < 20) {
      fastFrameStreak++;
      if (fastFrameStreak >= 45) {
        autoLowTier = false;
        fastFrameStreak = 0;
        slowFrameStreak = 0;
        notifyListeners();
      }
    } else if (workMs > 36 && fastFrameStreak > 0) {
      fastFrameStreak = Math.max(0, fastFrameStreak - 2);
    }
  }
}

export function getEffectiveDpr(_viewportWidth = 1280): number {
  const nativeDpr =
    typeof window !== 'undefined' ? Math.max(1, window.devicePixelRatio || 1) : 1;
  if (lowQualityMode) {
    // Never dip below 1.0 CSS DPR so text and pixel edges stay crisp (never blurry 0.85)
    return 1;
  }
  if (hardwareLowSpec || autoLowTier) {
    // Preserve sharp Retina text & outlines while cutting fill-rate vs 2x-3x screens
    return Math.min(nativeDpr, 1.35);
  }
  return Math.min(nativeDpr, 2);
}

export function shouldUseSmoothBlit(): boolean {
  return !lowQualityMode && !hardwareLowSpec && !autoLowTier;
}

export function getTargetFrameIntervalMs(): number {
  // Only cap FPS to 30 when user explicitly enables battery-saver Low Quality mode;
  // hardwareLowSpec/autoLowTier keep smooth native VSync while shedding heavy VRAM/VFX.
  if (lowQualityMode) return 1000 / 30;
  return 0;
}

export function getEffectiveHouseHdScale(): 1 | 2 {
  return lowQualityMode || hardwareLowSpec || autoLowTier ? 1 : 2;
}

export function getPlayerSpriteCacheLimit(): number {
  return isConstrainedPerfMode() ? 36 : 96;
}

export function releaseCanvasMemory(
  canvas: HTMLCanvasElement | null | undefined
): void {
  if (!canvas) return;
  if (canvas.width !== 0 || canvas.height !== 0) {
    canvas.width = 0;
    canvas.height = 0;
  }
}

// --- Merged from antiShimmerBlit.ts ---
/**
 * Sharp-bilinear / bandlimited viewport blit for pixel-art & illustrated 2D worlds.
 *
 * When `fastMode` is enabled (2GB RAM / constrained devices), avoids creating any
 * intermediate `upBuf` GPU texture: uses crisp nearest-neighbor when zoomed in (>=1:1)
 * and fast 1-pass filtering only when downscaling below 1:1 so outlines stay clean
 * without stuttering old GPUs.
 */
export function blitViewportSmooth(
  dispCtx: CanvasRenderingContext2D,
  dstW: number,
  dstH: number,
  srcCanvas: HTMLCanvasElement,
  srcX: number,
  srcY: number,
  srcW: number,
  srcH: number,
  upBuf: HTMLCanvasElement,
  fastMode = false
): void {
  dispCtx.clearRect(0, 0, dstW, dstH);
  if (dstW <= 0 || dstH <= 0 || srcW <= 0 || srcH <= 0) return;

  const safeX = Math.max(0, srcX);
  const safeY = Math.max(0, srcY);
  const safeW = Math.max(1, Math.min(srcW, srcCanvas.width - safeX));
  const safeH = Math.max(1, Math.min(srcH, srcCanvas.height - safeY));
  const displayScale = dstW / safeW;

  if (fastMode) {
    if (upBuf.width !== 0 || upBuf.height !== 0) {
      upBuf.width = 0;
      upBuf.height = 0;
    }
    if (displayScale < 0.96) {
      // Downscaling (e.g. 2x backing buffer -> 1x screen): 1-pass smoothing prevents pixel breakup
      dispCtx.imageSmoothingEnabled = true;
      dispCtx.imageSmoothingQuality = 'medium';
    } else {
      // Zoomed in or 1:1: nearest-neighbor keeps pixel art razor-sharp with zero blur
      dispCtx.imageSmoothingEnabled = false;
    }
    dispCtx.drawImage(srcCanvas, safeX, safeY, safeW, safeH, 0, 0, dstW, dstH);
    return;
  }

  // Zoomed out or ~1:1: direct medium-quality filtering prevents line breakup without stalling old GPUs
  if (displayScale <= 1.25) {
    if (upBuf.width !== 0 || upBuf.height !== 0) {
      upBuf.width = 0;
      upBuf.height = 0;
    }
    dispCtx.imageSmoothingEnabled = true;
    dispCtx.imageSmoothingQuality = 'medium';
    dispCtx.drawImage(srcCanvas, safeX, safeY, safeW, safeH, 0, 0, dstW, dstH);
    return;
  }

  // Zoomed in: cap intermediate upsample buffer to <= 1920x1200 so 2x HD world buffers
  // (such as HouseGameplayCanvas) never blow up to 4K/6K textures on low-RAM GPUs.
  const desiredScale = displayScale > 2.25 ? 3 : 2;
  const ix = Math.floor(safeX);
  const iy = Math.floor(safeY);
  const sliceW = Math.max(1, Math.min(srcCanvas.width - ix, Math.ceil(safeX - ix + safeW) + 1));
  const sliceH = Math.max(1, Math.min(srcCanvas.height - iy, Math.ceil(safeY - iy + safeH) + 1));

  let upScale = desiredScale;
  while (upScale > 1 && (sliceW * upScale > 1920 || sliceH * upScale > 1200)) {
    upScale--;
  }

  if (upScale <= 1) {
    if (upBuf.width !== 0 || upBuf.height !== 0) {
      upBuf.width = 0;
      upBuf.height = 0;
    }
    dispCtx.imageSmoothingEnabled = true;
    dispCtx.imageSmoothingQuality = 'medium';
    dispCtx.drawImage(srcCanvas, safeX, safeY, safeW, safeH, 0, 0, dstW, dstH);
    return;
  }

  const targetUpW = sliceW * upScale;
  const targetUpH = sliceH * upScale;
  if (upBuf.width !== targetUpW || upBuf.height !== targetUpH) {
    upBuf.width = targetUpW;
    upBuf.height = targetUpH;
  }

  const uCtx = upBuf.getContext('2d');
  if (!uCtx) {
    dispCtx.imageSmoothingEnabled = true;
    dispCtx.imageSmoothingQuality = 'medium';
    dispCtx.drawImage(srcCanvas, safeX, safeY, safeW, safeH, 0, 0, dstW, dstH);
    return;
  }

  uCtx.imageSmoothingEnabled = false;
  uCtx.clearRect(0, 0, targetUpW, targetUpH);
  uCtx.drawImage(srcCanvas, ix, iy, sliceW, sliceH, 0, 0, targetUpW, targetUpH);

  const subX = (safeX - ix) * upScale;
  const subY = (safeY - iy) * upScale;
  const subW = Math.min(safeW * upScale, targetUpW - subX);
  const subH = Math.min(safeH * upScale, targetUpH - subY);

  dispCtx.imageSmoothingEnabled = true;
  dispCtx.imageSmoothingQuality = 'medium';
  dispCtx.drawImage(upBuf, subX, subY, subW, subH, 0, 0, dstW, dstH);
}
