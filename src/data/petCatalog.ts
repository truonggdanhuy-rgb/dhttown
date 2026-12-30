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

// ============================================================================
// EGG PETS SYSTEM ("Thú Cưng Trứng" — Trạm Trứng & Trạm Y Tế Buff)
// ============================================================================

export type EggPetId = 'tieu_le_vat' | 'tieu_tho' | 'pha_le';
export type EggPetLevel = 0 | 1 | 2 | 3; // 0 = Egg, 1..3 = Grown Flying/Companion Forms

export interface EggPetLevelInfo {
  level: 1 | 2 | 3;
  title: string;
  subtitle: string;
  description: string;
}

export interface EggPetMeta {
  id: EggPetId;
  name: string;
  defaultPetName: string;
  priceCoins: number;
  buffPriceCoins: number;
  open: boolean;
  eggDesc: string;
  buffTitle: string;
  buffActionLabel: string;
  levels: [EggPetLevelInfo, EggPetLevelInfo, EggPetLevelInfo];
}

export interface OwnedEggPet {
  id: EggPetId;
  name: string;
  level: EggPetLevel;
  displayLevel?: EggPetLevel | null; // Allows equipping any unlocked form (1/2/3)
  growth: number; // 0..100 toward next level
  hunger: number; // 0..100 (100 = completely full)
  lastHungerTickMs: number;
  buffed: boolean;
  acquiredAtMs: number;
}

export function getEggPetDisplayLevel(egg: OwnedEggPet): EggPetLevel {
  if (egg.level === 0) return 0;
  if (
    egg.displayLevel &&
    egg.displayLevel >= 1 &&
    egg.displayLevel <= egg.level
  ) {
    return egg.displayLevel;
  }
  return egg.level;
}

export interface PlayerEggPetsState {
  ownedEggs: OwnedEggPet[];
  equippedEggId: EggPetId | null;
}

export const DEFAULT_EGG_PETS_STATE: PlayerEggPetsState = {
  ownedEggs: [],
  equippedEggId: null,
};

export const EGG_PURCHASE_PRICE = 2000;
export const EGG_BUFF_PRICE = 15000;
export const EGG_ESSENCE_PRICE = 100; // Test item: instant Level 3 evolution at Trạm Y Tế
export const EGG_HUNGER_FEED_THRESHOLD = 70; // Hidden rule: only feed when hunger < 70

export const EGG_FEED_COSTS: Record<EggPetLevel, number> = {
  0: 50,
  1: 50,
  2: 100,
  3: 200,
};

// Hidden decay speeds (points per second):
// Lv 0: stays ready so 1 feed hatches immediately.
// Lv 1: reaches <70 in ~60s (fairly quick)
// Lv 2: reaches <70 in ~150s (~2.5 min)
// Lv 3: reaches <70 in ~1500s (~25 min, very slow so player is never overwhelmed)
export const EGG_HUNGER_DECAY_PER_SEC: Record<EggPetLevel, number> = {
  0: 0,
  1: 0.5,
  2: 0.2,
  3: 0.02,
};

// Growth gained per feed (level-up triggers when growth >= 100):
// Lv 0 -> 1: 1 feed (instant hatch!)
// Lv 1 -> 2: 4 feeds (balanced)
// Lv 2 -> 3: 7 feeds (longer than 1 -> 2)
export const EGG_GROWTH_PER_FEED: Record<EggPetLevel, number> = {
  0: 100,
  1: 25,
  2: 15,
  3: 0,
};

export const EGG_PET_CATALOG: EggPetMeta[] = [
  {
    id: 'tieu_le_vat',
    name: 'Trứng Tiểu Lễ Vật',
    defaultPetName: 'Tiểu Lễ Vật',
    priceCoins: EGG_PURCHASE_PRICE,
    buffPriceCoins: EGG_BUFF_PRICE,
    open: true,
    eggDesc: 'Quả trứng xanh ngọc sọc trắng ánh kim, luôn tỏa hơi ấm lấp lánh.',
    buffTitle: 'Thiên Sứ Lễ Vật Hoàng Gia',
    buffActionLabel: 'Mưa quà tặng',
    levels: [
      {
        level: 1,
        title: 'Hộp Quà Bay',
        subtitle: 'Cấp 1 · Pet bay',
        description: 'Hộp quà xanh thắt nơ trắng vàng dễ thương lơ lửng đi theo bạn.',
      },
      {
        level: 2,
        title: 'Tiểu Tiên Hộp Quà',
        subtitle: 'Cấp 2 · Vệt kim tuyến',
        description: 'Tiểu tiên nam có cánh ôm hộp quà, bay theo kèm vệt khói kim tuyến.',
      },
      {
        level: 3,
        title: 'Đại Tiểu Tiên Cầu Vồng',
        subtitle: 'Cấp 3 · Cầu vồng dẻ quạt',
        description:
          'Tiểu tiên nam lớn rực rỡ ôm hộp quà, vung tay tạo dẻ quạt kim tuyến cầu vồng bling bling.',
      },
    ],
  },
  {
    id: 'tieu_tho',
    name: 'Trứng Tiểu Thố',
    defaultPetName: 'Tiểu Thố',
    priceCoins: EGG_PURCHASE_PRICE,
    buffPriceCoins: EGG_BUFF_PRICE,
    open: false,
    eggDesc: 'Quả trứng hồng phấn dịu dàng mang dấu ấn đôi tai thỏ nhỏ.',
    buffTitle: 'Ngọc Thố Ánh Trăng',
    buffActionLabel: 'Cung trăng',
    levels: [
      { level: 1, title: 'Đang phát triển', subtitle: 'Coming Soon', description: 'Sắp ra mắt.' },
      { level: 2, title: 'Đang phát triển', subtitle: 'Coming Soon', description: 'Sắp ra mắt.' },
      { level: 3, title: 'Đang phát triển', subtitle: 'Coming Soon', description: 'Sắp ra mắt.' },
    ],
  },
  {
    id: 'pha_le',
    name: 'Trứng Pha Lê',
    defaultPetName: 'Pha Lê',
    priceCoins: EGG_PURCHASE_PRICE,
    buffPriceCoins: EGG_BUFF_PRICE,
    open: false,
    eggDesc: 'Quả trứng tím trong suốt lấp lánh như tinh thể quý.',
    buffTitle: 'Tinh Linh Pha Lê',
    buffActionLabel: 'Mưa pha lê',
    levels: [
      { level: 1, title: 'Đang phát triển', subtitle: 'Coming Soon', description: 'Sắp ra mắt.' },
      { level: 2, title: 'Đang phát triển', subtitle: 'Coming Soon', description: 'Sắp ra mắt.' },
      { level: 3, title: 'Đang phát triển', subtitle: 'Coming Soon', description: 'Sắp ra mắt.' },
    ],
  },
];

export const EGG_PET_BY_ID: Record<EggPetId, EggPetMeta> = Object.fromEntries(
  EGG_PET_CATALOG.map((e) => [e.id, e])
) as Record<EggPetId, EggPetMeta>;

export function applyEggHungerDecay(egg: OwnedEggPet, nowMs: number): OwnedEggPet {
  if (egg.level === 0) return egg;
  const elapsedSec = Math.max(0, (nowMs - egg.lastHungerTickMs) / 1000);
  if (elapsedSec <= 0.01) return egg;
  const decay = elapsedSec * EGG_HUNGER_DECAY_PER_SEC[egg.level];
  if (decay <= 0) return egg;
  const nextHunger = Math.max(0, egg.hunger - decay);
  return {
    ...egg,
    hunger: nextHunger,
    lastHungerTickMs: nowMs,
  };
}

export function applyEggStateDecay(
  state: PlayerEggPetsState,
  nowMs: number
): PlayerEggPetsState {
  if (state.ownedEggs.length === 0) return state;
  let changed = false;
  const nextEggs = state.ownedEggs.map((egg) => {
    const updated = applyEggHungerDecay(egg, nowMs);
    if (updated !== egg) changed = true;
    return updated;
  });
  return changed ? { ...state, ownedEggs: nextEggs } : state;
}

export function canFeedEggPet(egg: OwnedEggPet): boolean {
  if (egg.level === 0) return true;
  return egg.hunger < EGG_HUNGER_FEED_THRESHOLD;
}

export function feedEggPet(egg: OwnedEggPet, nowMs: number): OwnedEggPet {
  if (egg.level === 0) {
    return {
      ...egg,
      level: 1,
      growth: 0,
      hunger: 100,
      lastHungerTickMs: nowMs,
    };
  }
  const addGrowth = EGG_GROWTH_PER_FEED[egg.level];
  let nextLevel: EggPetLevel = egg.level;
  let nextGrowth = egg.growth + addGrowth;
  if (egg.level < 3 && nextGrowth >= 100) {
    nextLevel = (egg.level + 1) as EggPetLevel;
    nextGrowth = 0;
  } else if (egg.level === 3) {
    nextGrowth = 100;
  }
  return {
    ...egg,
    level: nextLevel,
    displayLevel: nextLevel > egg.level ? nextLevel : egg.displayLevel ?? null,
    growth: Math.min(100, nextGrowth),
    hunger: 100,
    lastHungerTickMs: nowMs,
  };
}

export function instantMaxEggPet(egg: OwnedEggPet, nowMs: number): OwnedEggPet {
  return {
    ...egg,
    level: 3,
    displayLevel: 3,
    growth: 100,
    hunger: 100,
    lastHungerTickMs: nowMs,
  };
}

export function getEggFeedCountLabel(egg: OwnedEggPet): {
  done: number;
  total: number;
} {
  if (egg.level === 0) return { done: 0, total: 1 };
  if (egg.level === 1) return { done: Math.round(egg.growth / 25), total: 4 };
  if (egg.level === 2) return { done: Math.min(7, Math.round(egg.growth / 15)), total: 7 };
  return { done: 1, total: 1 };
}

export function createOwnedEggPet(id: EggPetId, nowMs: number): OwnedEggPet {
  const meta = EGG_PET_BY_ID[id];
  return {
    id,
    name: meta.defaultPetName,
    level: 0,
    growth: 0,
    hunger: 100,
    lastHungerTickMs: nowMs,
    buffed: false,
    acquiredAtMs: nowMs,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function parseSavedEggPetsState(parsed: any): PlayerEggPetsState {
  if (!parsed || typeof parsed !== 'object') {
    return { ...DEFAULT_EGG_PETS_STATE };
  }
  const nowMs = Date.now();
  const seen = new Set<EggPetId>();
  const ownedEggs: OwnedEggPet[] = [];
  if (Array.isArray(parsed.ownedEggs)) {
    for (const raw of parsed.ownedEggs) {
      if (!raw || typeof raw !== 'object') continue;
      const id = raw.id as EggPetId;
      if (typeof id !== 'string' || !(id in EGG_PET_BY_ID) || seen.has(id)) continue;
      seen.add(id);
      const lvlRaw = Number(raw.level);
      const level: EggPetLevel =
        lvlRaw === 1 || lvlRaw === 2 || lvlRaw === 3 ? lvlRaw : 0;
      const growth = Number.isFinite(Number(raw.growth))
        ? Math.max(0, Math.min(100, Number(raw.growth)))
        : 0;
      const hunger = Number.isFinite(Number(raw.hunger))
        ? Math.max(0, Math.min(100, Number(raw.hunger)))
        : 100;
      const lastHungerTickMs = Number.isFinite(Number(raw.lastHungerTickMs))
        ? Number(raw.lastHungerTickMs)
        : nowMs;
      const acquiredAtMs = Number.isFinite(Number(raw.acquiredAtMs))
        ? Number(raw.acquiredAtMs)
        : nowMs;
      const name =
        typeof raw.name === 'string' && raw.name.trim().length > 0
          ? raw.name.trim().slice(0, 18)
          : EGG_PET_BY_ID[id].defaultPetName;
      const rawDisp = Number(raw.displayLevel);
      const displayLevel: EggPetLevel | null =
        (rawDisp === 1 || rawDisp === 2 || rawDisp === 3) && rawDisp <= level
          ? (rawDisp as EggPetLevel)
          : null;
      const egg = applyEggHungerDecay(
        {
          id,
          name,
          level,
          displayLevel,
          growth,
          hunger,
          lastHungerTickMs,
          buffed: Boolean(raw.buffed) && level === 3,
          acquiredAtMs,
        },
        nowMs
      );
      ownedEggs.push(egg);
    }
  }
  const equippedEggId: EggPetId | null =
    typeof parsed.equippedEggId === 'string' &&
    ownedEggs.some((e) => e.id === parsed.equippedEggId)
      ? (parsed.equippedEggId as EggPetId)
      : null;
  return { ownedEggs, equippedEggId };
}

