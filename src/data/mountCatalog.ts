import { MountId } from '../types/avatar';

export type MountRank = 'A' | 'S';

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
    speedMultiplier: 1.32,
    speedBonusLabel: '+32% tốc độ',
    comingSoon: false,
  },
  {
    id: 'jet_hoverboard',
    mountId: 'jet_hoverboard',
    name: 'Ván Phản Lực',
    rank: 'S',
    priceCoins: 3000,
    speedMultiplier: 1.65,
    speedBonusLabel: '+65% tốc độ',
    comingSoon: false,
  },
  {
    id: 'dandelion_mount',
    mountId: 'dandelion_mount',
    name: 'Bồ Công Anh',
    rank: 'S',
    priceCoins: 3500,
    speedMultiplier: 1.75,
    speedBonusLabel: '+75% tốc độ',
    comingSoon: false,
  },
  {
    id: 'spring_broom',
    mountId: 'spring_broom',
    name: 'Chổi Bay Mùa Xuân',
    rank: 'S',
    priceCoins: 3800,
    speedMultiplier: 1.8,
    speedBonusLabel: '+80% tốc độ',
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
