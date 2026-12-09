import { OreId } from './miningCatalog';

export type UpgradeItemId = 'hoa_than_scepter';
export type ScepterLevel = 0 | 1 | 2 | 3;

export interface UpgradeIngredient {
  oreId: OreId;
  qty: number;
}

export interface UpgradeTierSpec {
  level: 1 | 2 | 3;
  label: string;
  comingSoon?: boolean;
  coins: number;
  ingredients: UpgradeIngredient[];
  fireDurationMs?: number;
  summary: string;
  highlights: string[];
}

export interface SeasonalUpgradeItemMeta {
  id: UpgradeItemId;
  seasonNumber: number;
  seasonTitle: string;
  name: string;
  subtitle: string;
  actionName: string;
  tiers: [UpgradeTierSpec, UpgradeTierSpec, UpgradeTierSpec];
}

export interface PlayerUpgradesState {
  hoaThanLevel: ScepterLevel;
  equippedUpgradeId: UpgradeItemId | null;
}

export const DEFAULT_UPGRADES_STATE: PlayerUpgradesState = {
  hoaThanLevel: 0,
  equippedUpgradeId: null,
};

export const HOA_THAN_SCEPTER_META: SeasonalUpgradeItemMeta = {
  id: 'hoa_than_scepter',
  seasonNumber: 1,
  seasonTitle: 'Season 1 · Ngọn Lửa Khởi Nguyên',
  name: 'Quyền trượng Hỏa Thần',
  subtitle: 'Thánh khí rực cháy mùa đầu tiên tại Xóm Củi',
  actionName: 'Hỏa Thần',
  tiers: [
    {
      level: 1,
      label: 'Cấp 1 (Bản Base)',
      coins: 1000,
      ingredients: [
        { oreId: 'manh_dong', qty: 10 },
        { oreId: 'manh_vang', qty: 5 },
      ],
      fireDurationMs: 3000,
      summary:
        'Cầm quyền trượng Hỏa Thần với cầu lửa sơ khai ở đỉnh gậy (ẩn vật phẩm cầm tay khác khi trang bị).',
      highlights: [
        'Mở khóa hành động đặc biệt "Hỏa Thần"',
        'Giơ quyền trượng giáng xuống tạo đóm lửa trước mặt (3 giây)',
        'Bấm lại nút hành động để thi triển lại',
      ],
    },
    {
      level: 2,
      label: 'Cấp 2 (Hỏa Thần Thức Tỉnh)',
      coins: 1200,
      ingredients: [
        { oreId: 'manh_dong', qty: 50 },
        { oreId: 'manh_vang', qty: 50 },
        { oreId: 'manh_thach_anh', qty: 10 },
      ],
      fireDurationMs: 5000,
      summary:
        'Nâng cấp vĩnh viễn quyền trượng với tàn lửa xoay quanh rực rỡ và 2 đóm lửa song song.',
      highlights: [
        'Hiệu ứng lửa & tàn lửa xoay rõ nét ngay quanh đỉnh quyền trượng',
        'Chiêu "Hỏa Thần" tạo 2 đóm lửa lớn song song tồn tại 5 giây',
        'Khi bước đi sẽ để lại vệt tàn lửa rực cháy dưới chân nhân vật',
      ],
    },
    {
      level: 3,
      label: 'Cấp 3 (Tối Thượng)',
      coins: 3000,
      ingredients: [
        { oreId: 'manh_dong', qty: 70 },
        { oreId: 'manh_vang', qty: 70 },
        { oreId: 'manh_thach_anh', qty: 10 },
        { oreId: 'manh_kim_cuong', qty: 5 },
      ],
      fireDurationMs: 6000,
      summary:
        'Quyền trượng dài uy nghi hơn với lớp sương lửa đỏ uốn lượn quanh thân; tụ lực 3 giây phóng 3 cầu lửa.',
      highlights: [
        'Gậy dài hơn & có lớp khói đỏ sương lửa uốn lượn quanh thân gậy',
        'Tụ lực 3 giây trên cao: đầu gậy bốc cháy rồi phóng 3 quả cầu lửa',
        '3 quả cầu chạm đất bùng cháy thành 3 đóm lửa lớn (6 giây)',
      ],
    },
  ],
};

export const SEASONAL_UPGRADE_ITEMS: SeasonalUpgradeItemMeta[] = [
  HOA_THAN_SCEPTER_META,
];

export function canAffordUpgradeTier(
  tier: UpgradeTierSpec,
  coins: number,
  oreCounts: Record<OreId, number>
): boolean {
  if (tier.comingSoon) return false;
  if (coins < tier.coins) return false;
  for (const req of tier.ingredients) {
    if ((oreCounts[req.oreId] ?? 0) < req.qty) return false;
  }
  return true;
}

export function getScepterTierSpec(
  level: 1 | 2 | 3
): UpgradeTierSpec {
  return (
    HOA_THAN_SCEPTER_META.tiers.find((t) => t.level === level) ??
    HOA_THAN_SCEPTER_META.tiers[0]
  );
}
