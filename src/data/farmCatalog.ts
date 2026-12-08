import { PLANT_BY_ID, PlantId } from './plantCatalog';

export type FarmProductId =
  | 'mut_dau'
  | 'tra_huong_duong'
  | 'nuoc_ep_tao'
  | 'tui_thom_oai_huong'
  | 'tra_tre_mat'
  | 'cao_ho_lo';

export type FarmSupplyId =
  | 'phan_bon_huu_co'
  | 'nuoc_gieng_mat'
  | 'thuc_an_vit'
  | 'thoc_giong_vang'
  | 'hat_giong_hiem'
  | 'moi_cau_tep';

export interface FarmProductItem {
  id: FarmProductId;
  name: string;
  sellPrice: number;
  accentHex: string;
  badgeHex: string;
  ingredients: Array<{ plantId: PlantId; qty: number }>;
  description: string;
}

export interface FarmSupplyItem {
  id: FarmSupplyId;
  name: string;
  buyPrice: number;
  accentHex: string;
  description: string;
}

export const CROP_SELL_PRICES: Record<PlantId, number> = {
  huong_duong: 4,
  bong: 4,
  dau: 5,
  ho_lo: 6,
  tre_xanh: 5,
  cam_tu_cau: 6,
  kim_tien: 8,
  tao: 6,
  oai_huong: 7,
};

export const FARM_PRODUCT_CATALOG: FarmProductItem[] = [
  {
    id: 'mut_dau',
    name: 'Mứt Dâu Quê',
    sellPrice: 18,
    accentHex: '#DC2626',
    badgeHex: '#FEE2E2',
    ingredients: [
      { plantId: 'dau', qty: 2 },
      { plantId: 'tao', qty: 1 },
    ],
    description: 'Mứt dâu nấu lửa rơm thơm lừng.',
  },
  {
    id: 'tra_huong_duong',
    name: 'Trà Hướng Dương',
    sellPrice: 14,
    accentHex: '#D97706',
    badgeHex: '#FEF3C7',
    ingredients: [{ plantId: 'huong_duong', qty: 3 }],
    description: 'Trà hoa nắng ấm dịu mát.',
  },
  {
    id: 'nuoc_ep_tao',
    name: 'Nước Ép Táo',
    sellPrice: 16,
    accentHex: '#E11D48',
    badgeHex: '#FFE4E6',
    ingredients: [{ plantId: 'tao', qty: 2 }],
    description: 'Táo vườn ép mát lạnh giải nhiệt.',
  },
  {
    id: 'tui_thom_oai_huong',
    name: 'Túi Oải Hương',
    sellPrice: 20,
    accentHex: '#7C3AED',
    badgeHex: '#EDE9FE',
    ingredients: [
      { plantId: 'oai_huong', qty: 2 },
      { plantId: 'bong', qty: 1 },
    ],
    description: 'Túi vải bông ướp hoa oải hương.',
  },
  {
    id: 'tra_tre_mat',
    name: 'Trà Lá Tre',
    sellPrice: 15,
    accentHex: '#15803D',
    badgeHex: '#DCFCE7',
    ingredients: [
      { plantId: 'tre_xanh', qty: 2 },
      { plantId: 'cam_tu_cau', qty: 1 },
    ],
    description: 'Thức uống thanh mát hương đồng nội.',
  },
  {
    id: 'cao_ho_lo',
    name: 'Trà Hồ Lô',
    sellPrice: 24,
    accentHex: '#0D9488',
    badgeHex: '#CCFBF1',
    ingredients: [
      { plantId: 'ho_lo', qty: 2 },
      { plantId: 'kim_tien', qty: 1 },
    ],
    description: 'Thảo mộc hồ lô quý bồi bổ sức khỏe.',
  },
];

export const FARM_SUPPLY_CATALOG: FarmSupplyItem[] = [
  {
    id: 'phan_bon_huu_co',
    name: 'Phân Hữu Cơ',
    buyPrice: 6,
    accentHex: '#78350F',
    description: 'Bón gốc giúp cây vườn xanh tốt.',
  },
  {
    id: 'nuoc_gieng_mat',
    name: 'Nước Giếng',
    buyPrice: 3,
    accentHex: '#0284C7',
    description: 'Xô nước giếng làng mát lành tưới cây.',
  },
  {
    id: 'thuc_an_vit',
    name: 'Cám Nuôi Vịt',
    buyPrice: 5,
    accentHex: '#CA8A04',
    description: 'Thức ăn cho đàn vịt ở ao sau này.',
  },
  {
    id: 'thoc_giong_vang',
    name: 'Thóc Vàng',
    buyPrice: 4,
    accentHex: '#B45309',
    description: 'Thóc mẩy dùng rải sân và nuôi vịt.',
  },
  {
    id: 'hat_giong_hiem',
    name: 'Túi Hạt Giống',
    buyPrice: 8,
    accentHex: '#16A34A',
    description: 'Túi giống tuyển chọn cho vụ mùa mới.',
  },
  {
    id: 'moi_cau_tep',
    name: 'Mồi Tép Sông',
    buyPrice: 5,
    accentHex: '#EA580C',
    description: 'Mồi thơm chuẩn bị đi câu ven sông.',
  },
];

export interface FarmInventoryState {
  crops: Record<PlantId, number>;
  products: Record<FarmProductId, number>;
  supplies: Record<FarmSupplyId, number>;
}

export function createInitialFarmInventory(): FarmInventoryState {
  const crops = Object.fromEntries(
    Object.keys(PLANT_BY_ID).map((id) => [id, 0])
  ) as Record<PlantId, number>;
  crops.huong_duong = 3;
  crops.dau = 2;
  crops.tao = 2;

  const products = Object.fromEntries(
    FARM_PRODUCT_CATALOG.map((p) => [p.id, 0])
  ) as Record<FarmProductId, number>;
  products.mut_dau = 1;

  const supplies = Object.fromEntries(
    FARM_SUPPLY_CATALOG.map((s) => [s.id, 0])
  ) as Record<FarmSupplyId, number>;
  supplies.phan_bon_huu_co = 2;
  supplies.nuoc_gieng_mat = 3;
  supplies.thuc_an_vit = 2;

  return { crops, products, supplies };
}
