import { OreId } from './miningCatalog';

export type UpgradeItemId = 'hoa_than_scepter' | 'rita_escanor_axe';
export type UpgradeLevel = 0 | 1 | 2 | 3;
export type ScepterLevel = UpgradeLevel;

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
  hoaThanLevel: UpgradeLevel;
  ritaEscanorLevel: UpgradeLevel;
  equippedUpgradeId: UpgradeItemId | null;
}

export const DEFAULT_UPGRADES_STATE: PlayerUpgradesState = {
  hoaThanLevel: 0,
  ritaEscanorLevel: 0,
  equippedUpgradeId: null,
};

export const HOA_THAN_SCEPTER_META: SeasonalUpgradeItemMeta = {
  id: 'hoa_than_scepter',
  seasonNumber: 1,
  seasonTitle: 'Season 1 · Ngọn Lửa Khởi Nguyên',
  name: 'Quyền trượng Hỏa Thần',
  subtitle: 'Thánh khí rực cháy mùa đầu tiên tại Thị Trấn',
  actionName: 'Hỏa Thần',
  tiers: [
    {
      level: 1,
      label: 'Cấp 1 (Bản Base)',
      coins: 4500,
      ingredients: [
        { oreId: 'manh_dong', qty: 30 },
        { oreId: 'manh_vang', qty: 18 },
        { oreId: 'manh_thach_anh', qty: 3 },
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
      coins: 9500,
      ingredients: [
        { oreId: 'manh_dong', qty: 65 },
        { oreId: 'manh_vang', qty: 50 },
        { oreId: 'manh_thach_anh', qty: 15 },
        { oreId: 'manh_kim_cuong', qty: 3 },
      ],
      fireDurationMs: 5000,
      summary:
        'Nâng cấp quyền trượng với tàn lửa xoay, vòng tròn phép thuật dưới chân khi đứng yên, và tụ lực phóng 2 cầu lửa.',
      highlights: [
        'Đứng yên trên 2 giây hiện vòng tròn khói lửa phép thuật dưới chân',
        'Tụ lực 3 giây trên cao rồi phóng 2 quả cầu lửa bùng 2 đóm lửa lớn (5 giây)',
        'Khi bước đi để lại làn lửa đỏ tươi như bánh xe lăn bánh dưới chân',
      ],
    },
    {
      level: 3,
      label: 'Cấp 3 (Tối Thượng)',
      coins: 20000,
      ingredients: [
        { oreId: 'manh_dong', qty: 100 },
        { oreId: 'manh_vang', qty: 85 },
        { oreId: 'manh_thach_anh', qty: 30 },
        { oreId: 'manh_kim_cuong', qty: 12 },
      ],
      fireDurationMs: 6000,
      summary:
        'Quyền trượng dài tinh xảo tối thượng; triệu hồi Tinh linh lửa bay theo, mở khóa hành động "Tinh linh lửa" bay lơ lửng và tụ lực 3 giây phóng 3 cầu lửa.',
      highlights: [
        'Tinh linh lửa bay đi theo và nhún nhẹ trên không mỗi khi nhân vật đứng yên',
        'Hành động "Tinh linh lửa": hợp nhất tinh linh vào gậy, bay lơ lửng giữa sương lửa cho đến khi di chuyển',
        'Đứng yên trên 2 giây hiện vòng tròn sương lửa đỏ cam dưới chân; tụ lực 3 giây phóng 3 cầu lửa (6 giây)',
      ],
    },
  ],
};

export const RITA_ESCANOR_AXE_META: SeasonalUpgradeItemMeta = {
  id: 'rita_escanor_axe',
  seasonNumber: 2,
  seasonTitle: 'Season 2 · Kiêu Ngạo Thái Dương',
  name: 'Rìu Rita Escanor',
  subtitle: 'Thần phủ Thái Dương huyền thoại mùa 2 tại Thị Trấn',
  actionName: 'Rìu Rita',
  tiers: [
    {
      level: 1,
      label: 'Cấp 1 (Bản Base)',
      coins: 6000,
      ingredients: [
        { oreId: 'manh_dong', qty: 40 },
        { oreId: 'manh_vang', qty: 25 },
        { oreId: 'manh_thach_anh', qty: 5 },
      ],
      summary:
        'Trang bị Rìu Rita Escanor với hiệu ứng chớp sáng bóng loáng ở lưỡi rìu và mở khóa hành động tụ quả cầu lửa mặt trời vàng cam trên tay.',
      highlights: [
        'Lưỡi rìu chớp sáng lung linh bóng loáng chuẩn Pixel Full HD',
        'Mở khóa hành động "Rìu Rita": tay còn lại tụ cầu lửa mặt trời vàng cam giữ yên 7 giây',
        'Tư thế vác cầm oai phong hiển thị ở cả góc nhìn trước và sau',
      ],
    },
    {
      level: 2,
      label: 'Cấp 2 (Thái Dương Bùng Cháy)',
      coins: 12000,
      ingredients: [
        { oreId: 'manh_dong', qty: 80 },
        { oreId: 'manh_vang', qty: 60 },
        { oreId: 'manh_thach_anh', qty: 20 },
        { oreId: 'manh_kim_cuong', qty: 5 },
      ],
      summary:
        'Rìu tỏa lửa vàng nhẹ cùng tia sét lửa thoáng qua trên đầu rìu; hành động nâng cấp giơ cả 2 tay phóng mặt trời khổng lồ bay lên cao giữ yên 10 giây.',
      highlights: [
        'Hiệu ứng lửa vàng nhẹ quanh lưỡi rìu & tia lửa sét lóe nhẹ ở đầu rìu',
        'Hành động "Rìu Rita" Cấp 2: giơ cả 2 tay (kèm tay giơ rìu), cầu lửa bay cao phình to cực khổng lồ',
        'Giữ yên Thái Dương khổng lồ rực cháy trên bầu trời suốt 10 giây',
      ],
    },
    {
      level: 3,
      label: 'Cấp 3 (Tối Thượng · Ngạo Sư)',
      coins: 25000,
      ingredients: [
        { oreId: 'manh_dong', qty: 120 },
        { oreId: 'manh_vang', qty: 100 },
        { oreId: 'manh_thach_anh', qty: 40 },
        { oreId: 'manh_kim_cuong', qty: 15 },
      ],
      summary:
        'Tụ lực cực nhanh rực cháy hai tay rồi bổ Rìu Rita cực mạnh xuống đất, làm mặt đất nứt toạc phát sáng và mặt trời nứt dần suốt 12 giây.',
      highlights: [
        'Giơ 2 tay tụ Mặt Trời cực nhanh & rực cháy chói lòa hơn bản Cấp 2',
        'Hạ tay vung Rìu Rita chém 1 nhát cực mạnh về trước làm mặt đất nứt toạc rực dung nham',
        'Mặt trời trên cao xuất hiện vết nứt lan dần rồi tan biến hoàn toàn sau 12 giây',
      ],
    },
  ],
};

export const SEASONAL_UPGRADE_ITEMS: SeasonalUpgradeItemMeta[] = [
  RITA_ESCANOR_AXE_META,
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

export function getUpgradeItemMeta(
  itemId: UpgradeItemId
): SeasonalUpgradeItemMeta {
  return (
    SEASONAL_UPGRADE_ITEMS.find((it) => it.id === itemId) ??
    HOA_THAN_SCEPTER_META
  );
}

export function getUpgradeTierSpec(
  itemId: UpgradeItemId,
  level: 1 | 2 | 3
): UpgradeTierSpec {
  const meta = getUpgradeItemMeta(itemId);
  return meta.tiers.find((t) => t.level === level) ?? meta.tiers[0];
}

export function getScepterTierSpec(
  level: 1 | 2 | 3
): UpgradeTierSpec {
  return getUpgradeTierSpec('hoa_than_scepter', level);
}
