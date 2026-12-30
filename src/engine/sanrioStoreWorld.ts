import { Point2D, WorldRect } from './xomCuiWorld';

// Spacious Grand Flagship Sanrio Store (~4.4x larger area than original 920x560)
export const SANRIO_INTERIOR_W = 1840;
export const SANRIO_INTERIOR_H = 1240;
export const SANRIO_INTERIOR_BASE_VIEW_H = 580;

export const SANRIO_INTERIOR_SPAWN: Point2D = {
  x: 920,
  y: 1126,
};

export const SANRIO_EXIT_DOOR = {
  cx: 920,
  y: 1202,
  hitRect: { x1: 856, y1: 1160, x2: 984, y2: 1236 } as WorldRect,
  triggerRect: { x1: 874, y1: 1188, x2: 966, y2: 1220 } as WorldRect,
  interactSpot: { x: 920, y: 1202 } as Point2D,
};

export const SANRIO_KITTY_COUNTER = {
  x: 780,
  y: 188,
  w: 280,
  h: 122,
  groundY: 310,
  kittyX: 920,
  kittyY: 244,
  hitRect: { x1: 778, y1: 170, x2: 1062, y2: 314 } as WorldRect,
  collisionRect: { x1: 784, y1: 224, x2: 1056, y2: 308 } as WorldRect,
  interactSpot: { x: 920, y: 334 } as Point2D,
};

export type SanrioCounterId = 'furniture' | 'clothing' | 'accessories' | 'pet';

export interface SanrioCounterSpec {
  id: SanrioCounterId;
  floatingLabel: string;
  labelPhase: number;
  x: number;
  y: number;
  w: number;
  h: number;
  groundY: number;
  bobAnchor: Point2D;
  hitRect: WorldRect;
  collisionRect: WorldRect;
  interactSpot: Point2D;
}

export const SANRIO_COUNTERS: SanrioCounterSpec[] = [
  {
    id: 'furniture',
    floatingLabel: 'Nội thất',
    labelPhase: 0,
    x: 228,
    y: 280,
    w: 216,
    h: 124,
    groundY: 404,
    bobAnchor: { x: 336, y: 270 },
    hitRect: { x1: 218, y1: 256, x2: 454, y2: 412 },
    collisionRect: { x1: 232, y1: 336, x2: 440, y2: 402 },
    interactSpot: { x: 336, y: 428 },
  },
  {
    id: 'clothing',
    floatingLabel: 'Quần áo',
    labelPhase: 2.1,
    x: 1396,
    y: 280,
    w: 224,
    h: 124,
    groundY: 404,
    bobAnchor: { x: 1508, y: 270 },
    hitRect: { x1: 1386, y1: 256, x2: 1630, y2: 412 },
    collisionRect: { x1: 1400, y1: 336, x2: 1616, y2: 402 },
    interactSpot: { x: 1508, y: 428 },
  },
  {
    id: 'accessories',
    floatingLabel: 'Phụ kiện',
    labelPhase: 4.2,
    x: 1388,
    y: 766,
    w: 236,
    h: 128,
    groundY: 894,
    bobAnchor: { x: 1506, y: 756 },
    hitRect: { x1: 1378, y1: 744, x2: 1634, y2: 902 },
    collisionRect: { x1: 1392, y1: 822, x2: 1620, y2: 892 },
    interactSpot: { x: 1506, y: 922 },
  },
  {
    id: 'pet',
    floatingLabel: 'Thú cưng',
    labelPhase: 1.05,
    x: 164,
    y: 758,
    w: 224,
    h: 126,
    groundY: 884,
    bobAnchor: { x: 276, y: 744 },
    hitRect: { x1: 154, y1: 740, x2: 398, y2: 892 },
    collisionRect: { x1: 168, y1: 814, x2: 384, y2: 882 },
    interactSpot: { x: 276, y: 912 },
  },
];

export type SanrioDecorKind =
  | 'center_fountain'
  | 'furn_bookshelf'
  | 'furn_cinnamoroll_statue'
  | 'furn_cloud_sofa'
  | 'furn_tea_table'
  | 'furn_floor_lamp'
  | 'furn_hellokitty_chair'
  | 'furn_hellokitty_table'
  | 'cloth_mannequin_melody'
  | 'cloth_mannequin_kuromi'
  | 'cloth_mannequin_pompurin_m'
  | 'cloth_mannequin_pompurin_f'
  | 'cloth_shoe_stand'
  | 'cloth_mirror'
  | 'cloth_rack_left'
  | 'cloth_rack_right'
  | 'cloth_ottoman'
  | 'acc_pompompurin_display'
  | 'acc_gacha_tower'
  | 'acc_sticker_rack'
  | 'acc_glass_case_l'
  | 'acc_glass_case_r'
  | 'pet_keroppi_stage'
  | 'lounge_photo_arch'
  | 'lounge_plush_tower'
  | 'lounge_claw_machine'
  | 'lounge_sofa_sw'
  | 'lounge_gift_stack'
  | 'cafe_seating_counter'
  | 'cafe_bar_stool'
  | 'cafe_round_table'
  | 'cafe_pastel_chair';

export interface SanrioDecorSpec {
  id: string;
  kind: SanrioDecorKind;
  label: string;
  subtitle: string;
  counterAction?: SanrioCounterId;
  seatPos?: Point2D;
  seatFacing?: 'front' | 'back';
  variant?: 'blue' | 'pink';
  x: number;
  y: number;
  w: number;
  h: number;
  groundY: number;
  hitRect: WorldRect;
  collisionRect: WorldRect;
  interactSpot: Point2D;
}

export const SANRIO_INTERIOR_DECOR: SanrioDecorSpec[] = [
  // Grand Center Sanrio Plaza Fountain
  {
    id: 'center_fountain',
    kind: 'center_fountain',
    label: 'Đài Phun Nước Sanrio Dream',
    subtitle:
      'Điểm nhấn trung tâm với Cinnamoroll, Kitty, My Melody & Pompompurin lung linh sắc xanh pastel!',
    x: 824,
    y: 544,
    w: 192,
    h: 186,
    groundY: 730,
    hitRect: { x1: 824, y1: 544, x2: 1016, y2: 730 },
    collisionRect: { x1: 834, y1: 632, x2: 1006, y2: 726 },
    interactSpot: { x: 920, y: 754 },
  },

  // West Wing: Nội thất (Cinnamoroll & Hello Kitty Dream Home)
  {
    id: 'furn_bookshelf',
    kind: 'furn_bookshelf',
    label: 'Tủ Trưng Bày Cinnamoroll',
    subtitle: 'Trưng bày đèn bàn, đồng hồ, cây xanh và gốm sứ trang trí phòng xinh.',
    counterAction: 'furniture',
    x: 68,
    y: 190,
    w: 112,
    h: 136,
    groundY: 326,
    hitRect: { x1: 68, y1: 190, x2: 180, y2: 326 },
    collisionRect: { x1: 72, y1: 248, x2: 178, y2: 324 },
    interactSpot: { x: 124, y: 348 },
  },
  {
    id: 'furn_cinnamoroll_statue',
    kind: 'furn_cinnamoroll_statue',
    label: 'Bệ Tượng Cinnamoroll Mây Xanh',
    subtitle: 'Bé Cinnamoroll đáng yêu chào đón bạn đến khu Nội thất!',
    counterAction: 'furniture',
    x: 472,
    y: 192,
    w: 110,
    h: 134,
    groundY: 326,
    hitRect: { x1: 472, y1: 192, x2: 582, y2: 326 },
    collisionRect: { x1: 478, y1: 266, x2: 576, y2: 324 },
    interactSpot: { x: 526, y: 348 },
  },
  {
    id: 'furn_cloud_sofa',
    kind: 'furn_cloud_sofa',
    label: 'Sofa Mây Xanh Cinnamoroll',
    subtitle: 'Bộ sofa êm ái tông xanh nhạt phối gối nơ hồng — bấm vào để ngồi nghỉ thử nhé!',
    seatPos: { x: 158, y: 552 },
    seatFacing: 'front',
    x: 80,
    y: 486,
    w: 156,
    h: 86,
    groundY: 572,
    hitRect: { x1: 80, y1: 486, x2: 236, y2: 572 },
    collisionRect: { x1: 84, y1: 522, x2: 232, y2: 570 },
    interactSpot: { x: 158, y: 594 },
  },
  {
    id: 'furn_tea_table',
    kind: 'furn_tea_table',
    label: 'Bàn Trà Bánh Kem Sanrio',
    subtitle: 'Bàn tròn pastel với bộ ấm trà Cinnamoroll và bánh dâu ngọt ngào.',
    counterAction: 'furniture',
    x: 274,
    y: 504,
    w: 96,
    h: 66,
    groundY: 570,
    hitRect: { x1: 274, y1: 504, x2: 370, y2: 570 },
    collisionRect: { x1: 278, y1: 526, x2: 366, y2: 568 },
    interactSpot: { x: 322, y: 594 },
  },
  {
    id: 'furn_floor_lamp',
    kind: 'furn_floor_lamp',
    label: 'Đèn Cây Chụp Mây Pastel',
    subtitle: 'Chiếc đèn sàn viền vàng phát ánh sáng ấm áp cho góc phòng.',
    counterAction: 'furniture',
    x: 406,
    y: 468,
    w: 50,
    h: 102,
    groundY: 570,
    hitRect: { x1: 406, y1: 468, x2: 456, y2: 570 },
    collisionRect: { x1: 410, y1: 536, x2: 452, y2: 568 },
    interactSpot: { x: 431, y: 594 },
  },
  {
    id: 'furn_hellokitty_chair_l',
    kind: 'furn_hellokitty_chair',
    label: 'Ghế Hello Kitty (Mẫu Trưng Bày)',
    subtitle: 'Ghế tựa Hello Kitty hồng phấn cực dễ thương — bấm vào ngồi thử hoặc ghé Quầy Nội thất mua về nhà nhé!',
    seatPos: { x: 125, y: 676 },
    seatFacing: 'front',
    x: 108,
    y: 642,
    w: 34,
    h: 36,
    groundY: 678,
    hitRect: { x1: 106, y1: 638, x2: 144, y2: 680 },
    collisionRect: { x1: 110, y1: 656, x2: 140, y2: 678 },
    interactSpot: { x: 125, y: 698 },
  },
  {
    id: 'furn_hellokitty_table',
    kind: 'furn_hellokitty_table',
    label: 'Bàn Hello Kitty (Mẫu Trưng Bày)',
    subtitle: 'Bàn mặt Hello Kitty viền kem nơ đỏ xinh xắn — đang mở bán tại Quầy Nội thất!',
    counterAction: 'furniture',
    x: 156,
    y: 640,
    w: 76,
    h: 40,
    groundY: 680,
    hitRect: { x1: 156, y1: 638, x2: 232, y2: 682 },
    collisionRect: { x1: 160, y1: 654, x2: 228, y2: 680 },
    interactSpot: { x: 194, y: 700 },
  },
  {
    id: 'furn_hellokitty_chair_r',
    kind: 'furn_hellokitty_chair',
    label: 'Ghế Hello Kitty (Mẫu Trưng Bày)',
    subtitle: 'Ghế tựa Hello Kitty hồng phấn cực dễ thương — bấm vào ngồi thử hoặc ghé Quầy Nội thất mua về nhà nhé!',
    seatPos: { x: 263, y: 676 },
    seatFacing: 'front',
    x: 246,
    y: 642,
    w: 34,
    h: 36,
    groundY: 678,
    hitRect: { x1: 244, y1: 638, x2: 282, y2: 680 },
    collisionRect: { x1: 248, y1: 656, x2: 278, y2: 678 },
    interactSpot: { x: 263, y: 698 },
  },

  // East Wing: Quần áo (My Melody, Hello Kitty & Pompompurin Couture Atelier)
  {
    id: 'cloth_shoe_stand',
    kind: 'cloth_shoe_stand',
    label: 'Bục Giày & Mũ Thời Trang',
    subtitle: 'Trưng bày giày búp bê nơ xanh, bốt trắng và túi xách đồng bộ.',
    counterAction: 'clothing',
    x: 1172,
    y: 236,
    w: 76,
    h: 94,
    groundY: 330,
    hitRect: { x1: 1172, y1: 236, x2: 1248, y2: 330 },
    collisionRect: { x1: 1176, y1: 288, x2: 1244, y2: 328 },
    interactSpot: { x: 1210, y: 354 },
  },
  {
    id: 'cloth_mannequin_melody',
    kind: 'cloth_mannequin_melody',
    label: 'Ma-nơ-canh Áo & Váy Melody',
    subtitle: 'Phối sẵn Áo thun Melody, Váy Melody & Tai Hello Kitty siêu ngọt — ghé Quầy Quần áo để thử ngay!',
    counterAction: 'clothing',
    x: 1268,
    y: 196,
    w: 74,
    h: 128,
    groundY: 324,
    hitRect: { x1: 1268, y1: 196, x2: 1342, y2: 324 },
    collisionRect: { x1: 1274, y1: 274, x2: 1336, y2: 322 },
    interactSpot: { x: 1305, y: 348 },
  },
  {
    id: 'cloth_mannequin_pompurin_m',
    kind: 'cloth_mannequin_pompurin_m',
    label: 'Ma-nơ-canh Set Pompompurin (Nam)',
    subtitle: 'Set Pompompurin (Nam) kèm tóc đồng bộ chính hãng đã chuyển về Quầy Quần áo Sanrio!',
    counterAction: 'clothing',
    x: 1404,
    y: 184,
    w: 66,
    h: 112,
    groundY: 296,
    hitRect: { x1: 1404, y1: 184, x2: 1470, y2: 296 },
    collisionRect: { x1: 1410, y1: 254, x2: 1464, y2: 294 },
    interactSpot: { x: 1368, y: 346 },
  },
  {
    id: 'cloth_mannequin_pompurin_f',
    kind: 'cloth_mannequin_pompurin_f',
    label: 'Ma-nơ-canh Set Pompompurin (Nữ)',
    subtitle: 'Set Pompompurin (Nữ) kèm tóc cực dễ thương đang mở bán tại Quầy Quần áo Sanrio!',
    counterAction: 'clothing',
    x: 1546,
    y: 184,
    w: 66,
    h: 112,
    groundY: 296,
    hitRect: { x1: 1546, y1: 184, x2: 1612, y2: 296 },
    collisionRect: { x1: 1552, y1: 254, x2: 1606, y2: 294 },
    interactSpot: { x: 1648, y: 346 },
  },
  {
    id: 'cloth_mannequin_kuromi',
    kind: 'cloth_mannequin_kuromi',
    label: 'Ma-nơ-canh Áo & Short Melody',
    subtitle: 'Áo thun Melody phối Quần short hồng Melody & Bóng bay Hello Kitty năng động!',
    counterAction: 'clothing',
    x: 1644,
    y: 186,
    w: 112,
    h: 138,
    groundY: 324,
    hitRect: { x1: 1644, y1: 186, x2: 1756, y2: 324 },
    collisionRect: { x1: 1682, y1: 274, x2: 1748, y2: 322 },
    interactSpot: { x: 1715, y: 348 },
  },
  {
    id: 'cloth_mirror',
    kind: 'cloth_mirror',
    label: 'Gương Thử Đồ Hoàng Gia',
    subtitle: 'Gương toàn thân viền vàng uốn lượn để ngắm những bộ cánh mới nhất.',
    counterAction: 'clothing',
    x: 1710,
    y: 368,
    w: 68,
    h: 130,
    groundY: 498,
    hitRect: { x1: 1710, y1: 368, x2: 1778, y2: 498 },
    collisionRect: { x1: 1714, y1: 454, x2: 1774, y2: 496 },
    interactSpot: { x: 1686, y: 472 },
  },
  {
    id: 'cloth_rack_left',
    kind: 'cloth_rack_left',
    label: 'Giá Treo Đầm & Áo Pastel',
    subtitle: 'Nhiều mẫu váy dạ hội, áo khoác và đồng phục xinh xắn trên móc vàng.',
    counterAction: 'clothing',
    x: 1272,
    y: 490,
    w: 150,
    h: 98,
    groundY: 588,
    hitRect: { x1: 1272, y1: 490, x2: 1422, y2: 588 },
    collisionRect: { x1: 1276, y1: 536, x2: 1418, y2: 586 },
    interactSpot: { x: 1347, y: 612 },
  },
  {
    id: 'cloth_rack_right',
    kind: 'cloth_rack_right',
    label: 'Giá Treo Trang Phục Dạo Phố',
    subtitle: 'Áo len, hoodie và set thời trang phối sẵn đủ phong cách.',
    counterAction: 'clothing',
    x: 1476,
    y: 490,
    w: 150,
    h: 98,
    groundY: 588,
    hitRect: { x1: 1476, y1: 490, x2: 1626, y2: 588 },
    collisionRect: { x1: 1480, y1: 536, x2: 1622, y2: 586 },
    interactSpot: { x: 1551, y: 612 },
  },
  {
    id: 'cloth_ottoman',
    kind: 'cloth_ottoman',
    label: 'Đôn Nhung Thử Giày Nơ Hồng',
    subtitle: 'Ghế đôn bọc nhung xanh phấn có nơ để ngồi thử đồ thoải mái.',
    seatPos: { x: 1710, y: 570 },
    seatFacing: 'front',
    x: 1672,
    y: 530,
    w: 76,
    h: 56,
    groundY: 586,
    hitRect: { x1: 1672, y1: 530, x2: 1748, y2: 586 },
    collisionRect: { x1: 1676, y1: 550, x2: 1744, y2: 584 },
    interactSpot: { x: 1710, y: 608 },
  },

  // Plaza East & West Cafe Tea Nooks (bàn trà + ghế ngồi)
  {
    id: 'cafe_table_w',
    kind: 'cafe_round_table',
    variant: 'blue',
    label: 'Bàn Trà Bánh Khu Tây',
    subtitle: 'Bàn tròn trắng với bánh dâu tây và ly trà sữa Cinnamoroll mát lạnh.',
    x: 564,
    y: 598,
    w: 88,
    h: 58,
    groundY: 656,
    hitRect: { x1: 564, y1: 598, x2: 652, y2: 656 },
    collisionRect: { x1: 570, y1: 620, x2: 646, y2: 654 },
    interactSpot: { x: 608, y: 678 },
  },
  {
    id: 'cafe_chair_w1',
    kind: 'cafe_pastel_chair',
    variant: 'blue',
    label: 'Ghế Ngồi Trà Bánh',
    subtitle: 'Ghế nệm xanh phấn êm ái — bấm vào để ngồi thư giãn.',
    seatPos: { x: 540, y: 644 },
    seatFacing: 'front',
    x: 522,
    y: 602,
    w: 36,
    h: 44,
    groundY: 646,
    hitRect: { x1: 520, y1: 600, x2: 560, y2: 648 },
    collisionRect: { x1: 524, y1: 622, x2: 556, y2: 644 },
    interactSpot: { x: 540, y: 670 },
  },
  {
    id: 'cafe_chair_w2',
    kind: 'cafe_pastel_chair',
    variant: 'blue',
    label: 'Ghế Ngồi Trà Bánh',
    subtitle: 'Ghế nệm xanh phấn êm ái — bấm vào để ngồi thư giãn.',
    seatPos: { x: 676, y: 644 },
    seatFacing: 'front',
    x: 658,
    y: 602,
    w: 36,
    h: 44,
    groundY: 646,
    hitRect: { x1: 656, y1: 600, x2: 696, y2: 648 },
    collisionRect: { x1: 660, y1: 622, x2: 692, y2: 644 },
    interactSpot: { x: 676, y: 670 },
  },
  {
    id: 'cafe_table_e',
    kind: 'cafe_round_table',
    variant: 'pink',
    label: 'Bàn Trà Bánh Khu Đông',
    subtitle: 'Bàn tròn trắng với cà phê sữa đá và bánh kem My Melody ngọt ngào.',
    x: 1134,
    y: 598,
    w: 88,
    h: 58,
    groundY: 656,
    hitRect: { x1: 1134, y1: 598, x2: 1222, y2: 656 },
    collisionRect: { x1: 1140, y1: 620, x2: 1216, y2: 654 },
    interactSpot: { x: 1178, y: 678 },
  },
  {
    id: 'cafe_chair_e1',
    kind: 'cafe_pastel_chair',
    variant: 'pink',
    label: 'Ghế Ngồi Trà Bánh',
    subtitle: 'Ghế nệm hồng phấn êm ái — bấm vào để ngồi thư giãn.',
    seatPos: { x: 1110, y: 644 },
    seatFacing: 'front',
    x: 1092,
    y: 602,
    w: 36,
    h: 44,
    groundY: 646,
    hitRect: { x1: 1090, y1: 600, x2: 1130, y2: 648 },
    collisionRect: { x1: 1094, y1: 622, x2: 1126, y2: 644 },
    interactSpot: { x: 1110, y: 670 },
  },
  {
    id: 'cafe_chair_e2',
    kind: 'cafe_pastel_chair',
    variant: 'pink',
    label: 'Ghế Ngồi Trà Bánh',
    subtitle: 'Ghế nệm hồng phấn êm ái — bấm vào để ngồi thư giãn.',
    seatPos: { x: 1246, y: 644 },
    seatFacing: 'front',
    x: 1228,
    y: 602,
    w: 36,
    h: 44,
    groundY: 646,
    hitRect: { x1: 1226, y1: 600, x2: 1266, y2: 648 },
    collisionRect: { x1: 1230, y1: 622, x2: 1262, y2: 644 },
    interactSpot: { x: 1246, y: 670 },
  },

  // Quầy Ngồi Ghế — Sanrio Pastry & Milk-Tea Bar + 3 Bar Stools
  {
    id: 'cafe_seating_counter',
    kind: 'cafe_seating_counter',
    label: 'Quầy Ngồi Ghế Trà Sữa & Bánh Sanrio',
    subtitle: 'Quầy bar pha chế với máy espresso, bánh kem dâu và đồ uống Sanrio — ngồi vào ghế đẩu phía trước để thư giãn nha!',
    x: 598,
    y: 806,
    w: 204,
    h: 96,
    groundY: 902,
    hitRect: { x1: 598, y1: 806, x2: 802, y2: 902 },
    collisionRect: { x1: 602, y1: 850, x2: 798, y2: 900 },
    interactSpot: { x: 700, y: 974 },
  },
  {
    id: 'cafe_stool_1',
    kind: 'cafe_bar_stool',
    variant: 'blue',
    label: 'Ghế Quầy Bar Mây Xanh',
    subtitle: 'Ngồi thưởng thức bánh dâu và ngắm sảnh Sanrio!',
    seatPos: { x: 640, y: 938 },
    seatFacing: 'front',
    x: 624,
    y: 908,
    w: 32,
    h: 36,
    groundY: 944,
    hitRect: { x1: 620, y1: 904, x2: 660, y2: 948 },
    collisionRect: { x1: 626, y1: 920, x2: 654, y2: 942 },
    interactSpot: { x: 640, y: 968 },
  },
  {
    id: 'cafe_stool_2',
    kind: 'cafe_bar_stool',
    variant: 'pink',
    label: 'Ghế Quầy Bar Nơ Hồng',
    subtitle: 'Ngồi thưởng thức bánh dâu và ngắm sảnh Sanrio!',
    seatPos: { x: 700, y: 938 },
    seatFacing: 'front',
    x: 684,
    y: 908,
    w: 32,
    h: 36,
    groundY: 944,
    hitRect: { x1: 680, y1: 904, x2: 720, y2: 948 },
    collisionRect: { x1: 686, y1: 920, x2: 714, y2: 942 },
    interactSpot: { x: 700, y: 968 },
  },
  {
    id: 'cafe_stool_3',
    kind: 'cafe_bar_stool',
    variant: 'blue',
    label: 'Ghế Quầy Bar Mây Xanh',
    subtitle: 'Ngồi thưởng thức bánh dâu và ngắm sảnh Sanrio!',
    seatPos: { x: 760, y: 938 },
    seatFacing: 'front',
    x: 744,
    y: 908,
    w: 32,
    h: 36,
    groundY: 944,
    hitRect: { x1: 740, y1: 904, x2: 780, y2: 948 },
    collisionRect: { x1: 746, y1: 920, x2: 774, y2: 942 },
    interactSpot: { x: 760, y: 968 },
  },

  // South-East Wing: Phụ kiện (Pompompurin & Pochacco Charm Studio)
  {
    id: 'acc_sticker_rack',
    kind: 'acc_sticker_rack',
    label: 'Kệ Bưu Thiếp & Sticker Sanrio',
    subtitle: 'Hàng trăm mẫu sticker, huy hiệu và bưu thiếp nhân vật Sanrio sưu tầm.',
    counterAction: 'accessories',
    x: 1054,
    y: 816,
    w: 88,
    h: 104,
    groundY: 920,
    hitRect: { x1: 1054, y1: 816, x2: 1142, y2: 920 },
    collisionRect: { x1: 1060, y1: 874, x2: 1136, y2: 918 },
    interactSpot: { x: 1098, y: 946 },
  },
  {
    id: 'acc_pompompurin_display',
    kind: 'acc_pompompurin_display',
    label: 'Bục Trưng Bày Pompompurin',
    subtitle: 'Bé cún bánh flan đội mũ nồi nâu đại diện cho khu Phụ kiện!',
    counterAction: 'accessories',
    x: 1236,
    y: 754,
    w: 108,
    h: 132,
    groundY: 886,
    hitRect: { x1: 1236, y1: 754, x2: 1344, y2: 886 },
    collisionRect: { x1: 1246, y1: 828, x2: 1336, y2: 884 },
    interactSpot: { x: 1292, y: 912 },
  },
  {
    id: 'acc_gacha_tower',
    kind: 'acc_gacha_tower',
    label: 'Máy Gacha Thú Bông Sanrio',
    subtitle: 'Tháp bóng capsule chứa móc khóa & phụ kiện mini siêu dễ thương!',
    counterAction: 'accessories',
    x: 1676,
    y: 750,
    w: 92,
    h: 142,
    groundY: 892,
    hitRect: { x1: 1676, y1: 750, x2: 1768, y2: 892 },
    collisionRect: { x1: 1680, y1: 834, x2: 1764, y2: 890 },
    interactSpot: { x: 1722, y: 918 },
  },
  {
    id: 'acc_glass_case_l',
    kind: 'acc_glass_case_l',
    label: 'Tủ Kính Tai Hello Kitty & Vương Miện',
    subtitle: 'Trưng bày phụ kiện Tai Hello Kitty (2 tai mèo đeo tóc), bờm nơ và vương miện xinh xắn.',
    counterAction: 'accessories',
    x: 1270,
    y: 996,
    w: 152,
    h: 94,
    groundY: 1090,
    hitRect: { x1: 1270, y1: 996, x2: 1422, y2: 1090 },
    collisionRect: { x1: 1274, y1: 1034, x2: 1418, y2: 1088 },
    interactSpot: { x: 1346, y: 1114 },
  },
  {
    id: 'acc_glass_case_r',
    kind: 'acc_glass_case_r',
    label: 'Tủ Kính Bóng Bay Hello Kitty & Đồ Cầm Tay',
    subtitle: 'Trưng bày Bóng bay Hello Kitty cầm tay cùng nhiều phụ kiện Sanrio đáng yêu.',
    counterAction: 'accessories',
    x: 1510,
    y: 996,
    w: 152,
    h: 94,
    groundY: 1090,
    hitRect: { x1: 1510, y1: 996, x2: 1662, y2: 1090 },
    collisionRect: { x1: 1514, y1: 1034, x2: 1658, y2: 1088 },
    interactSpot: { x: 1586, y: 1114 },
  },

  // South-West Wing: Quầy Pet Keroppi, Character Garden, Claw Arcade & Photo Lounge
  {
    id: 'pet_keroppi_stage',
    kind: 'pet_keroppi_stage',
    label: 'Sân Khấu Bé Ếch Keroppi',
    subtitle: 'Chú ếch xanh Keroppi siêu cute (Pet bộ · 1.000 Xu) đang chờ đón bạn tại Quầy Thú cưng!',
    counterAction: 'pet',
    x: 54,
    y: 766,
    w: 98,
    h: 120,
    groundY: 886,
    hitRect: { x1: 54, y1: 766, x2: 152, y2: 886 },
    collisionRect: { x1: 60, y1: 830, x2: 146, y2: 884 },
    interactSpot: { x: 104, y: 912 },
  },
  {
    id: 'lounge_plush_tower',
    kind: 'lounge_plush_tower',
    label: 'Tháp Thú Bông Hội Bạn Sanrio',
    subtitle: 'Bộ sưu tập thú nhồi bông Kitty, Melody, Cinnamoroll & Pompompurin.',
    x: 424,
    y: 760,
    w: 112,
    h: 134,
    groundY: 894,
    hitRect: { x1: 424, y1: 760, x2: 536, y2: 894 },
    collisionRect: { x1: 428, y1: 836, x2: 532, y2: 892 },
    interactSpot: { x: 480, y: 920 },
  },
  {
    id: 'lounge_photo_arch',
    kind: 'lounge_photo_arch',
    label: 'Cổng Chụp Ảnh Pochacco & Keroppi',
    subtitle: 'Pochacco, Cinnamoroll và Keroppi cùng vòm sao mây pastel để bạn check-in!',
    x: 108,
    y: 954,
    w: 232,
    h: 158,
    groundY: 1112,
    hitRect: { x1: 108, y1: 954, x2: 340, y2: 1112 },
    collisionRect: { x1: 116, y1: 1054, x2: 332, y2: 1110 },
    interactSpot: { x: 224, y: 1136 },
  },
  {
    id: 'lounge_claw_machine',
    kind: 'lounge_claw_machine',
    label: 'Máy Gắp Thú Nhồi Bông Sanrio',
    subtitle: 'Tủ kính đèn LED xanh hồng đầy ắp thú bông Kitty, Melody & Cinnamoroll!',
    x: 562,
    y: 988,
    w: 88,
    h: 126,
    groundY: 1114,
    hitRect: { x1: 562, y1: 988, x2: 650, y2: 1114 },
    collisionRect: { x1: 566, y1: 1054, x2: 646, y2: 1112 },
    interactSpot: { x: 606, y: 1138 },
  },
  {
    id: 'lounge_sofa_sw',
    kind: 'lounge_sofa_sw',
    label: 'Ghế Thư Giãn Xanh Hồng Sanrio',
    subtitle: 'Góc nghỉ chân êm ái — bấm vào để ngồi ngắm toàn cảnh tiệm Sanrio.',
    seatPos: { x: 446, y: 1068 },
    seatFacing: 'front',
    x: 368,
    y: 1006,
    w: 156,
    h: 82,
    groundY: 1088,
    hitRect: { x1: 368, y1: 1006, x2: 524, y2: 1088 },
    collisionRect: { x1: 372, y1: 1038, x2: 520, y2: 1086 },
    interactSpot: { x: 446, y: 1112 },
  },
  {
    id: 'lounge_gift_stack',
    kind: 'lounge_gift_stack',
    label: 'Tháp Hộp Quà & Bóng Bay Sanrio',
    subtitle: 'Những hộp quà thắt nơ lụa kèm Bóng bay Hello Kitty pastel mừng khai trương!',
    x: 1020,
    y: 984,
    w: 116,
    h: 96,
    groundY: 1080,
    hitRect: { x1: 1020, y1: 984, x2: 1136, y2: 1080 },
    collisionRect: { x1: 1026, y1: 1028, x2: 1130, y2: 1078 },
    interactSpot: { x: 1078, y: 1104 },
  },
];

export type SanrioHousePlantId =
  | 'floor_leafy_tree_pot'
  | 'floor_snake_plant'
  | 'floor_twin_succulents'
  | 'floor_bonsai_pot'
  | 'bonsai_linh_sam'
  | 'bonsai_maple'
  | 'bonsai_ancient_pine';

export interface SanrioHousePlantPlacement {
  id: string;
  furnitureId: SanrioHousePlantId;
  x: number;
  y: number;
  w: number;
  h: number;
  groundY: number;
  col: WorldRect;
}

/**
 * Reuses the high-detail 32-bit 2x HD potted plants & bonsai from House Decor (`furnitureRenderer.ts`)
 * so the Sanrio flagship interior looks lush, organic, and richly furnished.
 */
export const SANRIO_HOUSE_PLANTS: SanrioHousePlantPlacement[] = [
  // Flanking Kitty Grand Checkout Counter
  {
    id: 'plant_kitty_l_pine',
    furnitureId: 'bonsai_ancient_pine',
    x: 696,
    y: 230,
    w: 50,
    h: 54,
    groundY: 284,
    col: { x1: 702, y1: 254, x2: 740, y2: 284 },
  },
  {
    id: 'plant_kitty_r_maple',
    furnitureId: 'bonsai_maple',
    x: 1094,
    y: 234,
    w: 46,
    h: 48,
    groundY: 282,
    col: { x1: 1100, y1: 252, x2: 1134, y2: 282 },
  },
  {
    id: 'plant_kitty_succ_l',
    furnitureId: 'floor_twin_succulents',
    x: 636,
    y: 250,
    w: 38,
    h: 32,
    groundY: 282,
    col: { x1: 638, y1: 262, x2: 672, y2: 282 },
  },
  {
    id: 'plant_kitty_succ_r',
    furnitureId: 'floor_twin_succulents',
    x: 1152,
    y: 250,
    w: 38,
    h: 32,
    groundY: 282,
    col: { x1: 1154, y1: 262, x2: 1188, y2: 282 },
  },

  // West Furniture Wing Plants
  {
    id: 'plant_furn_leafy_nw',
    furnitureId: 'floor_leafy_tree_pot',
    x: 42,
    y: 384,
    w: 34,
    h: 50,
    groundY: 434,
    col: { x1: 45, y1: 408, x2: 73, y2: 434 },
  },
  {
    id: 'plant_furn_linhsam',
    furnitureId: 'bonsai_linh_sam',
    x: 482,
    y: 516,
    w: 42,
    h: 46,
    groundY: 562,
    col: { x1: 486, y1: 534, x2: 520, y2: 562 },
  },
  {
    id: 'plant_furn_snake_n',
    furnitureId: 'floor_snake_plant',
    x: 584,
    y: 278,
    w: 28,
    h: 48,
    groundY: 326,
    col: { x1: 586, y1: 300, x2: 610, y2: 326 },
  },

  // East Clothing Wing Plants
  {
    id: 'plant_cloth_maple_ne',
    furnitureId: 'bonsai_maple',
    x: 1756,
    y: 274,
    w: 46,
    h: 48,
    groundY: 322,
    col: { x1: 1762, y1: 294, x2: 1796, y2: 322 },
  },
  {
    id: 'plant_cloth_snake_e',
    furnitureId: 'floor_snake_plant',
    x: 1768,
    y: 534,
    w: 28,
    h: 48,
    groundY: 582,
    col: { x1: 1770, y1: 554, x2: 1794, y2: 582 },
  },
  {
    id: 'plant_cloth_succ',
    furnitureId: 'floor_twin_succulents',
    x: 1206,
    y: 536,
    w: 38,
    h: 32,
    groundY: 568,
    col: { x1: 1208, y1: 548, x2: 1242, y2: 568 },
  },

  // Central Plaza Framing Plants (4 Corners around Fountain Carpet)
  {
    id: 'plant_plaza_nw',
    furnitureId: 'floor_leafy_tree_pot',
    x: 724,
    y: 468,
    w: 34,
    h: 50,
    groundY: 518,
    col: { x1: 727, y1: 492, x2: 755, y2: 518 },
  },
  {
    id: 'plant_plaza_ne',
    furnitureId: 'floor_leafy_tree_pot',
    x: 1082,
    y: 468,
    w: 34,
    h: 50,
    groundY: 518,
    col: { x1: 1085, y1: 492, x2: 1113, y2: 518 },
  },
  {
    id: 'plant_plaza_sw',
    furnitureId: 'bonsai_linh_sam',
    x: 720,
    y: 728,
    w: 42,
    h: 46,
    groundY: 774,
    col: { x1: 724, y1: 746, x2: 758, y2: 774 },
  },
  {
    id: 'plant_plaza_se',
    furnitureId: 'bonsai_linh_sam',
    x: 1078,
    y: 728,
    w: 42,
    h: 46,
    groundY: 774,
    col: { x1: 1082, y1: 746, x2: 1116, y2: 774 },
  },

  // South-West Lounge & South-East Accessories Plants
  {
    id: 'plant_sw_leafy',
    furnitureId: 'floor_leafy_tree_pot',
    x: 46,
    y: 632,
    w: 34,
    h: 50,
    groundY: 682,
    col: { x1: 49, y1: 656, x2: 77, y2: 682 },
  },
  {
    id: 'plant_sw_bonsai',
    furnitureId: 'floor_bonsai_pot',
    x: 56,
    y: 966,
    w: 34,
    h: 36,
    groundY: 1002,
    col: { x1: 59, y1: 980, x2: 87, y2: 1002 },
  },
  {
    id: 'plant_sw_corner_linhsam',
    furnitureId: 'bonsai_linh_sam',
    x: 46,
    y: 1112,
    w: 42,
    h: 46,
    groundY: 1158,
    col: { x1: 50, y1: 1130, x2: 84, y2: 1158 },
  },
  {
    id: 'plant_se_pine',
    furnitureId: 'bonsai_ancient_pine',
    x: 1732,
    y: 1094,
    w: 50,
    h: 54,
    groundY: 1148,
    col: { x1: 1738, y1: 1118, x2: 1776, y2: 1148 },
  },
  {
    id: 'plant_se_leafy_mid',
    furnitureId: 'floor_leafy_tree_pot',
    x: 1762,
    y: 678,
    w: 34,
    h: 50,
    groundY: 728,
    col: { x1: 1765, y1: 702, x2: 1793, y2: 728 },
  },
  {
    id: 'plant_se_succ',
    furnitureId: 'floor_twin_succulents',
    x: 1188,
    y: 1042,
    w: 38,
    h: 32,
    groundY: 1074,
    col: { x1: 1190, y1: 1054, x2: 1224, y2: 1074 },
  },

  // Grand Entrance Doorway Flanking Greenery
  {
    id: 'plant_door_l1',
    furnitureId: 'floor_leafy_tree_pot',
    x: 786,
    y: 1098,
    w: 34,
    h: 50,
    groundY: 1148,
    col: { x1: 789, y1: 1122, x2: 817, y2: 1148 },
  },
  {
    id: 'plant_door_r1',
    furnitureId: 'floor_leafy_tree_pot',
    x: 1020,
    y: 1098,
    w: 34,
    h: 50,
    groundY: 1148,
    col: { x1: 1023, y1: 1122, x2: 1051, y2: 1148 },
  },
  {
    id: 'plant_door_l2',
    furnitureId: 'floor_snake_plant',
    x: 726,
    y: 1106,
    w: 28,
    h: 48,
    groundY: 1154,
    col: { x1: 728, y1: 1128, x2: 752, y2: 1154 },
  },
  {
    id: 'plant_door_r2',
    furnitureId: 'floor_snake_plant',
    x: 1086,
    y: 1106,
    w: 28,
    h: 48,
    groundY: 1154,
    col: { x1: 1088, y1: 1128, x2: 1112, y2: 1154 },
  },
];

export const SANRIO_INTERIOR_OBSTACLES: WorldRect[] = [
  SANRIO_KITTY_COUNTER.collisionRect,
  ...SANRIO_COUNTERS.map((c) => c.collisionRect),
  ...SANRIO_INTERIOR_DECOR.map((d) => d.collisionRect),
  ...SANRIO_HOUSE_PLANTS.map((p) => p.col),
];

function pointInRect(x: number, y: number, r: WorldRect): boolean {
  return x >= r.x1 && x <= r.x2 && y >= r.y1 && y <= r.y2;
}

export function isSanrioInteriorWalkable(x: number, y: number): boolean {
  if (pointInRect(x, y, SANRIO_EXIT_DOOR.triggerRect)) {
    return true;
  }

  if (x < 44 || x > SANRIO_INTERIOR_W - 44 || y < 184 || y > 1184) {
    return false;
  }

  for (const obs of SANRIO_INTERIOR_OBSTACLES) {
    if (pointInRect(x, y, obs)) return false;
  }
  return true;
}

const GRID_STEP = 16;
const GRID_COLS = Math.ceil(SANRIO_INTERIOR_W / GRID_STEP);
const GRID_ROWS = Math.ceil(SANRIO_INTERIOR_H / GRID_STEP);
let cachedGrid: Uint8Array | null = null;

function getGrid(): Uint8Array {
  if (cachedGrid) return cachedGrid;
  const g = new Uint8Array(GRID_COLS * GRID_ROWS);
  for (let r = 0; r < GRID_ROWS; r++) {
    const cy = r * GRID_STEP + GRID_STEP * 0.5;
    for (let c = 0; c < GRID_COLS; c++) {
      const cx = c * GRID_STEP + GRID_STEP * 0.5;
      g[r * GRID_COLS + c] = isSanrioInteriorWalkable(cx, cy) ? 1 : 0;
    }
  }
  cachedGrid = g;
  return g;
}

export function clampSanrioWalkableTarget(tx: number, ty: number): Point2D {
  const cx = Math.max(46, Math.min(SANRIO_INTERIOR_W - 46, tx));
  const cy = Math.max(186, Math.min(1214, ty));
  if (isSanrioInteriorWalkable(cx, cy)) return { x: cx, y: cy };

  for (let rad = 8; rad <= 220; rad += 10) {
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const nx = cx + Math.cos(ang) * rad;
      const ny = cy + Math.sin(ang) * rad;
      if (isSanrioInteriorWalkable(nx, ny)) {
        return { x: Math.round(nx), y: Math.round(ny) };
      }
    }
  }
  return { ...SANRIO_INTERIOR_SPAWN };
}

function hasLineOfSight(a: Point2D, b: Point2D): boolean {
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  const steps = Math.max(1, Math.ceil(dist / 8));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (!isSanrioInteriorWalkable(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) {
      return false;
    }
  }
  return true;
}

export function findSanrioInteriorPath(
  sx: number,
  sy: number,
  rawTx: number,
  rawTy: number
): { target: Point2D; waypoints: Point2D[] } {
  const target = clampSanrioWalkableTarget(rawTx, rawTy);
  const start = isSanrioInteriorWalkable(sx, sy)
    ? { x: sx, y: sy }
    : clampSanrioWalkableTarget(sx, sy);

  if (hasLineOfSight(start, target)) {
    return { target, waypoints: [target] };
  }

  const grid = getGrid();
  const findNearest = (wx: number, wy: number) => {
    const bc = Math.max(0, Math.min(GRID_COLS - 1, Math.floor(wx / GRID_STEP)));
    const br = Math.max(0, Math.min(GRID_ROWS - 1, Math.floor(wy / GRID_STEP)));
    if (grid[br * GRID_COLS + bc] === 1) return { c: bc, r: br };
    for (let rad = 1; rad <= 5; rad++) {
      for (let dr = -rad; dr <= rad; dr++) {
        for (let dc = -rad; dc <= rad; dc++) {
          const nc = bc + dc;
          const nr = br + dr;
          if (nc < 0 || nc >= GRID_COLS || nr < 0 || nr >= GRID_ROWS) continue;
          if (grid[nr * GRID_COLS + nc] === 1) return { c: nc, r: nr };
        }
      }
    }
    return { c: bc, r: br };
  };

  const scCell = findNearest(start.x, start.y);
  const tcCell = findNearest(target.x, target.y);
  const startIdx = scCell.r * GRID_COLS + scCell.c;
  const goalIdx = tcCell.r * GRID_COLS + tcCell.c;

  const total = GRID_COLS * GRID_ROWS;
  const gScore = new Float32Array(total).fill(1e9);
  const fScore = new Float32Array(total).fill(1e9);
  const parent = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);
  const inOpen = new Uint8Array(total);

  gScore[startIdx] = 0;
  fScore[startIdx] = Math.hypot(tcCell.c - scCell.c, tcCell.r - scCell.r);
  const open: number[] = [startIdx];
  inOpen[startIdx] = 1;

  const dirs = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, 1.414],
    [-1, 1, 1.414],
    [1, -1, 1.414],
    [-1, -1, 1.414],
  ];

  let found = false;
  let iter = 0;
  while (open.length > 0 && iter < 10000) {
    iter++;
    let bestPos = 0;
    for (let i = 1; i < open.length; i++) {
      if (fScore[open[i]] < fScore[open[bestPos]]) bestPos = i;
    }
    const curr = open[bestPos];
    open[bestPos] = open[open.length - 1];
    open.pop();
    inOpen[curr] = 0;
    if (curr === goalIdx) {
      found = true;
      break;
    }
    closed[curr] = 1;

    const cc = curr % GRID_COLS;
    const cr = Math.floor(curr / GRID_COLS);
    for (const [dc, dr, cost] of dirs) {
      const nc = cc + dc;
      const nr = cr + dr;
      if (nc < 0 || nc >= GRID_COLS || nr < 0 || nr >= GRID_ROWS) continue;
      const nIdx = nr * GRID_COLS + nc;
      if (closed[nIdx]) continue;
      if (nIdx !== goalIdx && grid[nIdx] === 0) continue;
      if (dc !== 0 && dr !== 0) {
        if (grid[cr * GRID_COLS + nc] === 0 || grid[nr * GRID_COLS + cc] === 0) {
          continue;
        }
      }
      const tent = gScore[curr] + cost;
      if (tent < gScore[nIdx]) {
        parent[nIdx] = curr;
        gScore[nIdx] = tent;
        fScore[nIdx] = tent + Math.hypot(tcCell.c - nc, tcCell.r - nr);
        if (!inOpen[nIdx]) {
          open.push(nIdx);
          inOpen[nIdx] = 1;
        }
      }
    }
  }

  if (!found) return { target, waypoints: [target] };

  const raw: Point2D[] = [];
  let t = goalIdx;
  while (t !== -1 && t !== startIdx) {
    raw.push({
      x: (t % GRID_COLS) * GRID_STEP + GRID_STEP * 0.5,
      y: Math.floor(t / GRID_COLS) * GRID_STEP + GRID_STEP * 0.5,
    });
    t = parent[t];
  }
  raw.reverse();
  if (raw.length > 0) raw[raw.length - 1] = target;
  else raw.push(target);

  const smoothed: Point2D[] = [];
  let anchor = start;
  let i = 0;
  while (i < raw.length) {
    let far = i;
    for (let j = raw.length - 1; j > i; j--) {
      if (hasLineOfSight(anchor, raw[j])) {
        far = j;
        break;
      }
    }
    smoothed.push(raw[far]);
    anchor = raw[far];
    i = far + 1;
  }
  return { target, waypoints: smoothed };
}
