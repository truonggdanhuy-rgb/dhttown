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
