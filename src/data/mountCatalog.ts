import { MountId } from '../types/avatar';

export type MountRank = 'A' | 'S' | 'S+' | 'S++';

export const MOUNT_SPEED_BY_RANK: Record<MountRank, number> = {
  A: 1.42,
  S: 1.75, // Tốc độ gốc bậc S lấy chuẩn theo Bồ Công Anh
  'S+': 2.2,
  'S++': 2.65,
};

export const MOUNT_BONUS_LABEL_BY_RANK: Record<MountRank, string> = {
  A: '+42% tốc độ',
  S: '+75% tốc độ',
  'S+': '+120% tốc độ',
  'S++': '+165% tốc độ',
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
    rank: 'S++',
    priceCoins: 35000,
    speedMultiplier: MOUNT_SPEED_BY_RANK['S++'],
    speedBonusLabel: MOUNT_BONUS_LABEL_BY_RANK['S++'],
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

export function getMountSpeedMultiplier(mountId?: MountId | null): number {
  if (!mountId || mountId === 'none') return 1;
  return MOUNT_BY_ID[mountId]?.speedMultiplier ?? 1;
}
