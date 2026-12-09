// Pixel-by-pixel HD sprites for Office ("Công sở") & Brown Bear Pajama ("Gấu nâu") outfits aligned to Base2 (96x144)
import type { HairBitmapSprite } from './hairSprites';

export type HdOutfitSpriteId =
  | 'cong_so_male'
  | 'cong_so_female'
  | 'gau_nau_male'
  | 'gau_nau_female';

export interface HdOutfitTorsoSpriteSet {
  frontPalette: Record<string, string>;
  backPalette: Record<string, string>;
  front: HairBitmapSprite;
  back: HairBitmapSprite;
}

const OFFICE_PALETTE: Record<string, string> = {
  O: '#1B120E', // Crisp dark pixel outline
  W: '#FFFFFF', // Pure crisp shirt highlight
  F: '#F8FAFC', // Bright cotton shirt base
  E: '#E2E8F0', // Soft shirt fold shading
  C: '#CBD5E1', // Collar / cuff / seam shadow
  S: '#94A3B8', // Button / subtle crease
  T: '#1E293B', // Charcoal necktie / dark trim
  N: '#334155', // Tie midtone highlight
  K: '#0F172A', // Deep tie knot / shadow
};

const BROWN_BEAR_PALETTE: Record<string, string> = {
  O: '#1B120E', // Crisp outline
  D: '#4A2B18', // Deep espresso brown shadow
  B: '#6E4328', // Rich cocoa brown pajama fabric
  M: '#845435', // Warm medium brown highlight
  H: '#9C6A47', // Soft shoulder/fold highlight
  C: '#E9D7BE', // Warm cream piping / trim
  W: '#F9EFE1', // Bright cream highlight
  T: '#D9BD98', // Teddy bear warm tan fur
  L: '#EBD7BA', // Teddy bear light cream fur
  S: '#FAF1E4', // Teddy bear muzzle cream
  K: '#2A160B', // Teddy bear eyes, nose & mouth
  P: '#E79E8D', // Teddy bear soft rosy cheek
};

export const HD_OUTFIT_TORSO_SPRITES: Record<
  HdOutfitSpriteId,
  HdOutfitTorsoSpriteSet
> = {
  cong_so_male: {
    frontPalette: OFFICE_PALETTE,
    backPalette: OFFICE_PALETTE,
    front: {
      ox: 38,
      oy: 49,
      rows: [
        // 20 columns strictly inside x=38..57
        '.....OOO....OOO.....', // y=49: crisp collar tips
        '....OWWWO..OWWWO....', // y=50: collar framing neck
        '..OOOWFECOOKCEFWOO..', // y=51: pointed collar & tie knot top
        '.OWWWWWETKKTEWWWWWO.', // y=52: folded collar wings + knot
        'EFFFFFFCTNTTCFFFFFFE', // y=53: shoulder top + tie knot bottom
        'EFFFFFFFCTKCFFFFFFFE', // y=54: shirt chest + tie neck
        'EFFFFFFFFKTFFFFFFFFE', // y=55
        'EFFWFFFFFNTFFFFFWFFE', // y=56
        'EFFWFFFFFKTFFFFFWFFE', // y=57
        'EFFFFFFFFNTFFFFFFFFE', // y=58
        'EFFFFFFFFKTFFFFFFFFE', // y=59
        'CEFFFFFFFNTFFFFFFFEC', // y=60
        'CEFFFFFFFKTFFFFFFFEC', // y=61
        'CEFFFFFFFNTFFFFFFFEC', // y=62
        'CEFFFFFFFKTFFFFFFFEC', // y=63
        'CEFFFFFFFNTFFFFFFFEC', // y=64
        'CEEFFFFFFKTFFFFFFEEC', // y=65
        'CEEFFFFFFNTFFFFFFEEC', // y=66
        'CEEFFFFFFKTFFFFFFEEC', // y=67
        'CEECFFFFFNTFFFFFCEEC', // y=68
        'CEECCFFFFKTFFFFCCEEC', // y=69: subtle waist creases
        'CCCCEEFFFTKFFFEECCCC', // y=70: tucked shirt pleats + tie tip
        'CCCCCCCCCCCCCCCCCCCC', // y=71: tucked waistline shadow
      ],
    },
    back: {
      ox: 38,
      oy: 49,
      rows: [
        '.....OOOOOOOOOO.....', // y=49: back collar top edge
        '....OEEEEEEEEEEO....', // y=50: back collar band
        '..OOOWWWWWWWWWWOOO..', // y=51: collar seam
        '.EFFFFFFFFFFFFFFFFE.', // y=52
        'EFFFFFFFFFFFFFFFFFFE', // y=53
        'EWWWWWWWWWWWWWWWWWWE', // y=54: shoulder yoke highlight
        'CCCCCCCCCCCCCCCCCCCC', // y=55: tailored back yoke seam
        'EFFWFFFFFCCFFFFFWFFE', // y=56
        'EFFWFFFFFCCFFFFFWFFE', // y=57
        'EFFFFFFFFEEFFFFFFFFE', // y=58
        'EFFFFFFFFEEFFFFFFFFE', // y=59
        'CEFFFFFFFEEFFFFFFFEC', // y=60
        'CEFFFFFFFEEFFFFFFFEC', // y=61
        'CEFFFFFFFEEFFFFFFFEC', // y=62
        'CEFFFFFFFCCFFFFFFFEC', // y=63
        'CEFFFFFFFCCFFFFFFFEC', // y=64
        'CEEFFFFFFCCFFFFFFEEC', // y=65
        'CEEFFFFFFEEFFFFFFEEC', // y=66
        'CEEFFFFFFEEFFFFFFEEC', // y=67
        'CEECFFFFFCCFFFFFCEEC', // y=68
        'CEECCFFFFEEFFFFCCEEC', // y=69
        'CCCCEEFFFCCFFFEECCCC', // y=70
        'CCCCCCCCCCCCCCCCCCCC', // y=71
      ],
    },
  },
  cong_so_female: {
    frontPalette: OFFICE_PALETTE,
    backPalette: OFFICE_PALETTE,
    front: {
      ox: 38,
      oy: 49,
      rows: [
        '.....OOO....OOO.....', // y=49: blouse collar tips
        '....OWWWO..OWWWO....', // y=50: collar wrap
        '..OOOWWEC..CEWWOOO..', // y=51: open-V blouse neckline
        '.OWWWWWEO..OEWWWWWO.', // y=52: pointed feminine collar
        'EFFFFFFFC..CFFFFFFFE', // y=53: subtle V-neck skin reveal
        'EFFFFFFFFCEFFFFFFFFE', // y=54: button placket begins
        'EFFFFFFFFEWFFFFFFFFE', // y=55: top pearl button
        'EFFWFFFFFECFFFFFWFFE', // y=56
        'EFFWFFFFFEWFFFFFWFFE', // y=57: second button
        'EFFFFFFFFESFFFFFFFFE', // y=58
        'EFFFFFFFFECFFFFFFFFE', // y=59
        'CEFFFFFFFEWFFFFFFFEC', // y=60: third button
        'CEFFFFFFFESFFFFFFFEC', // y=61
        'CECCFFFFFECFFFFFCCEC', // y=62: fitted waist darts
        'CEECFFFFFEWFFFFFCEEC', // y=63: fourth button
        'CEECFFFFFESFFFFFCEEC', // y=64
        'CECCFFFFFECFFFFFCCEC', // y=65
        'CCECFFFFFEWFFFFFCECC', // y=66: fifth button
        'CCECCFFFFECFFFFCCECC', // y=67
        'CCCCEFFFFESFFFFECCCC', // y=68
        'CCCCEEFFFECFFFEECCCC', // y=69: tucked waist into high skirt
      ],
    },
    back: {
      ox: 38,
      oy: 49,
      rows: [
        '.....OOOOOOOOOO.....', // y=49
        '....OEEEEEEEEEEO....', // y=50
        '..OOOWWWWWWWWWWOOO..', // y=51
        '.EFFFFFFFFFFFFFFFFE.', // y=52
        'EFFFFFFFFFFFFFFFFFFE', // y=53
        'EWWWWWWWWWWWWWWWWWWE', // y=54
        'CCCCCCCCCCCCCCCCCCCC', // y=55: shoulder yoke seam
        'EFFWFFFFFEEFFFFFWFFE', // y=56
        'EFFWFFFFFEEFFFFFWFFE', // y=57
        'EFFFFFFFFEEFFFFFFFFE', // y=58
        'EFFFFFFFFEEFFFFFFFFE', // y=59
        'CEFFFFFFFEEFFFFFFFEC', // y=60
        'CEFFFFFFFEEFFFFFFFEC', // y=61
        'CECCFFFFFEEFFFFFCCEC', // y=62: fitted waist darts
        'CEECFFFFFEEFFFFFCEEC', // y=63
        'CEECFFFFFEEFFFFFCEEC', // y=64
        'CECCFFFFFEEFFFFFCCEC', // y=65
        'CCECFFFFFEEFFFFFCECC', // y=66
        'CCECCFFFFEEFFFFCCECC', // y=67
        'CCCCEFFFFEEFFFFECCCC', // y=68
        'CCCCEEFFFEEFFFEECCCC', // y=69
      ],
    },
  },
  gau_nau_male: {
    frontPalette: BROWN_BEAR_PALETTE,
    backPalette: BROWN_BEAR_PALETTE,
    front: {
      ox: 38,
      oy: 49,
      rows: [
        // 20 cols strictly inside x=38..57: rich brown pajama + cream piping + crisp 12x9 Teddy Bear face patch
        '....OOOO....OOOO....', // y=49: collar top
        '...OBCCWO..OWCCBO...', // y=50: brown collar with cream piping
        '..OOBBBWCOOCWBBBOO..', // y=51: pajama lapels meet
        '.OBMMBBWCWWCWBBMMBO.', // y=52: rounded collar cream edge
        'DBHHMBBCWCCWCBBMHHBD', // y=53: collar tips + top placket
        'DBMMBBBBWCCWBBBBMMBD', // y=54: placket + cream piping
        'DBBBBBBBBBBBBBBBBBBD', // y=55: pajama chest above bear head
        'DBBBBOOOBBBBOOOBBBBD', // y=56: bear ear tops outline
        'DBBBOBTBOOOOBTBOBBBD', // y=57: brown-cream ears + head top
        'DBBBOOTLLLLLLTOOBBBD', // y=58: bear forehead tan fur
        'DBBBBOLKLLLLKLOBBBBD', // y=59: crisp dark eyes K + fur L
        'DBBBBOPLSSSSPLOBBBBD', // y=60: rosy cheeks P + cream snout SSSS
        'DBBBBOLLSKKSLLOBBBBD', // y=61: crisp dark nose KK inside snout
        'DBBBBOLLSSSSLLOBBBBD', // y=62: lower cream muzzle
        'DBBBBOOBLLLLBOOBBBBD', // y=63: rounded bear chin
        'DBBBBBBOOOOOOBBBBBBD', // y=64: bottom outline of bear patch
        'DDBBBBBBBWBBBBBBBBDD', // y=65: placket & cream button
        'DDBBBBBBBCBBBBBBBBDD', // y=66: placket piping
        'DDBBBBBBBCBBBBBBBBDD', // y=67
        'DDBBBBBBBWBBBBBBBBDD', // y=68: cream pajama button
        'DDBBBBBBBCBBBBBBBBDD', // y=69
        'DDBBBBBBBCBBBBBBBBDD', // y=70
        'CCCCCCCCCWCCCCCCCCCC', // y=71: cream bottom pajama hem stripe
        'WWWWWWWWWWWWWWWWWWWW', // y=72: bright cream hem highlight
        'DDDDDDDDDDDDDDDDDDDD', // y=73: clean bottom edge shadow
      ],
    },
    back: {
      ox: 38,
      oy: 49,
      rows: [
        '....OOOOOOOOOOOO....', // y=49: back pajama collar edge
        '...OCCCCCCCCCCCCO...', // y=50: cream piped back collar
        '..OOBBBBBBBBBBBBOO..', // y=51: collar fold
        '.OBMMBBBBBBBBBBMMBO.', // y=52
        'DBHHMMMMMMMMMMMMHHBD', // y=53: soft shoulder highlight
        'DBMMBBBBBBBBBBBBMMBD', // y=54
        'DBBBBBBBBBBBBBBBBBBD', // y=55: pajama back above bear patch
        'DBBBBOOOBBBBOOOBBBBD', // y=56: bear back-head ear tops
        'DBBBOBTBOOOOBTBOBBBD', // y=57: tan ear centers + dark outline
        'DBBBOOTTTTTTTTOOBBBD', // y=58: soft inner silhouette top
        'DBBBBOTLLLLLLTOBBBBD', // y=59: crisp dark side border
        'DBBBBOTTLLLLTTOBBBBD', // y=60
        'DBBBBOTTTTTTTTOBBBBD', // y=61
        'DBBBBOTTTTTTTTOBBBBD', // y=62
        'DBBBBOOBTTTTBOOBBBBD', // y=63: rounded bear silhouette bottom
        'DBBBBBBOOOOOOBBBBBBD', // y=64
        'DDBBBBBBBBBBBBBBBBDD', // y=65
        'DDBBBBBBBBBBBBBBBBDD', // y=66
        'DDBBMMBBBBBBBBMMBBDD', // y=67: subtle back fabric folds
        'DDBBBBBBBBBBBBBBBBDD', // y=68
        'DDBBBBBBBBBBBBBBBBDD', // y=69
        'DDBBBBBBBBBBBBBBBBDD', // y=70
        'CCCCCCCCCCCCCCCCCCCC', // y=71: cream bottom hem stripe
        'WWWWWWWWWWWWWWWWWWWW', // y=72
        'DDDDDDDDDDDDDDDDDDDD', // y=73
      ],
    },
  },
  gau_nau_female: {
    frontPalette: BROWN_BEAR_PALETTE,
    backPalette: BROWN_BEAR_PALETTE,
    front: {
      ox: 38,
      oy: 49,
      rows: [
        '....OOOO....OOOO....', // y=49
        '...OBCCWO..OWCCBO...', // y=50
        '..OOBBBWCOOCWBBBOO..', // y=51
        '.OBMMBBWCWWCWBBMMBO.', // y=52
        'DBHHMBBCWCCWCBBMHHBD', // y=53
        'DBMMBBBBWCCWBBBBMMBD', // y=54
        'DBBBBBBBBBBBBBBBBBBD', // y=55
        'DBBBBOOOBBBBOOOBBBBD', // y=56
        'DBBBOBTBOOOOBTBOBBBD', // y=57
        'DBBBOOTLLLLLLTOOBBBD', // y=58
        'DBBBBOLKLLLLKLOBBBBD', // y=59
        'DBBBBOPLSSSSPLOBBBBD', // y=60
        'DBBBBOLLSKKSLLOBBBBD', // y=61
        'DBBBBOLLSSSSLLOBBBBD', // y=62
        'DBBBBOOBLLLLBOOBBBBD', // y=63
        'DBBBBBBOOOOOOBBBBBBD', // y=64
        'DDBBBBBBBWBBBBBBBBDD', // y=65
        'DDBBBBBBBCBBBBBBBBDD', // y=66
        'DDBBBBBBBCBBBBBBBBDD', // y=67
        'DDBBBBBBBWBBBBBBBBDD', // y=68
        'DDBBBBBBBCBBBBBBBBDD', // y=69
        'DDBBBBBBBCBBBBBBBBDD', // y=70
        'CCCCCCCCCWCCCCCCCCCC', // y=71: cream hem trim meeting pajama shorts
        'WWWWWWWWWWWWWWWWWWWW', // y=72
        'DDDDDDDDDDDDDDDDDDDD', // y=73
      ],
    },
    back: {
      ox: 38,
      oy: 49,
      rows: [
        '....OOOOOOOOOOOO....', // y=49
        '...OCCCCCCCCCCCCO...', // y=50
        '..OOBBBBBBBBBBBBOO..', // y=51
        '.OBMMBBBBBBBBBBMMBO.', // y=52
        'DBHHMMMMMMMMMMMMHHBD', // y=53
        'DBMMBBBBBBBBBBBBMMBD', // y=54
        'DBBBBBBBBBBBBBBBBBBD', // y=55
        'DBBBBOOOBBBBOOOBBBBD', // y=56
        'DBBBOBTBOOOOBTBOBBBD', // y=57
        'DBBBOOTTTTTTTTOOBBBD', // y=58
        'DBBBBOTLLLLLLTOBBBBD', // y=59
        'DBBBBOTTLLLLTTOBBBBD', // y=60
        'DBBBBOTTTTTTTTOBBBBD', // y=61
        'DBBBBOTTTTTTTTOBBBBD', // y=62
        'DBBBBOOBTTTTBOOBBBBD', // y=63
        'DBBBBBBOOOOOOBBBBBBD', // y=64
        'DDBBBBBBBBBBBBBBBBDD', // y=65
        'DDBBBBBBBBBBBBBBBBDD', // y=66
        'DDBBMMBBBBBBBBMMBBDD', // y=67
        'DDBBBBBBBBBBBBBBBBDD', // y=68
        'DDBBBBBBBBBBBBBBBBDD', // y=69
        'DDBBBBBBBBBBBBBBBBDD', // y=70
        'CCCCCCCCCCCCCCCCCCCC', // y=71
        'WWWWWWWWWWWWWWWWWWWW', // y=72
        'DDDDDDDDDDDDDDDDDDDD', // y=73
      ],
    },
  },
};

export const BEAR_SLIPPER_PALETTE: Record<string, string> = {
  O: '#1B120E', // Crisp dark outline & eyes
  B: '#8C5C3B', // Warm plush bear brown fur
  H: '#A5714C', // Soft plush highlight
  T: '#DFC29D', // Tan inner bear ear
  C: '#F6EBDA', // Soft cream bear muzzle
  K: '#2B160B', // Dark nose
  D: '#633C22', // Deep brown slipper sole rim
};

// Oversized ("to nhẹ") 10x6 pixel plush bear slippers (front & back)
export const BEAR_SLIPPER_FRONT_ROWS = [
  '.OO....OO.', // Bear ears rising slightly above foot top
  'OTBOOOOBTO', // Tan inner ears + rounded bear brow
  'OBOBCCBOBO', // Dark pixel eyes at cols 2 & 7, cream snout top CC
  'OBBCKKCBBO', // Cream snout CC & cute dark nose KK
  'ODDDDDDDDO', // Cozy plush base
  '.OOOOOOOO.', // Crisp sole outline
];

export const BEAR_SLIPPER_BACK_ROWS = [
  '.OO....OO.', // Bear ears visible at side-tops
  'OTBOOOOBTO', // Tan inner ears peeking from back
  'OBHHHHHHBO', // Plush brown rounded heel
  'OBBBBBBBBO', // Warm plush heel body
  'ODDDDDDDDO', // Heel base
  '.OOOOOOOO.', // Crisp sole outline
];
