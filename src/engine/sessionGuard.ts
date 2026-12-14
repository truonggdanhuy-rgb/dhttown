import { RealtimeChannel } from '@supabase/supabase-js';
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';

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
