// ===== MERGED FROM: src/engine/performanceSettings.ts =====
const STORAGE_KEY_LOW_QUALITY = 'dhttown_low_quality_v1';

type PerfListener = () => void;

const perfListeners = new Set<PerfListener>();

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
  perfListeners.forEach((cb) => {
    try {
      cb();
    } catch {
      // Ignore subscriber errors
    }
  });
}

export function subscribePerformanceMode(listener: PerfListener): () => void {
  perfListeners.add(listener);
  return () => {
    perfListeners.delete(listener);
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

// ===== MERGED FROM: src/engine/fullscreenManager.ts =====
const SESSION_OPT_OUT_KEY = 'dhttown_fs_optout_v1';
const SESSION_AUTO_TRIED_KEY = 'dhttown_fs_autotried_v1';

type FullscreenListener = (isFullscreen: boolean) => void;

const fullscreenListeners = new Set<FullscreenListener>();

let autoAttemptedMemory = false;
let userOptedOutMemory = false;
let internalExitPending = false;
let guardsInstalled = false;

interface VendorDocument extends Document {
  webkitFullscreenElement?: Element | null;
  mozFullScreenElement?: Element | null;
  msFullscreenElement?: Element | null;
  webkitFullscreenEnabled?: boolean;
  mozFullScreenEnabled?: boolean;
  msFullscreenEnabled?: boolean;
  webkitExitFullscreen?: () => Promise<void> | void;
  mozCancelFullScreen?: () => Promise<void> | void;
  msExitFullscreen?: () => Promise<void> | void;
}

interface VendorElement extends HTMLElement {
  webkitRequestFullscreen?: (options?: FullscreenOptions) => Promise<void> | void;
  mozRequestFullScreen?: () => Promise<void> | void;
  msRequestFullscreen?: () => Promise<void> | void;
}

function readSessionFlag(key: string): boolean {
  try {
    return sessionStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function writeSessionFlag(key: string, value: boolean): void {
  try {
    if (value) {
      sessionStorage.setItem(key, '1');
    } else {
      sessionStorage.removeItem(key);
    }
  } catch {
    // Ignore restricted storage (e.g. private browsing / iframe)
  }
}

userOptedOutMemory = readSessionFlag(SESSION_OPT_OUT_KEY);
autoAttemptedMemory = readSessionFlag(SESSION_AUTO_TRIED_KEY);

export function getFullscreenElement(): Element | null {
  if (typeof document === 'undefined') return null;
  const doc = document as VendorDocument;
  return (
    doc.fullscreenElement ??
    doc.webkitFullscreenElement ??
    doc.mozFullScreenElement ??
    doc.msFullscreenElement ??
    null
  );
}

export function isFullscreenActive(): boolean {
  return Boolean(getFullscreenElement());
}

export function isStandaloneDisplayMode(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = navigator as Navigator & { standalone?: boolean };
  return (
    nav.standalone === true ||
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.matchMedia?.('(display-mode: fullscreen)').matches ||
    false
  );
}

export function isTabletOrMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIpad =
    /iPad/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isTouchHandheld =
    navigator.maxTouchPoints > 0 &&
    /Mobi|Tablet|Silk|Kindle|PlayBook|Touch/i.test(ua);
  return isIpad || isAndroid || isTouchHandheld;
}

export function isFullscreenSupported(target?: HTMLElement | null): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as VendorDocument;
  const enabledFlag =
    doc.fullscreenEnabled ??
    doc.webkitFullscreenEnabled ??
    doc.mozFullScreenEnabled ??
    doc.msFullscreenEnabled;

  if (enabledFlag === false) return false;

  const el = (target ?? doc.documentElement) as VendorElement | null;
  if (!el) return false;

  return Boolean(
    el.requestFullscreen ||
      el.webkitRequestFullscreen ||
      el.mozRequestFullScreen ||
      el.msRequestFullscreen
  );
}

function isEditableElement(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    return true;
  }
  return el instanceof HTMLElement && el.isContentEditable;
}

function notifyFullscreenListeners(): void {
  const active = isFullscreenActive();
  fullscreenListeners.forEach((cb) => {
    try {
      cb(active);
    } catch {
      // Ignore subscriber errors
    }
  });
}

function dispatchViewportSync(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event('resize'));
  window.setTimeout(() => {
    window.dispatchEvent(new Event('resize'));
  }, 90);
}

export function subscribeFullscreenChange(
  listener: FullscreenListener
): () => void {
  fullscreenListeners.add(listener);
  return () => {
    fullscreenListeners.delete(listener);
  };
}

export function hasUserOptedOutFullscreen(): boolean {
  return userOptedOutMemory;
}

export function clearFullscreenOptOut(): void {
  userOptedOutMemory = false;
  writeSessionFlag(SESSION_OPT_OUT_KEY, false);
}

export async function requestSafeFullscreen(
  target?: HTMLElement | null,
  options?: { userInitiated?: boolean }
): Promise<boolean> {
  if (typeof document === 'undefined') return false;

  // Anti-phishing guard: never enter fullscreen while a text input is focused
  if (isEditableElement(document.activeElement)) {
    return false;
  }

  if (isFullscreenActive()) {
    return true;
  }

  if (options?.userInitiated) {
    clearFullscreenOptOut();
  }

  const el = (target ?? document.documentElement) as VendorElement | null;
  if (!el || !isFullscreenSupported(el)) {
    return false;
  }

  try {
    if (el.requestFullscreen) {
      try {
        await el.requestFullscreen({ navigationUI: 'hide' });
      } catch {
        await el.requestFullscreen();
      }
    } else if (el.webkitRequestFullscreen) {
      await Promise.resolve(el.webkitRequestFullscreen());
    } else if (el.mozRequestFullScreen) {
      await Promise.resolve(el.mozRequestFullScreen());
    } else if (el.msRequestFullscreen) {
      await Promise.resolve(el.msRequestFullscreen());
    }
  } catch {
    return false;
  }

  // Optional progressive enhancement: lock landscape on supported Android browsers once fullscreen
  if (isTabletOrMobileDevice() && isFullscreenActive()) {
    try {
      const orientation = screen.orientation as ScreenOrientation & {
        lock?: (mode: string) => Promise<void>;
      };
      if (orientation && typeof orientation.lock === 'function') {
        orientation.lock('landscape').catch(() => {});
      }
    } catch {
      // Ignore on browsers that disallow orientation.lock (Safari/Desktop)
    }
  }

  return isFullscreenActive();
}

export async function exitSafeFullscreen(
  reason: 'user' | 'input_safety' = 'user'
): Promise<void> {
  if (typeof document === 'undefined') return;
  const doc = document as VendorDocument;

  if (!getFullscreenElement()) {
    if (reason === 'user') {
      userOptedOutMemory = true;
      writeSessionFlag(SESSION_OPT_OUT_KEY, true);
    }
    return;
  }

  internalExitPending = reason === 'input_safety';
  if (reason === 'user') {
    userOptedOutMemory = true;
    writeSessionFlag(SESSION_OPT_OUT_KEY, true);
  }

  try {
    if (doc.exitFullscreen) {
      await doc.exitFullscreen();
    } else if (doc.webkitExitFullscreen) {
      await Promise.resolve(doc.webkitExitFullscreen());
    } else if (doc.mozCancelFullScreen) {
      await Promise.resolve(doc.mozCancelFullScreen());
    } else if (doc.msExitFullscreen) {
      await Promise.resolve(doc.msExitFullscreen());
    }
  } catch {
    internalExitPending = false;
  }
}

/**
 * Automatically enters safe fullscreen ONCE on the first trusted tap/click
 * on Android / iPad touch devices, and never forces re-entry if the user exits.
 */
export async function tryAutoFullscreenOnTouchClick(
  eventTarget: EventTarget | null,
  isTrusted: boolean,
  container?: HTMLElement | null
): Promise<boolean> {
  if (!isTrusted) return false;
  if (!isTabletOrMobileDevice()) return false;
  if (isStandaloneDisplayMode()) return false;
  if (autoAttemptedMemory || userOptedOutMemory) return false;
  if (isFullscreenActive()) {
    autoAttemptedMemory = true;
    writeSessionFlag(SESSION_AUTO_TRIED_KEY, true);
    return true;
  }

  if (eventTarget instanceof Element) {
    if (
      isEditableElement(eventTarget) ||
      eventTarget.closest('[data-no-auto-fullscreen="true"]') ||
      eventTarget.closest('input, textarea, select, a')
    ) {
      return false;
    }
  }

  autoAttemptedMemory = true;
  writeSessionFlag(SESSION_AUTO_TRIED_KEY, true);

  if (!isFullscreenSupported(container)) {
    // Fallback for browsers without Element Fullscreen (e.g. older iOS): nudge browser chrome
    try {
      window.scrollTo(0, 1);
    } catch {
      // Ignore
    }
    return false;
  }

  return requestSafeFullscreen(container);
}

/**
 * Installs global anti-phishing & stability guards:
 * 1. Immediately exits fullscreen whenever any text input receives focus, so browsers
 *    never suspect fullscreen input spoofing or block keyboard entry.
 * 2. Respects manual ESC / Back exits without re-forcing fullscreen.
 * 3. Synchronizes canvas dimensions smoothly on fullscreen transitions.
 */
export function installFullscreenSafetyGuards(): () => void {
  if (typeof document === 'undefined') return () => {};
  if (guardsInstalled) return () => {};
  guardsInstalled = true;

  let prevActive = isFullscreenActive();

  const onFullscreenChange = () => {
    const nextActive = isFullscreenActive();
    if (prevActive && !nextActive) {
      if (internalExitPending) {
        internalExitPending = false;
      } else {
        // User pressed ESC / Back or browser exited fullscreen -> honor choice for this session
        userOptedOutMemory = true;
        writeSessionFlag(SESSION_OPT_OUT_KEY, true);
      }
    }
    prevActive = nextActive;
    notifyFullscreenListeners();
    dispatchViewportSync();
  };

  const onFocusIn = (e: FocusEvent) => {
    const target = e.target as Element | null;
    if (isEditableElement(target) && isFullscreenActive()) {
      void exitSafeFullscreen('input_safety');
    }
  };

  const onFocusOut = (e: FocusEvent) => {
    const target = e.target as Element | null;
    if (!isEditableElement(target)) return;
    window.setTimeout(() => {
      if (!isEditableElement(document.activeElement)) {
        try {
          window.scrollTo(0, 0);
        } catch {
          // Ignore
        }
        dispatchViewportSync();
      }
    }, 80);
  };

  document.addEventListener('fullscreenchange', onFullscreenChange);
  document.addEventListener('webkitfullscreenchange', onFullscreenChange);
  document.addEventListener('focusin', onFocusIn);
  document.addEventListener('focusout', onFocusOut);

  return () => {
    guardsInstalled = false;
    document.removeEventListener('fullscreenchange', onFullscreenChange);
    document.removeEventListener('webkitfullscreenchange', onFullscreenChange);
    document.removeEventListener('focusin', onFocusIn);
    document.removeEventListener('focusout', onFocusOut);
  };
}
