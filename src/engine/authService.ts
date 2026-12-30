import { createClient, SupabaseClient, RealtimeChannel } from '@supabase/supabase-js';
import type { BankState } from '../components/UtilityModals';
import { AvatarConfig, BackId, BottomId, FurnitureItemId, HairStyleId, HandId, HeadwearId, PlacedFurnitureItem, TopId } from '../types/avatar';
import { NameStickerItemId, PlayerProgressState } from '../data/gameSystems';
import { FishInventoryMap, JewelryInventoryMap, OreInventoryMap, PlayerUpgradesState, PlayerMountsState } from '../data/activityCatalogs';
import { PlayerPetsState } from '../data/petCatalog';
import { DailyVillageOrderState, OxcartOrdersState } from '../data/xomCuiOrders';
import { RestaurantSavedState } from '../data/restaurantCatalog';

// ===== MERGED FROM: src/engine/supabaseClient.ts =====
const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const rawAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

const hasValidUrl =
  rawUrl.startsWith('https://') &&
  !rawUrl.includes('YOUR_PROJECT_ID') &&
  rawUrl.includes('.');
const hasValidKey =
  rawAnonKey.length >= 20 && !rawAnonKey.includes('YOUR_SUPABASE_ANON_KEY');

let cachedClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return hasValidUrl && hasValidKey;
}

export function getSupabaseRestConfig(): { url: string; anonKey: string } | null {
  if (!isSupabaseConfigured()) return null;
  return {
    url: rawUrl.replace(/\/+$/, ''),
    anonKey: rawAnonKey,
  };
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!cachedClient) {
    cachedClient = createClient(rawUrl, rawAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      realtime: {
        params: {
          eventsPerSecond: 30,
        },
      },
    });
  }
  return cachedClient;
}

// ===== MERGED FROM: src/engine/sessionGuard.ts =====
const BROADCAST_CHANNEL_NAME = 'dhttown_session_lock_v1';
const OWNER_STORAGE_PREFIX = 'dhttown_session_owner_v1:';

interface SessionLockMessage {
  type: 'claim';
  publicId: string;
  cid: string;
  claimedAt: number;
}

interface RealtimeClaimPayload {
  cid: string;
  claimedAt: number;
  fresh?: boolean;
  targetCid?: string;
}

interface SessionPresenceMeta {
  cid?: string;
  claimedAt?: number;
  freshWindow?: boolean;
}

function generateClientInstanceId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `cid_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export class AccountSessionGuard {
  private readonly publicId: string;
  private readonly mode: 'supabase' | 'local';
  private readonly clientId: string;
  private readonly claimedAt: number;
  private readonly onDisplaced: (reason: string) => void;

  private destroyed = false;
  private displaced = false;
  private hasSubscribedOnce = false;

  private bc: BroadcastChannel | null = null;
  private storageListener: ((e: StorageEvent) => void) | null = null;
  private channel: RealtimeChannel | null = null;
  private timers: number[] = [];

  constructor(
    publicId: string,
    mode: 'supabase' | 'local',
    onDisplaced: (reason: string) => void
  ) {
    this.publicId = publicId;
    this.mode = mode;
    this.clientId = generateClientInstanceId();
    this.claimedAt = Date.now();
    this.onDisplaced = onDisplaced;

    this.setupBrowserTabLock();
    if (this.mode === 'supabase') {
      this.setupSupabaseSessionChannel();
    }
  }

  private triggerDisplaced(reason: string): void {
    if (this.destroyed || this.displaced) return;
    this.displaced = true;
    this.onDisplaced(reason);
  }

  private setupBrowserTabLock(): void {
    const ownerKey = `${OWNER_STORAGE_PREFIX}${this.publicId}`;
    const claimMsg: SessionLockMessage = {
      type: 'claim',
      publicId: this.publicId,
      cid: this.clientId,
      claimedAt: this.claimedAt,
    };

    try {
      // Only stores ephemeral tab instance ID & timestamp (no auth/session token)
      localStorage.setItem(
        ownerKey,
        JSON.stringify({ cid: this.clientId, claimedAt: this.claimedAt })
      );
    } catch {
      // Ignore storage quota errors
    }

    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
        bc.onmessage = (ev: MessageEvent<unknown>) => {
          if (this.destroyed || this.displaced) return;
          const msg = ev.data as Partial<SessionLockMessage> | null;
          if (
            msg &&
            msg.type === 'claim' &&
            msg.publicId === this.publicId &&
            typeof msg.cid === 'string' &&
            msg.cid !== this.clientId
          ) {
            this.triggerDisplaced(
              'Tài khoản này vừa được đăng nhập ở một tab hoặc cửa sổ khác. Phiên hiện tại đã tự động đăng xuất để bảo vệ tiến trình.'
            );
          }
        };
        bc.postMessage(claimMsg);
        this.bc = bc;
      } catch {
        this.bc = null;
      }
    }

    if (typeof window !== 'undefined') {
      const onStorage = (e: StorageEvent) => {
        if (this.destroyed || this.displaced) return;
        if (e.key !== ownerKey || !e.newValue) return;
        try {
          const parsed = JSON.parse(e.newValue) as {
            cid?: string;
            claimedAt?: number;
          } | null;
          if (
            parsed &&
            typeof parsed.cid === 'string' &&
            parsed.cid !== this.clientId
          ) {
            this.triggerDisplaced(
              'Tài khoản này vừa được đăng nhập ở một tab trình duyệt khác. Phiên hiện tại đã tự động đăng xuất để bảo vệ tiến trình.'
            );
          }
        } catch {
          // Ignore malformed storage entry
        }
      };
      window.addEventListener('storage', onStorage);
      this.storageListener = onStorage;
    }
  }

  private setupSupabaseSessionChannel(): void {
    const supabase = getSupabaseClient();
    if (!supabase || !isSupabaseConfigured() || !this.publicId) return;

    const topic = `dhttown:session:${this.publicId}`;
    const channel = supabase.channel(topic, {
      config: {
        broadcast: { self: false, ack: false },
        presence: { key: this.clientId },
      },
    });

    const sendClaim = (fresh: boolean, targetCid?: string) => {
      if (this.destroyed || this.displaced) return;
      const payload: RealtimeClaimPayload = {
        cid: this.clientId,
        claimedAt: this.claimedAt,
        fresh,
        ...(targetCid ? { targetCid } : {}),
      };
      void channel.send({
        type: 'broadcast',
        event: 'session_claimed',
        payload,
      });
    };

    const inspectPresence = () => {
      if (this.destroyed || this.displaced) return;
      const state = channel.presenceState<SessionPresenceMeta>();
      const myAgeMs = Date.now() - this.claimedAt;

      for (const [key, entries] of Object.entries(state)) {
        if (!key || key === this.clientId) continue;
        for (const meta of entries) {
          const peerCid = typeof meta?.cid === 'string' ? meta.cid : key;
          if (!peerCid || peerCid === this.clientId) continue;
          const peerClaimedAt =
            typeof meta?.claimedAt === 'number' ? meta.claimedAt : 0;
          const peerFresh = meta?.freshWindow === true;

          const peerIsNewer =
            (peerFresh && myAgeMs > 1500) ||
            peerClaimedAt > this.claimedAt + 1200;

          if (peerIsNewer) {
            this.triggerDisplaced(
              'Tài khoản này vừa được đăng nhập ở một thiết bị khác. Phiên hiện tại đã tự động đăng xuất để bảo vệ tiến trình.'
            );
            return;
          }

          // If this tab is clearly the newer session and an older sleeping tab reconnected, kick it
          const selfIsNewer =
            myAgeMs <= 3000 ||
            (!peerFresh && this.claimedAt > peerClaimedAt + 1200);
          if (selfIsNewer) {
            sendClaim(true, peerCid);
          }
        }
      }
    };

    channel.on('broadcast', { event: 'session_claimed' }, ({ payload }) => {
      if (this.destroyed || this.displaced || !payload) return;
      const p = payload as Partial<RealtimeClaimPayload>;
      if (typeof p.cid !== 'string' || p.cid === this.clientId) return;

      const myAgeMs = Date.now() - this.claimedAt;
      const peerClaimedAt = typeof p.claimedAt === 'number' ? p.claimedAt : 0;

      if (p.targetCid === this.clientId) {
        this.triggerDisplaced(
          'Tài khoản này đang được sử dụng ở một thiết bị khác. Phiên hiện tại đã tự động đăng xuất để bảo vệ tiến trình.'
        );
        return;
      }

      if (
        p.fresh === true &&
        (myAgeMs > 1200 ||
          peerClaimedAt > this.claimedAt ||
          (peerClaimedAt === this.claimedAt && p.cid > this.clientId))
      ) {
        this.triggerDisplaced(
          'Tài khoản này vừa được đăng nhập ở một thiết bị khác. Phiên hiện tại đã tự động đăng xuất để bảo vệ tiến trình.'
        );
      }
    });

    channel.on('presence', { event: 'sync' }, inspectPresence);
    channel.on('presence', { event: 'join' }, inspectPresence);

    channel.subscribe((status) => {
      if (this.destroyed || this.displaced) return;
      if (status !== 'SUBSCRIBED') return;

      const isInitialConnect = !this.hasSubscribedOnce;
      this.hasSubscribedOnce = true;

      void channel.track({
        cid: this.clientId,
        claimedAt: this.claimedAt,
        freshWindow: isInitialConnect,
      });

      if (isInitialConnect) {
        sendClaim(true);
        const t1 = window.setTimeout(() => sendClaim(true), 450);
        const t2 = window.setTimeout(() => sendClaim(true), 1400);
        const t3 = window.setTimeout(() => {
          if (!this.destroyed && !this.displaced) {
            void channel.track({
              cid: this.clientId,
              claimedAt: this.claimedAt,
              freshWindow: false,
            });
          }
        }, 2600);
        this.timers.push(t1, t2, t3);
      }
    });

    this.channel = channel;
  }

  public destroy(): void {
    this.destroyed = true;
    for (const id of this.timers) {
      window.clearTimeout(id);
    }
    this.timers = [];

    if (this.bc) {
      try {
        this.bc.close();
      } catch {
        // Ignore
      }
      this.bc = null;
    }

    if (this.storageListener && typeof window !== 'undefined') {
      window.removeEventListener('storage', this.storageListener);
      this.storageListener = null;
    }

    if (this.channel) {
      const ch = this.channel;
      this.channel = null;
      const supabase = getSupabaseClient();
      if (supabase) {
        void supabase.removeChannel(ch);
      } else {
        void ch.unsubscribe();
      }
    }
  }
}

// ===== MERGED FROM: src/engine/authService.ts =====
export interface PlayerSession {
  mode: 'supabase' | 'local';
  sessionToken: string;
  publicId: string;
  username: string; // Private login credential: only display to owner in Hồ sơ
  characterName: string;
  needsCharacterName: boolean;
  createdAt: number;
}

export interface PersistedGameState {
  version: number;
  clientSavedAt?: number;
  accountCreatedAt?: number;
  coins: number;
  playerProgress: PlayerProgressState;
  fashion: {
    ownedPresets: string[];
    ownedHairs: HairStyleId[];
    ownedTops: TopId[];
    ownedBottoms: BottomId[];
    ownedHeadwear: HeadwearId[];
    ownedBacks: BackId[];
    ownedHands: HandId[];
    ownedStickers?: NameStickerItemId[];
    avatarConfig: AvatarConfig;
  };
  house: {
    inventoryCounts: Record<FurnitureItemId, number>;
    placedItems: PlacedFurnitureItem[];
  };
  restaurant: RestaurantSavedState;
  fishing: {
    ownsBambooRod: boolean;
    fishInventory: FishInventoryMap;
    fishingStamina: number;
    fishingStaminaUpdatedAt: number;
  };
  mining: {
    ownsPickaxe: boolean;
    ownsMetalDetector?: boolean;
    pickaxeDurability: number;
    oreInventory: OreInventoryMap;
    jewelryInventory: JewelryInventoryMap;
    fossils?: Partial<Record<import('../data/activityCatalogs').FossilId, number>>;
    archaeologyBadges?: number;
  };
  upgrades: PlayerUpgradesState;
  pets: PlayerPetsState;
  eggPets?: import('../data/petCatalog').PlayerEggPetsState;
  mounts: PlayerMountsState;
  xomCuiOrders: {
    villageOrders: DailyVillageOrderState;
    oxcartOrders: OxcartOrdersState;
  };
  daily?: DailyState;
  bank?: BankState;
}

export interface DailyQuestProgress {
  fish: number;
  mine: number;
  serve: number;
  oxcart: number;
}

export interface DailyState {
  loginStreak: number;
  lastLoginClaimDate: string | null;
  questDate: string;
  questProgress: DailyQuestProgress;
  claimedQuests: string[];
}

export interface AuthResult {
  ok: boolean;
  error?: string;
  session?: PlayerSession;
  initialState?: Record<string, unknown> | null;
}

export interface ActionResult {
  ok: boolean;
  error?: string;
  sessionExpired?: boolean;
  characterName?: string;
}

export interface SaveStateResult {
  ok: boolean;
  sessionExpired?: boolean;
  error?: string;
}

interface LocalAccountRecord {
  publicId: string;
  username: string;
  saltHex: string;
  passwordHashHex: string;
  characterName: string | null;
  createdAt: number;
}

export interface PendingCloudBackupRecord {
  updatedAt: number;
  state: PersistedGameState;
}

const LOCAL_ACCOUNTS_KEY = 'dhttown_local_accounts_v1';
const LOCAL_STATE_PREFIX = 'dhttown_account_state_v1:';
const PENDING_CLOUD_SYNC_PREFIX = 'dhttown_pending_cloud_sync_v1:';
const LOCAL_LEGACY_MIGRATED_KEY = 'dhttown_legacy_migrated_v1';
const ACCOUNT_CREATED_AT_CACHE_PREFIX = 'dhttown_account_created_at_v1:';

const SESSION_INVALID_REGEX =
  /session|token|expired|invalid|unauthorized|hết hạn|nơi khác|thiết bị khác|đăng nhập lại|phiên/i;

function isSessionInvalidError(message: string, code?: string): boolean {
  if (code === '42501') return true;
  return SESSION_INVALID_REGEX.test(message);
}

export function parseAccountCreatedAtMs(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return raw > 1e12 ? Math.round(raw) : Math.round(raw * 1000);
  }
  if (typeof raw === 'string' && raw.trim()) {
    const asNum = Number(raw);
    if (Number.isFinite(asNum) && asNum > 0) {
      return asNum > 1e12 ? Math.round(asNum) : Math.round(asNum * 1000);
    }
    const parsed = Date.parse(raw);
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }
  return null;
}

function resolveAccountCreatedAt(
  publicId: string,
  rpcCreatedAt: unknown,
  rawState: Record<string, unknown> | null
): number {
  const fromRpc = parseAccountCreatedAtMs(rpcCreatedAt);
  if (fromRpc) {
    try {
      if (publicId) {
        localStorage.setItem(`${ACCOUNT_CREATED_AT_CACHE_PREFIX}${publicId}`, String(fromRpc));
      }
    } catch {
      // Ignore storage errors
    }
    return fromRpc;
  }

  const fromState = parseAccountCreatedAtMs(rawState?.accountCreatedAt);
  if (fromState) {
    try {
      if (publicId) {
        localStorage.setItem(`${ACCOUNT_CREATED_AT_CACHE_PREFIX}${publicId}`, String(fromState));
      }
    } catch {
      // Ignore storage errors
    }
    return fromState;
  }

  if (publicId) {
    try {
      const cached = parseAccountCreatedAtMs(
        localStorage.getItem(`${ACCOUNT_CREATED_AT_CACHE_PREFIX}${publicId}`)
      );
      if (cached) return cached;
    } catch {
      // Ignore storage errors
    }
  }

  const now = Date.now();
  if (publicId) {
    try {
      localStorage.setItem(`${ACCOUNT_CREATED_AT_CACHE_PREFIX}${publicId}`, String(now));
    } catch {
      // Ignore storage errors
    }
  }
  return now;
}

export function extractStateTimestamp(raw: unknown): number {
  if (!raw || typeof raw !== 'object') return 0;
  const val = (raw as Record<string, unknown>).clientSavedAt;
  return typeof val === 'number' && Number.isFinite(val) && val > 0 ? val : 0;
}

export function markPendingCloudBackup(
  publicId: string,
  state: PersistedGameState
): void {
  if (!publicId) return;
  try {
    // Only store game progress JSON (never store auth/session tokens in Web Storage)
    const updatedAt =
      typeof state.clientSavedAt === 'number' && state.clientSavedAt > 0
        ? state.clientSavedAt
        : Date.now();
    const record: PendingCloudBackupRecord = {
      updatedAt,
      state: { ...state, clientSavedAt: updatedAt },
    };
    localStorage.setItem(
      `${PENDING_CLOUD_SYNC_PREFIX}${publicId}`,
      JSON.stringify(record)
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function readPendingCloudBackup(
  publicId: string
): PendingCloudBackupRecord | null {
  if (!publicId) return null;
  try {
    const raw = localStorage.getItem(`${PENDING_CLOUD_SYNC_PREFIX}${publicId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PendingCloudBackupRecord> | null;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.updatedAt !== 'number' ||
      !parsed.state ||
      typeof parsed.state !== 'object'
    ) {
      return null;
    }
    return {
      updatedAt: parsed.updatedAt,
      state: parsed.state as PersistedGameState,
    };
  } catch {
    return null;
  }
}

export function clearPendingCloudBackup(publicId: string): void {
  if (!publicId) return;
  try {
    localStorage.removeItem(`${PENDING_CLOUD_SYNC_PREFIX}${publicId}`);
  } catch {
    // Ignore storage errors
  }
}

const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/;

const CHARACTER_NAME_REGEX = /^[A-Za-z0-9]{1,10}$/;

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function sanitizeCharacterName(raw: string): string {
  return raw.trim();
}

export function isValidCharacterName(raw: string): boolean {
  return CHARACTER_NAME_REGEX.test(sanitizeCharacterName(raw));
}

export function validateUsernameInput(raw: string): string | null {
  const u = normalizeUsername(raw);
  if (!USERNAME_REGEX.test(u)) {
    return 'Tên tài khoản cần 3–20 ký tự (chữ thường không dấu, số hoặc dấu _).';
  }
  return null;
}

export function validatePasswordInput(raw: string): string | null {
  if (raw.length < 6 || raw.length > 72) {
    return 'Mật khẩu phải từ 6 đến 72 ký tự.';
  }
  return null;
}

export function validateCharacterNameInput(raw: string): string | null {
  const clean = sanitizeCharacterName(raw);
  if (!clean) {
    return 'Vui lòng nhập tên nhân vật.';
  }
  if (clean.length > 10) {
    return 'Tên nhân vật tối đa 10 ký tự.';
  }
  if (!CHARACTER_NAME_REGEX.test(clean)) {
    return 'Tên chỉ được gồm chữ cái không dấu (A–Z) và số (0–9).';
  }
  return null;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function generateRandomHex(byteLen = 16): string {
  const arr = new Uint8Array(byteLen);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < byteLen; i++) {
      arr[i] = Math.floor(Math.random() * 256);
    }
  }
  return bytesToHex(arr);
}

function generateUuid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  const h = generateRandomHex(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

async function deriveLocalPasswordHash(
  password: string,
  saltHex: string
): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const enc = new TextEncoder();
    const keyMat = await crypto.subtle.importKey(
      'raw',
      enc.encode(password),
      { name: 'PBKDF2' },
      false,
      ['deriveBits']
    );
    const saltBytes = hexToBytes(saltHex);
    const derived = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: saltBytes.buffer as ArrayBuffer,
        iterations: 100_000,
        hash: 'SHA-256',
      },
      keyMat,
      256
    );
    return bytesToHex(new Uint8Array(derived));
  }
  // Fallback deterministic mixing when SubtleCrypto is unavailable on plain HTTP
  const combined = `${saltHex}:${password}:dhttown_local`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < combined.length; i++) {
    const c = combined.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

function readLocalAccounts(): LocalAccountRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LocalAccountRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocalAccounts(accounts: LocalAccountRecord[]): void {
  try {
    localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

function loadLegacyGameBlobOnce(): Record<string, unknown> | null {
  try {
    if (localStorage.getItem(LOCAL_LEGACY_MIGRATED_KEY) === '1') return null;
    const legacyCoins = localStorage.getItem('dhttown_coins_v1');
    const legacyFashion = localStorage.getItem('dhttown_fashion_state_v1');
    const legacyHouse = localStorage.getItem('dhttown_house_state_v1');
    const legacyFishing = localStorage.getItem('dhttown_fishing_state_v1');
    const legacyMining = localStorage.getItem('dhttown_mining_state_v1');
    const legacyProgress = localStorage.getItem('dhttown_player_progress_v1');
    const legacyUpgrades = localStorage.getItem('dhttown_upgrades_state_v1');
    const legacyPets = localStorage.getItem('dhttown_pets_v1');
    const legacyMounts = localStorage.getItem('dhttown_mounts_v1');
    const legacyRestaurant = localStorage.getItem('dhttown_restaurant_state_v1');
    const legacyOrders = localStorage.getItem('dhttown_xom_cui_orders_v1');

    if (
      !legacyCoins &&
      !legacyFashion &&
      !legacyHouse &&
      !legacyFishing &&
      !legacyMining &&
      !legacyProgress &&
      !legacyRestaurant
    ) {
      return null;
    }

    localStorage.setItem(LOCAL_LEGACY_MIGRATED_KEY, '1');
    const out: Record<string, unknown> = { version: 1 };
    if (legacyCoins !== null) {
      const c = Number(legacyCoins);
      if (Number.isFinite(c) && c >= 0) out.coins = Math.floor(c);
    }
    if (legacyProgress) out.playerProgress = JSON.parse(legacyProgress);
    if (legacyFashion) out.fashion = JSON.parse(legacyFashion);
    if (legacyHouse) out.house = JSON.parse(legacyHouse);
    if (legacyRestaurant) out.restaurant = JSON.parse(legacyRestaurant);
    if (legacyFishing) out.fishing = JSON.parse(legacyFishing);
    if (legacyMining) out.mining = JSON.parse(legacyMining);
    if (legacyUpgrades) out.upgrades = JSON.parse(legacyUpgrades);
    if (legacyPets) out.pets = JSON.parse(legacyPets);
    if (legacyMounts) out.mounts = JSON.parse(legacyMounts);
    if (legacyOrders) out.xomCuiOrders = JSON.parse(legacyOrders);
    return out;
  } catch {
    return null;
  }
}

export async function registerPlayerAccount(
  rawUsername: string,
  password: string
): Promise<AuthResult> {
  const userErr = validateUsernameInput(rawUsername);
  if (userErr) return { ok: false, error: userErr };
  const passErr = validatePasswordInput(password);
  if (passErr) return { ok: false, error: passErr };

  const username = normalizeUsername(rawUsername);
  const supabase = getSupabaseClient();

  if (supabase && isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase.rpc('register_game_account', {
        p_username: username,
        p_password: password,
      });
      if (error) {
        return {
          ok: false,
          error:
            error.message ||
            'Không thể kết nối máy chủ Supabase. Hãy kiểm tra lại bảng SQL.',
        };
      }
      const res = data as Record<string, unknown> | null;
      if (!res || res.ok !== true) {
        return {
          ok: false,
          error:
            typeof res?.error === 'string'
              ? res.error
              : 'Đăng ký tài khoản thất bại.',
        };
      }
      const charName =
        typeof res.characterName === 'string' && res.characterName.trim()
          ? res.characterName.trim()
          : '';
      const rawState =
        res.state && typeof res.state === 'object'
          ? (res.state as Record<string, unknown>)
          : null;
      const publicId = String(res.publicId ?? '');
      const createdAt = resolveAccountCreatedAt(
        publicId,
        res.createdAt ?? res.created_at,
        rawState
      );
      return {
        ok: true,
        session: {
          mode: 'supabase',
          sessionToken: String(res.sessionToken ?? ''),
          publicId,
          username: String(res.username ?? username),
          characterName: charName,
          needsCharacterName: charName.length === 0,
          createdAt,
        },
        initialState:
          rawState && Object.keys(rawState).length > 0 ? rawState : null,
      };
    } catch {
      return {
        ok: false,
        error: 'Mất kết nối tới máy chủ. Vui lòng thử lại.',
      };
    }
  }

  // Local browser mode when Supabase env vars are not yet configured
  const accounts = readLocalAccounts();
  if (accounts.some((a) => a.username === username)) {
    return { ok: false, error: 'Tên tài khoản này đã tồn tại trên máy.' };
  }

  const saltHex = generateRandomHex(16);
  const passwordHashHex = await deriveLocalPasswordHash(password, saltHex);
  const publicId = generateUuid();
  const isFirstAccount = accounts.length === 0;
  const legacyState = isFirstAccount ? loadLegacyGameBlobOnce() : null;
  const createdAt = Date.now();

  accounts.push({
    publicId,
    username,
    saltHex,
    passwordHashHex,
    characterName: null,
    createdAt,
  });
  writeLocalAccounts(accounts);
  if (legacyState) {
    try {
      localStorage.setItem(
        `${LOCAL_STATE_PREFIX}${publicId}`,
        JSON.stringify(legacyState)
      );
    } catch {
      // Ignore quota errors
    }
  }

  return {
    ok: true,
    session: {
      mode: 'local',
      sessionToken: generateRandomHex(24),
      publicId,
      username,
      characterName: '',
      needsCharacterName: true,
      createdAt,
    },
    initialState: legacyState,
  };
}

export async function loginPlayerAccount(
  rawUsername: string,
  password: string
): Promise<AuthResult> {
  const username = normalizeUsername(rawUsername);
  if (!username || !password) {
    return {
      ok: false,
      error: 'Vui lòng nhập đầy đủ tên tài khoản và mật khẩu.',
    };
  }

  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase.rpc('login_game_account', {
        p_username: username,
        p_password: password,
      });
      if (error) {
        return {
          ok: false,
          error: error.message || 'Không thể kết nối máy chủ đăng nhập.',
        };
      }
      const res = data as Record<string, unknown> | null;
      if (!res || res.ok !== true) {
        return {
          ok: false,
          error:
            typeof res?.error === 'string'
              ? res.error
              : 'Sai tên tài khoản hoặc mật khẩu.',
        };
      }
      const charName =
        typeof res.characterName === 'string' && res.characterName.trim()
          ? res.characterName.trim()
          : '';
      const rawState =
        res.state && typeof res.state === 'object'
          ? (res.state as Record<string, unknown>)
          : null;
      const publicId = String(res.publicId ?? '');
      const createdAt = resolveAccountCreatedAt(
        publicId,
        res.createdAt ?? res.created_at,
        rawState
      );
      return {
        ok: true,
        session: {
          mode: 'supabase',
          sessionToken: String(res.sessionToken ?? ''),
          publicId,
          username: String(res.username ?? username),
          characterName: charName,
          needsCharacterName: charName.length === 0,
          createdAt,
        },
        initialState:
          rawState && Object.keys(rawState).length > 0 ? rawState : null,
      };
    } catch {
      return {
        ok: false,
        error: 'Mất kết nối tới máy chủ. Vui lòng thử lại.',
      };
    }
  }

  const accounts = readLocalAccounts();
  const acc = accounts.find((a) => a.username === username);
  if (!acc) {
    return { ok: false, error: 'Sai tên tài khoản hoặc mật khẩu.' };
  }
  const candidateHash = await deriveLocalPasswordHash(password, acc.saltHex);
  if (candidateHash !== acc.passwordHashHex) {
    return { ok: false, error: 'Sai tên tài khoản hoặc mật khẩu.' };
  }

  let initialState: Record<string, unknown> | null = null;
  try {
    const raw = localStorage.getItem(`${LOCAL_STATE_PREFIX}${acc.publicId}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        initialState = parsed as Record<string, unknown>;
      }
    }
  } catch {
    initialState = null;
  }

  const charName = acc.characterName?.trim() ?? '';
  return {
    ok: true,
    session: {
      mode: 'local',
      sessionToken: generateRandomHex(24),
      publicId: acc.publicId,
      username: acc.username,
      characterName: charName,
      needsCharacterName: charName.length === 0,
      createdAt:
        typeof acc.createdAt === 'number' && acc.createdAt > 0
          ? acc.createdAt
          : Date.now(),
    },
    initialState,
  };
}

export async function updatePlayerCharacterName(
  session: PlayerSession,
  rawName: string,
  blockedOnlineNames: string[] = []
): Promise<ActionResult> {
  const err = validateCharacterNameInput(rawName);
  if (err) return { ok: false, error: err };
  const cleanName = sanitizeCharacterName(rawName);
  const normalized = cleanName.toLowerCase();

  if (
    blockedOnlineNames.some(
      (n) => n.trim().toLowerCase() === normalized
    )
  ) {
    return {
      ok: false,
      error: 'Tên nhân vật này đã có người khác sử dụng.',
    };
  }

  if (session.mode === 'supabase') {
    const supabase = getSupabaseClient();
    if (!supabase) return { ok: false, error: 'Chưa kết nối máy chủ.' };
    try {
      const { data, error } = await supabase.rpc('set_character_name', {
        p_session_token: session.sessionToken,
        p_character_name: cleanName,
      });
      if (error) {
        const msg = error.message || '';
        if (
          error.code === '23505' ||
          /duplicate|unique|already|tồn tại|trùng/i.test(msg)
        ) {
          return {
            ok: false,
            error: 'Tên nhân vật này đã có người khác sử dụng.',
          };
        }
        return {
          ok: false,
          sessionExpired: isSessionInvalidError(msg, error.code),
          error: msg || 'Lỗi lưu tên nhân vật.',
        };
      }
      const res = data as Record<string, unknown> | null;
      if (!res || res.ok !== true) {
        const errMsg =
          typeof res?.error === 'string'
            ? res.error
            : 'Không thể cập nhật tên nhân vật.';
        if (/duplicate|unique|already|tồn tại|trùng|sử dụng/i.test(errMsg)) {
          return {
            ok: false,
            error: 'Tên nhân vật này đã có người khác sử dụng.',
          };
        }
        return {
          ok: false,
          sessionExpired: isSessionInvalidError(errMsg),
          error: errMsg,
        };
      }
      return {
        ok: true,
        characterName:
          typeof res.characterName === 'string' ? res.characterName : cleanName,
      };
    } catch {
      return { ok: false, error: 'Mất kết nối máy chủ.' };
    }
  }

  const accounts = readLocalAccounts();
  const idx = accounts.findIndex((a) => a.publicId === session.publicId);
  if (idx === -1) return { ok: false, error: 'Không tìm thấy tài khoản.' };
  const duplicateLocal = accounts.some(
    (a) =>
      a.publicId !== session.publicId &&
      (a.characterName ?? '').trim().toLowerCase() === normalized
  );
  if (duplicateLocal) {
    return {
      ok: false,
      error: 'Tên nhân vật này đã có người khác sử dụng.',
    };
  }
  accounts[idx] = { ...accounts[idx], characterName: cleanName };
  writeLocalAccounts(accounts);
  return { ok: true, characterName: cleanName };
}

export async function changeAccountPassword(
  session: PlayerSession,
  oldPassword: string,
  newPassword: string
): Promise<ActionResult> {
  if (!oldPassword) {
    return { ok: false, error: 'Vui lòng nhập mật khẩu hiện tại.' };
  }
  const passErr = validatePasswordInput(newPassword);
  if (passErr) return { ok: false, error: passErr };

  if (session.mode === 'supabase') {
    const supabase = getSupabaseClient();
    if (!supabase) return { ok: false, error: 'Chưa kết nối máy chủ.' };
    try {
      const { data, error } = await supabase.rpc('change_game_password', {
        p_session_token: session.sessionToken,
        p_old_password: oldPassword,
        p_new_password: newPassword,
      });
      if (error) {
        const msg = error.message || '';
        return {
          ok: false,
          sessionExpired: isSessionInvalidError(msg, error.code),
          error: msg || 'Đổi mật khẩu thất bại.',
        };
      }
      const res = data as Record<string, unknown> | null;
      if (!res || res.ok !== true) {
        const errMsg =
          typeof res?.error === 'string'
            ? res.error
            : 'Đổi mật khẩu thất bại.';
        return {
          ok: false,
          sessionExpired: isSessionInvalidError(errMsg),
          error: errMsg,
        };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Mất kết nối máy chủ.' };
    }
  }

  const accounts = readLocalAccounts();
  const idx = accounts.findIndex((a) => a.publicId === session.publicId);
  if (idx === -1) return { ok: false, error: 'Không tìm thấy tài khoản.' };
  const oldHash = await deriveLocalPasswordHash(
    oldPassword,
    accounts[idx].saltHex
  );
  if (oldHash !== accounts[idx].passwordHashHex) {
    return { ok: false, error: 'Mật khẩu hiện tại không đúng.' };
  }
  const nextSalt = generateRandomHex(16);
  const nextHash = await deriveLocalPasswordHash(newPassword, nextSalt);
  accounts[idx] = {
    ...accounts[idx],
    saltHex: nextSalt,
    passwordHashHex: nextHash,
  };
  writeLocalAccounts(accounts);
  return { ok: true };
}

export async function saveAccountGameState(
  session: PlayerSession,
  state: PersistedGameState
): Promise<SaveStateResult> {
  const stampedState: PersistedGameState = {
    ...state,
    clientSavedAt:
      typeof state.clientSavedAt === 'number' && state.clientSavedAt > 0
        ? state.clientSavedAt
        : Date.now(),
  };

  if (session.mode === 'supabase') {
    markPendingCloudBackup(session.publicId, stampedState);
    const supabase = getSupabaseClient();
    if (!supabase || !session.sessionToken) {
      return {
        ok: false,
        sessionExpired: !session.sessionToken,
        error: 'Chưa kết nối máy chủ Supabase.',
      };
    }
    try {
      const { data, error } = await supabase.rpc('save_player_state', {
        p_session_token: session.sessionToken,
        p_state: stampedState,
      });

      if (error) {
        const msg = error.message || 'Lỗi lưu tiến trình lên máy chủ.';
        const expired = isSessionInvalidError(msg, error.code);
        if (expired) {
          clearPendingCloudBackup(session.publicId);
        }
        return { ok: false, sessionExpired: expired, error: msg };
      }

      if (data === false) {
        clearPendingCloudBackup(session.publicId);
        return {
          ok: false,
          sessionExpired: true,
          error: 'Phiên đăng nhập đã hết hạn hoặc được mở ở thiết bị khác.',
        };
      }

      if (data && typeof data === 'object') {
        const res = data as Record<string, unknown>;
        if (res.ok === false) {
          const msg =
            typeof res.error === 'string' && res.error.trim()
              ? res.error
              : 'Phiên đăng nhập đã hết hạn hoặc được mở ở thiết bị khác.';
          clearPendingCloudBackup(session.publicId);
          return {
            ok: false,
            sessionExpired: true,
            error: msg,
          };
        }
      }

      clearPendingCloudBackup(session.publicId);
      return { ok: true };
    } catch {
      return {
        ok: false,
        sessionExpired: false,
        error: 'Mất kết nối mạng khi lưu tiến trình.',
      };
    }
  }

  try {
    localStorage.setItem(
      `${LOCAL_STATE_PREFIX}${session.publicId}`,
      JSON.stringify(stampedState)
    );
    clearPendingCloudBackup(session.publicId);
    return { ok: true };
  } catch {
    return {
      ok: false,
      sessionExpired: false,
      error: 'Không đủ bộ nhớ trình duyệt để lưu tiến trình.',
    };
  }
}

export function saveAccountGameStateKeepalive(
  session: PlayerSession,
  state: PersistedGameState,
  onResult?: (res: SaveStateResult) => void
): void {
  const stampedState: PersistedGameState = {
    ...state,
    clientSavedAt: Date.now(),
  };

  if (session.mode !== 'supabase') {
    try {
      localStorage.setItem(
        `${LOCAL_STATE_PREFIX}${session.publicId}`,
        JSON.stringify(stampedState)
      );
      onResult?.({ ok: true });
    } catch {
      onResult?.({
        ok: false,
        error: 'Không đủ bộ nhớ trình duyệt để lưu tiến trình.',
      });
    }
    return;
  }

  markPendingCloudBackup(session.publicId, stampedState);
  const rest = getSupabaseRestConfig();
  if (!rest || !session.sessionToken || typeof fetch === 'undefined') {
    return;
  }

  const bodyStr = JSON.stringify({
    p_session_token: session.sessionToken,
    p_state: stampedState,
  });

  // Browsers enforce ~64KB cap on fetch keepalive; fallback to normal RPC if larger
  if (bodyStr.length > 60_000) {
    void saveAccountGameState(session, stampedState).then((res) => {
      onResult?.(res);
    });
    return;
  }

  try {
    void fetch(`${rest.url}/rest/v1/rpc/save_player_state`, {
      method: 'POST',
      keepalive: true,
      headers: {
        'Content-Type': 'application/json',
        apikey: rest.anonKey,
        Authorization: `Bearer ${rest.anonKey}`,
      },
      body: bodyStr,
    })
      .then(async (resp) => {
        if (!resp.ok) {
          onResult?.({
            ok: false,
            sessionExpired: resp.status === 401 || resp.status === 403,
            error: `HTTP ${resp.status}`,
          });
          return;
        }
        try {
          const parsed = (await resp.json()) as unknown;
          if (
            parsed === false ||
            (parsed &&
              typeof parsed === 'object' &&
              (parsed as Record<string, unknown>).ok === false)
          ) {
            clearPendingCloudBackup(session.publicId);
            onResult?.({
              ok: false,
              sessionExpired: true,
              error: 'Phiên đăng nhập đã hết hạn hoặc được mở ở thiết bị khác.',
            });
            return;
          }
        } catch {
          // Empty or void RPC response still succeeded with HTTP 2xx
        }
        clearPendingCloudBackup(session.publicId);
        onResult?.({ ok: true });
      })
      .catch(() => {
        // Pending backup remains in localStorage for automatic recovery
      });
  } catch {
    void saveAccountGameState(session, stampedState).then((res) => {
      onResult?.(res);
    });
  }
}

export async function logoutPlayerAccount(session: PlayerSession): Promise<void> {
  if (session.mode === 'supabase') {
    const supabase = getSupabaseClient();
    if (!supabase || !session.sessionToken) return;
    try {
      await supabase.rpc('logout_game_session', {
        p_session_token: session.sessionToken,
      });
    } catch {
      // Ignore network errors on logout
    }
  }
}
