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
 * Call with the actual CPU/GPU frame work duration (ms) at the end of a rendered frame.
 * If an older device without navigator.deviceMemory consistently struggles (< ~21 FPS),
 * automatically engages autoLowTier so movement & input stay responsive.
 */
export function reportFrameRenderDuration(workMs: number): void {
  if (lowQualityMode || autoLowTier) return;
  if (workMs > 46) {
    slowFrameStreak++;
    if (slowFrameStreak >= 14) {
      autoLowTier = true;
      slowFrameStreak = 0;
      notifyListeners();
    }
  } else if (workMs < 24 && slowFrameStreak > 0) {
    slowFrameStreak--;
  }
}

export function getEffectiveDpr(viewportWidth = 1280): number {
  const nativeDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  if (lowQualityMode) {
    return viewportWidth >= 1000 ? 0.85 : 1;
  }
  if (hardwareLowSpec || autoLowTier) {
    return 1;
  }
  return Math.min(nativeDpr, 2);
}

export function shouldUseSmoothBlit(): boolean {
  return !lowQualityMode && !hardwareLowSpec && !autoLowTier;
}

export function getTargetFrameIntervalMs(): number {
  if (lowQualityMode) return 1000 / 30;
  if (autoLowTier || hardwareLowSpec) return 1000 / 36;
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
 * Prevents both zoom-out aliasing ("vỡ nét" from dropping 1px rows/cols with
 * nearest-neighbor downscaling) and subpixel camera-pan shimmer ("nhiễu động")
 * while keeping zoomed-in pixel art crisp inside each texel.
 *
 * When `fastMode` is enabled (Low Quality / 2GB RAM / auto-throttled devices),
 * bypasses the intermediate upsample buffer completely for zero extra VRAM and
 * ultra-fast 1-pass hardware blitting.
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

  if (fastMode) {
    if (upBuf.width !== 0 || upBuf.height !== 0) {
      upBuf.width = 0;
      upBuf.height = 0;
    }
    dispCtx.imageSmoothingEnabled = false;
    dispCtx.drawImage(srcCanvas, safeX, safeY, safeW, safeH, 0, 0, dstW, dstH);
    return;
  }

  const displayScale = dstW / safeW;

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
