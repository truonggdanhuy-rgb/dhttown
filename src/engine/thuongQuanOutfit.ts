import { AvatarConfig } from '../types/avatar';

export interface PixelWriter {
  px: (x: number, y: number, color: string) => void;
  rect: (x: number, y: number, w: number, h: number, color: string) => void;
  fillCircle: (cx: number, cy: number, r: number, color: string) => void;
  fillRoundedRect: (x: number, y: number, w: number, h: number, r: number, color: string) => void;
  fillCapsule: (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    r: number,
    color: string
  ) => void;
  bitmap: (
    ox: number,
    oy: number,
    rows: string[],
    palette: Record<string, string>
  ) => void;
}

const OUTLINE = '#1B120E';

export function isThuongQuanFullSetEquipped(config: AvatarConfig): boolean {
  return (
    config.setId === 'thuong_quan' &&
    config.hairStyle === 'thuong_quan_hair'
  );
}

const HAT_PALETTE: Record<string, string> = {
  O: '#0B0D14', // crisp obsidian outline
  D: '#171B26', // deep matte gauze black
  B: '#252B3B', // rich slate-black body
  M: '#363E52', // satin highlight
  H: '#4C566E', // bright ridge sheen
  G: '#FACC15', // imperial gold
  Q: '#D97706', // deep gold shade
  W: '#FEF08A', // bright gold gleam
  R: '#DC2626', // magistrate crimson
  C: '#991B1B', // deep crimson
  K: '#181412', // dark hair
  S: '#2C2521', // dark hair highlight
};

// Mũ Cánh Chuồn / Ô Sa Quan Võ-Văn Việt Nam (width 64, ox=16 -> x=16..79, center 47.5/48)
// Top crown y=4..14, forehead crown y=15..27, side gauze wings y=16..24, sideburn hair y=26..35
const HAT_FRONT_ROWS = [
  '.........................OOOOOOOOOOOOOO.........................', // y=4
  '.......................OODDDDDDDDDDDDDDOO.......................', // y=5
  '......................ODDBBBBBBBBBMMMMBBDO......................', // y=6
  '.....................ODBBBBBBBBBBBMMMMMMBDO.....................', // y=7
  '.....................ODBBBBBBBBBBBMMMMMMBDO.....................', // y=8
  '.....................ODBBBBBBBBBBBBBBBBBBDO.....................', // y=9
  '.....................ODDDDDDBBBBBBBBBBDDDDO.....................', // y=10
  '....................OODDDDDDDDDDDDDDDDDDDDOO....................', // y=11
  '.................OOODDDMMMMMMMMMMMMMMMMMMDDDDOOO................', // y=12
  '...............OODDBBMMHHHHHHHHHHHHHHHHHHMMBBBDDOO..............', // y=13
  '..............ODBMMMMMMMMBBBBBBBBBBBBBBMMMMMMMMBDO..............', // y=14
  '..OOOOOO.....ODBBBBBBBBBBBBBQQGGGGQQBBBBBBBBBBBBBDO.....OOOOOO..', // y=15
  '.ODBBBBDO....ODBBBBBBBQBBBBQQRRRRRRQQBBBBQBBBBBBBDO....ODBBBBDO.', // y=16
  'ODBMHHHMBDOOOODBBBBBBWGBBBBQQRRRRRRQQBBBBGWBBBBBBDOOOODBMHHHMBDO', // y=17
  'ODBMBBBMBBDDDDDBBBBBBBBBBBBQQGGGGGGQQBBBBBBBBBBBBDDDDDBBMBBBMBDO', // y=18
  'ODBMBRGBBMBBBBDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDBBBBMBBGRBMBDO', // y=19
  'ODBMBGRBBMBBBBDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDBBBBMBBRGBMBDO', // y=20
  'ODBBBBBBBBBBBDOBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDOBBBBBBBBBBBBDO', // y=21
  '.ODDDDDDDDDDDO.OKKKKKKDDDDDDDDDDDDDDDDDDDDKKKKKKO.ODDDDDDDDDDDO.', // y=22
  '..OOOOOOOOOOO..OKSSSKKKKKKKKKKKKKKKKKKKKKKKKSSSKO..OOOOOOOOOOO..', // y=23
  '...............OKKKKKK......................KKKKKO..............', // y=24
  '...............OKKSKO........................OKSKO..............', // y=25
  '..............OKSKKO..........................OKSKO.............', // y=26
  '..............OKKKO............................OKKO.............', // y=27
  '..............OKKO..............................OKO.............', // y=28
  '..............OKKO..............................OKO.............', // y=29
  '...............OO................................O..............', // y=30
];

// Back view: crisp tiered crown, gold wing locks, full black official hair nape covering y=22..44
const HAT_BACK_ROWS = [
  '.........................OOOOOOOOOOOOOO.........................', // y=4
  '.......................OODDDDDDDDDDDDDDOO.......................', // y=5
  '......................ODDBBBBBBBBBMMMMBBDO......................', // y=6
  '.....................ODBBBBBBBBBBBMMMMMMBDO.....................', // y=7
  '.....................ODBBBBBBBBBBBMMMMMMBDO.....................', // y=8
  '.....................ODBBBBBBBBBBBBBBBBBBDO.....................', // y=9
  '.....................ODDDDDDBBBBBBBBBBDDDDO.....................', // y=10
  '....................OODDDDDDDDDDDDDDDDDDDDOO....................', // y=11
  '.................OOODDDMMMMMMMMMMMMMMMMMMDDDDOOO................', // y=12
  '...............OODDBBMMHHHHHHHHHHHHHHHHHHMMBBBDDOO..............', // y=13
  '..............ODBMMMMMMMMBBBBBBBBBBBBBBMMMMMMMMBDO..............', // y=14
  '..OOOOOO.....ODBBBBBBBBBBBBQQGGGGGGQQBBBBBBBBBBBBDO.....OOOOOO..', // y=15
  '.ODBBBBDO....ODBBBBBBBBBBBBQRRRRRRRRQBBBBBBBBBBBBDO....ODBBBBDO.', // y=16
  'ODBMHHHMBDOOOODBBBBBBBBBBBBQQGGGGGGQQBBBBBBBBBBBBDOOOODBMHHHMBDO', // y=17
  'ODBMBBBMBBDDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDBBMBBBMBDO', // y=18
  'ODBMBRGBBMBBBBDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDBBBBMBBGRBMBDO', // y=19
  'ODBMBGRBBMBBBBDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDBBBBMBBRGBMBDO', // y=20
  'ODBBBBBBBBBBBDOBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDOBBBBBBBBBBBBDO', // y=21
  '.ODDDDDDDDDDDO.OKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKO.ODDDDDDDDDDDO.', // y=22
  '..OOOOOOOOOOO..OKKSSKKKKKKKKKKKKKKKKKKKKKKKKSSKKO..OOOOOOOOOOO..', // y=23
  '...............OKSSSKKKKKKKKKKKKKKKKKKKKKKKKSSSKO...............', // y=24
  '..............OKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKO..............', // y=25
  '..............OKKKKKSSKKKKKKKKKKKKKKKKKKKKSSKKKKKO..............', // y=26
  '..............OKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKO..............', // y=27
  '..............OKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKO..............', // y=28
  '..............OKKKKKKKSSKKKKKKKKKKKKKKKKSSKKKKKKKO..............', // y=29
  '..............OKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKO..............', // y=30
  '...............OKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKO...............', // y=31
  '...............OKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKO...............', // y=32
  '................OKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKO................', // y=33
  '................OKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKO................', // y=34
  '.................OKKKKKKKKKKKKKKKKKKKKKKKKKKKKO.................', // y=35
  '..................OKKKKKKKKKKKKKKKKKKKKKKKKKKO..................', // y=36
  '...................OKKKKKKKKKKKKKKKKKKKKKKKKO...................', // y=37
  '....................OOOOOOOOOOOOOOOOOOOOOOOO....................', // y=38
];

export function drawThuongQuanHair(
  b: PixelWriter,
  hy: number,
  isBack: boolean
): void {
  b.bitmap(16, 4 + hy, isBack ? HAT_BACK_ROWS : HAT_FRONT_ROWS, HAT_PALETTE);
}

const ROBE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  N: '#112257', // deepest navy fold
  B: '#1E3A8A', // royal cobalt court robe
  L: '#2C56C4', // sunlit cobalt silk
  H: '#4D7AE8', // bright royal highlight
  C: '#991B1B', // deep crimson silk
  R: '#DC2626', // bright crimson collar/belt
  P: '#F87171', // crimson sheen
  Q: '#B45309', // antique gold
  G: '#FACC15', // imperial gold embroidery
  W: '#FEF08A', // radiant gold highlight
  J: '#34D399', // jade accent pin
};

// Front torso y=51..71 (ox=36 -> x=36..59, width 24)
const ROBE_FRONT_ROWS = [
  '.....OOCCCCCCCCCCOO.....', // y=51
  '....OCRRRRRRRRRRRRCO....', // y=52
  '...OBBCRRRPPPPRRRCBBO...', // y=53
  '..OBBBCCRRRRRRRRCCBBBO..', // y=54
  '..OBLBBCCQGGGGQCCBBBLO..', // y=55
  '..OBLBBBNQGGGGQNBBLBBO..', // y=56
  '..OBBBBNNWGWWGWNNBBBBO..', // y=57
  '..OBBBBNNGWRRWGNNBBBBO..', // y=58
  '..OBBBBNNQGGGGQNNBBBBO..', // y=59
  '..OBLBBBNQQQQQQNBBLBBO..', // y=60
  '..OBLBBBBBBBBBBBBBBBLO..', // y=61
  '..OBBBBBLLBBBBLLBBBBBO..', // y=62
  '..OBBBBBBBBBBBBBBBBBBO..', // y=63
  '..OBBBBBBLLLLLLBBBBBBO..', // y=64
  '..OCCCCCCCCCCCCCCCCCCO..', // y=65 (red-gold jade waistband top)
  '..OCRRRQQGGGGGGQQRRRC0..'.replace('0', 'O'), // y=66
  '..OCRPRQGGWWWWGGQRPRCO..', // y=67
  '..ORRRRQQGGGGGGQQRRRRO..', // y=68
  '..OCCCCQQQQQQQQQQCCCCO..', // y=69
  '..OBBBBBBBBBBBBBBBBBBO..', // y=70
];

// Back torso y=51..71 (ox=36 -> x=36..59, width 24)
const ROBE_BACK_ROWS = [
  '.....OOCCCCCCCCCCOO.....', // y=51
  '....OCRRRRRRRRRRRRCO....', // y=52
  '...OBBCCCCCCCCCCCCBBO...', // y=53
  '..OBBBBBBBBBBBBBBBBBBO..', // y=54
  '..OBLBBBNQGGGGQNBBLBBO..', // y=55
  '..OBLBBBNWGWWGWNBBBLBO..', // y=56
  '..OBBBBNNWGWWGWNNBBBBO..', // y=57
  '..OBBBBNNGGGGGGNBBBBBO..', // y=58
  '..OBBBBNNQGGGGQNNBBBBO..', // y=59
  '..OBLBBBBQQQQQQBBBBLBO..', // y=60
  '..OBLBBBBBBBBBBBBBBBLO..', // y=61
  '..OBBBBBLLBBBBLLBBBBBO..', // y=62
  '..OBBBBBBBBBBBBBBBBBBO..', // y=63
  '..OBBBBBBLLLLLLBBBBBBO..', // y=64
  '..OCCCCCCCCCCCCCCCCCCO..', // y=65
  '..OCRRRQQGGGGGGQQRRRC0..'.replace('0', 'O'), // y=66
  '..OCRRRQQGWWWWGQQRRRCO..', // y=67
  '..ORRRRQQGGGGGGQQRRRRO..', // y=68
  '..OCCCCQQQQQQQQQQCCCCO..', // y=69
  '..OBBBBBBBBBBBBBBBBBBO..', // y=70
];

// Lower flowing imperial court robe skirt + golden Thủy Ba waves + crimson side trim (ox=34 -> x=34..61, width 28, y=71..89)
const SKIRT_FRONT_ROWS = [
  '...OBBBBBBBBBBBBBBBBBBBBBO..', // y=71
  '...OBLBBBBBBBBBBBBBBBBBLBO..', // y=72
  '..OOBLLBBBBBBBBBBBBBBLLBOO..', // y=73
  '..OCBBBLBBBBBBBBBBBBBLBBCO..', // y=74
  '..OCBBBBLLBBBBBBBBLLBBBBCO..', // y=75
  '.OOCBBBBBBBBBBBBBBBBBBBBCOO.', // y=76
  '.OCRRBBBBBBNBBBBBNBBBBBBRCO.', // y=77
  '.OCRRBBBBQGBBBBBBGQBBBBRRCO.', // y=78
  '.OCRGQBBGGWGBBBBGWGGBBQGRCO.', // y=79
  'OOCRGQGWGGBBQGGQBBGGWGQGRCOO', // y=80
  'OCRGGQGBBGWGGWWGGWGBBGQGGRCO', // y=81
  'OCQGGQGQQGGGGWWGGGGQQGQGGQCO', // y=82
  'OCWGGQGGGGGGGGGGGGGGGGQGGWCO', // y=83
  '.OGGQQGGRRRGGGGGGGRRRGGQQGO.', // y=84
  '.OQQ..ORRRRRRRRRRRRRRO..QQO.', // y=85
  '..O...ORRRCCCCCCCRRRO...OO..', // y=86
  '......OOOOOOOOOOOOOOO.......', // y=87
];

const SKIRT_BACK_ROWS = [
  '...OBBBBBBBBBBBBBBBBBBBBBO..', // y=71
  '...OBLBBBBBBBBBBBBBBBBBLBO..', // y=72
  '..OOBLLBBBBBBBBBBBBBBLLBOO..', // y=73
  '..OCBBBBBBBBBBBBBBBBBBBBCO..', // y=74
  '..OCBBBBBBBBBBBBBBBBBBBBCO..', // y=75
  '.OOCBBBBBBBBBBBBBBBBBBBBCOO.', // y=76
  '.OCRRBBBBBBBBBBBBBBBBBBRRCO.', // y=77
  '.OCRRBBBBQGGGGGGGGQBBBBRRCO.', // y=78
  '.OCRBBBBGGWWWWWWWWGGBBBBRCO.', // y=79
  'OOCRGQBGGGQQQQQQQQGGGBQGRCOO', // y=80
  'OCRGGQGGGBBBBBBBBBBGGGQGGRCO', // y=81
  'OCQGGQQGGGGGGGGGGGGGGQQGGQCO', // y=82
  'OCWGGGGGGGGWWWWWWGGGGGGGGWCO', // y=83
  '.OGGQQQQGGCCCCCCCCGGQQQQGGO.', // y=84
  '.OQQ...ORRRRRRRRRRRRO...QQO.', // y=85
  '..O....ORRRCCCCCCCRRO....O..', // y=86
  '.......OOOOOOOOOOOOOO.......', // y=87
];

// Compact sitting court skirt y=71..79
const SKIRT_SIT_ROWS = [
  '...OBBBBBBBBBBBBBBBBBBBBBO..', // y=71
  '...OBLBBBBBBBBBBBBBBBBBLBO..', // y=72
  '..OOBLLBBBBBBBBBBBBBBLLBOO..', // y=73
  '..OCBBBBQGBBBBBBBBGQBBBBCO..', // y=74
  '..OCRBBGGWGBBBBBBGWGGGBBRCO.', // y=75
  '.OOCRGGGGGGGGWWGGGGGGGGRCOO.', // y=76
  '.OCQQGGQQGGGGGGGGGGQQGGQQCO.', // y=77
  '.OOWWQQGGGRRRRRRRRGGGQQWWOO.', // y=78
  '..OOOOOOOOOOOOOOOOOOOOOOOO..', // y=79
];

export function drawThuongQuanTop(
  b: PixelWriter,
  by: number,
  isBack: boolean,
  lShoulderX: number,
  rShoulderX: number,
  shoulderY: number,
  leftHandX: number,
  leftHandY: number,
  rightHandX: number,
  rightHandY: number
): void {
  // Wide articulated magistrate sleeves with crimson trim and gold embroidered cuffs
  const lxWrist = lShoulderX + (leftHandX - lShoulderX) * 0.78;
  const lyWrist = shoulderY + (leftHandY - shoulderY) * 0.78;
  const rxWrist = rShoulderX + (rightHandX - rShoulderX) * 0.78;
  const ryWrist = shoulderY + (rightHandY - shoulderY) * 0.78;

  const lxGold = lShoulderX + (leftHandX - lShoulderX) * 0.67;
  const lyGold = shoulderY + (leftHandY - shoulderY) * 0.67;
  const rxGold = rShoulderX + (rightHandX - rShoulderX) * 0.67;
  const ryGold = shoulderY + (rightHandY - shoulderY) * 0.67;

  const lxSleeve = lShoulderX + (leftHandX - lShoulderX) * 0.60;
  const lySleeve = shoulderY + (leftHandY - shoulderY) * 0.60;
  const rxSleeve = rShoulderX + (rightHandX - rShoulderX) * 0.60;
  const rySleeve = shoulderY + (rightHandY - shoulderY) * 0.60;

  // Outline & crimson inner lining at sleeve mouth
  b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 4.1, OUTLINE);
  b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 4.1, OUTLINE);
  b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 3.1, '#991B1B');
  b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 3.1, '#991B1B');
  b.fillCircle(lxWrist, lyWrist, 2.5, '#DC2626');
  b.fillCircle(rxWrist, ryWrist, 2.5, '#DC2626');

  // Gold embroidered cuff bands
  b.fillCapsule(lShoulderX, shoulderY, lxGold, lyGold, 3.3, '#D97706');
  b.fillCapsule(rShoulderX, shoulderY, rxGold, ryGold, 3.3, '#D97706');
  const lgx = Math.round(lxGold);
  const lgy = Math.round(lyGold);
  const rgx = Math.round(rxGold);
  const rgy = Math.round(ryGold);
  b.rect(lgx - 2, lgy, 5, 1, '#FACC15');
  b.px(lgx, lgy - 1, '#FEF08A');
  b.rect(rgx - 2, rgy, 5, 1, '#FACC15');
  b.px(rgx, rgy - 1, '#FEF08A');

  // Deep royal cobalt robe upper sleeves + crisp shoulder ridge highlight
  b.fillCapsule(lShoulderX, shoulderY, lxSleeve, lySleeve, 3.3, '#112257');
  b.fillCapsule(rShoulderX, shoulderY, rxSleeve, rySleeve, 3.3, '#112257');
  b.fillCapsule(lShoulderX, shoulderY - 0.2, lxSleeve + 0.2, lySleeve - 0.2, 2.7, '#1E3A8A');
  b.fillCapsule(rShoulderX, shoulderY - 0.2, rxSleeve - 0.2, rySleeve - 0.2, 2.7, '#1E3A8A');
  b.fillCapsule(lShoulderX - 0.4, shoulderY - 0.6, lxSleeve - 0.2, lySleeve - 0.6, 1.2, '#4D7AE8');
  b.fillCapsule(rShoulderX + 0.4, shoulderY - 0.6, rxSleeve + 0.2, rySleeve - 0.6, 1.2, '#4D7AE8');

  // Court torso robe
  b.bitmap(36, 51 + by, isBack ? ROBE_BACK_ROWS : ROBE_FRONT_ROWS, ROBE_PALETTE);
}

export function drawThuongQuanBottomSkirt(
  b: PixelWriter,
  by: number,
  isBack: boolean,
  isSit: boolean
): void {
  const rows = isSit ? SKIRT_SIT_ROWS : isBack ? SKIRT_BACK_ROWS : SKIRT_FRONT_ROWS;
  b.bitmap(34, 71 + by, rows, ROBE_PALETTE);
}

export function drawThuongQuanBoots(
  b: PixelWriter,
  sxL: number,
  sxR: number,
  lLegBottom: number,
  rLegBottom: number,
  isBack: boolean
): void {
  for (const [sx, legB] of [
    [sxL, lLegBottom],
    [sxR, rLegBottom],
  ] as const) {
    // Tall obsidian official court boots with subtle gold piping & crisp black soles
    b.rect(sx, legB - 5, 7, 4, OUTLINE);
    b.rect(sx + 1, legB - 5, 5, 1, '#D97706');
    b.px(sx + 3, legB - 5, '#FACC15');
    b.rect(sx + 1, legB - 4, 5, 3, '#181C26');
    b.rect(sx + 2, legB - 3, 3, 1, isBack ? '#2B3142' : '#3C4459');
    if (!isBack) {
      b.px(sx + 2, legB - 3, '#64748B');
    }
    b.rect(sx, legB - 1, 7, 1, '#090B10');
  }
}
