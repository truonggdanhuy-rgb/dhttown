import { TAY_BAC_HAIR_SPRITES } from '../data/tayBacHairSprites';
import { PixelWriter } from './thuongQuanOutfit';

const OUTLINE = '#1B120E';

// ============================================================================
// PALETTE MATCHING TÂY BẮC ARTWORK 100% (NAM & NỮ)
// ============================================================================

const FEMALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  M: '#EA0584', // signature vivid magenta-pink bodice, apron & sleeve
  H: '#F73AA3', // bright magenta highlight
  S: '#B70476', // deep magenta fold shade
  P: '#4E0E66', // deep royal plum-purple pleated skirt & shoe
  V: '#741C8E', // plum fold highlight
  D: '#280A3A', // deep plum-indigo shadow & belt/shoe trim
  Y: '#F9D827', // rich golden-yellow brocade border & diamonds
  L: '#FEF08A', // sunlit gold highlight
  G: '#10B981', // vivid emerald-green diamond center
  E: '#059669', // emerald shade
  C: '#38BDF8', // turquoise-cyan border accent
  B: '#0284C7', // cobalt-cyan shade
  W: '#FCF7F7', // crisp white embroidered chest bib & apron piping
  R: '#E11D48', // ruby-rose tiny diamond core
  K: '#F59E0B', // warm amber gold dot
};

const MALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  D: '#151E42', // signature midnight navy-indigo tunic & trousers
  N: '#213468', // royal indigo highlight
  S: '#0B122A', // deep navy fold shadow
  B: '#0279A9', // royal cobalt-cerulean coat flap & sleeve cuff
  L: '#036997', // cobalt shade
  C: '#14D9C6', // vibrant turquoise-cyan waist sash & trim
  T: '#8AE4F4', // light aqua highlight on sash & boot collar
  Y: '#F7C528', // rich golden-yellow frog-buttons, spine & trim
  G: '#FEF08A', // bright gold highlight
  A: '#D97706', // amber gold shade
};

function mirrorRow(half: string): string {
  return half + half.split('').reverse().join('');
}

// ============================================================================
// 1 & 2. TÓC & KHĂN ĐỘI TÂY BẮC NAM / NỮ (CẮT CHUẨN TỪ ẢNH PIXEL HD)
// ============================================================================

export function drawTayBacHairBehind(
  b: PixelWriter,
  hy: number,
  isBack: boolean,
  isFemale: boolean
): void {
  if (isBack) return;
  const sp =
    TAY_BAC_HAIR_SPRITES[
      isFemale ? 'tay_bac_hair_female' : 'tay_bac_hair_male'
    ].frontBehind;
  if (sp.rows.length === 0) return;
  b.bitmap(sp.ox, sp.oy + hy, sp.rows, sp.palette);
}

export function drawTayBacHair(
  b: PixelWriter,
  hy: number,
  isBack: boolean,
  isFemale: boolean
): void {
  const pair =
    TAY_BAC_HAIR_SPRITES[
      isFemale ? 'tay_bac_hair_female' : 'tay_bac_hair_male'
    ];
  const sp = isBack ? pair.back : pair.front;
  b.bitmap(sp.ox, sp.oy + hy, sp.rows, sp.palette);
}

// ============================================================================
// 3. ÁO THỔ CẨM TÂY BẮC NỮ (HỒNG SEN + YẾM THÊU XANH VÀNG VIỀN TRẮNG + ĐAI LƯNG)
// Width: 26px (ox = 35 -> x = 35..60, y = 51..67)
// ============================================================================

const FEMALE_TOP_FRONT_HALF = [
  '........OOMMM', // y=51 (magenta neckline framing neck)
  '.....OOOMMPPM', // y=52 (shoulders + plum collar trim)
  '....OMMMOWLYL', // y=53 (white + gold upper U-border of chest bib)
  '...OMMMHOWMYG', // y=54 (vivid chest bib: W + Y + G emerald diamond)
  '..OMMMMHOWMGY', // y=55
  '..OMMMSHOWMGR', // y=56 (ruby-magenta center stitch inside emerald diamond)
  '..OMMMMHOWMGY', // y=57
  '..OMMMSSOWMYG', // y=58
  '..OMMMMMOWLYL', // y=59 (lower chest bib white+gold piping)
  '..OMMMMMOWWWW', // y=60
  '..OMMHMMOOOOO', // y=61 (dark outline beneath chest bib)
  '..OMSSMMMMMMM', // y=62 (magenta waist bodice)
  '..ODDDDDDDDDD', // y=63 (dark waist belt top border)
  '..OCYGYCYGYCY', // y=64 (emerald-gold-cyan embroidered waist belt)
  '..OBGYGOGYGOG', // y=65
  '..OCYGYCYGYCY', // y=66
  '..OYYYYLYYYLY', // y=67 (bright gold lower belt trim)
];

const FEMALE_TOP_BACK_HALF = [
  '........OOMMM', // y=51
  '.....OOOMMMMM', // y=52
  '....OMMMMMMMM', // y=53
  '...OMMMMMMYGL', // y=54 (centered back emerald-gold diamond medallion)
  '..OMMMHMMYGYG', // y=55
  '..OMMMMMYGMGY', // y=56
  '..OMMMHMYGYGY', // y=57
  '..OMMMMMMYGYY', // y=58
  '..OMMSSMMMMMM', // y=59
  '..OMMMMMMMMMM', // y=60
  '..OMHHMMMMMMM', // y=61
  '..OMSSMMMMMMM', // y=62
  '..ODDDDDDDDDD', // y=63
  '..OCYGYCYGYCY', // y=64
  '..OBGYGOGYGOG', // y=65
  '..OCYGYCYGYCY', // y=66
  '..OYYYYLYYYLY', // y=67
];

const FEMALE_TOP_FRONT_ROWS = FEMALE_TOP_FRONT_HALF.map(mirrorRow);
const FEMALE_TOP_BACK_ROWS = FEMALE_TOP_BACK_HALF.map(mirrorRow);

// ============================================================================
// 4. ÁO CHÀM TÂY BẮC NAM (CHÀM ĐẬM + 4 KHUY TÀU VÀNG + ĐAI NGỌC + LƯNG KIM CƯƠNG)
// Width: 26px (ox = 35 -> x = 35..60, y = 51..67)
// ============================================================================

const MALE_TOP_FRONT_HALF = [
  '........OOYYD', // y=51 (gold-trimmed Mandarin collar!)
  '.....OOODDYDY', // y=52
  '....ODDDNDYOO', // y=53 (collar placket + gold frog-button #1)
  '...ODDDDDYYYG', // y=54
  '..ODDNNDDDYOD', // y=55
  '..ODDDDDDYYYG', // y=56 (gold frog-button #2)
  '..ODDSSDDDYOD', // y=57
  '..ODDDDDDDYOD', // y=58
  '..ODDNNDDYYYG', // y=59 (gold frog-button #3)
  '..ODDDDDDDYOD', // y=60
  '..ODDDDDDDYOD', // y=61
  '..ODDSSDDYYYG', // y=62 (gold frog-button #4)
  '..ODDDDDDDYOD', // y=63
  '..OCCCCCCCCCC', // y=64 (vibrant turquoise-cyan waist sash!)
  '..OCTTTTTTTTT', // y=65
  '..OBCCCCCCCCB', // y=66
  '..OOOOOOOOOOO', // y=67
];

const MALE_TOP_BACK_HALF = [
  '........OODDY', // y=51 (gold back collar trim & spine)
  '.....OOODDDDY', // y=52
  '....ODDDDDDDY', // y=53
  '...ODDDNDDDDY', // y=54
  '..ODDDDDDDYYG', // y=55 (back golden diamond emblem)
  '..ODDDDDDYGDY', // y=56
  '..ODDSSDDYYGY', // y=57
  '..ODDDDDDYGDY', // y=58
  '..ODDDNDDDYYG', // y=59
  '..ODDDDDDDDDY', // y=60
  '..ODDDDDDDDDY', // y=61
  '..ODDSSDDDDDY', // y=62
  '..ODDDDDDDDDY', // y=63
  '..OCCCCCCCCCC', // y=64
  '..OCTTTTTTTTT', // y=65
  '..OBCCCCCCCCB', // y=66
  '..OOOOOOOOOOO', // y=67
];

const MALE_TOP_FRONT_ROWS = MALE_TOP_FRONT_HALF.map(mirrorRow);
const MALE_TOP_BACK_ROWS = MALE_TOP_BACK_HALF.map(mirrorRow);

export function drawTayBacTop(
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
  const lxWrist = lShoulderX + (leftHandX - lShoulderX) * 0.78;
  const lyWrist = shoulderY + (leftHandY - shoulderY) * 0.78;
  const rxWrist = rShoulderX + (rightHandX - rShoulderX) * 0.78;
  const ryWrist = shoulderY + (rightHandY - shoulderY) * 0.78;

  const lxBandOut = lShoulderX + (leftHandX - lShoulderX) * 0.73;
  const lyBandOut = shoulderY + (leftHandY - shoulderY) * 0.73;
  const rxBandOut = rShoulderX + (rightHandX - rShoulderX) * 0.73;
  const ryBandOut = shoulderY + (rightHandY - shoulderY) * 0.73;

  const lxCuffMid = lShoulderX + (leftHandX - lShoulderX) * 0.65;
  const lyCuffMid = shoulderY + (leftHandY - shoulderY) * 0.65;
  const rxCuffMid = rShoulderX + (rightHandX - rShoulderX) * 0.65;
  const ryCuffMid = shoulderY + (rightHandY - shoulderY) * 0.65;

  const lxSleeve = lShoulderX + (leftHandX - lShoulderX) * 0.56;
  const lySleeve = shoulderY + (leftHandY - shoulderY) * 0.56;
  const rxSleeve = rShoulderX + (rightHandX - rShoulderX) * 0.56;
  const rySleeve = shoulderY + (rightHandY - shoulderY) * 0.56;

  // Outer sleeve outline
  b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 3.65, OUTLINE);
  b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 3.65, OUTLINE);

  if (isFemale) {
    // Magenta base down to wrist
    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 2.75, '#B70476');
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 2.75, '#B70476');

    // Deep plum-violet cuff edge
    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 2.55, '#4E0E66');
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 2.55, '#4E0E66');

    // Golden-yellow cuff border & cyan-emerald brocade band
    b.fillCapsule(lShoulderX, shoulderY, lxBandOut, lyBandOut, 2.75, '#F9D827');
    b.fillCapsule(rShoulderX, shoulderY, rxBandOut, ryBandOut, 2.75, '#F9D827');

    b.fillCapsule(lShoulderX, shoulderY, lxCuffMid, lyCuffMid, 2.8, '#10B981');
    b.fillCapsule(rShoulderX, shoulderY, rxCuffMid, ryCuffMid, 2.8, '#10B981');
    b.px(Math.round(lxCuffMid), Math.round(lyCuffMid), '#38BDF8');
    b.px(Math.round(rxCuffMid), Math.round(ryCuffMid), '#38BDF8');

    // Inner gold ring above cuff
    b.fillCapsule(
      lShoulderX,
      shoulderY,
      lShoulderX + (leftHandX - lShoulderX) * 0.59,
      shoulderY + (leftHandY - shoulderY) * 0.59,
      2.75,
      '#F9D827'
    );
    b.fillCapsule(
      rShoulderX,
      shoulderY,
      rShoulderX + (rightHandX - rShoulderX) * 0.59,
      shoulderY + (rightHandY - shoulderY) * 0.59,
      2.75,
      '#F9D827'
    );

    // Vivid magenta upper sleeve + highlight
    b.fillCapsule(lShoulderX, shoulderY, lxSleeve, lySleeve, 2.8, '#EA0584');
    b.fillCapsule(rShoulderX, shoulderY, rxSleeve, rySleeve, 2.8, '#EA0584');
    b.fillCapsule(
      lShoulderX - 0.3,
      shoulderY - 0.4,
      lxSleeve - 0.2,
      lySleeve - 0.4,
      1.1,
      '#F73AA3'
    );
    b.fillCapsule(
      rShoulderX + 0.3,
      shoulderY - 0.4,
      rxSleeve + 0.2,
      rySleeve - 0.4,
      1.1,
      '#F73AA3'
    );

    b.bitmap(
      35,
      51 + by,
      isBack ? FEMALE_TOP_BACK_ROWS : FEMALE_TOP_FRONT_ROWS,
      FEMALE_PALETTE
    );
    return;
  }

  // Male sleeves: Deep indigo base + gold/cyan/cobalt embroidered cuff bands
  b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 2.75, '#0B122A');
  b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 2.75, '#0B122A');

  b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 2.5, '#151E42');
  b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 2.5, '#151E42');

  // Lower gold border
  b.fillCapsule(lShoulderX, shoulderY, lxBandOut, lyBandOut, 2.75, '#F7C528');
  b.fillCapsule(rShoulderX, shoulderY, rxBandOut, ryBandOut, 2.75, '#F7C528');

  // Turquoise-cyan & cobalt embroidered wrist band
  b.fillCapsule(lShoulderX, shoulderY, lxCuffMid, lyCuffMid, 2.8, '#0279A9');
  b.fillCapsule(rShoulderX, shoulderY, rxCuffMid, ryCuffMid, 2.8, '#0279A9');
  b.px(Math.round(lxCuffMid), Math.round(lyCuffMid), '#14D9C6');
  b.px(Math.round(rxCuffMid), Math.round(ryCuffMid), '#14D9C6');

  // Upper gold cuff border
  b.fillCapsule(
    lShoulderX,
    shoulderY,
    lShoulderX + (leftHandX - lShoulderX) * 0.59,
    shoulderY + (leftHandY - shoulderY) * 0.59,
    2.75,
    '#F7C528'
  );
  b.fillCapsule(
    rShoulderX,
    shoulderY,
    rShoulderX + (rightHandX - rShoulderX) * 0.59,
    shoulderY + (rightHandY - shoulderY) * 0.59,
    2.75,
    '#F7C528'
  );

  // Indigo upper sleeve + subtle shoulder fold highlight & bicep gold-cyan badge
  b.fillCapsule(lShoulderX, shoulderY, lxSleeve, lySleeve, 2.8, '#151E42');
  b.fillCapsule(rShoulderX, shoulderY, rxSleeve, rySleeve, 2.8, '#151E42');
  b.fillCapsule(
    lShoulderX - 0.2,
    shoulderY - 0.3,
    lxSleeve - 0.1,
    lySleeve - 0.3,
    1.05,
    '#213468'
  );
  b.fillCapsule(
    rShoulderX + 0.2,
    shoulderY - 0.3,
    rxSleeve + 0.1,
    rySleeve - 0.3,
    1.05,
    '#213468'
  );
  // Signature tiny shoulder brocade mark on left upper sleeve
  const bx = Math.round(lShoulderX + (leftHandX - lShoulderX) * 0.28);
  const byArm = Math.round(shoulderY + (leftHandY - shoulderY) * 0.28);
  b.px(bx, byArm, '#14D9C6');
  b.px(bx - 1, byArm, '#F7C528');

  b.bitmap(
    35,
    51 + by,
    isBack ? MALE_TOP_BACK_ROWS : MALE_TOP_FRONT_ROWS,
    MALE_PALETTE
  );
}

// ============================================================================
// 5. VẠT ÁO CHÀM NAM & VÁY XÒE + TẠP DỀ THÊU NỮ (OVERLAY SAU PASS 4)
// Width: 28px (ox = 34 -> x = 34..61, y = 68..81)
// ============================================================================

// Female front: flared royal plum pleated skirt + center magenta/white/gold/emerald front apron!
const FEMALE_SKIRT_FRONT_HALF = [
  '....OOPPPPOMWY', // y=68 (skirt starts right below belt, apron centered!)
  '...OOPPPPVOMWG', // y=69
  '...OPPPMVPOMWY', // y=70 (magenta & gold side pleat diamonds + apron motifs)
  '..OOPPMYMPOMWG', // y=71
  '..OPPPYGVPOMWY', // y=72
  '..OPVPMYMPOMWC', // y=73
  '..OPPPPVPPOMWG', // y=74
  '..OPPMMPVPOMWY', // y=75
  '..OPMMMMMPOMWM', // y=76
  '..OOMMMMMMOWWW', // y=77 (magenta scalloped bottom pleat trim)
  '...OOOOOOOOOWM', // y=78
  '..........OWWW', // y=79 (apron slightly longer like reference image!)
  '..........OOOO', // y=80
];

const FEMALE_SKIRT_FRONT_SIT_HALF = [
  '....OOPPPPOMWY', // y=68
  '...OOPPPVPOMWG', // y=69
  '..OOPPMYMPOMWY', // y=70
  '..OPPPYGVPOMWG', // y=71
  '..OPPPPVPPOMWC', // y=72
  '..OPMMMMMPOMWM', // y=73
  '..OOMMMMMMOWWW', // y=74
  '...OOOOOOOOOOO', // y=75
];

const FEMALE_SKIRT_BACK_CLEAN_HALF = [
  '....OOPPPPPPPP', // y=68
  '...OOPPPPVPPPP', // y=69
  '...OPPPMVPPPYM', // y=70 (side & center golden-magenta-emerald pleat motifs)
  '..OOPPMYMPPYGM', // y=71
  '..OPPPYGVPPMGY', // y=72
  '..OPVPMYMPPYGM', // y=73
  '..OPPPPVPPPPYM', // y=74
  '..OPPMMPVPPPPP', // y=75
  '..OPMMMMMPPMMM', // y=76
  '..OOMMMMMMMMMM', // y=77
  '...OOOOOOOOOOO', // y=78
];

const FEMALE_SKIRT_BACK_SIT_HALF = [
  '....OOPPPPPPPP', // y=68
  '...OOPPPPVPPPP', // y=69
  '..OOPPMYMPPYGM', // y=70
  '..OPPPYGVPPMGY', // y=71
  '..OPVPMYMPPYGM', // y=72
  '..OPMMMMMPPMMM', // y=73
  '..OOMMMMMMMMMM', // y=74
  '...OOOOOOOOOOO', // y=75
];

// Male lower coat flaps below cyan sash (ox = 34 -> x = 34..61, y = 68..77)
const MALE_FLAPS_FRONT_HALF = [
  '....OOBBBOODDD', // y=68 (flared cobalt side flaps + indigo split center)
  '...OOBBBBOODDD', // y=69
  '...OBBBBBOODND', // y=70
  '..OOBBBBBOODDD', // y=71
  '..OBBBBBBOODDD', // y=72
  '..OBBBLBBOODDY', // y=73 (gold diagonal corner & lower trim!)
  '..OBBBYYYOODDY', // y=74
  '..OYYYYGYOODYY', // y=75
  '...OOOOOOOODDD', // y=76
  '.........OOOOO', // y=77
];

const MALE_FLAPS_FRONT_SIT_HALF = [
  '....OOBBBOODDD', // y=68
  '...OOBBBBOODDD', // y=69
  '..OOBBBBBOODDD', // y=70
  '..OBBBYYYOODDY', // y=71
  '..OYYYYGYOODYY', // y=72
  '...OOOOOOOOOOO', // y=73
];

const MALE_FLAPS_BACK_HALF = [
  '....OOBBBDDDDY', // y=68 (cobalt side panels + indigo center + gold back spine)
  '...OOBBBBDDDDY', // y=69
  '...OBBBBBDDDDY', // y=70
  '..OOBBBBBDDDDY', // y=71
  '..OBBBBBSDDDDY', // y=72
  '..OBBBLLSDDDDY', // y=73
  '..OBBYYYLDDDDY', // y=74
  '..OYYYYYYYYYYY', // y=75 (crisp golden hem border across back)
  '...OOOOOOOOOOO', // y=76
];

const MALE_FLAPS_BACK_SIT_HALF = [
  '....OOBBBDDDDY', // y=68
  '...OOBBBBDDDDY', // y=69
  '..OOBBBBBDDDDY', // y=70
  '..OBBYYYLDDDDY', // y=71
  '..OYYYYYYYYYYY', // y=72
  '...OOOOOOOOOOO', // y=73
];

const FEMALE_SKIRT_FRONT_ROWS = FEMALE_SKIRT_FRONT_HALF.map(mirrorRow);
const FEMALE_SKIRT_FRONT_SIT_ROWS = FEMALE_SKIRT_FRONT_SIT_HALF.map(mirrorRow);
const FEMALE_SKIRT_BACK_ROWS = FEMALE_SKIRT_BACK_CLEAN_HALF.map(mirrorRow);
const FEMALE_SKIRT_BACK_SIT_ROWS = FEMALE_SKIRT_BACK_SIT_HALF.map(mirrorRow);

const MALE_FLAPS_FRONT_ROWS = MALE_FLAPS_FRONT_HALF.map(mirrorRow);
const MALE_FLAPS_FRONT_SIT_ROWS = MALE_FLAPS_FRONT_SIT_HALF.map(mirrorRow);
const MALE_FLAPS_BACK_ROWS = MALE_FLAPS_BACK_HALF.map(mirrorRow);
const MALE_FLAPS_BACK_SIT_ROWS = MALE_FLAPS_BACK_SIT_HALF.map(mirrorRow);

export function drawTayBacFemaleSkirt(
  b: PixelWriter,
  by: number,
  isBack: boolean,
  isSit: boolean
): void {
  const rows = isBack
    ? isSit
      ? FEMALE_SKIRT_BACK_SIT_ROWS
      : FEMALE_SKIRT_BACK_ROWS
    : isSit
      ? FEMALE_SKIRT_FRONT_SIT_ROWS
      : FEMALE_SKIRT_FRONT_ROWS;
  b.bitmap(34, 68 + by, rows, FEMALE_PALETTE);
}

export function drawTayBacMaleCoatFlaps(
  b: PixelWriter,
  by: number,
  isBack: boolean,
  isSit: boolean
): void {
  const rows = isBack
    ? isSit
      ? MALE_FLAPS_BACK_SIT_ROWS
      : MALE_FLAPS_BACK_ROWS
    : isSit
      ? MALE_FLAPS_FRONT_SIT_ROWS
      : MALE_FLAPS_FRONT_ROWS;
  b.bitmap(34, 68 + by, rows, MALE_PALETTE);
}

// ============================================================================
// 6. XÀ CẠP & GIÀY THỔ CẨM TÂY BẮC (NAM & NỮ)
// ============================================================================

// Female embroidered ankle band (9x5px at sx - 1, legB - 9) + indigo-magenta shoe (9x5px at sx - 1, legB - 5)
const FEMALE_ANKLE_BAND_ROWS = [
  '.OOOOOOO.',
  'OYYYYYYYO', // gold top edge
  'OCGMGMGYO', // emerald-magenta-cyan embroidered band
  'OMCYCYGMO',
  '.OOOOOOO.',
];

const FEMALE_SHOE_ROWS = [
  '.OOOOOOO.',
  'ODDDDDDDO', // deep plum-indigo collar
  'OPMMMMMPO', // vivid magenta vamp stripe
  'OPPPPPPPO', // royal plum shoe body
  '.OOOOOOO.',
];

// Male embroidered trouser cuff (9x5px at sx - 1, legB - 9) + indigo-cyan boot (9x5px at sx - 1, legB - 5)
const MALE_ANKLE_CUFF_ROWS = [
  '.OOOOOOO.',
  'OYYYYYYYO', // golden upper trim
  'OBCYCYBBO', // cobalt-cyan diamond cuff
  'ODDDDDDDO',
  '.OOOOOOO.',
];

const MALE_BOOT_ROWS = [
  '.OOOOOOO.',
  'OTCCCCCTO', // bright aqua-cyan collar rim
  'ODDDDDDDO', // deep midnight indigo boot
  'OBBBBBBBO', // cobalt lower trim
  '.OOOOOOO.',
];

export function drawTayBacBoots(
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
      b.bitmap(sx - 1, legB - 9, FEMALE_ANKLE_BAND_ROWS, FEMALE_PALETTE);
      b.bitmap(sx - 1, legB - 5, FEMALE_SHOE_ROWS, FEMALE_PALETTE);
    }
    return;
  }

  for (const [sx, legB] of [
    [sxL, lLegBottom],
    [sxR, rLegBottom],
  ] as const) {
    b.bitmap(sx - 1, legB - 9, MALE_ANKLE_CUFF_ROWS, MALE_PALETTE);
    b.bitmap(sx - 1, legB - 5, MALE_BOOT_ROWS, MALE_PALETTE);
  }
}
