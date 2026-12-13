import type { CroppedHairStyleId } from '../data/croppedMaleHairs';
import type { SheetHairStyleId } from '../data/hairSprites';
import type { NameStickerId } from '../data/nameStickers';

export type ViewDirection = 'front' | 'back';

export type CharacterAction =
  | 'idle'
  | 'walk'
  | 'jump'
  | 'cheer'
  | 'wave'
  | 'cry'
  | 'sit'
  | 'feed'
  | 'fish_wait'
  | 'fish_bite'
  | 'mine'
  | 'hoa_than_cast'
  | 'hoa_than_spirit_fly'
  | 'serve_cloche'
  | 'thuong_quan_cast'
  | 'phuc_than_cast'
  | 'akatsuki_cast'
  | 'rita_escanor_cast';

export const BASE2_SIDE_PAD = 50;
export const BASE2_TOP_PAD = 64;
export const BASE2_CENTER_X = 48 + BASE2_SIDE_PAD;
export const BASE2_WIDTH = 96 + BASE2_SIDE_PAD * 2;
export const BASE2_HEIGHT = 112 + BASE2_TOP_PAD;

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
  | 'cat_headband'
  | 'academy_cap'
  | 'academy_brim_hat'
  | 'thailand_earrings'
  | 'pompurin_hat'
  | 'leaf_headband';

export type HairStyleId =
  | 'bald'
  | 'winter_gala'
  | 'snow_prince_hair'
  | 'parted_bangs'
  | 'spiky_short'
  | 'long_straight'
  | 'ba_ba_non_la_male'
  | 'ba_ba_non_la_female'
  | 'ba_ba_hair_female'
  | 'viet_xanh_hair_male'
  | 'viet_xanh_hair_female'
  | 'viet_do_hair_male'
  | 'viet_do_hair_female'
  | 'tinh_khoi_hair_male'
  | 'tinh_khoi_hair_female'
  | 'ngay_hanh_phuc_hair_male'
  | 'ngay_hanh_phuc_hair_female'
  | 'thuong_quan_hair'
  | 'phuc_than_hair'
  | 'tho_dan_hair_male'
  | 'tho_dan_hair_female'
  | 'tay_bac_hair_male'
  | 'tay_bac_hair_female'
  | 'thailand_hair_male'
  | 'thailand_hair_female'
  | 'quy_co_truyen_thong_hair'
  | 'quy_co_truyen_thong_v2_hair'
  | 'quy_co_truyen_thong_v3_hair'
  | 'quy_co_truyen_thong_v4_hair'
  | 'quy_ong_truyen_thong_v1_hair'
  | 'quy_ong_truyen_thong_v2_hair'
  | 'quy_ong_truyen_thong_v3_hair'
  | 'quy_ong_truyen_thong_v4_hair'
  | 'pompurin_hair_male'
  | 'pompurin_hair_female'
  | 'pompurin_bow_hair_female'
  | 'akatsuki_hair_male'
  | 'akatsuki_hair_female'
  | 'ninja_female_hair'
  | 'ninja_bun_hair'
  | 'kakashi_hair'
  | 'bunnies_hair_male'
  | 'bunnies_hair_female'
  | 'hao_khi_hair'
  | 'hao_khi_v2_hair'
  | 'hao_khi_female_hair'
  | 'hao_khi_v2_female_hair'
  | 'cun_cookies_hair_male'
  | 'cun_cookies_hair_female'
  | 'pinkboy_hair'
  | 'icewinter_hair'
  | 'op_luffy_hair'
  | 'op_zoro_hair'
  | 'op_nami_hair'
  | 'op_usopp_hair'
  | 'op_sanji_hair'
  | 'op_hancock_hair'
  | 'op_shanks_hair'
  | SheetHairStyleId
  | CroppedHairStyleId
  | (string & {});

export type EyeStyleId =
  | 'sharp_cool'
  | 'classic'
  | 'round_shine'
  | 'anima'
  | 'anima_cool'
  | 'anima_sparkle_lash'
  | 'anima_joyful'
  | 'anima_thick_brow'
  | 'thick_brow_shine'
  | 'handsome_prince'
  | 'charming_smirk'
  | 'tsundere_glare'
  | 'playful_wink'
  | 'starry_dreamy'
  | 'gentle_doe'
  | 'shy_blush'
  | 'pout_sulk'
  | 'curious_puzzled'
  | 'surprised_cute'
  | 'angry_fierce'
  | 'dizzy_ko'
  | 'happy_wink'
  | 'calm'
  | 'sleepy';

export type MouthStyleId =
  | 'neutral'
  | 'gentle_smile'
  | 'cat'
  | 'open_happy'
  | 'cool_smirk'
  | 'confident_smile'
  | 'sweet_blossom'
  | 'anima_joy'
  | 'happy_grin'
  | 'pout_cute'
  | 'tiny_o'
  | 'pout_sulk_mouth'
  | 'angry_open';

export type TopId =
  | 'none'
  | 'winter_gala_coat'
  | 'winter_gala_blouse'
  | 'snow_prince_tunic'
  | 'vest_shirt'
  | 'academy_blouse'
  | 'starter_tee'
  | 'turtleneck_cream'
  | 'hoodie_sky'
  | 'ba_ba_male_top'
  | 'ba_ba_female_top'
  | 'viet_xanh_male_top'
  | 'viet_xanh_female_top'
  | 'viet_do_male_top'
  | 'viet_do_female_top'
  | 'tinh_khoi_male_top'
  | 'tinh_khoi_female_top'
  | 'ngay_hanh_phuc_male_top'
  | 'ngay_hanh_phuc_female_top'
  | 'cong_so_male_top'
  | 'cong_so_female_top'
  | 'gau_nau_male_top'
  | 'gau_nau_female_top'
  | 'hoodie_m_male_top'
  | 'len_gau_nau_male_top'
  | 'be_hoa_female_top'
  | 'catshirt_male_top'
  | 'xuong_pho_male_top'
  | 'cardigan_tri_thuc_male_top'
  | 'tuoi_tre_male_top'
  | 'tuoi_tre_female_top'
  | 'genz_street_male_top'
  | 'genz_y2k_female_top'
  | 'tank_white'
  | 'tank_black'
  | 'tee_a_black'
  | 'tee_a_white'
  | 'tee_ringer_cream'
  | 'tee_ringer_navy'
  | 'tee_striped_coral'
  | 'hoodie_black_white'
  | 'hoodie_cream_black'
  | 'shirt_white_plain'
  | 'shirt_white_black_btn'
  | 'shirt_sky_casual'
  | 'croptop_ribbon_pink'
  | 'thuong_quan_top'
  | 'phuc_than_top'
  | 'tho_dan_male_top'
  | 'tho_dan_female_top'
  | 'tay_bac_male_top'
  | 'tay_bac_female_top'
  | 'thailand_male_top'
  | 'thailand_female_top'
  | 'he_tuoi_mat_male_top'
  | 'he_tuoi_tre_male_top'
  | 'ba_lo_thuy_thu_male_top'
  | 'he_tuoi_tre_female_top'
  | 'he_tuoi_mat_female_top'
  | 'thun_gau_male_top'
  | 'he_sang_khoai_male_top'
  | 'tieu_nhi_duong_pho_female_top'
  | 'nu_sinh_trung_hoc_female_top'
  | 'lien_hoan_lop_female_top'
  | 'bo_the_duc_male_top'
  | 'hoodie_rong_den_male_top'
  | 'tong_dai_male_top'
  | 'hoc_vien_ao_male_top'
  | 'hoc_vien_ao_female_top'
  | 'hoodie_catx_male_top'
  | 'quy_co_truyen_thong_top'
  | 'quy_co_truyen_thong_v2_top'
  | 'quy_co_truyen_thong_v3_top'
  | 'quy_co_truyen_thong_v4_top'
  | 'quy_ong_truyen_thong_v1_top'
  | 'quy_ong_truyen_thong_v2_top'
  | 'quy_ong_truyen_thong_v3_top'
  | 'quy_ong_truyen_thong_v4_top'
  | 'pompurin_male_top'
  | 'pompurin_female_top'
  | 'akatsuki_male_top'
  | 'akatsuki_female_top'
  | 'bunnies_male_top'
  | 'bunnies_female_top'
  | 'cun_cookies_male_top'
  | 'cun_cookies_female_top'
  | 'pinkboy_top'
  | 'icewinter_top'
  | 'op_luffy_top'
  | 'op_zoro_top'
  | 'op_nami_top'
  | 'op_usopp_top'
  | 'op_sanji_top'
  | 'op_hancock_top'
  | 'op_shanks_top'
  | (string & {});

export type BottomId =
  | 'none'
  | 'winter_gala_pants'
  | 'winter_gala_skirt'
  | 'snow_prince_pants'
  | 'pleated_shorts'
  | 'academy_skirt'
  | 'starter_shorts'
  | 'denim_jeans'
  | 'cream_joggers'
  | 'ba_ba_male_bottom'
  | 'ba_ba_female_bottom'
  | 'viet_xanh_male_bottom'
  | 'viet_xanh_female_bottom'
  | 'viet_do_male_bottom'
  | 'viet_do_female_bottom'
  | 'tinh_khoi_male_bottom'
  | 'tinh_khoi_female_bottom'
  | 'ngay_hanh_phuc_male_bottom'
  | 'ngay_hanh_phuc_female_bottom'
  | 'cong_so_male_bottom'
  | 'cong_so_female_bottom'
  | 'gau_nau_male_bottom'
  | 'gau_nau_female_bottom'
  | 'hoodie_m_male_bottom'
  | 'len_gau_nau_male_bottom'
  | 'be_hoa_female_bottom'
  | 'catshirt_male_bottom'
  | 'xuong_pho_male_bottom'
  | 'cardigan_tri_thuc_male_bottom'
  | 'tuoi_tre_male_bottom'
  | 'tuoi_tre_female_bottom'
  | 'genz_street_male_bottom'
  | 'genz_y2k_female_bottom'
  | 'cargo_shorts_khaki'
  | 'cargo_shorts_olive'
  | 'sweatpants_black'
  | 'sweatpants_brown'
  | 'sweatpants_grey'
  | 'shorts_black_white_cord'
  | 'shorts_white_black_cord'
  | 'flare_pants_black'
  | 'flare_pants_white'
  | 'chiffon_skirt_cream'
  | 'chiffon_skirt_blush'
  | 'chiffon_skirt_black'
  | 'thuong_quan_bottom'
  | 'phuc_than_bottom'
  | 'tho_dan_male_bottom'
  | 'tho_dan_female_bottom'
  | 'tay_bac_male_bottom'
  | 'tay_bac_female_bottom'
  | 'thailand_male_bottom'
  | 'thailand_female_bottom'
  | 'he_tuoi_mat_male_bottom'
  | 'he_tuoi_tre_male_bottom'
  | 'ba_lo_thuy_thu_male_bottom'
  | 'he_tuoi_tre_female_bottom'
  | 'he_tuoi_mat_female_bottom'
  | 'thun_gau_male_bottom'
  | 'he_sang_khoai_male_bottom'
  | 'tieu_nhi_duong_pho_female_bottom'
  | 'nu_sinh_trung_hoc_female_bottom'
  | 'lien_hoan_lop_female_bottom'
  | 'bo_the_duc_male_bottom'
  | 'hoodie_rong_den_male_bottom'
  | 'tong_dai_male_bottom'
  | 'hoc_vien_ao_male_bottom'
  | 'hoc_vien_ao_female_bottom'
  | 'hoodie_catx_male_bottom'
  | 'quy_co_truyen_thong_bottom'
  | 'quy_co_truyen_thong_v2_bottom'
  | 'quy_co_truyen_thong_v3_bottom'
  | 'quy_co_truyen_thong_v4_bottom'
  | 'quy_ong_truyen_thong_v1_bottom'
  | 'quy_ong_truyen_thong_v2_bottom'
  | 'quy_ong_truyen_thong_v3_bottom'
  | 'quy_ong_truyen_thong_v4_bottom'
  | 'pompurin_male_bottom'
  | 'pompurin_female_bottom'
  | 'akatsuki_male_bottom'
  | 'akatsuki_female_bottom'
  | 'bunnies_male_bottom'
  | 'bunnies_female_bottom'
  | 'cun_cookies_male_bottom'
  | 'cun_cookies_female_bottom'
  | 'pinkboy_bottom'
  | 'icewinter_bottom'
  | 'op_luffy_bottom'
  | 'op_zoro_bottom'
  | 'op_nami_bottom'
  | 'op_usopp_bottom'
  | 'op_sanji_bottom'
  | 'op_hancock_bottom'
  | 'op_shanks_bottom'
  | (string & {});

export type SetId =
  | 'none'
  | 'winter_gala_male'
  | 'winter_gala_female'
  | 'snow_prince'
  | 'academy_uniform'
  | 'academy_uniform_female'
  | 'ba_ba_male'
  | 'ba_ba_female'
  | 'viet_xanh_male'
  | 'viet_xanh_female'
  | 'viet_do_male'
  | 'viet_do_female'
  | 'tinh_khoi_male'
  | 'tinh_khoi_female'
  | 'ngay_hanh_phuc_male'
  | 'ngay_hanh_phuc_female'
  | 'cong_so_male'
  | 'cong_so_female'
  | 'gau_nau_male'
  | 'gau_nau_female'
  | 'hoodie_m_male'
  | 'len_gau_nau_male'
  | 'be_hoa_female'
  | 'catshirt_male'
  | 'xuong_pho_male'
  | 'cardigan_tri_thuc_male'
  | 'tuoi_tre_male'
  | 'tuoi_tre_female'
  | 'genz_street_male'
  | 'genz_y2k_female'
  | 'thuong_quan'
  | 'phuc_than'
  | 'tho_dan_male'
  | 'tho_dan_female'
  | 'tay_bac_male'
  | 'tay_bac_female'
  | 'thailand_male'
  | 'thailand_female'
  | 'he_tuoi_mat_male'
  | 'he_tuoi_tre_male'
  | 'ba_lo_thuy_thu_male'
  | 'he_tuoi_tre_female'
  | 'he_tuoi_mat_female'
  | 'thun_gau_male'
  | 'he_sang_khoai_male'
  | 'tieu_nhi_duong_pho_female'
  | 'nu_sinh_trung_hoc_female'
  | 'lien_hoan_lop_female'
  | 'bo_the_duc_male'
  | 'hoodie_rong_den_male'
  | 'tong_dai_male'
  | 'hoc_vien_ao_male'
  | 'hoc_vien_ao_female'
  | 'hoodie_catx_male'
  | 'quy_co_truyen_thong'
  | 'quy_co_truyen_thong_v2'
  | 'quy_co_truyen_thong_v3'
  | 'quy_co_truyen_thong_v4'
  | 'quy_ong_truyen_thong_v1'
  | 'quy_ong_truyen_thong_v2'
  | 'quy_ong_truyen_thong_v3'
  | 'quy_ong_truyen_thong_v4'
  | 'pompurin_male'
  | 'pompurin_female'
  | 'akatsuki_male'
  | 'akatsuki_female'
  | 'bunnies_male'
  | 'bunnies_female'
  | 'cun_cookies_male'
  | 'cun_cookies_female'
  | 'pinkboy'
  | 'icewinter'
  | 'op_luffy'
  | 'op_zoro'
  | 'op_nami'
  | 'op_usopp'
  | 'op_sanji'
  | 'op_hancock'
  | 'op_shanks'
  | (string & {});

export type MascotId = 'none';

export type MountId = 'none' | 'roller_skates' | 'jet_hoverboard';

export type ShoesId =
  | 'none'
  | 'white_sneakers'
  | 'brown_loafers'
  | 'bear_slippers'
  | 'red_high_tops';

export type HandId =
  | 'none'
  | 'star_wand'
  | 'wooden_sword'
  | 'lantern'
  | 'milk_tea'
  | 'ice_bouquet'
  | 'star_balloons'
  | 'strawberry_crepe'
  | 'sakura_fan'
  | 'retro_camera'
  | 'plush_bunny'
  | 'sakura_parasol'
  | 'crystal_scepter'
  | 'bamboo_rod'
  | 'wooden_pickaxe'
  | 'hoa_than_lv1'
  | 'hoa_than_lv2'
  | 'hoa_than_lv3'
  | 'rita_escanor_lv1'
  | 'rita_escanor_lv2'
  | 'rita_escanor_lv3';

export type BackId =
  | 'none'
  | 'snow_prince_cape'
  | 'royal_cape'
  | 'snow_wings'
  | 'academy_backpack'
  | 'mini_backpack'
  | 'randoseru_red'
  | 'office_brief_pack'
  | 'pastel_campus_pack'
  | 'bat_wings'
  | 'winter_scarf'
  | 'blue_scarf'
  | 'knit_scarf';

export type WardrobeCategoryId =
  | 'preset'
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
  mountId?: MountId;
  shoesId: ShoesId;
  handId: HandId;
  backId: BackId;
  nameStickerId?: NameStickerId;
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
  | 'wall_calendar'
  | 'wall_bunting'
  | 'wall_hanging_planter'
  | 'wall_plant_shelf'
  | 'wall_macrame_plant'
  | 'wall_landscape_painting'
  | 'wall_corkboard_large'
  | 'wall_book_shelf'
  | 'wall_fairy_lights'
  | 'wall_corkboard_small'
  | 'wall_coat_rack'
  | 'wall_utensil_rack'
  | 'wall_cup_shelf'
  | 'wooden_chair'
  | 'wooden_table'
  | 'wooden_wardrobe'
  | 'small_bookshelf'
  | 'chair_white'
  | 'table_white_2x1'
  | 'table_white_round_big'
  | 'table_white_4x2'
  | 'table_white_4x3'
  | 'kitchen_counter_wood'
  | 'kitchen_counter_white'
  | 'kitchen_plate_cabinet'
  | 'kitchen_dish_rack'
  | 'kitchen_espresso_machine'
  | 'kitchen_stand_mixer'
  | 'kitchen_toaster_oven'
  | 'fruit_plate'
  | 'small_vase'
  | 'tea_set'
  | 'flower_pot'
  | 'decor_set_3x1'
  | 'food_croissant_plate'
  | 'food_iced_coffee'
  | 'food_banh_mi_tray'
  | 'food_pancake_stack'
  | 'food_pho_bowl'
  | 'food_strawberry_cake'
  | 'food_sushi_boat'
  | 'food_roast_chicken'
  | 'floor_file_box'
  | 'floor_leafy_tree_pot'
  | 'floor_twin_succulents'
  | 'floor_snake_plant'
  | 'floor_bonsai_pot'
  | 'bonsai_linh_sam'
  | 'bonsai_maple'
  | 'bonsai_ancient_pine'
  | 'floor_standing_lamp'
  | 'floor_retro_tv'
  | 'floor_digital_nightstand'
  | 'floor_bottle_cabinet'
  | 'floor_lamp_credenza'
  | 'floor_radio_shelf'
  | 'floor_rug_oval_green'
  | 'floor_welcome_mat'
  | 'floor_rug_rect_green'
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
  gridSpan?: 1 | 2 | 3 | 4;
  isFlatRug?: boolean;
  sittable?: boolean;
  supportsStacking?: boolean;
  surfaceTopOffsetPx?: number;
  surfaceBottomOffsetPx?: number;
  surfacePadX?: number;
  maxStackSpan?: 1 | 2 | 3 | 4;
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
