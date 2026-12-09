// Pixel-by-pixel HD sprites for Office ("Công sở") & Brown Bear Pajama ("Gấu nâu") outfits aligned to Base2 (96x144)
import type { HairBitmapSprite } from './hairSprites';

export type HdOutfitSpriteId =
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
  | 'genz_y2k_female';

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

const HOODIE_M_PALETTE: Record<string, string> = {
  O: '#1B120E', // Crisp dark pixel outline
  D: '#232B42', // Deep navy shadow
  N: '#2E3956', // Classic navy colorblock
  L: '#425175', // Soft navy shoulder highlight
  S: '#CBD5E1', // Crisp cool white shading / hood crease
  C: '#E2E8F0', // Soft light grey-white seam
  W: '#F8FAFC', // Crisp bright hoodie white
  P: '#FFFFFF', // Pure white highlight
};

const LEN_GAU_NAU_PALETTE: Record<string, string> = {
  O: '#1B120E', // Crisp dark outline
  S: '#C8BCB0', // Warm oatmeal shadow / ribbing
  C: '#E5DCD2', // Oatmeal-cream knit sweater base
  W: '#F4EDE4', // Soft ivory knit highlight
  P: '#FFFBF5', // Bright cream highlight
  K: '#2A160B', // Deep espresso bear outline & eyes/nose
  B: '#7C4E31', // Teddy bear warm brown fur
  T: '#A9744E', // Teddy bear inner ear tan
  M: '#F6E8D8', // Teddy bear cream muzzle
  R: '#E5988B', // Teddy bear rosy cheek
};

const BE_HOA_PALETTE: Record<string, string> = {
  O: '#1B120E', // Crisp outline
  S: '#CBD5E1', // Sailor collar shadow / blouse pleat
  F: '#F1F5F9', // Crisp soft white sailor blouse
  W: '#FFFFFF', // Pure white highlight
  D: '#C46C78', // Deep dusty-rose bow shadow
  P: '#EB9AA4', // Pastel blush pink bow
  L: '#F9C4CB', // Soft pink bow highlight
  B: '#B99173', // Beige crossbody strap shadow
  E: '#DFC0A5', // Warm cream-beige strap highlight
};

const CATSHIRT_PALETTE: Record<string, string> = {
  O: '#1B120E', // Crisp outline
  K: '#1E1F24', // Deep charcoal shadow
  D: '#2B2D34', // Matte charcoal-black t-shirt base
  M: '#3C3F48', // Soft shoulder / fold midtone
  H: '#4B4E58', // Subtle neckline highlight
  W: '#FFFFFF', // Crisp pure white cat face line-art
  C: '#CBD5E1', // Subtle light accent
};

const XUONG_PHO_PALETTE: Record<string, string> = {
  O: '#1B120E', // Crisp dark outline
  W: '#FFFFFF', // Pure white tee highlight
  F: '#F8FAFC', // Bright cotton streetwear tee
  C: '#E2E8F0', // Soft cotton drape fold
  S: '#CBD5E1', // Subtle underarm & hem shading
  D: '#1E293B', // Dark slate chest patch / rim
  K: '#1B1D24', // Charcoal-black sling strap shadow
  B: '#353844', // Medium charcoal strap highlight
  H: '#64748B', // Strap edge stitch accent
};

const CARDIGAN_TRI_THUC_PALETTE: Record<string, string> = {
  O: '#1B120E', // Crisp dark outline
  W: '#FFFFFF', // Crisp collar shirt & double knit stripes
  E: '#E2E8F0', // Shirt collar shadow
  C: '#CBD5E1', // Inner collar shade
  N: '#232942', // Preppy deep navy knit sweater vest
  D: '#171C30', // Deep navy fold / shadow
  L: '#364063', // Soft knit shoulder midtone
  T: '#1B2238', // Knit tie body
  G: '#FACC15', // Gold academy shield border
  Y: '#FEF08A', // Gold shield sparkle
  B: '#92400E', // Shield inner crest warm bronze
};

const TUOI_TRE_MALE_PALETTE: Record<string, string> = {
  O: '#1B120E', // Crisp dark outline
  W: '#FFFFFF', // Crisp pure white cotton tee
  F: '#F8FAFC', // Bright cotton base
  C: '#E2E8F0', // Soft fold shade
  S: '#CBD5E1', // Neckline & hem crease
  R: '#EF4444', // Vibrant fresh red heart
  P: '#FCA5A5', // Soft rosy heart shine
  D: '#B91C1C', // Deep crimson heart shading
};

const TUOI_TRE_FEMALE_PALETTE: Record<string, string> = {
  O: '#1B120E', // Crisp dark outline
  K: '#1B1C22', // Deep charcoal shadow
  D: '#262832', // Sleek black tee body
  M: '#393C4A', // Soft cotton shoulder highlight
  H: '#4D5163', // Subtle highlight
  C: '#E2E8F0', // Silver necklace chain
  G: '#FDE68A', // Warm gold pendant accent
  W: '#FFFFFF', // Sparkling necklace diamond point
};

const GENZ_STREET_MALE_PALETTE: Record<string, string> = {
  O: '#1B120E', // Crisp dark outline
  K: '#29362C', // Deep sage-olive lapel / pocket shadow
  D: '#3E5042', // Sage-olive denim shade
  G: '#5B7360', // Trendy dusty sage-olive overshirt body
  L: '#78947D', // Soft olive shoulder & flap highlight
  W: '#FFFFFF', // Crisp white inner tee
  C: '#E2E8F0', // Soft white cotton crease
  S: '#CBD5E1', // Brushed silver snap button
};

const GENZ_Y2K_FEMALE_PALETTE: Record<string, string> = {
  O: '#1B120E', // Crisp dark outline
  D: '#7C5FC2', // Deep pastel-lilac knit shade
  P: '#B296F2', // Trendy pastel lavender-lilac zip-top
  L: '#D4C3FF', // Soft lilac highlight
  W: '#FFFFFF', // Crisp white Y2K piping & inner tee
  C: '#E2E8F0', // Inner tee shadow
  R: '#F472B6', // Cute pastel-pink chest heart badge
  S: '#FDE68A', // Delicate gold zipper detail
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
  hoodie_m_male: {
    frontPalette: HOODIE_M_PALETTE,
    backPalette: HOODIE_M_PALETTE,
    front: {
      ox: 38,
      oy: 49,
      rows: [
        // 20 columns inside x=38..57: natural curved navy raglan sleeves framing soft-white hoodie + 'M' crest
        '...OOOO......OOOO...', // y=49: navy hood top around neck
        '..ONNNNO....ONNNNO..', // y=50: navy hood sides
        '.ONLLNNNOOOONNNLLNO.', // y=51: navy yoke meets neckline
        'ONNNNLLNSSSSNLLNNNNO', // y=52: curved navy raglan shoulder yoke
        'DNNNNSWWWWWWWWWSNNND', // y=53: raglan sweeps smoothly around white chest
        'DNNNSWWCWWWWWWCWSNND', // y=54: delicate vertical drawstrings at cols 7 & 12
        'DNNSWWWCWWWWWWCWWSND', // y=55: drawstring tips + tapering raglan
        'DNNSWWWSWWWWWWCWWSND', // y=56: gentle raglan armpit blend
        'DNWWWWWWWWWWNNWNNWND', // y=57: crisp navy 'M' crest tucked inside chest
        'CSWWWWWWWWWWNWNWNWSC', // y=58: soft edge shading + M diagonal stroke
        'CWWWWWWWWWWNWNWNWWWC', // y=59: M middle V-dip
        'CWWWWWWWWWWNWWWNWWWC', // y=60: M bottom legs
        'CWWWWWWWWWWWWWWWWWWC', // y=61
        'CWWWWWWWWWWWWWWWWWWC', // y=62
        'CWWPPPPPPPPPPPPPPWWC', // y=63: soft cotton volume highlight
        'CWWWWWWWWWWWWWWWWWWC', // y=64
        'CWWWWCCCCCCCCCCWWWWC', // y=65: subtle centered kangaroo pocket top seam
        'CWWWCPPPPPPPPPPCWWWC', // y=66: gentle angled pocket seams
        'SWWCWWWWWWWWWWWWCWWS', // y=67: soft rounded lower fold
        'SWWCWWWWWWWWWWWWCWWS', // y=68
        'SSCCCCCCCCCCCCCCCCSS', // y=69: soft waist gather above ribbing
        'SCWWWWWWWWWWWWWWWWCS', // y=70: hoodie ribbed waist
        'CCWWWWWWWWWWWWWWWWCC', // y=71: crisp white ribbed hem
        'SSCCCCCCCCCCCCCCCCSS', // y=72: hem bottom shading
        'DDDDDDDDDDDDDDDDDDDD', // y=73: clean hem border
      ],
    },
    back: {
      ox: 38,
      oy: 49,
      rows: [
        '...OOOOOOOOOOOOOO...', // y=49: back hood top outline
        '..OWWWWWWWWWWWWWWO..', // y=50: folded crisp white hood
        '.OWPPPPPPPPPPPPPPWO.', // y=51: hood volume highlight
        'DNNOWWWWWWWWWWWWONND', // y=52: navy shoulders flanking white hood
        'DNLLOWWWWWWWWWWOLLND', // y=53
        'DNNNOWWWWWWWWWWONNND', // y=54
        'DNNNNOCWWWWWWCONNNND', // y=55: rounded hood tip
        'DNNNNNOCSSCCSCONNNND', // y=56: hood bottom shading
        'DNNNNNNOOOOOOOONNNND', // y=57: crisp folded hood outline
        'DNNNNNNNNNNNNNNNNNND', // y=58: deep navy back
        'DNNNNNNNNNNNNNNNNNND', // y=59
        'DNNNNLLLLNNNNLLLLNND', // y=60: subtle back shoulder folds
        'DNNNNNNNNNNNNNNNNNND', // y=61
        'DNNNNNNNNNNNNNNNNNND', // y=62
        'DNNNNNNNNNNNNNNNNNND', // y=63
        'DDNNNNNNNNNNNNNNNNDD', // y=64
        'DDNNNNNDNNNNDNNNNNDD', // y=65: subtle vertical crease
        'DDNNNNNNNNNNNNNNNNDD', // y=66
        'DDNNNNNNNNNNNNNNNNDD', // y=67
        'DDNNNNNNNNNNNNNNNNDD', // y=68
        'DDNNNNNNNNNNNNNNNNDD', // y=69
        'DDDDDDDDDDDDDDDDDDDD', // y=70: navy hem seam
        'WWWWWWWWWWWWWWWWWWWW', // y=71: crisp white ribbed hem
        'SSSSSSSSSSSSSSSSSSSS', // y=72: hem fold shade
        'DDDDDDDDDDDDDDDDDDDD', // y=73: hem bottom border
      ],
    },
  },
  len_gau_nau_male: {
    frontPalette: LEN_GAU_NAU_PALETTE,
    backPalette: LEN_GAU_NAU_PALETTE,
    front: {
      ox: 38,
      oy: 49,
      rows: [
        // 20 columns inside x=38..57: oatmeal-cream knit hoodie + cute 8x7 teddy bear chest patch
        '...OOOO......OOOO...', // y=49: cozy hoodie collar
        '..OCCWWO....OWWCCO..', // y=50
        '.OCWWCCOOOOOOCCWWCO.', // y=51: cream hood brim around neck
        'SCWWCCCCCCCCCCCCWWCS', // y=52: knit shoulder top
        'SWWWCCCCCCCCCCCCWWWS', // y=53: soft oatmeal sweater chest
        'SCCCCCCCCCCCCCCCCCCS', // y=54
        'SCCCCCCCCCCKKCCKKCCS', // y=55: cute bear ear tops outline
        'SCCCCCCCCCKTBKKBTKCS', // y=56: tan bear ears + head top
        'SCCCCCCCCCKBBBBBBKCS', // y=57
        'SCCCCCCCCCKBKBBKBKCS', // y=58: dark bear eyes
        'SCCCCCCCCCKRBMMBRKCS', // y=59: rosy cheeks R + cream snout MM
        'SCCCCCCCCCKBMKKMBKCS', // y=60: cute dark nose KK inside cream muzzle
        'SCCCCCCCCCCKKKKKKCCS', // y=61: rounded bear chin
        'SCCCCCCCCCCCCCCCCCCS', // y=62
        'SCCCCCCCCCCCCCCCCCCS', // y=63
        'SCWWWWWWWWWWWWWWWWCS', // y=64: gentle sweater fold
        'SCCCCCCCCCCCCCCCCCCS', // y=65
        'SCCCCCCCCCCCCCCCCCCS', // y=66
        'SSCCCCCCCCCCCCCCCCSS', // y=67
        'SSCCCCCCCCCCCCCCCCSS', // y=68
        'SSCCCCCCCCCCCCCCCCSS', // y=69
        'SSSSSSSSSSSSSSSSSSSS', // y=70: knit waistband seam
        'CWSCWSCWSCWSCWSCWSCW', // y=71: textured knit ribbing
        'CCCCCCCCCCCCCCCCCCCC', // y=72: oatmeal ribbed hem
        'SSSSSSSSSSSSSSSSSSSS', // y=73: hem shadow edge
      ],
    },
    back: {
      ox: 38,
      oy: 49,
      rows: [
        '...OOOOOOOOOOOOOO...', // y=49: back hood top outline
        '..OWWWWWWWWWWWWWWO..', // y=50: oatmeal folded hood
        '.OWPPPPPPPPPPPPPPWO.', // y=51
        'SCWOCWWWWWWWWWWCOWCS', // y=52: shoulder knit + hood side
        'SWWOCWWWWWWWWWWCOWWS', // y=53
        'SCCOCCCCCCCCCCCCOCCS', // y=54
        'SCCCOCCCCCCCCCCOCCCS', // y=55
        'SCCCCOCSSSSSSSOCCCCS', // y=56: hood fold shading
        'SCCCCCOOOOOOOOCCCCCS', // y=57: hood fold outline
        'SCCCCCCCCCCCCCCCCCCS', // y=58
        'SCCCCCCCCCCCCCCCCCCS', // y=59
        'SCCCWWWWCCCCWWWWCCCS', // y=60: subtle back knit folds
        'SCCCCCCCCCCCCCCCCCCS', // y=61
        'SCCCCCCCCCCCCCCCCCCS', // y=62
        'SCCCCCCCCCCCCCCCCCCS', // y=63
        'SSCCCCCCCCCCCCCCCCSS', // y=64
        'SSCCCCCSCCCCSCCCCCSS', // y=65
        'SSCCCCCCCCCCCCCCCCSS', // y=66
        'SSCCCCCCCCCCCCCCCCSS', // y=67
        'SSCCCCCCCCCCCCCCCCSS', // y=68
        'SSCCCCCCCCCCCCCCCCSS', // y=69
        'SSSSSSSSSSSSSSSSSSSS', // y=70: knit hem seam
        'CWSCWSCWSCWSCWSCWSCW', // y=71: textured knit ribbing
        'CCCCCCCCCCCCCCCCCCCC', // y=72
        'SSSSSSSSSSSSSSSSSSSS', // y=73
      ],
    },
  },
  be_hoa_female: {
    frontPalette: BE_HOA_PALETTE,
    backPalette: BE_HOA_PALETTE,
    front: {
      ox: 38,
      oy: 49,
      rows: [
        // 20 columns inside x=38..57: crisp white sailor blouse + pastel-pink bow + beige crossbody strap
        '....OOOO....OOOO....', // y=49: sailor collar top
        '...OWWWSO..OSWWWO...', // y=50: sailor lapel fold
        '..OWWWFFO..OFFWWWO..', // y=51
        '.OBEWFFOOOOOOFFWWWO.', // y=52: beige strap begins at left shoulder (col 2..3)
        'SWBEEFOLPOOPLOOFFFFS', // y=53: symmetrical sailor bow top rim
        'SWFBEOPLDDDDLPOFFFFS', // y=54: puffy pink bow loops + central knot
        'SWWFFOPLPDDPLPOFFFFS', // y=55: lower bow loops & knot
        'SFFFFFOOOOOOOOFFFFFS', // y=56: clean bottom outline of bow
        'SFFFFFBOPLOOPLOFFFFS', // y=57: pink bow tails flanking center
        'SFFFFFFBEOOOOPOFFFFS', // y=58: strap emerges cleanly below left tail
        'SFFFFFFFBEOOOFFFFFFS', // y=59: strap continues diagonally
        'SFFFFFFFFBEOFFFFFFFS', // y=60
        'SFFFFFFFFFBEOFFFFFFS', // y=61
        'SSFFFFFFFFFBEOFFFFSS', // y=62
        'SSFFFFFFFFFFBEOFFFSS', // y=63
        'SSFFFFFFFFFFFBEOFFSS', // y=64
        'SSFFFFFFFFFFFFBEOFSS', // y=65
        'SSFFFFFFFFFFFFFBEESS', // y=66: strap meets bunny hip bag at right hip
        'SSFFFFFFFFFFFFFFBESS', // y=67
        'SSFFFFFFFFFFFFFFFBES', // y=68
        'SSSSSSSSSSSSSSSSSSSS', // y=69: tucked waist into pink pleated skirt
      ],
    },
    back: {
      ox: 38,
      oy: 49,
      rows: [
        '....OOOOOOOOOOOO....', // y=49: back sailor collar edge
        '...OWWWWWWWWWWWWO...', // y=50
        '..OWWWWWWWWWWWWWWO..', // y=51: wide square sailor collar back
        '.OWWWWWWWWWWWWWBEBO.', // y=52: beige strap begins at right shoulder
        'SOWWWWWWWWWWWWBEBWSF', // y=53: wide crisp white sailor collar
        'SOFFFFFFFFFFFFBEBFSF', // y=54
        'SOFFFFFFFFFFFBEBFFOS', // y=55
        'SOSSSSSSSSSSBEBSSSOS', // y=56: sailor collar bottom fold
        'SFOOOOOOOOOOBEBFOOFS', // y=57: sailor collar outline + strap
        'SFFFFFFFFFBEBFFFFFFS', // y=58
        'SFFFFFFFFBEBFFFFFFFS', // y=59
        'SFFFFFFFBEBFFFFFFFFS', // y=60
        'SSFFFFFBEBFFFFFFFFSS', // y=61
        'SSFFFFBEBFFFFFFFFFSS', // y=62
        'SSFFFBEBFFFFFFFFFFSS', // y=63
        'SSFFBEBFFFFFFFFFFFSS', // y=64
        'SSFBEEFFFFFFFFFFFFSS', // y=65
        'SSBEOFFFFFFFFFFFFFSS', // y=66
        'SBEOFFFFFFFFFFFFFFSS', // y=67: strap meets bunny hip bag at left hip
        'BEOFFFFFFFFFFFFFFFSS', // y=68
        'SSSSSSSSSSSSSSSSSSSS', // y=69: tucked waist into pink pleated skirt
      ],
    },
  },
  catshirt_male: {
    frontPalette: CATSHIRT_PALETTE,
    backPalette: CATSHIRT_PALETTE,
    front: {
      ox: 38,
      oy: 49,
      rows: [
        // 20 columns inside x=38..57: matte charcoal-black tee + crisp white cat face line-art
        '....OOO......OOO....', // y=49: crew-neck collar sides
        '...ODDDDOOOODDDDO...', // y=50: ribbed crew-neck curve
        '..ODMMHHHHHHHHMMOD..', // y=51: collar highlight
        '.ODMMDDDDDDDDDDMMOD.', // y=52: shoulder curve
        'KDDDDDDDDDDDDDDDDDDK', // y=53
        'KDDDDDDDDDDDDDDDDDDK', // y=54
        'KDDDDDDDDDDDDDDDDDDK', // y=55
        'KDDDDDDDDDDDDDDDDDDK', // y=56
        'KDDDDDDDDDDDDDDDDDDK', // y=57
        'KDDDDDDWDDDDWDDDDDDK', // y=58: cat ear tips
        'KDDDDDWWCWWCWWDDDDDK', // y=59: cat ears + head top contour
        'KDDDDDWDDDDDDWDDDDDK', // y=60: cat forehead
        'KDDDDDWDWDDWDWDDDDDK', // y=61: cute cat eyes
        'KDDDDDWDDWWDDWDDDDDK', // y=62: tiny white cat nose/snout
        'KDDDDDDWDDDDWDDDDDDK', // y=63: rounded cat cheeks
        'KDDDDDDDWWWWDDDDDDDK', // y=64: cat chin contour
        'KDDDDDDDDDDDDDDDDDDK', // y=65
        'KDDDDDDDDDDDDDDDDDDK', // y=66
        'KKDDDDDDDDDDDDDDDDKK', // y=67
        'KKDDDDDDDDDDDDDDDDKK', // y=68
        'KKDDDDDDDDDDDDDDDDKK', // y=69
        'KKDDDDDDDDDDDDDDDDKK', // y=70
        'KKDDDDDDDDDDDDDDDDKK', // y=71: tee hem fold
        'KKKKKKKKKKKKKKKKKKKK', // y=72
        'OOOOOOOOOOOOOOOOOOOO', // y=73: clean tee hem border
      ],
    },
    back: {
      ox: 38,
      oy: 49,
      rows: [
        '....OOOOOOOOOOOO....', // y=49: back crew collar
        '...OHHHHHHHHHHHHO...', // y=50
        '..ODMMMMMMMMMMMMOD..', // y=51: shoulder highlight
        '.ODDDDDDDDDDDDDDDOD.', // y=52
        'KDDMMDDDDDDDDDDMMDDK', // y=53: subtle shoulder folds
        'KDDDDDDDDDDDDDDDDDDK', // y=54
        'KDDDDDDDDDDDDDDDDDDK', // y=55
        'KDDDDDDDDDDDDDDDDDDK', // y=56
        'KDDDDDDDDDDDDDDDDDDK', // y=57
        'KDDDDDDDDDDDDDDDDDDK', // y=58
        'KDDDDDDDDDDDDDDDDDDK', // y=59
        'KDDDDDDDDDDDDDDDDDDK', // y=60
        'KDDDDDDDDDDDDDDDDDDK', // y=61
        'KDDDDDDDDDDDDDDDDDDK', // y=62
        'KDDDDDDDDDDDDDDDDDDK', // y=63
        'KKDDDDDDDDDDDDDDDDKK', // y=64
        'KKDDDMMDDDDDDMMDDDKK', // y=65: subtle back drape
        'KKDDDDDDDDDDDDDDDDKK', // y=66
        'KKDDDDDDDDDDDDDDDDKK', // y=67
        'KKDDDDDDDDDDDDDDDDKK', // y=68
        'KKDDDDDDDDDDDDDDDDKK', // y=69
        'KKDDDDDDDDDDDDDDDDKK', // y=70
        'KKDDDDDDDDDDDDDDDDKK', // y=71
        'KKKKKKKKKKKKKKKKKKKK', // y=72
        'OOOOOOOOOOOOOOOOOOOO', // y=73
      ],
    },
  },
  xuong_pho_male: {
    frontPalette: XUONG_PHO_PALETTE,
    backPalette: XUONG_PHO_PALETTE,
    front: {
      ox: 38,
      oy: 49,
      rows: [
        // 20 columns inside x=38..57: relaxed white streetwear tee + small chest patch + charcoal crossbody sling strap
        '....OOO......OOO....', // y=49: crew collar sides
        '...OCWCOOOOOOOCWCO..', // y=50: crisp crew neckline
        '..OBBWWCCCCCCWWWWWO.', // y=51: sling strap begins at left shoulder
        '.OBKBBWWWWWWWWWWWWWO', // y=52
        'CWKBKBBWWWWWWWWWWWWC', // y=53: diagonal crossbody strap
        'CWWKBKBBWWWWWWWWWWWC', // y=54
        'CWWWKBKBBWWWWWWWWWWC', // y=55
        'CWWWWKBKBBWWOKKOWWWC', // y=56: streetwear dark chest emblem
        'CWWWWWKBBBWWOOWOWWWC', // y=57: micro highlight inside chest patch
        'CWWWWWWKBKBBWWWWWWWC', // y=58
        'CWWWWWWWKBKBBWWWWWWC', // y=59
        'CWWWWWWWWKBKBBWWWWWC', // y=60
        'CWWWWWWWWWKBKBBWWWWC', // y=61
        'CWWWWWWWWWWKBKBBWWWC', // y=62
        'CWWWWWWWWWWWKBKBBWWC', // y=63
        'CWWWWWWWWWWWWKBKBBWC', // y=64
        'CFFFFFFFFFFFFFKBKBBF', // y=65: soft drape fold + strap reaching pouch
        'CFFFFFFFFFFFFFFKBKBB', // y=66
        'CFFFFFFFFFFFFFFFKBKB', // y=67
        'CCFFFFFFFFFFFFFFFKBK', // y=68: sling strap meets hip bag
        'SSFFFFFFFFFFFFFFFFSS', // y=69: relaxed street tee lower drape
        'CCWWWWWWWWWWWWWWWWCC', // y=70
        'CFFFFFFFFFFFFFFFFFFC', // y=71: tee hem fold
        'SSCCCCCCCCCCCCCCCCSS', // y=72
        'OOOOOOOOOOOOOOOOOOOO', // y=73: clean tee bottom outline
      ],
    },
    back: {
      ox: 38,
      oy: 49,
      rows: [
        '....OOOOOOOOOOOO....', // y=49: back crew collar outline
        '...OWWWWWWWWWWWWO...', // y=50
        '..OCFFFFFFFFFFFFBBO.', // y=51: sling strap from right shoulder
        '.OCFFFFFFFFFFFFKBKBO', // y=52
        'CFFFFFFFFFFFFFKBKBFC', // y=53
        'CFFFFFFFFFFFFKBKBFFC', // y=54
        'CFFFFFFFFFFFKBKBFFFC', // y=55
        'CFFFFFFFFFFKBKBFFFFC', // y=56
        'CFFFFFFFFFKBKBFFFFFC', // y=57
        'CFFFFFFFFKBKBFFFFFFC', // y=58
        'CFFFFFFFKBKBFFFFFFFC', // y=59
        'CFFFFFFKBKBFFFFFFFFC', // y=60
        'CFFFFFKBKBFFFFFFFFFC', // y=61
        'CFFFFKBKBFFFFFFFFFFC', // y=62
        'CFFFKBKBFFFFFFFFFFFC', // y=63
        'CFFKBKBFFFFFFFFFFFFC', // y=64
        'CFKBKBFFFFFFFFFFFFFC', // y=65
        'CKBKBFFFFFFFFFFFFFFC', // y=66
        'KBKBFFFFFFFFFFFFFFFC', // y=67: strap meets hip bag on left hip
        'BKBFFFFFFFFFFFFFFFCC', // y=68
        'SSFFFFFFFFFFFFFFFFSS', // y=69
        'CCWWWWWWWWWWWWWWWWCC', // y=70
        'CFFFFFFFFFFFFFFFFFFC', // y=71
        'SSCCCCCCCCCCCCCCCCSS', // y=72
        'OOOOOOOOOOOOOOOOOOOO', // y=73
      ],
    },
  },
  cardigan_tri_thuc_male: {
    frontPalette: CARDIGAN_TRI_THUC_PALETTE,
    backPalette: CARDIGAN_TRI_THUC_PALETTE,
    front: {
      ox: 38,
      oy: 49,
      rows: [
        // 20 columns inside x=38..57: preppy navy V-neck knit vest over crisp white shirt & tie + gold shield + double hem stripes
        '....OOO......OOO....', // y=49: crisp shirt collar wings
        '...OWWWO....OWWWO...', // y=50
        '..ONCWWECCCCEWWCNO..', // y=51: white V-neck trim & shirt collar
        '.ONNWWEWOTTOWEWWNO..', // y=52: navy knit tie knot
        'DNNNLWWEWTTWEWWLNNND', // y=53: preppy V-neck opening
        'DNNNNCWWOOTOWWCLLLLD', // y=54: tie peeking inside V
        'DNNNLLCWOTTOWCLLLLND', // y=55
        'DNNNLLLCWOOWCLLLLNND', // y=56: V-neck base
        'DNNNNLLLCWWCGGGDNNND', // y=57: gold academy shield crest top
        'DNNNNLLLLCCGBYGNNNND', // y=58: gold shield sparkle
        'DNNNNNNNNNNGGGGNNNND', // y=59: gold shield middle
        'DNNNNNNNNNNNGGNNNNND', // y=60: gold shield tip
        'DNNNNNNNNNNNNNNNNNND', // y=61
        'DNNNNLLLLNNLLLLNNNND', // y=62: subtle knit ribs
        'DNNNNNNNNNNNNNNNNNND', // y=63
        'DDNNNNNNNNNNNNNNNNDD', // y=64
        'DDNNNNNNNNNNNNNNNNDD', // y=65
        'DDNNNNNNNNNNNNNNNNDD', // y=66
        'DDNNNNNNNNNNNNNNNNDD', // y=67
        'DDDDDDDDDDDDDDDDDDDD', // y=68: vest ribbing top seam
        'WWWWWWWWWWWWWWWWWWWW', // y=69: crisp first horizontal white stripe
        'DDDDDDDDDDDDDDDDDDDD', // y=70: navy stripe between white trims
        'WWWWWWWWWWWWWWWWWWWW', // y=71: crisp second horizontal white stripe
        'DDDDDDDDDDDDDDDDDDDD', // y=72: vest ribbed waist
        'OOOOOOOOOOOOOOOOOOOO', // y=73: clean outline border
      ],
    },
    back: {
      ox: 38,
      oy: 49,
      rows: [
        '....OOOOOOOOOOOO....', // y=49: crisp shirt back collar
        '...OWWWWWWWWWWWWO...', // y=50: white shirt collar edge
        '..ONWWWWWWWWWWWWNO..', // y=51: white V-trim around back neck
        '.ONNCCCCCCCCCCCCNNO.', // y=52: double stripe collar trim
        'DNNNWWWWWWWWWWWWNNND', // y=53: upper back white trim line
        'DNNNLLLLLLLLLLLLNNND', // y=54
        'DNNNNNNNNNNNNNNNNNND', // y=55
        'DNNNNNNNNNNNNNNNNNND', // y=56
        'DNNNNLLLLNNLLLLNNNND', // y=57: subtle knit back shading
        'DNNNNNNNNNNNNNNNNNND', // y=58
        'DNNNNNNNNNNNNNNNNNND', // y=59
        'DNNNNNNNNNNNNNNNNNND', // y=60
        'DNNNNNNNNNNNNNNNNNND', // y=61
        'DNNNNNNNNNNNNNNNNNND', // y=62
        'DNNNNNNNNNNNNNNNNNND', // y=63
        'DDNNNNNNNNNNNNNNNNDD', // y=64
        'DDNNNNDNNNNNNDNNNNDD', // y=65: subtle vertical seam
        'DDNNNNNNNNNNNNNNNNDD', // y=66
        'DDNNNNNNNNNNNNNNNNDD', // y=67
        'DDDDDDDDDDDDDDDDDDDD', // y=68: vest ribbing seam
        'WWWWWWWWWWWWWWWWWWWW', // y=69: first horizontal white stripe
        'DDDDDDDDDDDDDDDDDDDD', // y=70
        'WWWWWWWWWWWWWWWWWWWW', // y=71: second horizontal white stripe
        'DDDDDDDDDDDDDDDDDDDD', // y=72
        'OOOOOOOOOOOOOOOOOOOO', // y=73
      ],
    },
  },
  tuoi_tre_male: {
    frontPalette: TUOI_TRE_MALE_PALETTE,
    backPalette: TUOI_TRE_MALE_PALETTE,
    front: {
      ox: 38,
      oy: 49,
      rows: [
        // 20 columns inside x=38..57: fresh white everyday tee + vibrant red pixel heart chest print
        '....OOO......OOO....', // y=49: crew collar sides
        '...OCWCOOOOOOCWCO...', // y=50: crew neckline
        '..OCWWCCCCCCCCWWCO..', // y=51: shoulder drape
        '.OCWWWWWWWWWWWWWWCO.', // y=52
        'CWWWWWWWWWWWWWWWWWWC', // y=53
        'CWWWWWWWWWWWWWWWWWWC', // y=54
        'CWWWWWWWWWWWWWWWWWWC', // y=55
        'CWWWWWWWWWWWWRWRWWWC', // y=56: symmetric red pixel heart top lobes (cols 13 & 15)
        'CWWWWWWWWWWWRPRRRWWC', // y=57: heart highlight & plump width (cols 12..16)
        'CWWWWWWWWWWWRRRRRDWC', // y=58: heart middle
        'CWWWWWWWWWWWWRRDWWWC', // y=59: heart taper (cols 13..15)
        'CWWWWWWWWWWWWWWDWWWC', // y=60: crisp heart bottom tip at col 14
        'CWWWWWWWWWWWWWWWWWWC', // y=61
        'CWWWWWWWWWWWWWWWWWWC', // y=62
        'CWWFFFFFFFFFFFFFFWWC', // y=63: natural cotton crease
        'CWWWWWWWWWWWWWWWWWWC', // y=64
        'CWWWWWWWWWWWWWWWWWWC', // y=65
        'CWWWWWWWWWWWWWWWWWWC', // y=66
        'CCFFFFFFFFFFFFFFFFCC', // y=67
        'SSWWWWWWWWWWWWWWWWSS', // y=68
        'CCFFFFFFFFFFFFFFFFCC', // y=69
        'CWWWWWWWWWWWWWWWWWWC', // y=70
        'SSCCCCCCCCCCCCCCCCSS', // y=71: stitched tee hem
        'CCCCCCCCCCCCCCCCCCCC', // y=72
        'OOOOOOOOOOOOOOOOOOOO', // y=73: clean hem border
      ],
    },
    back: {
      ox: 38,
      oy: 49,
      rows: [
        '....OOOOOOOOOOOO....', // y=49
        '...OWWWWWWWWWWWWO...', // y=50
        '..OCFFFFFFFFFFFFCO..', // y=51
        '.OCWWWWWWWWWWWWWWCO.', // y=52
        'CWWFFFFFFFFFFFFFFWWC', // y=53
        'CWWWWWWWWWWWWWWWWWWC', // y=54
        'CWWWWWWWWWWWWWWWWWWC', // y=55
        'CWWWWWWWWWWWWWWWWWWC', // y=56
        'CWWWWWWWWWWWWWWWWWWC', // y=57
        'CWWWWWWWWWWWWWWWWWWC', // y=58
        'CWWWWWWWWWWWWWWWWWWC', // y=59
        'CWWWWWWWWWWWWWWWWWWC', // y=60
        'CWWFFFFFFFFFFFFFFWWC', // y=61
        'CWWWWWWWWWWWWWWWWWWC', // y=62
        'CCWWWWWWWWWWWWWWWWCC', // y=63
        'CCWFFCWWWWWWWWCFFWCC', // y=64: subtle back drape folds
        'CCWWWWWWWWWWWWWWWWCC', // y=65
        'CCWWWWWWWWWWWWWWWWCC', // y=66
        'CCFFFFFFFFFFFFFFFFCC', // y=67
        'SSWWWWWWWWWWWWWWWWSS', // y=68
        'CCFFFFFFFFFFFFFFFFCC', // y=69
        'CWWWWWWWWWWWWWWWWWWC', // y=70
        'SSCCCCCCCCCCCCCCCCSS', // y=71
        'CCCCCCCCCCCCCCCCCCCC', // y=72
        'OOOOOOOOOOOOOOOOOOOO', // y=73
      ],
    },
  },
  tuoi_tre_female: {
    frontPalette: TUOI_TRE_FEMALE_PALETTE,
    backPalette: TUOI_TRE_FEMALE_PALETTE,
    front: {
      ox: 38,
      oy: 49,
      rows: [
        // 20 columns inside x=38..57: sleek charcoal-black tee with delicate collarbone necklace (tucked into skirt waist y=69)
        '....OOO......OOO....', // y=49: crew neckline sides
        '...ODDDDOOOODDDDO...', // y=50: collar edge
        '..ODMCHHHHHHHHCMDO..', // y=51: delicate silver chain starts at collarbone
        '.ODMMDCDDDDDDCDMMDO.', // y=52: necklace curving down cleanly
        'KDDDDDDCCGGCCDDDDDDK', // y=53: necklace gold centerpiece top
        'KDDDDDDDDWWDDDDDDDDK', // y=54: sparkling pendant gem
        'KDDDDDDDDGGDDDDDDDDK', // y=55: gold pendant setting
        'KDDDDDDDDDDDDDDDDDDK', // y=56
        'KDDDDDDDDDDDDDDDDDDK', // y=57
        'KDDDDDDDDDDDDDDDDDDK', // y=58
        'KDDDDDDDDDDDDDDDDDDK', // y=59
        'KDDDDDDDDDDDDDDDDDDK', // y=60
        'KDDDDDDDDDDDDDDDDDDK', // y=61
        'KDDDMMDDDDDDDDMMDDDK', // y=62: subtle fitted tee highlight
        'KDDDDDDDDDDDDDDDDDDK', // y=63
        'KKDDDDDDDDDDDDDDDDKK', // y=64
        'KKDDDDDDDDDDDDDDDDKK', // y=65
        'KKDDDDDDDDDDDDDDDDKK', // y=66
        'KKDDDDDDDDDDDDDDDDKK', // y=67
        'KKDDDDDDDDDDDDDDDDKK', // y=68
        'KKKKKKKKKKKKKKKKKKKK', // y=69: tucked neatly into black skirt waist
      ],
    },
    back: {
      ox: 38,
      oy: 49,
      rows: [
        '....OOOOOOOOOOOO....', // y=49: back crew collar
        '...OHHHHHHHHHHHHO...', // y=50
        '..ODMMMMMMMMMMMMOD..', // y=51: shoulder highlight
        '.ODDDDDDDDDDDDDDDOD.', // y=52
        'KDDMMDDDDDDDDDDMMDDK', // y=53: subtle shoulder drape
        'KDDDDDDDDDDDDDDDDDDK', // y=54
        'KDDDDDDDDDDDDDDDDDDK', // y=55
        'KDDDDDDDDDDDDDDDDDDK', // y=56
        'KDDDDDDDDDDDDDDDDDDK', // y=57
        'KDDDDDDDDDDDDDDDDDDK', // y=58
        'KDDDDDDDDDDDDDDDDDDK', // y=59
        'KDDDDDDDDDDDDDDDDDDK', // y=60
        'KDDDDDDDDDDDDDDDDDDK', // y=61
        'KDDDMMDDDDDDDDMMDDDK', // y=62
        'KDDDDDDDDDDDDDDDDDDK', // y=63
        'KKDDDDDDDDDDDDDDDDKK', // y=64
        'KKDDDDDDDDDDDDDDDDKK', // y=65
        'KKDDDDDDDDDDDDDDDDKK', // y=66
        'KKDDDDDDDDDDDDDDDDKK', // y=67
        'KKDDDDDDDDDDDDDDDDKK', // y=68
        'KKKKKKKKKKKKKKKKKKKK', // y=69: tucked neatly into skirt waist
      ],
    },
  },
  genz_street_male: {
    frontPalette: GENZ_STREET_MALE_PALETTE,
    backPalette: GENZ_STREET_MALE_PALETTE,
    front: {
      ox: 38,
      oy: 49,
      rows: [
        // 20 columns inside x=38..57: sage-olive open overshirt layered over crisp white inner tee
        '....OOO......OOO....', // y=49: overshirt collar sides
        '...OGGGOOOOOOGGGO...', // y=50: open collar & white crew neck
        '..OGLLGWWWWWWGLLGO..', // y=51: shoulder drape & inner tee
        '.OGGGGDWWWWWWGDGGGO.', // y=52
        'KGGGGGDWWWWWWGDGGGGK', // y=53: lapel framing center white tee
        'GGGGGGDWWWWWWGDGGGGG', // y=54
        'GGLLLGDWWWWWWGDLLLGG', // y=55: dual chest pocket flap highlights
        'GGDDDGDWWCCWWGDDDDGG', // y=56: pocket flap shadow & tee crease
        'GGGSGGDWWWWWWGDGGSGG', // y=57: brushed silver chest pocket snaps
        'GGDDDGDWWWWWWGDDDDGG', // y=58: stitched pocket bottom seam
        'GGGGGGDWWWWWWGDGGGGG', // y=59
        'GGGGGGDWWWWWWGDGGGGG', // y=60
        'GGGGGGDWWWWWWGDGGGGG', // y=61
        'DDDDGGDWWCCWWGDGGDDD', // y=62: natural fabric fold
        'GGGGGGDWWWWWWGDGGGGG', // y=63
        'GGGGGGDWWWWWWGDGGGGG', // y=64
        'GGGGGGDWWWWWWGDGGGGG', // y=65
        'GGGGGGDWWWWWWGDGGGGG', // y=66
        'DDDDGGDWWCCWWGDGGDDD', // y=67: waist drape crease
        'GGGGGGDWWWWWWGDGGGGG', // y=68
        'GGGGGGDWWWWWWGDGGGGG', // y=69
        'DDDDDDKCCCCCCKDDDDDD', // y=70: stitched jacket & tee hem seam
        'GGGGGGKWWWWWWKGGGGGG', // y=71: clean layered white inner tee hem
        'DDDDDDKCCCCCCKDDDDDD', // y=72: hem trim
        'OOOOOOOOOOOOOOOOOOOO', // y=73: clean bottom border
      ],
    },
    back: {
      ox: 38,
      oy: 49,
      rows: [
        '....OOOOOOOOOOOO....', // y=49: back overshirt collar
        '...OGGGGGGGGGGGGO...', // y=50
        '..OLLLLLLLLLLLLLLO..', // y=51: back collar & shoulder highlight
        '.OGGGGGGGGGGGGGGGGO.', // y=52
        'KDDDDDDDDDDDDDDDDDDK', // y=53: back yoke seam line
        'GGGGGGGGGGGGGGGGGGGG', // y=54
        'GGGGGGGGGGGGGGGGGGGG', // y=55
        'GGGGGGGGGGGGGGGGGGGG', // y=56
        'GGGLLGGGGGGGGGGLLGGG', // y=57: subtle shoulder pleats
        'GGGGGGGGGGGGGGGGGGGG', // y=58
        'GGGGGGGGGGGGGGGGGGGG', // y=59
        'GGGGGGGGGGGGGGGGGGGG', // y=60
        'GGGGGGGGGGGGGGGGGGGG', // y=61
        'GGGGGGGGGGGGGGGGGGGG', // y=62
        'DDDGGGGGGGGGGGGGGDDD', // y=63: natural fabric fold
        'GGGGGGGGGGGGGGGGGGGG', // y=64
        'GGGGGGGGGGGGGGGGGGGG', // y=65
        'GGGGGGGGGGGGGGGGGGGG', // y=66
        'DDDDDDDDDDDDDDDDDDDD', // y=67
        'GGGGGGGGGGGGGGGGGGGG', // y=68
        'GGGGGGGGGGGGGGGGGGGG', // y=69
        'DDDDDDDDDDDDDDDDDDDD', // y=70: overshirt lower yoke
        'GGGGGGGGGGGGGGGGGGGG', // y=71
        'CCCCCCCCCCCCCCCCCCCC', // y=72: inner white tee layer peeking at hem
        'OOOOOOOOOOOOOOOOOOOO', // y=73
      ],
    },
  },
  genz_y2k_female: {
    frontPalette: GENZ_Y2K_FEMALE_PALETTE,
    backPalette: GENZ_Y2K_FEMALE_PALETTE,
    front: {
      ox: 38,
      oy: 49,
      rows: [
        // 20 columns inside x=38..57: pastel lilac cropped Y2K zip-top (y=49..69 above high-waist cargo pants)
        '....OOO......OOO....', // y=49: zip-collar sides
        '...OPWPOOOOOOPWPO...', // y=50: inner white baby-tee neckline
        '..OPLWWCCCCCCWWLPO..', // y=51: white V-neck trim & shoulder highlight
        '.OPPPPDWWSSWWDPPPPO.', // y=52: gold zipper collar pull
        'DPPPPPPPPCDPPPPPPPPD', // y=53: sleek silver-lilac zip seam
        'PPWPPPPPPDCPPRPRPWPP', // y=54: white Y2K vertical piping & mini pink heart top
        'PPWPPPPPPCDPPRRRPWPP', // y=55: cute centered pastel heart emblem
        'PPWPPPPPPDCPPPRPPWPP', // y=56: heart tip
        'PPWPPPPPPCDPPPPPPWPP', // y=57
        'PPWPPPPPPDCPPPPPPWPP', // y=58
        'PPWPPPPPPCDPPPPPPWPP', // y=59
        'PPWPPPPPPDCPPPPPPWPP', // y=60
        'PPWPPPPPPCDPPPPPPWPP', // y=61
        'PPWLLPPPPDCPPPPLLWPP', // y=62: cropped knit fold highlight
        'DDWPPPPPPCDPPPPPPWDD', // y=63
        'DDWPPPPPPDCPPPPPPWDD', // y=64
        'DDWPPPPPPCDPPPPPPWDD', // y=65: piping finishes cleanly above ribbed hem
        'DDDDDDDDDSCDDDDDDDDD', // y=66: ribbed waist cuff top + metal zip stop
        'DDLLLLLLLSSLLLLLLLDD', // y=67: continuous lilac ribbed cropped hem
        'DDDDDDDDDDDDDDDDDDDD', // y=68: hem trim
        'OOOOOOOOOOOOOOOOOOOO', // y=69: clean cropped border meeting high waist
      ],
    },
    back: {
      ox: 38,
      oy: 49,
      rows: [
        '....OOOOOOOOOOOO....', // y=49: back collar
        '...OPPPPPPPPPPPPO...', // y=50
        '..OLLLLLLLLLLLLLLO..', // y=51: lilac shoulder highlight
        '.OPPPPPPPPPPPPPPPPO.', // y=52
        'DPWPPPPPPPPPPPPPPWPD', // y=53: back Y2K vertical piping
        'PPWPPPPPPPPPPPPPPWPP', // y=54
        'PPWPPPPPPPPPPPPPPWPP', // y=55
        'PPWPPPPPPPPPPPPPPWPP', // y=56
        'PPWPPPPPPPPPPPPPPWPP', // y=57
        'PPWPPPPPPPPPPPPPPWPP', // y=58
        'PPWPPPPPPPPPPPPPPWPP', // y=59
        'PPWPPPPPPPPPPPPPPWPP', // y=60
        'PPWPPPPPPPPPPPPPPWPP', // y=61
        'PPWLLPPPPPPPPPPLLWPP', // y=62: cropped knit fold
        'DDWPPPPPPPPPPPPPPWDD', // y=63
        'DDWPPPPPPPPPPPPPPWDD', // y=64
        'DDWPPPPPPPPPPPPPPWDD', // y=65
        'DDDDDDDDDDDDDDDDDDDD', // y=66: continuous ribbed waist cuff top
        'DDLLLLLLLLLLLLLLLLDD', // y=67: continuous lilac ribbed cropped hem
        'DDDDDDDDDDDDDDDDDDDD', // y=68
        'OOOOOOOOOOOOOOOOOOOO', // y=69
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
