import type { SheetHairStyleId } from '../data/hairSprites';

export type ViewDirection = 'front' | 'back';

export type CharacterAction =
  | 'idle'
  | 'walk'
  | 'jump'
  | 'cheer'
  | 'wave'
  | 'cry'
  | 'sit';

export type ArmPoseId = 'relaxed' | 'hold_left' | 'hold_right' | 'hold_both';

export type SkinToneId =
  | 'peach'
  | 'fair'
  | 'porcelain'
  | 'warm_tan'
  | 'honey'
  | 'cocoa';

export type HeadwearId =
  | 'none'
  | 'reindeer_antlers'
  | 'reindeer_antlers_bow'
  | 'santa_hat'
  | 'gold_crown'
  | 'snow_beret'
  | 'cat_headband'
  | 'academy_cap'
  | 'academy_brim_hat';

export type HairStyleId =
  | 'bald'
  | 'winter_gala'
  | 'winter_gala_fluffy'
  | 'snow_prince_hair'
  | 'shoulder_bob'
  | 'short_neat'
  | 'parted_bangs'
  | 'spiky_short'
  | 'long_straight'
  | SheetHairStyleId;

export type EyeStyleId =
  | 'sharp_cool'
  | 'classic'
  | 'round_shine'
  | 'anima'
  | 'thick_brow_shine'
  | 'happy_wink'
  | 'calm'
  | 'sleepy';

export type MouthStyleId = 'neutral' | 'gentle_smile' | 'cat' | 'open_happy';

export type TopId =
  | 'none'
  | 'winter_gala_coat'
  | 'winter_gala_blouse'
  | 'snow_prince_tunic'
  | 'vest_shirt'
  | 'academy_blouse'
  | 'starter_tee'
  | 'turtleneck_cream'
  | 'hoodie_sky';

export type BottomId =
  | 'none'
  | 'winter_gala_pants'
  | 'winter_gala_skirt'
  | 'snow_prince_pants'
  | 'pleated_shorts'
  | 'academy_skirt'
  | 'starter_shorts'
  | 'denim_jeans'
  | 'cream_joggers';

export type SetId =
  | 'none'
  | 'winter_gala_male'
  | 'winter_gala_female'
  | 'snow_prince'
  | 'academy_uniform'
  | 'academy_uniform_female';

export type MascotId =
  | 'none'
  | 'pink_jelly'
  | 'snow_bear'
  | 'mini_reindeer'
  | 'cloud_cat'
  | 'star_sprite';

export type ShoesId =
  | 'none'
  | 'winter_boots'
  | 'gala_boots_female'
  | 'royal_snow_boots'
  | 'white_sneakers'
  | 'brown_loafers'
  | 'bear_slippers'
  | 'red_high_tops';

export type HandId =
  | 'none'
  | 'star_wand'
  | 'wooden_sword'
  | 'lantern'
  | 'hot_cocoa'
  | 'ice_bouquet';

export type BackId =
  | 'none'
  | 'snow_prince_cape'
  | 'royal_cape'
  | 'snow_wings'
  | 'academy_backpack'
  | 'mini_backpack'
  | 'bat_wings'
  | 'winter_scarf';

export type WardrobeCategoryId =
  | 'skin'
  | 'headwear'
  | 'hair'
  | 'face'
  | 'top'
  | 'bottom'
  | 'set'
  | 'mascot'
  | 'shoes'
  | 'hand'
  | 'back';

export interface AvatarConfig {
  name: string;
  view: ViewDirection;
  skinTone: SkinToneId;
  headwearId: HeadwearId;
  hairStyle: HairStyleId;
  hairColor: string;
  eyeStyle: EyeStyleId;
  eyeColor: string;
  mouthStyle: MouthStyleId;
  blush: boolean;
  topId: TopId;
  bottomId: BottomId;
  setId: SetId;
  mascotId: MascotId;
  shoesId: ShoesId;
  handId: HandId;
  backId: BackId;
}

export type FloorPatternId =
  | 'vn_tile'
  | 'jp_tatami'
  | 'eu_herringbone'
  | 'med_terracotta'
  | 'nordic_cream';

export type WallPatternId =
  | 'daisy'
  | 'nordic_sage'
  | 'jp_shoji'
  | 'eu_wainscot'
  | 'med_lime';

export interface RoomStyle {
  wallColor: string;
  wainscotColor: string;
  floorColor: string;
  wallPattern?: WallPatternId;
  floorPattern?: FloorPatternId;
}

export type HouseThemeMap = Record<string, RoomStyle>;

export type FurnitureCategory =
  | 'wall'
  | 'floor'
  | 'floor_paint'
  | 'wall_paint';

export type FurnitureItemId =
  | 'clock_wall'
  | 'wooden_chair'
  | 'wooden_table'
  | 'wooden_wardrobe'
  | 'small_bookshelf'
  | 'fruit_plate'
  | 'small_vase'
  | 'tea_set'
  | 'flower_pot'
  | 'decor_set_3x1'
  | 'paint_floor_vn_tile'
  | 'paint_floor_jp_tatami'
  | 'paint_floor_eu_herringbone'
  | 'paint_floor_med_terracotta'
  | 'paint_floor_nordic_cream'
  | 'paint_wall_daisy'
  | 'paint_wall_nordic_sage'
  | 'paint_wall_jp_shoji'
  | 'paint_wall_eu_wainscot'
  | 'paint_wall_med_lime';

export interface FurnitureCatalogItem {
  id: FurnitureItemId;
  name: string;
  category: FurnitureCategory;
  price: number;
  widthPx: number;
  heightPx: number;
  footprintH: number;
  gridSpan?: 1 | 2 | 3;
  sittable?: boolean;
  supportsStacking?: boolean;
  surfaceTopOffsetPx?: number;
  surfaceBottomOffsetPx?: number;
  surfacePadX?: number;
  maxStackSpan?: 1 | 2 | 3;
  stackable?: boolean;
  hint: string;
}

export interface PlacedFurnitureItem {
  instanceId: string;
  itemId: FurnitureItemId;
  roomId: string;
  rx: number; // Normalized [0..1] X within usable room span or parent surface
  ry: number; // Normalized [0..1] Y within usable wall/floor span or parent surface depth
  supportInstanceId?: string;
}
