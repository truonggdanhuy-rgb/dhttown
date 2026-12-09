import {
  AvatarConfig,
  BackId,
  BottomId,
  CharacterAction,
  EyeStyleId,
  FurnitureCatalogItem,
  FurnitureCategory,
  HairStyleId,
  HandId,
  HeadwearId,
  HouseThemeMap,
  MascotId,
  MouthStyleId,
  SetId,
  ShoesId,
  SkinToneId,
  TopId,
  WardrobeCategoryId,
} from '../types/avatar';

export const DEFAULT_AVATAR_CONFIG: AvatarConfig = {
  name: 'Hoàng Tử Tuyết',
  view: 'front',
  skinTone: 'peach',
  headwearId: 'reindeer_antlers',
  hairStyle: 'winter_gala',
  hairColor: '#F3D9B1',
  eyeStyle: 'round_shine',
  eyeColor: '#0284C7',
  mouthStyle: 'neutral',
  blush: false,
  topId: 'winter_gala_coat',
  bottomId: 'winter_gala_pants',
  setId: 'winter_gala_male',
  mascotId: 'none',
  shoesId: 'none',
  handId: 'none',
  backId: 'none',
};

export const MANNEQUIN_BASE_CONFIG: AvatarConfig = {
  name: 'Manacanh',
  view: 'front',
  skinTone: 'peach',
  headwearId: 'none',
  hairStyle: 'bald',
  hairColor: '#2D241E',
  eyeStyle: 'round_shine',
  eyeColor: '#1E1B18',
  mouthStyle: 'neutral',
  blush: false,
  topId: 'none',
  bottomId: 'none',
  setId: 'none',
  mascotId: 'none',
  shoesId: 'none',
  handId: 'none',
  backId: 'none',
};

// Actions menu excludes idle & walk since those are automatic defaults
export const ACTION_OPTIONS: { id: CharacterAction; label: string }[] = [
  { id: 'jump', label: 'Nhảy lên' },
  { id: 'cheer', label: 'Hoan hô' },
  { id: 'wave', label: 'Vẫy chào' },
  { id: 'cry', label: 'Khóc nhè' },
];

export const WARDROBE_CATEGORIES: { id: WardrobeCategoryId; label: string }[] = [
  { id: 'preset', label: 'Phối sẵn' },
  { id: 'skin', label: 'Màu da' },
  { id: 'headwear', label: 'Phụ kiện đầu' },
  { id: 'hair', label: 'Tóc' },
  { id: 'face', label: 'Biểu cảm' },
  { id: 'top', label: 'Áo' },
  { id: 'bottom', label: 'Quần / Váy' },
  { id: 'set', label: 'Set' },
  { id: 'mascot', label: 'Mascot' },
  { id: 'shoes', label: 'Giày' },
  { id: 'hand', label: 'Phụ kiện tay' },
  { id: 'back', label: 'Phụ kiện lưng' },
];

export const SKIN_TONE_OPTIONS: { id: SkinToneId; label: string; color: string }[] = [
  { id: 'peach', label: 'Hồng đào', color: '#FCD5B5' },
  { id: 'fair', label: 'Trắng sáng', color: '#FFE0CC' },
  { id: 'porcelain', label: 'Trắng sứ', color: '#FFF0E5' },
  { id: 'warm_tan', label: 'Nâu ấm', color: '#E8B287' },
  { id: 'honey', label: 'Mật ong', color: '#D19363' },
  { id: 'cocoa', label: 'Nâu sôcôla', color: '#9C623E' },
];

export const HEADWEAR_OPTIONS: { id: HeadwearId; label: string }[] = [
  { id: 'none', label: 'Không đội' },
  { id: 'reindeer_antlers', label: 'Sừng tuần lộc' },
  { id: 'reindeer_antlers_bow', label: 'Sừng nơ đỏ' },
  { id: 'gold_crown', label: 'Vương miện' },
  { id: 'academy_cap', label: 'Mũ học viện' },
  { id: 'academy_brim_hat', label: 'Mũ vành nữ' },
  { id: 'santa_hat', label: 'Mũ Noel đỏ' },
  { id: 'snow_beret', label: 'Mũ nồi tuyết' },
  { id: 'cat_headband', label: 'Tai mèo đen' },
];

export const HAIR_OPTIONS: { id: HairStyleId; label: string }[] = [
  { id: 'bald', label: 'Đầu trọc' },
  { id: 'winter_gala', label: 'Tóc dạ tiệc mùa đông (Nam)' },
  { id: 'f_medium_wavy', label: 'Tóc dạ tiệc mùa đông (Nữ)' },
  { id: 'snow_prince_hair', label: 'Tóc hoàng tử tuyết' },
  { id: 'm_spiky_tousled', label: 'Tóc học viện (Nam)' },
  { id: 'f_bob_white_clips', label: 'Tóc học viện (Nữ)' },
  { id: 'ba_ba_non_la_male', label: 'Tóc bà ba nón lá (Nam)' },
  { id: 'ba_ba_non_la_female', label: 'Tóc bà ba nón lá (Nữ)' },
  { id: 'ba_ba_hair_female', label: 'Tóc bà ba (Nữ)' },
  { id: 'viet_xanh_hair_male', label: 'Tóc Việt xanh (Nam)' },
  { id: 'viet_xanh_hair_female', label: 'Tóc Việt xanh (Nữ)' },
  { id: 'viet_do_hair_male', label: 'Tóc Việt đỏ (Nam)' },
  { id: 'viet_do_hair_female', label: 'Tóc Việt đỏ (Nữ)' },
  { id: 'tinh_khoi_hair_male', label: 'Tóc Tinh khôi (Nam)' },
  { id: 'tinh_khoi_hair_female', label: 'Tóc Tinh khôi (Nữ)' },
  { id: 'ngay_hanh_phuc_hair_male', label: 'Tóc Ngày hạnh phúc (Nam)' },
  { id: 'ngay_hanh_phuc_hair_female', label: 'Tóc Ngày hạnh phúc (Nữ)' },
  { id: 'm_fluffy_messy', label: 'Xù nhẹ tự nhiên' },
  { id: 'm_curtain_part', label: 'Rẽ ngôi lãng tử' },
  { id: 'm_side_swept', label: 'Vuốt lệch 7/3' },
  { id: 'm_neat_part', label: 'Rẽ lệch gọn gàng' },
  { id: 'm_layered_part', label: 'Tỉa layer rẽ ngôi' },
  { id: 'm_fluffy_mop', label: 'Xù bồng tròn' },
  { id: 'm_wavy_curtain', label: 'Xoăn nhẹ rẽ giữa' },
  { id: 'm_bowl_cut', label: 'Đầu nấm mái bằng' },
  { id: 'm_short_crown', label: 'Tóc ngắn chỏm phồng' },
  { id: 'f_long_wavy_part', label: 'Dài xoăn sóng' },
  { id: 'f_long_straight_bangs', label: 'Dài thẳng mái bằng' },
  { id: 'f_double_buns', label: 'Búi Na Tra' },
  { id: 'f_long_ahoge', label: 'Dài xoăn cọng ngố' },
  { id: 'f_side_ponytail', label: 'Cột lệch năng động' },
  { id: 'f_high_bun', label: 'Búi củ tỏi cao' },
  { id: 'f_twintails_bow', label: 'Hai chùm nơ hồng' },
  { id: 'f_headband_bob', label: 'Băng đô trắng' },
  { id: 'u_fluffy_bob', label: 'Bob bồng mái bay' },
  { id: 'f_pink_clips_wavy', label: 'Xoăn lơi kẹp hồng' },
  { id: 'u_soft_fluffy', label: 'Xù mềm anime' },
  { id: 'u_short_ahoge', label: 'Tóc ngắn cọng ngố' },
  { id: 'f_princess_curl', label: 'Xoăn công chúa' },
];

export const HAIR_COLORS = [
  '#F3D9B1',
  '#2D241E',
  '#F5D67B',
  '#9A5B3C',
  '#1E293B',
  '#F4A5B8',
  '#C7B8AE',
  '#E11D48',
  '#E2E8F0',
  '#0EA5E9',
];

export const EYE_OPTIONS: {
  id: EyeStyleId;
  label: string;
  mouthStyle: MouthStyleId;
}[] = [
  { id: 'sharp_cool', label: 'Sắc lạnh', mouthStyle: 'neutral' },
  { id: 'round_shine', label: 'Long lanh', mouthStyle: 'gentle_smile' },
  { id: 'anima', label: 'Anima (mắt to)', mouthStyle: 'gentle_smile' },
  { id: 'thick_brow_shine', label: 'Long lanh mày rậm', mouthStyle: 'neutral' },
  { id: 'classic', label: 'Tròn chuẩn', mouthStyle: 'gentle_smile' },
  { id: 'happy_wink', label: 'Cười tít ^ ^', mouthStyle: 'open_happy' },
  { id: 'calm', label: 'Điềm tĩnh', mouthStyle: 'neutral' },
  { id: 'sleepy', label: 'Ngái ngủ', mouthStyle: 'cat' },
];

export const EYE_COLORS = ['#0284C7', '#1E1B18', '#7C2D12', '#1D4ED8', '#047857', '#9333EA'];

export const MOUTH_OPTIONS: { id: MouthStyleId; label: string }[] = [
  { id: 'neutral', label: 'Bình thường' },
  { id: 'gentle_smile', label: 'Cười nhẹ' },
  { id: 'cat', label: 'Miệng :3' },
  { id: 'open_happy', label: 'Cười tươi' },
];

export const TOP_OPTIONS: { id: TopId; label: string }[] = [
  { id: 'none', label: 'Áo nền' },
  { id: 'starter_tee', label: 'Áo thun trắng' },
  { id: 'turtleneck_cream', label: 'Áo len cổ lọ' },
  { id: 'hoodie_sky', label: 'Hoodie xanh' },
];

export const BOTTOM_OPTIONS: { id: BottomId; label: string }[] = [
  { id: 'none', label: 'Quần nền' },
  { id: 'starter_shorts', label: 'Quần đùi xám' },
  { id: 'denim_jeans', label: 'Quần jean xanh' },
  { id: 'cream_joggers', label: 'Quần nỉ kem' },
];

export const SET_OPTIONS: {
  id: SetId;
  label: string;
  apply: { setId: SetId; topId: TopId; bottomId: BottomId; shoesId?: ShoesId };
}[] = [
  {
    id: 'none',
    label: 'Phôi cơ bản',
    apply: {
      setId: 'none',
      topId: 'none',
      bottomId: 'none',
    },
  },
  {
    id: 'winter_gala_male',
    label: 'Dạ tiệc mùa đông (Nam)',
    apply: {
      setId: 'winter_gala_male',
      topId: 'winter_gala_coat',
      bottomId: 'winter_gala_pants',
      shoesId: 'none',
    },
  },
  {
    id: 'winter_gala_female',
    label: 'Dạ tiệc mùa đông (Nữ)',
    apply: {
      setId: 'winter_gala_female',
      topId: 'winter_gala_blouse',
      bottomId: 'winter_gala_skirt',
      shoesId: 'none',
    },
  },
  {
    id: 'snow_prince',
    label: 'Hoàng tử tuyết',
    apply: {
      setId: 'snow_prince',
      topId: 'snow_prince_tunic',
      bottomId: 'snow_prince_pants',
      shoesId: 'none',
    },
  },
  {
    id: 'academy_uniform',
    label: 'Học viện (Nam)',
    apply: {
      setId: 'academy_uniform',
      topId: 'vest_shirt',
      bottomId: 'pleated_shorts',
      shoesId: 'none',
    },
  },
  {
    id: 'academy_uniform_female',
    label: 'Học viện (Nữ)',
    apply: {
      setId: 'academy_uniform_female',
      topId: 'academy_blouse',
      bottomId: 'academy_skirt',
      shoesId: 'none',
    },
  },
  {
    id: 'ba_ba_male',
    label: 'Bà ba (Nam)',
    apply: {
      setId: 'ba_ba_male',
      topId: 'ba_ba_male_top',
      bottomId: 'ba_ba_male_bottom',
      shoesId: 'none',
    },
  },
  {
    id: 'ba_ba_female',
    label: 'Bà ba (Nữ)',
    apply: {
      setId: 'ba_ba_female',
      topId: 'ba_ba_female_top',
      bottomId: 'ba_ba_female_bottom',
      shoesId: 'none',
    },
  },
  {
    id: 'viet_xanh_male',
    label: 'Việt xanh (Nam)',
    apply: {
      setId: 'viet_xanh_male',
      topId: 'viet_xanh_male_top',
      bottomId: 'viet_xanh_male_bottom',
      shoesId: 'none',
    },
  },
  {
    id: 'viet_xanh_female',
    label: 'Việt xanh (Nữ)',
    apply: {
      setId: 'viet_xanh_female',
      topId: 'viet_xanh_female_top',
      bottomId: 'viet_xanh_female_bottom',
      shoesId: 'none',
    },
  },
  {
    id: 'viet_do_male',
    label: 'Việt đỏ (Nam)',
    apply: {
      setId: 'viet_do_male',
      topId: 'viet_do_male_top',
      bottomId: 'viet_do_male_bottom',
      shoesId: 'none',
    },
  },
  {
    id: 'viet_do_female',
    label: 'Việt đỏ (Nữ)',
    apply: {
      setId: 'viet_do_female',
      topId: 'viet_do_female_top',
      bottomId: 'viet_do_female_bottom',
      shoesId: 'none',
    },
  },
  {
    id: 'tinh_khoi_male',
    label: 'Tinh khôi (Nam)',
    apply: {
      setId: 'tinh_khoi_male',
      topId: 'tinh_khoi_male_top',
      bottomId: 'tinh_khoi_male_bottom',
      shoesId: 'none',
    },
  },
  {
    id: 'tinh_khoi_female',
    label: 'Tinh khôi (Nữ)',
    apply: {
      setId: 'tinh_khoi_female',
      topId: 'tinh_khoi_female_top',
      bottomId: 'tinh_khoi_female_bottom',
      shoesId: 'none',
    },
  },
  {
    id: 'ngay_hanh_phuc_male',
    label: 'Ngày hạnh phúc (Nam)',
    apply: {
      setId: 'ngay_hanh_phuc_male',
      topId: 'ngay_hanh_phuc_male_top',
      bottomId: 'ngay_hanh_phuc_male_bottom',
      shoesId: 'none',
    },
  },
  {
    id: 'ngay_hanh_phuc_female',
    label: 'Ngày hạnh phúc (Nữ)',
    apply: {
      setId: 'ngay_hanh_phuc_female',
      topId: 'ngay_hanh_phuc_female_top',
      bottomId: 'ngay_hanh_phuc_female_bottom',
      shoesId: 'none',
    },
  },
  {
    id: 'cong_so_male',
    label: 'Công sở (Nam)',
    apply: {
      setId: 'cong_so_male',
      topId: 'cong_so_male_top',
      bottomId: 'cong_so_male_bottom',
      shoesId: 'none',
    },
  },
  {
    id: 'cong_so_female',
    label: 'Công sở (Nữ)',
    apply: {
      setId: 'cong_so_female',
      topId: 'cong_so_female_top',
      bottomId: 'cong_so_female_bottom',
      shoesId: 'none',
    },
  },
  {
    id: 'gau_nau_male',
    label: 'Gấu nâu (Nam)',
    apply: {
      setId: 'gau_nau_male',
      topId: 'gau_nau_male_top',
      bottomId: 'gau_nau_male_bottom',
      shoesId: 'none',
    },
  },
  {
    id: 'gau_nau_female',
    label: 'Gấu nâu (Nữ)',
    apply: {
      setId: 'gau_nau_female',
      topId: 'gau_nau_female_top',
      bottomId: 'gau_nau_female_bottom',
      shoesId: 'none',
    },
  },
];

export type OutfitTier = 'basic' | 'premium';

export interface OutfitPresetOption {
  id: string;
  label: string;
  tier: OutfitTier;
  apply: Pick<
    AvatarConfig,
    | 'setId'
    | 'topId'
    | 'bottomId'
    | 'shoesId'
    | 'headwearId'
    | 'backId'
    | 'handId'
  > &
    Partial<Pick<AvatarConfig, 'hairStyle' | 'hairColor'>>;
}

export const PRESET_OPTIONS: OutfitPresetOption[] = [
  {
    id: 'preset_winter_gala_male',
    label: 'Dạ tiệc mùa đông (Nam)',
    tier: 'premium',
    apply: {
      setId: 'winter_gala_male',
      topId: 'winter_gala_coat',
      bottomId: 'winter_gala_pants',
      shoesId: 'none',
      hairStyle: 'winter_gala',
      hairColor: '#F3D9B1',
      headwearId: 'reindeer_antlers',
      backId: 'none',
      handId: 'none',
    },
  },
  {
    id: 'preset_winter_gala_female',
    label: 'Dạ tiệc mùa đông (Nữ)',
    tier: 'premium',
    apply: {
      setId: 'winter_gala_female',
      topId: 'winter_gala_blouse',
      bottomId: 'winter_gala_skirt',
      shoesId: 'none',
      hairStyle: 'f_medium_wavy',
      hairColor: '#2D241E',
      headwearId: 'reindeer_antlers_bow',
      backId: 'none',
      handId: 'none',
    },
  },
  {
    id: 'preset_snow_prince',
    label: 'Hoàng tử tuyết',
    tier: 'premium',
    apply: {
      setId: 'snow_prince',
      topId: 'snow_prince_tunic',
      bottomId: 'snow_prince_pants',
      shoesId: 'none',
      hairStyle: 'snow_prince_hair',
      hairColor: '#2D241E',
      headwearId: 'gold_crown',
      backId: 'snow_prince_cape',
      handId: 'none',
    },
  },
  {
    id: 'preset_academy_male',
    label: 'Học viện (Nam)',
    tier: 'basic',
    apply: {
      setId: 'academy_uniform',
      topId: 'vest_shirt',
      bottomId: 'pleated_shorts',
      shoesId: 'none',
      hairStyle: 'm_spiky_tousled',
      hairColor: '#2D241E',
      headwearId: 'academy_cap',
      backId: 'academy_backpack',
      handId: 'none',
    },
  },
  {
    id: 'preset_academy_female',
    label: 'Học viện (Nữ)',
    tier: 'basic',
    apply: {
      setId: 'academy_uniform_female',
      topId: 'academy_blouse',
      bottomId: 'academy_skirt',
      shoesId: 'none',
      hairStyle: 'f_bob_white_clips',
      hairColor: '#2D241E',
      headwearId: 'academy_brim_hat',
      backId: 'academy_backpack',
      handId: 'none',
    },
  },
  {
    id: 'preset_ba_ba_male',
    label: 'Bà ba nón lá (Nam)',
    tier: 'basic',
    apply: {
      setId: 'ba_ba_male',
      topId: 'ba_ba_male_top',
      bottomId: 'ba_ba_male_bottom',
      shoesId: 'none',
      hairStyle: 'ba_ba_non_la_male',
      hairColor: '#2D241E',
      headwearId: 'none',
      backId: 'none',
      handId: 'none',
    },
  },
  {
    id: 'preset_ba_ba_female_non_la',
    label: 'Bà ba nón lá (Nữ)',
    tier: 'basic',
    apply: {
      setId: 'ba_ba_female',
      topId: 'ba_ba_female_top',
      bottomId: 'ba_ba_female_bottom',
      shoesId: 'none',
      hairStyle: 'ba_ba_non_la_female',
      hairColor: '#2D241E',
      headwearId: 'none',
      backId: 'none',
      handId: 'none',
    },
  },
  {
    id: 'preset_viet_xanh_male',
    label: 'Việt xanh (Nam)',
    tier: 'basic',
    apply: {
      setId: 'viet_xanh_male',
      topId: 'viet_xanh_male_top',
      bottomId: 'viet_xanh_male_bottom',
      shoesId: 'none',
      hairStyle: 'viet_xanh_hair_male',
      hairColor: '#2D241E',
      headwearId: 'none',
      backId: 'none',
      handId: 'none',
    },
  },
  {
    id: 'preset_viet_xanh_female',
    label: 'Việt xanh (Nữ)',
    tier: 'basic',
    apply: {
      setId: 'viet_xanh_female',
      topId: 'viet_xanh_female_top',
      bottomId: 'viet_xanh_female_bottom',
      shoesId: 'none',
      hairStyle: 'viet_xanh_hair_female',
      hairColor: '#2D241E',
      headwearId: 'none',
      backId: 'none',
      handId: 'none',
    },
  },
  {
    id: 'preset_viet_do_male',
    label: 'Việt đỏ (Nam)',
    tier: 'premium',
    apply: {
      setId: 'viet_do_male',
      topId: 'viet_do_male_top',
      bottomId: 'viet_do_male_bottom',
      shoesId: 'none',
      hairStyle: 'viet_do_hair_male',
      hairColor: '#2D241E',
      headwearId: 'none',
      backId: 'none',
      handId: 'none',
    },
  },
  {
    id: 'preset_viet_do_female',
    label: 'Việt đỏ (Nữ)',
    tier: 'premium',
    apply: {
      setId: 'viet_do_female',
      topId: 'viet_do_female_top',
      bottomId: 'viet_do_female_bottom',
      shoesId: 'none',
      hairStyle: 'viet_do_hair_female',
      hairColor: '#2D241E',
      headwearId: 'none',
      backId: 'none',
      handId: 'none',
    },
  },
  {
    id: 'preset_tinh_khoi_male',
    label: 'Tinh khôi (Nam)',
    tier: 'basic',
    apply: {
      setId: 'tinh_khoi_male',
      topId: 'tinh_khoi_male_top',
      bottomId: 'tinh_khoi_male_bottom',
      shoesId: 'none',
      hairStyle: 'tinh_khoi_hair_male',
      hairColor: '#2D241E',
      headwearId: 'none',
      backId: 'none',
      handId: 'none',
    },
  },
  {
    id: 'preset_tinh_khoi_female',
    label: 'Tinh khôi (Nữ)',
    tier: 'basic',
    apply: {
      setId: 'tinh_khoi_female',
      topId: 'tinh_khoi_female_top',
      bottomId: 'tinh_khoi_female_bottom',
      shoesId: 'none',
      hairStyle: 'tinh_khoi_hair_female',
      hairColor: '#2D241E',
      headwearId: 'none',
      backId: 'none',
      handId: 'none',
    },
  },
  {
    id: 'preset_cong_so_male',
    label: 'Công sở (Nam)',
    tier: 'basic',
    apply: {
      setId: 'cong_so_male',
      topId: 'cong_so_male_top',
      bottomId: 'cong_so_male_bottom',
      shoesId: 'none',
      headwearId: 'none',
      backId: 'none',
      handId: 'none',
    },
  },
  {
    id: 'preset_cong_so_female',
    label: 'Công sở (Nữ)',
    tier: 'basic',
    apply: {
      setId: 'cong_so_female',
      topId: 'cong_so_female_top',
      bottomId: 'cong_so_female_bottom',
      shoesId: 'none',
      headwearId: 'none',
      backId: 'none',
      handId: 'none',
    },
  },
  {
    id: 'preset_gau_nau_male',
    label: 'Gấu nâu (Nam)',
    tier: 'basic',
    apply: {
      setId: 'gau_nau_male',
      topId: 'gau_nau_male_top',
      bottomId: 'gau_nau_male_bottom',
      shoesId: 'none',
      headwearId: 'none',
      backId: 'none',
      handId: 'none',
    },
  },
  {
    id: 'preset_gau_nau_female',
    label: 'Gấu nâu (Nữ)',
    tier: 'basic',
    apply: {
      setId: 'gau_nau_female',
      topId: 'gau_nau_female_top',
      bottomId: 'gau_nau_female_bottom',
      shoesId: 'none',
      headwearId: 'none',
      backId: 'none',
      handId: 'none',
    },
  },
  {
    id: 'preset_ngay_hanh_phuc_male',
    label: 'Ngày hạnh phúc (Nam)',
    tier: 'premium',
    apply: {
      setId: 'ngay_hanh_phuc_male',
      topId: 'ngay_hanh_phuc_male_top',
      bottomId: 'ngay_hanh_phuc_male_bottom',
      shoesId: 'none',
      hairStyle: 'ngay_hanh_phuc_hair_male',
      hairColor: '#2D241E',
      headwearId: 'none',
      backId: 'none',
      handId: 'none',
    },
  },
  {
    id: 'preset_ngay_hanh_phuc_female',
    label: 'Ngày hạnh phúc (Nữ)',
    tier: 'premium',
    apply: {
      setId: 'ngay_hanh_phuc_female',
      topId: 'ngay_hanh_phuc_female_top',
      bottomId: 'ngay_hanh_phuc_female_bottom',
      shoesId: 'none',
      hairStyle: 'ngay_hanh_phuc_hair_female',
      hairColor: '#2D241E',
      headwearId: 'none',
      backId: 'none',
      handId: 'none',
    },
  },
];

export const MASCOT_OPTIONS: { id: MascotId; label: string }[] = [
  { id: 'none', label: 'Không có' },
];

export const SHOES_OPTIONS: { id: ShoesId; label: string }[] = [
  { id: 'none', label: 'Mặc định / Chân trần' },
  { id: 'white_sneakers', label: 'Sneaker trắng' },
  { id: 'brown_loafers', label: 'Giày da nâu' },
  { id: 'bear_slippers', label: 'Dép bông' },
  { id: 'red_high_tops', label: 'Cổ cao đỏ' },
];

export const HAND_OPTIONS: { id: HandId; label: string }[] = [
  { id: 'none', label: 'Tay không' },
  { id: 'star_wand', label: 'Gậy sao' },
  { id: 'wooden_sword', label: 'Kiếm gỗ' },
  { id: 'lantern', label: 'Đèn lồng' },
  { id: 'hot_cocoa', label: 'Ly ca cao' },
  { id: 'ice_bouquet', label: 'Bó hoa tuyết' },
];

export const BACK_OPTIONS: { id: BackId; label: string }[] = [
  { id: 'none', label: 'Không đeo' },
  { id: 'snow_prince_cape', label: 'Áo choàng tuyết' },
  { id: 'royal_cape', label: 'Áo choàng đỏ' },
  { id: 'snow_wings', label: 'Cánh tuyết' },
  { id: 'academy_backpack', label: 'Balo học viện' },
  { id: 'mini_backpack', label: 'Ba lô nâu' },
  { id: 'bat_wings', label: 'Cánh dơi' },
  { id: 'winter_scarf', label: 'Khăn choàng' },
];

export const DEFAULT_HOUSE_THEMES: HouseThemeMap = {
  living: {
    wallColor: '#FAF3DC',
    wainscotColor: '#E5D5C3',
    floorColor: '#C89B6E',
  },
  kitchen: {
    wallColor: '#FAF3DC',
    wainscotColor: '#E6DEC8',
    floorColor: '#E5D8BE',
  },
  lounge: {
    wallColor: '#FAF3DC',
    wainscotColor: '#E5D5C3',
    floorColor: '#C29368',
  },
  bedroom: {
    wallColor: '#FAF3DC',
    wainscotColor: '#E5D5C3',
    floorColor: '#CA9E72',
  },
  bathroom: {
    wallColor: '#EBF6F8',
    wainscotColor: '#CCE4EA',
    floorColor: '#C8DFEA',
  },
};

export const WALL_COLOR_SWATCHES = [
  { label: 'Kem ấm', wall: '#F5EFE6', wainscot: '#E5D5C3' },
  { label: 'Xanh bạc hà', wall: '#EDF4EE', wainscot: '#D5E3D8' },
  { label: 'Xanh trời nhạt', wall: '#EEF3F9', wainscot: '#D6E0EC' },
  { label: 'Hồng phấn', wall: '#F6EEF2', wainscot: '#E5D3DC' },
  { label: 'Xanh biển dịu', wall: '#EBF6F8', wainscot: '#CCE4EA' },
  { label: 'Vàng bơ', wall: '#FAF3DF', wainscot: '#E8D9B5' },
];

export const FLOOR_COLOR_SWATCHES = [
  { label: 'Gỗ sồi', color: '#C89B6E' },
  { label: 'Gỗ óc chó', color: '#9C6F47' },
  { label: 'Gỗ sáng', color: '#DEC3A1' },
  { label: 'Gạch kem', color: '#D9C5A9' },
  { label: 'Gạch men xanh', color: '#D5E2E6' },
  { label: 'Đá xám nhạt', color: '#CBD5E1' },
];

export const FURNITURE_CATEGORIES: {
  id: FurnitureCategory;
  label: string;
}[] = [
  { id: 'wall', label: 'Treo tường' },
  { id: 'floor', label: 'Sàn' },
  { id: 'floor_paint', label: 'Sơn sàn' },
  { id: 'wall_paint', label: 'Sơn tường' },
];

export const FURNITURE_CATALOG: FurnitureCatalogItem[] = [
  {
    id: 'clock_wall',
    name: 'Đồng hồ treo tường',
    category: 'wall',
    price: 120,
    widthPx: 26,
    heightPx: 26,
    footprintH: 26,
    gridSpan: 1,
    hint: 'Treo lên tường phòng',
  },
  {
    id: 'wall_calendar',
    name: 'Lịch treo tường',
    category: 'wall',
    price: 110,
    widthPx: 26,
    heightPx: 28,
    footprintH: 28,
    gridSpan: 1,
    hint: 'Treo lên tường phòng',
  },
  {
    id: 'wall_bunting',
    name: 'Dây cờ tam giác',
    category: 'wall',
    price: 130,
    widthPx: 48,
    heightPx: 20,
    footprintH: 20,
    gridSpan: 2,
    hint: 'Treo lên tường trang trí',
  },
  {
    id: 'wall_corkboard_small',
    name: 'Bảng ghim mini',
    category: 'wall',
    price: 145,
    widthPx: 30,
    heightPx: 26,
    footprintH: 26,
    gridSpan: 1,
    hint: 'Bảng ghim giấy nhớ nhỏ gọn',
  },
  {
    id: 'wall_hanging_planter',
    name: 'Giỏ cây treo tường',
    category: 'wall',
    price: 165,
    widthPx: 28,
    heightPx: 30,
    footprintH: 30,
    gridSpan: 1,
    hint: 'Giỏ gỗ treo dây thừng xanh mát',
  },
  {
    id: 'wall_macrame_plant',
    name: 'Chậu cây dây thừng',
    category: 'wall',
    price: 180,
    widthPx: 24,
    heightPx: 36,
    footprintH: 36,
    gridSpan: 1,
    hint: 'Chậu cây rủ treo tường',
  },
  {
    id: 'wall_plant_shelf',
    name: 'Kệ gỗ 3 chậu cây',
    category: 'wall',
    price: 195,
    widthPx: 42,
    heightPx: 28,
    footprintH: 28,
    gridSpan: 2,
    hint: 'Kệ tường nhỏ kèm 3 chậu cây xinh',
  },
  {
    id: 'wall_corkboard_large',
    name: 'Bảng ghim lớn',
    category: 'wall',
    price: 210,
    widthPx: 44,
    heightPx: 30,
    footprintH: 30,
    gridSpan: 2,
    hint: 'Bảng ghim nhiều giấy chú thích',
  },
  {
    id: 'wall_coat_rack',
    name: 'Giá treo túi & áo',
    category: 'wall',
    price: 220,
    widthPx: 40,
    heightPx: 34,
    footprintH: 34,
    gridSpan: 2,
    hint: 'Móc gỗ treo túi da và áo khoác',
  },
  {
    id: 'wall_book_shelf',
    name: 'Kệ sách treo tường',
    category: 'wall',
    price: 235,
    widthPx: 48,
    heightPx: 26,
    footprintH: 26,
    gridSpan: 2,
    hint: 'Kệ tường có sách, bút và chậu cây',
  },
  {
    id: 'wall_landscape_painting',
    name: 'Tranh đồng quê',
    category: 'wall',
    price: 250,
    widthPx: 36,
    heightPx: 26,
    footprintH: 26,
    gridSpan: 2,
    hint: 'Tranh khung gỗ phong cảnh nắng vàng',
  },
  {
    id: 'wall_fairy_lights',
    name: 'Đèn dây sắc màu',
    category: 'wall',
    price: 265,
    widthPx: 52,
    heightPx: 20,
    footprintH: 20,
    gridSpan: 2,
    hint: 'Thanh gỗ treo 5 bóng đèn lung linh',
  },
  {
    id: 'wooden_chair',
    name: 'Ghế gỗ',
    category: 'floor',
    price: 110,
    widthPx: 32,
    heightPx: 28,
    footprintH: 16,
    gridSpan: 1,
    sittable: true,
    hint: 'Không tựa • Ngồi được',
  },
  {
    id: 'wooden_table',
    name: 'Bàn gỗ',
    category: 'floor',
    price: 240,
    widthPx: 76,
    heightPx: 40,
    footprintH: 22,
    gridSpan: 2,
    supportsStacking: true,
    surfaceTopOffsetPx: 2,
    surfaceBottomOffsetPx: 16,
    surfacePadX: 6,
    maxStackSpan: 2,
    hint: 'Cỡ 2×1 • Đặt đồ lên mặt bàn',
  },
  {
    id: 'wooden_wardrobe',
    name: 'Tủ quần áo gỗ',
    category: 'floor',
    price: 520,
    widthPx: 54,
    heightPx: 58,
    footprintH: 16,
    gridSpan: 2,
    supportsStacking: false,
    hint: 'Tủ kính ngang trần • Không đặt đồ lên trên',
  },
  {
    id: 'small_bookshelf',
    name: 'Kệ sách nhỏ',
    category: 'floor',
    price: 340,
    widthPx: 96,
    heightPx: 32,
    footprintH: 14,
    gridSpan: 3,
    supportsStacking: true,
    surfaceTopOffsetPx: 1,
    surfaceBottomOffsetPx: 10,
    surfacePadX: 5,
    maxStackSpan: 3,
    hint: 'Nửa chiều cao tường • Kệ 3×1 đặt được đồ 1×1, 2×1, 3×1',
  },
  {
    id: 'fruit_plate',
    name: 'Đĩa trái cây',
    category: 'floor',
    price: 65,
    widthPx: 28,
    heightPx: 24,
    footprintH: 10,
    gridSpan: 1,
    stackable: true,
    hint: '1×1 • Đặt sàn hoặc xếp lên bàn/kệ',
  },
  {
    id: 'small_vase',
    name: 'Bình hoa nhỏ',
    category: 'floor',
    price: 85,
    widthPx: 24,
    heightPx: 36,
    footprintH: 10,
    gridSpan: 1,
    stackable: true,
    hint: '1×1 • Đặt sàn hoặc xếp lên bàn/kệ',
  },
  {
    id: 'flower_pot',
    name: 'Chậu hoa',
    category: 'floor',
    price: 95,
    widthPx: 26,
    heightPx: 34,
    footprintH: 12,
    gridSpan: 1,
    stackable: true,
    hint: '1×1 • Đặt sàn hoặc xếp lên bàn/kệ',
  },
  {
    id: 'floor_file_box',
    name: 'Hộp gỗ hồ sơ',
    category: 'floor',
    price: 95,
    widthPx: 28,
    heightPx: 26,
    footprintH: 12,
    gridSpan: 1,
    stackable: true,
    hint: '1×1 • Đặt sàn hoặc xếp lên bàn/kệ',
  },
  {
    id: 'tea_set',
    name: 'Bộ ấm trà sứ trắng',
    category: 'floor',
    price: 160,
    widthPx: 38,
    heightPx: 26,
    footprintH: 12,
    gridSpan: 2,
    stackable: true,
    hint: '2×1 • Đặt sàn hoặc xếp lên bàn/kệ',
  },
  {
    id: 'floor_welcome_mat',
    name: 'Thảm WELCOME',
    category: 'floor',
    price: 140,
    widthPx: 44,
    heightPx: 18,
    footprintH: 12,
    gridSpan: 2,
    isFlatRug: true,
    hint: 'Thảm trải sàn cửa ra vào • Đi lên được',
  },
  {
    id: 'floor_twin_succulents',
    name: 'Cặp chậu cây nhỏ',
    category: 'floor',
    price: 155,
    widthPx: 38,
    heightPx: 32,
    footprintH: 12,
    gridSpan: 2,
    stackable: true,
    hint: '2×1 • Đặt sàn hoặc xếp lên bàn/kệ',
  },
  {
    id: 'floor_rug_oval_green',
    name: 'Thảm bầu dục xanh',
    category: 'floor',
    price: 165,
    widthPx: 48,
    heightPx: 20,
    footprintH: 14,
    gridSpan: 2,
    isFlatRug: true,
    hint: 'Thảm dệt hình bầu dục • Đi lên được',
  },
  {
    id: 'floor_snake_plant',
    name: 'Chậu lưỡi hổ cao',
    category: 'floor',
    price: 175,
    widthPx: 28,
    heightPx: 48,
    footprintH: 14,
    gridSpan: 1,
    hint: 'Cây xanh trang trí góc phòng',
  },
  {
    id: 'floor_leafy_tree_pot',
    name: 'Chậu cây tán lá',
    category: 'floor',
    price: 190,
    widthPx: 34,
    heightPx: 50,
    footprintH: 14,
    gridSpan: 1,
    hint: 'Cây cảnh xanh tươi đặt sàn',
  },
  {
    id: 'decor_set_3x1',
    name: 'Khay sách & cây 3×1',
    category: 'floor',
    price: 220,
    widthPx: 72,
    heightPx: 24,
    footprintH: 12,
    gridSpan: 3,
    stackable: true,
    hint: '3×1 • Đặt sàn hoặc vừa khít kệ sách 3×1',
  },
  {
    id: 'floor_rug_rect_green',
    name: 'Thảm kem viền xanh',
    category: 'floor',
    price: 225,
    widthPx: 54,
    heightPx: 24,
    footprintH: 16,
    gridSpan: 2,
    isFlatRug: true,
    hint: 'Thảm êm cỡ rộng • Đi lên được',
  },
  {
    id: 'floor_digital_nightstand',
    name: 'Tủ đầu giường & đồng hồ',
    category: 'floor',
    price: 250,
    widthPx: 30,
    heightPx: 36,
    footprintH: 16,
    gridSpan: 1,
    hint: 'Tủ gỗ kèm đồng hồ điện tử 07:00',
  },
  {
    id: 'floor_bottle_cabinet',
    name: 'Tủ gỗ bình thủy tinh',
    category: 'floor',
    price: 270,
    widthPx: 34,
    heightPx: 42,
    footprintH: 16,
    gridSpan: 1,
    hint: 'Tủ 2 cánh kèm sách & bình thủy tinh',
  },
  {
    id: 'floor_standing_lamp',
    name: 'Đèn cây đứng',
    category: 'floor',
    price: 285,
    widthPx: 24,
    heightPx: 58,
    footprintH: 14,
    gridSpan: 1,
    hint: 'Đèn đứng chao vải ấm áp',
  },
  {
    id: 'floor_bonsai_pot',
    name: 'Chậu Bonsai nghệ thuật',
    category: 'floor',
    price: 295,
    widthPx: 34,
    heightPx: 36,
    footprintH: 12,
    gridSpan: 1,
    stackable: true,
    hint: '1×1 • Đặt sàn hoặc xếp lên bàn/kệ',
  },
  {
    id: 'floor_radio_shelf',
    name: 'Kệ radio cổ điển',
    category: 'floor',
    price: 420,
    widthPx: 48,
    heightPx: 40,
    footprintH: 16,
    gridSpan: 2,
    hint: 'Kệ sách thấp kèm radio hoài cổ',
  },
  {
    id: 'floor_retro_tv',
    name: 'TV cổ điển & kệ gỗ',
    category: 'floor',
    price: 460,
    widthPx: 44,
    heightPx: 48,
    footprintH: 18,
    gridSpan: 2,
    hint: 'Tivi ăng-ten đặt trên kệ gỗ',
  },
  {
    id: 'floor_lamp_credenza',
    name: 'Tủ ngăn kéo đèn bàn',
    category: 'floor',
    price: 480,
    widthPx: 58,
    heightPx: 46,
    footprintH: 18,
    gridSpan: 2,
    hint: 'Tủ 2 ngăn kéo kèm đèn bàn & lọ cây',
  },
  {
    id: 'paint_floor_vn_tile',
    name: 'Sàn gạch men Việt Nam',
    category: 'floor_paint',
    price: 160,
    widthPx: 22,
    heightPx: 24,
    footprintH: 12,
    hint: 'Họa tiết dịu nhẹ • Dùng vĩnh viễn',
  },
  {
    id: 'paint_floor_jp_tatami',
    name: 'Sàn chiếu Tatami',
    category: 'floor_paint',
    price: 260,
    widthPx: 22,
    heightPx: 24,
    footprintH: 12,
    hint: 'Á Đông • Êm dịu, thanh tịnh',
  },
  {
    id: 'paint_floor_eu_herringbone',
    name: 'Sàn gỗ xương cá Âu',
    category: 'floor_paint',
    price: 380,
    widthPx: 22,
    heightPx: 24,
    footprintH: 12,
    hint: 'Châu Âu • Tối giản ấm áp',
  },
  {
    id: 'paint_floor_med_terracotta',
    name: 'Sàn đá Địa Trung Hải',
    category: 'floor_paint',
    price: 310,
    widthPx: 22,
    heightPx: 24,
    footprintH: 12,
    hint: 'Địa Trung Hải • Nắng ấm dịu mắt',
  },
  {
    id: 'paint_floor_nordic_cream',
    name: 'Sàn đá kem Bắc Âu',
    category: 'floor_paint',
    price: 210,
    widthPx: 22,
    heightPx: 24,
    footprintH: 12,
    hint: 'Bắc Âu • Đá lì đơn giản',
  },
  {
    id: 'paint_wall_daisy',
    name: 'Tường hoa cúc',
    category: 'wall_paint',
    price: 150,
    widthPx: 22,
    heightPx: 24,
    footprintH: 12,
    hint: 'Trắng pastel • Dùng vĩnh viễn',
  },
  {
    id: 'paint_wall_nordic_sage',
    name: 'Tường xô thơm Bắc Âu',
    category: 'wall_paint',
    price: 230,
    widthPx: 22,
    heightPx: 24,
    footprintH: 12,
    hint: 'Bắc Âu • Xanh xô thơm tối giản',
  },
  {
    id: 'paint_wall_jp_shoji',
    name: 'Tường gỗ Shoji Nhật',
    category: 'wall_paint',
    price: 290,
    widthPx: 22,
    heightPx: 24,
    footprintH: 12,
    hint: 'Nhật Bản • Giấy Shoji ấm áp',
  },
  {
    id: 'paint_wall_eu_wainscot',
    name: 'Tường phào chỉ Âu',
    category: 'wall_paint',
    price: 360,
    widthPx: 22,
    heightPx: 24,
    footprintH: 12,
    hint: 'Châu Âu • Xanh khói cổ điển',
  },
  {
    id: 'paint_wall_med_lime',
    name: 'Tường vôi Địa Trung Hải',
    category: 'wall_paint',
    price: 190,
    widthPx: 22,
    heightPx: 24,
    footprintH: 12,
    hint: 'Địa Trung Hải • Kem vôi mộc mạc',
  },
];

// Starter Wardrobe: Default Outfit Set + 1 Male Hair + 1 Female Hair
export const DEFAULT_OWNED_PRESETS: string[] = ['preset_winter_gala_male'];
export const DEFAULT_OWNED_HAIRS: HairStyleId[] = [
  'winter_gala',
  'f_long_straight_bangs',
];

export interface FashionSetBundle {
  presetId: string;
  label: string;
  tier: OutfitTier;
  price: number;
  apply: OutfitPresetOption['apply'];
}

const PRESET_BY_ID: Record<string, OutfitPresetOption> = Object.fromEntries(
  PRESET_OPTIONS.map((p) => [p.id, p])
);

export const PREMIUM_SET_IDS = new Set<SetId>([
  'winter_gala_male',
  'winter_gala_female',
  'snow_prince',
  'viet_do_male',
  'viet_do_female',
  'ngay_hanh_phuc_male',
  'ngay_hanh_phuc_female',
]);

export const FASHION_SET_BUNDLES: FashionSetBundle[] = [
  // Basic Sets (no tag)
  {
    presetId: 'preset_ba_ba_male',
    label: 'Bà ba nón lá (Nam)',
    tier: 'basic',
    price: 850,
    apply: PRESET_BY_ID['preset_ba_ba_male'].apply,
  },
  {
    presetId: 'preset_ba_ba_female_non_la',
    label: 'Bà ba nón lá (Nữ)',
    tier: 'basic',
    price: 900,
    apply: PRESET_BY_ID['preset_ba_ba_female_non_la'].apply,
  },
  {
    presetId: 'preset_cong_so_male',
    label: 'Công sở (Nam)',
    tier: 'basic',
    price: 950,
    apply: PRESET_BY_ID['preset_cong_so_male'].apply,
  },
  {
    presetId: 'preset_cong_so_female',
    label: 'Công sở (Nữ)',
    tier: 'basic',
    price: 1000,
    apply: PRESET_BY_ID['preset_cong_so_female'].apply,
  },
  {
    presetId: 'preset_gau_nau_male',
    label: 'Gấu nâu (Nam)',
    tier: 'basic',
    price: 1250,
    apply: PRESET_BY_ID['preset_gau_nau_male'].apply,
  },
  {
    presetId: 'preset_gau_nau_female',
    label: 'Gấu nâu (Nữ)',
    tier: 'basic',
    price: 1300,
    apply: PRESET_BY_ID['preset_gau_nau_female'].apply,
  },
  {
    presetId: 'preset_academy_male',
    label: 'Học viện (Nam)',
    tier: 'basic',
    price: 1350,
    apply: PRESET_BY_ID['preset_academy_male'].apply,
  },
  {
    presetId: 'preset_academy_female',
    label: 'Học viện (Nữ)',
    tier: 'basic',
    price: 1450,
    apply: PRESET_BY_ID['preset_academy_female'].apply,
  },
  {
    presetId: 'preset_tinh_khoi_male',
    label: 'Tinh khôi (Nam)',
    tier: 'basic',
    price: 1600,
    apply: PRESET_BY_ID['preset_tinh_khoi_male'].apply,
  },
  {
    presetId: 'preset_tinh_khoi_female',
    label: 'Tinh khôi (Nữ)',
    tier: 'basic',
    price: 1700,
    apply: PRESET_BY_ID['preset_tinh_khoi_female'].apply,
  },
  {
    presetId: 'preset_viet_xanh_male',
    label: 'Việt xanh (Nam)',
    tier: 'basic',
    price: 1900,
    apply: PRESET_BY_ID['preset_viet_xanh_male'].apply,
  },
  {
    presetId: 'preset_viet_xanh_female',
    label: 'Việt xanh (Nữ)',
    tier: 'basic',
    price: 2000,
    apply: PRESET_BY_ID['preset_viet_xanh_female'].apply,
  },
  // Premium Sets (separate list, higher price, Premium tag)
  {
    presetId: 'preset_viet_do_male',
    label: 'Việt đỏ (Nam)',
    tier: 'premium',
    price: 2400,
    apply: PRESET_BY_ID['preset_viet_do_male'].apply,
  },
  {
    presetId: 'preset_viet_do_female',
    label: 'Việt đỏ (Nữ)',
    tier: 'premium',
    price: 2500,
    apply: PRESET_BY_ID['preset_viet_do_female'].apply,
  },
  {
    presetId: 'preset_ngay_hanh_phuc_male',
    label: 'Ngày hạnh phúc (Nam)',
    tier: 'premium',
    price: 4400,
    apply: PRESET_BY_ID['preset_ngay_hanh_phuc_male'].apply,
  },
  {
    presetId: 'preset_ngay_hanh_phuc_female',
    label: 'Ngày hạnh phúc (Nữ)',
    tier: 'premium',
    price: 4600,
    apply: PRESET_BY_ID['preset_ngay_hanh_phuc_female'].apply,
  },
  {
    presetId: 'preset_winter_gala_male',
    label: 'Dạ tiệc mùa đông (Nam)',
    tier: 'premium',
    price: 3800,
    apply: PRESET_BY_ID['preset_winter_gala_male'].apply,
  },
  {
    presetId: 'preset_winter_gala_female',
    label: 'Dạ tiệc mùa đông (Nữ)',
    tier: 'premium',
    price: 4200,
    apply: PRESET_BY_ID['preset_winter_gala_female'].apply,
  },
  {
    presetId: 'preset_snow_prince',
    label: 'Hoàng tử tuyết',
    tier: 'premium',
    price: 4800,
    apply: PRESET_BY_ID['preset_snow_prince'].apply,
  },
];

export interface HairSalonItem {
  id: HairStyleId;
  label: string;
  gender: 'male' | 'female' | 'unisex';
  price: number;
}

export const HAIR_SALON_CATALOG: HairSalonItem[] = [
  // Tóc Nam lẻ
  { id: 'm_neat_part', label: 'Rẽ lệch gọn gàng', gender: 'male', price: 420 },
  { id: 'm_side_swept', label: 'Vuốt lệch 7/3', gender: 'male', price: 480 },
  { id: 'm_bowl_cut', label: 'Đầu nấm mái bằng', gender: 'male', price: 520 },
  { id: 'm_short_crown', label: 'Tóc ngắn chỏm phồng', gender: 'male', price: 560 },
  { id: 'm_fluffy_messy', label: 'Xù nhẹ tự nhiên', gender: 'male', price: 620 },
  { id: 'm_layered_part', label: 'Tỉa layer rẽ ngôi', gender: 'male', price: 680 },
  { id: 'm_fluffy_mop', label: 'Xù bồng tròn', gender: 'male', price: 740 },
  { id: 'm_wavy_curtain', label: 'Xoăn nhẹ rẽ giữa', gender: 'male', price: 820 },
  { id: 'm_curtain_part', label: 'Rẽ ngôi lãng tử', gender: 'male', price: 920 },
  // Tóc Nữ lẻ
  { id: 'f_side_ponytail', label: 'Cột lệch năng động', gender: 'female', price: 450 },
  { id: 'f_high_bun', label: 'Búi củ tỏi cao', gender: 'female', price: 520 },
  { id: 'f_headband_bob', label: 'Băng đô trắng', gender: 'female', price: 600 },
  { id: 'f_double_buns', label: 'Búi Na Tra', gender: 'female', price: 680 },
  { id: 'f_long_ahoge', label: 'Dài xoăn cọng ngố', gender: 'female', price: 760 },
  { id: 'f_long_wavy_part', label: 'Dài xoăn sóng', gender: 'female', price: 850 },
  { id: 'f_pink_clips_wavy', label: 'Xoăn lơi kẹp hồng', gender: 'female', price: 940 },
  { id: 'f_twintails_bow', label: 'Hai chùm nơ hồng', gender: 'female', price: 1050 },
  { id: 'f_princess_curl', label: 'Xoăn công chúa', gender: 'female', price: 1250 },
  // Tóc Unisex lẻ
  { id: 'u_short_ahoge', label: 'Tóc ngắn cọng ngố', gender: 'unisex', price: 500 },
  { id: 'u_soft_fluffy', label: 'Xù mềm anime', gender: 'unisex', price: 720 },
  { id: 'u_fluffy_bob', label: 'Bob bồng mái bay', gender: 'unisex', price: 780 },
];

export function getUnlockedFashionParts(
  ownedPresets: string[],
  ownedHairs: HairStyleId[]
): {
  ownedPresetSet: Set<string>;
  ownedSetIds: Set<SetId>;
  ownedHairSet: Set<HairStyleId>;
  ownedHeadwearIds: Set<HeadwearId>;
  ownedBackIds: Set<BackId>;
} {
  const ownedPresetSet = new Set<string>(ownedPresets);
  const ownedSetIds = new Set<SetId>(['none']);
  const ownedHairSet = new Set<HairStyleId>(ownedHairs);
  const ownedHeadwearIds = new Set<HeadwearId>(['none']);
  const ownedBackIds = new Set<BackId>(['none']);

  for (const presetId of ownedPresets) {
    const preset = PRESET_BY_ID[presetId];
    if (!preset) continue;
    ownedSetIds.add(preset.apply.setId);
    if (preset.apply.hairStyle) {
      ownedHairSet.add(preset.apply.hairStyle);
    }
    if (preset.apply.headwearId !== 'none') {
      ownedHeadwearIds.add(preset.apply.headwearId);
    }
    if (preset.apply.backId !== 'none') {
      ownedBackIds.add(preset.apply.backId);
    }
  }

  return {
    ownedPresetSet,
    ownedSetIds,
    ownedHairSet,
    ownedHeadwearIds,
    ownedBackIds,
  };
}
