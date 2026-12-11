import { THO_DAN_HAIR_SPRITES } from '../data/thoDanHairSprites';
import { PixelWriter } from './thuongQuanOutfit';

const OUTLINE = '#1B120E';

// ============================================================================
// OUTFIT PALETTE MATCHING THE THỔ DÂN ARTWORK 100%
// ============================================================================

const OUTFIT_PALETTE: Record<string, string> = {
  O: OUTLINE,
  X: '#482820', // dark belt / seam shadow
  Z: '#6E462C', // dark walnut leather belt & boots
  U: '#8B5B3B', // belt highlight
  N: '#9E6330', // warm darker camel capelet top
  K: '#865024', // camel fold shadow
  S: '#A86830', // suede shadow
  C: '#C88840', // signature camel suede body
  H: '#DC9D54', // warm suede highlight
  R: '#B83820', // tribal crimson triangle
  D: '#8C2412', // crimson shade
  G: '#F8C830', // marigold gold zigzag & brooch
  W: '#FEF08A', // bright gold highlight
  A: '#D97706', // amber gold shade
  E: '#F8E0C0', // cream-ivory fringe
  P: '#D9AF84', // fringe shadow / stripe
  T: '#2DD4BF', // turquoise bead
  B: '#0891B2', // turquoise bead shadow
  F: '#FFF6EA', // white feather charm
};

function mirrorRow(half: string): string {
  return half + half.split('').reverse().join('');
}

// ============================================================================
// 1 & 2. TÓC THỔ DÂN NAM & NỮ (CẮT TỪ ẢNH GỐC PIXEL HD + TÁCH LỚP CHỐNG LỖI ĐỘNG TÁC)
// ============================================================================

export function drawThoDanHairBehind(
  b: PixelWriter,
  hy: number,
  isBack: boolean,
  isFemale: boolean
): void {
  if (isBack) return;
  const sp =
    THO_DAN_HAIR_SPRITES[
      isFemale ? 'tho_dan_hair_female' : 'tho_dan_hair_male'
    ].frontBehind;
  b.bitmap(sp.ox, sp.oy + hy, sp.rows, sp.palette);
}

export function drawThoDanHair(
  b: PixelWriter,
  hy: number,
  isBack: boolean,
  isFemale: boolean
): void {
  const pair =
    THO_DAN_HAIR_SPRITES[
      isFemale ? 'tho_dan_hair_female' : 'tho_dan_hair_male'
    ];
  const sp = isBack ? pair.back : pair.front;
  b.bitmap(sp.ox, sp.oy + hy, sp.rows, sp.palette);
}

// ============================================================================
// 3. ÁO THỔ DÂN NAM & NỮ (ÁO CHOÀNG VAI TUA RUA KEM + THẮT LƯNG + LÔNG VŨ HÔNG)
// Width: 26px (ox = 35 -> x = 35..60, y = 51..72)
// ============================================================================

const TUNIC_FRONT_FEMALE_HALF = [
  '.......OOONNN', // y=51 (camel capelet collar + sunburst brooch!)
  '.....OONNNGWW', // y=52
  '....ONNNNGWRR', // y=53
  '..OORRRGGGWRD', // y=54 (crimson & marigold tribal zigzag band)
  '.OORRRRGGGGRG', // y=55
  '.OORRRGGGGGGN', // y=56
  'OOEPPEPEPEPEP', // y=57 (lush cream-ivory fringed capelet hem!)
  'OOEEEEEEEEEEE', // y=58
  '.OOPEPEPEPEPE', // y=59
  '..OCCCCCCCCCC', // y=60 (camel suede bodice — matches PASS 4 side outline at x=37 & 58!)
  '..OCCCCCCCCCC', // y=61
  '..OCCHHHHCCCC', // y=62
  '..OCCCCCCCCCC', // y=63
  '..OXXXXXXXXXX', // y=64 (dark walnut leather belt)
  '..OZZUUUUZZZZ', // y=65
  '..OZZZZZZZZZZ', // y=66
  '..OXXXXXXXXXX', // y=67
  '..OCCCCCCCCCC', // y=68 (bodice lower seam)
];

const TUNIC_FRONT_MALE_HALF = [
  '.......OOONNN', // y=51
  '.....OONNNGWW', // y=52
  '....ONNNNGWRR', // y=53
  '..OORRRGGGWRD', // y=54
  '.OORRRRGGGGRG', // y=55
  '.OORRRGGGGGGN', // y=56
  'OOEPPEPEPEPEP', // y=57
  'OOEEEEEEEEEEE', // y=58
  '.OOPEPEPEPEPE', // y=59
  '..OCCCCCCCCCC', // y=60
  '..OCCCCCCCCCC', // y=61
  '..OCCHHHHCCCC', // y=62
  '..OCCCCCCCCCC', // y=63
  '..OXXXXXXXXXX', // y=64
  '..OZZUUUUZZZZ', // y=65
  '..OZZZZZZZZZZ', // y=66
  '..OXXXXXXXXXX', // y=67
  '..OCCCCCCCCCC', // y=68
  '..OCCCCCCCCCC', // y=69
  '..OCCHHHHCCCC', // y=70 (relaxed suede tunic hem above trousers)
  '..OSSSSSSSSSS', // y=71
  '..OOOOOOOOOOO', // y=72
];

const TUNIC_BACK_FEMALE_HALF = [
  '.......OOONNN', // y=51
  '.....OONNNNNN', // y=52 (no front brooch on back!)
  '....ONNNNNNNN', // y=53
  '..OORRRGGGGGG', // y=54
  '.OORRRRGGGGRR', // y=55
  '.OORRRGGGGGGN', // y=56
  'OOEPPEPEPEPEP', // y=57
  'OOEEEEEEEEEEE', // y=58
  '.OOPEPEPEPEPE', // y=59
  '..OCCCCCCCCCC', // y=60
  '..OCCCCCCCCCC', // y=61
  '..OCCCCCCCCCC', // y=62
  '..OSSSSSSSSSS', // y=63
  '..OXXXXXXXXXX', // y=64
  '..OZZZZZZZZZZ', // y=65
  '..OZZZZZZZZZZ', // y=66
  '..OXXXXXXXXXX', // y=67
  '..OCCCCCCCCCC', // y=68
];

const TUNIC_BACK_MALE_HALF = [
  ...TUNIC_BACK_FEMALE_HALF,
  '..OCCCCCCCCCC', // y=69
  '..OCCCCCCCCCC', // y=70
  '..OSSSSSSSSSS', // y=71
  '..OOOOOOOOOOO', // y=72
];

const TUNIC_FRONT_FEMALE_ROWS = TUNIC_FRONT_FEMALE_HALF.map(mirrorRow);
const TUNIC_FRONT_MALE_ROWS = TUNIC_FRONT_MALE_HALF.map(mirrorRow);
const TUNIC_BACK_FEMALE_ROWS = TUNIC_BACK_FEMALE_HALF.map(mirrorRow);
const TUNIC_BACK_MALE_ROWS = TUNIC_BACK_MALE_HALF.map(mirrorRow);

// Hanging turquoise bead + white-tan eagle feather charm on right hip (ox=51, y=64..74)
const HIP_CHARM_ROWS = [
  '.OOTBO.', // y=64 (turquoise clasp on belt)
  '.OTBGO.', // y=65
  '.OTBOFO', // y=66 (hanging beads + eagle feather)
  '.OGGOFO', // y=67
  '.OTBOFP', // y=68
  '.OBB.OP', // y=69
  '.OG..OO', // y=70
  '.OO....', // y=71
];

export function drawThoDanTop(
  b: PixelWriter,
  by: number,
  isBack: boolean,
  isFemale: boolean,
  lShoulderX: number,
  rShoulderX: number,
  shoulderY: number,
  leftHandX: number,
  leftHandY: number,
  rightHandX: number,
  rightHandY: number
): void {
  // Articulated camel-suede sleeves with bright marigold-gold cuff bands
  const lxWrist = lShoulderX + (leftHandX - lShoulderX) * 0.78;
  const lyWrist = shoulderY + (leftHandY - shoulderY) * 0.78;
  const rxWrist = rShoulderX + (rightHandX - rShoulderX) * 0.78;
  const ryWrist = shoulderY + (rightHandY - shoulderY) * 0.78;

  const lxGold = lShoulderX + (leftHandX - lShoulderX) * 0.73;
  const lyGold = shoulderY + (leftHandY - shoulderY) * 0.73;
  const rxGold = rShoulderX + (rightHandX - rShoulderX) * 0.73;
  const ryGold = shoulderY + (rightHandY - shoulderY) * 0.73;

  const lxSleeve = lShoulderX + (leftHandX - lShoulderX) * 0.62;
  const lySleeve = shoulderY + (leftHandY - shoulderY) * 0.62;
  const rxSleeve = rShoulderX + (rightHandX - rShoulderX) * 0.62;
  const rySleeve = shoulderY + (rightHandY - shoulderY) * 0.62;

  b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 3.65, OUTLINE);
  b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 3.65, OUTLINE);
  b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 2.75, '#A86830');
  b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 2.75, '#A86830');

  // Gold cuff stripe near wrist
  b.fillCapsule(lShoulderX, shoulderY, lxGold, lyGold, 2.8, '#F8C830');
  b.fillCapsule(rShoulderX, shoulderY, rxGold, ryGold, 2.8, '#F8C830');
  const lgx = Math.round(lxGold);
  const lgy = Math.round(lyGold);
  const rgx = Math.round(rxGold);
  const rgy = Math.round(ryGold);
  b.rect(lgx - 2, lgy, 4, 1, '#FEF08A');
  b.rect(rgx - 2, rgy, 4, 1, '#FEF08A');

  // Camel suede sleeve body & soft upper highlight
  b.fillCapsule(lShoulderX, shoulderY, lxSleeve, lySleeve, 2.8, '#A86830');
  b.fillCapsule(rShoulderX, shoulderY, rxSleeve, rySleeve, 2.8, '#A86830');
  b.fillCapsule(lShoulderX, shoulderY - 0.2, lxSleeve + 0.2, lySleeve - 0.2, 2.25, '#C88840');
  b.fillCapsule(rShoulderX, shoulderY - 0.2, rxSleeve - 0.2, rySleeve - 0.2, 2.25, '#C88840');
  b.fillCapsule(lShoulderX - 0.3, shoulderY - 0.5, lxSleeve - 0.2, lySleeve - 0.5, 1.0, '#DC9D54');
  b.fillCapsule(rShoulderX + 0.3, shoulderY - 0.5, rxSleeve + 0.2, rySleeve - 0.5, 1.0, '#DC9D54');

  const rows = isFemale
    ? isBack
      ? TUNIC_BACK_FEMALE_ROWS
      : TUNIC_FRONT_FEMALE_ROWS
    : isBack
      ? TUNIC_BACK_MALE_ROWS
      : TUNIC_FRONT_MALE_ROWS;
  b.bitmap(35, 51 + by, rows, OUTFIT_PALETTE);
}

export function drawThoDanSideCharmOverlay(
  b: PixelWriter,
  by: number,
  isBack: boolean
): void {
  if (isBack) return;
  b.bitmap(51, 64 + by, HIP_CHARM_ROWS, OUTFIT_PALETTE);
}

// ============================================================================
// 4. VÁY XÒE TUA RUA NỮ & QUẦN + ỦNG DA THỔ DÂN (NAM / NỮ)
// ============================================================================

// Flared A-line camel suede skirt (ox = 31 -> x = 31..64, width 34, y = 68..80)
const SKIRT_STAND_HALF = [
  '......OCCCCCCCCCC', // y=68
  '.....OOCCCCCCCCCC', // y=69
  '.....OCCCCCCCHHCC', // y=70
  '....OOCCHHCCCCCCC', // y=71
  '....OCCCCCCCCCHCC', // y=72
  '...OOCCHCCCCCCCCC', // y=73
  '...OCCCCCCCCCHHCC', // y=74
  '..OOGGGCCCGGGCCCC', // y=75 (golden tribal zigzag motif!)
  '..OCGGGGGGGGGGGGN', // y=76
  '..OGGGCCCGGGCCCGG', // y=77
  '.OOEPPEPEPEPEPEPE', // y=78 (crisp cream-ivory fringed hem!)
  '.OOEEEEEEEEEEEEEE', // y=79
  '..OOPEPEPEPEPEPEP', // y=80
];

const SKIRT_SIT_HALF = [
  '......OCCCCCCCCCC', // y=68
  '.....OOCCCCCCCHCC', // y=69
  '....OOCCHCCCCCCCC', // y=70
  '...OOGGGCCCGGGCCC', // y=71
  '...OCGGGGGGGGGGGN', // y=72
  '..OOGGGCCCGGGCCCG', // y=73
  '..OEPPEPEPEPEPEPE', // y=74
  '..OEEEEEEEEEEEEEE', // y=75
  '...OOPEPEPEPEPEPE', // y=76
];

const SKIRT_STAND_ROWS = SKIRT_STAND_HALF.map(mirrorRow);
const SKIRT_SIT_ROWS = SKIRT_SIT_HALF.map(mirrorRow);

export function drawThoDanBottomSkirt(
  b: PixelWriter,
  by: number,
  _isBack: boolean,
  isSit: boolean
): void {
  b.bitmap(31, 68 + by, isSit ? SKIRT_SIT_ROWS : SKIRT_STAND_ROWS, OUTFIT_PALETTE);
}

// Male camel suede fringed ankle cuff (9x6px) at ankle
const MALE_CUFF_ROWS = [
  '.OOOOOOO.',
  'OGGGGGGGO', // gold tribal zigzag band
  'OAGAGAGAO',
  'OGGGGGGGN',
  'OEEEEEEE.', // cream-ivory fringed cuff
  '.EPEPEPE.',
];

// Female tall tribal moccasin boot (9x8px) with cream fringe + red/gold zigzag + walnut boot
const FEMALE_BOOT_ROWS = [
  '.OOOOOOO.',
  'OEEEEEEEO', // cream-ivory fringe cuff
  'OEPEPEPEO',
  'ORGGGRGGO', // crimson-and-gold tribal collar
  'OZZZZZZZO', // dark walnut leather moccasin
  'OZUUZZZZO',
  'OZZZZZZZO',
  'OXXXXXXXO',
];

export function drawThoDanBoots(
  b: PixelWriter,
  sxL: number,
  sxR: number,
  lLegBottom: number,
  rLegBottom: number,
  isFemale: boolean
): void {
  if (isFemale) {
    for (const [sx, legB] of [
      [sxL, lLegBottom],
      [sxR, rLegBottom],
    ] as const) {
      b.bitmap(sx - 1, legB - 8, FEMALE_BOOT_ROWS, OUTFIT_PALETTE);
    }
    return;
  }

  // Male: Walnut moccasin boots + golden zigzag & ivory fringed trouser cuffs
  for (const [sx, legB] of [
    [sxL, lLegBottom],
    [sxR, rLegBottom],
  ] as const) {
    // Moccasin boot base (y = legB-4 .. legB-1)
    b.rect(sx, legB - 4, 7, 3, OUTLINE);
    b.rect(sx + 1, legB - 3, 5, 2, '#68432A');
    b.rect(sx + 2, legB - 3, 3, 1, '#84573A');
    b.rect(sx, legB - 1, 7, 1, '#2A1810');

    // Fringed trouser cuff directly above boot (y = legB-8 .. legB-3)
    b.bitmap(sx - 1, legB - 9, MALE_CUFF_ROWS, OUTFIT_PALETTE);
  }
}
