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

export type PetId = 'sieu_khuyen_canh_sat';

export type PetSizeCategory = 'small' | 'medium' | 'large';

export interface PetMeta {
  id: PetId;
  name: string;
  breed: string;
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
    id: 'sieu_khuyen_canh_sat',
    name: 'Siêu Khuyển Cảnh Sát',
    breed: 'Khuyển Nghiệp Vụ K9',
    sizeCategory: 'large',
    heightRatioToPlayer: 0.5,
    priceCoins: 1800,
    badge: 'K9',
    description:
      'Chú chó cảnh sát lông vàng mặt sáng thông minh, đeo bộ phát tín hiệu có ăng-ten nhỏ gọn trên lưng.',
    highlights: [
      'Cao bằng ~50% nhân vật',
      'Thiết bị định vị K9 kèm ăng-ten trên lưng',
      'Bước chạy 4 chân tự nhiên theo nhân vật',
    ],
  },
];

export const PET_BY_ID: Record<PetId, PetMeta> = Object.fromEntries(
  PET_CATALOG.map((p) => [p.id, p])
) as Record<PetId, PetMeta>;
