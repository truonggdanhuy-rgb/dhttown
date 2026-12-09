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

export type PetId = 'un_in' | 'sieu_khuyen_canh_sat' | 'hiep_si_lon';

export type PetSizeCategory = 'small' | 'medium' | 'large';
export type PetRank = 'B' | 'A' | 'S';
export type PetCategory = 'ground' | 'flying';
export type PetGaitType = 'bipedal' | 'quadruped' | 'flying';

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
    priceCoins: 550,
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
    id: 'sieu_khuyen_canh_sat',
    name: 'Siêu Khuyển Cảnh Sát',
    breed: 'Khuyển Nghiệp Vụ K9',
    rank: 'A',
    category: 'ground',
    gait: 'quadruped',
    sizeCategory: 'large',
    heightRatioToPlayer: 0.5,
    priceCoins: 650,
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
    priceCoins: 750,
    badge: 'Rank A',
    description:
      'Cô nàng hiệp sĩ lợn phong cách anime kiêu hãnh, khoác giáp bạc choàng đỏ, cầm kiếm báu và sải bước bằng 2 chân.',
    highlights: [
      'Hạng A · Pet bộ đi 2 chân',
      'Giáp bạc, áo choàng đỏ & thanh kiếm hiệp sĩ',
      'Tạo hình anime Pixel HD đi 2 chân uyển chuyển',
    ],
  },
];

export const PET_BY_ID: Record<PetId, PetMeta> = Object.fromEntries(
  PET_CATALOG.map((p) => [p.id, p])
) as Record<PetId, PetMeta>;
