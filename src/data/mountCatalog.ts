import { MountId } from '../types/avatar';
import {
  ExternalMountEntry,
  getDynamicMounts,
  getExternalMountEntry,
} from '../engine/packLoader';

export type MountRank = 'A' | 'S' | 'S+' | 'S++';

export const MOUNT_SPEED_BY_RANK: Record<MountRank, number> = {
  A: 1.42,
  S: 1.75, // Tốc độ gốc bậc S lấy chuẩn theo Bồ Công Anh
  'S+': 2.65, // Tốc độ gốc bậc S+ lấy chuẩn theo Hoa Thủy Tinh
  'S++': 3.1,
};

export const MOUNT_BONUS_LABEL_BY_RANK: Record<MountRank, string> = {
  A: '+42% tốc độ',
  S: '+75% tốc độ',
  'S+': '+165% tốc độ',
  'S++': '+210% tốc độ',
};

export type LiveMountId = Exclude<MountId, 'none'>;

export interface MountMeta {
  id: string;
  mountId?: LiveMountId;
  name: string;
  rank: MountRank;
  priceCoins: number;
  speedMultiplier: number;
  speedBonusLabel: string;
  comingSoon: boolean;
}

export interface PlayerMountsState {
  ownedMounts: LiveMountId[];
  equippedMountId: LiveMountId | null;
}

export const DEFAULT_MOUNTS_STATE: PlayerMountsState = {
  ownedMounts: [],
  equippedMountId: null,
};

export const MOUNT_SLOTS: MountMeta[] = [
  {
    id: 'roller_skates',
    mountId: 'roller_skates',
    name: 'Bánh Xe Patin',
    rank: 'A',
    priceCoins: 999,
    speedMultiplier: MOUNT_SPEED_BY_RANK.A,
    speedBonusLabel: MOUNT_BONUS_LABEL_BY_RANK.A,
    comingSoon: false,
  },
  {
    id: 'jet_hoverboard',
    mountId: 'jet_hoverboard',
    name: 'Ván Phản Lực',
    rank: 'S',
    priceCoins: 3000,
    speedMultiplier: MOUNT_SPEED_BY_RANK.S,
    speedBonusLabel: MOUNT_BONUS_LABEL_BY_RANK.S,
    comingSoon: false,
  },
  {
    id: 'dandelion_mount',
    mountId: 'dandelion_mount',
    name: 'Bồ Công Anh',
    rank: 'S',
    priceCoins: 3500,
    speedMultiplier: MOUNT_SPEED_BY_RANK.S,
    speedBonusLabel: MOUNT_BONUS_LABEL_BY_RANK.S,
    comingSoon: false,
  },
  {
    id: 'spring_broom',
    mountId: 'spring_broom',
    name: 'Chổi Bay Mùa Xuân',
    rank: 'S',
    priceCoins: 3800,
    speedMultiplier: MOUNT_SPEED_BY_RANK.S,
    speedBonusLabel: MOUNT_BONUS_LABEL_BY_RANK.S,
    comingSoon: false,
  },
  {
    id: 'cuu_kiem_hoang_kim',
    mountId: 'cuu_kiem_hoang_kim',
    name: 'Thất Kiếm Hoàng Kim',
    rank: 'S+',
    priceCoins: 20000,
    speedMultiplier: MOUNT_SPEED_BY_RANK['S+'],
    speedBonusLabel: MOUNT_BONUS_LABEL_BY_RANK['S+'],
    comingSoon: false,
  },
  {
    id: 'crystal_flower',
    mountId: 'crystal_flower',
    name: 'Hoa Thủy Tinh',
    rank: 'S+',
    priceCoins: 20000,
    speedMultiplier: MOUNT_SPEED_BY_RANK['S+'],
    speedBonusLabel: MOUNT_BONUS_LABEL_BY_RANK['S+'],
    comingSoon: false,
  },
  {
    id: 'lung_nguyet_toa',
    mountId: 'lung_nguyet_toa',
    name: 'Lung Nguyệt Tọa',
    rank: 'S+',
    priceCoins: 20000,
    speedMultiplier: MOUNT_SPEED_BY_RANK['S+'],
    speedBonusLabel: MOUNT_BONUS_LABEL_BY_RANK['S+'],
    comingSoon: false,
  },
  {
    id: 'xe_dap_the_thao',
    name: 'Xe Đạp Thể Thao',
    rank: 'A',
    priceCoins: 0,
    speedMultiplier: 1,
    speedBonusLabel: 'Sắp mở',
    comingSoon: true,
  },
  {
    id: 'xe_dap_dao_pho',
    name: 'Xe Đạp Giỏ Mây',
    rank: 'A',
    priceCoins: 0,
    speedMultiplier: 1,
    speedBonusLabel: 'Sắp mở',
    comingSoon: true,
  },
  {
    id: 'tay_ga_sai_gon',
    name: 'Tay Ga Sài Gòn',
    rank: 'S',
    priceCoins: 0,
    speedMultiplier: 1,
    speedBonusLabel: 'Sắp mở',
    comingSoon: true,
  },
  {
    id: 'sieu_mo_to',
    name: 'Siêu Mô Tô',
    rank: 'S',
    priceCoins: 0,
    speedMultiplier: 1,
    speedBonusLabel: 'Sắp mở',
    comingSoon: true,
  },
];

export const LIVE_MOUNTS: MountMeta[] = MOUNT_SLOTS.filter(
  (m): m is MountMeta & { mountId: LiveMountId } =>
    !m.comingSoon && Boolean(m.mountId)
);

export const MOUNT_BY_ID: Record<LiveMountId, MountMeta & { mountId: LiveMountId }> =
  Object.fromEntries(LIVE_MOUNTS.map((m) => [m.mountId, m])) as Record<
    LiveMountId,
    MountMeta & { mountId: LiveMountId }
  >;

export function mapExternalMountToMeta(entry: ExternalMountEntry): MountMeta & { mountId: LiveMountId } {
  const rank = entry.rank in MOUNT_SPEED_BY_RANK ? entry.rank : 'S';
  return {
    id: entry.id,
    mountId: entry.id as LiveMountId,
    name: entry.name,
    rank,
    priceCoins: Math.max(0, Math.round(entry.priceCoins ?? 0)),
    speedMultiplier:
      typeof entry.speedMultiplier === 'number' && entry.speedMultiplier > 0
        ? entry.speedMultiplier
        : MOUNT_SPEED_BY_RANK[rank],
    speedBonusLabel: entry.speedBonusLabel || MOUNT_BONUS_LABEL_BY_RANK[rank],
    comingSoon: Boolean(entry.comingSoon),
  };
}

export function getAllMountSlots(): MountMeta[] {
  const dynamicEntries = getDynamicMounts();
  if (dynamicEntries.length === 0) return MOUNT_SLOTS;

  const mergedById = new Map<string, MountMeta>();
  for (const slot of MOUNT_SLOTS) {
    mergedById.set(slot.id, slot);
  }
  for (const ext of dynamicEntries) {
    if (ext && ext.id && ext.id !== 'none') {
      mergedById.set(ext.id, mapExternalMountToMeta(ext));
    }
  }
  const all = Array.from(mergedById.values());
  return [
    ...all.filter((m) => !m.comingSoon),
    ...all.filter((m) => m.comingSoon),
  ];
}

export function getLiveMounts(): Array<MountMeta & { mountId: LiveMountId }> {
  return getAllMountSlots().filter(
    (m): m is MountMeta & { mountId: LiveMountId } =>
      !m.comingSoon && Boolean(m.mountId)
  );
}

export function getMountMetaById(
  mountId?: MountId | null
): (MountMeta & { mountId: LiveMountId }) | undefined {
  if (!mountId || mountId === 'none') return undefined;
  if (mountId in MOUNT_BY_ID) {
    return MOUNT_BY_ID[mountId as LiveMountId];
  }
  const ext = getExternalMountEntry(mountId);
  if (ext && !ext.comingSoon) {
    return mapExternalMountToMeta(ext);
  }
  return undefined;
}

export function getMountSpeedMultiplier(mountId?: MountId | null): number {
  return getMountMetaById(mountId)?.speedMultiplier ?? 1;
}
