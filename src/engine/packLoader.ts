import { AvatarConfig, HairStyleId } from '../types/avatar';
import {
  registerOutfitImageRefreshHook,
  registerUnifiedOutfitPack,
  UnifiedOutfitDefinition,
} from './unifiedOutfitEngine';

export interface PackManifestPackEntry {
  id: string;
  file: string;
  label?: string;
  count?: number;
}

export interface PackManifestSetEntry {
  presetId: string;
  label: string;
  tier: 'basic' | 'premium' | 'supreme';
  price: number;
  subtitle?: string;
  packId: string;
  apply: Pick<
    AvatarConfig,
    'setId' | 'topId' | 'bottomId' | 'shoesId' | 'headwearId' | 'backId' | 'handId'
  > &
    Partial<Pick<AvatarConfig, 'hairStyle' | 'hairColor'>>;
}

export interface PackManifestHairEntry {
  id: HairStyleId;
  label: string;
  gender: 'male' | 'female' | 'unisex';
  price: number;
  packId: string;
}

export interface PackManifest {
  version: number;
  packsBaseUrl?: string;
  packs: PackManifestPackEntry[];
  sets: PackManifestSetEntry[];
  hairs?: PackManifestHairEntry[];
}

export interface OutfitPackFile {
  packId: string;
  version?: number;
  outfits: UnifiedOutfitDefinition[];
}

let manifestCache: PackManifest | null = null;
let manifestPromise: Promise<PackManifest | null> | null = null;

const packFileById = new Map<string, string>();
const packIdByKey = new Map<string, string>();
const loadedPacks = new Set<string>();
const inflightPacks = new Map<string, Promise<boolean>>();
const listeners = new Set<() => void>();

function notifyListeners(): void {
  listeners.forEach((cb) => {
    try {
      cb();
    } catch {
      // Ignore subscriber errors
    }
  });
}

export function triggerPackRefresh(): void {
  notifyListeners();
}

registerOutfitImageRefreshHook(triggerPackRefresh);

export function subscribePackLoaded(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function indexManifest(manifest: PackManifest): void {
  packFileById.clear();
  packIdByKey.clear();

  for (let i = 0; i < manifest.packs.length; i++) {
    const p = manifest.packs[i];
    packFileById.set(p.id, p.file);
  }

  for (let i = 0; i < manifest.sets.length; i++) {
    const s = manifest.sets[i];
    if (s.apply.setId && s.apply.setId !== 'none') {
      packIdByKey.set(`set:${s.apply.setId}`, s.packId);
    }
    if (s.apply.topId && s.apply.topId !== 'none') {
      packIdByKey.set(`top:${s.apply.topId}`, s.packId);
    }
    if (s.apply.bottomId && s.apply.bottomId !== 'none') {
      packIdByKey.set(`bottom:${s.apply.bottomId}`, s.packId);
    }
    if (s.apply.hairStyle && s.apply.hairStyle !== 'bald') {
      packIdByKey.set(`hair:${s.apply.hairStyle}`, s.packId);
    }
  }

  if (manifest.hairs) {
    for (let i = 0; i < manifest.hairs.length; i++) {
      const h = manifest.hairs[i];
      packIdByKey.set(`hair:${h.id}`, h.packId);
    }
  }
}

export async function loadPackManifest(): Promise<PackManifest | null> {
  if (manifestCache) return manifestCache;
  if (manifestPromise) return manifestPromise;

  manifestPromise = (async () => {
    try {
      const res = await fetch('./packs/manifest.json', { cache: 'no-cache' });
      if (!res.ok) return null;
      const data = (await res.json()) as PackManifest;
      if (!data || !Array.isArray(data.packs)) return null;
      manifestCache = data;
      indexManifest(data);
      notifyListeners();
      return data;
    } catch {
      return null;
    } finally {
      manifestPromise = null;
    }
  })();

  return manifestPromise;
}

export function getCachedPackManifest(): PackManifest | null {
  return manifestCache;
}

export function getDynamicPackSets(): PackManifestSetEntry[] {
  return manifestCache?.sets ?? [];
}

export function getDynamicPackHairs(): PackManifestHairEntry[] {
  return manifestCache?.hairs ?? [];
}

export async function ensurePackLoaded(packId: string): Promise<boolean> {
  if (!packId) return false;
  if (loadedPacks.has(packId)) return true;

  const existing = inflightPacks.get(packId);
  if (existing) return existing;

  const p = (async () => {
    try {
      if (!manifestCache) {
        await loadPackManifest();
      }
      const file = packFileById.get(packId);
      if (!file) return false;

      const baseUrl = manifestCache?.packsBaseUrl ?? './packs/';
      const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
      const url = file.startsWith('http://') || file.startsWith('https://')
        ? file
        : `${normalizedBase}${file.replace(/^\.?\//, '')}`;

      const res = await fetch(url);
      if (!res.ok) return false;
      const packData = (await res.json()) as OutfitPackFile | UnifiedOutfitDefinition[];
      const outfits = Array.isArray(packData) ? packData : packData.outfits;
      if (!Array.isArray(outfits)) return false;

      registerUnifiedOutfitPack(outfits);
      loadedPacks.add(packId);
      notifyListeners();
      return true;
    } catch {
      return false;
    } finally {
      inflightPacks.delete(packId);
    }
  })();

  inflightPacks.set(packId, p);
  return p;
}

/**
 * Call safely inside renderers or components: if `config` references any set/top/bottom/hair
 * from an external JSON pack that isn't loaded yet, kicks off a background fetch and
 * notifies subscribers when ready.
 */
export function ensureOutfitPackForConfig(
  config: Partial<Pick<AvatarConfig, 'setId' | 'topId' | 'bottomId' | 'hairStyle'>>
): void {
  if (!manifestCache) {
    if (!manifestPromise) {
      void loadPackManifest();
    }
    return;
  }

  const candidateKeys: string[] = [];
  if (config.setId && config.setId !== 'none') {
    candidateKeys.push(`set:${config.setId}`);
  }
  if (config.topId && config.topId !== 'none') {
    candidateKeys.push(`top:${config.topId}`);
  }
  if (config.bottomId && config.bottomId !== 'none') {
    candidateKeys.push(`bottom:${config.bottomId}`);
  }
  if (config.hairStyle && config.hairStyle !== 'bald') {
    candidateKeys.push(`hair:${config.hairStyle}`);
  }

  for (let i = 0; i < candidateKeys.length; i++) {
    const packId = packIdByKey.get(candidateKeys[i]);
    if (packId && !loadedPacks.has(packId)) {
      void ensurePackLoaded(packId);
    }
  }
}

// ============================================================================
// EXTERNAL MOUNTS LOADER (public/mounts/manifest.json — zero new files in src/)
// ============================================================================

export type ExternalMountRank = 'A' | 'S' | 'S+' | 'S++';

export interface ExternalMountSpriteConfig {
  /** Image file relative to mountsBaseUrl (e.g. "cloud_swan.png") or full URL */
  image: string;
  /** Optional back-view image; falls back to `image` */
  backImage?: string;
  /** Optional shop thumbnail image; falls back to `image` */
  thumbImage?: string;
  /** Render layer relative to character */
  renderLayer?: 'under' | 'over';
  /** Rider pose on the mount */
  pose?: 'stand' | 'sit' | 'hover';
  /** Gentle bob height & amplitude in logical pixels */
  bobLiftPx?: number;
  bobAmpPx?: number;
  periodMs?: number;
  /** Logical draw dimensions & anchor offset relative to rider center (48, 74 + bodyY) */
  drawW?: number;
  drawH?: number;
  anchorDx?: number;
  anchorDy?: number;
  /** Optional subtle sparkle accent color */
  sparkleColor?: string;
}

export interface ExternalMountEntry {
  id: string;
  name: string;
  rank: ExternalMountRank;
  priceCoins: number;
  speedMultiplier?: number;
  speedBonusLabel?: string;
  comingSoon?: boolean;
  sprite: ExternalMountSpriteConfig;
}

export interface MountManifest {
  version: number;
  mountsBaseUrl?: string;
  mounts: ExternalMountEntry[];
}

let mountManifestCache: MountManifest | null = null;
let mountManifestPromise: Promise<MountManifest | null> | null = null;
const externalMountById = new Map<string, ExternalMountEntry>();
const mountImageCache = new Map<string, HTMLImageElement>();
const mountImageFailed = new Set<string>();

export async function loadMountManifest(): Promise<MountManifest | null> {
  if (mountManifestCache) return mountManifestCache;
  if (mountManifestPromise) return mountManifestPromise;

  mountManifestPromise = (async () => {
    try {
      const res = await fetch('./mounts/manifest.json', { cache: 'no-cache' });
      if (!res.ok) return null;
      const data = (await res.json()) as MountManifest;
      if (!data || !Array.isArray(data.mounts)) return null;
      mountManifestCache = data;
      externalMountById.clear();
      for (let i = 0; i < data.mounts.length; i++) {
        const m = data.mounts[i];
        if (m && typeof m.id === 'string' && m.id && m.id !== 'none' && m.sprite?.image) {
          externalMountById.set(m.id, m);
        }
      }
      notifyListeners();
      return data;
    } catch {
      return null;
    } finally {
      mountManifestPromise = null;
    }
  })();

  return mountManifestPromise;
}

export function getDynamicMounts(): ExternalMountEntry[] {
  return mountManifestCache?.mounts ?? [];
}

export function getExternalMountEntry(mountId?: string | null): ExternalMountEntry | undefined {
  if (!mountId || mountId === 'none') return undefined;
  const found = externalMountById.get(mountId);
  if (!found && !mountManifestCache && !mountManifestPromise) {
    void loadMountManifest();
  }
  return found;
}

export function resolveMountAssetUrl(file: string): string {
  if (!file) return '';
  if (file.startsWith('http://') || file.startsWith('https://') || file.startsWith('data:')) {
    return file;
  }
  const baseUrl = mountManifestCache?.mountsBaseUrl ?? './mounts/';
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${normalizedBase}${file.replace(/^\.?\//, '')}`;
}

export function getLoadedMountSpriteImage(file?: string): HTMLImageElement | null {
  if (!file) return null;
  const url = resolveMountAssetUrl(file);
  if (!url || mountImageFailed.has(url)) return null;
  const cached = mountImageCache.get(url);
  if (cached) {
    return cached.complete && cached.naturalWidth > 0 ? cached : null;
  }
  const img = new Image();
  img.onload = () => {
    notifyListeners();
  };
  img.onerror = () => {
    mountImageFailed.add(url);
  };
  mountImageCache.set(url, img);
  img.src = url;
  return null;
}

