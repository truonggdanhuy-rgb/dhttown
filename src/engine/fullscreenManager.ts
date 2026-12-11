const SESSION_OPT_OUT_KEY = 'dhttown_fs_optout_v1';
const SESSION_AUTO_TRIED_KEY = 'dhttown_fs_autotried_v1';

type FullscreenListener = (isFullscreen: boolean) => void;

const listeners = new Set<FullscreenListener>();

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
  listeners.forEach((cb) => {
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
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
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
