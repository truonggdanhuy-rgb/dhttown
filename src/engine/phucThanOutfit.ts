import { SHEET_HAIR_SPRITES } from '../data/hairSprites';
import { AvatarConfig } from '../types/avatar';
import { PixelWriter } from './thuongQuanOutfit';

const OUTLINE = '#1B120E';

export function isPhucThanFullSetEquipped(config: AvatarConfig): boolean {
  return (
    config.setId === 'phuc_than' &&
    config.hairStyle === 'phuc_than_hair'
  );
}

function mirrorRow(half: string): string {
  return half + half.split('').reverse().join('');
}

// ============================================================================
// 1. MÃO SONG TIỀN PHÂN TẦNG + TÓC ĐEN CỔ TRANG + RÂU ĐEN CHE MIỆNG (PHẦN TÓC)
// ============================================================================

const HAT_PALETTE: Record<string, string> = {
  O: '#1B120E', // crisp dark outline
  D: '#7F1D1D', // deepest crimson tier shade
  C: '#991B1B', // rich crimson crown shadow
  R: '#DC2626', // vibrant imperial crimson lacquer
  L: '#EF4444', // bright crimson highlight
  P: '#FCA5A5', // glossy crest sheen
  Q: '#92400E', // antique gold shadow
  A: '#D97706', // rich warm gold midtone
  G: '#FACC15', // bright imperial gold
  W: '#FEF08A', // luminous gold glint
  U: '#FFFFFF', // pearl & ruby specular
  J: '#E11D48', // center ruby gem
  V: '#9F1239', // deep ruby facet
  // Jet-black God of Wealth hair & beard
  K: '#090B10', // obsidian hair/beard outline
  X: '#131722', // deep raven black
  B: '#1E2433', // rich glossy black body
  M: '#2E374D', // silky charcoal-black highlight
  N: '#47546E', // soft glossy strand sheen
};

// Half-width = 36px -> full width = 72px (ox = 12 -> x = 12..83, center x = 47.5/48)
// Covers upper half of forehead (down to y=23, eyes sit at y=30..37)
// Includes: large top gold pearl finial, 3 layered red/gold crown tiers, twin square-holed coins, and jet-black hair framing.
const HAT_FRONT_HALF = [
  '..................................OO', // y=-9 (top gold pearl finial)
  '.................................OGW', // y=-8
  '................................OAGU', // y=-7
  '................................OAGW', // y=-6
  '.................................QGG', // y=-5
  '...............................OOAQQ', // y=-4
  '.............................OOCRRRR', // y=-3 (tier 1: tall rounded imperial dome)
  '............................OCRRRRLL', // y=-2
  '...........................ORRRRRRPL', // y=-1
  '...........................ORRRRRRPL', // y=0
  '..........................OCRRRRRRLL', // y=1
  '..........................OCCRRRRRRR', // y=2
  '..........................ODDCCCCCRR', // y=3
  '..........................OQQGGGGGGQ', // y=4  (tier 1 golden ridge collar)
  '........................OOOGGWWWWGGG', // y=5
  '......................OOCRRRRRQQGGGG', // y=6  (tier 2: wider crimson brocade crown)
  '.....................OCRRRRRRLLRRRRR', // y=7
  '....................OCRRRRRRRPLRRRRR', // y=8
  '....................ORRRRRRRRRRRRRRR', // y=9
  '....................OCCRRRRRRRRRRRRR', // y=10
  '...................OOQQGGGGGGGGGGGGG', // y=11 (tier 2 golden filigree piping)
  '..................OOGWWWWWWWWGGGGGGG', // y=12
  '.....OOOOOO......OCRRRRRRRRRRRRRRRRR', // y=13 (tier 3: wide royal base + coin flaps)
  '...OOGGGGGGOO...OCRRRRRRRRLLLLRRRRRR', // y=14
  '..OGGWWAAWWGGO..ORRRRRRRRRRRRRRRRRRR', // y=15
  '.OGGWQAOOAQWGGOOOQQQQQQQQGGGGGGGGGGG', // y=16 (wide embossed gold diadem down to y=23!)
  '.OGGAO....OAGGGGAAAGGGGGGGGGWWGGGGJV', // y=17 (faceted center ruby gem in gold bezel)
  'OGGWQ......QWGGOOGGGGGWWGGGGGGWWGGUJ', // y=18
  'OGWGQ......QGWGOGGGWWGGGGGGGQQGGGGJJ', // y=19
  'OGWAO......OAWGOOGGGGGGGGGGGQQGGGGJV', // y=20
  'OGGQA......AQGGOGGQQQGGGGGGGWWGGGGQQ', // y=21
  '.OGGQAOOOOAQGGOOQQQQQQQGGGGGGGGGGGQQ', // y=22 (lower rim sits halfway down forehead!)
  '.OOGGGGGGGGGGOO.....................', // y=23 (bottom rim of twin gold coin flaps)
  '..OOGGGGGGGGOO......................', // y=24
  '....OOOOOOOO........................', // y=25
];

// Back view: wide tiered hat back sitting cleanly over rounded black hair
const HAT_BACK_HALF = [
  '..................................OO', // y=-9
  '.................................OGW', // y=-8
  '................................OAGU', // y=-7
  '................................OAGW', // y=-6
  '.................................QGG', // y=-5
  '...............................OOAQQ', // y=-4
  '.............................OOCRRRR', // y=-3
  '............................OCRRRRLL', // y=-2
  '...........................ORRRRRRPL', // y=-1
  '...........................ORRRRRRPL', // y=0
  '..........................OCRRRRRRLL', // y=1
  '..........................OCCRRRRRRR', // y=2
  '..........................ODDCCCCCRR', // y=3
  '..........................OQQGGGGGGQ', // y=4
  '........................OOOGGWWWWGGG', // y=5
  '......................OOCRRRRRQQGGGG', // y=6
  '.....................OCRRRRRRLLRRRRR', // y=7
  '....................OCRRRRRRRPLRRRRR', // y=8
  '....................ORRRRRRRRRRRRRRR', // y=9
  '....................OCCRRRRRRRRRRRRR', // y=10
  '...................OOQQGGGGGGGGGGGGG', // y=11
  '..................OOGWWWWWWWWGGGGGGG', // y=12
  '.....OOOOOO......OCRRRRRRRRRRRRRRRRR', // y=13
  '...OOGGGGGGOO...OCRRRRRRRRLLLLRRRRRR', // y=14
  '..OGGWWAAWWGGO..ORRRRRRRRRRRRRRRRRRR', // y=15
  '.OGGWQAOOAQWGGOOOQQQQQQQQGGGGGGGGGGG', // y=16
  '.OGGAO....OAGGGGAAGGGGGGGGGGGGQQGGGG', // y=17
  'OGGWQ......QWGGOOGGGGQQQQGGGGGGGGGGG', // y=18
  'OGWGQ......QGWGOGGGGGGGGGGGGGGGWWGGG', // y=19
  'OGWAO......OAWGOOGGGGGGGGGGGGGGGGGGG', // y=20
  'OGGQA......AQGGOGGQQQGGGGGGGGGGGGQQQ', // y=21
  '.OGGQAOOOOAQGGOOQQQQQQGGGGGGGGGGQQQQ', // y=22
  '.OOGGGGGGGGGGOO.....................', // y=23
  '..OOGGGGGGGGOO......................', // y=24
  '....OOOOOOOO........................', // y=25
];

// Lush majestic jet-black mustache & long God of Wealth beard covering the mouth completely!
// Half-width = 18px -> ox = 30 -> x = 30..65, y = 39..61
// Leaves eyes (y=30..37) 100% clear while completely covering the mouth (y=41..44) & flowing gracefully over chest collar!
const BEARD_FRONT_HALF = [
  '.............KKKKK', // y=39 (upper mustache bridge right above mouth, below eyes)
  '.....KKKKKKKXXBBBM', // y=40 (sweeping black mustache wings across lower cheeks)
  '...KKXXBBBBMMBBBBM', // y=41
  '..KXBBBBMMNNNNMMBB', // y=42
  '.KXBBBMMBBBBBBBBBB', // y=43
  '.KXBBBBBBBBBBMMBBB', // y=44
  '.KXXBBBBBBBXBBBBBB', // y=45 (full lush flowing lower beard tufts)
  '..KKXXBBBBBXBBBBMM', // y=46
  '....KKXBBBBXBBBBBB', // y=47
  '....OKXBBBBXBBBBBB', // y=48
  '....OKXXBBBXBBBBBM', // y=49
  '.....OKXBBBXBBBBBB', // y=50
  '.....OKXBBBXBBBBBM', // y=51
  '.....OKXXBBXXBBBBM', // y=52
  '......OKXBBBXBBBBB', // y=53
  '......OKXXBBXBBBBB', // y=54
  '.......OKKBBXBBBBB', // y=55
  '........OKKXXBBBBM', // y=56
  '.........OKKKXBBBB', // y=57
  '............OKXBBB', // y=58
  '.............OKXBB', // y=59
  '..............OKXK', // y=60
  '...............OKK', // y=61
];

const BLACK_HAIR_PALETTE: Record<string, string> = {
  K: '#090B10', // obsidian hair outline matching beard
  S: '#0F131C', // deep raven shadow
  M: '#161B26', // mid raven black
  B: '#1E2433', // rich glossy black body matching beard
  H: '#333D54', // subtle charcoal highlight
};

const BASE_MOP_SPRITE = SHEET_HAIR_SPRITES.m_fluffy_mop;
// Trim upper crown rows hidden inside the Mão so hair only emerges cleanly beneath the gold diadem (y >= 16)
const PHUC_THAN_HAIR_FRONT_ROWS = BASE_MOP_SPRITE.front.rows.slice(16);
const PHUC_THAN_HAIR_BACK_ROWS = BASE_MOP_SPRITE.back.rows.slice(13);

const HAT_FRONT_ROWS = HAT_FRONT_HALF.map(mirrorRow);
const HAT_BACK_ROWS = HAT_BACK_HALF.map(mirrorRow);
const BEARD_FRONT_ROWS = BEARD_FRONT_HALF.map(mirrorRow);

export function drawPhucThanHairBehind(
  b: PixelWriter,
  hy: number,
  isBack: boolean
): void {
  if (isBack) return;
  const behind = BASE_MOP_SPRITE.frontBehind;
  if (behind && behind.rows.length > 0) {
    b.bitmap(behind.ox, behind.oy + hy, behind.rows, BLACK_HAIR_PALETTE);
  }
}

export function drawPhucThanHair(
  b: PixelWriter,
  hy: number,
  isBack: boolean
): void {
  if (isBack) {
    b.bitmap(
      BASE_MOP_SPRITE.back.ox,
      16 + hy,
      PHUC_THAN_HAIR_BACK_ROWS,
      BLACK_HAIR_PALETTE
    );
    b.bitmap(12, -9 + hy, HAT_BACK_ROWS, HAT_PALETTE);
    return;
  }

  b.bitmap(
    BASE_MOP_SPRITE.front.ox,
    16 + hy,
    PHUC_THAN_HAIR_FRONT_ROWS,
    BLACK_HAIR_PALETTE
  );
  b.bitmap(12, -9 + hy, HAT_FRONT_ROWS, HAT_PALETTE);
  b.bitmap(30, 39 + hy, BEARD_FRONT_ROWS, HAT_PALETTE);
}

// ============================================================================
// 2. DẢI YẾM NGỌC BÍCH LIỀN MẠCH, MỀM MẠI, DÀY ĐẶN (NHƯ ẢNH MẪU)
// ============================================================================

const RIBBON_PALETTE: Record<string, string> = {
  O: '#064E3B', // crisp emerald silk outline
  D: '#047857', // deep jade fold shadow
  T: '#10B981', // vibrant jade-emerald body
  L: '#34D399', // luminous seafoam sheen
  H: '#A7F3D0', // bright silk highlight edge
  G: '#FACC15', // subtle golden silk tassel tip
};

// Symmetrical half-width = 46px -> full width = 92px (ox = 2 -> x = 2..93), y = 24..74
// Continuous, thick (7-10px solid width!), flowing S-curve celestial scarf arching behind coin wings,
// curving smoothly along torso sides with zero gaps, and billowing gracefully outward to curled tips.
const RIBBON_BEHIND_HALF = [
  '.............OOOOOOOOOOO......................', // y=24 (thick sweeping upper arch behind hat wings)
  '...........OOHHLLLLLTTTTDDO...................', // y=25
  '.........OOHLLTTTTTTTTTTDDDDO.................', // y=26
  '........OHHLTTTTDDDDTTTTTTTDDDO...............', // y=27
  '.......OHLLTTTDDDOOODTTTTTTTTDDO..............', // y=28
  '......OHLTTTDDDO....OODTTTTTTTTDO.............', // y=29
  '.....OHLTTTDDDO.......ODTTTTTTTTDO............', // y=30
  '.....OLTTTTDDO.........ODTTTTTTTTDO...........', // y=31
  '....OHLTTTTDO...........ODTTTTTTTTDO..........', // y=32
  '....OLTTTTDDO............ODTTTTTTTTDO.........', // y=33
  '....OLTTTTDO..............ODTTTTTTTDO.........', // y=34
  '....OLTTTTDO...............ODTTTTTTDO.........', // y=35
  '....OHTTTTDO................ODTTTTTDO.........', // y=36
  '.....OLTTTDO.................ODTTTTDO.........', // y=37
  '.....OLTTTDO..................ODTTTDO.........', // y=38
  '.....OHTTTDDO..................ODTTDO.........', // y=39
  '......OLTTTDO...................ODTDO.........', // y=40
  '......OHTTTDDO...................ODDO.........', // y=41
  '.......OLTTTTDO...................OOO.........', // y=42
  '.......OHTTTTTDO..............................', // y=43
  '........OLTTTTTDO.............................', // y=44
  '........OHTTTTTTDO............................', // y=45
  '.........OLTTTTTTDO...........................', // y=46
  '.........OHTTTTTTTDO..........................', // y=47
  '..........OLTTTTTTTDO.........................', // y=48
  '..........OHTTTTTTTTDO........................', // y=49
  '...........OLTTTTTTTTDO.......................', // y=50
  '...........OHTTTTTTTTTDO......................', // y=51
  '............OLTTTTTTTTTDO.....................', // y=52
  '............OHTTTTTTTTTTDO....................', // y=53
  '............OOTTTTTTTTTTTDO...................', // y=54
  '........OOOOOOOHLTTTTTTTTTDO..................', // y=55 (thick unbroken wave curving outward!)
  '.....OOOHHLLLLLLTTTTTTTTTTDO..................', // y=56
  '...OOHHLLLTTTTTTTTTTDDDDTTDO..................', // y=57
  '..OOHLLTTTTTTTDDDDDOOODTTTDO..................', // y=58
  '.OHLTTTTTTTDDDOOO....ODTTTDO..................', // y=59
  'OHLTTTTTTDDOO.........ODTTDO..................', // y=60
  'OLTTTTTDDDO............ODTDO..................', // y=61
  'OLTTTTDDO...............ODDO..................', // y=62
  'OLTTTDO..................OOO..................', // y=63
  'OHTTTDO.......................................', // y=64
  'OLTTTDO.......................................', // y=65
  'OLTTDO........................................', // y=66
  '.OHTDDO.......................................', // y=67
  '.OOTTDO.......................................', // y=68
  '..OGTTDO......................................', // y=69
  '...OGGDO......................................', // y=70
  '....OOO.......................................', // y=71
];

const RIBBON_BEHIND_ROWS = RIBBON_BEHIND_HALF.map(mirrorRow);

export function drawPhucThanRibbonsBehind(
  b: PixelWriter,
  by: number,
  _isBack: boolean
): void {
  b.bitmap(2, 24 + by, RIBBON_BEHIND_ROWS, RIBBON_PALETTE);
}

// ============================================================================
// 3. BÀO ĐỎ PHÚC THẦN & VẠT BÀO SỌC VÀNG ĐỎ (PIXEL FULL HD, LIỀN VAI)
// ============================================================================

const ROBE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  D: '#7F1D1D', // deepest crimson fold
  C: '#991B1B', // rich crimson shadow
  R: '#DC2626', // vibrant imperial scarlet
  L: '#EF4444', // bright crimson highlight
  Q: '#B45309', // antique gold shade
  G: '#FACC15', // bright imperial gold
  W: '#FEF08A', // luminous gold glint
  J: '#E11D48', // ruby clasp gem
};

// Front torso y=51..70 (ox=36 -> x=36..59, width 24)
// Notice shoulders x=37..58 do NOT place harsh vertical black 'O' lines cutting off the crimson sleeves!
const ROBE_FRONT_ROWS = [
  '.....OOQQGGGGGGQQOO.....', // y=51 (imperial gold collar)
  '....OQGGGGWWWWGGGGQO....', // y=52
  '...ORRGQGGGGGGGGQGRRO...', // y=53 (seamless crimson shoulder attachment)
  '..RRRRGGQQGGGGQQGGRRRR..', // y=54
  '..LRRRRGQQGGGGQQGRRRRL..', // y=55 (golden chest Phúc medallion)
  '..LRRRRGGWWWWWWGGRRRRL..', // y=56
  '..RRRRRGGWGGGGWGGRRRRR..', // y=57
  '..RRRRRQQGGGGGGQQRRRRR..', // y=58
  '..RRRRRRQQQQQQQQRRRRRR..', // y=59
  '..RRRRRLRRRRRRRRLRRRRR..', // y=60
  '..RRRRRRRRRRRRRRRRRRRR..', // y=61
  '..OCCRRRLLLLLLLLRRRCCO..', // y=62
  '..ODCCRRRRRRRRRRRRCCDO..', // y=63
  '..OQQQQQQQQQQQQQQQQQQO..', // y=64 (wide imperial golden belt!)
  '..OGGGGGGGGGGGGGGGGGGO..', // y=65
  '..OGGWWGGRRJJRRGGWWGGO..', // y=66 (ruby-gold belt clasp)
  '..OGGGGGGGWWWWGGGGGGGO..', // y=67
  '..OQQQQQQQQQQQQQQQQQQO..', // y=68
  '..OCRRRRRQQGGQQRRRRRCO..', // y=69
  '..ODRRRRRGGGGGGDRRRRDO..', // y=70
];

const ROBE_BACK_ROWS = [
  '.....OOQQGGGGGGQQOO.....', // y=51
  '....OQGGGGGGGGGGGGQO....', // y=52
  '...ORRRRRQQGGQQRRRRRO...', // y=53
  '..RRRRRRRGWWWWGRRRRRRR..', // y=54
  '..LRRRRRGGGGGGGGRRRRRL..', // y=55
  '..LRRRRRGWWGGWWGRRRRRL..', // y=56
  '..RRRRRRGGGGGGGGRRRRRR..', // y=57
  '..RRRRRRQQGGGGQQRRRRRR..', // y=58
  '..RRRRRRRRRRRRRRRRRRRR..', // y=59
  '..RRRRRLRRRRRRRRLRRRRR..', // y=60
  '..RRRRRRRRRRRRRRRRRRRR..', // y=61
  '..OCCRRRRRRRRRRRRRRCCO..', // y=62
  '..ODCCRRRRRRRRRRRRCCDO..', // y=63
  '..OQQQQQQQQQQQQQQQQQQO..', // y=64
  '..OGGGGGGGGGGGGGGGGGGO..', // y=65
  '..OGGWWGGGGGGGGGGWWGGO..', // y=66
  '..OGGGGGGGGGGGGGGGGGGO..', // y=67
  '..OQQQQQQQQQQQQQQQQQQO..', // y=68
  '..OCRRRRRRRRRRRRRRRRCO..', // y=69
  '..ODRRRRRRRRRRRRRRRRDO..', // y=70
];

// Clean, royal vertical crimson-and-gold striped lower court robe (ox=34 -> x=34..61, width 28, y=71..87)
const SKIRT_FRONT_ROWS = [
  '...ORRRRRQQGGGGQQRRRRRO...', // y=71
  '...ORRRRCQGGWWGGQCRRRRO...', // y=72
  '..OORLRRCQGGGGGGQCRRLROO..', // y=73
  '..OCRLRRCQGGWWGGQCRRLRCO..', // y=74
  '..OCRRRRCQGGGGGGQCRRRRCO..', // y=75
  '.OOCRGQRCQGGWWGGQCRQGRCOO.', // y=76
  '.OCRGWQRCQGGGGGGQCRQWGRCO.', // y=77
  '.OCRGWQRCQGGWWGGQCRQWGRCO.', // y=78
  '.OCRGGQRCQGGGGGGQCRQGGRCO.', // y=79
  'OOCRGGQRCQGGWWGGQCRQGGRCOO', // y=80
  'OCRGWQGRCQGGGGGGQCRGQWGRCO', // y=81
  'OCRGWQGRCQGGWWGGQCRGQWGRCO', // y=82
  'OCQQQQQQQQQQQQQQQQQQQQQQCO', // y=83 (solid golden hem band)
  '.OGGGGGGGGGGGGGGGGGGGGGGO.', // y=84
  '.OQQWGGGGGGGGGGGGGGGGWQQO.', // y=85
  '..OQQQQQQQQQQQQQQQQQQQQO..', // y=86
  '...OOOOOOOOOOOOOOOOOOOO...', // y=87
];

const SKIRT_BACK_ROWS = [
  '...ORRRRRRRRRRRRRRRRRRO...', // y=71
  '...ORRRRCGGGGGGGGCRRRRO...', // y=72
  '..OORLRRCRRRRRRRRCRRLROO..', // y=73
  '..OCRRRRCRRRRRRRRCRRRRCO..', // y=74
  '..OCRRRRCRRRRRRRRCRRRRCO..', // y=75
  '.OOCRGGQCRRRRRRRRCQGGRCOO.', // y=76
  '.OCRGWQRRRRRRRRRRRRQWGRCO.', // y=77
  '.OCRGWQRRRRRRRRRRRRQWGRCO.', // y=78
  '.OCRGGQRRRRRRRRRRRRQGGRCO.', // y=79
  'OOCRGGQRRRRRRRRRRRRQGGRCOO', // y=80
  'OCRGGQRRRRRRRRRRRRRRQGGRCO', // y=81
  'OCRGGQRRRRRRRRRRRRRRQGGRCO', // y=82
  'OCQQQQQQQQQQQQQQQQQQQQQQCO', // y=83
  '.OGGGGGGGGGGGGGGGGGGGGGGO.', // y=84
  '.OQQWGGGGGGGGGGGGGGGGWQQO.', // y=85
  '..OQQQQQQQQQQQQQQQQQQQQO..', // y=86
  '...OOOOOOOOOOOOOOOOOOOO...', // y=87
];

const SKIRT_SIT_ROWS = [
  '...ORRRRRQQGGGGQQRRRRRO...', // y=71
  '...ORRRRCQGGWWGGQCRRRRO...', // y=72
  '..OORLRRCQGGGGGGQCRRLROO..', // y=73
  '..OCRGQRCQGGWWGGQCRQGRCO..', // y=74
  '..OCRGWRCQGGGGGGQCRWGRCO..', // y=75
  '.OOCRGGQCQGGWWGGQCQGGRCOO.', // y=76
  '.OCQQQQQQQQQQQQQQQQQQQQCO.', // y=77
  '.OOGGGGGGGGGGGGGGGGGGGGO..', // y=78
  '..OOOOOOOOOOOOOOOOOOOOOO..', // y=79
];

export function drawPhucThanTop(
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
  // Wide crimson-and-gold imperial sleeves
  const lxWrist = lShoulderX + (leftHandX - lShoulderX) * 0.78;
  const lyWrist = shoulderY + (leftHandY - shoulderY) * 0.78;
  const rxWrist = rShoulderX + (rightHandX - rShoulderX) * 0.78;
  const ryWrist = shoulderY + (rightHandY - shoulderY) * 0.78;

  const lxGold = lShoulderX + (leftHandX - lShoulderX) * 0.69;
  const lyGold = shoulderY + (leftHandY - shoulderY) * 0.69;
  const rxGold = rShoulderX + (rightHandX - rShoulderX) * 0.69;
  const ryGold = shoulderY + (rightHandY - shoulderY) * 0.69;

  const lxSleeve = lShoulderX + (leftHandX - lShoulderX) * 0.60;
  const lySleeve = shoulderY + (leftHandY - shoulderY) * 0.60;
  const rxSleeve = rShoulderX + (rightHandX - rShoulderX) * 0.60;
  const rySleeve = shoulderY + (rightHandY - shoulderY) * 0.60;

  // Outline & plush gold sleeve mouths
  b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 4.1, OUTLINE);
  b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 4.1, OUTLINE);
  b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 3.1, '#B45309');
  b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 3.1, '#B45309');
  b.fillCircle(lxWrist, lyWrist, 2.5, '#FACC15');
  b.fillCircle(rxWrist, ryWrist, 2.5, '#FACC15');

  // Gold embroidered cuff band
  b.fillCapsule(lShoulderX, shoulderY, lxGold, lyGold, 3.3, '#FACC15');
  b.fillCapsule(rShoulderX, shoulderY, rxGold, ryGold, 3.3, '#FACC15');
  const lgx = Math.round(lxGold);
  const lgy = Math.round(lyGold);
  const rgx = Math.round(rxGold);
  const rgy = Math.round(ryGold);
  b.rect(lgx - 2, lgy, 5, 1, '#FEF08A');
  b.rect(rgx - 2, rgy, 5, 1, '#FEF08A');

  // Imperial crimson sleeves + bright highlight
  b.fillCapsule(lShoulderX, shoulderY, lxSleeve, lySleeve, 3.3, '#991B1B');
  b.fillCapsule(rShoulderX, shoulderY, rxSleeve, rySleeve, 3.3, '#991B1B');
  b.fillCapsule(lShoulderX, shoulderY - 0.2, lxSleeve + 0.2, lySleeve - 0.2, 2.7, '#DC2626');
  b.fillCapsule(rShoulderX, shoulderY - 0.2, rxSleeve - 0.2, rySleeve - 0.2, 2.7, '#DC2626');
  b.fillCapsule(lShoulderX - 0.4, shoulderY - 0.6, lxSleeve - 0.2, lySleeve - 0.6, 1.2, '#EF4444');
  b.fillCapsule(rShoulderX + 0.4, shoulderY - 0.6, rxSleeve + 0.2, rySleeve - 0.6, 1.2, '#EF4444');

  // Torso robe drawn smoothly over shoulder joins
  b.bitmap(36, 51 + by, isBack ? ROBE_BACK_ROWS : ROBE_FRONT_ROWS, ROBE_PALETTE);
}

export function drawPhucThanBottomSkirt(
  b: PixelWriter,
  by: number,
  isBack: boolean,
  isSit: boolean
): void {
  const rows = isSit ? SKIRT_SIT_ROWS : isBack ? SKIRT_BACK_ROWS : SKIRT_FRONT_ROWS;
  b.bitmap(34, 71 + by, rows, ROBE_PALETTE);
}

export function drawPhucThanBoots(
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
    b.rect(sx, legB - 5, 7, 4, OUTLINE);
    b.rect(sx + 1, legB - 5, 5, 1, '#FACC15');
    b.px(sx + 3, legB - 5, '#FEF08A');
    b.rect(sx + 1, legB - 4, 5, 3, '#991B1B');
    b.rect(sx + 2, legB - 3, 3, 1, isBack ? '#B91C1C' : '#EF4444');
    if (!isBack) {
      b.px(sx + 2, legB - 3, '#FEF08A');
    }
    b.rect(sx, legB - 1, 7, 1, '#1B120E');
  }
}
