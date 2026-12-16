/**
 * ============================================================================
 * DHTTOWN PET DESIGN STANDARD (MANDATORY FOR ALL AI & DEVELOPERS)
 * ============================================================================
 * 1. SINGLE 3/4 SIDE-PROFILE POSE:
 *    - Draw every pet ONCE in a canonical 3/4 diagonal side-profile facing RIGHT.
 *    - NEVER create front, back, or 4-directional sprite sheets for pets.
 *    - When moving/facing LEFT, mirror horizontally via `ctx.scale(-1, 1)`.
 * 2. NATURAL ARTICULATED GAIT:
 *    - Quadruped pets MUST use a real 4-frame diagonal limb stride cycle
 *      with darker far-side legs for 3/4 depth. NEVER use stiff body-bounce walks.
 * 3. SIZE CALIBRATION:
 *    - Player visible height is ~84px. Large pets (like Siêu khuyển cảnh sát)
 *      are ~42px tall (~50% of character height).
 * 4. ZERO-LAG PIXEL HD:
 *    - Pre-bake offscreen sprite frames at low FPS (~4–6 FPS), zero `shadowBlur`.
 * See `src/PET_STANDARD.md` for full details.
 * ============================================================================
 */

export type PetId =
  | 'un_in'
  | 'sieu_khuyen_canh_sat'
  | 'hiep_si_lon'
  | 'slime_xanh'
  | 'slime_hong'
  | 'vit_bong_bay'
  | 'keroppi';

export type PetSizeCategory = 'small' | 'medium' | 'large';
export type PetRank = 'B' | 'A' | 'S';
export type PetCategory = 'ground' | 'flying';
export type PetGaitType = 'bipedal' | 'quadruped' | 'slime' | 'flying';

export interface PetMeta {
  id: PetId;
  name: string;
  breed: string;
  rank: PetRank;
  category: PetCategory;
  gait: PetGaitType;
  sizeCategory: PetSizeCategory;
  heightRatioToPlayer: number;
  priceCoins: number;
  shop?: 'station' | 'sanrio';
  badge: string;
  description: string;
  highlights: string[];
}

export interface PlayerPetsState {
  ownedPets: PetId[];
  equippedPetId: PetId | null;
}

export const DEFAULT_PETS_STATE: PlayerPetsState = {
  ownedPets: [],
  equippedPetId: null,
};

export const PET_CATALOG: PetMeta[] = [
  {
    id: 'un_in',
    name: 'Ủn Ỉn',
    breed: 'Tiểu Trư Hoàng Gia',
    rank: 'A',
    category: 'ground',
    gait: 'bipedal',
    sizeCategory: 'medium',
    heightRatioToPlayer: 0.44,
    priceCoins: 2000,
    badge: 'Rank A',
    description:
      'Chú lợn hồng cực kỳ dễ thương, đội vương miện vàng đính ngọc trên đầu và tung tăng bước đi bằng 2 chân.',
    highlights: [
      'Hạng A · Pet bộ đi 2 chân',
      'Vương miện vàng hoàng gia đính ngọc lấp lánh',
      'Dáng đi 2 chân Pixel HD mềm mại tự nhiên',
    ],
  },
  {
    id: 'slime_xanh',
    name: 'Slime Xanh',
    breed: 'Thạch Lỏng Thần Thoại',
    rank: 'A',
    category: 'ground',
    gait: 'slime',
    sizeCategory: 'medium',
    heightRatioToPlayer: 0.38,
    priceCoins: 2000,
    badge: 'Rank A',
    description:
      'Bé Slime xanh ngọc trong veo như chất lỏng sệt, có đôi cánh thạch nhỏ xíu, sừng giọt nước và ấn vàng lấp lánh, nhún nhảy cực dẻo.',
    highlights: [
      'Hạng A · Pet bộ nhún dẻo',
      'Chất lỏng sệt bóng mượt Pixel Full HD',
      'Bật nhảy co giãn mềm mại theo từng bước chân',
    ],
  },
  {
    id: 'slime_hong',
    name: 'Slime Hồng',
    breed: 'Thạch Lỏng Anh Đào',
    rank: 'A',
    category: 'ground',
    gait: 'slime',
    sizeCategory: 'medium',
    heightRatioToPlayer: 0.38,
    priceCoins: 2000,
    badge: 'Rank A',
    description:
      'Bé Slime hồng dâu ngọt ngào sánh mịn như thạch lỏng, má hồng hây hây, đôi cánh thạch nhỏ xinh và bước nhún nảy tung tăng.',
    highlights: [
      'Hạng A · Pet bộ nhún dẻo',
      'Chất thạch hồng bóng bẩy với bọt khí bên trong',
      'Nhún nảy cực dễ thương khi đồng hành',
    ],
  },
  {
    id: 'sieu_khuyen_canh_sat',
    name: 'Siêu Khuyển Cảnh Sát',
    breed: 'Khuyển Nghiệp Vụ K9',
    rank: 'A',
    category: 'ground',
    gait: 'quadruped',
    sizeCategory: 'large',
    heightRatioToPlayer: 0.5,
    priceCoins: 2000,
    badge: 'Rank A',
    description:
      'Chú chó cảnh sát lông vàng mặt sáng thông minh, đeo bộ phát tín hiệu có ăng-ten nhỏ gọn trên lưng.',
    highlights: [
      'Hạng A · Pet bộ chạy 4 chân',
      'Thiết bị định vị K9 kèm ăng-ten trên lưng',
      'Bước chạy 4 chân tự nhiên theo nhân vật',
    ],
  },
  {
    id: 'hiep_si_lon',
    name: 'Hiệp Sĩ Lợn',
    breed: 'Nữ Hiệp Sĩ Anime',
    rank: 'A',
    category: 'ground',
    gait: 'bipedal',
    sizeCategory: 'large',
    heightRatioToPlayer: 0.52,
    priceCoins: 2000,
    badge: 'Rank A',
    description:
      'Cô nàng hiệp sĩ lợn phong cách anime kiêu hãnh, khoác giáp bạc choàng đỏ, cầm kiếm báu và sải bước bằng 2 chân.',
    highlights: [
      'Hạng A · Pet bộ đi 2 chân',
      'Giáp bạc, áo choàng đỏ & thanh kiếm hiệp sĩ',
      'Tạo hình anime Pixel HD đi 2 chân uyển chuyển',
    ],
  },
  {
    id: 'vit_bong_bay',
    name: 'Vịt Bóng Bay',
    breed: 'Vịt Trắng Thích Bay',
    rank: 'S',
    category: 'ground',
    gait: 'bipedal',
    sizeCategory: 'large',
    heightRatioToPlayer: 0.56,
    priceCoins: 3500,
    badge: 'Rank S',
    description:
      'Chú vịt trắng to tròn đáng yêu cột 3 quả bóng bay vào bụng. Đứng yên 2 giây là bóng kéo vịt lơ lửng cựa chân, 3 giây sau bóng nổ ngã lăn quay hiện @@ cực hài!',
    highlights: [
      'Hạng S · Pet bộ đặc biệt có hoạt cảnh riêng',
      'Đứng yên 2s tự bay lên cựa chân, 3s bóng nổ ngã @@',
      'Đi bộ lạch bạch bám sát theo nhân vật',
    ],
  },
  {
    id: 'keroppi',
    name: 'Keroppi',
    breed: 'Ếch Xanh Sanrio',
    rank: 'A',
    category: 'ground',
    gait: 'bipedal',
    sizeCategory: 'medium',
    heightRatioToPlayer: 0.45,
    priceCoins: 2000,
    shop: 'sanrio',
    badge: 'Sanrio',
    description:
      'Chú ếch xanh Keroppi nổi tiếng nhà Sanrio với đôi mắt to tròn long lanh, má hồng xinh xắn và áo sọc đỏ trắng cực kỳ dễ thương.',
    highlights: [
      'Độc quyền Quầy Pet Sanrio · Pet bộ đi 2 chân',
      'Đồ sọc đỏ trắng & nơ cổ chuẩn phong cách Keroppi',
      'Tung tăng nhảy bước 2 chân theo sát chủ nhân',
    ],
  },
];

export const PET_BY_ID: Record<PetId, PetMeta> = Object.fromEntries(
  PET_CATALOG.map((p) => [p.id, p])
) as Record<PetId, PetMeta>;
