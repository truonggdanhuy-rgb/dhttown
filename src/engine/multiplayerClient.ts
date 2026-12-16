import { RealtimeChannel } from '@supabase/supabase-js';
import { PetId } from '../data/petCatalog';
import {
  isValidNameStickerId,
  NameStickerId,
} from '../data/nameStickers';
import {
  AvatarConfig,
  BackId,
  BottomId,
  CharacterAction,
  EyeStyleId,
  HairStyleId,
  HandId,
  HeadwearId,
  MountId,
  MouthStyleId,
  ShoesId,
  SkinToneId,
  TopId,
  SetId,
  ViewDirection,
} from '../types/avatar';
import {
  createMountVfxController,
  MountVfxController,
  updateMountVfxController,
} from './mountEffects';
import {
  createPetFollowerState,
  PetFollowerState,
  updatePetFollower,
} from './petRenderer';
import {
  createHoaThanIdleAuraState,
  createHoaThanSpiritState,
  HoaThanIdleAuraState,
  HoaThanSpiritState,
  updateHoaThanIdleAura,
  updateHoaThanSpirit,
} from './upgradeVfx';
import { isActionSuspendingHandItem } from './mountRenderer';
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';

export type SharedMapId = 'xom_cui' | 'desert' | 'sanrio_store';
export type WorldMapId = SharedMapId | 'house' | 'restaurant';

export function isSharedMultiplayerMap(mapId: WorldMapId): mapId is SharedMapId {
  return mapId === 'xom_cui' || mapId === 'desert' || mapId === 'sanrio_store';
}

export interface CompactAvatarAppearance {
  skinTone: SkinToneId;
  headwearId: HeadwearId;
  hairStyle: HairStyleId;
  hairColor: string;
  eyeStyle: EyeStyleId;
  eyeColor: string;
  mouthStyle: MouthStyleId;
  blush: boolean;
  topId: TopId;
  bottomId: BottomId;
  setId: SetId;
  mountId?: MountId;
  shoesId: ShoesId;
  handId: HandId;
  backId: BackId;
  sticker?: NameStickerId;
}

export interface LocalPlayerBroadcastInput {
  x: number;
  y: number;
  vx: number;
  vy: number;
  view: ViewDirection;
  action: CharacterAction;
  sitting: boolean;
  petId: PetId | null;
  liftY: number;
  config: AvatarConfig;
  characterName: string;
  createdAt?: number;
}

export interface PlayerStatePacket {
  pid: string; // Public UUID ONLY (never private account username)
  name: string;
  cat?: number; // Account createdAt epoch ms
  map: SharedMapId;
  seq: number;
  t: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  v: ViewDirection;
  act: CharacterAction;
  sit: boolean;
  pet: PetId | null;
  lift: number;
  cfg: CompactAvatarAppearance;
}

export interface CoinGiftPacket {
  giftId: string;
  fromPid: string;
  fromName: string;
  toPid: string;
  amount: number;
  sentAt: number;
}

export interface CoinGiftAckPacket {
  giftId: string;
  fromPid: string;
  toPid: string;
  toName: string;
  amount: number;
}

export interface RemotePlayerEntity {
  pid: string;
  characterName: string;
  createdAt?: number;
  appearance: CompactAvatarAppearance;
  appearanceKey: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  dirX: number;
  view: ViewDirection;
  action: CharacterAction;
  actionStartedAt: number;
  sitting: boolean;
  petId: PetId | null;
  liftY: number;
  targetLiftY: number;
  lastSeq: number;
  lastPacketLocalAt: number;
  lastSenderTs: number;
  petState: PetFollowerState;
  mountVfx: MountVfxController;
  hoaThanIdleAura: HoaThanIdleAuraState;
  hoaThanSpirit: HoaThanSpiritState;
}

export function extractCompactAppearance(
  config: AvatarConfig
): CompactAvatarAppearance {
  return {
    skinTone: config.skinTone,
    headwearId: config.headwearId,
    hairStyle: config.hairStyle,
    hairColor: config.hairColor,
    eyeStyle: config.eyeStyle,
    eyeColor: config.eyeColor,
    mouthStyle: config.mouthStyle,
    blush: config.blush,
    topId: config.topId,
    bottomId: config.bottomId,
    setId: config.setId,
    mountId: config.mountId ?? 'none',
    shoesId: config.shoesId,
    handId: config.handId,
    backId: config.backId,
    sticker: config.nameStickerId ?? 'none',
  };
}

export function toRemoteAvatarConfig(
  appearance: CompactAvatarAppearance,
  view: ViewDirection,
  characterName: string
): AvatarConfig {
  return {
    name: characterName,
    view,
    skinTone: appearance.skinTone,
    headwearId: appearance.headwearId,
    hairStyle: appearance.hairStyle,
    hairColor: appearance.hairColor,
    eyeStyle: appearance.eyeStyle,
    eyeColor: appearance.eyeColor,
    mouthStyle: appearance.mouthStyle,
    blush: appearance.blush,
    topId: appearance.topId,
    bottomId: appearance.bottomId,
    setId: appearance.setId,
    mascotId: 'none',
    mountId: appearance.mountId ?? 'none',
    shoesId: appearance.shoesId,
    handId: appearance.handId,
    backId: appearance.backId,
    nameStickerId: isValidNameStickerId(appearance.sticker)
      ? appearance.sticker
      : 'none',
  };
}

function buildAppearanceKey(cfg: CompactAvatarAppearance): string {
  return [
    cfg.skinTone,
    cfg.headwearId,
    cfg.hairStyle,
    cfg.hairColor,
    cfg.eyeStyle,
    cfg.eyeColor,
    cfg.mouthStyle,
    cfg.blush ? 1 : 0,
    cfg.topId,
    cfg.bottomId,
    cfg.setId,
    cfg.mountId ?? 'none',
    cfg.shoesId,
    cfg.handId,
    cfg.backId,
    cfg.sticker ?? 'none',
  ].join('|');
}

function roundPos(n: number): number {
  return Math.round(n * 20) / 20;
}

function roundVel(n: number): number {
  return Math.round(n * 10) / 10;
}

const ACTIVE_MOVE_INTERVAL_MS = 50; // 20Hz precision stream while moving/acting
const IDLE_HEARTBEAT_MS = 1400; // Heartbeat keeps late joiners synced cleanly
const STALE_PEER_MS = 6000;
const RECEIVED_GIFT_CACHE_KEY = 'dhttown_received_gift_ids_v1';

export const REMOTE_INTERACT_RADIUS = 115;
export const REMOTE_CLOSE_RADIUS = 155;

export function findRemotePlayerAtPoint(
  remotes: RemotePlayerEntity[],
  wx: number,
  wy: number
): RemotePlayerEntity | null {
  let best: RemotePlayerEntity | null = null;
  let bestDist = Infinity;
  for (const rp of remotes) {
    const halfW = 30;
    const topY = rp.y - 112 - rp.liftY;
    const bottomY = rp.y + 16;
    if (Math.abs(wx - rp.x) <= halfW && wy >= topY && wy <= bottomY) {
      const d = Math.hypot(wx - rp.x, wy - (rp.y - 46 - rp.liftY));
      if (d < bestDist) {
        bestDist = d;
        best = rp;
      }
    }
  }
  return best;
}

export function computeRemoteFanScreenPos(
  rp: RemotePlayerEntity,
  cam: { camX: number; camY: number; viewW: number; viewH: number },
  canvas: HTMLCanvasElement | null
): { x: number; y: number } | null {
  if (!canvas) return null;
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0 || cam.viewW <= 0 || cam.viewH <= 0) {
    return null;
  }
  const worldAnchorX = rp.x;
  const worldAnchorY = rp.y - 68 - rp.liftY;
  const rawX = rect.left + ((worldAnchorX - cam.camX) / cam.viewW) * rect.width;
  const rawY = rect.top + ((worldAnchorY - cam.camY) / cam.viewH) * rect.height;
  return {
    x: Math.max(66, Math.min(window.innerWidth - 66, rawX)),
    y: Math.max(82, Math.min(window.innerHeight - 36, rawY)),
  };
}

function loadProcessedGiftIds(): Set<string> {
  try {
    const raw = sessionStorage.getItem(RECEIVED_GIFT_CACHE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr)
      ? new Set(arr.filter((v): v is string => typeof v === 'string'))
      : new Set();
  } catch {
    return new Set();
  }
}

function saveProcessedGiftId(id: string, cache: Set<string>): void {
  cache.add(id);
  try {
    const arr = Array.from(cache).slice(-120);
    sessionStorage.setItem(RECEIVED_GIFT_CACHE_KEY, JSON.stringify(arr));
  } catch {
    // Ignore storage quota errors
  }
}

export class MultiplayerRoomManager {
  private readonly publicId: string;
  private readonly mapId: SharedMapId;
  private channel: RealtimeChannel | null = null;
  private isSubscribed = false;
  private destroyed = false;
  private seq = 0;

  private lastSentAt = 0;
  private lastSentSig = '';
  private lastSnapshot: LocalPlayerBroadcastInput | null = null;
  private presentIds = new Set<string>();
  private remotes = new Map<string, RemotePlayerEntity>();
  private onPeerCountChange?: (totalInRoom: number) => void;
  private lastReportedCount = -1;
  private receivedGiftIds = loadProcessedGiftIds();
  private onReceiveCoinGift?: (gift: CoinGiftPacket) => void;
  private onCoinGiftAck?: (ack: CoinGiftAckPacket) => void;

  constructor(
    publicId: string,
    mapId: SharedMapId,
    onPeerCountChange?: (totalInRoom: number) => void
  ) {
    this.publicId = publicId;
    this.mapId = mapId;
    this.onPeerCountChange = onPeerCountChange;
    this.connect();
  }

  public setCoinGiftHandlers(
    onReceive?: (gift: CoinGiftPacket) => void,
    onAck?: (ack: CoinGiftAckPacket) => void
  ): void {
    this.onReceiveCoinGift = onReceive;
    this.onCoinGiftAck = onAck;
  }

  private connect(): void {
    const supabase = getSupabaseClient();
    if (!supabase || !isSupabaseConfigured() || !this.publicId) {
      this.reportCount(1);
      return;
    }

    const topic = `dhttown:room:${this.mapId}`;
    const channel = supabase.channel(topic, {
      config: {
        broadcast: { self: false, ack: false },
        presence: { key: this.publicId },
      },
    });

    channel.on('broadcast', { event: 'state' }, ({ payload }) => {
      if (this.destroyed || !payload || typeof payload !== 'object') return;
      this.handleIncomingPacket(payload as PlayerStatePacket);
    });

    channel.on('broadcast', { event: 'coin_gift' }, ({ payload }) => {
      if (this.destroyed || !payload || typeof payload !== 'object') return;
      this.handleIncomingCoinGift(payload as CoinGiftPacket);
    });

    channel.on('broadcast', { event: 'coin_gift_ack' }, ({ payload }) => {
      if (this.destroyed || !payload || typeof payload !== 'object') return;
      const ack = payload as CoinGiftAckPacket;
      if (
        ack.fromPid === this.publicId &&
        typeof ack.giftId === 'string' &&
        ack.giftId
      ) {
        this.onCoinGiftAck?.(ack);
      }
    });

    channel.on('presence', { event: 'sync' }, () => {
      if (this.destroyed) return;
      const state = channel.presenceState();
      const nextIds = new Set<string>();
      for (const key of Object.keys(state)) {
        if (key && key !== this.publicId) nextIds.add(key);
      }
      this.presentIds = nextIds;

      // Remove remote players that explicitly left Presence
      for (const [pid] of this.remotes) {
        if (!nextIds.has(pid)) {
          this.remotes.delete(pid);
        }
      }
      this.reportCount(nextIds.size + 1);
    });

    channel.on('presence', { event: 'join' }, ({ key }) => {
      if (this.destroyed || !key || key === this.publicId) return;
      this.presentIds.add(key);
      this.reportCount(this.presentIds.size + 1);
      // Immediately send our snapshot so newly arrived peers see us without delay
      if (this.lastSnapshot) {
        this.sendPacket(this.lastSnapshot, performance.now(), true);
      }
    });

    channel.on('presence', { event: 'leave' }, ({ key }) => {
      if (this.destroyed || !key || key === this.publicId) return;
      this.presentIds.delete(key);
      this.remotes.delete(key);
      this.reportCount(this.presentIds.size + 1);
    });

    channel.subscribe((status) => {
      if (this.destroyed) return;
      if (status === 'SUBSCRIBED') {
        this.isSubscribed = true;
        void channel.track({
          pid: this.publicId,
          joinedAt: Date.now(),
        });
        if (this.lastSnapshot) {
          this.sendPacket(this.lastSnapshot, performance.now(), true);
        }
        this.reportCount(this.presentIds.size + 1);
      } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR') {
        this.isSubscribed = false;
      }
    });

    this.channel = channel;
  }

  private reportCount(count: number): void {
    const safeCount = Math.max(1, count);
    if (safeCount !== this.lastReportedCount) {
      this.lastReportedCount = safeCount;
      this.onPeerCountChange?.(safeCount);
    }
  }

  private handleIncomingPacket(pkt: PlayerStatePacket): void {
    if (
      !pkt ||
      typeof pkt.pid !== 'string' ||
      pkt.pid === this.publicId ||
      pkt.map !== this.mapId ||
      typeof pkt.x !== 'number' ||
      typeof pkt.y !== 'number' ||
      !Number.isFinite(pkt.x) ||
      !Number.isFinite(pkt.y)
    ) {
      return;
    }

    const now = performance.now();
    const cleanName =
      typeof pkt.name === 'string' && pkt.name.trim()
        ? pkt.name.trim().slice(0, 10)
        : 'NguoiChoi';
    const appearance = pkt.cfg;
    if (!appearance || typeof appearance !== 'object') return;
    const appearanceKey = buildAppearanceKey(appearance);

    const vx = Number.isFinite(pkt.vx) ? pkt.vx : 0;
    const vy = Number.isFinite(pkt.vy) ? pkt.vy : 0;
    const dirX = Math.abs(vx) > 2 ? (vx >= 0 ? 1 : -1) : 1;
    const view: ViewDirection = pkt.v === 'back' ? 'back' : 'front';
    const liftY = typeof pkt.lift === 'number' && Number.isFinite(pkt.lift) ? pkt.lift : 0;
    const createdAt =
      typeof pkt.cat === 'number' && Number.isFinite(pkt.cat) && pkt.cat > 0
        ? pkt.cat
        : undefined;
    const existing = this.remotes.get(pkt.pid);

    if (!existing) {
      const petState = createPetFollowerState(pkt.x, pkt.y);
      this.remotes.set(pkt.pid, {
        pid: pkt.pid,
        characterName: cleanName,
        createdAt,
        appearance,
        appearanceKey,
        x: pkt.x,
        y: pkt.y,
        targetX: pkt.x,
        targetY: pkt.y,
        vx,
        vy,
        dirX,
        view,
        action: pkt.act || 'idle',
        actionStartedAt: now,
        sitting: Boolean(pkt.sit),
        petId: pkt.pet ?? null,
        liftY,
        targetLiftY: liftY,
        lastSeq: pkt.seq ?? 0,
        lastPacketLocalAt: now,
        lastSenderTs: pkt.t ?? now,
        petState,
        mountVfx: createMountVfxController(),
        hoaThanIdleAura: createHoaThanIdleAuraState(),
        hoaThanSpirit: createHoaThanSpiritState(),
      });
      this.presentIds.add(pkt.pid);
      this.reportCount(Math.max(this.presentIds.size, this.remotes.size) + 1);
      return;
    }

    // Discard out-of-order stale UDP-like packets unless sender reset sequence
    const seqDelta = (pkt.seq ?? 0) - existing.lastSeq;
    const isFreshSession = (pkt.seq ?? 0) <= 3 && existing.lastSeq > 5;
    if (seqDelta <= 0 && !isFreshSession && now - existing.lastPacketLocalAt < 1800) {
      return;
    }

    const nextAction = pkt.act || 'idle';
    if (nextAction !== existing.action) {
      existing.actionStartedAt = now;
    }

    existing.characterName = cleanName;
    if (createdAt) {
      existing.createdAt = createdAt;
    }
    existing.appearance = appearance;
    existing.appearanceKey = appearanceKey;
    existing.targetX = pkt.x;
    existing.targetY = pkt.y;
    existing.vx = vx;
    existing.vy = vy;
    if (Math.abs(vx) > 2) existing.dirX = vx >= 0 ? 1 : -1;
    existing.view = view;
    existing.action = nextAction;
    existing.sitting = Boolean(pkt.sit);
    existing.petId = pkt.pet ?? null;
    existing.targetLiftY = liftY;
    existing.lastSeq = pkt.seq ?? existing.lastSeq + 1;
    existing.lastPacketLocalAt = now;
    existing.lastSenderTs = pkt.t ?? now;
  }

  private handleIncomingCoinGift(gift: CoinGiftPacket): void {
    if (
      !gift ||
      gift.toPid !== this.publicId ||
      typeof gift.giftId !== 'string' ||
      !gift.giftId ||
      typeof gift.fromPid !== 'string' ||
      gift.fromPid === this.publicId ||
      typeof gift.amount !== 'number' ||
      !Number.isFinite(gift.amount)
    ) {
      return;
    }

    const amount = Math.floor(gift.amount);
    if (amount <= 0) return;

    const myName = this.lastSnapshot?.characterName || 'Người chơi';
    const sendAck = () => {
      if (!this.channel || !this.isSubscribed || this.destroyed) return;
      const ack: CoinGiftAckPacket = {
        giftId: gift.giftId,
        fromPid: gift.fromPid,
        toPid: this.publicId,
        toName: myName,
        amount,
      };
      void this.channel.send({
        type: 'broadcast',
        event: 'coin_gift_ack',
        payload: ack,
      });
    };

    if (this.receivedGiftIds.has(gift.giftId)) {
      // Already processed — resend ACK so sender clears pending check
      sendAck();
      return;
    }

    saveProcessedGiftId(gift.giftId, this.receivedGiftIds);
    this.onReceiveCoinGift?.({
      ...gift,
      amount,
      fromName:
        typeof gift.fromName === 'string' && gift.fromName.trim()
          ? gift.fromName.trim().slice(0, 12)
          : 'Người chơi',
    });
    sendAck();
  }

  public isPeerOnline(pid: string): boolean {
    return this.remotes.has(pid) || this.presentIds.has(pid);
  }

  public sendCoinGiftPacket(packet: CoinGiftPacket): boolean {
    if (!this.channel || !this.isSubscribed || this.destroyed) return false;
    void this.channel.send({
      type: 'broadcast',
      event: 'coin_gift',
      payload: packet,
    });
    return true;
  }

  public publishLocalSnapshot(
    input: LocalPlayerBroadcastInput,
    now: number
  ): void {
    this.lastSnapshot = input;
    if (this.destroyed || !this.channel || !this.isSubscribed) return;

    const moving = Math.hypot(input.vx, input.vy) > 1.5;
    const appearanceSig = buildAppearanceKey(extractCompactAppearance(input.config));
    const stateSig = `${input.characterName}|${input.view}|${input.action}|${input.sitting ? 1 : 0}|${input.petId ?? ''}|${Math.round(input.liftY)}|${moving ? 1 : 0}|${appearanceSig}`;

    const discreteChanged = stateSig !== this.lastSentSig;
    const elapsed = now - this.lastSentAt;

    if (discreteChanged) {
      this.sendPacket(input, now, true);
      this.lastSentSig = stateSig;
      return;
    }

    if (moving) {
      if (elapsed >= ACTIVE_MOVE_INTERVAL_MS) {
        this.sendPacket(input, now, false);
      }
    } else if (elapsed >= IDLE_HEARTBEAT_MS) {
      this.sendPacket(input, now, false);
    }
  }

  private sendPacket(
    input: LocalPlayerBroadcastInput,
    now: number,
    _urgent: boolean
  ): void {
    if (!this.channel || !this.isSubscribed || this.destroyed) return;
    this.lastSentAt = now;
    this.seq += 1;

    const packet: PlayerStatePacket = {
      pid: this.publicId,
      name: input.characterName || 'Người chơi',
      cat: input.createdAt,
      map: this.mapId,
      seq: this.seq,
      t: Math.round(now),
      x: roundPos(input.x),
      y: roundPos(input.y),
      vx: roundVel(input.vx),
      vy: roundVel(input.vy),
      v: input.view,
      act: input.action,
      sit: input.sitting,
      pet: input.petId,
      lift: Math.round(input.liftY * 2) / 2,
      cfg: extractCompactAppearance(input.config),
    };

    void this.channel.send({
      type: 'broadcast',
      event: 'state',
      payload: packet,
    });
  }

  public step(dt: number, now: number, tick: number): void {
    const safeDt = Math.min(0.08, Math.max(0.001, dt));
    const smoothAlpha = 1 - Math.exp(-22 * safeDt);
    const liftAlpha = 1 - Math.exp(-14 * safeDt);

    for (const [pid, p] of this.remotes) {
      if (now - p.lastPacketLocalAt > STALE_PEER_MS && !this.presentIds.has(pid)) {
        this.remotes.delete(pid);
        continue;
      }

      const speed = Math.hypot(p.vx, p.vy);
      const isMoving = speed > 1.5 && p.action === 'walk';
      const packetAgeSec = Math.min(
        0.14,
        Math.max(0, (now - p.lastPacketLocalAt) / 1000)
      );

      const predictedX = isMoving ? p.targetX + p.vx * packetAgeSec : p.targetX;
      const predictedY = isMoving ? p.targetY + p.vy * packetAgeSec : p.targetY;

      const dx = predictedX - p.x;
      const dy = predictedY - p.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 180) {
        p.x = predictedX;
        p.y = predictedY;
      } else if (dist < 0.15 && !isMoving) {
        p.x = predictedX;
        p.y = predictedY;
      } else {
        p.x += dx * smoothAlpha;
        p.y += dy * smoothAlpha;
      }

      p.liftY += (p.targetLiftY - p.liftY) * liftAlpha;

      const remoteCfg = toRemoteAvatarConfig(p.appearance, p.view, p.characterName);
      updateMountVfxController(
        p.mountVfx,
        safeDt,
        remoteCfg.mountId,
        p.action,
        p.x,
        p.y,
        p.dirX,
        p.vy,
        tick,
        p.liftY
      );

      const handId = p.appearance.handId;
      const isHandSuspended = isActionSuspendingHandItem(
        p.action,
        remoteCfg.mountId
      );
      const isStandingStill =
        !isMoving && !isHandSuspended && p.action !== 'hoa_than_cast';
      updateHoaThanIdleAura(
        p.hoaThanIdleAura,
        safeDt,
        (handId === 'hoa_than_lv2' || handId === 'hoa_than_lv3') && !isHandSuspended,
        !isMoving && (isStandingStill || p.liftY > 1)
      );
      updateHoaThanSpirit(
        p.hoaThanSpirit,
        safeDt,
        p.x,
        p.y,
        p.view,
        handId === 'hoa_than_lv3' && !isHandSuspended,
        isStandingStill,
        {
          active: p.liftY > 1,
          mergeProgress: Math.min(1, p.liftY / 16),
          liftY: p.liftY,
        }
      );

      if (p.petId) {
        updatePetFollower(
          p.petState,
          safeDt,
          p.x,
          p.y,
          p.dirX,
          isMoving && !p.sitting,
          false
        );
      }
    }
  }

  public getRemotePlayers(): RemotePlayerEntity[] {
    if (this.remotes.size === 0) return [];
    return Array.from(this.remotes.values());
  }

  public destroy(): void {
    this.destroyed = true;
    this.isSubscribed = false;
    this.remotes.clear();
    this.presentIds.clear();
    const ch = this.channel;
    this.channel = null;
    if (ch) {
      const supabase = getSupabaseClient();
      if (supabase) {
        void supabase.removeChannel(ch);
      } else {
        void ch.unsubscribe();
      }
    }
  }
}
