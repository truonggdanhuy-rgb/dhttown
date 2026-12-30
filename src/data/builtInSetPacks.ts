import ongTrumFemaleSheetUrl from '../assets/ong_trum_female_sheet.png';
import {
  registerUnifiedHeadwearPack,
  registerUnifiedOutfitPack,
  SleeveConfigSpec,
  UnifiedHeadwearDefinition,
  UnifiedOutfitDefinition,
  UnifiedOutfitVfxSpec,
} from '../engine/unifiedOutfitEngine';

const OUTLINE = '#1B120E';

// ============================================================================
// 1. THƯỢNG QUAN (SUPREME)
// ============================================================================

const THUONG_QUAN_HAT_PALETTE: Record<string, string> = {
  O: '#0B0D14',
  D: '#171B26',
  B: '#252B3B',
  M: '#363E52',
  H: '#4C566E',
  G: '#FACC15',
  Q: '#D97706',
  W: '#FEF08A',
  R: '#DC2626',
  C: '#991B1B',
  K: '#181412',
  S: '#2C2521',
};

const THUONG_QUAN_ROBE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  N: '#112257',
  B: '#1E3A8A',
  L: '#2C56C4',
  H: '#4D7AE8',
  C: '#991B1B',
  R: '#DC2626',
  P: '#F87171',
  Q: '#B45309',
  G: '#FACC15',
  W: '#FEF08A',
  J: '#34D399',
};

const THUONG_QUAN_DEF: UnifiedOutfitDefinition = {
  id: 'thuong_quan',
  setId: 'thuong_quan',
  topId: 'thuong_quan_top',
  bottomId: 'thuong_quan_bottom',
  hairStyle: 'thuong_quan_hair',
  fullSetCheck: { setId: 'thuong_quan', hairStyle: 'thuong_quan_hair' },
  hair: {
    front: [
      {
        ox: 16,
        oy: 4,
        palette: THUONG_QUAN_HAT_PALETTE,
        rows: [
          '.........................OOOOOOOOOOOOOO.........................',
          '.......................OODDDDDDDDDDDDDDOO.......................',
          '......................ODDBBBBBBBBBMMMMBBDO......................',
          '.....................ODBBBBBBBBBBBMMMMMMBDO.....................',
          '.....................ODBBBBBBBBBBBMMMMMMBDO.....................',
          '.....................ODBBBBBBBBBBBBBBBBBBDO.....................',
          '.....................ODDDDDDBBBBBBBBBBDDDDO.....................',
          '....................OODDDDDDDDDDDDDDDDDDDDOO....................',
          '.................OOODDDMMMMMMMMMMMMMMMMMMDDDDOOO................',
          '...............OODDBBMMHHHHHHHHHHHHHHHHHHMMBBBDDOO..............',
          '..............ODBMMMMMMMMBBBBBBBBBBBBBBMMMMMMMMBDO..............',
          '..OOOOOO.....ODBBBBBBBBBBBBBQQGGGGQQBBBBBBBBBBBBBDO.....OOOOOO..',
          '.ODBBBBDO....ODBBBBBBBQBBBBQQRRRRRRQQBBBBQBBBBBBBDO....ODBBBBDO.',
          'ODBMHHHMBDOOOODBBBBBBWGBBBBQQRRRRRRQQBBBBGWBBBBBBDOOOODBMHHHMBDO',
          'ODBMBBBMBBDDDDDBBBBBBBBBBBBQQGGGGGGQQBBBBBBBBBBBBDDDDDBBMBBBMBDO',
          'ODBMBRGBBMBBBBDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDBBBBMBBGRBMBDO',
          'ODBMBGRBBMBBBBDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDBBBBMBBRGBMBDO',
          'ODBBBBBBBBBBBDOBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDOBBBBBBBBBBBBDO',
          '.ODDDDDDDDDDDO.OKKKKKKDDDDDDDDDDDDDDDDDDDDKKKKKKO.ODDDDDDDDDDDO.',
          '..OOOOOOOOOOO..OKSSSKKKKKKKKKKKKKKKKKKKKKKKKSSSKO..OOOOOOOOOOO..',
          '...............OKKKKKK......................KKKKKO..............',
          '...............OKKSKO........................OKSKO..............',
          '..............OKSKKO..........................OKSKO.............',
          '..............OKKKO............................OKKO.............',
          '..............OKKO..............................OKO.............',
          '..............OKKO..............................OKO.............',
          '...............OO................................O..............',
        ],
      },
    ],
    back: [
      {
        ox: 16,
        oy: 4,
        palette: THUONG_QUAN_HAT_PALETTE,
        rows: [
          '.........................OOOOOOOOOOOOOO.........................',
          '.......................OODDDDDDDDDDDDDDOO.......................',
          '......................ODDBBBBBBBBBMMMMBBDO......................',
          '.....................ODBBBBBBBBBBBMMMMMMBDO.....................',
          '.....................ODBBBBBBBBBBBMMMMMMBDO.....................',
          '.....................ODBBBBBBBBBBBBBBBBBBDO.....................',
          '.....................ODDDDDDBBBBBBBBBBDDDDO.....................',
          '....................OODDDDDDDDDDDDDDDDDDDDOO....................',
          '.................OOODDDMMMMMMMMMMMMMMMMMMDDDDOOO................',
          '...............OODDBBMMHHHHHHHHHHHHHHHHHHMMBBBDDOO..............',
          '..............ODBMMMMMMMMBBBBBBBBBBBBBBMMMMMMMMBDO..............',
          '..OOOOOO.....ODBBBBBBBBBBBBQQGGGGGGQQBBBBBBBBBBBBDO.....OOOOOO..',
          '.ODBBBBDO....ODBBBBBBBBBBBBQRRRRRRRRQBBBBBBBBBBBBDO....ODBBBBDO.',
          'ODBMHHHMBDOOOODBBBBBBBBBBBBQQGGGGGGQQBBBBBBBBBBBBDOOOODBMHHHMBDO',
          'ODBMBBBMBBDDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDBBMBBBMBDO',
          'ODBMBRGBBMBBBBDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDBBBBMBBGRBMBDO',
          'ODBMBGRBBMBBBBDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDBBBBMBBRGBMBDO',
          'ODBBBBBBBBBBBDOBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDOBBBBBBBBBBBBDO',
          '.ODDDDDDDDDDDO.OKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKO.ODDDDDDDDDDDO.',
          '..OOOOOOOOOOO..OKKSSKKKKKKKKKKKKKKKKKKKKKKKKSSKKO..OOOOOOOOOOO..',
          '...............OKSSSKKKKKKKKKKKKKKKKKKKKKKKKSSSKO...............',
          '..............OKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKO..............',
          '..............OKKKKKSSKKKKKKKKKKKKKKKKKKKKSSKKKKKO..............',
          '..............OKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKO..............',
          '..............OKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKO..............',
          '..............OKKKKKKKSSKKKKKKKKKKKKKKKKSSKKKKKKKO..............',
          '..............OKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKO..............',
          '...............OKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKO...............',
          '...............OKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKO...............',
          '................OKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKO................',
          '................OKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKO................',
          '.................OKKKKKKKKKKKKKKKKKKKKKKKKKKKKO.................',
          '..................OKKKKKKKKKKKKKKKKKKKKKKKKKKO..................',
          '...................OKKKKKKKKKKKKKKKKKKKKKKKKO...................',
          '....................OOOOOOOOOOOOOOOOOOOOOOOO....................',
        ],
      },
    ],
  },
  top: {
    sleeves: {
      outlineRadius: 4.1,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        { ratio: 0.78, radius: 3.1, color: '#991B1B', endCapRadius: 2.5, endCapColor: '#DC2626' },
        {
          ratio: 0.67,
          radius: 3.3,
          color: '#D97706',
          cuffRect: { dx: -2, dy: 0, w: 5, h: 1, color: '#FACC15', glintDy: -1, glintColor: '#FEF08A' },
        },
        { ratio: 0.60, radius: 3.3, color: '#112257' },
        { ratio: 0.60, radius: 2.7, color: '#1E3A8A', offsetX: 0, endOffsetX: 0.2, offsetY: -0.2 },
        { ratio: 0.60, radius: 1.2, color: '#4D7AE8', offsetX: -0.4, endOffsetX: -0.2, offsetY: -0.6 },
      ],
    },
    front: [
      {
        ox: 36,
        oy: 51,
        palette: THUONG_QUAN_ROBE_PALETTE,
        rows: [
          '.....OOCCCCCCCCCCOO.....',
          '....OCRRRRRRRRRRRRCO....',
          '...OBBCRRRPPPPRRRCBBO...',
          '..OBBBCCRRRRRRRRCCBBBO..',
          '..OBLBBCCQGGGGQCCBBBLO..',
          '..OBLBBBNQGGGGQNBBLBBO..',
          '..OBBBBNNWGWWGWNNBBBBO..',
          '..OBBBBNNGWRRWGNNBBBBO..',
          '..OBBBBNNQGGGGQNNBBBBO..',
          '..OBLBBBNQQQQQQNBBLBBO..',
          '..OBLBBBBBBBBBBBBBBBLO..',
          '..OBBBBBLLBBBBLLBBBBBO..',
          '..OBBBBBBBBBBBBBBBBBBO..',
          '..OBBBBBBLLLLLLBBBBBBO..',
          '..OCCCCCCCCCCCCCCCCCCO..',
          '..OCRRRQQGGGGGGQQRRRCO..',
          '..OCRPRQGGWWWWGGQRPRCO..',
          '..ORRRRQQGGGGGGQQRRRRO..',
          '..OCCCCQQQQQQQQQQCCCCO..',
          '..OBBBBBBBBBBBBBBBBBBO..',
        ],
      },
    ],
    back: [
      {
        ox: 36,
        oy: 51,
        palette: THUONG_QUAN_ROBE_PALETTE,
        rows: [
          '.....OOCCCCCCCCCCOO.....',
          '....OCRRRRRRRRRRRRCO....',
          '...OBBCCCCCCCCCCCCBBO...',
          '..OBBBBBBBBBBBBBBBBBBO..',
          '..OBLBBBNQGGGGQNBBLBBO..',
          '..OBLBBBNWGWWGWNBBBLBO..',
          '..OBBBBNNWGWWGWNNBBBBO..',
          '..OBBBBNNGGGGGGNBBBBBO..',
          '..OBBBBNNQGGGGQNNBBBBO..',
          '..OBLBBBBQQQQQQBBBBLBO..',
          '..OBLBBBBBBBBBBBBBBBLO..',
          '..OBBBBBLLBBBBLLBBBBBO..',
          '..OBBBBBBBBBBBBBBBBBBO..',
          '..OBBBBBBLLLLLLBBBBBBO..',
          '..OCCCCCCCCCCCCCCCCCCO..',
          '..OCRRRQQGGGGGGQQRRRCO..',
          '..OCRRRQQGWWWWGQQRRRCO..',
          '..ORRRRQQGGGGGGQQRRRRO..',
          '..OCCCCQQQQQQQQQQCCCCO..',
          '..OBBBBBBBBBBBBBBBBBBO..',
        ],
      },
    ],
  },
  bottomSkirt: {
    front: [
      {
        ox: 34,
        oy: 71,
        palette: THUONG_QUAN_ROBE_PALETTE,
        rows: [
          '...OBBBBBBBBBBBBBBBBBBBBBO..',
          '...OBLBBBBBBBBBBBBBBBBBLBO..',
          '..OOBLLBBBBBBBBBBBBBBLLBOO..',
          '..OCBBBLBBBBBBBBBBBBBLBBCO..',
          '..OCBBBBLLBBBBBBBBLLBBBBCO..',
          '.OOCBBBBBBBBBBBBBBBBBBBBCOO.',
          '.OCRRBBBBBBNBBBBBNBBBBBBRCO.',
          '.OCRRBBBBQGBBBBBBGQBBBBRRCO.',
          '.OCRGQBBGGWGBBBBGWGGBBQGRCO.',
          'OOCRGQGWGGBBQGGQBBGGWGQGRCOO',
          'OCRGGQGBBGWGGWWGGWGBBGQGGRCO',
          'OCQGGQGQQGGGGWWGGGGQQGQGGQCO',
          'OCWGGQGGGGGGGGGGGGGGGGQGGWCO',
          '.OGGQQGGRRRGGGGGGGRRRGGQQGO.',
          '.OQQ..ORRRRRRRRRRRRRRO..QQO.',
          '..O...ORRRCCCCCCCRRRO...OO..',
          '......OOOOOOOOOOOOOOO.......',
        ],
      },
    ],
    back: [
      {
        ox: 34,
        oy: 71,
        palette: THUONG_QUAN_ROBE_PALETTE,
        rows: [
          '...OBBBBBBBBBBBBBBBBBBBBBO..',
          '...OBLBBBBBBBBBBBBBBBBBLBO..',
          '..OOBLLBBBBBBBBBBBBBBLLBOO..',
          '..OCBBBBBBBBBBBBBBBBBBBBCO..',
          '..OCBBBBBBBBBBBBBBBBBBBBCO..',
          '.OOCBBBBBBBBBBBBBBBBBBBBCOO.',
          '.OCRRBBBBBBBBBBBBBBBBBBRRCO.',
          '.OCRRBBBBQGGGGGGGGQBBBBRRCO.',
          '.OCRBBBBGGWWWWWWWWGGBBBBRCO.',
          'OOCRGQBGGGQQQQQQQQGGGBQGRCOO',
          'OCRGGQGGGBBBBBBBBBBGGGQGGRCO',
          'OCQGGQQGGGGGGGGGGGGGGQQGGQCO',
          'OCWGGGGGGGGWWWWWWGGGGGGGGWCO',
          '.OGGQQQQGGCCCCCCCCGGQQQQGGO.',
          '.OQQ...ORRRRRRRRRRRRO...QQO.',
          '..O....ORRRCCCCCCCRRO....O..',
          '.......OOOOOOOOOOOOOO.......',
        ],
      },
    ],
    frontSit: [
      {
        ox: 34,
        oy: 71,
        palette: THUONG_QUAN_ROBE_PALETTE,
        rows: [
          '...OBBBBBBBBBBBBBBBBBBBBBO..',
          '...OBLBBBBBBBBBBBBBBBBBLBO..',
          '..OOBLLBBBBBBBBBBBBBBLLBOO..',
          '..OCBBBBQGBBBBBBBBGQBBBBCO..',
          '..OCRBBGGWGBBBBBBGWGGGBBRCO.',
          '.OOCRGGGGGGGGWWGGGGGGGGRCOO.',
          '.OCQQGGQQGGGGGGGGGGQQGGQQCO.',
          '.OOWWQQGGGRRRRRRRRGGGQQWWOO.',
          '..OOOOOOOOOOOOOOOOOOOOOOOO..',
        ],
      },
    ],
    backSit: [
      {
        ox: 34,
        oy: 71,
        palette: THUONG_QUAN_ROBE_PALETTE,
        rows: [
          '...OBBBBBBBBBBBBBBBBBBBBBO..',
          '...OBLBBBBBBBBBBBBBBBBBLBO..',
          '..OOBLLBBBBBBBBBBBBBBLLBOO..',
          '..OCBBBBQGBBBBBBBBGQBBBBCO..',
          '..OCRBBGGWGBBBBBBGWGGGBBRCO.',
          '.OOCRGGGGGGGGWWGGGGGGGGRCOO.',
          '.OCQQGGQQGGGGGGGGGGQQGGQQCO.',
          '.OOWWQQGGGRRRRRRRRGGGQQWWOO.',
          '..OOOOOOOOOOOOOOOOOOOOOOOO..',
        ],
      },
    ],
  },
  boots: {
    ops: [
      { kind: 'rect', dx: 0, dy: -5, w: 7, h: 4, color: OUTLINE },
      { kind: 'rect', dx: 1, dy: -5, w: 5, h: 1, color: '#D97706' },
      { kind: 'rect', dx: 3, dy: -5, w: 1, h: 1, color: '#FACC15' },
      { kind: 'rect', dx: 1, dy: -4, w: 5, h: 3, color: '#181C26' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#3C4459', backColor: '#2B3142' },
      { kind: 'rect', dx: 2, dy: -3, w: 1, h: 1, color: '#64748B', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: '#090B10' },
    ],
  },
};

// ============================================================================
// 2. PHÚC THẦN (SUPREME)
// ============================================================================

const PHUC_THAN_HAT_PALETTE: Record<string, string> = {
  O: '#1B120E',
  D: '#7F1D1D',
  C: '#991B1B',
  R: '#DC2626',
  L: '#EF4444',
  P: '#FCA5A5',
  Q: '#92400E',
  A: '#D97706',
  G: '#FACC15',
  W: '#FEF08A',
  U: '#FFFFFF',
  J: '#E11D48',
  V: '#9F1239',
  K: '#090B10',
  X: '#131722',
  B: '#1E2433',
  M: '#2E374D',
  N: '#47546E',
};

const PHUC_THAN_BLACK_HAIR_PALETTE: Record<string, string> = {
  K: '#090B10',
  S: '#0F131C',
  M: '#161B26',
  B: '#1E2433',
  H: '#333D54',
};

const PHUC_THAN_RIBBON_PALETTE: Record<string, string> = {
  O: '#064E3B',
  D: '#047857',
  T: '#10B981',
  L: '#34D399',
  H: '#A7F3D0',
  G: '#FACC15',
};

const PHUC_THAN_ROBE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  D: '#7F1D1D',
  C: '#991B1B',
  R: '#DC2626',
  L: '#EF4444',
  Q: '#B45309',
  G: '#FACC15',
  W: '#FEF08A',
  J: '#E11D48',
};

const PHUC_THAN_SKIRT_SIT_ROWS = [
  '...ORRRRRQQGGGGQQRRRRRO...',
  '...ORRRRCQGGWWGGQCRRRRO...',
  '..OORLRRCQGGGGGGQCRRLROO..',
  '..OCRGQRCQGGWWGGQCRQGRCO..',
  '..OCRGWRCQGGGGGGQCRWGRCO..',
  '.OOCRGGQCQGGWWGGQCQGGRCOO.',
  '.OCQQQQQQQQQQQQQQQQQQQQCO.',
  '.OOGGGGGGGGGGGGGGGGGGGGO..',
  '..OOOOOOOOOOOOOOOOOOOOOO..',
];

const PHUC_THAN_DEF: UnifiedOutfitDefinition = {
  id: 'phuc_than',
  setId: 'phuc_than',
  topId: 'phuc_than_top',
  bottomId: 'phuc_than_bottom',
  hairStyle: 'phuc_than_hair',
  fullSetCheck: { setId: 'phuc_than', hairStyle: 'phuc_than_hair' },
  hair: {
    frontBehind: [
      {
        ox: 21,
        oy: 0,
        rows: [],
        palette: PHUC_THAN_BLACK_HAIR_PALETTE,
        baseSheetHairId: 'm_fluffy_mop',
        baseSheetVariant: 'frontBehind',
        sliceStart: 0,
      },
    ],
    front: [
      {
        ox: 21,
        oy: 16,
        rows: [],
        palette: PHUC_THAN_BLACK_HAIR_PALETTE,
        baseSheetHairId: 'm_fluffy_mop',
        baseSheetVariant: 'front',
        sliceStart: 16,
      },
      {
        ox: 12,
        oy: -9,
        mirrored: true,
        palette: PHUC_THAN_HAT_PALETTE,
        rows: [
          '..................................OO',
          '.................................OGW',
          '................................OAGU',
          '................................OAGW',
          '.................................QGG',
          '...............................OOAQQ',
          '.............................OOCRRRR',
          '............................OCRRRRLL',
          '...........................ORRRRRRPL',
          '...........................ORRRRRRPL',
          '..........................OCRRRRRRLL',
          '..........................OCCRRRRRRR',
          '..........................ODDCCCCCRR',
          '..........................OQQGGGGGGQ',
          '........................OOOGGWWWWGGG',
          '......................OOCRRRRRQQGGGG',
          '.....................OCRRRRRRLLRRRRR',
          '....................OCRRRRRRRPLRRRRR',
          '....................ORRRRRRRRRRRRRRR',
          '....................OCCRRRRRRRRRRRRR',
          '...................OOQQGGGGGGGGGGGGG',
          '..................OOGWWWWWWWWGGGGGGG',
          '.....OOOOOO......OCRRRRRRRRRRRRRRRRR',
          '...OOGGGGGGOO...OCRRRRRRRRLLLLRRRRRR',
          '..OGGWWAAWWGGO..ORRRRRRRRRRRRRRRRRRR',
          '.OGGWQAOOAQWGGOOOQQQQQQQQGGGGGGGGGGG',
          '.OGGAO....OAGGGGAAAGGGGGGGGGWWGGGGJV',
          'OGGWQ......QWGGOOGGGGGWWGGGGGGWWGGUJ',
          'OGWGQ......QGWGOGGGWWGGGGGGGQQGGGGJJ',
          'OGWAO......OAWGOOGGGGGGGGGGGQQGGGGJV',
          'OGGQA......AQGGOGGQQQGGGGGGGWWGGGGQQ',
          '.OGGQAOOOOAQGGOOQQQQQQQGGGGGGGGGGGQQ',
          '.OOGGGGGGGGGGOO.....................',
          '..OOGGGGGGGGOO......................',
          '....OOOOOOOO........................',
        ],
      },
      {
        ox: 30,
        oy: 39,
        mirrored: true,
        palette: PHUC_THAN_HAT_PALETTE,
        rows: [
          '.............KKKKK',
          '.....KKKKKKKXXBBBM',
          '...KKXXBBBBMMBBBBM',
          '..KXBBBBMMNNNNMMBB',
          '.KXBBBMMBBBBBBBBBB',
          '.KXBBBBBBBBBBMMBBB',
          '.KXXBBBBBBBXBBBBBB',
          '..KKXXBBBBBXBBBBMM',
          '....KKXBBBBXBBBBBB',
          '....OKXBBBBXBBBBBB',
          '....OKXXBBBXBBBBBM',
          '.....OKXBBBXBBBBBB',
          '.....OKXBBBXBBBBBM',
          '.....OKXXBBXXBBBBM',
          '......OKXBBBXBBBBB',
          '......OKXXBBXBBBBB',
          '.......OKKBBXBBBBB',
          '........OKKXXBBBBM',
          '.........OKKKXBBBB',
          '............OKXBBB',
          '.............OKXBB',
          '..............OKXK',
          '...............OKK',
        ],
      },
    ],
    back: [
      {
        ox: 25,
        oy: 16,
        rows: [],
        palette: PHUC_THAN_BLACK_HAIR_PALETTE,
        baseSheetHairId: 'm_fluffy_mop',
        baseSheetVariant: 'back',
        sliceStart: 13,
      },
      {
        ox: 12,
        oy: -9,
        mirrored: true,
        palette: PHUC_THAN_HAT_PALETTE,
        rows: [
          '..................................OO',
          '.................................OGW',
          '................................OAGU',
          '................................OAGW',
          '.................................QGG',
          '...............................OOAQQ',
          '.............................OOCRRRR',
          '............................OCRRRRLL',
          '...........................ORRRRRRPL',
          '...........................ORRRRRRPL',
          '..........................OCRRRRRRLL',
          '..........................OCCRRRRRRR',
          '..........................ODDCCCCCRR',
          '..........................OQQGGGGGGQ',
          '........................OOOGGWWWWGGG',
          '......................OOCRRRRRQQGGGG',
          '.....................OCRRRRRRLLRRRRR',
          '....................OCRRRRRRRPLRRRRR',
          '....................ORRRRRRRRRRRRRRR',
          '....................OCCRRRRRRRRRRRRR',
          '...................OOQQGGGGGGGGGGGGG',
          '..................OOGWWWWWWWWGGGGGGG',
          '.....OOOOOO......OCRRRRRRRRRRRRRRRRR',
          '...OOGGGGGGOO...OCRRRRRRRRLLLLRRRRRR',
          '..OGGWWAAWWGGO..ORRRRRRRRRRRRRRRRRRR',
          '.OGGWQAOOAQWGGOOOQQQQQQQQGGGGGGGGGGG',
          '.OGGAO....OAGGGGAAGGGGGGGGGGGGQQGGGG',
          'OGGWQ......QWGGOOGGGGQQQQGGGGGGGGGGG',
          'OGWGQ......QGWGOGGGGGGGGGGGGGGGWWGGG',
          'OGWAO......OAWGOOGGGGGGGGGGGGGGGGGGG',
          'OGGQA......AQGGOGGQQQGGGGGGGGGGGGQQQ',
          '.OGGQAOOOOAQGGOOQQQQQQGGGGGGGGGGQQQQ',
          '.OOGGGGGGGGGGOO.....................',
          '..OOGGGGGGGGOO......................',
          '....OOOOOOOO........................',
        ],
      },
    ],
  },
  behindBody: [
    {
      ox: 2,
      oy: 24,
      mirrored: true,
      palette: PHUC_THAN_RIBBON_PALETTE,
      rows: [
        '.............OOOOOOOOOOO......................',
        '...........OOHHLLLLLTTTTDDO...................',
        '.........OOHLLTTTTTTTTTTDDDDO.................',
        '........OHHLTTTTDDDDTTTTTTTDDDO...............',
        '.......OHLLTTTDDDOOODTTTTTTTTDDO..............',
        '......OHLTTTDDDO....OODTTTTTTTTDO.............',
        '.....OHLTTTDDDO.......ODTTTTTTTTDO............',
        '.....OLTTTTDDO.........ODTTTTTTTTDO...........',
        '....OHLTTTTDO...........ODTTTTTTTTDO..........',
        '....OLTTTTDDO............ODTTTTTTTTDO.........',
        '....OLTTTTDO..............ODTTTTTTTDO.........',
        '....OLTTTTDO...............ODTTTTTTDO.........',
        '....OHTTTTDO................ODTTTTTDO.........',
        '.....OLTTTDO.................ODTTTTDO.........',
        '.....OLTTTDO..................ODTTTDO.........',
        '.....OHTTTDDO..................ODTTDO.........',
        '......OLTTTDO...................ODTDO.........',
        '......OHTTTDDO...................ODDO.........',
        '.......OLTTTTDO...................OOO.........',
        '.......OHTTTTTDO..............................',
        '........OLTTTTTDO.............................',
        '........OHTTTTTTDO............................',
        '.........OLTTTTTTDO...........................',
        '.........OHTTTTTTTDO..........................',
        '..........OLTTTTTTTDO.........................',
        '..........OHTTTTTTTTDO........................',
        '...........OLTTTTTTTTDO.......................',
        '...........OHTTTTTTTTTDO......................',
        '............OLTTTTTTTTTDO.....................',
        '............OHTTTTTTTTTTDO....................',
        '............OOTTTTTTTTTTTDO...................',
        '........OOOOOOOHLTTTTTTTTTDO..................',
        '.....OOOHHLLLLLLTTTTTTTTTTDO..................',
        '...OOHHLLLTTTTTTTTTTDDDDTTDO..................',
        '..OOHLLTTTTTTTDDDDDOOODTTTDO..................',
        '.OHLTTTTTTTDDDOOO....ODTTTDO..................',
        'OHLTTTTTTDDOO.........ODTTDO..................',
        'OLTTTTTDDDO............ODTDO..................',
        'OLTTTTDDO...............ODDO..................',
        'OLTTTDO..................OOO..................',
        'OHTTTDO.......................................',
        'OLTTTDO.......................................',
        'OLTTDO........................................',
        '.OHTDDO.......................................',
        '.OOTTDO.......................................',
        '..OGTTDO......................................',
        '...OGGDO......................................',
        '....OOO.......................................',
      ],
    },
  ],
  top: {
    sleeves: {
      outlineRadius: 4.1,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        { ratio: 0.78, radius: 3.1, color: '#B45309', endCapRadius: 2.5, endCapColor: '#FACC15' },
        {
          ratio: 0.69,
          radius: 3.3,
          color: '#FACC15',
          cuffRect: { dx: -2, dy: 0, w: 5, h: 1, color: '#FEF08A' },
        },
        { ratio: 0.60, radius: 3.3, color: '#991B1B' },
        { ratio: 0.60, radius: 2.7, color: '#DC2626', offsetX: 0, endOffsetX: 0.2, offsetY: -0.2 },
        { ratio: 0.60, radius: 1.2, color: '#EF4444', offsetX: -0.4, endOffsetX: -0.2, offsetY: -0.6 },
      ],
    },
    front: [
      {
        ox: 36,
        oy: 51,
        palette: PHUC_THAN_ROBE_PALETTE,
        rows: [
          '.....OOQQGGGGGGQQOO.....',
          '....OQGGGGWWWWGGGGQO....',
          '...ORRGQGGGGGGGGQGRRO...',
          '..RRRRGGQQGGGGQQGGRRRR..',
          '..LRRRRGQQGGGGQQGRRRRL..',
          '..LRRRRGGWWWWWWGGRRRRL..',
          '..RRRRRGGWGGGGWGGRRRRR..',
          '..RRRRRQQGGGGGGQQRRRRR..',
          '..RRRRRRQQQQQQQQRRRRRR..',
          '..RRRRRLRRRRRRRRLRRRRR..',
          '..RRRRRRRRRRRRRRRRRRRR..',
          '..OCCRRRLLLLLLLLRRRCCO..',
          '..ODCCRRRRRRRRRRRRCCDO..',
          '..OQQQQQQQQQQQQQQQQQQO..',
          '..OGGGGGGGGGGGGGGGGGGO..',
          '..OGGWWGGRRJJRRGGWWGGO..',
          '..OGGGGGGGWWWWGGGGGGGO..',
          '..OQQQQQQQQQQQQQQQQQQO..',
          '..OCRRRRRQQGGQQRRRRRCO..',
          '..ODRRRRRGGGGGGDRRRRDO..',
        ],
      },
    ],
    back: [
      {
        ox: 36,
        oy: 51,
        palette: PHUC_THAN_ROBE_PALETTE,
        rows: [
          '.....OOQQGGGGGGQQOO.....',
          '....OQGGGGGGGGGGGGQO....',
          '...ORRRRRQQGGQQRRRRRO...',
          '..RRRRRRRGWWWWGRRRRRRR..',
          '..LRRRRRGGGGGGGGRRRRRL..',
          '..LRRRRRGWWGGWWGRRRRRL..',
          '..RRRRRRGGGGGGGGRRRRRR..',
          '..RRRRRRQQGGGGQQRRRRRR..',
          '..RRRRRRRRRRRRRRRRRRRR..',
          '..RRRRRLRRRRRRRRLRRRRR..',
          '..RRRRRRRRRRRRRRRRRRRR..',
          '..OCCRRRRRRRRRRRRRRCCO..',
          '..ODCCRRRRRRRRRRRRCCDO..',
          '..OQQQQQQQQQQQQQQQQQQO..',
          '..OGGGGGGGGGGGGGGGGGGO..',
          '..OGGWWGGGGGGGGGGWWGGO..',
          '..OGGGGGGGGGGGGGGGGGGO..',
          '..OQQQQQQQQQQQQQQQQQQO..',
          '..OCRRRRRRRRRRRRRRRRCO..',
          '..ODRRRRRRRRRRRRRRRRDO..',
        ],
      },
    ],
  },
  bottomSkirt: {
    front: [
      {
        ox: 34,
        oy: 71,
        palette: PHUC_THAN_ROBE_PALETTE,
        rows: [
          '...ORRRRRQQGGGGQQRRRRRO...',
          '...ORRRRCQGGWWGGQCRRRRO...',
          '..OORLRRCQGGGGGGQCRRLROO..',
          '..OCRLRRCQGGWWGGQCRRLRCO..',
          '..OCRRRRCQGGGGGGQCRRRRCO..',
          '.OOCRGQRCQGGWWGGQCRQGRCOO.',
          '.OCRGWQRCQGGGGGGQCRQWGRCO.',
          '.OCRGWQRCQGGWWGGQCRQWGRCO.',
          '.OCRGGQRCQGGGGGGQCRQGGRCO.',
          'OOCRGGQRCQGGWWGGQCRQGGRCOO',
          'OCRGWQGRCQGGGGGGQCRGQWGRCO',
          'OCRGWQGRCQGGWWGGQCRGQWGRCO',
          'OCQQQQQQQQQQQQQQQQQQQQQQCO',
          '.OGGGGGGGGGGGGGGGGGGGGGGO.',
          '.OQQWGGGGGGGGGGGGGGGGWQQO.',
          '..OQQQQQQQQQQQQQQQQQQQQO..',
          '...OOOOOOOOOOOOOOOOOOOO...',
        ],
      },
    ],
    back: [
      {
        ox: 34,
        oy: 71,
        palette: PHUC_THAN_ROBE_PALETTE,
        rows: [
          '...ORRRRRRRRRRRRRRRRRRO...',
          '...ORRRRCGGGGGGGGCRRRRO...',
          '..OORLRRCRRRRRRRRCRRLROO..',
          '..OCRRRRCRRRRRRRRCRRRRCO..',
          '..OCRRRRCRRRRRRRRCRRRRCO..',
          '.OOCRGGQCRRRRRRRRCQGGRCOO.',
          '.OCRGWQRRRRRRRRRRRRQWGRCO.',
          '.OCRGWQRRRRRRRRRRRRQWGRCO.',
          '.OCRGGQRRRRRRRRRRRRQGGRCO.',
          'OOCRGGQRRRRRRRRRRRRQGGRCOO',
          'OCRGGQRRRRRRRRRRRRRRQGGRCO',
          'OCRGGQRRRRRRRRRRRRRRQGGRCO',
          'OCQQQQQQQQQQQQQQQQQQQQQQCO',
          '.OGGGGGGGGGGGGGGGGGGGGGGO.',
          '.OQQWGGGGGGGGGGGGGGGGWQQO.',
          '..OQQQQQQQQQQQQQQQQQQQQO..',
          '...OOOOOOOOOOOOOOOOOOOO...',
        ],
      },
    ],
    frontSit: [{ ox: 34, oy: 71, palette: PHUC_THAN_ROBE_PALETTE, rows: PHUC_THAN_SKIRT_SIT_ROWS }],
    backSit: [{ ox: 34, oy: 71, palette: PHUC_THAN_ROBE_PALETTE, rows: PHUC_THAN_SKIRT_SIT_ROWS }],
  },
  boots: {
    ops: [
      { kind: 'rect', dx: 0, dy: -5, w: 7, h: 4, color: OUTLINE },
      { kind: 'rect', dx: 1, dy: -5, w: 5, h: 1, color: '#FACC15' },
      { kind: 'rect', dx: 3, dy: -5, w: 1, h: 1, color: '#FEF08A' },
      { kind: 'rect', dx: 1, dy: -4, w: 5, h: 3, color: '#991B1B' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#EF4444', backColor: '#B91C1C' },
      { kind: 'rect', dx: 2, dy: -3, w: 1, h: 1, color: '#FEF08A', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};

// ============================================================================
// 3 & 4. THỔ DÂN (NAM & NỮ)
// ============================================================================

const THO_DAN_PALETTE: Record<string, string> = {
  O: OUTLINE,
  X: '#482820',
  Z: '#6E462C',
  U: '#8B5B3B',
  N: '#9E6330',
  K: '#865024',
  S: '#A86830',
  C: '#C88840',
  H: '#DC9D54',
  R: '#B83820',
  D: '#8C2412',
  G: '#F8C830',
  W: '#FEF08A',
  A: '#D97706',
  E: '#F8E0C0',
  P: '#D9AF84',
  T: '#2DD4BF',
  B: '#0891B2',
  F: '#FFF6EA',
};

const THO_DAN_SLEEVES = {
  outlineRadius: 3.65,
  outlineRatio: 0.78,
  outlineColor: OUTLINE,
  segments: [
    { ratio: 0.78, radius: 2.75, color: '#A86830' },
    {
      ratio: 0.73,
      radius: 2.8,
      color: '#F8C830',
      cuffRect: { dx: -2, dy: 0, w: 4, h: 1, color: '#FEF08A' },
    },
    { ratio: 0.62, radius: 2.8, color: '#A86830' },
    { ratio: 0.62, radius: 2.25, color: '#C88840', offsetX: 0, endOffsetX: 0.2, offsetY: -0.2 },
    { ratio: 0.62, radius: 1.0, color: '#DC9D54', offsetX: -0.3, endOffsetX: -0.2, offsetY: -0.5 },
  ],
};

const THO_DAN_HIP_CHARM_ROWS = [
  '.OOTBO.',
  '.OTBGO.',
  '.OTBOFO',
  '.OGGOFO',
  '.OTBOFP',
  '.OBB.OP',
  '.OG..OO',
  '.OO....',
];

const THO_DAN_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'tho_dan_female',
  setId: 'tho_dan_female',
  topId: 'tho_dan_female_top',
  bottomId: 'tho_dan_female_bottom',
  hairStyle: 'tho_dan_hair_female',
  hair: {
    frontBehind: [{"ox":6,"oy":34,"palette":{"A":"#1b120e","B":"#4e2820","C":"#52402b","D":"#5d3227","E":"#43332d","F":"#806e64","G":"#6b4f45"},"rows":["ABACCCAABDDDAADDAAADDD........................................BAAAAADAAAAAA","ABA...AADDDDAABDAADABB........................................BAAAAADABBAAA","AA....AADDDDBAAAAADADB........................................DABAABBAABAAA","AA...AAADDDDDAABAADDAB........................................BABBADAABBAAA","AA...AAADDDDDDAAAADDAA........................................ADDAABAABDAAA","AA...AAAADDDDDAAAAADAA........................................ADBAAAABDDAAA","AA...AAAADDDBDBAAAABDA........................................BDAAAAADDDAAA","AA...AAAADDDDBDDAAAADD........................................DAAAAADDDDAAA",".AA..AAAABDDDDBDDAAAAB........................................AAAAADDDDAAAA","..AA.AAAAABDDDDDDDAAAA........................................AAADDDBDDAA.A","...AA.AAAAABBDDDDDBBAA........................................AADDDBBDAAA.A",".......AAAAAAABDDDDBAA........................................ADDDDDDDAA..A","........AAAAAAAAABBBBA........D......................D........DDDDDDDAAA.AA",".........AAAAAAAAAAAAA........AAAAE..............FGAAA........DDDDDAAAA..AA",".......AAAABDDDDDDDAAA........AAAAAAAAAAAAAAAAAAAAAAAA........DAAAAAAA...AA",".......AAAAABDDBDDDDBA........AAAAA............AAAAAAB........AAABDDAAAAAA.",".......AAAAAABBDDBBDDD........AAAAA............AAAAAAD........DDDDDDAAAAA..","........AAAAAABBDDBBDD........ABAAA.............AAAAAB........DDDDDAAAA....",".........AAAAAAAAADDDD........AAAA...............AAAAA........DDDBAAA......","............AAAAAAAAAA........AA...................AAA........AAAAA........","................AAAAAA........AA..................AAAA........AAAA.........","................AAADDD........AA..................AADD........DDAAA........",".................AADBB........AA..................AABD........DDAAA........","..............................A....................AAA.....................","....................................................AA....................."]}],
    front: [{"ox":6,"oy":-13,"palette":{"A":"#1b120e","B":"#5d3328","C":"#7f6235","D":"#fbc776","E":"#f9deac","F":"#c6a267","G":"#f8a843","H":"#dd9c4d","I":"#ea8932","J":"#ae7e28","K":"#9e5808","L":"#874402","M":"#d2a225","N":"#c78712","O":"#a98c50","P":"#eea217","Q":"#fec129","R":"#fede25","S":"#efcc41","T":"#fbe641","U":"#fe7923","V":"#fdba0c","W":"#f5660f","X":"#f88909","Y":"#f9b89e","Z":"#9c6251","a":"#3c727d","b":"#52edf7","c":"#bdbea3","d":"#32a2b3","e":"#0d83b6","f":"#982b17","g":"#c43b18","h":"#cb6015"},"rows":[".................................AAAA........................................","...............................AAAAAAA.......................................","..............................ABBA...........................................",".............................ABBA............................................",".............................ABA.............................................","............................ABBA.............................................","............................ABAA.............................................","..................AA........ABBA....AAAAAAAAAAAAAA...........................","................ACDD........AABAAAAAAAAAAAAAAAAAAAAA.........................","..............AADDDD.........AABAABBBBBBBBBBBBBBBBBAAAA......................",".............AAEDDEA.......AAAAABABBBBBBBBBBBBBBBBBBBBAAA....................",".............AEEDDDA.....AAABBBAAAAAABBBBBBBBBBBBBBBBBBBBAA..................",".......AA...ADDDDEEF....AABBBBBAAAAAAAAABBBBAAAAAAABBBBBBBAA.................","......ADA..CAEDGDDDA..AABBBBBAAABBBBBBBBAABAAAABBBAAABBBBBBBAA...............","......ADDA.ADDDDDDDA.AABBBBAABBBBBBBBBBBBBAABBBBBBBBBAAABBBBBAA..............",".....ADDDDCCHGGDDDACABBBBBABBBBBBBBAAAABBBABBAAABBBBBBBAABBBBBBA.............",".....ADDEEAHIHIIDABABBBBBBBBBBBBAAAAAAAAAAAAAAAAAABBBBBBBBBBBBBBA............",".....AEDEDDJKFCEEEABBBBBABBBBBAABBBBBBBAAAAAABAAAAAABBBBBBBBBBBBBA...........","....ADEDDGGADDEDDDABBBBABBBBBAABBBBBBBBAAAABBBBBBBAAABBBBBBBBBBBBBA..........","....ADGGGGLGDGDDDBBBBBABBBBAABBBBBBBBAAABBABBBBBBBBBAABBBBBBABBBBBAA.........","....AGIIGMNGGDDDOABBBABBBBABBBBBBBBBBAABBBABBBBBBBBBBAABBBBBBBBBBBBAA........","....AGGIGKPNNIPGABBBABBBBABBBBBBBBBBAABBBBABBBBBABBBBBAABBBBBBBBBBBBA........","....AJINIKPNGGQABBBABBBBBBBBBBBBBBBAAABBBABBBBBBABBBBBBAABBBBBBBBBBBAA.......",".....CNKLLNPIINBBBBABBBBBBBBBBBBBBAAABBBBABBBBBBABBBBBBBAABBBBBBBBBBBA.......",".....AMRQSQJIMABBBABBBBBBBBBBBBBBAAAABBBBABBBBBBABBBBBBBBABBBBBBBBBBBA.......","....AQRQQRRPAAABBBABBBBBBBBBBBBBAABAABBBBABBBBBBAABBBBBBBAABBBBBBBBBBAA......","...ALSTUUQQTAAABAABBBBABBBBBBBBAABBABBBBBABBBBBBAABBBBBBBBABBBBBABBBBBA......","...AVRQUUUVRPABBBABBBABBBBBBBBAABBBABBBBBABBBBBBAABBBBBBBBAABBBBABBBBBAA.....","...ARQWVVUQVRABBAABBBABBBBBBBBABBBBABBBBBABBBBBBBABBBBBBBBAABBBBBABBBBBA.....","...ARRXXPURRRABAABBBBBBBBBBBAABBBBAABBBBBABBBBBBBABBBBBBBBBAABBBBAABBBBAA....","...AQRQWWPRRBABABBBBABBBBBBBAABBBBAABBBBBABBBBBBBAABBBBBBBBBABBBBBABBBBAA....","...ASPRXPRQQAAAABBBBABBBBBBAABBBBBAABBBBBAABBBBBBAABBBBBBBBBABBBBBAABBBBA....","....AQQQQQRJAAAABBBAABBBBBAAABBBBBAABBBBBBABBBBBBAABBBBBBBBBAABBBBBABBBBAA...","....AANTQQBAAAABBBBABBBBBBAAABBBBAAABBBBBBABBBBBBBAABBBBBBBBAABBBBBAABBBAA...","......AALBAAAAABBBBABBBBBAAABBBBBAYABBBBBBABBBBBBBAABBBBBBBBBAABBBBBAABBAA...",".......AADAABAABBBBABBBBBAAABBBBBA.AABBBBBAABBBBBBAABBBBBBBBBAABBBBBAABBBMA..","......AAATAAAABBBBBABBBBBAAABBBBA...ABBBBBAABBBBBBAAABBBBBBBBAABBBBBAAAAARA..","......AAAGAAAABBBBBABBBBBAABBBBAA...ABBBBBBAABBBBBAAABBBBBBBBBAABBBBAAAAASA..",".....AAASNAAAABBBBBABBBBAACABBBA.....ABBBBBAABBBBBBAABBBBBBBBBAABBBBBAAAASMA.",".....AAARAAAAABBBBAABBBBAA.ABBBA.....AABBBBBAZBBBBBBABBBBBBBBBAAABBBBAAAAQTA.","....ABASSAAAABBBBBAAABBBAA.ABBBA......ABBBBBAAZBBBBBAABBBBBBBBAAABBBBAAAAQQA.","...ABBASSAAAABBBBBAAABBBAA..ABB........ABBBBBAYBBBBBA.ABBBBBBBBAAABBBAAAAPSA.","..AABAaOAABAABBBBAAAAABBAA..AAA.........ABBBBBA.AAAAA..ABBBBBBBAAABBBAAAAPSA.","..ABAAPbABBAABBBAAABAABBAA...............ABBBB..........BBBBBBBBAAABBAAAAPSAA",".ABBACMJABBAABBBAAABBAABBA.................ABB...........ABBBBBBAAABBBAAAPQA.","AABAAcMAABBAAABBAAABBBAAAA................................AAAAABBBAABBAAAPQA.","ABBAdDeAABBAAABBAAABBBAA...................................AAAAAAAAABAAAAQAA.","......................BA...................................AAB...............","......................BA...................................ABB...............","......................BAA..................................ABB...............","......................BBA.................................ABBB...............","......................BBA.................................ABBB...............","......................ABBB...............................ABBBA...............","......................AABBA.............................ABBAAA...............","......................AAAAA.............................AAAAAA...............","......................AAAA................................AAAB...............","......................AAAA...............................AABBA...............","......................AAAAAA............................BAAAAA...............","......................AAAAAAA..........................BAAAAAA...............","......................AAAAAAAA........................AAAABBAA...............","......................AAAABAAA........................AABBBAAB...............","......................AAABBBBA........................BBBBAABB...............","......................AABBBBBB........................BBBBAAAA...............","......................BAABBBBA........................BBBBAAAA...............","......................BAABBBBA........................BBBAAABB...............","......................BAAABBAA........................BBBAABBB...............","......................BBAABAAA........................AAAAABBA...............","......................AAAAAAAA........................AAAAAAAA...............","......................AAAAABBB........................BBAAAABB...............","......................BBAABBBB........................BBAABBBB...............","..................AABBBBAAABAA........................BBAABBBBBAAA...........","..................AAAAABAAAAAA........................AAAABBAAAA.............",".................AAAAAAAAAAAAA.....................AAAAAAAAAAAAAA............",".................AABBBBAAABBBAA....................AABBBAAABBBBAA............","..................AABBBBAABBAA......................AABBAABBBBBA.............","...................AAABBAAAAA........................AAAAABBBAA..............","....................AAAAAAAA...........................AAAAAAA...............","....................AfPSQPA............................AMPSPgA...............","....................AAhPPgA............................AKPXhLA...............","....................AAABBAA............................AABBAAA...............","...................AAABBBBAA..........................AAABBBAAAA.............",".................AAAABBBBBBA..........................ABBBBBBAAAA............",".................AA.AAABBAAA..........................AAABBAAA.AA............","....................AAAAAAAA..........................AAAAAAAA...............",".....................AAAAAA............................AAAAAA................",".......................AAA..............................AAAA.................",".........................................................A..................."]}],
    back: [{"ox":13,"oy":-13,"palette":{"A":"#1b120e","B":"#5e3328","C":"#f9d57c","D":"#fce7a1","E":"#735f37","F":"#d8cb99","G":"#f8b561","H":"#e99b3d","I":"#a5691e","J":"#e48a2b","K":"#fcf3db","L":"#ba811e","M":"#ae773f","N":"#ebc13e","O":"#f79621","P":"#885d0f","Q":"#da7c19","R":"#fbc92f","S":"#6c3705","T":"#fbdb1e","U":"#ecbf1e","V":"#fc7d20","W":"#de9f1a","X":"#fab502","Y":"#ee8908","Z":"#f95f0d","a":"#844309","b":"#949a9e","c":"#949b5f","d":"#9ec891","e":"#88c2d2","f":"#df5914","g":"#b64312","h":"#973520"},"rows":[".............................................AAAA........................","............................................AAAAAAA......................","................................................AAAA.....................",".................................................AABA....................","..................................................ABBA...................","...................................................ABA...................","...........................AAAAA.....AAAAAA........AAAA..................","......................AAAAAAAAAAAAAAAAAAAAAAA......ABAA......AA..........",".....................AAAAABBBBBBBAAABBBBBBBAAAA...AABBA.....ACA..........","..................AAAABBBBBBBBBBBBBBBBBBBBBBBBBAA.AAAA.....ACCA..........",".................AABBBBBBBBBBBBBBBBBBBAAAABBBBBBBAABAA....ACCCDA.........","................ABBBBBBBBBAAAAABBBBBAAABBAAAABBBBABAA.....ADCCDA.........","..............AABBBBBBBBAAAAAAAAAAAAABBBBBBAAABBBAAAAB...EFDCCDA...A.....","............AAABBBBBBBAABBBBBAAAAAABBAAABBBBBBAABBBBBAA..ACCDCCA.EEA.....","...........AABBBBBBBAABBBBBBAAABBAABBBBBAAABBBBAABBBBBAA.ADGGCGAECDA.....","...........ABBBBBBAABBBBBBBBABBBBABBBBBBBBBABBBBBABBBBBABAHCGGCADDCDE....","..........ABBBBBBAABBBBBBBBABBBBBABBBBBBBBBBABBBBBABBBBBAIHJHHHACDGDA....","..........ABBBBBBABBBBBBBBAABBBBABBBBBBBBBBBBABBBBBBBBBBBAEJHHAGCCGCA....","........AABBBBBBABBBBBBBBBABBBBBABBBBBBBBBBBBBABBBBABBBBBAFKLHAFCGCCA....","........ABBBBBBABBBBBBBBBABBBBBBABBBBBBBBBBBBBBABBBBABBBBACCDEHGGGGCA....",".......AABBBBBBBBBBBBBBBBABBBBBBBBBBBBBBBBBBBBBABBBBBBBBBACGCCMJGGHA.....",".......ABBBBBBBBBBBBBBBBABBBBBBABBBBBBBBBBBBBBBBABBBBABBBBCCNGHLJHCA.....","......AABBBBBBBBBBBBBBBBABBBBBBABBBBBBBBBBBBBBBBABBBBBABBBAGHOHPQQHA.....","......AABBBBBBBBBBBBBBBAABBBBBBABBBBBBBBBABBBBBBAABBBBABBBBJHJJPLLQA.....",".....AABBBBBBBBBBBBBBBBABBBBBBBABBBBBBBBBABBBBBBBABBBBBABBBHQQQPIRSS.....",".....AABBBBABBBBBBBBBBBABBBBBBAABBBBBBBBBABBBBBBBABBBBBABBBAQQATTTRUA....",".....AABBBABBBBBBBBBBBBABBBBBBABBBBBBBBBBAABBBBBBAABBBBABBBBAIUUTVUUS....",".....ABBBBABBBBBBBBBBBBABBBBBBABBBBBBBBBBBABBBBBBBABBBBBABBBASRROVWRXA...",".....ABBBBABBBBBBBBBBBAABBBBBBABBBBBBBBBBBABBBBBBBABBBBBABBBALXRVYVRIA...","....AABBBABBBBBBBBBBBBAABBBBBBABBBBBBBBBBBABBBBBBBABBBBBABBBALUUZXQXXA...","....ABBBAABBBBBBBBBBBBABBBBBBABBBBBBBBBBBBABBBBBBBABBBBBABBBBATTQZVUIA...","....ABBBAABBBBBBABBBBBABBBBBBABBBBBBBBBBBAABBBBBBBABBBBBAABBBAUXTYXRRA...","..AAABBAABBBBBBBABBBBAABBBBBBBBBBBBBBBBBBAABBBBBBAABBBBBAABBBAaRRRURA....","..AABBBAABBBBBBBABBBBABBBBBBBBBBBBBBBBBBBAABBBBBBAABBBBBAABBBAALWRLIA....",".APABBBAABBBBBBAABBBBABBBBBBBABBBBBBBBBBBAABBBBBBAABBBBBAAABBAAAaaSA.....",".ARAABAABBBBBBBABBBBBABBBBBBBABBBBBBBBBBBAABBBBBBAABBBBBAAABBBANbAA......",".ARAABAABBBBBBAABBBBBABBBBBBBABBBBBBBBBBBAABBBBBBAABBBBBAABBBBAcbAA......","APRAABABBBBBBBAABBBBABBBBBBBBABBBBBBBBBBBABBBBBBBABBBBBBAABBBBAAWAAA.....","ANRAAAABBBBBBAABBBBAABBBBBBBBABBBBBBBBBBAABBBBBBAABBBBBAABBBBBBARNAA.....","ARRAAAABBBBBBABBBBBABBBBBBBBBABBBBBBBBBBABBBBBBBAABBBBBAABBBBBBAIcAAA....","ARRAAAABBBBBBABBBBAABBBBBBBBBABBBBBBBBBAABBBBBBAABBBBBBABBBBBBBAADABA....","AWUAAAABBBBBAABBBBABBBBBBBBBBAABBBBBBBBABBBBBBBAABBBBBAABBBBBABAAXABBA...",".ARAAABBBBBAABBBBABBBBBBBBBBBAABBBBBBBAABBBBBBAAABBBBBABBBBBBABAAUXABA...",".AUAAABBBBAABBBBBABBBABBBBBBBAABBBBBBBABBBBBBBAABBBBBABBBBBBBABBAdeABBA..",".AAABABBBBAABBBAABBAAABBBBBBBAABBBBBBAABBBBBBAABBBBBABBBBBBBBABBAAeABBA..","..AAAABBBAABBBBABBAAAABBBBBBBBABBBBBAABBBBBBBAABBBBABBBBBBBBAABBAAdcABAA.","..AAAAAAAABBBABBAAAAAABBBBBBBBAABBBAABBBBBBBAABBBBABBBBBBBBBAABBAAMIABBA.","...AAAAAABAAAAAAAAAAAABBBBBBBBAAABAABBBBBBBAAABBBABBBBBBBBBBAABBBAA.AABA.","....AAAAAAAAAABBBBAAAABBBBBBBBBAAAAABBBBBBAAABBBAABBBBBBBBBAABBBAA...ABA.","....AABAAAAABBBBBBAAAAABBBBBBBBAAAABBBBBBAAAABAAABBBBBBBBBBAABBBBA...ABBA","...AAABBBBAABBBBBBBAAAABBBBBBBBAAAABBBBBAAAABBAABBBBBBBBBBAAABBBBA....AAA","...AAABBBBAABBBBBBBBAAAABBBBBBBBAABBBBBBAAAABAABBBBBBBBBBBAABBBBAA....AAA","..AAAABBBBAABBBBBBBBBAAAABBBBBBBAABBBBBAAAAAAABBBBBBBBBBBAAABBBBA.....ABA","..AAAABBBBBAABBBBBBBBAAAAABBBBBBAABBBBAAAAAAAABBBBBBBBBBAAABBBBBA.....ABA","..AAAABBBBBAABBBBBBBBBBAAAABBBBBAABBAAAAAAAAABBBBBBBBBBBAABBBBBAA.....AA.",".AAAAAABBBBBAABBBBBBBBBBAAABBBBBAAAAAAABBABAABBBBBBBBBAAAABBBBAAA.....AA.",".AAAAAABBBBBAAABBBBBBBBBBAAABBBBAAAAABBBBAAAABBBBBBBBAAAABBBBAAA.....AA..",".AAA.AAABBBBBAAABBBBBBBBBBAAAABBAAAAABBBBAAAABBBBBBAAAAABBBBAAAA.....AA..",".AAA.AAAABBBBAAAAABBBBBBBBBAAAAAAAAABBBBBAAABBBBBBAAAABBBBBAAAA.....AA...",".AAA..AAAABBBBAAAAABBBBBBBBAAAAAAAAABBBBBBAABBBBBAAAABBBBAAAAA.....AA....","..AA..AAAAABBBBAAAAAABBBBBBBAAAAAAAABBBBBBAAABBBAAAABBAAAAAAA............","..AAA...AAAAAAAAAAAAAAAAAABBAAAAAAAABBBBBBAAAAAAAAAAAAAAAAAAAA...........","...AAA..AAAAAAAAAAAAAAAAAAAAAAAAA.AAABBBBBBAAAAAAAAAAABBBBBAAAA..........",".....AA.AAAAAABBBBAAAAAAAAAAAAAAA..AAAABBBBAAAAAAAABBBBBBBAAAAA..........",".........AAAABBBBBBBAAABBBAAAAAA....AAAAAAAAAAAAAABBBBBBBAAAAAA..........","..........AAAABBBBBBBAABBBAAAA.........AAAAAAAAAABBBBBBBAAAAAA...........","............AAABBBBBBAABBAAA.............AAAAAAAABBBBBAAAAA..............","............AAAAAAABBAAAAAAA.............AAAAAAAABAAAAAAA................","...........AAABBBAAAAAAAABBBA............AABBAAAAAAAAAAAA................","............AABBBBBBAAAABBBBAA...........AAABBAAAABBBBBAA................",".............AABBBBBBAAABBBAA.............AAAAAABBBBBBAA.................","..............AAABBBBBAABAAA...............AAAAABBBBAAAA.................","................AAAABBAAAAAA...............ABAAABBAAAA...................","...............AABBAAAAAABAAA.............AABBAAAAABBBA..................","...............AABBBBAAABBBAA.............AABBBAABBBBAA..................",".................ABBBBAABBAA................AAAAABBBAA...................","..................AAAAAAAA...................AAAAAAAA....................","...................AAAAAAA...................APORUWS.....................","...................AIQOfgA...................AhfQWLA.....................","...................AAAASAA....................AAABAA.....................","...................AABBBAA...................AABBBBAA....................","..................AABBBBBAA.................AAABBBBAAAA..................",".................AAAABBBAAA.................AAABBBBAAAA..................",".................AAAAABAAAA.................AAAAAAAAAAA..................","...................AAAAAAA...................AAAAAAA.....................","....................AAAAA......................AAAA......................","......................AA........................A........................"]}],
  },
  top: {
    sleeves: THO_DAN_SLEEVES,
    front: [
      {
        ox: 35,
        oy: 51,
        mirrored: true,
        palette: THO_DAN_PALETTE,
        rows: [
          '.......OOONNN',
          '.....OONNNGWW',
          '....ONNNNGWRR',
          '..OORRRGGGWRD',
          '.OORRRRGGGGRG',
          '.OORRRGGGGGGN',
          'OOEPPEPEPEPEP',
          'OOEEEEEEEEEEE',
          '.OOPEPEPEPEPE',
          '..OCCCCCCCCCC',
          '..OCCCCCCCCCC',
          '..OCCHHHHCCCC',
          '..OCCCCCCCCCC',
          '..OXXXXXXXXXX',
          '..OZZUUUUZZZZ',
          '..OZZZZZZZZZZ',
          '..OXXXXXXXXXX',
          '..OCCCCCCCCCC',
        ],
      },
    ],
    back: [
      {
        ox: 35,
        oy: 51,
        mirrored: true,
        palette: THO_DAN_PALETTE,
        rows: [
          '.......OOONNN',
          '.....OONNNNNN',
          '....ONNNNNNNN',
          '..OORRRGGGGGG',
          '.OORRRRGGGGRR',
          '.OORRRGGGGGGN',
          'OOEPPEPEPEPEP',
          'OOEEEEEEEEEEE',
          '.OOPEPEPEPEPE',
          '..OCCCCCCCCCC',
          '..OCCCCCCCCCC',
          '..OCCCCCCCCCC',
          '..OSSSSSSSSSS',
          '..OXXXXXXXXXX',
          '..OZZZZZZZZZZ',
          '..OZZZZZZZZZZ',
          '..OXXXXXXXXXX',
          '..OCCCCCCCCCC',
        ],
      },
    ],
  },
  bottomSkirt: {
    front: [
      {
        ox: 31,
        oy: 68,
        mirrored: true,
        palette: THO_DAN_PALETTE,
        rows: [
          '......OCCCCCCCCCC',
          '.....OOCCCCCCCCCC',
          '.....OCCCCCCCHHCC',
          '....OOCCHHCCCCCCC',
          '....OCCCCCCCCCHCC',
          '...OOCCHCCCCCCCCC',
          '...OCCCCCCCCCHHCC',
          '..OOGGGCCCGGGCCCC',
          '..OCGGGGGGGGGGGGN',
          '..OGGGCCCGGGCCCGG',
          '.OOEPPEPEPEPEPEPE',
          '.OOEEEEEEEEEEEEEE',
          '..OOPEPEPEPEPEPEP',
        ],
      },
    ],
    back: [
      {
        ox: 31,
        oy: 68,
        mirrored: true,
        palette: THO_DAN_PALETTE,
        rows: [
          '......OCCCCCCCCCC',
          '.....OOCCCCCCCCCC',
          '.....OCCCCCCCHHCC',
          '....OOCCHHCCCCCCC',
          '....OCCCCCCCCCHCC',
          '...OOCCHCCCCCCCCC',
          '...OCCCCCCCCCHHCC',
          '..OOGGGCCCGGGCCCC',
          '..OCGGGGGGGGGGGGN',
          '..OGGGCCCGGGCCCGG',
          '.OOEPPEPEPEPEPEPE',
          '.OOEEEEEEEEEEEEEE',
          '..OOPEPEPEPEPEPEP',
        ],
      },
    ],
    frontSit: [
      {
        ox: 31,
        oy: 68,
        mirrored: true,
        palette: THO_DAN_PALETTE,
        rows: [
          '......OCCCCCCCCCC',
          '.....OOCCCCCCCHCC',
          '....OOCCHCCCCCCCC',
          '...OOGGGCCCGGGCCC',
          '...OCGGGGGGGGGGGN',
          '..OOGGGCCCGGGCCCG',
          '..OEPPEPEPEPEPEPE',
          '..OEEEEEEEEEEEEEE',
          '...OOPEPEPEPEPEPE',
        ],
      },
    ],
    backSit: [
      {
        ox: 31,
        oy: 68,
        mirrored: true,
        palette: THO_DAN_PALETTE,
        rows: [
          '......OCCCCCCCCCC',
          '.....OOCCCCCCCHCC',
          '....OOCCHCCCCCCCC',
          '...OOGGGCCCGGGCCC',
          '...OCGGGGGGGGGGGN',
          '..OOGGGCCCGGGCCCG',
          '..OEPPEPEPEPEPEPE',
          '..OEEEEEEEEEEEEEE',
          '...OOPEPEPEPEPEPE',
        ],
      },
    ],
  },
  topSkirtOverlay: {
    front: [{ ox: 51, oy: 64, palette: THO_DAN_PALETTE, rows: THO_DAN_HIP_CHARM_ROWS }],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: -1,
        dy: -8,
        palette: THO_DAN_PALETTE,
        rows: [
          '.OOOOOOO.',
          'OEEEEEEEO',
          'OEPEPEPEO',
          'ORGGGRGGO',
          'OZZZZZZZO',
          'OZUUZZZZO',
          'OZZZZZZZO',
          'OXXXXXXXO',
        ],
      },
    ],
  },
};

const THO_DAN_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'tho_dan_male',
  setId: 'tho_dan_male',
  topId: 'tho_dan_male_top',
  bottomId: 'tho_dan_male_bottom',
  hairStyle: 'tho_dan_hair_male',
  hair: {
    frontBehind: [{"ox":5,"oy":35,"palette":{"A":"#957857","B":"#dabca5","C":"#fee8c8","D":"#f5ceaf","E":"#af917a","F":"#b55e11","G":"#fcda7c","H":"#face66","I":"#873908","J":"#1b120e","K":"#563027","L":"#ceb091","M":"#a36627","N":"#fce294","O":"#524d3f","P":"#713104","Q":"#decab7","R":"#984814","S":"#ac541c","T":"#6c594a","U":"#8a4e21","V":"#dc9e7a","W":"#8f5c33","X":"#bc6123","Y":"#e2a543","Z":"#f7ba8b","a":"#71421b","b":"#ce8b3f"},"rows":["...ABCCCCDCCEFGGGHIJJJJJKKK................................KJJJJJJJJBCE...","..ACDDDDDCDCLMNGHHJJJKKKKKJ................................KJJKJJDDCCCDA..",".OBCCCCDDCCDPMNGHHPJJJJJJJJ................................KJJJJJCCDDDDCO.","OQDDCCDCCCCDRMGGGGIJJJJJJJJ................................JJJJKJDCDDCCCB.","ACCCCDCCCCCESSGGGGRJJJJJJJK................................JJJJKJCCDCDCCCO","BCCCCCCCDDTUSSGGNNIJJJKKJJJ................................JKJJKKECCCCCCCB","EVDDDCCCCA.PSSGGGHUJJJKKKJJ................................KJJJJKJCCDCDDVV","KCDCCCCDEA.RSMGGGHSWJJJKKKJ................................KJJI.JJJCCCDDCV",".LCCDDCO...XXSGGGYS..JJJKKK................................KJXP...JACCZQQT","..ABLT....aXXRNGGXX...JJKKKKJ.........................KJJKKJJXI......ATTT.","...T......IXXRNGGSX...JJJKKKJJ.......................JJJKKKJSFR...........",".........IXXXRGGGXX....JJKKKJJJJ...................JJJJJKKJJSSS...........",".........aXXXRGGNXXI....JJKKJJJJJJJJ...........JJJJJJJJJKKJJSSSa..........",".........XXXXIGGNXXP....JJKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKJ.ISSSP.........",".........XXXXPGGbXXP.....JKKJJJJJJJ.............JJJJJJJJJKJ.PSSSP.........","........IXXXXaGGXXXI.....JKJJJJJJJJ.............JJJJJJJ.JJJ.PSSSSP........","........SXXXXIGGXXXI.....JJJJJJJJJJ.............JJJJJJJ.JJJJ.aSSSP........","........XXXXRIGGXXXR....JJJJ.JJJJJJJ............JJJJJJJ...JJ.aSSI.........","........IXXXIPGXXXXR....JJJ..JJJJ................JJJJJJ.......RSP.........","........PXXS.IGXXXXI...JJJ..JJJJ...................JJJJ.......ISP.........","........PSSU.IXXXXXR...JJ...JJJ.....................JJJJ.......IP.........","........PXS..IXXXXXRI......JJJ........................JJJ......PP.........","........PR...IXXXXXXI.....................................................",".............IXXXXXXI.....................................................",".............IXXXXXXP.....................................................",".............IXXXXXXP.....................................................",".............IXXXXXXI.....................................................",".............PXXXXXSI.....................................................",".............IXXXXXI......................................................",".............PXXXXXI......................................................",".............PXXXXXP......................................................",".............PXXXXSP......................................................","..............IXXXP.......................................................","..............PXXXI.......................................................","...............ISS........................................................","................RS........................................................",".................P........................................................"]}],
    front: [{"ox":4,"oy":-17,"palette":{"A":"#5a3228","B":"#886651","C":"#9c8158","D":"#e0a683","E":"#635142","F":"#fee5c6","G":"#f1c5a7","H":"#c1ab97","I":"#847d77","J":"#c1bcb7","K":"#aa9585","L":"#c98e69","M":"#1b120e","N":"#d59a3f","O":"#7c431b","P":"#bb7750","Q":"#bb3f26","R":"#9b3824","S":"#e4902c","T":"#fec631","U":"#f6a03b","V":"#ad4b13","W":"#d57926","X":"#f9d41b","Y":"#f7c056","Z":"#c55e17","a":"#8c280c","b":"#f9bf12","c":"#fee331","d":"#b37226","e":"#f7761f","f":"#f0a113","g":"#975713","h":"#e7651e","i":"#e0b03b","j":"#fbd67a"},"rows":[".....................................AA........................................","...................................BCDDAB......................................","..................................EFGDDFHA...EDDB..............................",".............................E...EFFFDFFFIAEGFDDDCI............................","..........................AAIFB.EJFFFFFFFFEHFFFDDFKB...........................","........................ECDDFFFBKFFFFFFFFFEFFFFFFFFB..BBBEE....................","........................KFDDFFFFEFFFFFFFFFEFFFFFFFFFEEGFFHDDA..................",".......................BFFFFFFFFFEFFFFFFFFEGFFFFFFFGEFFGFFDDGA.................",".................BGIAB.BFFFFFFFFFEFFFFFFFFEFFFFFFFFFEFFFFFFFFE.................","...............CGFFFFFKEFFFFFFFFFKFFFFFFFFIFFFFFFFFBFFFFFFFFGK.................","..............BDGFGFFFFEFFFFFGFFFFEFFFFFFFBFFFFFFFFEFFFFFFFFFFK................",".............ELDGFFFFFFFEFFFFFFFFFBFFFFFFGIFFFGGFFFEFFFFFFFFFIKBAA.............","............BDGFFFFFFFFFBHFFFFFFFFEGFFFFFBHFFFFFFFIJFFFFFFFFFEIGFGC............","............GFFFFFFFFFFFGEFFFFFFFFFEFFGFFBHFFFFFFFEFFFFGFFFFEJFFFFDK...........","............CGFFFFFFFFFFFFEGFFFGGFFEFFFFFA.KFFGFGHEFFFFFFFFIGFFFFFDDB..........","............EFFFFFFFFFFFFFIIFFFFFFFEKFFFFE.EFFGFFIIFFFFFGFGBFFGFFGFFGE.........","............KIFFFFFFFFFFFFFEFFFFGFFIIFFFE..EFFGFJKIFFFFFFFEFFFFFFFFFFK.........",".........EFIBGEEFFFFFFFGFFFHIFFFGFFA.KGFE..EFFFFI.BFFGFFFEFFFFFFFFFFFK.........","........EFFFFFFFEGFFFFFFGFFFBKFFGGFA.AGGC...BFFFC.EFGGFFIBFFFGGFFFFFFI.........",".......BGFFFFGFFFHEGFFFFFFFFBHBFFGGB..DG....EFGC..EFGFFEKGFFFFFFGFFEBKA........","......CDDFFGFGFFFFFBHFFFFFGFFE.EFFA...MN....MGBC..EGFFB.IFFFFFFFFBBGFGFKB......",".....ADDGFFFFFFFFFFFBEFFFFFFFE..EDL..MMOAMMMMPMC..EDGE..KFGFFFFFEFFGFFFFDE.....","......EGFFFFFFFFFFFFFKKKJFFFFA..MMMMMMMMMMMMMMMMMMMLE..CKFGFFFBBFFFFFFFGDC.....",".....AGFFFFFFFFFFFFGFFIKCBHFGAMMMMMMQQQQQQQQQQQQMMMMMMBEFFFFKIIFFFFFFFGFDDA....","......BFFGFFFFFFFFFGFFFE..CCMMRQQQQQQSNQQQQQQQQQTQQQQQMMGGBB.CFFGFFFFFFFFGG....","......KBFFGFFFFFFFFFFGFF..MMQQQQQQQQQTTQQQQQQQQTTQQQQQQQMMKKKKFFGFGFFFFFFFK....","......KKAEJFFFFFFFFFFGGFMMRQUQQQQQQQTTTTQQQQQQTTTTQQQQQQQQMMCFGGGFFFFFFFFGA....","....IBIFGFFEFBIIIGGFFFFMRQQUTTQQQQQVTTTTTQQQQUTTTTSQQQQQWXQQMGGFFFGFFFFBEK.....","...EFFFFFGFFFFFJHHCEBBMQQQQTTTTQQQQTTTTTTTQQSTTTTTTQQQQTTTSRRMFFFFGFEKBGKFE....","...KFFFFFFFFFFFFIBCCMMQQQQQTTTTTQQSTTTTTTTYWTTTTTTTTQQTTTTTQRQMMMMBBFFFFFFFEI..","..BFFFFFFFFFFGMRRQAMMRRQQQTTTTTTTZTTTTSZQQQQQQWSYTTTZTTTTTTQQQRMQQRFFFFFFFFFK..",".AGGGFGGGFFFFabbRQQZWRQQQQTTTTTTUQVQQQAAAAAMMMAAOMQQZTTTTTTUQQROQQQFFFFFFFFFGE.",".AGGGFFFFFGFHcbXXRQWSSVQQWTTTUQQRAAAAAAAAAAAAAMMAAMAMRQUTTTTQQROQQRGGFFFFFFGDK.","..BGGFFFFFFGQcXXXRRaWWSWQTTSQQAAAAAAAAAAAAAAAAMMMMMMAAMARUTTVQdOQQRGFGFGFFGGDP.","..BGFFFFGFFFaTeScRQaWWWTTZVOAAAAAAAAAAAAMAAAAAMMMMMMAAAAAAQTUUdOQQQGFFFFGFFGGL.","...KGFFFFFFFfSeeTQQaWWWTQaMAAAAAAAAAAAAAMAAAAAMLMEMMMAAAAAMRVUWRQQQMFFGFFFFFGK.","....EEEEEEBEbeTefdQaWWdQMAAAAAAAMAAAAAAAMAAAAAM....DMAAAAAAAORdgRRREGFFFFGFFKE.",".....IBIFFFLMefecdQaSdRMAAAAAAAAMAAAAAAMMAAAAAM.....MAMAAAAAAAggQQRHKHAAIHIBB..","...EBFFFFFFFaeeSXRQOZOMMAAAAAAAAAAAAAAAMMAAAAAM.....MAAMAAAAAAMRQQQGFGFFHK.....","..EGFFFGFFFFXXhTXRQaMMMAAAAAAAAAAAAAAAAMMAAAAM......MAAMAAAAAAAMQQQGFFFGFFKK...","..BFFGFFFFFGVXbTiRRaMAAAAAAAAAAAMAAAAAAMMAAAAM......MAAAAAAAAAAMQQQGFFFFFGGBE..",".EGFFFGFFFFGGXTTVRaMAMAAAAAAAAAMAAAAAAAMMAAAAM......MAMAAAAAAAAMQQQFFGFFGFFFB..",".EFFFFFFFFFFFaTZROMMAMAAAAAAMAAMAAAAAAM.MAAAMM......MAMMAMAAAAAAMQQFFGFGFFFFFE.",".CFFFFFFFFFFFBaaaiMAMAAAAAAAMAMAAAAAAAM.MAAAMM......MAMMAAAAAAAAMMCFFFFFGFFFFA.","AGDGFFFFFFFGCKCMYYMMMAAAAAAMMMMAAAAAAAM.MAAAM.......MM.MAAMAAAMAAMCCFFFFFGFFFK.","ADDFFFFFFFIKKKMajjOMMAAAAAAMMMAAAAAAAM.MMAAAM......MMM.MAAMAAAMAAMC.BGFFFFGGGDA",".EFFFGFFECKKMAAVjjgMAAAAAAMMMMMMMMMMMM.MAAAM.......MM..MMAAAAAAMAMB.BBGFFFGFGDA",".EKFFBHBIMMMMAAWjjNMAAAAAAMMMA.........MAAMM.............AMAAAAMAAMC..BEFFGFFE.","..EEEKB..CMAAAMjjjjMAAAAAAMMMA.........MAAM..............AMAAAAMAAMGG...EBHFKB.","........CGFGMMMjjjjMMAAAMMMMAA.........AAM...............MMAAAMMMAAMHB....EE...",".......BFFFKAAajjjjMMAAMMMMAAA.........AAA...............MMAAAMMMMAAMDC........",".....EKGFFFFAAVjjjjOMMMMMMAAAA.........MM.................MAAAMMMMMAMMM........","............................AA............................MA...................","............................MM............................MA...................","............................MK...........................MAA...................","............................MM...........................MAA...................","............................AM..........................MAAM...................","............................MAM.........................AAAM...................","............................MMAA.......................AAMMM...................","............................MBMM.......................MMMMA...................","............................MM..........................MMAA..................."]}],
    back: [{"ox":11,"oy":-17,"palette":{"A":"#5e3329","B":"#59504b","C":"#97725c","D":"#fee2c2","E":"#e5b38a","F":"#be835c","G":"#c99774","H":"#836048","I":"#e2a172","J":"#e3c9ae","K":"#fdf3de","L":"#aa9b8e","M":"#bfb5a9","N":"#90847a","O":"#fee2a0","P":"#f8c59b","Q":"#d79448","R":"#be873a","S":"#1b120e","T":"#a23816","U":"#b93e27","V":"#9b1d0f","W":"#79281c","X":"#aa5215","Y":"#b66916","Z":"#873d07","a":"#c65b25","b":"#a76533","c":"#d78424","d":"#ef9d26","e":"#c4732b","f":"#925522","g":"#f2b14c","h":"#fdd881","i":"#fbc367","j":"#672c02"},"rows":[".......................................AA.................................",".....................................BCDEFA...............................","...........................BGGBH....HDDDEDDH..............................",".........................CAGEIJDC..HJDDDDKDHA...ABCC......................",".........................BDDDDDDJH.BDDDDDKDDLLLBDDIEC.....................","..................CHHLC.LDDDDDDDDBLCDDDDDDDDMLDDDDIEDB....................",".................CEEDDKNLDDDDDDDDDBDDDDDDDDBCDDDDDDDDDB...................","................NJEDDDDDADDDDDDDDDBDDDDDDDDBDDDDDDDDDKB.LBAA..............","................NDDDDDDDDBKDDDDDKDBDDDDDDDLDDDDDDDDDDDBLJJDEBA............","...............BDDDDDDDDDJDDDDDDDDBDDDODDDBDDDDDDDDDDBJDDDDEEPB...........","............BA.BDDDDDDDDDKBDDDDDDDBDDDDDDNDDDDDDDDDDHMDDDDDDDEA...........","..........BHDKCLLDOODDDDDDCDDDDDDKBDDOPODLDDDDDDDDKJMKDKDKDDDEEB..........","........CJKDDDDDNDDDDDDDDDDHDDDODKBDDODDJNKDDDDDDDJHDDDKDDDDDPPE..........",".......HPPDDDDODDBDDDDDDDDDNDDDDDDBDDDDDBDDDDDDDDEHDDDDDDDDDDDJL..........",".......CIGDDDDODDDBKDDDDDDDDNDDDDKNCDODDBDDDDKKDDHDDDDDDDDDDDDKB..........","......BNDDDDDDDDDDDNDDDDDDDDBDDODDMBKDKNLDDDDDDDBDDDDDDDDDDDDDCL..........","......ADDDDDDDDDDDDLJDDDDDDDNMDDDN.HDDDNHDDDDDDBNDDDDDDDDDDKJBNLBAC.......","......ALDDDDDDDDDDDDBDDDDDDKHNDDDN.NLDH.BDPODDLLKDDDDDDDDDDBBDDJDDNB......","......CLKDDODDDDDDKDJBDDDDDDB.CDDN..COA.BDPDKHMCDDDODDDDDBBPDDDDDDDDB.....",".......LNDDDDDDDDDDDDHLKDDDDA.ADOH..HFH.CEDDA.BJDDDDDDDJBKDDDDDDDDDDJA....","......HHNBBNDDDDDDDDKLNNLDDDA..BIA..CQC.CGDH..BDDDDDDJNBDDDDDDDDDDDPEA....","....NBMDDDJJBMDDDDDDDKB.CHDEA..ARS..HRC.SIAH..BDDDDDLNLDDDDDDODDDDJJEN....","...BGDDDDDDDDCNJKKDDODA..CHGSSSSSSSSSSSSSQSC..HPDDHCNNDDDDDDDODDDDDDPP....","..CJDDDDDDDDDDDBCMJDDPA.HCSSSSTUUUUUUUUUUSSSSSIPLHN.CDDDDDDDDDDDDDDDGG....","..HDDDDDDDDDDDDDCLNCLPESSSUUUUUUUUUUUUUUUUUUSSSSF..HJDDDDDDDDDDDDDDDDH....","..HGJDDDDODDDDDDJHLNNSSUUUUUUUUUUUUUUUUUUUUUUUUVSSCBDDPDDDDDDDDODDDLN.....",".HPPDDDDDDDDDDDDDKASSSUUUUUUUUUUUUUUUUUUUUUUUUUUUSSDDJDDDDDDDDDMBBBAN.....",".CPDDDDDDDDDDDDDDDJSTWUUUUUUUUUUUUUUUUUUUUUUUUUUUUUSDDDDDCCNMLNNDPDDDNH...",".CJKDDDDDDDDDODKDDJUUWUUUUUUUUUUUUUUUUUUUUUUUUUUUUTTWAABCLLLCDDDDDDDDDJC..","..NDDDDDDDDDDDDSUUTXUWUUUUUUUUUUUUUUUUUUUUUUUUUUUUTTTSSSSLLDDDDDDDDDDPDPA.","...BBEBBBMBBHNTUUUWXYZUUUUUUUUUUUUUUUUUUUUUUUUUUUUTXaUTUUTDDODDDDDDDDDDPLN","....LMMNMMNMMMUUUUUbbbUUUUUUaacdddddddddcaUUUUUUUUTeebUUUUADPPDDDDDDDDDPPN","...LBJDDDDODJHUUUUUbbbUUUcdddddddddddddddddddQXUUUeeebUUUUSDDDDDDDDDDDDEC.","..HLDDDDDDDDDDUUUUUbbffddddddddddddSSSdddddddddddaceebUUUUVDDDDDDDDDKDDDA.",".NJDDDDDODDPDDUUUUUbbbddddAAASAAAAAAAAAAAASAfcddddceebUUUUVHNDDDDDDDDDDLH.",".BDDDDDDPDODDDTUUUUbYYeASAAAAAAAAAAAAAAAAAAAAAAAZddcebUUUUTMMBABKBDDCDHB..","LJDDDDDDDDDDDBSUUUUXYSSAAAAAAAAAAAAAAAAAAAAAAAAAAAWcceUUUUTLGJDDDDCBMLN...","BPDDDDDDDDDDBMTUUUUWSAAAAAAAAAAAAAAAAAAAAAAAASAAAAASZeUUUUVDODDDDDDDJL....","AEDDDDDODPJNLEVUUUWSAAAAAAASAAAAAASAAAAAAAAAASAAAAAASSTUUUSDDDDDDDDDDDDH..","BDDDDDOODLNGPPFTUUSSAAAAAAASAAAAAASAAAAAAAAAASSAAAAASSSUUUWJDDKDDDDDDDOG..","CLDDDDDLBCJDDPEbXSSSAAAAAAASAAAAAASAAAAAAAAAASSAAAAASSSSTcJMMDDDDDDDDDDDB.",".HCDEDBNDDDDJDXggSSAASAAAASSAAAAAASAAAAAAAAAASSAAAAASSSSehYJJLDDDDDDODDDG.","..AALNNDDJDOODXiiSSAASAAAASSAAAAAASSAAAAAAAAASSAAAAASSSSQhRJJNMDKDDDDDPIG.","....NJDDDDDDDDYhiZSSSSAAAASSAAAAAASSAAAAAAAAASSSAAAASSSAghhGDDNHKDDDDDDPG.","...HDDDDDDDDDGghhZSSSSAAAASSAAAAAASSAAAAAAAAASSSAAAASSSWghhbDDDOBPDDDODDH.","..HDDDDDDDDDDThhhXSSSSAAAASSAAAAAASSSAAAAASAASSSAAAASSSjghOfDODDDNLLDPJJB.","..NDDDDODDDDDZhhhYSSSSAAAASSAAAAAASSSSAAAASSASSSAAAASSSWQhhgJPDDDDLLAAA...","..HDDDDDDDDDBZhhhYSSSSSAAASSAAAAAASSSSAAAAASSSSSAAAASSSZQhhhWOODDDDC......",".NJDDDDDDDDHJXhhhYSSSSSAAASSSAAAAASSSSSAAAASSSSSSAASSSSZehhheDDDDODJA.....",".AEPODDDDDHMCYOhhXZSSSSAAASSSAAAAASSSSSSAAAASSSSSAASSSSZehhhhDDDDDDDB.....",".ADDDPDDDLNDCehhhaTSSSSAASSSSSAAAAASSSSSSAAASSSSSASSSSSZeihhODDDDDDDC.....",".HEDDEDJNNJDXhhhhaXSSSSAASSSSSAAAAASSSSSSSAAASSSSASSSSSZahhhOfDDDODDDA....","...CECACLNDOXhOhhbXSSSAASSSSSSSAAAASSSSSSSSSSSSSSSSSSSSTXhhhhYDDDDDDDA....","........CDOFXhOOhYYSSSASSSSSSSSSAAAASSSSSSSSSSSSSSSSSSSXXihhhQPDODDDH.....","........HDDYahhOhbYSSSSSSSSSSSSSSAAASSSSSSSSSSSSSSSSSSSaaXhhhgADDKDJB.....",".......NDDDYahhhOaaSSSSSSSSSSSSSSSSASSSSSSSSSSSSSSSSSSSXYXhhhiZJMBHH......","......BJDDZbQOihhaaTSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSXXYhhhOfPPLN.......","......NDJDTaihihhaaXSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSXXYhhhOYFDDG.......",".....NDDDEaahhhihaaXSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSXaahhhOYfDDDH......",".....HDDDEaehhhihaYX.SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSYaahhhhQXDDDPH.....",".....LDDDXaahhhhiaaX..SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSZaaaOhhhhaJDDDB.....","....ADDDDeeehhhhiaaXf..SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSZaaaehhhOaZDDDDA....","....ADDDDaeYihhhhaaaj..SSSSSSSSSSSSSSSSSSSSSSSSSSSSS..ZaaaahhhheADDDDC....","...ADODDbaaXghhhhaaaj..SSSSSSSSSSSSSSSSSSSSSSSSSSSSS..ZaaaYhhhhefDOODDB...","...AEPDDXeefhhhhhaaaZ..SSSSSSSSSSSSSSSSSSSSS.SSSSSSS..ZaYaYQhhhebDDDEIB...","...ADDDDbaahhihhhaaaZ..SSSSS.SSSSSSSSSSSSSSS..SSSSSSS.jaaaaQhhhiYDDODIA...","....HDDbaaZOhghhhaaaajSSSSS..SSSSSSSSSSSSSSS....SSSSS.jaaaaihhhiYEDDEH....","....HAfaaaZhhhhhhaaaYjSSSS...SSSSS.SSSSSSSSSS.....SSS.jaaaahhhhhaALPH.....",".....HfaaaihhhQhhaaaajS.....SSSSS..SSSS..SSSS.........jaaaahihhhaYCA......","......XYYfhhhhbiiaaaYj......SSS....SSS.....SSS........jYaaahhhhhaXf.......","......XaZfOhhhbeeaYYXj.............SS..................ZaaahhehhYYf.......",".....jXYZYOhhhjaaYYYZ..................................ZaaahhRhhYXf.......",".....jXZ.ehhhhZYYYYYZ..................................ZaaahhhYgYXf.......","........ZahihRZYYYYYZ..................................ZaaYhhhXaYaX.......","........ZehhhZ.ZaaYYj..................................jaaYQhhjaYabZ......","........ZaQhhZ.ZaYXXj..................................jaaYYhhfaaaYZ......","........ZYahif.ZYXXZ...................................jYYYYig.TYaXZ......","........ZaaiQ..jYYXZ...................................jYYYYYZ.jXYXj......","........jaaaX..jXYZ.....................................XYYYYZ..ZXXj......","........jXYYZ..jXYZ.....................................jYYYT....ZZj......",".........jXXj..ZXj.......................................ZXXj.....j.......","..........ZXZ..ZZ.........................................Xj..............","...........Wj.............................................jj..............","...........j...............................................j.............."]}],
  },
  top: {
    sleeves: THO_DAN_SLEEVES,
    front: [
      {
        ox: 35,
        oy: 51,
        mirrored: true,
        palette: THO_DAN_PALETTE,
        rows: [
          '.......OOONNN',
          '.....OONNNGWW',
          '....ONNNNGWRR',
          '..OORRRGGGWRD',
          '.OORRRRGGGGRG',
          '.OORRRGGGGGGN',
          'OOEPPEPEPEPEP',
          'OOEEEEEEEEEEE',
          '.OOPEPEPEPEPE',
          '..OCCCCCCCCCC',
          '..OCCCCCCCCCC',
          '..OCCHHHHCCCC',
          '..OCCCCCCCCCC',
          '..OXXXXXXXXXX',
          '..OZZUUUUZZZZ',
          '..OZZZZZZZZZZ',
          '..OXXXXXXXXXX',
          '..OCCCCCCCCCC',
          '..OCCCCCCCCCC',
          '..OCCHHHHCCCC',
          '..OSSSSSSSSSS',
          '..OOOOOOOOOOO',
        ],
      },
    ],
    back: [
      {
        ox: 35,
        oy: 51,
        mirrored: true,
        palette: THO_DAN_PALETTE,
        rows: [
          '.......OOONNN',
          '.....OONNNNNN',
          '....ONNNNNNNN',
          '..OORRRGGGGGG',
          '.OORRRRGGGGRR',
          '.OORRRGGGGGGN',
          'OOEPPEPEPEPEP',
          'OOEEEEEEEEEEE',
          '.OOPEPEPEPEPE',
          '..OCCCCCCCCCC',
          '..OCCCCCCCCCC',
          '..OCCCCCCCCCC',
          '..OSSSSSSSSSS',
          '..OXXXXXXXXXX',
          '..OZZZZZZZZZZ',
          '..OZZZZZZZZZZ',
          '..OXXXXXXXXXX',
          '..OCCCCCCCCCC',
          '..OCCCCCCCCCC',
          '..OCCCCCCCCCC',
          '..OSSSSSSSSSS',
          '..OOOOOOOOOOO',
        ],
      },
    ],
  },
  topSkirtOverlay: {
    front: [{ ox: 51, oy: 64, palette: THO_DAN_PALETTE, rows: THO_DAN_HIP_CHARM_ROWS }],
  },
  boots: {
    ops: [
      { kind: 'rect', dx: 0, dy: -4, w: 7, h: 3, color: OUTLINE },
      { kind: 'rect', dx: 1, dy: -3, w: 5, h: 2, color: '#68432A' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#84573A' },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: '#2A1810' },
      {
        kind: 'bitmap',
        dx: -1,
        dy: -9,
        palette: THO_DAN_PALETTE,
        rows: [
          '.OOOOOOO.',
          'OGGGGGGGO',
          'OAGAGAGAO',
          'OGGGGGGGN',
          'OEEEEEEE.',
          '.EPEPEPE.',
        ],
      },
    ],
  },
};

// ============================================================================
// 5 & 6. TÂY BẮC (NAM & NỮ)
// ============================================================================

const TAY_BAC_FEMALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  M: '#EA0584',
  H: '#F73AA3',
  S: '#B70476',
  P: '#4E0E66',
  V: '#741C8E',
  D: '#280A3A',
  Y: '#F9D827',
  L: '#FEF08A',
  G: '#10B981',
  E: '#059669',
  C: '#38BDF8',
  B: '#0284C7',
  W: '#FCF7F7',
  R: '#E11D48',
  K: '#F59E0B',
};

const TAY_BAC_MALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  D: '#151E42',
  N: '#213468',
  S: '#0B122A',
  B: '#0279A9',
  L: '#036997',
  C: '#14D9C6',
  T: '#8AE4F4',
  Y: '#F7C528',
  G: '#FEF08A',
  A: '#D97706',
};

const TAY_BAC_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'tay_bac_female',
  setId: 'tay_bac_female',
  topId: 'tay_bac_female_top',
  bottomId: 'tay_bac_female_bottom',
  hairStyle: 'tay_bac_hair_female',
  hair: {
    frontBehind: [{"ox":21,"oy":47,"palette":{"A":"#7275a2","B":"#1c1b6c","C":"#382985","D":"#ca80f8","E":"#a473f6","F":"#464acc","G":"#2130a7","H":"#484d93","I":"#1a1b49","J":"#6665e0","K":"#34386b","L":"#0b0b5d","M":"#df97fd","N":"#102083","O":"#8987b0","P":"#ac8ff7"},"rows":["ABCDDEFDDF..................................GGHCEFII","ACDMEJGDDF..................................GB.HIII.",".KBLLLFMDGGPMENB........................GJDDNI......","..ILOANMDCNJMMPNBK......................LJDDNI......"]}],
    front: [{"ox":14,"oy":-2,"palette":{"0":"#6b1e71","1":"#353197","2":"#9f2879","3":"#faab52","4":"#8adb8b","5":"#14c7f4","6":"#dad44d","7":"#6093c8","8":"#39b7bd","9":"#fc87b7","A":"#1b120e","B":"#210641","C":"#f3f3f5","D":"#2b2b65","E":"#cb89fd","F":"#b07afb","G":"#3239c2","H":"#6853ea","I":"#e99efd","J":"#9b9bb0","K":"#605d83","L":"#26264a","M":"#9ca3f4","N":"#141788","O":"#52506a","P":"#8d8b95","Q":"#7475f2","R":"#4c46ac","S":"#121565","T":"#3f3c55","U":"#881e61","V":"#e9156f","W":"#787686","X":"#c3c5fb","Y":"#e63e90","Z":"#ee2686","a":"#d76eb6","b":"#f7d8fa","c":"#c62766","d":"#ec3f75","e":"#a70c59","f":"#faade7","g":"#fc5ccd","h":"#f138be","i":"#b6f9fc","j":"#c10d5a","k":"#5f5dae","l":"#930e40","m":"#f5e922","n":"#ef53ae","o":"#25afd7","p":"#f5f13c","q":"#f28de3","r":"#8f8bef","s":"#7677d8","t":"#803382","u":"#fac655","v":"#4fdbb9","w":"#19c9d5","x":"#d4ee49","y":"#2d95c4","z":"#d0edee"},"rows":[".............................JJJJJJJJJJJ.........................","............................KLLDDDDDDDDDL........................",".......................JAAAABMMMMMMMMMMMNAAAAO...................","....................PAAAQQMMMRNNNNNNNNNNMMMMMSAATPP..............",".................OAAAMMMMMNNNUVVVVVVVVVcDNN11MMMSBBWP............","..............TAAAXMMMDSSSYZZaCbbbCbbbbbcdddcSNNMMrAAA...........","............TAABMrrQSSeVVYCbbfggghiggghhCCbCCjjjSNNXMMAA.........","...........LAkMMSSDlZYbfCm.gggggnCoCnggnpopgggbqZZYBSNMSAJ.......",".........ADArsNLtaggbbbuvwxugCghzohyzbgpwwopnggCCffhn0BMRAA......","........AAM11D2YCCCChh3456w4.zMC77h78C9xwJom3hCC8ChCCCj01kAA.....","......WA1rN00nqgCCyCbg9pvw4pnCgnCC8MCgg.pom3gbCahCCbnC.Y0DHDA....",".....WAQ1BYqf9nqCshayCbnp4pnnggnnCCCnnnn9pnhCCCahJCCY3xpfYt1DJ...","....ADsG0Y.nnnnCCJayCCbgn.hgYYnnnnCnnnnnhZYgnnCC8CCYdxox3ffckAP..","...ArQGtq.p.nnCCCCyCChnYY3ZZnhggggggggggc.YcVVVbCCYYp5vomZhXnNB..","..AAGSnb.moxp.CMYCCCnVjgcp.ggYDAAAAAAAAAC3CqqaVjCVYYZpwmYznYCYAT.","..DHBUbCpoJo4.aZYYCjjYEa.uCTAABBBBBBBBBB.uuAt0qqcZcYZYpnhCCCoCtDA",".ARBqqbnhm8p.ZZZccngghhAA.CBBBBBBBBBBBBBBCCBBBAAkhhnncZYYCC7nkXBA","AGSYCChJJYmdYYccnhhnYABBBCCBBBBBBBBBBBBBBCCBBBBBBAAhnc.jZZYChkKAA","ASYCzyCCYnjcccgqhtABBBBBBCCBBBBBBBBBBBBBBCCBBBBBBBBAACC.jjjcyvJBA","L2CChY8nYY3ejngYABBBBBBBBCCBBBBBBBBBBBBBBCCBBBBBBBBBB.uCYYccJzYBA","TXP8hazbZcu.dYaABBBBBBBBACCBBBBBBBBBBBBBBCCBBBBBBBBBBAbAAnacaZaAA","TtbC88CVj.uC30ABBBBBBBBBACCBBBBBBBBBBBBBBCCBBBBBBBBBBBCCA22gjcYAA","TjhbCCCZh0COLBBBBBBBBBBA6CCAAAAAAAAAAAAACC6BBBBBBBBBBBCCBBBYnccAA",".AMaCCYY0BCCBBBBBBBBBBAA.B.TEEEFFEEEEEEWCAuAAABBBBBBBBCCBBBAcYBAP",".AYYeYhBBBCCBBBBBBBAAAAE3u.EEEFQFEEEEFFEaCFEFAAAABBBBBCCBBBBBYAA.","..ljYYBBBBCCBBBBAAAAFFFEECCFFFQFEEFIEQQFFCCEFQQFAAABBBCCBBBBB2BA.","..AYjUBBBBCCBBBAAHFFFFFEEEEFFFHFEEFEFHQFEFEEFGGFFFAAABCCBBBBBAAA.","..AYBBBBBBCCBAAFQHHFFFEEEFFFQQFEEEFEHHQEFFEEQO1FFFFsAACCBBBBBAA..","..WABBBBBACCAAFFQQGQFFFFFFFFHHFEEFEEGHFFFFFF1PWHFQHFF.l.ABBBBAA..","...ABBBBBCC.6FFFQHGGQQFFFFHHHFEFFFEHGrFFHFFH1.JRHQHEE..uAABBAA...","...AABBBACC.WFFFFHHGGHQHHGGQFFFFEIE1HFFQHFEG...RHQHEEECCAABAAA...","...JAABAASCC1FEFFQGGHGGGGQFFFFEEEEH1HFFHQFHR...1HGHFEECCAAAAA....","....AAAAAHCCGEFFFQGGHFFFFFFEEEIEEFD1HFFGFE1....KH1HEEIFR1AAAA....",".....KAAGHHGGIEIFFG1QHEEEEEEEEFEsk.1sEEGF1......HGQIIIFR1GBT.....","......AAQHH11IIIEFG1FHHFFFFFHH111..RrEE11.......1RFIIFFHNF1L.....",".....DSQFGH11IEFIEF1FF1RGGG1DWJ...JGEHk.........1HIEEFFk1FFSK....","...SSBsFQGQHNHEHIIEGFFR1PJJJ.....JkRkPJ.........1FEFFFFRNFFEDSSS.","...SEEEFGHFRS1EGEIEGHFH1.........JPJ...........JkEHHHFQ11HsEEFS..","...OSFFH1FHSTOFGEIIFGEsG.......................1sGGHHFQSQNHrrSS..","....LDG1HF1N..NHFEIEFGFG........................1kQQGESrFHNBSS...",".....WDSFE1N...NHFEIEF1W........................1rFGGDRFIFNJ.....","......JBEEFGS..JGFFEIIF1........................1FFHH1HFIHS......",".......BrEFHNW..KHQEIIEG........................1FEFrGQEQGS......",".......LsEEFRN..WDHEIIIHJ.......................RQIIIRHHNBK......","........LsFFEEHSRGGFEIIEG9......................SHFEIFk1S........",".........SGGGG1HQH1FEEIEGW.....................AGGHFFIkD.........","..........SHRHHFFHNEEEIF1W.....................GQH1HHERS.........","..........NFFHFFQ1GEIEEQ1...................P.SHFHHN1HRRSD.......",".........kREEHFEH1RFEErHN.OW...............WT.NQFEHNN1HFFSD......",".......WS1EEFGEERGEEFQGDK.WO.OOOOOOOOOOOO....RSQFEQ11R1rRLS......",".......W1EEFHGEEHGEEQHNK......................DHFEE1D.KBSS......."]}],
    back: [{"ox":18,"oy":-1,"palette":{"0":"#72d4ad","1":"#29d0ea","2":"#ef6999","3":"#568bc7","4":"#2eafc6","5":"#ddef59","6":"#629fdd","7":"#d2da4c","8":"#5f65dc","9":"#f585cc","A":"#1b120e","B":"#200640","C":"#b379fc","D":"#fefefe","E":"#d38ffd","F":"#e3e1ef","G":"#745aec","H":"#976cf7","I":"#303bb6","J":"#9695a9","K":"#4a4d8b","L":"#494659","M":"#969ff5","N":"#7f80f5","O":"#201d8a","P":"#303686","Q":"#6d6fc2","R":"#78073b","S":"#c5115c","T":"#e80e65","U":"#2f2c9f","V":"#6a6879","W":"#363255","X":"#b4aef7","Y":"#4941ab","Z":"#0c0a7d","a":"#631c78","b":"#842277","c":"#a8226b","d":"#f0c5f6","e":"#100d5c","f":"#fcd9e7","g":"#fe5bcc","h":"#dc49b0","i":"#ee2eb2","j":"#f19bdf","k":"#ae063a","l":"#7e7884","m":"#df408e","n":"#f579e6","o":"#eee04c","p":"#c8e86f","q":"#fde973","r":"#d2baea","s":"#b0f4f8","t":"#14a9bd","u":"#d8f9f7","v":"#f686a1","w":"#a5e771","x":"#f42b86","y":"#5755c7","z":"#b92f97"},"rows":["........................JBBBBBBBBBAK........................","...................LAAAAAMMMMMMMMMXAAAAAAA..................","................AAABMMMMMNOOOOOOOOOMMMEMPBAJ................",".............AAANMMMQyIIORSSSSTTSTTUUUNNNMXeBAV.............","..........VWAXXNMYZZaabcTadddddddddcbbbaOOZMXNALL...........",".........AAXXNOZebTTTddfddggghuigggddfjckTSeOBXAAAl.........",".......AAMMOOemnnndDjiopqgggrstugggvwwvndfnhhxeNMKKA........","......AWXyezzgdnDFggho0152gzD3h4ugm5667hggFDnjgBeNNYA.......",".....BK8UBg9ngFD4Drgo01p4onDFQh46Do1ggtogjF6DiDmhaBPQBl.....","...AAyMBbj9inhFQgh1Dzo04ohggDD4DFgio44og96hhQFhg9jbWYUAl....","...APUz9vovigFFGiHsDEmoo2ggggDfDggg2ooggFfhiQFFioovgmeOLJ...","..A8yhnmo4qohMvDtumhhhxxiTmhmifiiihixmiggFD4DFio51o7gzayA...",".A8bzjio3qhoqhiDDciSSxcocgggghhhggghqqmTxxDDDhio1p67vgjz8A..","VAeFrii2o4oogghSDSchnvfDD9AAAAAAAAADoqvnnTSfThimo4oqiizrSAW.","AUJ44Chivo2iimTznnnnAAqopABBBBBBBBBWqqAzhEnzczzm2o2mFSsQJzAJ","AFzih3FihxmSSgnnbBBBBBADBBBBBBBBBBBBDDBBBWbzhn9zmxxxmFhmKEAA","A4zhQJhxSfkgnhhBBABBBBADBBBBBBBBBBBBDDBBBBABBAhgmqkSxFFxz4AA","Ais49xSmDoDbBBBBBBBBBBADBBBBBBBBBBBBDDBBBBBBBBAADDfqmTc46mAA","Aiz0SSghqDDBBBBBBBBBBBADBBBBBBBBBBBBDDBBBBBBBBBB7DqqhSSFfiAA","AQiSSghAADABBBBBBBBBBBADBBBBBBBBBBBBDDBBBBBBBBBBBDDAhgSTmhAA","A2ShgbAAADBBBBBBBBBBBAADAAAAAAAAAAAADDABBBBBBBBBBDDBBzghSmAA","ASgCbBBBBDBBBBBBBBBBBAqRqAAAAAAAAAAqkkqABBBBBBBBBDDBBBbhhkAA",".AgABBBBADBBBBBBBBAAAKo7oCCCCCGGCCCvoqlAAABBBBBBBDDBBBBBhAV.",".ABBBBBBBDBBBBAAAACCCHFDCCCCCCHGCCCCDDCCCQAAABBBBDDBBBBBBA..",".WABBBBBBDBBBAAACCCCHHCDCCCCCCCGHCCCDDCCHHCCQAABBDDBBBBBAA..","..AABBBBADAAAACCCCCCHCCCCCCCCCCHGHCCCCCCCGCCCCAABDDBBBBAAV..","...AABBADDfAHCCCCCCHGCCCCCCCCCCH8NCCCCCCCHHCCCCCADDVBBBAA...","...LAABAqLoACCCCCCCHHCCCCCCCCCCCyGCCCCCCCHHCCCCCpLplBBAA....","....AABAADeOCCCCCCCHCCCCCCCCCCCCGGHCCCCCCHHCCCCCODDABBAA....","....LAAADDDeCCCCCCCHCCCCCCCCCCCCCG8CCCCCCHGCCCCHFDDDAAAA....","....WAAADDDACECCCCCHCCCCCECCCCCCCHGCCCCCCHGCCCCHFDDDAGAA....","...VAUHADDDACECCCCCHCCCCCECCCCCCCHGHCCCCCHGCCCEHFDFFAHGAJ...","..lACECHAAAIEECCEECHGECCCEECCCCCECH8CCCEEHGCCCECUAAAGECEBJ..","...AWEHGyyIIEEEECCEHyCECCEEECCECEECICCCEEHGCCEEEIyyyGHEPAJ..","....VeHIIGyUEEECEEEEyHEECCEEEEECEEEICEEEEHCEECEEIGGyyHeBA...",".....lAI8HyICECECEEEGyEEHHECEEECCEHICECECHCEECECIGG8IeBW....","......AyHH8yyCCCCCECHICEH8ECCCCCCHGICCCCHGCCCCEGyGHHyeJ.....","......AyCH8GICHCCCCCHICCHICCCCCCCG8IECCC8GCCCCCIGGHHyBK.....","......eHCHIGCyyCCCCCHICCGGyCCCCCCGIHCCCHIHCCCHIGHIHHHOW.....","..WeeeYEC8yECHIHCCCCGICHyGyyCCCCC8ICCCCI8CCCCI8CCIGGEHeeee..","..eXHHECGIHCCCyICCCCIGGyGHG8IHCCGIYCCCIyHCCHGIHCCGIICEHQCe..","..lY8EEHyGCCCCyICCCHIGG8HCHHy8CCyyHEHIIHCCCHGICCCHII8CECeW..","...eOyMUUHCEECyICCHyIyyGCCCHGICHy8HGUyGCCCCHGICEEEIUUGGyB...",".....eeOZCEECCIHCC8I8GyHCCCCCyGyyIIIGGHCCCCHGIHCEEHYOeeP....","......KeHECCCGIGIIGGCGyHCCCCCIIGGGGGGHCCCCHGHI8CCEEHeJ......","......eGECCCGIGHHHCCCHyGCCCCCCCHHHHGIHCCCCCGHGIGCCCCCBK.....",".....WYCGCHGGIGCCCCCCHyGHCECCCCCCCCGICECCCCGGHGyGCHHHYOJ....",".....eEYUHHGI8HEEECCCH8GGCEECCCCCCHGIHECCCCHGHGPGHGIUCel....",".....eQOeGCGeGHEEECCHGGG8HCECCCCCHH8I8CCEECCGHGOGH8OAQBJ....","......eJQHEHAGCEEEECGIGHyGHEECCCHHGIGUHCEEECHGGeGCIeJeW.....",".........ACCAOHECCECyOCCyUHCEECCHGIGGyUHCCCCHGIZCCeB........",".........JeUeFeGEEEHUGCCHyyHCECCG8IGUeUGECCGGUBIEeV.........","..........WJJFFGCCCGByyCCGyUHECCGIIZPQBHCCCGIBJeOV..........","............KPQCH8OeJWBOHHGUIHCCHUeQ..AGGCCGAl.lK...........","............JBPUeeKV..ePeCHUeGCCCZe...LBeyHECB..............",".............JKPKJ.....JACHUKBGCCCB....JPeeeBJ..............",".......................AyGyBeJeeCCQB.....JJJJ...............",".......................ePWPe...Keeee........................"]}],
  },
  top: {
    sleeves: {
      outlineRadius: 3.65,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        { ratio: 0.78, radius: 2.75, color: '#B70476' },
        { ratio: 0.78, radius: 2.55, color: '#4E0E66' },
        { ratio: 0.73, radius: 2.75, color: '#F9D827' },
        {
          ratio: 0.65,
          radius: 2.8,
          color: '#10B981',
          cuffRect: { dx: 0, dy: 0, w: 1, h: 1, color: '#38BDF8' },
        },
        { ratio: 0.59, radius: 2.75, color: '#F9D827' },
        { ratio: 0.56, radius: 2.8, color: '#EA0584' },
        { ratio: 0.56, radius: 1.1, color: '#F73AA3', offsetX: -0.3, endOffsetX: -0.2, offsetY: -0.4 },
      ],
    },
    front: [
      {
        ox: 35,
        oy: 51,
        mirrored: true,
        palette: TAY_BAC_FEMALE_PALETTE,
        rows: [
          '........OOMMM',
          '.....OOOMMPPM',
          '....OMMMOWLYL',
          '...OMMMHOWMYG',
          '..OMMMMHOWMGY',
          '..OMMMSHOWMGR',
          '..OMMMMHOWMGY',
          '..OMMMSSOWMYG',
          '..OMMMMMOWLYL',
          '..OMMMMMOWWWW',
          '..OMMHMMOOOOO',
          '..OMSSMMMMMMM',
          '..ODDDDDDDDDD',
          '..OCYGYCYGYCY',
          '..OBGYGOGYGOG',
          '..OCYGYCYGYCY',
          '..OYYYYLYYYLY',
        ],
      },
    ],
    back: [
      {
        ox: 35,
        oy: 51,
        mirrored: true,
        palette: TAY_BAC_FEMALE_PALETTE,
        rows: [
          '........OOMMM',
          '.....OOOMMMMM',
          '....OMMMMMMMM',
          '...OMMMMMMYGL',
          '..OMMMHMMYGYG',
          '..OMMMMMYGMGY',
          '..OMMMHMYGYGY',
          '..OMMMMMMYGYY',
          '..OMMSSMMMMMM',
          '..OMMMMMMMMMM',
          '..OMHHMMMMMMM',
          '..OMSSMMMMMMM',
          '..ODDDDDDDDDD',
          '..OCYGYCYGYCY',
          '..OBGYGOGYGOG',
          '..OCYGYCYGYCY',
          '..OYYYYLYYYLY',
        ],
      },
    ],
  },
  bottomSkirt: {
    front: [
      {
        ox: 34,
        oy: 68,
        mirrored: true,
        palette: TAY_BAC_FEMALE_PALETTE,
        rows: [
          '....OOPPPPOMWY',
          '...OOPPPPVOMWG',
          '...OPPPMVPOMWY',
          '..OOPPMYMPOMWG',
          '..OPPPYGVPOMWY',
          '..OPVPMYMPOMWC',
          '..OPPPPVPPOMWG',
          '..OPPMMPVPOMWY',
          '..OPMMMMMPOMWM',
          '..OOMMMMMMOWWW',
          '...OOOOOOOOOWM',
          '..........OWWW',
          '..........OOOO',
        ],
      },
    ],
    frontSit: [
      {
        ox: 34,
        oy: 68,
        mirrored: true,
        palette: TAY_BAC_FEMALE_PALETTE,
        rows: [
          '....OOPPPPOMWY',
          '...OOPPPVPOMWG',
          '..OOPPMYMPOMWY',
          '..OPPPYGVPOMWG',
          '..OPPPPVPPOMWC',
          '..OPMMMMMPOMWM',
          '..OOMMMMMMOWWW',
          '...OOOOOOOOOOO',
        ],
      },
    ],
    back: [
      {
        ox: 34,
        oy: 68,
        mirrored: true,
        palette: TAY_BAC_FEMALE_PALETTE,
        rows: [
          '....OOPPPPPPPP',
          '...OOPPPPVPPPP',
          '...OPPPMVPPPYM',
          '..OOPPMYMPPYGM',
          '..OPPPYGVPPMGY',
          '..OPVPMYMPPYGM',
          '..OPPPPVPPPPYM',
          '..OPPMMPVPPPPP',
          '..OPMMMMMPPMMM',
          '..OOMMMMMMMMMM',
          '...OOOOOOOOOOO',
        ],
      },
    ],
    backSit: [
      {
        ox: 34,
        oy: 68,
        mirrored: true,
        palette: TAY_BAC_FEMALE_PALETTE,
        rows: [
          '....OOPPPPPPPP',
          '...OOPPPPVPPPP',
          '..OOPPMYMPPYGM',
          '..OPPPYGVPPMGY',
          '..OPVPMYMPPYGM',
          '..OPMMMMMPPMMM',
          '..OOMMMMMMMMMM',
          '...OOOOOOOOOOO',
        ],
      },
    ],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: -1,
        dy: -9,
        palette: TAY_BAC_FEMALE_PALETTE,
        rows: [
          '.OOOOOOO.',
          'OYYYYYYYO',
          'OCGMGMGYO',
          'OMCYCYGMO',
          '.OOOOOOO.',
        ],
      },
      {
        kind: 'bitmap',
        dx: -1,
        dy: -5,
        palette: TAY_BAC_FEMALE_PALETTE,
        rows: [
          '.OOOOOOO.',
          'ODDDDDDDO',
          'OPMMMMMPO',
          'OPPPPPPPO',
          '.OOOOOOO.',
        ],
      },
    ],
  },
};

const TAY_BAC_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'tay_bac_male',
  setId: 'tay_bac_male',
  topId: 'tay_bac_male_top',
  bottomId: 'tay_bac_male_bottom',
  hairStyle: 'tay_bac_hair_male',
  hair: {
    frontBehind: [{"ox":0,"oy":0,"palette":{},"rows":[]}],
    front: [{"ox":21,"oy":7,"palette":{"0":"#0b97f2","1":"#2fad94","2":"#b9dc27","3":"#e6c91f","4":"#c0bb2f","5":"#1bc475","6":"#16be93","7":"#719c6f","8":"#11639b","9":"#67b598","A":"#1b120e","B":"#e8e3ee","C":"#c8c1d1","D":"#faf5fc","E":"#b1abbd","F":"#565353","G":"#252c3a","H":"#2855ab","I":"#2a70f2","J":"#8e99a5","K":"#28418d","L":"#323a4c","M":"#1e3475","N":"#0c3147","O":"#3a6fda","P":"#1c275e","Q":"#423d24","R":"#a3ed4a","S":"#f2e10f","T":"#d1e231","U":"#0dc7c7","V":"#196453","W":"#0cb4e9","X":"#a6cd4f","Y":"#19a3d1","Z":"#1db9ae","a":"#40c881","b":"#1a495c","c":"#0b1749","d":"#3e6032","e":"#92c25e","f":"#2eda9c","g":"#89dc6e","h":"#1ea170","i":"#094978","j":"#86d936","k":"#72e678","l":"#71c384","m":"#d4e515","n":"#068dd4","o":"#2a7e80","p":"#235bd0","q":"#63b95a","r":"#55d452","s":"#4bb49c","t":"#787d85","u":"#a7b125","v":"#79c669","w":"#60d36a","x":"#1899b9","y":"#0e899c","z":"#078d81"},"rows":[".....................AAAAAAAAAAG.................","................AAAAAHIIIIIIIIIAAAA..............","............JAAAHIIIIHHKKKKKKKKIIIIAAL...........","..........LAAIOOpMMMMAAAAAAAANNKKMMIOMAAA........","........AAcOOPPMNAAAQRSSSSSSTUUNNAAMMHOOAJ.......","......JAHOHPAAGVWWXSS3R2SSSTWWYZaSSbbbPPOcA......",".....AApNAAdTSSYWWWeSXffSSeWWWnRSgT3ahAiPHHA.....","....AMKcAj2kjmlWYYWWXSgTSXYWY0WlSkgmeYWnoAKMG....","...JApANYSSRS3WWqYWWWSSSSWW0rYWWSSSmsWWYjVAHPt...","...AHAunYYvSSWWxSSYWWWSSWWWYmwYWnSSX0nxsSXyAKAF..","...Abz2SxWWXYW0SffSxYWYUWYYmamTYYX2Y012S6wjyAPc..","..AAyZYm1WWYYYTSSSSS34sU3SSS3SS3Y0Y0Z5nm26S7bPcE.","..A8m9TuxxsTmOYxY03XnnXS00S3In933333ennYS33x8AcAA","..A8yX3R3Yn7sY33nYY05gOXnnnIXwZ0rw0nq3331jxx8y8AA","..A88e4n4Xx7Y0nx3332wwwrjXTnO340WJpZsXxy3318yuVAA","..AiuHtfOxxsmjqwqhAAAAAAAAAaaqaww33ROtaYOyuFzi8AA","..AA8tooTSuVVAAAAAADBEBBDBAAAAAAVzzqRR1YO3n8u88AA","..tApuuQbAAAACCCDDDDCEBDDBCtCBBDAAAAAidFux8y8FFAA","...Aq4FAAAFBBBCCDDDDEEBDDBCtECBDDBCCAAAAVq3888iAA","..FAoAAPAABDBCCBBDDBEEBDDBBtACCBBBCCBBBBAAiuu8iF.","..AAAPPPAABDBCJEBDDBEtCBDBCtAJCCBBCEBDBBBJAAoudF.","..EAAPPPAADDBEEtCBDBEtCBBBEtEAJCCBCECDDBBEEFAoVF.","...APPKMAADDBEEtCBBBEtJCBBEFA.LECCBECDDBBEECtAAF.","..tAPPMPAABBCEEAECBBEttECCCFA..FtECECDDBCEtCELAt.","..APPKKGACBBEEAEFECCCtAtCCCL....tFtECBBBCJAtEAF..",".AAMPKKPACCBEJA..GECCJAtFCCF.....tAJCBBBCJAFtAF..",".APPPKKPACEBEAC..ELLEJA.EAAE......FACBBCCGEEFAF..",".APPKKKPACCCEA....EJAAL...t........ACBCCCA...F...",".AAPKKKPAECCEA......JJ.............ACCCCCA.......",".AAPKKKPAJJCEA.....................ACCCtCA.......","tAcAKKKPAAJEEA.....................ACEEtAL.......","tAGcAMKPAAFtEA.....................EFCCAJE.......","tAGPPPccAAEAAA.....................EFLLt.........","AiiPPPGAAA...t.......................AA..........","AWW665WnAA.......................................","Ann0WYnnAA.......................................","Aduss9uuAA.......................................","EAAQQAAAA........................................","...AAAE.........................................."]}],
    back: [{"ox":28,"oy":7,"palette":{"0":"#42b3c1","1":"#dbbf34","2":"#81a287","3":"#ecd409","4":"#078e9e","5":"#166760","6":"#c1ba38","7":"#05aec6","8":"#a9e121","9":"#c9cd4e","A":"#1b120e","B":"#e6e2ec","C":"#b4aec0","D":"#c7bfd1","E":"#3b4d8e","F":"#1f4294","G":"#3372f1","H":"#1b3876","I":"#2b5dd9","J":"#2a51b6","K":"#17355a","L":"#0c253a","M":"#343a44","N":"#0d5787","O":"#1173b0","P":"#0eca9d","Q":"#31d67f","R":"#a1df42","S":"#f5ee10","T":"#4c5c2b","U":"#d3d017","V":"#61d466","W":"#0db5e2","X":"#0f99e2","Y":"#c8e53b","Z":"#8fe165","a":"#79cd73","b":"#32c2a5","c":"#30b366","d":"#7f8c2f","e":"#52ce89","f":"#21d8aa","g":"#a7d45a","h":"#4eb973","i":"#1caeaf","j":"#7d8285","k":"#6ad13f","l":"#0977d4","m":"#0a96bd","n":"#5fb152","o":"#68696a","p":"#87b151","q":"#e2e830","r":"#0ec2b8","s":"#309981","t":"#1f808c","u":"#2198a2","v":"#24aec8","w":"#24be89","x":"#49ae9f","y":"#44d66a","z":"#4a5056"},"rows":["..............CAAAAAAAAAA................","...........AAAAFGGGGGGGGHAAAC............","........AAAAIGGIFFFFJJFFJGGIAAAA.........","......CAAIGGHHKLAALAAAAALHHHGGFAA........",".....MAIIKLLNNOPPQRSSQPPPOOOLLFIIAC......","...CAHIKKTUVWXXXeSYZZSaVbWWWcdKKKJLL.....","..MAFFAAe3RSeWWXZSefP3SgXWWRSqhiOLJFAC...",".jAFHN7kSarVSaXWWe3aVSaWXu8SaVS9c4AKHM...",".AFFAXW3Sfrb3SWWWW333SWWlm33rfSSnOOAFLL..","oALAp7WWqSiU37WWlXXUSXXlrWWq3eSSmmOsLHAo.","MAtu3SXWWqSSvWWwxlXRYXXbyXWvRUgWX4sS4HAz.","ALwixpWOWWq00xa9111j111U122xiYWXmO3u45KAC","A6xmUl748Sq9uuxv7XXmaXXXvXII333OmOpp4UNAC","Ao136OUU1GGGXv11PXG11lXU6lmkGIu16OO16UNAC","AOp16pjlX16XXX2IXeWluWWlIGmyjXQlO66o1NNAC","AN61OlvyX2vv8UwQQyyyyyyyVkxXvGblwNFF1NNAC","A5OlyXXXRRtTTNAAAAAAAAAAAA5TTRgIjJIONdNAC","ANOOuu8RAAAAAAjBBBBCCBBBBAAAAAtpnuOOtFAAC","MAOtU8LAAACDBDBBBBBCCBBBBBCBBAAAK8UUFOAA.","MA66KAACBBBBBCBBBBBC2BBBBBCBBBDDAAAAUEAA.","MAAAACDCBBBBBCBBBBBCCBBBBBCBBBDDAAAAAnAA.","MAAADBDCBBBBBCBBBBBCCBBBBBCBBBDDAAKKAAAA.","oAACBBDCBBBBBCBBBBBDBBBBBBCCBBDDAAKKKAAA.",".zACDBDjBBBBBjBBBBBBBBBBBBDCBBDDAKHLHAA..",".zAjDBDjDBBBB2DBBBBBDBBBBBBjDDDDAHELHLA..","..MACDDjDDBBBCCBBBBBCBBBBBDjDDDjAEEKKHAA.","...CADCzDDDBBC2BBBBDjBBBBBCjDDDAKEEKKEAA.","....ADMAjDDDBCjBBBBjjBBBBDCjDDDAKEEHKEHKA","....ADACjDDDBC2BBBBjjBBBDD22DDDAKEEHLHEHA","....Az..zCCCDC2DBBCjCBBDDDjDDDDAKEEEKKKAA",".........MCCDCjCDBCjDBDDDCjCDD2AHEEEKAAA.","..........AjCjoDDDjjDDDDCMCDCoAALEEEEAA..","...........zAzjzDCjMDDDDAMDCAz.MAEEEKLA..","..............oADDoADDMAzjzAC...ALEKALA..","...............AjCA2AAC...C....2ALLLLLAA.","................AAAC...........oNv555vAA.","...............................oNXvvvXAA.","...............................oA8llX8AA.","................................AAqUeAAz."]}],
  },
  top: {
    sleeves: {
      outlineRadius: 3.65,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        { ratio: 0.78, radius: 2.75, color: '#0B122A' },
        { ratio: 0.78, radius: 2.5, color: '#151E42' },
        { ratio: 0.73, radius: 2.75, color: '#F7C528' },
        {
          ratio: 0.65,
          radius: 2.8,
          color: '#0279A9',
          cuffRect: { dx: 0, dy: 0, w: 1, h: 1, color: '#14D9C6' },
        },
        { ratio: 0.59, radius: 2.75, color: '#F7C528' },
        { ratio: 0.56, radius: 2.8, color: '#151E42' },
        { ratio: 0.56, radius: 1.05, color: '#213468', offsetX: -0.2, endOffsetX: -0.1, offsetY: -0.3 },
      ],
      leftArmBadge: {
        ratio: 0.28,
        pixels: [
          { dx: 0, dy: 0, color: '#14D9C6' },
          { dx: -1, dy: 0, color: '#F7C528' },
        ],
      },
    },
    front: [
      {
        ox: 35,
        oy: 51,
        mirrored: true,
        palette: TAY_BAC_MALE_PALETTE,
        rows: [
          '........OOYYD',
          '.....OOODDYDY',
          '....ODDDNDYOO',
          '...ODDDDDYYYG',
          '..ODDNNDDDYOD',
          '..ODDDDDDYYYG',
          '..ODDSSDDDYOD',
          '..ODDDDDDDYOD',
          '..ODDNNDDYYYG',
          '..ODDDDDDDYOD',
          '..ODDDDDDDYOD',
          '..ODDSSDDYYYG',
          '..ODDDDDDDYOD',
          '..OCCCCCCCCCC',
          '..OCTTTTTTTTT',
          '..OBCCCCCCCCB',
          '..OOOOOOOOOOO',
        ],
      },
    ],
    back: [
      {
        ox: 35,
        oy: 51,
        mirrored: true,
        palette: TAY_BAC_MALE_PALETTE,
        rows: [
          '........OODDY',
          '.....OOODDDDY',
          '....ODDDDDDDY',
          '...ODDDNDDDDY',
          '..ODDDDDDDYYG',
          '..ODDDDDDYGDY',
          '..ODDSSDDYYGY',
          '..ODDDDDDYGDY',
          '..ODDDNDDDYYG',
          '..ODDDDDDDDDY',
          '..ODDDDDDDDDY',
          '..ODDSSDDDDDY',
          '..ODDDDDDDDDY',
          '..OCCCCCCCCCC',
          '..OCTTTTTTTTT',
          '..OBCCCCCCCCB',
          '..OOOOOOOOOOO',
        ],
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        ox: 34,
        oy: 68,
        mirrored: true,
        palette: TAY_BAC_MALE_PALETTE,
        rows: [
          '....OOBBBOODDD',
          '...OOBBBBOODDD',
          '...OBBBBBOODND',
          '..OOBBBBBOODDD',
          '..OBBBBBBOODDD',
          '..OBBBLBBOODDY',
          '..OBBBYYYOODDY',
          '..OYYYYGYOODYY',
          '...OOOOOOOODDD',
          '.........OOOOO',
        ],
      },
    ],
    frontSit: [
      {
        ox: 34,
        oy: 68,
        mirrored: true,
        palette: TAY_BAC_MALE_PALETTE,
        rows: [
          '....OOBBBOODDD',
          '...OOBBBBOODDD',
          '..OOBBBBBOODDD',
          '..OBBBYYYOODDY',
          '..OYYYYGYOODYY',
          '...OOOOOOOOOOO',
        ],
      },
    ],
    back: [
      {
        ox: 34,
        oy: 68,
        mirrored: true,
        palette: TAY_BAC_MALE_PALETTE,
        rows: [
          '....OOBBBDDDDY',
          '...OOBBBBDDDDY',
          '...OBBBBBDDDDY',
          '..OOBBBBBDDDDY',
          '..OBBBBBSDDDDY',
          '..OBBBLLSDDDDY',
          '..OBBYYYLDDDDY',
          '..OYYYYYYYYYYY',
          '...OOOOOOOOOOO',
        ],
      },
    ],
    backSit: [
      {
        ox: 34,
        oy: 68,
        mirrored: true,
        palette: TAY_BAC_MALE_PALETTE,
        rows: [
          '....OOBBBDDDDY',
          '...OOBBBBDDDDY',
          '..OOBBBBBDDDDY',
          '..OBBYYYLDDDDY',
          '..OYYYYYYYYYYY',
          '...OOOOOOOOOOO',
        ],
      },
    ],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: -1,
        dy: -9,
        palette: TAY_BAC_MALE_PALETTE,
        rows: [
          '.OOOOOOO.',
          'OYYYYYYYO',
          'OBCYCYBBO',
          'ODDDDDDDO',
          '.OOOOOOO.',
        ],
      },
      {
        kind: 'bitmap',
        dx: -1,
        dy: -5,
        palette: TAY_BAC_MALE_PALETTE,
        rows: [
          '.OOOOOOO.',
          'OTCCCCCTO',
          'ODDDDDDDO',
          'OBBBBBBBO',
          '.OOOOOOO.',
        ],
      },
    ],
  },
};

// ============================================================================
// 7 & 8. THAILAND PREMIUM (NAM, NỮ & BÔNG TAI THAILAND)
// ============================================================================

const THAILAND_HAIR_PALETTE: Record<string, string> = {
  O: OUTLINE,
  K: '#261A1C',
  D: '#3B292B',
  B: '#4E373A',
  M: '#674B4E',
  H: '#826366',
  A: '#B45309',
  Q: '#D97706',
  G: '#F59E0B',
  Y: '#FACC15',
  J: '#FEF08A',
  W: '#FFFBEB',
  R: '#DB2777',
  P: '#F472B6',
  L: '#FBCFE8',
};

const THAILAND_MALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  // Cream-ivory silk jacket
  W: '#FFFFFF',
  I: '#F8F4EC',
  C: '#E5DDD0',
  S: '#C6BAA6',
  // Royal Thai gold & ruby medallion
  A: '#92400E',
  Q: '#D97706',
  G: '#F59E0B',
  Y: '#FACC15',
  L: '#FEF08A',
  U: '#FFFBEB',
  R: '#DC2626',
  K: '#991B1B',
  P: '#FCA5A5',
  // Crimson-maroon Chong Kraben pants
  D: '#58121B',
  M: '#7F1D2B',
  B: '#A62639',
  H: '#C43A4E',
  // White stockings & black royal shoes
  T: '#CBD5E1',
  E: '#F1F5F9',
  N: '#1E2228',
  V: '#334155',
  Z: '#090D16',
};

const THAILAND_FEMALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  // Rose-magenta & gold Sabai
  D: '#831843',
  M: '#BE185D',
  P: '#EC4899',
  H: '#F472B6',
  // Plum-purple Phasin skirt
  X: '#4A144D',
  V: '#6B2168',
  U: '#88307E',
  T: '#A34797',
  // Thai gold & ruby buckle
  A: '#92400E',
  Q: '#D97706',
  G: '#F59E0B',
  Y: '#FACC15',
  L: '#FEF08A',
  W: '#FFFBEB',
  R: '#DC2626',
  K: '#FCA5A5',
  // Delicate slippers
  C: '#F5E6D3',
  E: '#DEC6AC',
  S: '#785A42',
};

// --- Bông tai Thailand (đi kèm combo set Nữ, không bán lẻ) ---
// Mirrored half-width 21 at ox=27 => x=27..68, earlobe centered at x=29 & x=66, y=36..46
const THAILAND_EARRINGS_HALF_ROWS = [
  '..O..................', // y=36 lobe stud anchor
  '.OYO.................', // y=37 stud highlight
  '.OGO.................', // y=38 stud base
  'OOYOO................', // y=39 top diamond point
  'OGWGO................', // y=40 center diamond + pearl jewel
  'OYLYO................', // y=41 diamond bottom bevel
  '.OQO.................', // y=42 link ring
  '.OYO.................', // y=43 drop top
  'OGYGO................', // y=44 lower drop flare
  '.OQO.................', // y=45 drop tip
  '..O..................', // y=46 crisp bottom outline
];

const THAILAND_EARRINGS_DEF: UnifiedHeadwearDefinition = {
  id: 'thailand_earrings',
  pass: 'overHair',
  front: [
    {
      ox: 27,
      oy: 36,
      mirrored: true,
      palette: {
        O: OUTLINE,
        Q: '#B45309',
        G: '#F59E0B',
        Y: '#FACC15',
        L: '#FEF08A',
        W: '#FFFBEB',
      },
      rows: THAILAND_EARRINGS_HALF_ROWS,
    },
  ],
  back: [
    {
      ox: 27,
      oy: 36,
      mirrored: true,
      palette: {
        O: OUTLINE,
        Q: '#B45309',
        G: '#F59E0B',
        Y: '#FACC15',
        L: '#FEF08A',
        W: '#FFFBEB',
      },
      rows: THAILAND_EARRINGS_HALF_ROWS,
    },
  ],
};

// --- Thailand Nam (Chut Thai Royal Jacket + Puffed Chong Kraben + Stockings + Royal Crown Hair) ---
const THAILAND_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'thailand_male',
  setId: 'thailand_male',
  topId: 'thailand_male_top',
  bottomId: 'thailand_male_bottom',
  hairStyle: 'thailand_hair_male',
  hair: {
    front: [
      {
        // True-aspect PNG-extracted royal Chada spire + winged ear kanok + parted bangs (ox=22, oy=-5, w=52 => x=22..73)
        ox: 22,
        oy: -5,
        palette: THAILAND_HAIR_PALETTE,
        rows: [
          '.........................OOO........................',
          '........................OOOO........................',
          '........................OOGO........................',
          '........................OGJKO.......................',
          '........................OYJGO.......................',
          '........................OYYGO.......................',
          '.......................OGYYGOO......................',
          '......................OOGGGGQO......................',
          '.....................OOGGYYGGOO.....................',
          '....................OOQQGGGGQQOO....................',
          '...................OOGJQQQQQQGGOO...................',
          '...................OBGYJJJJYYYGQO...................',
          '...................OKQGGGGGGGGGKO...................',
          '..................OOMDOQQQMQQQKDOO..................',
          '...............OOOOGGGQQAJJQQQGGQOOOO...............',
          '..............OOKOOGGGYGGJJYGGGGQOOOOOO.............',
          '............OOODDDKKQYGGGYYGGGYQOOKKKOOO............',
          '..........OOODDDBBDKDKKGGGGGQKKKKDBBBDDDOO..........',
          '.......OOOOKDBBBBBBBDDKOBYYAOKKKDBBBBBBBDOO.........',
          '.......OOKDDMBBBBBBBBBKKOOOOKKDBBBBBBBBBDDOO........',
          '.......OODDHMBBBBBBBBBBDKKKKKBBBBBBBBBBBMBDO........',
          '.......OODMHMBBBDDDKKKBBDKKKBBBBBBBBBBBBMHBBO.......',
          '......OODMHHMBBDDDDDDKKKDKKKBDKKKKDBBBMMMHMBOO......',
          '.....OODBBMHHKDBBBBBBBKKDDKDDKKKKKDDBBBHHHMBDOO.....',
          '....OKBBBBMBDHMBBBBBBBDDKDDDKDBBBBBBDBMBMHMBDDOO....',
          '...OKBBBBBBDMHHMBBBBBKDDKKKKBBBBBBBMMMHMDMBBBBDOOOO.',
          'OOOBBBBBBDKKMHHMBMBBKOOODKKDBBKBBBBMMMHMBDBDDBDDOO..',
          '.ODBBBDDODDMMHHMMHMDKKKOKOKDKOOOBHHMMMHHMKDDKKKKOO..',
          '.OOODKKODDKMBBMBMHHOOKKKOODKOKKOOMHMMMHMMBKDDOOOO...',
          '...OOKKBDKDBBBBBMMMOOKKKOODOOKKKOMMMBBMBBBKDDKKOO...',
          '...OOKDBDOBBBBBDBBMOKKKKKKDOOOKKKMBBBBBBBBKKDDKOO...',
          '.OOOKKDBDKBBBBBDBBBOOOOOOOOOOOOOODBBBDBBBBKKDDKOOOO.',
          '..OJOOKDDKDBBBBBDBBO..............OBBBDBBBBDODDOOOJO',
          'OGYOYADDKBBDBBKDBBO..............OBBBKBBBDDOKKGGOYGO',
          'OYGOGOKKDDDOOOOOOO................OOOOOOOBODOOOJOGYO',
          '.OOOQOOOOODDO............................OKDOOOOOQOO',
          '..........ODO............................OKO........',
          '..........ODO............................OKO........',
          '..........ODO............................OKO........',
          '...........O..............................O.........',
        ],
      },
    ],
    back: [
      {
        // True-aspect PNG-extracted royal Chada spire + winged ear kanok + layered espresso back hair (ox=23, oy=-5, w=50 => x=23..72)
        ox: 23,
        oy: -5,
        palette: THAILAND_HAIR_PALETTE,
        rows: [
          '........................OO........................',
          '.......................OOO........................',
          '......................OOJBO.......................',
          '......................OOJGO.......................',
          '......................OBJYO.......................',
          '......................OMJYO.......................',
          '......................OGJYBO......................',
          '.....................OQGGGQO......................',
          '....................OOGGGGGGO.....................',
          '...................OQQQGGYGAAO....................',
          '...................OYYYQQGQYGOO...................',
          '...................OGJJJJJYYGGO...................',
          '...................OGGGGYGGGQAO...................',
          '.................OOBKDQQAQAAKDOO..................',
          '...............OOOAGGGQQJYGGGGGDOOO...............',
          '.............OOKOOGGGGGGJYQYGGGOOOKOO.............',
          '............OODDDDOGGGGGJYGYYGQOKDDDOO............',
          '..........OODBBBBBDKKGGYGGGQKKKDDBBBDDOO..........',
          '.........OODBBBBBBDKKOOAJGOOKKKKDBBBBBDOO.........',
          '........OOBBBBBBBDDDDKKOOAOKDBDDKDBBBBBDOO........',
          '.......OOBBBBBBDDBBBDOKKKKKODBBBBBDBBBBMDOO.......',
          '......OOBBHBBBDBBBBBKKDDDDDKDBBBBBBDBBMHMDOO......',
          '......OKDHHMMDBBBBBBKDBDKBBDKDBBBBBBBMMHHBKO......',
          '.....OODBMHHDBBBBBBDDBBDDBBBDDBBBBBBBBHHMBDOO.....',
          '.....ODBBMHBBHBBBBBDBBBDDBBBBDBBBBBBMBMHBBBDO.....',
          '....OOBBBBBKHHBBBBDBBBBDDBBBBDBBBBBMMMBHBBBBDOO...',
          '...OODBBBBDBHHHMBBDBBBBBBBBBBBBBBBMHHHMDBBBBBDOOOO',
          '..OODBBBBDDMHHHHMMDBBBBBBBBBBBBBMMHHHHMOKBBBBBDDOO',
          'OOODDBBBKKDMMHHHHBDMMBBBBMBBMMMBBHHHHMMDKKBBBBDOO.',
          '.ODDDDOKKKDMBHHHMDBMHMMBBMHHHHBBBMHMBBMBKDKOOOOO..',
          '.OOOOOKKDKDBBMHMMDBMHMMBBMHHHMBBBBMMBBBBKKKOOOO...',
          '...OOKDDBKBBBBBMMDDBMMMBBHMMMDBBBBBMBBBBKKDKKOO...',
          '...OOKDBDKBBBBBBBDKBBBMBBMMBBDDBBBDBBBBBDKDDDKO...',
          '...OOKDDKOBBBBBBBBODBBBBDBBBDKDBBBDBBBBBDKDDKOO...',
          '...OOODDKOBBBBBBBBOKBBBBDBBBKDBBBBDBBBBBDKDDOOO...',
          '..OOGOKDKOBBBBBBBBKOBBBBDBBDKDBBBBDDBBBBOODKOYOO..',
          '..OOOOOOKKBBBBBBBBKOBBBBDBBDODBBBBKDBBBBOKOOOOOO..',
          '........OKBBDDBBBBKKOBBBBDDODBBBBBOKBBBDKO........',
          '........OKDBKKBBBBOKOKBBBBKKDBBBBKOKBBBOKO........',
          '........OKKDDODBBBOKKODBBBOKDBBBBOOKBBBOKO........',
          '........OKODKOODBBKKDKOODDOKBBBBBOKKBBOOKO........',
          '........OKOODKOKBBKKDDKOOOOKBBBKOKKDBOOKKO........',
          '........OKKOKKKODBBKDDKKKOKDBBBOOKKBDOKKKO........',
          '........OOKKOKKOOBBODDDDKKDBBBOOKKODOKKKKO........',
          '........OOOKKKKKOOKKDDDDKKDDDOOKKKOOKKKKOO........',
          '........OKOKKKKKKOOOKDDDKDDDOOKKKOKKKKKOOO........',
          '.........OOKKKKKKKKOOKDDDKOOOKKKKOKKKKKOO.........',
          '.........OOOKKKKKKKKOOKKDKOKKKKKKKKKKKKOO.........',
          '..........OOKKOKKKKKKOOKDKOKKKKKKKKOKKKO..........',
          '.........OOOKOOKKKKKKKOOKOKKKKKKKKKOOKOOO.........',
          '.........OOKKOOOKKOKKKKOOOKKKKKKKKKOOOOO..........',
          '..........OOOOOOKKOKKKKKOOKKKKKOKKOOKOO...........',
          '............OOOOOKKOKKKKKKKKKKKOKKOOOO............',
          '................OOOOKKKKKKKOKKKOOO................',
          '.................OOOOOOOOOOOOOOOO.................',
        ],
      },
    ],
  },
  top: {
    sleeves: {
      outlineRadius: 3.65,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        { ratio: 0.78, radius: 2.75, color: '#D97706' },
        {
          ratio: 0.73,
          radius: 2.8,
          color: '#FACC15',
          cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#FEF08A', glintDy: -1, glintColor: '#FFFBEB' },
        },
        { ratio: 0.65, radius: 2.75, color: '#C6BAA6' },
        { ratio: 0.65, radius: 2.35, color: '#E5DDD0', offsetX: 0, endOffsetX: 0.2, offsetY: -0.2 },
        { ratio: 0.65, radius: 1.35, color: '#F8F4EC', offsetX: -0.3, endOffsetX: -0.1, offsetY: -0.5 },
      ],
    },
    front: [
      {
        // Cream-ivory Thai jacket + Mandarin collar + diagonal gold sash + ruby-gold belt (ox=36, oy=51, w=24)
        ox: 36,
        oy: 51,
        palette: THAILAND_MALE_PALETTE,
        rows: [
          '......OOQGGGGGGQOO......', // y=51 gold-trimmed Mandarin collar
          '.....OIIGYYWWYYGIIO.....', // y=52
          '....OIIICQGGGGQGQGYO....', // y=53 sash over right shoulder
          '...OIIWWWIIICOGYYLGYO...', // y=54
          '..OIIWWWWWICOGYYGYGICO..', // y=55 diagonal sash sweep
          '..OIIWWWWICOGYYLGYICSO..', // y=56
          '..OIIIWWICOGYYGYGIIICO..', // y=57
          '..OIIIWICOGYYLGYICIICO..', // y=58
          '..OIIIIIOGYYGYGIYIIICO..', // y=59 central gold button
          '..OIIIICOGYGGYGICCIICO..', // y=60
          '..OICIIOGYLGYGIIICIICO..', // y=61
          '..OICCQGYYGYGIICCYCCSO..', // y=62 sash reaches left waist + gold button
          '..OICQGGYGYGCCCIIICCSO..', // y=63
          '..OIQGGGGQCCCCIIICCCSO..', // y=64 sash tucks into belt at left waist
          '..OQQQQQQQYYYYQQQQQQQO..', // y=65 wide gold royal belt
          '..OGYYYYYYGRRGYYYYYYGO..', // y=66 belt + central ruby medallion
          '..OYLLLLLYPRRPYLLLLLYO..', // y=67
          '..OQQQQQQQGRRGQQQQQQQO..', // y=68
        ],
      },
    ],
    back: [
      {
        // Back ivory jacket + collar + diagonal gold sash from top-left to right waist (ox=36, oy=51, w=24)
        ox: 36,
        oy: 51,
        palette: THAILAND_MALE_PALETTE,
        rows: [
          '......OOIIIIIIIIOO......', // y=51 collar back
          '.....OIIIIIWWIIIIIO.....', // y=52
          '....OQGYIWWWWWWIIICO....', // y=53 diagonal sash starts at back left shoulder
          '...OGYLGYIIIIIIIIIICO...', // y=54
          '..OIYGYGYGIIIIIIIIIICO..', // y=55
          '..OICYGYLGYIIIIIIICCSO..', // y=56
          '..OICCYGYGYGIIIIICCCSO..', // y=57
          '..OICCCYGYLGYIIIICCCSO..', // y=58
          '..OICCCCYGYGYGIICCCCSO..', // y=59
          '..OICCCCCYGYLGYICCCCSO..', // y=60
          '..OICCCCCCYGYGYGCCCCSO..', // y=61
          '..OICCCCCCCYGYLGYCCCSO..', // y=62
          '..OICCCCCCCCYGGGYGICSO..', // y=63
          '..OICCCCCCCCCCQQQQCCSO..', // y=64
          '..OQQQQQQQQGGGGQQQQQQO..', // y=65 wide gold belt back
          '..OGYYYYYYYYYYYYYYYYGO..', // y=66
          '..OYLLLLLLLLLLLLLLLLYO..', // y=67
          '..OQQQQQQQQGGGGQQQQQQO..', // y=68
        ],
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        // Lower jacket peplum + central hanging gold-crimson brocade flap (ox=35, oy=68, w=26)
        ox: 35,
        oy: 68,
        palette: THAILAND_MALE_PALETTE,
        rows: [
          '...OQQQQQGGGRRGGGQQQQQO...', // y=68 belt base flush with x=38..57 + ruby rim
          '..OIIIIIOQGYGGGYGQOIIIIO..', // y=69 flared ivory peplum + central apron flap
          '..OIIICCOQGYYYYYGQOICCSO..', // y=70
          '.OIIICCCOOQGYLYGQOOICCCSO.', // y=71
          '.OIIICCCOOQGGYGGQOOICCCSO.', // y=72
          '.OICCCCCOOQGBYBGQOOICCCSO.', // y=73 diamond brocade motif on apron
          '.OSSSSSOOOQGYYYGQOOSSSSSO.', // y=74 jacket bottom shade
          '.OOOOOOO..QGGBGGQ..OOOOOO.', // y=75 peplum outline ends cleanly
          '..........QGYLYGQ.........', // y=76 hanging brocade apron continues
          '..........QGYYYGQ.........', // y=77
          '..........QGBYBGQ.........', // y=78
          '..........QGYYYGQ.........', // y=79
          '..........QGGGGQ..........', // y=80
          '..........OYYYYO..........', // y=81 pointed symmetric tip (x=45..50)
          '...........OOOO...........', // y=82
        ],
      },
    ],
    frontSit: [
      {
        ox: 35,
        oy: 68,
        palette: THAILAND_MALE_PALETTE,
        rows: [
          '...OQQQQQGGGRRGGGQQQQQO...',
          '..OIIIIIOQGYGGGYGQOIIIIO..',
          '.OIIICCCOOQGYYYYGQOICCCSO.',
          '.OICCCCCOOQGYLYGGQOICCCSO.',
          '.OSSSSSOOOQGYYYGQOOSSSSSO.',
          '.OOOOOOO..QGGGGQ...OOOOOO.',
          '..........OOOOOO..........',
        ],
      },
    ],
    back: [
      {
        ox: 35,
        oy: 68,
        palette: THAILAND_MALE_PALETTE,
        rows: [
          '...OQQQQQGGGGGGGGQQQQQO...', // y=68 flush with x=38..57
          '..OIIIIOOQGYGGGYGQOOIIIO..', // y=69
          '..OIIICOOQGYYYYYGQOOICSO..', // y=70
          '.OIIICCCOOQGYLYGQOOICCCSO.', // y=71
          '.OIIICCCOOQGGYGGQOOICCCSO.', // y=72
          '.OICCCCCOOQGYGYGQOOICCCSO.', // y=73
          '.OSSSSSOOOQGGGGGGQOSSSSSO.', // y=74
          '.OOOOOOO..QGYYYGQ..OOOOOO.', // y=75
          '..........QGYYYGQ.........', // y=76
          '..........QGBYBGQ.........', // y=77
          '..........QGYYYGQ.........', // y=78
          '..........QGGGGQ..........', // y=79
          '..........OYYYYO..........', // y=80 symmetric pointed tip
          '...........OOOO...........', // y=81
        ],
      },
    ],
    backSit: [
      {
        ox: 35,
        oy: 68,
        palette: THAILAND_MALE_PALETTE,
        rows: [
          '...OQQQQQGGGGGGGGQQQQQO...',
          '..OIIIIOOQGYGGGYGQOOIIIO..',
          '.OIIICCCOOQGYYYYGQOOCCCSO.',
          '.OICCCCCOOQGYLYGGQOOCCCSO.',
          '.OSSSSSOOOQGGGGGGQOOSSSSO.',
          '.OOOOOOO..OOOOOOO..OOOOOO.',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#7F1D2B',
    shadeColor: '#58121B',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [
      {
        // Puffed ("bung nhẹ") crimson-maroon Chong Kraben pants with gold diamond motifs (ox=32, oy=70, half-width 16 => x=32..63)
        ox: 32,
        oy: 70,
        mirrored: true,
        palette: THAILAND_MALE_PALETTE,
        rows: [
          '....OOBBBBBBBBBB', // y=70 waist under jacket
          '...OBBBBBBBBBBMM', // y=71
          '..OBBBBHHBBBBMMM', // y=72 swells outward
          '..OBBHYBBHBBBBMM', // y=73 gold diamond brocade
          '.OOBBYLYBBBBBMMM', // y=74
          '.OBBBBYBBBBBBMMM', // y=75
          '.OBBBBBBBBHHBMMM', // y=76 fullest puff
          '.OBMBBBBBBHYBBMM', // y=77
          '.OBMMBBMMBYLYBDM', // y=78
          '..OBMMMMMBBYBDDM', // y=79
          '..ODMMMMMMMBDDDO', // y=80 center cleft begins
          '..ODDDDDMMMDDOOO', // y=81 knee puff gather
          '...ODDDDDDDDO...', // y=82 puffed leg knee cuffs
          '....ODDDDDDO....', // y=83
          '.....OOOOOO.....', // y=84 clean cuff edge above white stockings
        ],
      },
    ],
    back: [
      {
        ox: 32,
        oy: 70,
        mirrored: true,
        palette: THAILAND_MALE_PALETTE,
        rows: [
          '....OOBBBBBBBBBB',
          '...OBBBBBBBBBBMM',
          '..OBBBBHHBBBBMMM',
          '..OBBHYBBHBBBBMM',
          '.OOBBYLYBBBBBMMM',
          '.OBBBBYBBBBBBMMM',
          '.OBBBBBBBBHHBMMM',
          '.OBMBBBBBBHYBBMM',
          '.OBMMBBMMBYLYBDM',
          '..OBMMMMMBBYBDDM',
          '..ODMMMMMMMBDDDO',
          '..ODDDDDMMMDDOOO',
          '...ODDDDDDDDO...',
          '....ODDDDDDO....',
          '.....OOOOOO.....',
        ],
      },
    ],
    frontSit: [
      {
        ox: 32,
        oy: 70,
        mirrored: true,
        palette: THAILAND_MALE_PALETTE,
        rows: [
          '....OOBBBBBBBBBB',
          '...OBBBBBBBBBBMM',
          '..OBBHYBBHBBBBMM',
          '.OOBBYLYBBBBBMMM',
          '.OBBBBYBBBBBBMMM',
          '.OBMMMMMMMBBBDDM',
          '..ODDDDDMMMBDDOO',
          '...ODDDDDDDDDO..',
          '....OOOOOOOOO...',
        ],
      },
    ],
    backSit: [
      {
        ox: 32,
        oy: 70,
        mirrored: true,
        palette: THAILAND_MALE_PALETTE,
        rows: [
          '....OOBBBBBBBBBB',
          '...OBBBBBBBBBBMM',
          '..OBBHYBBHBBBBMM',
          '.OOBBYLYBBBBBMMM',
          '.OBBBBYBBBBBBMMM',
          '.OBMMMMMMMBBBDDM',
          '..ODDDDDMMMBDDOO',
          '...ODDDDDDDDDO..',
          '....OOOOOOOOO...',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // White/cream knee-high stockings + royal black-and-gold shoes per leg [sx, legB]
      {
        kind: 'bitmap',
        dx: 0,
        dy: -12,
        palette: THAILAND_MALE_PALETTE,
        rows: [
          '.OWWWO.', // dy=-12 stocking cuff at knee
          'OEWWWTO', // dy=-11
          'OEWWWTO', // dy=-10
          'OEWWWTO', // dy=-9
          'OEWWWTO', // dy=-8
          'OEWWWTO', // dy=-7
          'OTTTTTO', // dy=-6 stocking shade above shoe
          'OOOOOOO', // dy=-5 shoe top outline
          'ONYYYNZ', // dy=-4 gold instep band
          'ONLYLNZ', // dy=-3 bright gold diamond buckle
          'ONVVVNZ', // dy=-2 black leather toe sheen
          'OZZZZZO', // dy=-1 dark royal sole
        ],
      },
    ],
  },
  vfx: {
    hairFrontSparkles: [
      { x: 48, y: -2, period: 2050, phase: 0.06, kind: 'bling', size: 'medium', tone: 'gold' },
      { x: 48, y: 7, period: 2350, phase: 0.44, kind: 'bling', size: 'small', tone: 'gold' },
      { x: 48, y: 12, period: 2500, phase: 0.72, kind: 'bling', size: 'small', tone: 'gold' },
      { x: 24, y: 28, period: 2250, phase: 0.25, kind: 'bling', size: 'small', tone: 'gold' },
      { x: 71, y: 28, period: 2250, phase: 0.62, kind: 'bling', size: 'small', tone: 'gold' },
    ],
    hairBackSparkles: [
      { x: 48, y: -2, period: 2050, phase: 0.1, kind: 'bling', size: 'medium', tone: 'gold' },
      { x: 48, y: 7, period: 2350, phase: 0.48, kind: 'bling', size: 'small', tone: 'gold' },
      { x: 48, y: 12, period: 2500, phase: 0.78, kind: 'bling', size: 'small', tone: 'gold' },
      { x: 25, y: 31, period: 2350, phase: 0.3, kind: 'bling', size: 'small', tone: 'gold' },
      { x: 70, y: 31, period: 2350, phase: 0.68, kind: 'bling', size: 'small', tone: 'gold' },
    ],
  },
};

// --- Thailand Nữ (Bare-shoulder Rose-Gold Sabai + Wrist Bangles + Plum Phasin Skirt + Floral Crown Bun) ---
const THAILAND_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'thailand_female',
  setId: 'thailand_female',
  topId: 'thailand_female_top',
  bottomId: 'thailand_female_bottom',
  hairStyle: 'thailand_hair_female',
  hair: {
    frontBehind: [
      {
        // Graceful S-wave side curls behind lower cheeks & Thailand earrings (mirrored half-width 21 at ox=27 => x=27..68)
        ox: 27,
        oy: 40,
        mirrored: true,
        palette: THAILAND_HAIR_PALETTE,
        rows: [
          '..OKBO...............', // y=40 behind ear
          '.OKBKO...............', // y=41
          '.OKDO................', // y=42
          '.OKBKO...............', // y=43
          'OKDO.................', // y=44
          'OKBKO................', // y=45 gentle S-wave curl
          'OKDO.................', // y=46
          '.OKBO................', // y=47
          '.OKBKO...............', // y=48
          '..OKBKO..............', // y=49
          '..OKDO...............', // y=50
          '..OKBO...............', // y=51
          '.OKDO................', // y=52
          '.ODO.................', // y=53 slim tapered flick
          '.OO..................', // y=54
          '.O...................', // y=55 pointed curl tip
        ],
      },
    ],
    front: [
      {
        // True-aspect PNG-extracted high bun + Kiao crown + sakura blossom + jasmine tassels + parted bangs (ox=24, oy=-3, w=50 => x=24..73)
        ox: 24,
        oy: -3,
        palette: THAILAND_HAIR_PALETTE,
        rows: [
          '......................OOOO........................',
          '..................OOOOOOJOOOOOOO..................',
          '.................OODDDDOJGOKBDDOO.................',
          '...............OODDMBBDYJYODBBBDDO................',
          '...............ODDMMMBOJJJMDBMBMDOO...............',
          '............OOOODBMMMOMJYYJMBMMMBKOO..............',
          '............ODODBDBBDKJYYYJQKBMBBDKOO.............',
          '............OOKKDDDOMJYGYQYJGBDDBDDOO..OO.........',
          '............OOKKKDDOYJGGGGGYJODKDKDOOOOOOO........',
          '...........OOHOKKKKOOGGYJGQGHODDDKKKOOMPRO........',
          '...........OYJOKKOOMOAAJGYQMDBOKKOOKORPPPOO.......',
          '...........OJYJOOGYJJGJGJGYYJYQOOOPDOPPPPRO.......',
          '...........OGYGAGYGGGGQJJYGYGGGGOPPPRPPPPRO.......',
          '...........OQYQAGGGJYGGGYQGYYGGGOPPPPPPPPDBOO.....',
          '...........OGMOOOOOKYGGYQGGYYKOOOPPPPPPPPRPPOO....',
          '...........OODDDKKDDDOKYJQKOKKKKOOMPPPJJRPPPPRO...',
          '.........OOODDDBBBBDDKOQYKKKKDBDDOPPPPYJPPPPPKO...',
          '........OODDBMBBBBBBBDKOOOKDBBBBOPLPPPPPPPPPMO....',
          '......OOODDBMMBBBBBBBBDKKKDBBBBBOPPPPPRPPRPOOO....',
          '.....OODDBBMMMBBBBDDDBBKKDBBDDBBBOKRRMPPLPRROO....',
          '.....OKDBBBMMMBBKKKKKKDKKDDKKKKKDDOOOMPPPPRROO....',
          '....OKDBBBBMMDDKDBBBDKKKKKODBBBDKKKKKODRPPHOBDO...',
          '...OODBBBBDDDDBBBBBBBDKKKODBBBBBBBKDBKOOROOYWDGO..',
          '...ODDBBKKBMDMBBBBBBBBDKKDBBBBBBBBBKBBDKKOOYJWGOO.',
          '...OKDDDKBBDHHBBBBBBBBBKKBBBBBBBBMHBOBBDKOYWYYYMO.',
          '..OOKKDBBMDMHHBBBBKOOOBDDBOOOKBMBMHHKDDDKOGWYYYWO.',
          '..OKKDDBBDBHHHHMBKOKKKODDOOKKOKMMHHHMKDDKOKGYYGWO.',
          '.OKKDBBBBDMMHHHHDOKKKKKKKOKKKKOBHHHMBDKBBKOOHYOOO.',
          '.OKDBBBDDDMBHMHMKOKKKKKKKKKKKKOOHHMMBBKDBDOOKGOQO.',
          '.OKDDDDKBBBBBBHDOOOOOOOOOOOOOOOOBBBBBBDOKDKOMGOYO.',
          '.OKDKKODBBBBBBBO...............ODBBBBBBDODKOMQOYO.',
          'OOOKKOKBBBDBBDBO................OBDBBBBBKKKOYGOQO.',
          '...OOOOOBDOOOOO.................OOOOOOBBOOOOYGOJYO',
          '........OO............................OO....OQOYYO',
          '.........O............................O.....OOOQQO',
          '.........O............................O.......OOO.',
          '.........O............................O...........',
          '.........O............................O...........',
        ],
      },
    ],
    back: [
      {
        // True-aspect PNG-extracted high bun + gold clasp + sakura blossom + jasmine tassels + S-curls (ox=27, oy=-3, w=44 => x=27..70)
        ox: 27,
        oy: -3,
        palette: THAILAND_HAIR_PALETTE,
        rows: [
          '..................OOOOO.....................',
          '...............OOOKDKDOOOOO.................',
          '.............OOKDDBDDDDDDKOO................',
          '............OODDBBBDDBBBBBDOO...............',
          '............ODBBBMBDBMBBBBBDOO..............',
          '...........ODBHMMHDDBMMHMMBBDOO.............',
          '..........OODMMMMMDBBMMHHHMDBKOOOO..........',
          '.........OODDMBMMMDBBBMMMMBKBDOOORO.........',
          '.....OOOOOOBDDBBBBDDBBBBBBBKBBKOPPO.........',
          '.....OJGOOKBDDBBBBKKDBBBBBDKBBKRLPHO........',
          '.....OJJQODBDKDBBBKODBBBBDKKBDDPPPPMOO......',
          '.....OJJQODBBODDBDKOKDBBDKKBDDOPPPPPOO......',
          '.....OJJQOKDBKOKDDKOOKDBKKODKKOPPPLPOO......',
          '...OOQGYGOOKDDOOKKKKOKDKKOKDKORPRPPKOO......',
          '..OGJJYGGGOKKDDOOKODJOKKODDKORPRPPRPROO.....',
          '..OJJJGGGGAOKKDDDOOJJQOOKKKORPRJJRPPPPPOO...',
          '...OYYGGGQAOOKKKOOYJYYMOOOOORPRJYYPPPPPOO...',
          '....OGJGQOOOOQMMMQYGGGYBMBBOKPPJYRPPPRBO....',
          '....OGJGOOKKOOYJJGGGJQGGYGGOORPPRPPMHOO.....',
          '....OKKOOKDKOOOGYYYQYGGYGBOOODPPPPPPDOO.....',
          '....OOOODDDDKOOOYGYGGYGGKOOOOOMRPPPPPOO.....',
          '...OOKKDBBKKDDKKOOQYJYMOOKKKKKOOPPPPROOO....',
          '...OKKDBBDKDBBDDKOOOGOOOKDBKKKKKORRROOWOO...',
          '...OKDBBDMHBBKDDDBDKKKDBKKBBBDDDKOOOQYWGDO..',
          '..OKKBBKDMHMDDDKBBDDKDBBBDDBBBDDDKOOWYYGQO..',
          '.OOKDBDDMMMBBMDBBBBDDBBBBBDBBMMKOKOWWYGYQWOO',
          '.OKDDDKBMMBDMMDBBBBDBBBBBBDBMHMBOKOOYYGGWWOO',
          '.OKDDKDBMMKBMBBHBBBDBBBBBMBKMMBBDKKOOGWQQOO.',
          'OOKDKKBBBBKMMKMHMBMDBMBBMMMKBMBBBKKKOKMKMOO.',
          'OKKKODBBBDDMMDMMHHMDBMMMMMMKDBBBBDOKKQGKYGO.',
          'OKDOKDBBDKBBBDMMHMBKBHHHMMBDKBBDDDOKOQGOYQO.',
          'OKOODBBDKDBBDDMMMBBKDMMHMBBBKDBDKDDOOJYOQOO.',
          'OOOKBBDDKBBBDDBBBBBKDBBMBBBBKDBBDKDKOGMOYQO.',
          'OOOOBDDKDBBDKDBBBBDKKBBBBBBBBKDBBKKOBJOOOOO.',
          '....OKKKDBBDKBBBBBDOKDBBBDBBBODDBDKOKO......',
          '....OKODBBBKKDBBBBDOKDBBBDDDDKOBBBDOKO......',
          '....OKDBBBKKKDBBBBDOKDBBBKDDDKOKDBDOKO......',
          '....OKBDDKOKKDDBBDDOKDBBBKKDDKKOKDDDKO......',
          '....OKDDKKOKKDDDBDDOKKDDDKDDDKKKOKDDKO......',
          '....OKKKKOKKKDDDBDKOKKDDKDDBKKOKKOKDKO......',
          '....OKDOOKKKKDDDDDOOKKDDKKKDKKOKKKOOKO......',
          '....OOOOKKKKKDDDDOOOKKDKKKKDKKOKKKKKKO......',
          '...OOOOKKKKKOKDDKOKOKKKKKKKKKOOKKKKKKOO.....',
          '...OOKKKKKKOOKKKKOKOKKKKKKKKKOOKKKKKOOO.....',
          '.....OKKKKKOKOKKOKKOKKKKKKKKKOKKKKKKO.......',
          '.....OKKKKKOOKOOKKKOOKKKKKKKOOKKKKKOO.......',
          '......OKKKKKOKOKKKKOOKKKKKKKOOKKKKKO........',
          '.......OKKKKKKKKKKKKKKKKKKKKKKKKKKO.........',
          '.....OOOOKKKKKKKKKKKKKKKKKKKKKKKKOOOO.......',
          '...OOO...OOKKKKKKKKKKKKKKKKKKKKOO...OOO.....',
          '..ODO......OOOOOOOOOOOOOOOOOOOO......ODO....',
          '.ODO.........OOOOOOOOOOOOOOOO.........ODO...',
          '.OO....................................OO...',
          '.ODO..................................ODO...',
          '..ODO................................ODO....',
          '...OO................................OO.....',
          '...OO................................OO.....',
          '..OO..................................OO....',
          '..O....................................O....',
        ],
      },
    ],
  },
  behindBody: {
    front: [
      {
        // Flowing pink-gold Sabai shawl tail behind right bare arm (ox=54, oy=53, w=13 => x=54..66)
        ox: 54,
        oy: 53,
        palette: THAILAND_FEMALE_PALETTE,
        rows: [
          'OO...........', // y=53 shoulder tuck
          'OPOO.........', // y=54
          'OGYPO........', // y=55
          'OMPYPO.......', // y=56
          '.OPPYGO......', // y=57
          '.OMPPYPO.....', // y=58
          '..OPGPYPO....', // y=59
          '..OMPPPYGO...', // y=60
          '..OMPYGPYPO..', // y=61
          '..OMPPPYGPO..', // y=62
          '...OPPYPGPO..', // y=63
          '...OMPPPYPO..', // y=64
          '...OMPGPYGO..', // y=65
          '...OMPPPYGO..', // y=66
          '...OMPYPGPO..', // y=67
          '...OMPPPYGO..', // y=68
          '...OMPGPYGO..', // y=69
          '...OMPPPYPO..', // y=70
          '...OMPYPYGO..', // y=71
          '...OMPPPYGO..', // y=72
          '...OMPGPYPO..', // y=73
          '...OMPPPYGO..', // y=74
          '...OMPYPYGO..', // y=75
          '...OMPPPYGO..', // y=76
        ],
      },
    ],
  },
  top: {
    // Bare skin arms + sleek 1px twin golden wrist bangles on BOTH wrists
    wristRings: {
      ratios: [0.63, 0.77],
      radius: 1.0,
      color: '#FACC15',
      outlineColor: OUTLINE,
      highlightColor: '#FEF08A',
    },
    front: [
      {
        // Bare left shoulder + full chest-covering diagonal rose-gold Sabai + tiny midriff peek + gold belt (ox=36, oy=51, w=24)
        ox: 36,
        oy: 51,
        palette: THAILAND_FEMALE_PALETTE,
        rows: [
          '........................', // y=51 bare neck/collar
          '.................OOO....', // y=52 Sabai starts on viewer's right shoulder
          '..............OOGYPPPO..', // y=53
          '...........OOGYPPPPHPO..', // y=54
          '........OOGYPPPPPYGPYPO.', // y=55 diagonal chest Sabai sweep
          '.....OOGYPPPPPHYWYPHPYO.', // y=56 central gold diamond brooch
          '..OOGYPPPPPPPGYYWYYGPPO.', // y=57 covers full left chest (x=38..58)
          '..OGYPPPPPPPPPGYGYPPPPPO', // y=58
          '..OMPPPPPPGYPPPPPPPPPPPO', // y=59 right Sabai wraps continuously to behindBody
          '..ODMPPPPYLYPPPPPPPPPPPO', // y=60
          '..ODMMMMMPPPPPPPPPPPPPPO', // y=61
          '..OODDDDDDDDDMMMPPPPPPPO', // y=62 clean under-bust bodice edge across full chest
          '............OODDDDDPPPPO', // y=63 subtle midriff peek on left-center (x=38..47)
          '................OODPPPPO', // y=64 right Sabai drape continues into belt
          '..OQQQQQQQQYYYYQQQQQQO..', // y=65 ornate gold waist belt (x=38..57)
          '..OGYYYYYYGRRGYYYYYYGO..', // y=66 belt + central ruby medallion
          '..OYLLLLLYPRRPYLLLLLYO..', // y=67
          '..OQQQQQQQGRRGQQQQQQQO..', // y=68
        ],
      },
    ],
    back: [
      {
        // Bare left back shoulder + full diagonal pink Sabai + slight back waist peek + gold belt (ox=36, oy=51, w=24)
        ox: 36,
        oy: 51,
        palette: THAILAND_FEMALE_PALETTE,
        rows: [
          '........................', // y=51
          '.................OOO....', // y=52
          '..............OOGYPPPO..', // y=53
          '...........OOGYPPPPHPO..', // y=54
          '........OOGYPPPPPGYPYPO.', // y=55
          '.....OOGYPPPPPPPPPPPYPO.', // y=56
          '..OOGYPPPPPPGYGPPPPPYPO.', // y=57 covers full back torso (x=38..58)
          '..OGYPPPPPPPGYGYPPPPPPPO', // y=58
          '..OMPPPPPPPPPPPPPPPPPPPO', // y=59
          '..ODMPPPPPGYPPPPPPPPPPPO', // y=60
          '..ODMMMMMPPPPPPPPPPPPPPO', // y=61
          '..OODDDDDDDDDMMMPPPPPPPO', // y=62 clean under-bodice edge
          '............OODDDDDPPPPO', // y=63 subtle waist peek on back left
          '................OODPPPPO', // y=64
          '..OQQQQQQQQGGGGQQQQQQO..', // y=65 gold waist belt back (x=38..57)
          '..OGYYYYYYYYYYYYYYYYGO..', // y=66
          '..OYLLLLLLLLLLLLLLLLYO..', // y=67
          '..OQQQQQQQQGGGGQQQQQQO..', // y=68
        ],
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        // Belt ruby tip (symmetric at x=45..50) + pointed lower Sabai drape sweeping down past the Phasin hem (ox=44, oy=66, w=23 => x=44..66)
        ox: 44,
        oy: 66,
        palette: THAILAND_FEMALE_PALETTE,
        rows: [
          '.OGYYGO................', // y=66 center ruby-gold buckle top (x=45..50)
          'OGKRRKGO...............', // y=67 center ruby jewel (x=47..48)
          '.OGYYGO................', // y=68
          '..OOOO.................', // y=69
          '.......................', // y=70
          '.......................', // y=71
          '.......................', // y=72
          '.......................', // y=73
          '.......................', // y=74
          '..............OMPPPYGO.', // y=75 lower Sabai tail continues below right hand
          '..............OMPGPYGO.', // y=76
          '..............OMPPPYGO.', // y=77
          '.............OOMPYPYGO.', // y=78
          '.............OMPPPGYGO.', // y=79
          '.............OMPGPPYGO.', // y=80
          '.............OMPPPYGYO.', // y=81
          '.............OMPYPPGYO.', // y=82
          '.............OMPPPGYYO.', // y=83
          '.............ODMPGYGYO.', // y=84
          '..............ODMPGYYO.', // y=85
          '...............ODMGYYO.', // y=86
          '................ODGYYO.', // y=87 pointed diagonal Sabai hem tip
          '.................ODGYO.', // y=88
          '..................OGYO.', // y=89
          '...................OYO.', // y=90
          '....................OO.', // y=91
        ],
      },
    ],
    frontSit: [
      {
        ox: 44,
        oy: 66,
        palette: THAILAND_FEMALE_PALETTE,
        rows: [
          '.OGYYGO................',
          'OGKRRKGO...............',
          '.OGYYGO................',
          '..OOOO.................',
          '.......................',
          '.......................',
          '.......................',
          '.......................',
          '..............OMPPPYGO.',
          '..............OMPGPYGO.',
          '.............OOMPYPYGO.',
          '.............ODMPGYGYO.',
          '..............ODMGYYO..',
          '...............OOOOO...',
        ],
      },
    ],
    back: [
      {
        // Full vertical-diagonal Sabai drape down the back right shoulder, belt, and Phasin skirt (ox=51, oy=52, w=12 => x=51..62)
        ox: 51,
        oy: 52,
        palette: THAILAND_FEMALE_PALETTE,
        rows: [
          '....OOO.....', // y=52 right shoulder top
          '...OGYPO....', // y=53
          '..OGYPPYO...', // y=54
          '.OGYPPPYGO..', // y=55 blends seamlessly into diagonal back Sabai
          '.OPPHPPYPO..', // y=56
          'PPPPGYPYGO..', // y=57 smooth seamless blend across back Sabai
          'PPPPPPPYGO..', // y=58 no harsh vertical O over back Sabai
          'PMPYPPPYPO..', // y=59
          'PMPPPGPYGO..', // y=60
          'PMPGPPPYGO..', // y=61
          'PMPPPYPGYO..', // y=62
          'ODMPPPPYGO..', // y=63
          '.OMPPPGYGO..', // y=64 outer drape fold starts cleanly over belt/skirt
          '.OMPPPYGYO..', // y=65 overlaps belt cleanly
          '.OMPYPPYGO..', // y=66
          '.OMPPPGYGO..', // y=67
          '.OMPGPPYGO..', // y=68 overlaps skirt cleanly
          '.OMPPPYGYO..', // y=69
          '.OMPYPPYGO..', // y=70
          '.OMPPPGYGO..', // y=71
          '.OMPGPPYGO..', // y=72
          '.OMPPPYGYO..', // y=73
          '.OMPYPPYGO..', // y=74
          '.OMPPPGYGO..', // y=75
          '.OMPGPPYGO..', // y=76
          '.OMPPPYGYO..', // y=77
          '.OMPYPPYGO..', // y=78
          '.OMPPPGYGO..', // y=79
          '.OMPGPPYGO..', // y=80
          '.OMPPPYGYO..', // y=81
          '.OMPYPPYGO..', // y=82
          '.OMPPPGYGO..', // y=83
          '.ODMPPYGYO..', // y=84
          '..ODMPGYGO..', // y=85
          '...ODMGYYO..', // y=86
          '....ODGYYO..', // y=87 pointed tip
          '.....ODGYO..', // y=88
          '......OGYO..', // y=89
          '.......OYO..', // y=90
          '........OO..', // y=91
        ],
      },
    ],
    backSit: [
      {
        ox: 51,
        oy: 52,
        palette: THAILAND_FEMALE_PALETTE,
        rows: [
          '....OOO.....',
          '...OGYPO....',
          '..OGYPPYO...',
          '.OGYPPPYGO..',
          '.OPPHPPYPO..',
          '.OPPGYPYGO..',
          '.OPPPPPYGO..',
          '.OMPYPPYPO..',
          '.OMPPPGYGO..',
          '.OMPGPPYGO..',
          '.OMPPPYGYO..',
          '.OMPYPPYGO..',
          '.OMPPPGYGO..',
          '.OMPGPPYGO..',
          '.OMPPPYGYO..',
          '.OMPYPPYGO..',
          '.OMPPPGYGO..',
          '.OMPGPPYGO..',
          '.OMPPPYGYO..',
          '.OMPYPPYGO..',
          '.OMPPPGYGO..',
          '.ODMPPYGYO..',
          '..ODMPGYGO..',
          '...ODMGYYO..',
          '....ODGYYO..',
          '.....ODGYO..',
          '......OOOO..',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#4A144D',
  },
  bottomSkirt: {
    front: [
      {
        // Plum-purple Phasin wrap skirt w/ center gold-magenta woven sash & triple gold hem (ox=35, oy=68, half-width 13 => x=35..60)
        ox: 35,
        oy: 68,
        mirrored: true,
        palette: THAILAND_FEMALE_PALETTE,
        rows: [
          '...OXVVVVVOGY', // y=68 flush with x=38..57 belt + center gold-magenta panel
          '..OXUUUUUVOGM', // y=69
          '..OXUUYUUUOGP', // y=70 diamond brocade + center panel
          '..OXUYLYUUOGY', // y=71
          '..OXUUYUUUOGM', // y=72
          '..OXUTTTUUOGP', // y=73
          '..OXUUUUUUOGY', // y=74
          '.OXXUUYUUUOGM', // y=75
          '.OXVUYLYUUOGP', // y=76
          '.OXVUUYUUUOGY', // y=77
          '.OXVUUUUUUOGM', // y=78
          '.OXVUTTTUUOGP', // y=79
          '.OXVUUYUUUOGY', // y=80
          '.OXVUYLYUUOGM', // y=81
          '.OXVUUYUUUOGP', // y=82
          '.OXVUUUUUVOGY', // y=83
          '.OQQGGGGGGOGY', // y=84 upper gold border band
          '.OYYYYLYYYOGM', // y=85
          '.OGYPYPYPYOGP', // y=86 ornate diamond border
          '.OYYYYLYYYOGY', // y=87
          '.OQQGGGGGGQGY', // y=88 lower gold hem border
          '.OXXXXXXXXOGM', // y=89 deep plum hem
          '..OOOOOOOOOOO', // y=90 crisp bottom outline above feet
        ],
      },
    ],
    back: [
      {
        // Plum-purple Phasin back w/ gold diamond brocade & ornate gold hem border (ox=35, oy=68, half-width 13)
        ox: 35,
        oy: 68,
        mirrored: true,
        palette: THAILAND_FEMALE_PALETTE,
        rows: [
          '...OXVVVVVVVV',
          '..OXUUUUUUUUV',
          '..OXUUYUUUUUU',
          '..OXUYLYUUUUU',
          '..OXUUYUUUUUU',
          '..OXUTTTUUUUU',
          '..OXUUUUUUUUU',
          '.OXXUUYUUUUUU',
          '.OXVUYLYUUUUU',
          '.OXVUUYUUUUUU',
          '.OXVUUUUUUUUU',
          '.OXVUTTTUUUUU',
          '.OXVUUYUUUUUU',
          '.OXVUYLYUUUUU',
          '.OXVUUYUUUUUU',
          '.OXVUUUUUUUUV',
          '.OQQGGGGGGGGQ',
          '.OYYYYLYYYYYL',
          '.OGYPYPYPYPYP',
          '.OYYYYLYYYYYL',
          '.OQQGGGGGGGGQ',
          '.OXXXXXXXXXXX',
          '..OOOOOOOOOOO',
        ],
      },
    ],
    frontSit: [
      {
        ox: 35,
        oy: 68,
        mirrored: true,
        palette: THAILAND_FEMALE_PALETTE,
        rows: [
          '..OXVVVVVVOGY',
          '..OXUUUUUVOGM',
          '..OXUYLYUUOGP',
          '..OXUUYUUUOGY',
          '..OXUUUUUUOGM',
          '.OXXUUYUUUOGP',
          '.OXVUYLYUUOGY',
          '.OQQGGGGGGOGY',
          '.OYYYYLYYYOGM',
          '.OQQGGGGGGQGY',
          '.OXXXXXXXXOGM',
          '..OOOOOOOOOOO',
        ],
      },
    ],
    backSit: [
      {
        ox: 35,
        oy: 68,
        mirrored: true,
        palette: THAILAND_FEMALE_PALETTE,
        rows: [
          '..OXVVVVVVVVV',
          '..OXUUUUUUUUV',
          '..OXUYLYUUUUU',
          '..OXUUYUUUUUU',
          '..OXUUUUUUUUU',
          '.OXXUUYUUUUUU',
          '.OXVUYLYUUUUU',
          '.OQQGGGGGGGGQ',
          '.OYYYYLYYYYYL',
          '.OQQGGGGGGGGQ',
          '.OXXXXXXXXXXX',
          '..OOOOOOOOOOO',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // Dainty cream-peach ballet slippers leaving instep skin visible (inside Base2 7px foot x=39..45, dy=-3..-1)
      { kind: 'rect', dx: 1, dy: -3, w: 5, h: 1, color: '#DEC6AC', backColor: '#785A42' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#F5E6D3', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -2, w: 7, h: 1, color: '#F5E6D3', backColor: '#DEC6AC' },
      { kind: 'rect', dx: 2, dy: -2, w: 3, h: 1, color: '#FACC15', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
      { kind: 'rect', dx: 1, dy: -1, w: 5, h: 1, color: '#C4A484', backColor: '#785A42' },
    ],
  },
  vfx: {
    hairFrontSparkles: [
      { x: 48, y: 5, period: 2000, phase: 0.08, kind: 'bling', size: 'medium', tone: 'gold' },
      { x: 39, y: 8, period: 2300, phase: 0.48, kind: 'bling', size: 'small', tone: 'gold' },
      { x: 61, y: 13, period: 2200, phase: 0.26, kind: 'jewel', tone: 'pink', maxAlpha: 0.74 },
      { x: 71, y: 21, period: 2400, phase: 0.66, kind: 'bling', size: 'small', tone: 'gold' },
    ],
    hairBackSparkles: [
      { x: 48, y: 14, period: 2050, phase: 0.1, kind: 'bling', size: 'medium', tone: 'gold' },
      { x: 33, y: 11, period: 2300, phase: 0.45, kind: 'bling', size: 'small', tone: 'gold' },
      { x: 63, y: 13, period: 2200, phase: 0.28, kind: 'jewel', tone: 'pink', maxAlpha: 0.74 },
      { x: 70, y: 22, period: 2400, phase: 0.7, kind: 'bling', size: 'small', tone: 'gold' },
    ],
  },
};

// ============================================================================
// 9 - 13. ROW 1 SUMMER BASIC PACKS (HÈ TƯƠI MÁT / HÈ TƯƠI TRẺ / BA LỖ THỦY THỦ)
// ============================================================================

const HE_TUOI_MAT_MALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  W: '#FFFFFF', // Pure crisp shirt specular highlight
  F: '#F1F7FF', // Cool icy white-blue Aloha shirt base
  L: '#DCEBFF', // Soft sky cotton drape shadow
  S: '#B7D2FA', // Collar / hem / underarm crease
  K: '#334155', // Charcoal shirt buttons & pocket line
  P: '#93C5FD', // Pocket shadow accent
  B: '#4A96FF', // Vibrant sky-blue hibiscus flower
  H: '#8EC5FF', // Bright hibiscus petal highlight
  D: '#256BE0', // Deep petal crease & denim shadow
  M: '#4B8BF0', // Medium-blue denim shorts base
  T: '#7DB3FF', // Denim thigh highlight & cuff
  N: '#1D4ED8', // Deep indigo cuff & pocket seam
  C: '#A5CCFF', // Turned-up shorts cuff highlight
};

const HE_TUOI_MAT_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'he_tuoi_mat_male',
  setId: 'he_tuoi_mat_male',
  topId: 'he_tuoi_mat_male_top',
  bottomId: 'he_tuoi_mat_male_bottom',
  top: {
    sleeves: {
      outlineRadius: 3.7,
      outlineRatio: 0.46,
      outlineColor: OUTLINE,
      segments: [
        { ratio: 0.46, radius: 2.8, color: '#B7D2FA' },
        {
          ratio: 0.44,
          radius: 2.75,
          color: '#F1F7FF',
          cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#DCEBFF', glintDy: -1, glintColor: '#FFFFFF' },
        },
        { ratio: 0.41, radius: 1.45, color: '#FFFFFF', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
      leftArmBadge: {
        ratio: 0.28,
        pixels: [
          { dx: 0, dy: -1, color: '#4A96FF' },
          { dx: -1, dy: 0, color: '#8EC5FF' },
          { dx: 1, dy: 0, color: '#4A96FF' },
          { dx: 0, dy: 1, color: '#256BE0' },
        ],
      },
    },
    front: [
      {
        // Cool white-blue Cuban-collar Aloha shirt w/ 5-petal blue hibiscus prints & left chest pocket (ox=38, oy=49, w=20)
        ox: 38,
        oy: 49,
        palette: HE_TUOI_MAT_MALE_PALETTE,
        rows: [
          '....OOOO....OOOO....', // y=49: open Cuban collar tops
          '...OWFFWO..OWFFWO...', // y=50: crisp collar wings
          '..OOWWFLCOOCLFWWOO..', // y=51: V-neck open collar lapel
          '.OWFFFBWCOOCWBFFFWO.', // y=52: blue flower peek on upper shoulder
          'LFFBBFFWCOOCWFFLFFFL', // y=53: open lapel tips & top placket
          'LFBHBFWFFKKFFWFFLFFL', // y=54: 5-petal blue flower + top button
          'LFFBBFFFFLKFFFFFFFFL', // y=55: left flower bottom
          'LFFFFFFFFLKFFFFFFFFL', // y=56
          'LFFFFFFFFLKFFPPPPFFL', // y=57: left chest pocket rim (viewer's right)
          'LFFFFFFFFKKFFLWWLFFL', // y=58: mid button + pocket highlight
          'LFFFFFFFFLKFFLFFLFFL', // y=59: pocket body
          'SFFFBFFFFLKFFPPPPBBF', // y=60: lower-left & right-side hibiscus petals
          'SFFBHBFWWLKFFFFFBHBF', // y=61: crisp 5-petal blue flowers
          'SFFBBBFWWKKFFFFFBBBF', // y=62: third button + flower cluster
          'SFFBFBFWWLKFFFFFFFFS', // y=63: lower petals
          'SFFFFFFFFLKFFFBFFFFS', // y=64: lower-right flower top
          'SSFFFFFFFLKFFBHBFLLS', // y=65: flower center
          'SSFFFFFFFKKFFBBBFLSS', // y=66: bottom button + petal base
          'SSLLFFFFFLKFFBFBFLLS', // y=67
          'SSSLLFFFFLKFFFFFFLLS', // y=68: soft cotton folds
          'SSSSLLLFFLLFFFFLLLSS', // y=69: hem drape shadow
          'LLLLLLLWWKKWWLLLLLLL', // y=70: crisp shirt bottom before overlay
        ],
      },
    ],
    back: [
      {
        // Cool white-blue Aloha shirt back w/ large sky-blue tropical flowers (ox=38, oy=49, w=20)
        ox: 38,
        oy: 49,
        palette: HE_TUOI_MAT_MALE_PALETTE,
        rows: [
          '....OOOOOOOOOOOO....', // y=49: neat back collar edge
          '...OWWWWWWWWWWWWO...', // y=50: collar fold highlight
          '..OOLFFFFFFFFFFLLOO.', // y=51: back collar seam
          '.OWFFFFFFFFFFFFFFWO.', // y=52: shoulder yoke
          'LFFWWWWWWWWWWWWWWFFL', // y=53: yoke highlight
          'LLLFFFFFFFFBFBBBBLLL', // y=54: upper-right back flower top
          'LFFFFFFFFFBHBHBBHFFL', // y=55
          'LFFFBFFFFFFBBBBBFFFL', // y=56: left & right flowers
          'LFFBHBFWWWWBFBFBFFFL', // y=57
          'LFFBBBFWWWWFFFFFFFFL', // y=58
          'LFFBFBFWWWWFFFFFFFFL', // y=59
          'SFFFFFFFFFFFFFBFFFFS', // y=60: lower-right tropical flower
          'SFFFFFFFBFFFFBHBFLLS', // y=61: mid-left flower + right flower
          'SFFFFFFBHBFWWBBBFLSS', // y=62
          'SFFFFFFBBBFWWBFBFLSS', // y=63
          'SSFFFFFBFBFWWWWFFLLS', // y=64
          'SSFFFBFFFFFFFFFFLLSS', // y=65: lower-left accent flower
          'SSFFBHBFWWWWFFFFLLSS', // y=66
          'SSSFFBBFWWWWFFFFLSSS', // y=67
          'SSSLLBFBFLLFFFFLLSSS', // y=68
          'SSSSLLLFFFFFFFLLLLSS', // y=69
          'LLLLLLLLLLLLLLLLLLLL', // y=70
        ],
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        // Untucked Aloha shirt bottom hem draping cleanly over shorts waistband (ox=37, oy=70, w=22)
        ox: 37,
        oy: 70,
        palette: HE_TUOI_MAT_MALE_PALETTE,
        rows: [
          'OLLLLLLLWWKKWWLLLLLLLO', // y=70: side outline + centered placket button
          '.OSSSSSSLLKKLLSSSSSSO.', // y=71: crisp hem shadow fold
          '..OOOOOOO.OO.OOOOOOO..', // y=72: neat untucked hem split at placket
        ],
      },
    ],
    frontSit: [
      {
        ox: 37,
        oy: 70,
        palette: HE_TUOI_MAT_MALE_PALETTE,
        rows: [
          'OLLLLLLLWWKKWWLLLLLLLO',
          '.OSSSSSSLLKKLLSSSSSSO.',
          '..OOOOOOO.OO.OOOOOOO..',
        ],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 70,
        palette: HE_TUOI_MAT_MALE_PALETTE,
        rows: [
          'OLLLLLLLLLLLLLLLLLLLLO',
          '.OSSSSSSSSSSSSSSSSSSO.',
          '..OOOOOOOOOOOOOOOOOO..',
        ],
      },
    ],
    backSit: [
      {
        ox: 37,
        oy: 70,
        palette: HE_TUOI_MAT_MALE_PALETTE,
        rows: [
          'OLLLLLLLLLLLLLLLLLLLLO',
          '.OSSSSSSSSSSSSSSSSSSO.',
          '..OOOOOOOOOOOOOOOOOO..',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#4B8BF0',
    shadeColor: '#256BE0',
  },
  bottomSkirt: {
    front: [
      {
        // Medium-blue cuffed denim shorts w/ thigh highlights & crisp cuffed hems (ox=37, oy=71, w=22 => x=37..58)
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: HE_TUOI_MAT_MALE_PALETTE,
        rows: [
          'ODDDDDDDDDN', // y=71: waistband
          'OMMMMMMMMMD', // y=72
          'OMMTTMMMMMD', // y=73: subtle front pocket stitch & sheen
          'OMDTTMMMMND', // y=74
          'OMMMMMMMMMD', // y=75
          'OMMTTMMMMMO', // y=76
          'OMTTTMMMDO.', // y=77: shorts leg separation starts at x=47..48
          'OMTTTMMMO..', // y=78
          'OMMTTMMMO..', // y=79
          'OCCCCCCCO..', // y=80: light sky-blue turned-up cuff highlight
          'ONTTTTTNO..', // y=81: cuff fold
          '.OOOOOOO...', // y=82: crisp cuff outline
        ],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: HE_TUOI_MAT_MALE_PALETTE,
        rows: [
          'ODDDDDDDDDD', // y=71: waistband back
          'OMMMMMMMMMD', // y=72
          'OMMNNNNNMMD', // y=73: back patch pocket top
          'OMMNTTTNMMD', // y=74
          'OMMNNNNNMMD', // y=75: pocket bottom stitch
          'OMMMMMMMMMD', // y=76
          'OMMTTMMMDO.', // y=77
          'OMMTTMMMO..', // y=78
          'OMMMMMMMO..', // y=79
          'OCCCCCCCO..', // y=80: turned-up cuff
          'ONTTTTTNO..', // y=81
          '.OOOOOOO...', // y=82
        ],
      },
    ],
    frontSit: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: HE_TUOI_MAT_MALE_PALETTE,
        rows: [
          'ODDDDDDDDDN',
          'OMMTTMMMMMD',
          'OMDTTMMMMND',
          'OMMMMMMMMMD',
          'OMTTTMMMDO.',
          'OCCCCCCCO..',
          'ONTTTTTNO..',
          '.OOOOOOO...',
        ],
      },
    ],
    backSit: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: HE_TUOI_MAT_MALE_PALETTE,
        rows: [
          'ODDDDDDDDDD',
          'OMMNNNNNMMD',
          'OMMNNNNNMMD',
          'OMMMMMMMMMD',
          'OMMTTMMMDO.',
          'OCCCCCCCO..',
          'ONTTTTTNO..',
          '.OOOOOOO...',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // Ocean-blue & crisp white summer beach slides (leaves toes visible on top)
      { kind: 'rect', dx: 0, dy: -3, w: 7, h: 1, color: OUTLINE },
      { kind: 'rect', dx: 1, dy: -3, w: 5, h: 1, color: '#256BE0', backColor: '#1D4ED8' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#60A5FA', onlyFront: true },
      { kind: 'rect', dx: 1, dy: -2, w: 5, h: 1, color: '#F1F7FF', backColor: '#B7D2FA' },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};

const HE_TUOI_TRE_MALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  P: '#F48EB2', // Rosy pastel pink Aloha shirt base
  L: '#FBCFE8', // Soft milk-pink highlight
  S: '#D96490', // Mid-pink fold & collar shadow
  D: '#B3436E', // Deep berry pocket/seam & shirt button
  W: '#FFFDF9', // Crisp white 5-petal plumeria flower
  C: '#FCE7F3', // Subtle flower petal shadow
  Y: '#FACC15', // Sunny golden flower center
  A: '#F59E0B', // Warm amber center dot
  I: '#EAF4FF', // Ultra-pale ice-blue shorts base
  H: '#FFFFFF', // Pure ice highlight
  Q: '#C2DBF8', // Ice-blue waistband & fold shade
  E: '#97BCEB', // Crisp shorts pocket & cuff shadow
};

const HE_TUOI_TRE_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'he_tuoi_tre_male',
  setId: 'he_tuoi_tre_male',
  topId: 'he_tuoi_tre_male_top',
  bottomId: 'he_tuoi_tre_male_bottom',
  top: {
    sleeves: {
      outlineRadius: 3.7,
      outlineRatio: 0.46,
      outlineColor: OUTLINE,
      segments: [
        { ratio: 0.46, radius: 2.8, color: '#D96490' },
        {
          ratio: 0.44,
          radius: 2.75,
          color: '#F48EB2',
          cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#D96490', glintDy: -1, glintColor: '#FBCFE8' },
        },
        { ratio: 0.41, radius: 1.4, color: '#FBCFE8', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
      leftArmBadge: {
        ratio: 0.28,
        pixels: [
          { dx: 0, dy: -1, color: '#FFFDF9' },
          { dx: -1, dy: 0, color: '#FFFDF9' },
          { dx: 0, dy: 0, color: '#FACC15' },
          { dx: 1, dy: 0, color: '#FFFDF9' },
          { dx: 0, dy: 1, color: '#FCE7F3' },
        ],
      },
    },
    front: [
      {
        // Pastel pink Cuban-collar Aloha shirt w/ white yellow-center 5-petal flowers & chest pocket (ox=38, oy=49, w=20)
        ox: 38,
        oy: 49,
        palette: HE_TUOI_TRE_MALE_PALETTE,
        rows: [
          '....OOOO....OOOO....', // y=49: open Cuban collar tops
          '...OLPPLO..OLPPLO...', // y=50
          '..OOLPSDOOOODSPLOO..', // y=51: V-neck lapel
          '.OLPPPPWCOOCWPPPPLO.', // y=52: collar points & flower tips
          'LPPWWPPPDOODPPPPPPPL', // y=53: upper-left white flower
          'LPWYWPPWSDDSWPPWWPPL', // y=54: yellow flower center + top button
          'LPPWWPPPPSDPSPPWYWPL', // y=55: right-shoulder white flower
          'LPPPPPPPPSDPPPPPWWPL', // y=56
          'LPPPPPPPPSDPSDDDDPPL', // y=57: left chest pocket rim (viewer's right)
          'LPPPPPPPPDDPSLWWLPPD', // y=58: mid button + pocket glint
          'LPPPPPPPPSDPSLPPDWWP', // y=59: pocket base + lower-right flower edge
          'SPPPWPPPPDDPSDDDDYWP', // y=60: flower clusters
          'SPPWYWPPPSDPSPPPWWPS', // y=61
          'SPPPWWPPPDDPSPPPPWWS', // y=62: third button + flower
          'SPPPCCPPPPSDPSPPWYWS', // y=63
          'SSPPPPPPPSDPSSPPPWWP', // y=64
          'SSPWPPPPPSDPSPPWWPPS', // y=65: bottom-left flower
          'SSWYWPPPPDDPSPWYWPSS', // y=66: bottom button + right-bottom flower
          'SSSWWLLPPPSDPSWWLLSS', // y=67
          'SSSCCPPPPPSDPSCCLLSS', // y=68
          'SSSSLLLPPSSPPSSLLLSS', // y=69: soft hem folds
          'LLLLLLLPPSDPSLLLLLLL', // y=70
        ],
      },
    ],
    back: [
      {
        // Pastel pink Aloha shirt back w/ white-yellow 5-petal flowers (ox=38, oy=49, w=20)
        ox: 38,
        oy: 49,
        palette: HE_TUOI_TRE_MALE_PALETTE,
        rows: [
          '....OOOOOOOOOOOO....', // y=49
          '...OLLLLLLLLLLLLO...', // y=50
          '..OOLPPPPPPPPPPLLOO.', // y=51
          '.OLPPPPPPPPPPPPPPLO.', // y=52
          'LPPLLLLLLLLLLLLLLPPL', // y=53: yoke highlight
          'LLLPPPPPPPPPWWPPPLLL', // y=54: upper-right flower
          'LPPPPWPPPPPPWYWPPPPL', // y=55: upper-left flower + yellow center
          'LPPPWYWPPPPPPWWPPPPL', // y=56
          'LPPPPWWLLLLLLCCPPPPL', // y=57
          'LPPPPCCPPPPPPPPPPPPL', // y=58
          'SPPPPPPPPPPWPPPPPPPS', // y=59: center-right flower
          'SPPPPPPWWPPWYWPPPPPS', // y=60: mid-left & right flowers
          'SPPPPPWYWPPWWCPPPPPS', // y=61
          'SSPPPPPWWLLLLPPPPPSS', // y=62
          'SSPPPPPCCPPPPWPPPPSS', // y=63: lower-right flower
          'SSPPWPPPPPPPWYWPPPSS', // y=64: lower-left flower
          'SSPWYWLLLLPPPWWPPPSS', // y=65
          'SSSPWWPPPPPPPCCPPPSS', // y=66
          'SSSLLCCPPPPPPLLLLLSS', // y=67
          'SSSSLLLPPPPPPPLLLLSS', // y=68
          'SSSSSSSLLLLLLSSSSSSS', // y=69
          'LLLLLLLLLLLLLLLLLLLL', // y=70
        ],
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        ox: 37,
        oy: 70,
        palette: HE_TUOI_TRE_MALE_PALETTE,
        rows: [
          'OLLLLLLLPPDDPPLLLLLLLO',
          '.OSSSSSSPPDDPPSSSSSSO.',
          '..OOOOOOO.OO.OOOOOOO..',
        ],
      },
    ],
    frontSit: [
      {
        ox: 37,
        oy: 70,
        palette: HE_TUOI_TRE_MALE_PALETTE,
        rows: [
          'OLLLLLLLPPDDPPLLLLLLLO',
          '.OSSSSSSPPDDPPSSSSSSO.',
          '..OOOOOOO.OO.OOOOOOO..',
        ],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 70,
        palette: HE_TUOI_TRE_MALE_PALETTE,
        rows: [
          'OLLLLLLLLLLLLLLLLLLLLO',
          '.OSSSSSSSSSSSSSSSSSSO.',
          '..OOOOOOOOOOOOOOOOOO..',
        ],
      },
    ],
    backSit: [
      {
        ox: 37,
        oy: 70,
        palette: HE_TUOI_TRE_MALE_PALETTE,
        rows: [
          'OLLLLLLLLLLLLLLLLLLLLO',
          '.OSSSSSSSSSSSSSSSSSSO.',
          '..OOOOOOOOOOOOOOOOOO..',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#EAF4FF',
    shadeColor: '#C2DBF8',
  },
  bottomSkirt: {
    front: [
      {
        // Pale ice-blue cuffed shorts (ox=37, oy=71, w=22 mirrored)
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: HE_TUOI_TRE_MALE_PALETTE,
        rows: [
          'OQQQQQQQQQE', // y=71: ice-blue waistband
          'OIIIIIIIIIE', // y=72
          'OIHHIIIIIIE', // y=73: side pocket stitch
          'OIQHHIIIIQE', // y=74
          'OIIIIIIIIIQ', // y=75
          'OIHHIIIIIIO', // y=76
          'OIHHHIIIQO.', // y=77
          'OIHHHIIIO..', // y=78
          'OIIHHIIIO..', // y=79
          'OHHHHHHHO..', // y=80: crisp bright cuffed hem
          'OEQQQQQEO..', // y=81: cuff shade
          '.OOOOOOO...', // y=82
        ],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: HE_TUOI_TRE_MALE_PALETTE,
        rows: [
          'OQQQQQQQQQQ',
          'OIIIIIIIIIQ',
          'OIIEEEEEIIQ', // y=73: twin back pocket seams
          'OIIEHHHEIIQ',
          'OIIEEEEEIIQ',
          'OIIIIIIIIII',
          'OIIHHIIIQO.',
          'OIIHHIIIO..',
          'OIIIIIIIO..',
          'OHHHHHHHO..',
          'OEQQQQQEO..',
          '.OOOOOOO...',
        ],
      },
    ],
    frontSit: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: HE_TUOI_TRE_MALE_PALETTE,
        rows: [
          'OQQQQQQQQQE',
          'OIHHIIIIIIE',
          'OIQHHIIIIQE',
          'OIIIIIIIIIQ',
          'OIHHHIIIQO.',
          'OHHHHHHHO..',
          'OEQQQQQEO..',
          '.OOOOOOO...',
        ],
      },
    ],
    backSit: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: HE_TUOI_TRE_MALE_PALETTE,
        rows: [
          'OQQQQQQQQQQ',
          'OIIEEEEEIIQ',
          'OIIEEEEEIIQ',
          'OIIIIIIIIII',
          'OIIHHIIIQO.',
          'OHHHHHHHO..',
          'OEQQQQQEO..',
          '.OOOOOOO...',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // Pastel-pink & crisp white summer beach slides
      { kind: 'rect', dx: 0, dy: -3, w: 7, h: 1, color: OUTLINE },
      { kind: 'rect', dx: 1, dy: -3, w: 5, h: 1, color: '#F472B6', backColor: '#DB2777' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#FBCFE8', onlyFront: true },
      { kind: 'rect', dx: 1, dy: -2, w: 5, h: 1, color: '#FFFDF9', backColor: '#C2DBF8' },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};

const BA_LO_THUY_THU_MALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  N: '#1E3A8A', // Sailor navy collar & armhole binding
  K: '#14275E', // Deep navy shadow & anchor outline
  A: '#2563EB', // Bright navy trim highlight
  W: '#FFFFFF', // Pure crisp white sailor stripe & drawstring
  C: '#DCE6F2', // White stripe edge shadow
  B: '#4898EE', // Ocean sky-blue stripe
  H: '#7CC2FC', // Stripe center highlight
  D: '#2B75CC', // Stripe shade
  S: '#242E49', // Midnight navy shorts body
  M: '#364366', // Shorts thigh highlight
  P: '#171E33', // Deep navy shorts fold & pocket seam
  R: '#F43F5E', // Tiny sailor star hem glint
};

const BA_LO_THUY_THU_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'ba_lo_thuy_thu_male',
  setId: 'ba_lo_thuy_thu_male',
  topId: 'ba_lo_thuy_thu_male_top',
  bottomId: 'ba_lo_thuy_thu_male_bottom',
  top: {
    // Sleeveless bare-shoulder sailor tank top matching tank_white silhouette (NO sleeves -> bare skin arms!)
    front: [
      {
        // Classic sleeveless U-neck sailor tank: thin navy piping, crisp white upper chest, sky-blue chest block w/ white anchor, & lower stripes (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: BA_LO_THUY_THU_MALE_PALETTE,
        rows: [
          '...OOO....', // y=49: crisp tank shoulder straps
          '...ONO....', // y=50: navy strap trim
          '...ONWO...', // y=51: white strap w/ crisp navy rim
          '..ONWWO...', // y=52: wide U-scoop neckline skin reveal
          '..ONWWOOOO', // y=53: scoop U-neck outline at x=44..51
          '.ONWWNNNNN', // y=54: deep navy collar rim + white shoulder trim
          'ONWWWWWWWW', // y=55: armhole meets 20px full torso cleanly
          'ONCCCCCCCC', // y=56: white chest band shading
          'DBBBBBBBBW', // y=57: sky-blue chest block starts + white anchor top ring
          'DBBBBBBBWB', // y=58: anchor ring hole
          'DBBBBBBWWW', // y=59: crisp white anchor crossbar
          'DBBBBBBBBW', // y=60: white anchor shaft
          'DBBBBWBBBW', // y=61: anchor fluke tips rising
          'DBBBBBWWWW', // y=62: curved white anchor lower flukes
          'DBBBBBBBWW', // y=63: anchor base point
          'DHHHHHHHHH', // y=64: chest band lower highlight
          'CWWWWWWWWW', // y=65: crisp white waist stripe
          'CWWWWWWWWW', // y=66
          'DBBBBBBBBB', // y=67: lower sky-blue stripe
          'DHHHHHHHHH', // y=68
          'CWWWWWWWWW', // y=69: tucked cleanly into navy shorts at y=71
          'CCCCCCCCCC', // y=70
        ],
      },
    ],
    back: [
      {
        // Sleeveless sailor tank back w/ classic U-neck navy piping & continuous horizontal white/sky-blue stripes (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: BA_LO_THUY_THU_MALE_PALETTE,
        rows: [
          '...OOO....', // y=49
          '...ONO....', // y=50
          '...ONWOOOO', // y=51: shallow back scoop neckline
          '..ONWNNNNN', // y=52: navy back collar trim
          '..ONWWWWWW', // y=53: white stripe
          '.ONWCCCCCC', // y=54
          'ONBBBBBBBB', // y=55: blue stripe at full 20px torso width
          'ONHHHHHHHH', // y=56
          'CWWWWWWWWW', // y=57: white stripe
          'CCCCCCCCCC', // y=58
          'DBBBBBBBBB', // y=59: blue stripe
          'DHHHHHHHHH', // y=60
          'CWWWWWWWWW', // y=61: white stripe
          'CCCCCCCCCC', // y=62
          'DBBBBBBBBB', // y=63: blue stripe
          'DHHHHHHHHH', // y=64
          'CWWWWWWWWW', // y=65: white stripe
          'CCCCCCCCCC', // y=66
          'DBBBBBBBBB', // y=67: blue stripe
          'DHHHHHHHHH', // y=68
          'CWWWWWWWWW', // y=69: white stripe
          'CCCCCCCCCC', // y=70
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#242E49',
    shadeColor: '#171E33',
  },
  bottomSkirt: {
    front: [
      {
        // Deep navy sailor shorts w/ crisp white knotted drawstring bow & tiny corner star glints (ox=37, oy=71, w=22 mirrored)
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: BA_LO_THUY_THU_MALE_PALETTE,
        rows: [
          'OPPPPPPPWCW', // y=71: crisp navy waistband + white bow loops
          'OSSSSSSSWWC', // y=72: drawstring knot
          'OSMMMMSPWSS', // y=73: white dangling cord tail
          'OSPMMMSPWSS', // y=74: side pocket slash + cord tip
          'OSSSSSSPCSS', // y=75: cord aglet
          'OSMMMSSSSSO', // y=76
          'OSMMMSSSPO.', // y=77: thigh split at x=47..48
          'OSMMMSSSO..', // y=78
          'OSSMMSSSO..', // y=79
          'ORWSSSSSO..', // y=80: crisp red/white star sparkle at outer cuff corner
          'OPPPPPPPO..', // y=81: cuff shadow
          '.OOOOOOO...', // y=82
        ],
      },
    ],
    back: [
      {
        // Navy sailor shorts back w/ centered white waist tab & crisp rear pockets (ox=37, oy=71, w=22 mirrored)
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: BA_LO_THUY_THU_MALE_PALETTE,
        rows: [
          'OPPPPPPPWWW', // y=71: centered white waist clasp tab
          'OSSSSSSSWCS', // y=72
          'OSPPPPPSSSP', // y=73: twin back pockets
          'OSPMMMMSSSP', // y=74
          'OSPPPPPSSSP', // y=75
          'OSSSSSSSSSS', // y=76
          'OSMMMSSSPO.', // y=77
          'OSMMMSSSO..', // y=78
          'OSSMMSSSO..', // y=79
          'OSSSSSSSO..', // y=80
          'OPPPPPPPO..', // y=81
          '.OOOOOOO...', // y=82
        ],
      },
    ],
    frontSit: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: BA_LO_THUY_THU_MALE_PALETTE,
        rows: [
          'OPPPPPPPWCW',
          'OSSSSSSSWWC',
          'OSMMMMSPWSS',
          'OSPMMMSPWSS',
          'OSMMMSSSPO.',
          'ORWSSSSSO..',
          'OPPPPPPPO..',
          '.OOOOOOO...',
        ],
      },
    ],
    backSit: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: BA_LO_THUY_THU_MALE_PALETTE,
        rows: [
          'OPPPPPPPWWW',
          'OSSSSSSSWCS',
          'OSPPPPPSSSP',
          'OSPPPPPSSSP',
          'OSMMMSSSPO.',
          'OSSSSSSSO..',
          'OPPPPPPPO..',
          '.OOOOOOO...',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // Navy & white sailor deck sandals
      { kind: 'rect', dx: 0, dy: -3, w: 7, h: 1, color: OUTLINE },
      { kind: 'rect', dx: 1, dy: -3, w: 5, h: 1, color: '#1E3A8A', backColor: '#14275E' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#FFFFFF', onlyFront: true },
      { kind: 'rect', dx: 1, dy: -2, w: 5, h: 1, color: '#DCE6F2', backColor: '#364366' },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};

const HE_TUOI_TRE_FEMALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  P: '#F9A8D4', // Pastel rose-pink bikini & pleated skirt base
  L: '#FBCFE8', // Soft milk-pink highlight
  W: '#FFF5F9', // Bright pearly-pink highlight
  M: '#F472B6', // Warm candy-pink shading
  D: '#DB2777', // Deep rose bow knot & pleat crease
  S: '#9D174D', // Berry under-bust & hem line
};

const HE_TUOI_TRE_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'he_tuoi_tre_female',
  setId: 'he_tuoi_tre_female',
  topId: 'he_tuoi_tre_female_top',
  bottomId: 'he_tuoi_tre_female_bottom',
  top: {
    // Sleeveless pink bikini top: dainty 1px shoulder straps over bare collarbone (y=51..55), sculpted cups covering actual chest (y=56..62), bare waist (y=63..68)
    front: [
      {
        ox: 38,
        oy: 51,
        mirrored: true,
        palette: HE_TUOI_TRE_FEMALE_PALETTE,
        rows: [
          '..OOO.....', // y=51: strap cap on shoulder
          '..OPO.....', // y=52: dainty 1px strap leaving collarbone 100% bare!
          '..OPO.....', // y=53: bare collarbone (y=53..54)
          '..OPO.....', // y=54: bare upper chest
          '..OPO.....', // y=55: bare upper chest
          '.OOPLPO...', // y=56: upper cup arch begins
          '.OPWWPPO..', // y=57: rounded cup sheen + 4px bare cleavage
          'OOPPLPPOOO', // y=58: cups wrap to full chest width + bow top outline
          'OPPWPLOWMD', // y=59: bust cup + crisp horizontal bow wing & knot
          'OMPPPMOWMD', // y=60: covers chest y=60 cleanly + bow center
          '.ODMMPOOOO', // y=61: rounded lower cup curve + bow bottom outline
          '..OOOOOOO.', // y=62: crisp sculpted under-bust curve, bare belly y=63..68!
        ],
      },
    ],
    back: [
      {
        // Dainty shoulder straps + bare shoulder blades + horizontal clasp band aligned at mid-back (y=57..61)
        ox: 38,
        oy: 51,
        mirrored: true,
        palette: HE_TUOI_TRE_FEMALE_PALETTE,
        rows: [
          '..OOO.....', // y=51
          '..OPO.....', // y=52: bare upper back
          '..OPO.....', // y=53
          '..OPO.....', // y=54
          '..OPO.....', // y=55
          '..OPLPO...', // y=56
          'OOOOOOOOOO', // y=57: horizontal back band top aligned w/ chest cups
          'OLLLLLLLLW', // y=58: highlight + clasp gleam
          'OPPPPPPPPD', // y=59: clasp center
          'OMMMMMMMMD', // y=60: under-band shade
          'OOOOOOOOOO', // y=61: crisp back band bottom, bare lower back y=62..68!
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#F472B6',
    shadeColor: '#DB2777',
  },
  bottomSkirt: {
    front: [
      {
        // High-waisted flared pleated pink mini skirt w/ scalloped bottom hem (ox=33, oy=69, w=30 mirrored => x=33..62)
        ox: 33,
        oy: 69,
        mirrored: true,
        palette: HE_TUOI_TRE_FEMALE_PALETTE,
        rows: [
          '.....OOOOOOOOOO', // y=69: high waistband top (5+10=15 => x=38..57)
          '....OMMMMMMMMMM', // y=70: fitted waistband (4+11=15)
          '....OLLLLLLLLLL', // y=71: waistband highlight (4+11=15)
          '...OOPPPPPPPPPP', // y=72: pleated flare begins (3+12=15)
          '...OPLLPDPPLPPD', // y=73: crisp pleat ribs & creases
          '..OOPLLPDPLLPPD', // y=74
          '..OPWLLPDPLLPPD', // y=75
          '..OPWLLMPPLLMPM', // y=76
          '.OOPWLLMPPLLMPM', // y=77
          '.OPWWLLMPPLLMPL', // y=78
          '.OMWWLLDMPLLMPL', // y=79: scalloped lower flare
          '.ODDDDDDODDDDDO', // y=80: scalloped pleat hem edge
          '..OOOOO..OOOOO.', // y=81: dainty scalloped bottom outline
        ],
      },
    ],
    back: [
      {
        ox: 33,
        oy: 69,
        mirrored: true,
        palette: HE_TUOI_TRE_FEMALE_PALETTE,
        rows: [
          '.....OOOOOOOOOO',
          '....OMMMMMMMMMM',
          '....OLLLLLLLLLL',
          '...OOPPPPPPPPPP',
          '...OPLLPDPPLPPD',
          '..OOPLLPDPLLPPD',
          '..OPWLLPDPLLPPD',
          '..OPWLLMPPLLMPM',
          '.OOPWLLMPPLLMPM',
          '.OPWWLLMPPLLMPL',
          '.OMWWLLDMPLLMPL',
          '.ODDDDDDODDDDDO',
          '..OOOOO..OOOOO.',
        ],
      },
    ],
    frontSit: [
      {
        ox: 33,
        oy: 69,
        mirrored: true,
        palette: HE_TUOI_TRE_FEMALE_PALETTE,
        rows: [
          '.....OOOOOOOOOO',
          '....OMMMMMMMMMM',
          '....OLLLLLLLLLL',
          '...OPLLPDPPLPPD',
          '..OOPLLPDPLLPPD',
          '..OPWLLMPPLLMPM',
          '.OOPWWLMPPLLMPL',
          '.ODDDDDDODDDDDO',
          '..OOOOO..OOOOO.',
        ],
      },
    ],
    backSit: [
      {
        ox: 33,
        oy: 69,
        mirrored: true,
        palette: HE_TUOI_TRE_FEMALE_PALETTE,
        rows: [
          '.....OOOOOOOOOO',
          '....OMMMMMMMMMM',
          '....OLLLLLLLLLL',
          '...OPLLPDPPLPPD',
          '..OOPLLPDPLLPPD',
          '..OPWLLMPPLLMPM',
          '.OOPWWLMPPLLMPL',
          '.ODDDDDDODDDDDO',
          '..OOOOO..OOOOO.',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // Dainty pastel-pink ribbon summer sandals
      { kind: 'rect', dx: 0, dy: -3, w: 7, h: 1, color: OUTLINE },
      { kind: 'rect', dx: 1, dy: -3, w: 5, h: 1, color: '#F9A8D4', backColor: '#F472B6' },
      { kind: 'rect', dx: 3, dy: -3, w: 1, h: 1, color: '#DB2777', onlyFront: true },
      { kind: 'rect', dx: 1, dy: -2, w: 5, h: 1, color: '#FFF5F9', backColor: '#FBCFE8' },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};

const HE_TUOI_MAT_FEMALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  B: '#3B82F6', // Bright ocean-sky blue base
  L: '#60A5FA', // Soft sky highlight
  H: '#93C5FD', // Crisp light sky highlight
  D: '#1D4ED8', // Deep royal blue pleat & band shadow
  K: '#1E3A8A', // Dark indigo under-bust & hem line
  W: '#FFFFFF', // Pure crisp white stripe & centered bow
  C: '#E2E8F0', // White stripe & bow shading
  S: '#94A3B8', // Crisp bow knot shadow
};

const HE_TUOI_MAT_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'he_tuoi_mat_female',
  setId: 'he_tuoi_mat_female',
  topId: 'he_tuoi_mat_female_top',
  bottomId: 'he_tuoi_mat_female_bottom',
  top: {
    // Sleeveless blue-and-white striped bikini top: dainty 1px straps over bare collarbone (y=51..55), striped cups covering chest (y=56..62) w/ white bow & bare waist (y=63..68)
    front: [
      {
        ox: 38,
        oy: 51,
        mirrored: true,
        palette: HE_TUOI_MAT_FEMALE_PALETTE,
        rows: [
          '..OOO.....', // y=51: strap cap on shoulder
          '..OBO.....', // y=52: dainty 1px ocean-blue strap leaving collarbone bare!
          '..OBO.....', // y=53: bare collarbone (y=53..54)
          '..OBO.....', // y=54: bare upper chest
          '..OBO.....', // y=55: bare upper chest
          '.OOBLBO...', // y=56: upper cup slope begins
          '.OWWWBBO..', // y=57: crisp white upper stripe + 4px bare cleavage
          'OOBLLLBOOO', // y=58: bright sky-blue stripe across chest + white bow top rim
          'OBBBBBOWWC', // y=59: ocean-blue cup + crisp white bow wing & knot shadow
          'OWWWWCOWWS', // y=60: white lower stripe covering chest y=60 + white bow center
          '.ODBBBOOOO', // y=61: deep blue cup rim + bow bottom outline
          '..OOOOOOO.', // y=62: crisp sculpted under-bust curve, bare belly y=63..68!
        ],
      },
    ],
    back: [
      {
        // Dainty shoulder straps + bare shoulder blades + blue-and-white striped back band aligned at mid-back (y=57..61)
        ox: 38,
        oy: 51,
        mirrored: true,
        palette: HE_TUOI_MAT_FEMALE_PALETTE,
        rows: [
          '..OOO.....', // y=51
          '..OBO.....', // y=52: bare upper back
          '..OBO.....', // y=53
          '..OBO.....', // y=54
          '..OBO.....', // y=55
          '..OBLBO...', // y=56
          'OOOOOOOOOO', // y=57: striped back band top
          'OBLLLLLLLS', // y=58: blue stripe + clasp
          'OWWWWWWWWC', // y=59: crisp white middle stripe
          'ODDDDDDDDS', // y=60: blue lower stripe + clasp
          'OOOOOOOOOO', // y=61: crisp back band bottom, bare lower back y=62..68!
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#2563EB',
    shadeColor: '#1D4ED8',
  },
  bottomSkirt: {
    front: [
      {
        // High-waisted sky-blue -> crisp white middle band -> ocean-blue scalloped pleated mini skirt (ox=33, oy=69, w=30 mirrored => x=33..62)
        ox: 33,
        oy: 69,
        mirrored: true,
        palette: HE_TUOI_MAT_FEMALE_PALETTE,
        rows: [
          '.....OOOOOOOOOO', // y=69: high waistband top (5+10=15)
          '....ODDDDDDDDDD', // y=70: royal-blue fitted waist (4+11=15)
          '....OLLLLLLLLLL', // y=71: sky highlight (4+11=15)
          '...OOBBBBBBBBBB', // y=72: upper flared blue pleats
          '...OBHHBDLBBLBD', // y=73: blue pleat folds
          '..OOBHHBDLBBLBD', // y=74
          '..OWWWWCCWWWWCW', // y=75: signature crisp white mid-skirt band!
          '..OWWWWCCWWWWCW', // y=76: pleated shading across white panel
          '.OOWWWWCCWWWWCW', // y=77
          '.OBHHBBDBLBBLBL', // y=78: blue lower pleated ruffle tier
          '.ODBBBBDBDBBBDB', // y=79
          '.OKKKKKDOKKKKKO', // y=80: scalloped pleat hem edge
          '..OOOOO..OOOOO.', // y=81: scalloped mini skirt outline
        ],
      },
    ],
    back: [
      {
        ox: 33,
        oy: 69,
        mirrored: true,
        palette: HE_TUOI_MAT_FEMALE_PALETTE,
        rows: [
          '.....OOOOOOOOOO',
          '....ODDDDDDDDDD',
          '....OLLLLLLLLLL',
          '...OOBBBBBBBBBB',
          '...OBHHBDLBBLBD',
          '..OOBHHBDLBBLBD',
          '..OWWWWCCWWWWCW',
          '..OWWWWCCWWWWCW',
          '.OOWWWWCCWWWWCW',
          '.OBHHBBDBLBBLBL',
          '.ODBBBBDBDBBBDB',
          '.OKKKKKDOKKKKKO',
          '..OOOOO..OOOOO.',
        ],
      },
    ],
    frontSit: [
      {
        ox: 33,
        oy: 69,
        mirrored: true,
        palette: HE_TUOI_MAT_FEMALE_PALETTE,
        rows: [
          '.....OOOOOOOOOO',
          '....ODDDDDDDDDD',
          '....OLLLLLLLLLL',
          '...OBHHBDLBBLBD',
          '..OOWWWCCWWWWCW',
          '..OWWWWCCWWWWCW',
          '.OOBHHBBDBLBBLB',
          '.OKKKKKDOKKKKKO',
          '..OOOOO..OOOOO.',
        ],
      },
    ],
    backSit: [
      {
        ox: 33,
        oy: 69,
        mirrored: true,
        palette: HE_TUOI_MAT_FEMALE_PALETTE,
        rows: [
          '.....OOOOOOOOOO',
          '....ODDDDDDDDDD',
          '....OLLLLLLLLLL',
          '...OBHHBDLBBLBD',
          '..OOWWWCCWWWWCW',
          '..OWWWWCCWWWWCW',
          '.OOBHHBBDBLBBLB',
          '.OKKKKKDOKKKKKO',
          '..OOOOO..OOOOO.',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // Ocean-blue & crisp white summer beach sandals
      { kind: 'rect', dx: 0, dy: -3, w: 7, h: 1, color: OUTLINE },
      { kind: 'rect', dx: 1, dy: -3, w: 5, h: 1, color: '#3B82F6', backColor: '#1D4ED8' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#FFFFFF', onlyFront: true },
      { kind: 'rect', dx: 1, dy: -2, w: 5, h: 1, color: '#E2E8F0', backColor: '#60A5FA' },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};

// ============================================================================
// 14 - 20. ROW 2 & ROW 3 BASIC PACKS
// (THUN GẤU / HÈ SẢNG KHOÁI / TIỂU NHÍ ĐƯỜNG PHỐ / NỮ SINH TRUNG HỌC /
//  LIÊN HOAN LỚP / BỘ THỂ DỤC / HOODIE RỘNG ĐEN)
// ============================================================================

const THUN_GAU_MALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  W: '#FFFDF8', // Pure warm cream tee highlight
  C: '#F8EFE0', // Cozy ivory cotton tee base
  L: '#ECE0CC', // Smooth cotton drape shadow
  S: '#D4C3AA', // Collar / underarm / hem fold shade
  K: '#5A341F', // Warm espresso teddy bear contour
  E: '#2B160B', // Bear expressive dark cocoa eyes, nose & mouth
  B: '#B87A4B', // Teddy bear warm caramel fur
  H: '#D99E6E', // Bear golden-tan forehead highlight
  T: '#F2CBA5', // Peach-cream inner ears
  M: '#FDF1DF', // Creamy bear snout muzzle
  R: '#F0948B', // Sweet rosy blush cheeks
  D: '#583A2A', // Chocolate-brown relaxed shorts base
  G: '#734E3A', // Shorts thigh highlight
  P: '#3F281C', // Shorts waistband & pocket shadow
  N: '#28170F', // Deep shorts stitch crease
};

const THUN_GAU_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'thun_gau_male',
  setId: 'thun_gau_male',
  topId: 'thun_gau_male_top',
  bottomId: 'thun_gau_male_bottom',
  top: {
    sleeves: {
      outlineRadius: 3.7,
      outlineRatio: 0.45,
      outlineColor: OUTLINE,
      segments: [
        { ratio: 0.45, radius: 2.8, color: '#D4C3AA' },
        {
          ratio: 0.43,
          radius: 2.75,
          color: '#F8EFE0',
          cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#D4C3AA', glintDy: -1, glintColor: '#FFFDF8' },
        },
        { ratio: 0.4, radius: 1.4, color: '#FFFDF8', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
    },
    front: [
      {
        // Warm ivory oversized tee w/ cute round Pixel HD teddy bear face graphic (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: THUN_GAU_MALE_PALETTE,
        rows: [
          '...OOO....', // y=49: crew neck shoulder rim
          '..OWCCO...', // y=50: curved collar
          '..OLCSOOOO', // y=51: ribbed neckline
          '.OWWCCCCCC', // y=52: smooth shoulder curve
          'OWWWCCCCCC', // y=53: upper chest highlight
          'OWCCCCCCCC', // y=54: clean upper chest
          'CCCCCKKCCC', // y=55: cute round bear ear tops (x=43..44 & 51..52)
          'CCCCKTBKKK', // y=56: tan inner ears + rounded bear crown
          'CCCCKBBHHH', // y=57: caramel & golden-tan forehead
          'CCCCKBEBHH', // y=58: bright dark button eyes at x=44 & x=51
          'SCCCKRBMME', // y=59: rosy blush cheeks + cream muzzle + cute nose
          'SCCCCKBMEM', // y=60: soft smiling bear muzzle
          'SCCCCCKKKK', // y=61: rounded bear chin
          'SCCCCCCCCC', // y=62: smooth clean ivory tee drape
          'SCCCCWCCCC', // y=63
          'SSCCCWCCCC', // y=64: gentle fabric highlight
          'SSCCCCCCCC', // y=65
          'SSLLCCCCLL', // y=66: subtle cotton folds
          'SSSLLCCCLL', // y=67
          'SSSLLLLLLL', // y=68
          'LLLLLLLLLL', // y=69: leads smoothly into boxy hem
        ],
      },
    ],
    back: [
      {
        // Clean warm ivory tee back w/ smooth cotton shading (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: THUN_GAU_MALE_PALETTE,
        rows: [
          '...OOOOOOO', // y=49: back crew neck rim
          '..OWWWWWWW', // y=50: collar highlight
          '..OCCCCCCC', // y=51
          '.OWWWWWWWW', // y=52: shoulder yoke highlight
          'OWWWCCCCCC', // y=53
          'OWCCCCCCCC', // y=54
          'CCCCCCCCCC', // y=55
          'CCCCCCCCCC', // y=56
          'CCCCWCCCCC', // y=57
          'SCCCWCCCCC', // y=58
          'SCCCCCCCCC', // y=59
          'SCCCCCCCCC', // y=60
          'SSCCCCCCCC', // y=61
          'SSCCCCCCCC', // y=62
          'SSCCCLCCCC', // y=63
          'SSCCCLCCCC', // y=64
          'SSSLLLLCCL', // y=65
          'SSSLLLLLLL', // y=66
          'SSSLLLLLLL', // y=67
          'SSSLLLLLLL', // y=68
          'LLLLLLLLLL', // y=69
        ],
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        // Clean relaxed untucked ivory tee hem over brown shorts waistband (ox=37, oy=70, w=22 mirrored)
        ox: 37,
        oy: 70,
        mirrored: true,
        palette: THUN_GAU_MALE_PALETTE,
        rows: [
          'OCCCCCCCCCC', // y=70: boxy hem
          '.OSSSSSSSSS', // y=71: soft hem shadow
          '..OOOOOOOOO', // y=72: crisp tee bottom edge
        ],
      },
    ],
    frontSit: [
      {
        ox: 37,
        oy: 70,
        mirrored: true,
        palette: THUN_GAU_MALE_PALETTE,
        rows: [
          'OCCCCCCCCCC',
          '.OSSSSSSSSS',
          '..OOOOOOOOO',
        ],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 70,
        mirrored: true,
        palette: THUN_GAU_MALE_PALETTE,
        rows: [
          'OCCCCCCCCCC',
          '.OSSSSSSSSS',
          '..OOOOOOOOO',
        ],
      },
    ],
    backSit: [
      {
        ox: 37,
        oy: 70,
        mirrored: true,
        palette: THUN_GAU_MALE_PALETTE,
        rows: [
          'OCCCCCCCCCC',
          '.OSSSSSSSSS',
          '..OOOOOOOOO',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#583A2A',
    shadeColor: '#3F281C',
  },
  bottomSkirt: {
    front: [
      {
        // Rich chocolate-brown tailored relaxed shorts (ox=37, oy=71, w=22 mirrored)
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: THUN_GAU_MALE_PALETTE,
        rows: [
          'OPPPPPPPPPN', // y=71: waistband
          'ODDDDDDDDDP', // y=72
          'ODGGGDDDDDP', // y=73: thigh sheen + side pocket stitch
          'ODPGGGDDDDN', // y=74
          'ODDDDDDDDDP', // y=75
          'ODGGGDDDDDO', // y=76
          'ODGGGDDDPO.', // y=77: thigh split
          'ODGGDDDDDO.', // y=78
          'ODDDDDDDDO.', // y=79
          'OGGGGGGGGO.', // y=80: stitched shorts cuff highlight
          'OPPPPPPPPO.', // y=81: cuff fold shadow
          '.OOOOOOOO..', // y=82
        ],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: THUN_GAU_MALE_PALETTE,
        rows: [
          'OPPPPPPPPPP', // y=71: waistband back
          'ODDDDDDDDDP', // y=72
          'ODPPPPPDDDP', // y=73: twin rear patch pockets
          'ODPGGGDPDDP', // y=74
          'ODPPPPPDDDP', // y=75
          'ODDDDDDDDDP', // y=76
          'ODGGGDDDPO.', // y=77
          'ODDDDDDDDO.', // y=78
          'ODDDDDDDDO.', // y=79
          'OGGGGGGGGO.', // y=80
          'OPPPPPPPPO.', // y=81
          '.OOOOOOOO..', // y=82
        ],
      },
    ],
    frontSit: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: THUN_GAU_MALE_PALETTE,
        rows: [
          'OPPPPPPPPPN',
          'ODGGGDDDDDP',
          'ODPGGGDDDDN',
          'ODDDDDDDDDP',
          'ODGGGDDDPO.',
          'OGGGGGGGGO.',
          'OPPPPPPPPO.',
          '.OOOOOOOO..',
        ],
      },
    ],
    backSit: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: THUN_GAU_MALE_PALETTE,
        rows: [
          'OPPPPPPPPPP',
          'ODPPPPPDDDP',
          'ODPPPPPDDDP',
          'ODDDDDDDDDP',
          'ODGGGDDDPO.',
          'OGGGGGGGGO.',
          'OPPPPPPPPO.',
          '.OOOOOOOO..',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // White ankle crew sock rim + warm cream & espresso retro sneakers
      { kind: 'rect', dx: 1, dy: -6, w: 5, h: 2, color: '#FFFFFF', backColor: '#ECE0CC' },
      { kind: 'rect', dx: 1, dy: -6, w: 5, h: 1, color: '#D4C3AA' },
      { kind: 'rect', dx: 0, dy: -4, w: 7, h: 3, color: '#F8EFE0', backColor: '#ECE0CC' },
      { kind: 'rect', dx: 1, dy: -4, w: 5, h: 1, color: '#583A2A', backColor: '#3F281C' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#FFFDF8', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -2, w: 7, h: 1, color: '#DFD2BE', backColor: '#C5B39B' },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};

const HE_SANG_KHOAI_MALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  B: '#65B1FA', // Sky-blue Cuban resort shirt base
  L: '#9FD4FF', // Soft sky highlight & collar fold
  S: '#468EE3', // Smooth shirt drape & pocket shadow
  D: '#2B6EC2', // Deep collar & placket crease
  K: '#1E3A8A', // Crisp dark shirt buttons
  F: '#DCF0FF', // Soft ice-blue Aloha flower petals
  W: '#FFFFFF', // Crisp white flower petal highlight
  M: '#75C0FF', // Flower stamen center
  C: '#FAF5EB', // Warm cream-sand linen shorts base
  H: '#FFFFFF', // Linen highlight
  Q: '#E7DEC9', // Linen fold shade
  E: '#CBBFA5', // Waistband & cuff fold shadow
  R: '#B2A487', // Pocket stitch & hem shade
};

const HE_SANG_KHOAI_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'he_sang_khoai_male',
  setId: 'he_sang_khoai_male',
  topId: 'he_sang_khoai_male_top',
  bottomId: 'he_sang_khoai_male_bottom',
  top: {
    sleeves: {
      outlineRadius: 3.7,
      outlineRatio: 0.46,
      outlineColor: OUTLINE,
      segments: [
        { ratio: 0.46, radius: 2.8, color: '#468EE3' },
        {
          ratio: 0.44,
          radius: 2.75,
          color: '#65B1FA',
          cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#468EE3', glintDy: -1, glintColor: '#9FD4FF' },
        },
        { ratio: 0.41, radius: 1.45, color: '#9FD4FF', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
      leftArmBadge: {
        ratio: 0.28,
        pixels: [
          { dx: 0, dy: -1, color: '#FFFFFF' },
          { dx: -1, dy: 0, color: '#DCF0FF' },
          { dx: 0, dy: 0, color: '#75C0FF' },
          { dx: 1, dy: 0, color: '#DCF0FF' },
          { dx: 0, dy: 1, color: '#FFFFFF' },
        ],
      },
    },
    front: [
      {
        // Sky-blue Cuban Aloha shirt w/ diagonal 5-petal ice-white blossoms, smooth collar & refined pocket (ox=38, oy=49, w=20)
        ox: 38,
        oy: 49,
        palette: HE_SANG_KHOAI_MALE_PALETTE,
        rows: [
          '....OOOO....OOOO....', // y=49: open Cuban collar tops
          '...OLBBLO..OLBBLO...', // y=50
          '..OOBBSDLOOLDSBBOO..', // y=51: smooth V-neck open collar (no harsh internal dots)
          '.OLBBBBBLDDLBBBBBLO.', // y=52: crisp lapel points
          'LBBBBBBBLDDLBBBBBBBL', // y=53: lapel base
          'LBBWFBBBSKKSBBBBWFBL', // y=54: top button + crisp diagonal blossoms
          'LBWMWFBBSDLBBBBWMWFL', // y=55: left flower + right shoulder blossom
          'LBBFFWBBSDLBBBBBFWBL', // y=56
          'LBBBBBBBSKLBBSSSSBBL', // y=57: subtle left chest pocket top rim
          'LBBBBBBBSKKBBLHHBBBL', // y=58: mid button + pocket highlight
          'LBBWFFBBSDLBBLBBBBBL', // y=59: pocket body + lower-left blossom
          'SBWMWFBBSDLBBSSSSBBL', // y=60: subtle pocket base
          'SBBFFWBBSDLBBBBBBBBL', // y=61
          'SBBBBBBBSKKBBBWFFBBS', // y=62: third button + lower-right blossom
          'SBBBBBBBSDLBBWMWFBBS', // y=63
          'SSBBBBBBSDLBBBFWFBBS', // y=64
          'SSBBWFBBSDLBBBBBBBSS', // y=65: lower-left blossom
          'SSBWMWBBSKKBBBBBBBSS', // y=66: bottom button
          'SSSBFWBBSDLBBBBLLLSS', // y=67: soft drape
          'SSSLLLBBSSSLBBBLLLSS', // y=68
          'SSSSLLBBSSSLBBLLLLSS', // y=69
          'BBBBBBBBSKKBSBBBBBBB', // y=70: crisp shirt base before overlay
        ],
      },
    ],
    back: [
      {
        // Sky-blue Cuban Aloha shirt back w/ diagonal ice-white tropical blossoms (ox=38, oy=49, w=20)
        ox: 38,
        oy: 49,
        palette: HE_SANG_KHOAI_MALE_PALETTE,
        rows: [
          '....OOOOOOOOOOOO....', // y=49
          '...OLLLLLLLLLLLLO...', // y=50
          '..OOLBBBBBBBBBBLLOO.', // y=51
          '.OLBBBBBBBBBBBBBBLO.', // y=52
          'LBBLLLLLLLLLLLLLLBBL', // y=53: shoulder yoke highlight
          'LLLBBBBBBBWFFBBBBLLL', // y=54: upper-right blossom
          'LBBWFFBBBWMWFBBBFWFL', // y=55: upper-left & right blossoms
          'LBWMWFBBBBFFWBBWMWFL', // y=56
          'LBBFFWLLLLLLLLBBFFBL', // y=57
          'LBBBBBBBBBBBBBBBBFFL', // y=58
          'SBBBBBBBBBBWFFBBBBBS', // y=59
          'SBBBBWFFBBWMWFBBBBBS', // y=60
          'SBBBWMWFBBBFWFBBBBBS', // y=61
          'SSBBBFWFLLLLBBBBBBSS', // y=62
          'SSBBBBBBBBBBBWFFBBSS', // y=63: lower-right blossom
          'SSBBBWFFBBBBWMWFBBSS', // y=64: lower-left blossom
          'SSBBWMWFLLLLBFWFBBSS', // y=65
          'SSSBBFFWBBBBBBBBBBSS', // y=66
          'SSSLLLBBBBBBBBLLLLSS', // y=67
          'SSSSLLLBBBBBBBLLLLSS', // y=68
          'SSSSSSSLLLLLLSSSSSSS', // y=69
          'BBBBBBBBBBBBBBBBBBBB', // y=70
        ],
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        // Clean unbroken untucked Aloha shirt hem (ox=37, oy=70, w=22)
        ox: 37,
        oy: 70,
        palette: HE_SANG_KHOAI_MALE_PALETTE,
        rows: [
          'OBBBBBBBBSKKBSBBBBBBBO',
          '.OSSSSSSBSKKBSSSSSSSO.',
          '..OOOOOOOOOOOOOOOOOO..',
        ],
      },
    ],
    frontSit: [
      {
        ox: 37,
        oy: 70,
        palette: HE_SANG_KHOAI_MALE_PALETTE,
        rows: [
          'OBBBBBBBBSKKBSBBBBBBBO',
          '.OSSSSSSBSKKBSSSSSSSO.',
          '..OOOOOOOOOOOOOOOOOO..',
        ],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 70,
        palette: HE_SANG_KHOAI_MALE_PALETTE,
        rows: [
          'OBBBBBBBBBBBBBBBBBBBBO',
          '.OSSSSSSSSSSSSSSSSSSO.',
          '..OOOOOOOOOOOOOOOOOO..',
        ],
      },
    ],
    backSit: [
      {
        ox: 37,
        oy: 70,
        palette: HE_SANG_KHOAI_MALE_PALETTE,
        rows: [
          'OBBBBBBBBBBBBBBBBBBBBO',
          '.OSSSSSSSSSSSSSSSSSSO.',
          '..OOOOOOOOOOOOOOOOOO..',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#FAF5EB',
    shadeColor: '#E7DEC9',
  },
  bottomSkirt: {
    front: [
      {
        // Warm cream-sand linen cuffed shorts w/ smooth shading & tailored cuffs (ox=37, oy=71, w=22 mirrored)
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: HE_SANG_KHOAI_MALE_PALETTE,
        rows: [
          'OEEEEEEEEQE', // y=71: waistband
          'OCCCCCCCCCQ', // y=72
          'OCCHHCCCCRE', // y=73: side pocket stitch
          'OCQHHHCCCRE', // y=74
          'OCCCCCCCCCQ', // y=75
          'OCCHHCCCCCO', // y=76
          'OCCHHHCCQO.', // y=77
          'OCCCCHCCO..', // y=78
          'OCCCCCCCO..', // y=79
          'OQHCCCHQO..', // y=80: soft cream cuff top
          'ORQQQQQRO..', // y=81: cuff shade
          '.OOOOOOO...', // y=82
        ],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: HE_SANG_KHOAI_MALE_PALETTE,
        rows: [
          'OEEEEEEEEEE',
          'OCCCCCCCCCQ',
          'OCCRRRRRCCQ', // y=73: twin rear patch pockets
          'OCCRHHHRCCQ',
          'OCCRRRRRCCQ',
          'OCCCCCCCCCC',
          'OCCHHCCCQO.',
          'OCCHHCCCO..',
          'OCCCCCCCO..',
          'OQHCCCHQO..',
          'ORQQQQQRO..',
          '.OOOOOOO...',
        ],
      },
    ],
    frontSit: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: HE_SANG_KHOAI_MALE_PALETTE,
        rows: [
          'OEEEEEEEEQE',
          'OCCHHCCCCRE',
          'OCQHHHCCCRE',
          'OCCCCCCCCCQ',
          'OCCHHHCCQO.',
          'OQHCCCHQO..',
          'ORQQQQQRO..',
          '.OOOOOOO...',
        ],
      },
    ],
    backSit: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: HE_SANG_KHOAI_MALE_PALETTE,
        rows: [
          'OEEEEEEEEEE',
          'OCCRRRRRCCQ',
          'OCCRRRRRCCQ',
          'OCCCCCCCCCC',
          'OCCHHCCCQO.',
          'OQHCCCHQO..',
          'ORQQQQQRO..',
          '.OOOOOOO...',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // Sky-blue & warm cream beach slides
      { kind: 'rect', dx: 0, dy: -3, w: 7, h: 1, color: OUTLINE },
      { kind: 'rect', dx: 1, dy: -3, w: 5, h: 1, color: '#65B1FA', backColor: '#468EE3' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#DCF0FF', onlyFront: true },
      { kind: 'rect', dx: 1, dy: -2, w: 5, h: 1, color: '#FAF5EB', backColor: '#CBBFA5' },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};

const TIEU_NHI_DUONG_PHO_FEMALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  K: '#23252E', // Matte charcoal-black ribbed crop tee base
  H: '#383C4A', // Soft cotton highlight
  S: '#15171E', // Crop tee crease & hem shadow
  L: '#FFF1F7', // Bright Y2K star center glint
  P: '#F9A8D4', // Pastel-pink 5-point chest star
  M: '#EC4899', // Crisp rose star edge bevel
  B: '#4B69A6', // Dark-indigo washed denim highlight
  D: '#344B7D', // Dark-indigo cargo shorts base
  N: '#23355C', // Denim pocket & cargo flap shadow
  Z: '#17233D', // Deep denim seam & black leather belt
  W: '#FFFFFF', // Bright brushed-steel buckle highlight
  C: '#CBD5E1', // Steel buckle & cargo snap trim
  G: '#64748B', // Steel buckle inner frame
};

const TIEU_NHI_DUONG_PHO_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'tieu_nhi_duong_pho_female',
  setId: 'tieu_nhi_duong_pho_female',
  topId: 'tieu_nhi_duong_pho_female_top',
  bottomId: 'tieu_nhi_duong_pho_female_bottom',
  top: {
    torsoSideBottom: 65,
    sleeves: {
      outlineRadius: 3.65,
      outlineRatio: 0.45,
      outlineColor: OUTLINE,
      segments: [
        { ratio: 0.45, radius: 2.75, color: '#15171E' },
        {
          ratio: 0.43,
          radius: 2.7,
          color: '#23252E',
          cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#15171E', glintDy: -1, glintColor: '#383C4A' },
        },
        { ratio: 0.4, radius: 1.35, color: '#383C4A', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
    },
    front: [
      {
        // Matte charcoal-black crop tee (y=49..64) w/ sharp symmetric 5-point Y2K pastel-pink star (y=54..61) (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: TIEU_NHI_DUONG_PHO_FEMALE_PALETTE,
        rows: [
          '...OOO....', // y=49: collar shoulder
          '..OHKSO...', // y=50: curved crew neck
          '..OKKSOOOO', // y=51: neck outline
          '.OHKKKKKKK', // y=52: bare neck above, upper tee shoulder
          'OHHHKKKKKK', // y=53: upper highlight
          'OHKKKKKKKP', // y=54: 5-point star top apex (x=47..48)
          'OKKKKKKKPL', // y=55: star upper cone (x=46..49)
          'KKKKKMPPLL', // y=56: crisp horizontal left/right star wings (x=43..52!)
          'KKKKKKMPLP', // y=57: slanted underside of wings
          'SKKKKKKPLP', // y=58: pinched star waist
          'SKKKKKPLPM', // y=59: bottom star legs flare + center notch begins
          'SSKKKMPMKK', // y=60: twin separated lower star legs!
          'SSKKKMKKKK', // y=61: sharp pointed bottom star tips (x=43 & x=52)!
          'SSKKKKKKKK', // y=62
          'SSSSSSSSSS', // y=63: ribbed crop hem shadow
          'OOOOOOOOOO', // y=64: crisp cropped hem, clean bare midriff y=65..68!
        ],
      },
    ],
    back: [
      {
        // Charcoal-black cropped tee back (y=49..64) (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: TIEU_NHI_DUONG_PHO_FEMALE_PALETTE,
        rows: [
          '...OOOOOOO', // y=49
          '..OHHHHHHH', // y=50
          '..OKKKKKKK', // y=51
          '.OHHHHHHHH', // y=52
          'OHHHKKKKKK', // y=53
          'OHKKKKKKKK', // y=54
          'KKKKKKKKKK', // y=55
          'KKKKKKKKKK', // y=56
          'KKKKKKKKKK', // y=57
          'KKKKKKKKKK', // y=58
          'SKKKKKKKKK', // y=59
          'SKKKKKKKKK', // y=60
          'SSKKKKKKKK', // y=61
          'SSKKKKKKKK', // y=62
          'SSSSSSSSSS', // y=63
          'OOOOOOOOOO', // y=64: clean crop outline above bare waist y=65..68
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#344B7D',
    shadeColor: '#23355C',
  },
  bottomSkirt: {
    front: [
      {
        // High-waisted dark-indigo denim cargo shorts w/ bold brushed-steel buckle & sleek gusseted cargo flaps (ox=36, oy=69, w=24 mirrored => x=36..59)
        ox: 36,
        oy: 69,
        mirrored: true,
        palette: TIEU_NHI_DUONG_PHO_FEMALE_PALETTE,
        rows: [
          '..OOOOOOOOCW', // y=69: leather belt + centered 4x2 brushed-steel buckle top (x=46..49)
          '..OZZZZZZZCG', // y=70: belt strap + steel buckle frame
          '..ONNNNNNNNZ', // y=71: high denim waistband
          '..ODBBBBBDDZ', // y=72: washed denim thigh highlight & fly seam
          '..ONDBBBBDDN', // y=73: front scoop pocket curve
          '.OZNDDDDDDDD', // y=74: sleek 1px gusseted side cargo pocket top
          '.ONBBDDDDDDD', // y=75: cargo flap
          '.ONCNZZZDDDO', // y=76: silver snap + cargo flap hem + thigh separation
          '.ONBBBDDDDZ.', // y=77: cargo pouch highlight
          '.ONNBBDDDDO.', // y=78
          '..OZDDDDDDO.', // y=79: cargo pocket tuck
          '..ONBBBBBN..', // y=80: clean washed denim hem
          '..OZZZZZZO..', // y=81: crisp bottom stitch
          '...OOOOOO...', // y=82
        ],
      },
    ],
    back: [
      {
        // High-waisted dark-indigo denim cargo shorts back w/ belt, side cargo pockets & twin rear pockets (ox=36, oy=69, w=24 mirrored)
        ox: 36,
        oy: 69,
        mirrored: true,
        palette: TIEU_NHI_DUONG_PHO_FEMALE_PALETTE,
        rows: [
          '..OOOOOOZZOZ', // y=69: belt back
          '..OZZZZZZCZZ', // y=70: belt loop highlight
          '..ONNNNNNNNN', // y=71
          '..ODNZZZZZDD', // y=72: twin rear pockets top
          '..ODNZBBBZDD', // y=73
          '.OZNDDDDDDDD', // y=74: side cargo pocket flare
          '.ONBBZZZZDDD', // y=75
          '.ONCNZZZDDDO', // y=76
          '.ONBBBDDDDZ.', // y=77
          '.ONNBBDDDDO.', // y=78
          '..OZDDDDDDO.', // y=79
          '..ONBBBBBN..', // y=80
          '..OZZZZZZO..', // y=81
          '...OOOOOO...', // y=82
        ],
      },
    ],
    frontSit: [
      {
        ox: 36,
        oy: 69,
        mirrored: true,
        palette: TIEU_NHI_DUONG_PHO_FEMALE_PALETTE,
        rows: [
          '..OOOOOOOOCW',
          '..OZZZZZZZCG',
          '..ONNNNNNNNZ',
          '..ODBBBBBDDZ',
          '.OZNDDDDDDDD',
          '.ONCNZZZDDDO',
          '.ONBBBDDDDZ.',
          '..ONBBBBBN..',
          '..OZZZZZZO..',
          '...OOOOOO...',
        ],
      },
    ],
    backSit: [
      {
        ox: 36,
        oy: 69,
        mirrored: true,
        palette: TIEU_NHI_DUONG_PHO_FEMALE_PALETTE,
        rows: [
          '..OOOOOOZZOZ',
          '..OZZZZZZCZZ',
          '..ONNNNNNNNN',
          '..ODNZZZZZDD',
          '.OZNDDDDDDDD',
          '.ONCNZZZDDDO',
          '.ONBBBDDDDZ.',
          '..ONBBBBBN..',
          '..OZZZZZZO..',
          '...OOOOOO...',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // White street ankle socks + charcoal-black & white sneakers
      { kind: 'rect', dx: 1, dy: -7, w: 5, h: 3, color: '#FFFFFF', backColor: '#F1F5F9' },
      { kind: 'rect', dx: 1, dy: -7, w: 5, h: 1, color: '#CBD5E1', backColor: '#94A3B8' },
      { kind: 'rect', dx: 0, dy: -4, w: 7, h: 3, color: '#23252E', backColor: '#15171E' },
      { kind: 'rect', dx: 1, dy: -4, w: 5, h: 1, color: '#475569', backColor: '#334155' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#FFFFFF', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -2, w: 7, h: 1, color: '#E2E8F0', backColor: '#94A3B8' },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};

const NU_SINH_TRUNG_HOC_FEMALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  W: '#FFFFFF', // Pure crisp white sailor blouse & hem stripe
  F: '#F3F6FB', // Soft cotton blouse body
  E: '#DDE5F0', // Smooth blouse shade & fold
  N: '#1E306E', // Classic deep navy sailor collar & pleated skirt
  H: '#334EA3', // Navy collar & pleat highlight rib
  D: '#121E4A', // Smooth dark-navy collar edge & pleat shadow
  K: '#0B1230', // Deepest knife-pleat fold crease
  R: '#E11D48', // Rich crimson red sailor bow silk
  P: '#FB7185', // Bright rose bow highlight
  G: '#FFE4E6', // Glossy silk knot specular highlight
  M: '#9F1239', // Deep crimson bow shadow
  B: '#6E0C27', // Soft dark-burgundy bow contour (no harsh 8-bit black!)
};

const NU_SINH_TRUNG_HOC_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'nu_sinh_trung_hoc_female',
  setId: 'nu_sinh_trung_hoc_female',
  topId: 'nu_sinh_trung_hoc_female_top',
  bottomId: 'nu_sinh_trung_hoc_female_bottom',
  top: {
    sleeves: {
      outlineRadius: 3.7,
      outlineRatio: 0.47,
      outlineColor: OUTLINE,
      segments: [
        // Longest ratio first so white short sleeve stays crisp with a neat navy sailor cuff band!
        {
          ratio: 0.47,
          radius: 2.8,
          color: '#1E306E',
          cuffRect: { dx: -1, dy: -1, w: 3, h: 1, color: '#FFFFFF', glintDy: 0, glintColor: '#121E4A' },
        },
        { ratio: 0.39, radius: 2.75, color: '#DDE5F0' },
        { ratio: 0.37, radius: 2.7, color: '#FFFFFF' },
        { ratio: 0.33, radius: 1.4, color: '#FFFFFF', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
    },
    front: [
      {
        // Crisp white sailor blouse w/ smooth white-striped navy V-collar & 5-tone crimson bow (y=54..60) (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: NU_SINH_TRUNG_HOC_FEMALE_PALETTE,
        rows: [
          '..OOOO....', // y=49: sailor collar top
          '..DHHND...', // y=50: navy V-collar top fold
          '.FDNWNND..', // y=51: crisp white sailor stripe along lapel (neck bare in center)
          'FFDNWNND..', // y=52: smooth white shoulder + angled navy lapel
          'WWFDNWNNDD', // y=53: V-collar meets neatly at chest
          'WWWFDBPRMP', // y=54: bow top loops & glossy knot start (x=43..52)
          'WWWWFBGRMR', // y=55: plump silk crimson bow wings + center knot
          'WWWWFBRRBM', // y=56: lower bow wing contour + pinched knot shade
          'WWWWWWBPRW', // y=57: two separated swallowtail ribbon tails (white gap x=47..48!)
          'WWWWWBPRMW', // y=58: gently flared crimson ribbon tails
          'WWWWWBMRBW', // y=59: crisp tapered ribbon tails
          'WWWWWWBBWW', // y=60: neat diagonal tail tips
          'FWWWWWWWWW', // y=61: smooth crisp white sailor blouse
          'FWWWWWWWWW', // y=62
          'FFWWWWWWWW', // y=63
          'FFWWWWWWWW', // y=64
          'EFFWWWWWWF', // y=65: gentle blouse drape
          'EEFFWWWWFF', // y=66
          'EEFFWWWWFF', // y=67
          'EEEFFFFFFF', // y=68: tucked neatly into navy pleated skirt
          'EEEEEEEEEE', // y=69
        ],
      },
    ],
    back: [
      {
        // White sailor blouse back w/ crisp square deep-navy sailor collar & clean white border stripe (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: NU_SINH_TRUNG_HOC_FEMALE_PALETTE,
        rows: [
          '..OOOOOOOO', // y=49: square collar top edge
          '..DHHHHHHH', // y=50: soft navy collar sheen
          '.FDNWNNNNN', // y=51: crisp vertical white sailor stripe inside collar
          'FFDNWNNNNN', // y=52: smooth white shoulder + navy collar flap
          'WWDNWNNNNN', // y=53
          'WWDNWNNNNN', // y=54
          'WWDNWNNNNN', // y=55
          'WWDNWWWWWW', // y=56: crisp horizontal white sailor stripe turning corner cleanly
          'WWDNNNNNNN', // y=57: navy bottom trim
          'WWDDDDDDDD', // y=58: soft dark-navy square collar hem
          'WWFWWWWWWW', // y=59: pure white blouse back below collar
          'FWWWWWWWWW', // y=60
          'FWWWWWWWWW', // y=61
          'FFWWWWWWWW', // y=62
          'FFWWWWWWWW', // y=63
          'EFFWWWWWWF', // y=64
          'EEFFWWWWFF', // y=65
          'EEFFWWWWFF', // y=66
          'EEEFFFFFFF', // y=67
          'EEEEEEEEEE', // y=68
          'EEEEEEEEEE', // y=69
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#121E4A',
    shadeColor: '#0B1230',
  },
  bottomSkirt: {
    front: [
      {
        // Deep navy flared A-line pleated sailor skirt w/ crisp white hem stripe (ox=34, oy=69, w=28 mirrored => x=34..61)
        ox: 34,
        oy: 69,
        mirrored: true,
        palette: NU_SINH_TRUNG_HOC_FEMALE_PALETTE,
        rows: [
          '....OOOOOOOOOO', // y=69: fitted school skirt waistband top (x=38..57)
          '...ODDDDDDDDDD', // y=70: smooth waistband
          '...ONNNNNNNNND', // y=71: pleat origin fold
          '..OONHNKNHNKNH', // y=72: smooth 3D directional knife pleats
          '..ONNHNKNHNKNH', // y=73
          '..ONDHNKNHNKNH', // y=74
          '.OONDHNKNHNKNH', // y=75: gentle school A-line flare
          '.ONDHNKDNHNKNH', // y=76
          '.ONDHNKDNHNKND', // y=77
          '.ODDHNKDNHNKND', // y=78
          '.OFWWWFWWWWFWW', // y=79: crisp white sailor hem stripe shaded in pleat creases!
          '.ODDDDKDDDDKDD', // y=80: clean navy bottom edge
          '..OOOOOOOOOOOO', // y=81: crisp bottom outline
        ],
      },
    ],
    back: [
      {
        ox: 34,
        oy: 69,
        mirrored: true,
        palette: NU_SINH_TRUNG_HOC_FEMALE_PALETTE,
        rows: [
          '....OOOOOOOOOO',
          '...ODDDDDDDDDD',
          '...ONNNNNNNNND',
          '..OONHNKNHNKNH',
          '..ONNHNKNHNKNH',
          '..ONDHNKNHNKNH',
          '.OONDHNKNHNKNH',
          '.ONDHNKDNHNKNH',
          '.ONDHNKDNHNKND',
          '.ODDHNKDNHNKND',
          '.OFWWWFWWWWFWW',
          '.ODDDDKDDDDKDD',
          '..OOOOOOOOOOOO',
        ],
      },
    ],
    frontSit: [
      {
        ox: 34,
        oy: 69,
        mirrored: true,
        palette: NU_SINH_TRUNG_HOC_FEMALE_PALETTE,
        rows: [
          '....OOOOOOOOOO',
          '...ODDDDDDDDDD',
          '...ONNNNNNNNND',
          '..OONHNKNHNKNH',
          '.OONDHNKNHNKNH',
          '.ODDHNKDNHNKND',
          '.OFWWWFWWWWFWW',
          '.ODDDDKDDDDKDD',
          '..OOOOOOOOOOOO',
        ],
      },
    ],
    backSit: [
      {
        ox: 34,
        oy: 69,
        mirrored: true,
        palette: NU_SINH_TRUNG_HOC_FEMALE_PALETTE,
        rows: [
          '....OOOOOOOOOO',
          '...ODDDDDDDDDD',
          '...ONNNNNNNNND',
          '..OONHNKNHNKNH',
          '.OONDHNKNHNKNH',
          '.ODDHNKDNHNKND',
          '.OFWWWFWWWWFWW',
          '.ODDDDKDDDDKDD',
          '..OOOOOOOOOOOO',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // Crisp white school crew socks + glossy dark navy/black school loafers
      { kind: 'rect', dx: 1, dy: -9, w: 5, h: 5, color: '#FFFFFF', backColor: '#F1F5F9' },
      { kind: 'rect', dx: 1, dy: -9, w: 5, h: 1, color: '#CBD5E1', backColor: '#94A3B8' },
      { kind: 'rect', dx: 0, dy: -4, w: 7, h: 3, color: '#1B1E28', backColor: '#11131A' },
      { kind: 'rect', dx: 1, dy: -4, w: 5, h: 1, color: '#333C4D', backColor: '#1E2430' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#64748B', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};

const LIEN_HOAN_LOP_FEMALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  W: '#FFFFFF', // Crisp snow-white blouse & pointed dress collar
  F: '#F3F6FB', // Soft shirt body
  C: '#D9E2EE', // Delicate waist pleats & shadow
  S: '#94A6C2', // Refined slate collar wing line & pearl button shade
  H: '#3B55A3', // Navy bow silk highlight & skirt pleat highlight
  N: '#1E306E', // Deep navy bow tie & pleated mini-skirt
  D: '#111C45', // Smooth dark-navy bow shadow & fold
  K: '#0A112B', // Deepest bow knot crease & skirt crease
};

const LIEN_HOAN_LOP_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'lien_hoan_lop_female',
  setId: 'lien_hoan_lop_female',
  topId: 'lien_hoan_lop_female_top',
  bottomId: 'lien_hoan_lop_female_bottom',
  top: {
    sleeves: {
      outlineRadius: 3.7,
      outlineRatio: 0.45,
      outlineColor: OUTLINE,
      segments: [
        {
          ratio: 0.45,
          radius: 2.8,
          color: '#D9E2EE',
          cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#CBD5E1', glintDy: -1, glintColor: '#FFFFFF' },
        },
        { ratio: 0.42, radius: 2.75, color: '#FFFFFF' },
        { ratio: 0.38, radius: 1.4, color: '#FFFFFF', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
    },
    front: [
      {
        // Crisp snow-white dress-collar blouse w/ sculpted pointed collar wings, 4-tone navy bow tie & pearl placket (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: LIEN_HOAN_LOP_FEMALE_PALETTE,
        rows: [
          '..OOOO....', // y=49: crisp white collar tops
          '..OWWSO...', // y=50: shirt collar curves around neck
          '.FOWWWWS..', // y=51: pointed white collar wing + bare neck V
          'FFWWWSWSDN', // y=52: pointed collar fold + bow knot top
          'WWWWSDHNDH', // y=53: navy bow upper wings + glossy knot
          'WWWWDNHDND', // y=54: full crisp 10px navy bow tie span (x=43..52)
          'WWWWWWSDND', // y=55: pinched knot base
          'WWWWWWSDNW', // y=56: twin split navy ribbon tails (white gap x=47..48!)
          'WWWWWWDDWW', // y=57: crisp ribbon tail tips
          'FWWWWWWWWF', // y=58: pure white blouse placket
          'FWWWWWWWWS', // y=59: tiny pearl button accent
          'FWWWWWWWWF', // y=60
          'FFWWWWWWWS', // y=61: tiny pearl button accent
          'FFWWWWWWWF', // y=62
          'FFWWWWWWWF', // y=63
          'CFFWWWWFFC', // y=64: soft tucked waist folds
          'CCFFWWWWFS', // y=65: pearl button
          'CCFFWWWWFF', // y=66
          'CCFFWWWWFF', // y=67
          'CCCFFFFFFF', // y=68: tucked neatly into solid navy pleated skirt
          'CCCCCCCCCC', // y=69
        ],
      },
    ],
    back: [
      {
        // Clean crisp white dress-shirt back w/ neat folded white collar seam (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: LIEN_HOAN_LOP_FEMALE_PALETTE,
        rows: [
          '..OOOOOOOO', // y=49: clean back collar top
          '..OWWWWWWW', // y=50: crisp snow-white back collar
          '.FOWWWWWWW', // y=51
          'FFWSSSSSSS', // y=52: refined 1px soft-slate collar fold line
          'WWWWWWWWWW', // y=53
          'WWWWWWWWWW', // y=54
          'WWWWWWWWWW', // y=55
          'WWWWWWWWWW', // y=56
          'WWWWWWWWWW', // y=57
          'FWWWWWWWWW', // y=58
          'FWWWWWWWWW', // y=59
          'FFWWWWWWWW', // y=60
          'FFWWWWWWWW', // y=61
          'FFWWWWWWWW', // y=62
          'CFFWWWWWWF', // y=63
          'CCFFWWWWFF', // y=64
          'CCFFWWWWFF', // y=65
          'CCFFWWWWFF', // y=66
          'CCCFFFFFFF', // y=67
          'CCCCCCCCCC', // y=68
          'CCCCCCCCCC', // y=69
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#111C45',
    shadeColor: '#0A112B',
  },
  bottomSkirt: {
    front: [
      {
        // Solid midnight-navy A-line pleated school mini-skirt (ox=34, oy=69, w=28 mirrored => x=34..61)
        ox: 34,
        oy: 69,
        mirrored: true,
        palette: LIEN_HOAN_LOP_FEMALE_PALETTE,
        rows: [
          '....OOOOOOOOOO',
          '...ODDDDDDDDDD',
          '...ONNNNNNNNND',
          '..OONHNKNHNKNH',
          '..ONNHNKNHNKNH',
          '..ONDHNKNHNKNH',
          '.OONDHNKNHNKNH',
          '.ONDHNKDNHNKNH',
          '.ONDHNKDNHNKND',
          '.ODDHNKDNHNKND',
          '.ONDHNKDNHNKND',
          '.ODDDDKDDDDKDD',
          '..OOOOOOOOOOOO',
        ],
      },
    ],
    back: [
      {
        ox: 34,
        oy: 69,
        mirrored: true,
        palette: LIEN_HOAN_LOP_FEMALE_PALETTE,
        rows: [
          '....OOOOOOOOOO',
          '...ODDDDDDDDDD',
          '...ONNNNNNNNND',
          '..OONHNKNHNKNH',
          '..ONNHNKNHNKNH',
          '..ONDHNKNHNKNH',
          '.OONDHNKNHNKNH',
          '.ONDHNKDNHNKNH',
          '.ONDHNKDNHNKND',
          '.ODDHNKDNHNKND',
          '.ONDHNKDNHNKND',
          '.ODDDDKDDDDKDD',
          '..OOOOOOOOOOOO',
        ],
      },
    ],
    frontSit: [
      {
        ox: 34,
        oy: 69,
        mirrored: true,
        palette: LIEN_HOAN_LOP_FEMALE_PALETTE,
        rows: [
          '....OOOOOOOOOO',
          '...ODDDDDDDDDD',
          '...ONNNNNNNNND',
          '..OONHNKNHNKNH',
          '.OONDHNKNHNKNH',
          '.ODDHNKDNHNKND',
          '.ONDHNKDNHNKND',
          '.ODDDDKDDDDKDD',
          '..OOOOOOOOOOOO',
        ],
      },
    ],
    backSit: [
      {
        ox: 34,
        oy: 69,
        mirrored: true,
        palette: LIEN_HOAN_LOP_FEMALE_PALETTE,
        rows: [
          '....OOOOOOOOOO',
          '...ODDDDDDDDDD',
          '...ONNNNNNNNND',
          '..OONHNKNHNKNH',
          '.OONDHNKNHNKNH',
          '.ODDHNKDNHNKND',
          '.ONDHNKDNHNKND',
          '.ODDDDKDDDDKDD',
          '..OOOOOOOOOOOO',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // White school socks + glossy black Mary Jane shoes
      { kind: 'rect', dx: 1, dy: -8, w: 5, h: 4, color: '#FFFFFF', backColor: '#F1F5F9' },
      { kind: 'rect', dx: 1, dy: -8, w: 5, h: 1, color: '#CBD5E1', backColor: '#94A3B8' },
      { kind: 'rect', dx: 0, dy: -4, w: 7, h: 3, color: '#181A22', backColor: '#101218' },
      { kind: 'rect', dx: 1, dy: -4, w: 5, h: 1, color: '#334155', backColor: '#1E293B' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#64748B', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};

const BO_THE_DUC_MALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  W: '#FFFFFF', // Crisp white track jacket chest & side leg stripes
  F: '#F1F5F9', // Soft white fold highlight
  C: '#CBD5E1', // Zipper & jacket crease
  S: '#5EB4FC', // Sky-blue shoulder blocks, hem & cuff
  L: '#93CEFF', // Bright sky highlight
  B: '#1E4ED8', // Royal-blue athletic collar, track pants & bands
  H: '#3B6FF5', // Royal-blue pant thigh highlight
  D: '#16359E', // Deep royal-blue shadow & seam
  N: '#0E236B', // Darkest athletic crease
};

const BO_THE_DUC_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'bo_the_duc_male',
  setId: 'bo_the_duc_male',
  topId: 'bo_the_duc_male_top',
  bottomId: 'bo_the_duc_male_bottom',
  top: {
    sleeves: {
      outlineRadius: 3.7,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        // Sky-blue raglan upper sleeve -> royal-blue athletic band -> white lower sleeve -> sky-blue ribbed cuff!
        { ratio: 0.78, radius: 2.75, color: '#3B82F6' },
        {
          ratio: 0.71,
          radius: 2.8,
          color: '#FFFFFF',
          cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#5EB4FC', glintDy: -1, glintColor: '#93CEFF' },
        },
        { ratio: 0.45, radius: 2.8, color: '#1E4ED8' },
        { ratio: 0.37, radius: 2.8, color: '#5EB4FC' },
        { ratio: 0.35, radius: 1.45, color: '#93CEFF', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
    },
    front: [
      {
        // Sporty white & sky-blue zip track jacket w/ royal-blue collar rim, center zipper & left-chest crest (ox=38, oy=49, w=20)
        ox: 38,
        oy: 49,
        palette: BO_THE_DUC_MALE_PALETTE,
        rows: [
          '...OOOO......OOOO...', // y=49: royal-blue folded collar tops
          '..OBBBBOOOOOOBBBBO..', // y=50: collar rim around neck
          '..OSBBOCCCCCCOBBSO..', // y=51: sky-blue raglan shoulders + zipper collar
          '.OSSSBOWWWWWWOSSSSO.', // y=52: sky-blue shoulder panels framing white chest
          'OSSSSWWWWCCWWWWSSSSO', // y=53: centered zipper seam
          'OSSLWWWWWCWWWWWWLSSO', // y=54
          'OSSWWWWWWCCWWWBWWWSS', // y=55: tiny blue spade/shield badge on left chest (viewer's right)!
          'OOWWWWWWWCWWBBBWWWOO', // y=56: chest badge body
          'WWWWWWWWWCWWWBWWWWWW', // y=57: badge base point
          'WWWWWWWWWCWWWWWWWWWW', // y=58
          'WWWWWWWWWCWWWWWWWWWW', // y=59
          'FWWWWWWWWCWWWWWWWWWF', // y=60
          'FFWWWWWWWCWWWWWWWWFF', // y=61
          'FFWWWWWWWCWWWWWWWWFF', // y=62: subtle sporty seam
          'CCFWWWWWFCWWWWWWWFCC', // y=63
          'CFWWWWWWWCWWWWWWWWFC', // y=64
          'CCWWWWWWWCWWWWWWWWCC', // y=65
          'SSSSSSSSSCSSSSSSSSSS', // y=66: sky-blue lower hem band starts
          'LLLLLLLLLCLLLLLLLLLL', // y=67: bright hem highlight
          'SSSSSSSSSCSSSSSSSSSS', // y=68
          'BBBBBBBBBCBBBBBBBBBB', // y=69: royal-blue hem piping into overlay
        ],
      },
    ],
    back: [
      {
        // Sporty track jacket back w/ royal-blue collar/hood fold, sky-blue shoulder panels & sky-blue hem (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: BO_THE_DUC_MALE_PALETTE,
        rows: [
          '...OOOOOOO', // y=49: royal-blue folded collar back
          '..OBBBBBBB', // y=50
          '..ODDDDDDD', // y=51: collar seam
          '.OSSSSSSSS', // y=52: sky-blue back yoke
          'OSSSSLLLLL', // y=53
          'OSSSBBBBBB', // y=54: royal-blue athletic piping
          'OOWWWWWWWW', // y=55: crisp white back torso
          'WWWWWWWWWW', // y=56
          'WWWWWWWWWW', // y=57
          'WWWWWWWWWW', // y=58
          'WWWWWWWWWW', // y=59
          'FWWWWWWWWW', // y=60
          'FFWWWWWWWW', // y=61
          'FFWWWWWWWW', // y=62
          'CCFWWWWWWW', // y=63
          'CFWWWWWWWW', // y=64
          'CCWWWWWWWW', // y=65
          'SSSSSSSSSS', // y=66: sky-blue lower hem
          'LLLLLLLLLL', // y=67
          'SSSSSSSSSS', // y=68
          'BBBBBBBBBB', // y=69
        ],
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        ox: 37,
        oy: 70,
        mirrored: true,
        palette: BO_THE_DUC_MALE_PALETTE,
        rows: [
          'OSSSSSSSSSC', // y=70: sky-blue jacket hem w/ center zipper
          '.ODDDDDDDDC', // y=71: crisp athletic waistband shadow
          '..OOOOOOOOO', // y=72: hem bottom outline
        ],
      },
    ],
    frontSit: [
      {
        ox: 37,
        oy: 70,
        mirrored: true,
        palette: BO_THE_DUC_MALE_PALETTE,
        rows: [
          'OSSSSSSSSSC',
          '.ODDDDDDDDC',
          '..OOOOOOOOO',
        ],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 70,
        mirrored: true,
        palette: BO_THE_DUC_MALE_PALETTE,
        rows: [
          'OSSSSSSSSSS',
          '.ODDDDDDDDD',
          '..OOOOOOOOO',
        ],
      },
    ],
    backSit: [
      {
        ox: 37,
        oy: 70,
        mirrored: true,
        palette: BO_THE_DUC_MALE_PALETTE,
        rows: [
          'OSSSSSSSSSS',
          '.ODDDDDDDDD',
          '..OOOOOOOOO',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#1E4ED8',
    shadeColor: '#16359E',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [
      {
        // Full-length royal-blue track pants w/ crisp white vertical outer stripes down both legs (ox=37, oy=71, w=22 mirrored => y=71..90)
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: BO_THE_DUC_MALE_PALETTE,
        rows: [
          'ONDDDDDDDDN', // y=71: track waistband
          'OWBBBBBBBBD', // y=72: outer white stripe down outer leg only!
          'OWBBHHBBBBD', // y=73: thigh highlight
          'OWDBHHBBBBD', // y=74: pocket line
          'OWBBBBBBBBD', // y=75
          'OWBBHHBBBBO', // y=76
          '.OWBHHBBDO.', // y=77: pant legs separate cleanly at x=47..48 (9px per leg)
          '.OWBHHBBDO.', // y=78
          '.OWBBBHBDO.', // y=79
          '.OWBBBBDBO.', // y=80
          '.OWBHHBBDO.', // y=81
          '.OWBHHBBDO.', // y=82
          '.OWBBBBBDO.', // y=83
          '.OWBBBBBDO.', // y=84
          '.OWBHHBBDO.', // y=85
          '.OWBBBBDBO.', // y=86
          '.OWBBBBDBO.', // y=87
          '.OWDDDDDDO.', // y=88: lower cuff shading
          '.ONNNNNNNO.', // y=89: track hem cuff
          '..OOOOOOO..', // y=90: crisp pant hem right above white/blue sneakers!
        ],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: BO_THE_DUC_MALE_PALETTE,
        rows: [
          'ONDDDDDDDDD', // y=71
          'OWBBBBBBBBD', // y=72
          'OWBDDDDDBBD', // y=73
          'OWBBBBBBBBD', // y=74
          'OWBBBBBBBBD', // y=75
          'OWBBHHBBBBD', // y=76
          '.OWBHHBBDO.', // y=77
          '.OWBBBBDBO.', // y=78
          '.OWBBBBDBO.', // y=79
          '.OWBBBBBDO.', // y=80
          '.OWBHHBBDO.', // y=81
          '.OWBHHBBDO.', // y=82
          '.OWBBBBBDO.', // y=83
          '.OWBBBBBDO.', // y=84
          '.OWBHHBBDO.', // y=85
          '.OWBBBBDBO.', // y=86
          '.OWBBBBDBO.', // y=87
          '.OWDDDDDDO.', // y=88
          '.ONNNNNNNO.', // y=89
          '..OOOOOOO..', // y=90
        ],
      },
    ],
    frontSit: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: BO_THE_DUC_MALE_PALETTE,
        rows: [
          'ONDDDDDDDDN',
          'OWBBHHBBBBD',
          'OWDBHHBBBBD',
          'OWBBBBBBBBD',
          '.OWBHHBBDO.',
          '.OWBBBBDBO.',
          '.OWDDDDDDO.',
          '.ONNNNNNNO.',
          '..OOOOOOO..',
        ],
      },
    ],
    backSit: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: BO_THE_DUC_MALE_PALETTE,
        rows: [
          'ONDDDDDDDDD',
          'OWBDDDDDBBD',
          'OWBBBBBBBBD',
          'OWBBHHBBBBD',
          '.OWBHHBBDO.',
          '.OWBBBBDBO.',
          '.OWDDDDDDO.',
          '.ONNNNNNNO.',
          '..OOOOOOO..',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // White & royal-blue sporty sneakers starting at dy=-6 so they sit flush under the y=90 track pant hem
      { kind: 'rect', dx: 1, dy: -6, w: 5, h: 1, color: '#FFFFFF', backColor: '#CBD5E1' },
      { kind: 'rect', dx: 0, dy: -5, w: 7, h: 4, color: '#FFFFFF', backColor: '#E2E8F0' },
      { kind: 'rect', dx: 1, dy: -4, w: 5, h: 1, color: '#1E4ED8', backColor: '#16359E' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#5EB4FC', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -2, w: 7, h: 1, color: '#CBD5E1', backColor: '#94A3B8' },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};

const HOODIE_RONG_DEN_MALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  K: '#16171D', // Deep true matte-black oversized hoodie base
  H: '#2A2D38', // Soft matte-black drape fold highlight
  M: '#1F212A', // Subtle shoulder/hood midtone
  S: '#0E0F14', // Deep hoodie crease & ribbed cuff/hem
  D: '#090A0D', // Deepest hood & kangaroo pocket shadow
  Z: '#4B5260', // Subtle metallic dark-gunmetal zipper teeth
  G: '#333744', // Zipper tape trim
  P: '#121318', // True jet-black wide baggy pants base ("đen chuẩn")
  L: '#1E2028', // Subtle matte black pant crease highlight
  N: '#0A0B0E', // Deep true-black pant seam & cuff shadow
};

const HOODIE_RONG_DEN_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'hoodie_rong_den_male',
  setId: 'hoodie_rong_den_male',
  topId: 'hoodie_rong_den_male_top',
  bottomId: 'hoodie_rong_den_male_bottom',
  top: {
    skipSideOutline: true,
    sleeves: {
      outlineRadius: 4.35,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        { ratio: 0.78, radius: 3.35, color: '#0E0F14' },
        {
          ratio: 0.7,
          radius: 3.45,
          color: '#16171D',
          cuffRect: { dx: -1, dy: 0, w: 4, h: 1, color: '#0E0F14', glintDy: -1, glintColor: '#2A2D38' },
        },
        { ratio: 0.63, radius: 1.85, color: '#242731', offsetX: -0.35, endOffsetX: -0.15, offsetY: -0.5 },
      ],
    },
    front: [
      {
        // Wide boxy oversized true-black zip hoodie (ox=36, oy=48, w=24 mirrored => x=36..59, 4px wider than base body!)
        ox: 36,
        oy: 48,
        mirrored: true,
        palette: HOODIE_RONG_DEN_MALE_PALETTE,
        rows: [
          '....OOOO....', // y=48: chunky layered hood cowl around neck
          '...OHKKDO...', // y=49: thick draped collar folds
          '..OOHKKHDO..', // y=50: roomy cowl neck
          '..OMKKKKDDOO', // y=51: hood neckline meets zipper collar
          '.OOHKKKKDGKZ', // y=52: drop-shoulder wide frame + metallic zip top
          'OOHMKKKKKKGZ', // y=53: wide 24px oversized shoulders
          'OMMMKKKKKKGZ', // y=54: drop shoulder drape
          'OKKKKKKKKKGZ', // y=55
          'OKHKKKKKKKGZ', // y=56: relaxed chest volume highlight
          'OKKKKKKKKKGZ', // y=57
          'OKKKKKKKKKGS', // y=58: wide boxy side seam starts
          'OKKKKKMKKKGZ', // y=59
          'SKKKKKKKKKGZ', // y=60
          'SKKKDDDDDDGZ', // y=61: kangaroo pocket top welt
          'SKKDDKKKKKGZ', // y=62: spacious slanted front pockets
          'SKKDKHMKKKGZ', // y=63: pocket drape fold
          'SKKDKMKKKKGZ', // y=64
          'SSKDKKKKKKGS', // y=65: pocket base stitch
          'SSSDDDDDDDGS', // y=66
          'SSSSSSSSSSGZ', // y=67: wide boxy ribbed hem band
          'SDDDDDDDDDGZ', // y=68
          'SSSSSSSSSSGS', // y=69: leads flush into wide overlay hem
        ],
      },
    ],
    back: [
      {
        // Wide boxy true-black hoodie back torso (ox=36, oy=49, w=24 mirrored)
        ox: 36,
        oy: 49,
        mirrored: true,
        palette: HOODIE_RONG_DEN_MALE_PALETTE,
        rows: [
          '...OOOOOOOOO', // y=49
          '..OMMMMMMMMM', // y=50
          '.OHKKKKKKKKK', // y=51
          '.OMKKKKKKKKK', // y=52
          'OOMKKKKKKKKK', // y=53: wide 24px oversized shoulders
          'OHKKKKKKKKKK', // y=54
          'OKKKKKKKKKKK', // y=55
          'OKKKKKKKKKKK', // y=56
          'OKKKKKKKKKKK', // y=57
          'OKKKKKKKKKKK', // y=58
          'OKKKKKKKKKKK', // y=59
          'SKKKKKKKKKKK', // y=60
          'SKKDDDMMMMKK', // y=61: soft back drape fold below big hood
          'SKKKKKKKKKKK', // y=62
          'SSKKKMMKKKKK', // y=63
          'SSKKKKKKKKKK', // y=64
          'SSSKKKKKKKKS', // y=65
          'SSSDDDDDDDDS', // y=66
          'SSSSSSSSSSSS', // y=67: wide boxy ribbed waistband
          'SDDDDDDDDDDD', // y=68
          'SSSSSSSSSSSS', // y=69
        ],
      },
      {
        // Big, voluminous, wide 3D draped hoodie hood resting heavily across back & shoulders (ox=33, oy=48, w=30 mirrored => x=33..62!)
        ox: 33,
        oy: 48,
        mirrored: true,
        palette: HOODIE_RONG_DEN_MALE_PALETTE,
        rows: [
          '....OOOOOOOOOOO', // y=48: top hood crest behind head
          '...OHHHHHHHHHHD', // y=49: puffy hood fold peeking at sides of neck
          '..OOHKKKKKKKKKD', // y=50: broad hood drapes across shoulders
          '..OMKKKKKKKKKKD', // y=51
          '.OOHKKKMHHKKKKD', // y=52: wide 28px rounded puffy hood body
          '.OHKKKKHHHKKKKS', // y=53: soft 3D cloth volume highlights
          '.OKKKKKKKKKKKKS', // y=54
          '.ODKKKKKKKKKKDS', // y=55: hood outer fold curves
          '..ODKKKMMMKKKDS', // y=56
          '..ODKKKKKKKKKDD', // y=57: heavy cozy lower hood fold
          '...ODDDDDDDDDDD', // y=58: deep under-hood crease shadow
          '....OODDDDDDDDD', // y=59: thick rounded lower hood lip
          '.....OOOOOOOOOO', // y=60: crisp deep rounded hood contour resting on back!
        ],
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        // Wide boxy non-pinched ribbed hoodie hem (ox=36, oy=70, w=24 mirrored => x=36..59)
        ox: 36,
        oy: 70,
        mirrored: true,
        palette: HOODIE_RONG_DEN_MALE_PALETTE,
        rows: [
          'OSSSSSSSSSGZ', // y=70: full 24px boxy ribbed hem + zipper
          'ODDDDDDDDDGZ', // y=71: relaxed deep shadow hem (no inward taper!)
          '.OOOOOOOOOO.', // y=72: crisp wide boxy hem edge
        ],
      },
    ],
    frontSit: [
      {
        ox: 36,
        oy: 70,
        mirrored: true,
        palette: HOODIE_RONG_DEN_MALE_PALETTE,
        rows: [
          'OSSSSSSSSSGZ',
          'ODDDDDDDDDGZ',
          '.OOOOOOOOOO.',
        ],
      },
    ],
    back: [
      {
        ox: 36,
        oy: 70,
        mirrored: true,
        palette: HOODIE_RONG_DEN_MALE_PALETTE,
        rows: [
          'OSSSSSSSSSSS',
          'ODDDDDDDDDDD',
          '.OOOOOOOOOO.',
        ],
      },
    ],
    backSit: [
      {
        ox: 36,
        oy: 70,
        mirrored: true,
        palette: HOODIE_RONG_DEN_MALE_PALETTE,
        rows: [
          'OSSSSSSSSSSS',
          'ODDDDDDDDDDD',
          '.OOOOOOOOOO.',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#121318',
    shadeColor: '#0A0B0E',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [
      {
        // True jet-black wide baggy streetwear cargo pants ("đen chuẩn") (ox=36, oy=71, w=24 mirrored => y=71..90)
        ox: 36,
        oy: 71,
        mirrored: true,
        palette: HOODIE_RONG_DEN_MALE_PALETTE,
        rows: [
          'ONNNNNNNNNNG', // y=71: true-black waistband
          'OPPPPPPPPPPN', // y=72
          'OPPLLPPPPPPN', // y=73: subtle matte-black thigh crease + pocket
          'OPNLLPPPPPPN', // y=74
          'OPPPPPPPPPPN', // y=75
          'OPPLLPPPPPPN', // y=76: wide baggy upper drape
          '.ONLLPPPPNO.', // y=77: wide pant legs separate cleanly (10px wide per leg!)
          '.OPPLLPPPPO.', // y=78: integrated subtle cargo pocket line
          '.OPNLLPPPPO.', // y=79
          '.OPPPPPPPPO.', // y=80
          '.OPPLLPPPPO.', // y=81: subtle knee fold highlight
          '.OPPLLPPPPO.', // y=82
          '.OPPPPPNPPO.', // y=83: knee dart seam
          '.OPPPPPPPPO.', // y=84
          '.OPPLLPPPPO.', // y=85
          '.OPPPPNPPPO.', // y=86
          '.OPPPPNPPPO.', // y=87
          '.OPNNNNNNNO.', // y=88: baggy trouser stack fold
          '.ONNNNNNNNO.', // y=89: straight wide cuff
          '..OOOOOOOO..', // y=90: crisp wide hem above black street sneakers
        ],
      },
    ],
    back: [
      {
        ox: 36,
        oy: 71,
        mirrored: true,
        palette: HOODIE_RONG_DEN_MALE_PALETTE,
        rows: [
          'ONNNNNNNNNNN', // y=71
          'OPPPPPPPPPPN', // y=72
          'OPPNNNNNNPPN', // y=73: wide twin rear pockets
          'OPPNLLLLNPPN', // y=74
          'OPPNNNNNNPPN', // y=75
          'OPPPPPPPPPPN', // y=76
          '.OPPLLPPPPO.', // y=77
          '.OPPPPNPPPO.', // y=78
          '.OPPPPNPPPO.', // y=79
          '.OPPPPPPPPO.', // y=80
          '.OPPLLPPPPO.', // y=81
          '.OPPLLPPPPO.', // y=82
          '.OPPPPPPPPO.', // y=83
          '.OPPPPPPPPO.', // y=84
          '.OPPLLPPPPO.', // y=85
          '.OPPPPNPPPO.', // y=86
          '.OPPPPNPPPO.', // y=87
          '.OPNNNNNNNO.', // y=88
          '.ONNNNNNNNO.', // y=89
          '..OOOOOOOO..', // y=90
        ],
      },
    ],
    frontSit: [
      {
        ox: 36,
        oy: 71,
        mirrored: true,
        palette: HOODIE_RONG_DEN_MALE_PALETTE,
        rows: [
          'ONNNNNNNNNNG',
          'OPPLLPPPPPPN',
          'OPNLLPPPPPPN',
          'OPPPPPPPPPPN',
          '.OPPLLPPPPO.',
          '.OPPPPNPPPO.',
          '.OPNNNNNNNO.',
          '.ONNNNNNNNO.',
          '..OOOOOOOO..',
        ],
      },
    ],
    backSit: [
      {
        ox: 36,
        oy: 71,
        mirrored: true,
        palette: HOODIE_RONG_DEN_MALE_PALETTE,
        rows: [
          'ONNNNNNNNNNN',
          'OPPNNNNNNPPN',
          'OPPNNNNNNPPN',
          'OPPPPPPPPPPN',
          '.OPPLLPPPPO.',
          '.OPPPPNPPPO.',
          '.OPNNNNNNNO.',
          '.ONNNNNNNNO.',
          '..OOOOOOOO..',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // True jet-black street sneakers with crisp contrast midsole line starting at dy=-6 under y=90 hem
      { kind: 'rect', dx: 1, dy: -6, w: 5, h: 1, color: '#16171D', backColor: '#0A0B0E' },
      { kind: 'rect', dx: 0, dy: -5, w: 7, h: 4, color: '#121318', backColor: '#0A0B0E' },
      { kind: 'rect', dx: 1, dy: -4, w: 5, h: 1, color: '#282B36', backColor: '#16171D' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#4B5260', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -2, w: 7, h: 1, color: '#D1D5DB', backColor: '#64748B' },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};

const TONG_DAI_MALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  W: '#FFFFFF', // Crisp white dress shirt & pocket square tip
  F: '#E8EEF5', // Soft dress shirt collar fold
  C: '#CBD5E1', // Silver belt buckle & cuff trim
  G: '#64748B', // Steel buckle frame & chest badge accent
  H: '#444957', // Charcoal suit wool highlight (lapels, shoulders, trouser crease)
  S: '#2B2F3A', // Tailored dark charcoal-black suit base
  M: '#20232C', // Suit wool shadow, necktie blade & jacket fold
  D: '#15171E', // Deep lapel crease, belt, pocket welt & trouser seam
  T: '#353B4B', // Necktie knot highlight
};

const TONG_DAI_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'tong_dai_male',
  setId: 'tong_dai_male',
  topId: 'tong_dai_male_top',
  bottomId: 'tong_dai_male_bottom',
  top: {
    sleeves: {
      outlineRadius: 3.7,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        // Longest ratio first: crisp white dress shirt cuff peeking beneath dark tailored jacket sleeves
        {
          ratio: 0.78,
          radius: 2.75,
          color: '#FFFFFF',
          cuffRect: { dx: -1, dy: -1, w: 3, h: 1, color: '#CBD5E1' },
        },
        { ratio: 0.71, radius: 2.8, color: '#20232C' },
        { ratio: 0.69, radius: 2.8, color: '#2B2F3A' },
        { ratio: 0.65, radius: 1.4, color: '#444957', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
    },
    front: [
      {
        // Tailored dark charcoal-black 2-piece suit w/ notched lapels, white shirt V, necktie, left chest pocket square & silver belt buckle (ox=38, oy=49, w=20)
        ox: 38,
        oy: 49,
        palette: TONG_DAI_MALE_PALETTE,
        rows: [
          '...OOOO......OOOO...', // y=49: suit collar tops
          '..OSHWWOO..OOWWHSO..', // y=50: crisp shirt collar + suit shoulders
          '.OSHWWWFFOOFFWWWHSO.', // y=51: shirt collar folds around neck
          'OSHHWWWWSTTSWWWWHHSO', // y=52: notched lapels + tie knot top
          'SHHHSWWWDMMSWWWSHHHS', // y=53: lapel notch dip + tie knot base
          'SHHHSSWWDMMDWWSSHHHS', // y=54: structured notched lapels
          'SSSSSSWWDMMDWWSSSSSS', // y=55
          'SSSMSSSWDMMDWSSSGWSS', // y=56: left chest pocket square (viewer's right)
          'SSSSMSSWDMMDWSSMDSSS', // y=57: lapel narrows cleanly
          'SSSSHSSSDMMDSSSHSSSS', // y=58: lapels close over tie tip
          'SSSSSHSSDMMDSSHSSSSS', // y=59
          'SSSSSSHSDMMDSHSSSSSS', // y=60: tie tip meets blazer closure
          'MMMMMSSSDDDDSSSMMMMM', // y=61: suit front button placket
          'MMMMSSSSDGGDSSSSMMMM', // y=62: metallic charcoal suit button
          'MMMMSSSSSDDSSSSSMMMM', // y=63
          'MMMMSSSSSSSSSSSSMMMM', // y=64
          'MMMSSSSSSSSSSSSSSMMM', // y=65
          'MMDDDDSSSMMSSSDDDDMM', // y=66: twin tailored hip flap pockets
          'MMHHHSSSSDDSSSSHHHMM', // y=67: pocket flap highlight + bottom V cutaway
          'MMMMMSSSSWWSSSSMMMMM', // y=68: crisp white shirt V peek at waist
          'MMMMMMSSDCCDSSMMMMMM', // y=69: silver metallic belt buckle centered at waist
          'MMMMMMMMDDDDMMMMMMMM', // y=70
        ],
      },
    ],
    back: [
      {
        // Tailored charcoal suit jacket back w/ collar fold, center back seam & vent slit (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: TONG_DAI_MALE_PALETTE,
        rows: [
          '...OOOOOOO', // y=49: back suit collar top
          '..OSHHHHHH', // y=50: rolled collar highlight
          '.OSHDDDDDD', // y=51: collar underside crease
          'OSHHSSSSSM', // y=52: structured shoulder yoke
          'SHHHSSSSSM', // y=53
          'SHHSSSSSSM', // y=54
          'SSSSSSSSSM', // y=55
          'SSSSSSSSSM', // y=56
          'SSSSSSSSSM', // y=57
          'SSSSSSSSSM', // y=58
          'MSSSSSSSSM', // y=59
          'MSSSSSSSSM', // y=60
          'MSSSSSSSSM', // y=61
          'MSSSSSSSSM', // y=62
          'MMSSSSSSSM', // y=63
          'MMSSSSSSSM', // y=64
          'MMSSSSSSSM', // y=65
          'MMSSSSSSSM', // y=66
          'MMSSSSSSSD', // y=67: back vent seam
          'MMSSSSSSMD', // y=68
          'MMMSSSSSSD', // y=69: crisp center vent opening
          'MMMMMMMMMD', // y=70
        ],
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        // Suit jacket front hem cutaway notch exposing trousers center cleanly (ox=37, oy=70, w=22)
        ox: 37,
        oy: 70,
        palette: TONG_DAI_MALE_PALETTE,
        rows: [
          'OMMMMMMMDDDDMMMMMMMMMO',
          '.OSSSSSSSDDSSSSSSSSSO.',
          '..OOOOOOO..OOOOOOOOO..',
        ],
      },
    ],
    frontSit: [
      {
        ox: 37,
        oy: 70,
        palette: TONG_DAI_MALE_PALETTE,
        rows: [
          'OMMMMMMMDDDDMMMMMMMMMO',
          '.OSSSSSSSDDSSSSSSSSSO.',
          '..OOOOOOO..OOOOOOOOO..',
        ],
      },
    ],
    back: [
      {
        // Suit jacket back hem w/ crisp center back vent slit (ox=37, oy=70, w=22)
        ox: 37,
        oy: 70,
        palette: TONG_DAI_MALE_PALETTE,
        rows: [
          'OMMMMMMMMDDMMMMMMMMMMO',
          '.OSSSSSSSDDSSSSSSSSSO.',
          '..OOOOOOOO.OOOOOOOOO..',
        ],
      },
    ],
    backSit: [
      {
        ox: 37,
        oy: 70,
        palette: TONG_DAI_MALE_PALETTE,
        rows: [
          'OMMMMMMMMDDMMMMMMMMMMO',
          '.OSSSSSSSDDSSSSSSSSSO.',
          '..OOOOOOOO.OOOOOOOOO..',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#2B2F3A',
    shadeColor: '#15171E',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [
      {
        // Tailored dark charcoal-black suit trousers w/ pressed vertical leg crease (ox=37, oy=71, w=22 mirrored => y=71..90)
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: TONG_DAI_MALE_PALETTE,
        rows: [
          'ODDDDDDDCCD', // y=71: waistband + buckle lower rim
          'OSSSSSSSSSD', // y=72
          'OMSSHHSSSSD', // y=73: side pocket slant + pressed crease highlight
          'ODSSHHSSSSD', // y=74
          'OSSSSSSSSSD', // y=75
          'OMSSHHSSSSD', // y=76
          '.OSSHHSSSO.', // y=77: tailored trouser legs separate cleanly
          '.OSSHHSSSO.', // y=78
          '.OSSHHSSSO.', // y=79
          '.OSSSSSSSO.', // y=80
          '.OSSHHSSSO.', // y=81: vertical trouser crease
          '.OSSHHSSSO.', // y=82
          '.OMSHHSSMO.', // y=83
          '.OSSSSSSSO.', // y=84
          '.OSSHHSSSO.', // y=85
          '.OSSSSSSSO.', // y=86
          '.OMSSSSSMO.', // y=87
          '.OMMMMMMMO.', // y=88
          '.ODDDDDDDO.', // y=89: crisp tailored hem cuff
          '..OOOOOOO..', // y=90
        ],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: TONG_DAI_MALE_PALETTE,
        rows: [
          'ODDDDDDDDDD',
          'OSSSSSSSSSD',
          'OSDDDDDDSSD', // y=73: twin rear welt pockets
          'OSSHHHHHSSD',
          'OSSSSSSSSSD',
          'OSSSSSSSSSD',
          '.OSSHHSSSO.',
          '.OSSHHSSSO.',
          '.OSSHHSSSO.',
          '.OSSSSSSSO.',
          '.OSSHHSSSO.',
          '.OSSSSSSSO.',
          '.OSSSSSSSO.',
          '.OSSSSSSSO.',
          '.OSSHHSSSO.',
          '.OSSSSSSSO.',
          '.OMSSSSSMO.',
          '.OMMMMMMMO.',
          '.ODDDDDDDO.',
          '..OOOOOOO..',
        ],
      },
    ],
    frontSit: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: TONG_DAI_MALE_PALETTE,
        rows: [
          'ODDDDDDDCCD',
          'OMSSHHSSSSD',
          'ODSSHHSSSSD',
          'OSSSSSSSSSD',
          '.OSSHHSSSO.',
          '.OMSHHSSMO.',
          '.OMMMMMMMO.',
          '.ODDDDDDDO.',
          '..OOOOOOO..',
        ],
      },
    ],
    backSit: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: TONG_DAI_MALE_PALETTE,
        rows: [
          'ODDDDDDDDDD',
          'OSDDDDDDSSD',
          'OSSSSSSSSSD',
          'OSSSSSSSSSD',
          '.OSSHHSSSO.',
          '.OSSSSSSSO.',
          '.OMMMMMMMO.',
          '.ODDDDDDDO.',
          '..OOOOOOO..',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // Dark tailored dress socks for sit pose (hidden under y=90 trousers when standing) + polished black Oxford shoes
      { kind: 'rect', dx: 1, dy: -13, w: 5, h: 7, color: '#20232C', backColor: '#15171E' },
      { kind: 'rect', dx: 1, dy: -6, w: 5, h: 1, color: '#20232C', backColor: '#15171E' },
      { kind: 'rect', dx: 0, dy: -5, w: 7, h: 4, color: '#1B1E26', backColor: '#12141A' },
      { kind: 'rect', dx: 1, dy: -4, w: 5, h: 1, color: '#353B4B', backColor: '#20232C' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#444957', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -2, w: 7, h: 1, color: '#15171E', backColor: '#0D0E12' },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};

const HOC_VIEN_AO_MALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  W: '#FFFFFF', // Pure white crisp dress shirt
  F: '#F1F5F9', // Soft shirt fold
  C: '#CBD5E1', // Shirt shade & cuff
  L: '#94A6C2', // Refined shirt collar underside seam
  H: '#444957', // Dark charcoal waistcoat highlight
  V: '#2C303B', // Waistcoat & trousers core charcoal
  M: '#1E2129', // Waistcoat lower fold & trouser shade
  D: '#13151B', // Deep vest lapel, tie & welt pocket crease
  G: '#FACC15', // Gleaming gold waistcoat buttons & watch chain highlight
  Y: '#D97706', // Warm amber-gold watch chain shadow & chest crest accent
};

const HOC_VIEN_AO_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'hoc_vien_ao_male',
  setId: 'hoc_vien_ao_male',
  topId: 'hoc_vien_ao_male_top',
  bottomId: 'hoc_vien_ao_male_bottom',
  top: {
    sleeves: {
      outlineRadius: 3.7,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        // Crisp white long dress-shirt sleeves
        {
          ratio: 0.78,
          radius: 2.75,
          color: '#CBD5E1',
          cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#94A6C2', glintDy: -1, glintColor: '#FFFFFF' },
        },
        { ratio: 0.69, radius: 2.8, color: '#F1F5F9' },
        { ratio: 0.65, radius: 1.45, color: '#FFFFFF', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
    },
    front: [
      {
        // Crisp white dress shirt w/ dark charcoal sleeveless waistcoat, necktie, twin gold buttons & curved gold pocket-watch chain (ox=38, oy=49, w=20)
        ox: 38,
        oy: 49,
        palette: HOC_VIEN_AO_MALE_PALETTE,
        rows: [
          '...OOOO......OOOO...', // y=49: crisp white collar tops
          '..OWWWLO....OLWWWO..', // y=50: pointed dress collar wings
          '.OWWWWFLOOOOOLWWWWF.', // y=51: shirt collar folds around neck
          'WFHVDWWWWDDWWWWVDHFW', // y=52: white armholes + vest shoulders + dark tie knot
          'WFHVVDWWWDMWWWDVVHFW', // y=53: tie blade inside white shirt V
          'FCHVVDWWWDMDWWVDVHCF', // y=54
          'FDVVVVDWWDMDWWDVVVVF', // y=55: tailored vest V narrows
          'ODVVVVVDWDMDWDVVVVVO', // y=56
          'OHVVVVVVDMMMDVVVVVHO', // y=57: waistcoat closes cleanly over tie
          'OVVVVVVVDDDDDVVYVVVO', // y=58: subtle amber crest glint on upper right chest
          'OVVVVVVVVDMDVVVVVVVO', // y=59
          'OVVVVVVVDDGDDVVVVVVO', // y=60: top gleaming gold waistcoat button
          'OVVVVVVVVDDMDVVVVVVO', // y=61
          'OMVVVVVVVDMDVVVVVVMO', // y=62
          'OMVVDDDDVDMDVVVVVVMO', // y=63: lower-left welt pocket
          'OMVVVVVVVDGDVVVVGVMO', // y=64: 2nd gleaming gold button + watch chain clasp
          'OMMMMMMVDMGVVVGYVVMO', // y=65: draping gold pocket-watch chain
          'OMMMMMMVDMVGYGYVVVMO', // y=66: curved golden chain U-arc across right hip
          'OMMMMMMMVDMDVVVVMMMO', // y=67
          'OMMMMMMMMDMDMMMMMMMO', // y=68
          'OMMMMMMMDWWDMMMMMMMO', // y=69: waistcoat bottom V-notch revealing white shirt
          'OMMMMMMMWWWWMMMMMMMO', // y=70
        ],
      },
    ],
    back: [
      {
        // White dress collar & outer shirt armholes flanking dark charcoal waistcoat back (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: HOC_VIEN_AO_MALE_PALETTE,
        rows: [
          '...OOOOOOO', // y=49: white back collar
          '..OWWWWWWW', // y=50
          '.FOWLLLLLL', // y=51: subtle collar underside seam
          'WFOVVVVVVM', // y=52: white shoulder edge + dark vest back
          'WFOVVVVVVM', // y=53
          'FCOWVVVVVM', // y=54
          'FDOVVVVVVM', // y=55
          'ODVVVVVVVM', // y=56
          'OHVVVVVVVM', // y=57
          'OVVVVVVVVM', // y=58
          'OVVVVVVVVM', // y=59
          'OVVVVVVVVM', // y=60
          'OVVVVVVVVM', // y=61
          'OMVVVVVVVM', // y=62
          'OMVVVVVVVM', // y=63
          'OMMMMMMMMD', // y=64: subtle vest back cinch seam
          'OMVVVVVVVM', // y=65
          'OMMMMMMMVM', // y=66
          'OMMMMMMMVM', // y=67
          'OMMMMMMMMD', // y=68
          'OWFMMMMMMD', // y=69: crisp white shirt corner & center peek
          'OWWFMMMMMW', // y=70
        ],
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        // Pointed waistcoat front hem w/ inverted-V notch exposing white shirt center (ox=37, oy=70, w=22)
        ox: 37,
        oy: 70,
        palette: HOC_VIEN_AO_MALE_PALETTE,
        rows: [
          'OOMMMMMMWWWWWWMMMMMMOO',
          '.OOMMMMMMWWWWMMMMMMOO.',
          '...OOOOOO....OOOOOO...',
        ],
      },
    ],
    frontSit: [
      {
        ox: 37,
        oy: 70,
        palette: HOC_VIEN_AO_MALE_PALETTE,
        rows: [
          'OOMMMMMMWWWWWWMMMMMMOO',
          '.OOMMMMMMWWWWMMMMMMOO.',
          '...OOOOOO....OOOOOO...',
        ],
      },
    ],
    back: [
      {
        // Waistcoat back hem w/ crisp white shirt corners peeking beneath (ox=37, oy=70, w=22)
        ox: 37,
        oy: 70,
        palette: HOC_VIEN_AO_MALE_PALETTE,
        rows: [
          'OOWWFMMMMMWWMMMMMFWWOO',
          '.OOWWFMMMMMMMMMMFWWOO.',
          '...OOOOOOOOOOOOOOOO...',
        ],
      },
    ],
    backSit: [
      {
        ox: 37,
        oy: 70,
        palette: HOC_VIEN_AO_MALE_PALETTE,
        rows: [
          'OOWWFMMMMMWWMMMMMFWWOO',
          '.OOWWFMMMMMMMMMMFWWOO.',
          '...OOOOOOOOOOOOOOOO...',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#2C303B',
    shadeColor: '#13151B',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [
      {
        // Tailored dark charcoal-black academy slacks (ox=37, oy=71, w=22 mirrored => y=71..90)
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: HOC_VIEN_AO_MALE_PALETTE,
        rows: [
          'ODDDDDDDDDD', // y=71: waistband
          'OVVVVVVVVVD', // y=72
          'OMVVHHVVVVD', // y=73: side pocket slant & crisp crease highlight
          'ODVVHHVVVVD', // y=74
          'OVVVVVVVVVD', // y=75
          'OMVVHHVVVVD', // y=76
          '.OVVHHVVVO.', // y=77
          '.OVVHHVVVO.', // y=78
          '.OVVHHVVVO.', // y=79
          '.OVVVVVVVO.', // y=80
          '.OVVHHVVVO.', // y=81
          '.OVVHHVVVO.', // y=82
          '.OMVHHVVMO.', // y=83
          '.OVVVVVVVO.', // y=84
          '.OVVHHVVVO.', // y=85
          '.OVVVVVVVO.', // y=86
          '.OMVVVVVMO.', // y=87
          '.OMMMMMMMO.', // y=88
          '.ODDDDDDDO.', // y=89
          '..OOOOOOO..', // y=90
        ],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: HOC_VIEN_AO_MALE_PALETTE,
        rows: [
          'ODDDDDDDDDD',
          'OVVVVVVVVVD',
          'OVDDDDDDVVD',
          'OVVHHHHHVVD',
          'OVVVVVVVVVD',
          'OVVVVVVVVVD',
          '.OVVHHVVVO.',
          '.OVVHHVVVO.',
          '.OVVHHVVVO.',
          '.OVVVVVVVO.',
          '.OVVHHVVVO.',
          '.OVVVVVVVO.',
          '.OVVVVVVVO.',
          '.OVVVVVVVO.',
          '.OVVHHVVVO.',
          '.OVVVVVVVO.',
          '.OMVVVVVMO.',
          '.OMMMMMMMO.',
          '.ODDDDDDDO.',
          '..OOOOOOO..',
        ],
      },
    ],
    frontSit: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: HOC_VIEN_AO_MALE_PALETTE,
        rows: [
          'ODDDDDDDDDD',
          'OMVVHHVVVVD',
          'ODVVHHVVVVD',
          'OVVVVVVVVVD',
          '.OVVHHVVVO.',
          '.OMVHHVVMO.',
          '.OMMMMMMMO.',
          '.ODDDDDDDO.',
          '..OOOOOOO..',
        ],
      },
    ],
    backSit: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: HOC_VIEN_AO_MALE_PALETTE,
        rows: [
          'ODDDDDDDDDD',
          'OVDDDDDDVVD',
          'OVVVVVVVVVD',
          'OVVVVVVVVVD',
          '.OVVHHVVVO.',
          '.OVVVVVVVO.',
          '.OMMMMMMMO.',
          '.ODDDDDDDO.',
          '..OOOOOOO..',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // Dark dress socks for sit pose (hidden under y=90 trousers when standing) + polished black Oxford dress shoes
      { kind: 'rect', dx: 1, dy: -13, w: 5, h: 7, color: '#1E2129', backColor: '#13151B' },
      { kind: 'rect', dx: 1, dy: -6, w: 5, h: 1, color: '#1E2129', backColor: '#13151B' },
      { kind: 'rect', dx: 0, dy: -5, w: 7, h: 4, color: '#1B1D24', backColor: '#111318' },
      { kind: 'rect', dx: 1, dy: -4, w: 5, h: 1, color: '#383C4A', backColor: '#1E2129' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#444957', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -2, w: 7, h: 1, color: '#13151B', backColor: '#0D0E12' },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};

const HOC_VIEN_AO_FEMALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  W: '#FFFFFF', // Crisp pure-white long-sleeve blouse
  F: '#F3F6FB', // Soft blouse fold
  C: '#D6DFEE', // Sleeve cuffs & waist pleat shadow
  S: '#94A6C2', // Soft cool-slate collar line & pearl button shade
  N: '#2D3E73', // Rich indigo-navy silk bow & tartan skirt core
  H: '#526AA8', // Soft periwinkle bow highlight & medium tartan check
  I: '#A5B4D8', // Soft muted ice-blue horizontal tartan cross-line
  D: '#1D2952', // Deep navy bow shadow & tartan crease
  K: '#121B3B', // Deepest knife-pleat fold crease
  P: '#CBD5E1', // Tiny silver-pearl bow pin & light plaid grid highlight
  B: '#C28554', // Cute back-shoulder caramel bear crest
  T: '#7A4824', // Bear crest dark eye & outline accent
  M: '#FCE8D2', // Bear crest tiny snout highlight
};

const HOC_VIEN_AO_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'hoc_vien_ao_female',
  setId: 'hoc_vien_ao_female',
  topId: 'hoc_vien_ao_female_top',
  bottomId: 'hoc_vien_ao_female_bottom',
  top: {
    sleeves: {
      outlineRadius: 3.75,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        // Crisp white slightly-billowed long blouse sleeves w/ neat button cuffs
        {
          ratio: 0.78,
          radius: 2.7,
          color: '#D6DFEE',
          cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#94A6C2', glintDy: -1, glintColor: '#FFFFFF' },
        },
        { ratio: 0.69, radius: 2.9, color: '#F3F6FB' },
        { ratio: 0.64, radius: 1.5, color: '#FFFFFF', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
    },
    front: [
      {
        // White dress-collar blouse w/ lush indigo-navy silk bow, silver pin & pearl buttons (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: HOC_VIEN_AO_FEMALE_PALETTE,
        rows: [
          '..OOOO....', // y=49: rounded crisp white collar top
          '..OWWSO...', // y=50: soft collar fold
          '.FOWWWWS..', // y=51: pointed/rounded collar wings + throat open
          'FFWWWSWSDN', // y=52: navy bow upper knot
          'WWWWSDHNDP', // y=53: navy silk bow wings + tiny silver pearl pin!
          'WWWWDNHDNW', // y=54: plump bow loops + pearl pin center highlight
          'WWWWWWDDND', // y=55: pinched knot base
          'WWWWWWSDNW', // y=56: flowing navy ribbon tails flanking center gap
          'WWWWWWHDNW', // y=57: pleated ribbon sheen
          'FWWWWWDNWW', // y=58: soft tapered ribbon tail tips
          'FWWWWWWWWF', // y=59: crisp white blouse front
          'FWWWWWWWWS', // y=60: pearl placket button
          'FFWWWWWWWF', // y=61
          'FFWWWWWWWF', // y=62
          'FFWWWWWWWS', // y=63: pearl placket button
          'CFFWWWWFFC', // y=64: gentle waist pleats
          'CCFFWWWWFF', // y=65
          'CCFFWWWWFS', // y=66: pearl placket button
          'CCFFWWWWFF', // y=67
          'CCCFFFFFFF', // y=68: tucked neatly into tartan plaid skirt
          'CCCCCCCCCC', // y=69
        ],
      },
    ],
    back: [
      {
        // Smooth white blouse back w/ center seam & cute brown bear crest on upper-right shoulder (ox=38, oy=49, w=20 unmirrored)
        ox: 38,
        oy: 49,
        palette: HOC_VIEN_AO_FEMALE_PALETTE,
        rows: [
          '..OOOOOO....OOOOOO..', // y=49: crisp white back collar edge
          '..OWWWWWWWWWWWWWWO..', // y=50
          '.FOWWWWWWWWWWWWWWF..', // y=51: clean folded collar seam
          'FFWSSSSSSSSSSSSSSWFF', // y=52
          'WWWWWWWWWSWWWWWWWWWW', // y=53: subtle center back seam
          'WWWWWWWWWSWWBBWBBWWW', // y=54: two distinct rounded bear ears (x=50..54)
          'WWWWWWWWWSWWBTBTBWWW', // y=55: caramel bear face w/ tiny dark eyes
          'WWWWWWWWWSWWBMMMBWWW', // y=56: cute cream bear muzzle
          'WWWWWWWWWSWWTBBBTWWW', // y=57: rounded bear crest chin
          'FWWWWWWWWCWWWWWWWWWF', // y=58
          'FWWWWWWWWCWWWWWWWWWF', // y=59
          'FFWWWWWWWCWWWWWWWWFF', // y=60
          'FFWWWWWWWCWWWWWWWWFF', // y=61
          'FFWWWWWWWCWWWWWWWWFF', // y=62
          'CFFWWWWWWCWWWWWWWFFC', // y=63
          'CCFFWWWWWCWWWWWWFFCC', // y=64
          'CCFFWWWWWCWWWWWWFFCC', // y=65
          'CCFFWWWWWCWWWWWWFFCC', // y=66
          'CCCFFFFFFCFFFFFFFCCC', // y=67
          'CCCCCCCCCCCCCCCCCCCC', // y=68
          'CCCCCCCCCCCCCCCCCCCC', // y=69
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#1D2952',
    shadeColor: '#121B3B',
  },
  bottomSkirt: {
    front: [
      {
        // Soft slate-indigo & ice-periwinkle tartan plaid A-line pleated mini-skirt (ox=34, oy=69, w=28 mirrored => x=34..61)
        ox: 34,
        oy: 69,
        mirrored: true,
        palette: HOC_VIEN_AO_FEMALE_PALETTE,
        rows: [
          '....OOOOOOOOOO', // y=69: fitted skirt waistband
          '...ODDDDDDDDDD', // y=70: dark navy waistband
          '...ONNNNNNNNND', // y=71
          '..OONHIKHNPHKH', // y=72: vertical ice-blue tartan checks + deep pleat folds
          '..ONNHIKHNPHKH', // y=73
          '..ONIPDKIDPIKD', // y=74: balanced soft ice-blue tartan cross-bar broken cleanly by pleat grooves!
          '.OONNHIKHNPHKH', // y=75: gentle school A-line flare
          '.ONNDHIKHNPHKH', // y=76
          '.ONIPDKIDPIKDN', // y=77: second ice-periwinkle tartan cross-bar
          '.ODDDHIKHNPHKN', // y=78
          '.ONNDHIKHNPHKN', // y=79
          '.ODDDDKDDDKDDD', // y=80: neat pleated skirt hem
          '..OOOOOOOOOOOO', // y=81: clean bottom outline
        ],
      },
    ],
    back: [
      {
        ox: 34,
        oy: 69,
        mirrored: true,
        palette: HOC_VIEN_AO_FEMALE_PALETTE,
        rows: [
          '....OOOOOOOOOO',
          '...ODDDDDDDDDD',
          '...ONNNNNNNNND',
          '..OONHIKHNPHKH',
          '..ONNHIKHNPHKH',
          '..ONIPDKIDPIKD',
          '.OONNHIKHNPHKH',
          '.ONNDHIKHNPHKH',
          '.ONIPDKIDPIKDN',
          '.ODDDHIKHNPHKN',
          '.ONNDHIKHNPHKN',
          '.ODDDDKDDDKDDD',
          '..OOOOOOOOOOOO',
        ],
      },
    ],
    frontSit: [
      {
        ox: 34,
        oy: 69,
        mirrored: true,
        palette: HOC_VIEN_AO_FEMALE_PALETTE,
        rows: [
          '....OOOOOOOOOO',
          '...ODDDDDDDDDD',
          '...ONNNNNNNNND',
          '..OONHIKHNPHKH',
          '.ONIPDKIDPIKDN',
          '.ODDDHIKHNPHKN',
          '.ONNDHIKHNPHKN',
          '.ODDDDKDDDKDDD',
          '..OOOOOOOOOOOO',
        ],
      },
    ],
    backSit: [
      {
        ox: 34,
        oy: 69,
        mirrored: true,
        palette: HOC_VIEN_AO_FEMALE_PALETTE,
        rows: [
          '....OOOOOOOOOO',
          '...ODDDDDDDDDD',
          '...ONNNNNNNNND',
          '..OONHIKHNPHKH',
          '.ONIPDKIDPIKDN',
          '.ODDDHIKHNPHKN',
          '.ONNDHIKHNPHKN',
          '.ODDDDKDDDKDDD',
          '..OOOOOOOOOOOO',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // Crisp white school crew socks + glossy dark navy/black Mary Jane shoes
      { kind: 'rect', dx: 1, dy: -9, w: 5, h: 5, color: '#FFFFFF', backColor: '#F1F5F9' },
      { kind: 'rect', dx: 1, dy: -9, w: 5, h: 1, color: '#CBD5E1', backColor: '#94A3B8' },
      { kind: 'rect', dx: 0, dy: -4, w: 7, h: 3, color: '#191D28', backColor: '#10121A' },
      { kind: 'rect', dx: 1, dy: -4, w: 5, h: 1, color: '#334155', backColor: '#1E293B' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#64748B', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};

const HOODIE_CATX_MALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  H: '#625766', // Soft smoky-charcoal highlight (hood rim, shoulder dome, thigh fold)
  K: '#49414B', // Authentic smoky plum-charcoal hoodie & pants base
  S: '#38313A', // Ribbed cuff/hem band, pocket & hood fold shadow
  D: '#262028', // Deep under-hood drop shadow, rib groove, drawstrings & cuff crease
  N: '#1C171E', // Deepest V-neck throat overlap shadow
  C: '#2F211B', // Warm dark-espresso outline framing the cream kitty face
  W: '#FFF9ED', // Pure warm cream kitty face highlight
  M: '#F7E5C8', // Warm butter-cream lower kitty cheek fill
  R: '#F4978E', // Peach-pink inner cat ears & rosy cheek blushes
  E: '#1B120E', // Crisp kitty eyes, tiny nose & cat smile
};

const HOODIE_CATX_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'hoodie_catx_male',
  setId: 'hoodie_catx_male',
  topId: 'hoodie_catx_male_top',
  bottomId: 'hoodie_catx_male_bottom',
  top: {
    skipSideOutline: true,
    sleeves: {
      outlineRadius: 4.05,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        // Longest ratio first: puffy smoky-charcoal hoodie sleeves ending in crisp ribbed cuffs
        {
          ratio: 0.78,
          radius: 3.1,
          color: '#38313A',
          cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#262028', glintDy: -1, glintColor: '#49414B' },
        },
        { ratio: 0.67, radius: 3.2, color: '#49414B' },
        { ratio: 0.62, radius: 1.65, color: '#625766', offsetX: -0.3, endOffsetX: -0.15, offsetY: -0.45 },
      ],
    },
    front: [
      {
        // Smoky plum-charcoal boxy oversized hoodie w/ thick cowl hood, drawstrings, wide cute cream kitty face, kangaroo pocket & ribbed waistband (ox=36, oy=48, w=24 mirrored)
        ox: 36,
        oy: 48,
        mirrored: true,
        palette: HOODIE_CATX_MALE_PALETTE,
        rows: [
          '...OOOOOOOOO', // y=48: thick rounded hood collar around neck
          '..OHHHKKKKDN', // y=49: puffy hood brim roll + deep throat fold
          '.OOHKKKDDDNN', // y=50: generous hood cowl + drawstring top
          '.OKKKKKSDDNN', // y=51: crossed front hood fold + subtle drawstring tips
          'HHKKKKKKSDKK', // y=52: clean drop-shoulder fabric separation above kitty ears
          'HKKKKKKKCKKK', // y=53: pointed triangular cat ear apexes (x=44 & x=51)
          'OKKKKKKCWCKK', // y=54: cream cat ear triangles w/ crisp open space between ears
          'OKKKKKCWRWCC', // y=55: bright peach-pink inner ears + dipped forehead crown!
          'OKKKKKCWWWWW', // y=56: smooth plump cream kitty forehead (x=43..52)
          'OKKKKCWWWEWW', // y=57: chubby flared cheeks + crisp 2px tall dark eyes (x=45 & x=50)
          'OKKKKCWWWEWE', // y=58: eye bottoms + centered cute dark kitty nose (x=47..48)
          'OKKKKCMRMMCC', // y=59: rosy peach-pink cheek blushes + buttery cheeks + center `:3` mouth
          'SKKKKKCMMMMM', // y=60: rounded lower cheeks tapering smoothly toward chin
          'SKKKKKKCCCCC', // y=61: rounded cream kitty chin contour
          'SKKKKKKKKKKK', // y=62: clean fabric space above kangaroo pocket
          'OKKKKDDDDDDD', // y=63: kangaroo pocket top welt
          'OKKKDKHHHHHK', // y=64: slanted kangaroo pocket seam + highlight
          'OKKDKSSSSSSK', // y=65: pocket volume shadow
          'OKDKSSSSSSSS', // y=66
          'OSKDDDDDDDDD', // y=67: pocket bottom stitch
          'OSSSDSSDSSDS', // y=68: signature vertical-ribbed hoodie waistband
          'OSSSDSSDSSDS', // y=69
        ],
      },
    ],
    back: [
      {
        // Smoky plum-charcoal hoodie back featuring tall wide plump U-shaped 3D hood w/ highlight lip, fold crease & under-hood drop shadow (ox=36, oy=48, w=24 mirrored)
        ox: 36,
        oy: 48,
        mirrored: true,
        palette: HOODIE_CATX_MALE_PALETTE,
        rows: [
          '...OOOOOOOOO', // y=48: wide rounded upper hood crest behind head
          '..OHHHHHHHHH', // y=49: bright rolled top hood highlight lip
          '.OOHKKKKKKKK', // y=50: wide puffy hood drapes smoothly across shoulders
          '.OHHKKKKKKKK', // y=51: soft upper hood dome highlight
          'HHOKSSSSSSSS', // y=52: curved horizontal hood seam crease across upper hood
          'KKOKKKKKKKKK', // y=53: wide vertical outer hood side
          'KKKOSKKKKKKK', // y=54: outer hood curves inward gracefully
          'OKKKOSSSSSSS', // y=55: gentle lower hood volume shading
          'OKKKKOSSSSSS', // y=56: rounded U-contour continues tapering inward
          'OKKKKKODDDDD', // y=57: deep under-curl shadow near lower hood rim
          'OKKKKKKODDDD', // y=58: deep rounded U-pouch curve
          'OKKKKKKKOOOO', // y=59: crisp narrow rounded U-bottom hood tip (x=44..51)!
          'OKKKKKKKDDDD', // y=60: 1px crisp #262028 drop shadow cast under the U-hood tip
          'OKKKKKKKKKKK', // y=61: smooth smoky-charcoal mid-back body
          'OKKKHHHKKKKK', // y=62: subtle cloth highlight fold
          'OKKKKKKKKKKK', // y=63
          'SKKKKKKKKKKK', // y=64
          'SKKKKKKKKKKK', // y=65
          'SKKKKKKKKKKK', // y=66
          'SKKKSSSSSSSK', // y=67
          'OSSSDSSDSSDS', // y=68: matching vertical-ribbed waistband
          'OSSSDSSDSSDS', // y=69
        ],
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        // Wide boxy vertical-ribbed hoodie waistband hem (ox=36, oy=70, w=24 mirrored)
        ox: 36,
        oy: 70,
        mirrored: true,
        palette: HOODIE_CATX_MALE_PALETTE,
        rows: [
          'OSSSDSSDSSDS',
          'ODDDDDDDDDDD',
          '.OOOOOOOOOO.',
        ],
      },
    ],
    frontSit: [
      {
        ox: 36,
        oy: 70,
        mirrored: true,
        palette: HOODIE_CATX_MALE_PALETTE,
        rows: [
          'OSSSDSSDSSDS',
          'ODDDDDDDDDDD',
          '.OOOOOOOOOO.',
        ],
      },
    ],
    back: [
      {
        ox: 36,
        oy: 70,
        mirrored: true,
        palette: HOODIE_CATX_MALE_PALETTE,
        rows: [
          'OSSSDSSDSSDS',
          'ODDDDDDDDDDD',
          '.OOOOOOOOOO.',
        ],
      },
    ],
    backSit: [
      {
        ox: 36,
        oy: 70,
        mirrored: true,
        palette: HOODIE_CATX_MALE_PALETTE,
        rows: [
          'OSSSDSSDSSDS',
          'ODDDDDDDDDDD',
          '.OOOOOOOOOO.',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#49414B',
    shadeColor: '#262028',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [
      {
        // Matching smoky plum-charcoal relaxed straight-leg pants (ox=36, oy=71, w=24 mirrored => y=71..90)
        ox: 36,
        oy: 71,
        mirrored: true,
        palette: HOODIE_CATX_MALE_PALETTE,
        rows: [
          'ODDDDDDDDDDD', // y=71: waistband
          'OKKKKKKKKKKD', // y=72
          'OSKKHHKKKKKD', // y=73: thigh crease highlight & pocket stitch
          'ODKKHHKKKKKD', // y=74
          'OKKKKKKKKKKD', // y=75
          'OKKKHHKKKKKD', // y=76
          '.OKKHHKKKKO.', // y=77: wide straight trouser legs
          '.OKKHHKKKKO.', // y=78
          '.OKKKKKKKKO.', // y=79
          '.OKKKHKKKKO.', // y=80
          '.OKKHHKKKKO.', // y=81: subtle knee fold highlight
          '.OKKKKKKKKO.', // y=82
          '.OSKKKKKKSO.', // y=83
          '.OKKKKKKKKO.', // y=84
          '.OKKHHKKKKO.', // y=85
          '.OKKKKKKKKO.', // y=86
          '.OSKKKKKKSO.', // y=87
          '.OSSSSSSSSO.', // y=88: double-stitched hem cuff highlight
          '.ODDDDDDDDO.', // y=89: cuff bottom fold
          '..OOOOOOOO..', // y=90: crisp hem over dark sneakers
        ],
      },
    ],
    back: [
      {
        ox: 36,
        oy: 71,
        mirrored: true,
        palette: HOODIE_CATX_MALE_PALETTE,
        rows: [
          'ODDDDDDDDDDD',
          'OKKKKKKKKKKD',
          'OKSDDDDDKKKD',
          'OKSDHHHHKKKD',
          'OKKKKKKKKKKD',
          'OKKKKKKKKKKD',
          '.OKKHHKKKKO.',
          '.OKKHHKKKKO.',
          '.OKKKKKKKKO.',
          '.OKKKHKKKKO.',
          '.OKKHHKKKKO.',
          '.OKKKKKKKKO.',
          '.OSKKKKKKSO.',
          '.OKKKKKKKKO.',
          '.OKKHHKKKKO.',
          '.OKKKKKKKKO.',
          '.OSKKKKKKSO.',
          '.OSSSSSSSSO.',
          '.ODDDDDDDDO.',
          '..OOOOOOOO..',
        ],
      },
    ],
    frontSit: [
      {
        ox: 36,
        oy: 71,
        mirrored: true,
        palette: HOODIE_CATX_MALE_PALETTE,
        rows: [
          'ODDDDDDDDDDD',
          'OSKKHHKKKKKD',
          'ODKKHHKKKKKD',
          'OKKKKKKKKKKD',
          '.OKKHHKKKKO.',
          '.OSKKKKKKSO.',
          '.OSSSSSSSSO.',
          '.ODDDDDDDDO.',
          '..OOOOOOOO..',
        ],
      },
    ],
    backSit: [
      {
        ox: 36,
        oy: 71,
        mirrored: true,
        palette: HOODIE_CATX_MALE_PALETTE,
        rows: [
          'ODDDDDDDDDDD',
          'OKSDDDDDKKKD',
          'OKKKKKKKKKKD',
          'OKKKKKKKKKKD',
          '.OKKHHKKKKO.',
          '.OSKKKKKKSO.',
          '.OSSSSSSSSO.',
          '.ODDDDDDDDO.',
          '..OOOOOOOO..',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // Dark plum-charcoal socks for sit pose (hidden under y=90 trousers when standing) + matching dark sneakers
      { kind: 'rect', dx: 1, dy: -13, w: 5, h: 7, color: '#38313A', backColor: '#262028' },
      { kind: 'rect', dx: 1, dy: -6, w: 5, h: 1, color: '#38313A', backColor: '#262028' },
      { kind: 'rect', dx: 0, dy: -5, w: 7, h: 4, color: '#2E2830', backColor: '#201B22' },
      { kind: 'rect', dx: 1, dy: -4, w: 5, h: 1, color: '#49414B', backColor: '#38313A' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#625766', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -2, w: 7, h: 1, color: '#625766', backColor: '#38313A' },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};


// ============================================================================
// QUÝ CÔ TRUYỀN THỐNG V1..V4 (PREMIUM + EXTRACTED ROW 2 HAIR + SPARKLE VFX)
// ============================================================================

const QUY_CO_V1_PALETTE: Record<string, string> = {
  O: OUTLINE,
  W: '#FFF7F8', // Soft ivory-blossom kimono base
  I: '#FFE4EA', // Warm sakura cream shade & light skirt pleat
  P: '#F9B2C3', // Pastel cherry-blossom pink
  M: '#EE7A99', // Rich sakura rose skirt & collar trim
  D: '#C9446B', // Deep crimson-rose obi belt & deep skirt shadow
  K: '#96284B', // Dark berry obi crease & inner fold
  F: '#FFFFFF', // Pure white sakura petal petals & highlights
  Y: '#FACC15', // Golden blossom brooch & bead highlight
  G: '#D97706', // Warm amber-gold bead shadow
};

const QUY_CO_V1_DEF: UnifiedOutfitDefinition = {
  id: 'quy_co_truyen_thong',
  setId: 'quy_co_truyen_thong',
  topId: 'quy_co_truyen_thong_top',
  bottomId: 'quy_co_truyen_thong_bottom',
  hairStyle: 'quy_co_truyen_thong_hair',
  hair: {"front": [{"ox": 22, "oy": 0, "palette": {"O": "#1B120E", "A": "#60494E", "B": "#C25864", "C": "#963D48", "D": "#986864", "E": "#4C3940", "F": "#682B36", "G": "#844D52", "H": "#B05F6F", "I": "#A44D59", "J": "#863E36", "K": "#564147", "L": "#785A5D", "M": "#813441", "N": "#695055", "P": "#BA666E", "Q": "#A2434E", "R": "#934652", "S": "#B44F5B", "T": "#935261", "U": "#A55A65"}, "rows": ["........OOOOO........OOOOOOOOOOOOO........OOOOO........", "....OOOOOOOOOO....OOOOOOEOOOKEOOOOOO.....OOOEOOO.......", "...OOOOOKAEEOOO..OOOOEEKKOOKEEEEEOOOOOOOOOEEKKEOOOO....", "..OOEEOEKAEOOIOOOOEEEEEEKKKEKAAKKEEOOOPOOOEEKEEOOOOOO..", ".OOEAEKEEOOOOOIOOEEKKKKKEEOKKAKKEKEEOOBIQOOOEEEEOEEOOO.", ".OOKNAKEOOOOOOHOEEEEEKKKKEEKKEEEEEEEOOROHHOOOOEEEEKEOO.", ".OOKAKKOO..OOOIOOEKKKKKEKEEOEKKKEEEEOOOOI.OOTOOEKEKEOO.", ".OOEKOOOO..OOOOOOKAAAAKKEEOEKKAAAAKKOO.UH.HU.TOEEEAEOO.", "OOOKOO..U....OOOKKAKKEEKKEEEEEEKKAKKO........OOEEEKEOO.", "OOOKOO.......OOEKKKKKKEEEEEOKKAAKEEEOM.....HHOOEKKKOOO.", "OOEOOOT....PROOKKAAAAKKEEEEEKAAANAEEOORP....PTOOEKEOOOO", "OEKEOOT.....MOEAAAAKKKEEEEEEKKKANNNKEOR.......OOEOOOEOO", "OOKOOG...P...KANNAKKAAKKEEEKKAAAAANAKOT...II.TOOOOOEEOO", "OOOEOOR..RTDOEANNAAAAAAKKKKKAAAAANAAKOOG..IOFGOOOOEEEOO", "OOOOOOMRPOOOEKNLNANAAAAKKKKKAAAAAANAKEOOOUCMOOHOOOEEOOO", "OOEOOROOOOOEKANLNNNNNKOKKKAKOAAAAANLAKEOOOOQJJOOOOOOOO.", "OOOOOOOOOOEEKNNNNLNNNOOOKKKOOOANNAANAAKEEOOIOCOOOOOOOO.", ".OOOOOOSOOEEAAAANLLLOOOOOEOOOOONLNAAAKKEEOOUOROOOOOOO..", "...OOOOOOOEEAAAANLLNOOOOOOOOOOOALNAAAKKEEOOO.OOOOOO....", "...OOOOOOOEKAAKANNNOOOOOOOOOOOOONNAAAKKEEOOOOOMOOO.....", "..OOCMOOOEEKAKKANNAOOODOOOOOOOOOANAKAKKKEEOOOOOCOO.....", "..OOIMOOOEEAKKKAAAOO..........DOKAAKAKEKEEOOOOOQOO.....", "..OOROMOOOEKEKAAAAO.............ANAKKKEEOOOOOMOOOO.....", "...OOOMOOOEEOKKKANO.............ANNKKKEOEOOOOOOOO......", "...OOOMOOOOOEKKKNNO.............EANKKKOOEOOOOOOOO......", "...OOOCOOOOOKKKKNA..............OANKKKEOOOOOOSMOO......", "..OOCOQOOOOEKKEOAA...............KAEKKEOOOOOOSCQOO.....", "..OOIOQOOOOEKKOOAO...............OAOEKEEOOOOOBOSOO.....", "..OOOBSOOOEKKEOOKG...............OKOEKEEOOOOOBSOOO.....", "...OOQOOOOOKEOOOO................OO.OOEEEOOGOOIOO......", "...OOCOOGOOO............................OOODOOOO.......", "...OOCOO.OOE............................OOO.OOSOO......", "...OQQOOO.KK............................EODOOOSOO......", "..OOBBOOO.KK............................K.OOOOSOO......", "..OOBBOOO.KK............................K.OOOOBBOO.....", "..OOBSOOOOOK............................EOO.OOBBOO.....", "..OOBQQO.OO..............................OO.OOSQOO.....", "..OOOQOO.OO..............................OO.OOQOOO.....", "...OOOOO..O..............................O...OOOO......", "..........O..............................O.............", "..........O..............................O.............", "..........O..............................O.............", ".........OO..............................OO............", ".........OO..............................OO............", ".........OO..............................OO............", ".........OO..............................O.............", "..........O..............................O............."]}], "back": [{"ox": 22, "oy": 1, "palette": {"O": "#1B120E", "A": "#513E47", "B": "#FDF6F4", "C": "#CD626E", "D": "#CCB6B4", "E": "#8C684C", "F": "#913D4A", "G": "#B48F80", "H": "#B0505C", "I": "#DCCED0", "J": "#9C555F", "K": "#BAB69B", "L": "#5B464E", "M": "#AD6E74", "N": "#86454F", "P": "#9F4553", "Q": "#7D363D", "R": "#C15A6A", "S": "#493740", "T": "#B28391", "U": "#C26875", "V": "#B65A64"}, "rows": [".......OOOOOO.......O..OOOOOOO......OOOOOO........", ".......OOASOOO...OOOOOOOOOOOOOOOO..OOOASOOOO......", "....OOOOOOSSSOOOOOOOSSAOOOSSASOOOOOOOSSSOOOOOO....", "..OOOOOSAOOAAOOOOAAALAASOSSALLLAAOOOSSSOAAAOOOO...", "..OOSSAAALASSSOSALLLLLASOSAALLLLASOOSOOALLLSAAOO..", ".OOSSALLLLASOOOSSAAALAAASSSAALAASSOOOOALLLLASASOO.", ".OOSALLLLLASOOOOOSAALAAASOSALLLASOOOOOALLLLLALAOO.", "OOAAALLLAASSOOSAALLLLLASOSALLLLLLASOOOOALLLLALLAOO", "OOAAAALLAASOOOALLLLLLLAAOOALLLLLLLLSOOOAAALASALAOO", "OSASSAAAAASOOSSAAAALLLLASSALLLLLAASSOOOAALLAAALAOO", "OSSSSAAASSOOOALLLAAALLLLSSALLLLAAAASOOOSAASSALAOOO", "OOOSOSSSOOOOOOOALLLLLLLAASLLLLAAAAASOOOSSSSAAASOOO", "OOOSSSASOOOOOSOOSAALLAAASOAAALLLLLASSOOOSSAAASSOOO", "OOOSSSOOOOOOSSAASSSAAAAASOAALLLLLAAAASOOOOOOOOOOOO", ".OOOOOOOOOJOOSALLLLLAAASSSSAALAAAAAAAONOOOOOOOOOO.", ".OOOOOOOOOV.OOALLLLLLLASSSAAALLLLLLAOJ.OOOOOOOOOO.", "..OOOOOOOORJOOAALLLLLLLASOALLLLLLLASOJVJPPOOOOOO..", "...OOHOOENFOOOSAALLLLASSOOSSAALLLAASOOOOMGENOOO...", "..OOHPOIJPH.OOSAAAAAASSAAOASSSAAAAASOOJOOKENRUO...", "..OORFOOJPHUNOAASAASSAAASSLLAAAAAASOOQRJNEOORUO...", "..OOOHPODNFVOOSAAALALLLASOALLLLLAAASONNUNJOOROO...", "...OOOOOITOOOOSAALLLLAASOOSAALLLLAAOOOOOOQOOOOO...", "...OOOOOOOOOOSASSSAAASSSOOSSSAALASSOOOOOOQOOOO....", "....OOFOPOOOOSAASSSSSSSSSOSSSSSSSSSSOOOOOFOFOO....", "...OOPPOHPOOOSAAAASSSSSSOOSSSSSSSAASOOOOHHOPPO....", "...OOHPORHONOOSAAAAAAASOOOOSAAAAAASSOOPOCVOHVOO...", "..OOHHFO.PONOOOSOSSSSSOOOOOOOSSSSSSOOOPOCCOHCVO...", "..OOVHOO.QOFOOOSSOSSOOOOOOOOOOOSSOOOOHHOCCHOCVO...", "..OOOPOHVVOOOOOOSSSSSOOOOOOOSSSSOOOOOOOORVFOVOO...", "...OOOORRCOOSOOOOOOOOOOOOOOOSSOOOOOOOOOORRVOOO....", ".....OOCC.OOSOSOOOOOOOOOOOOOOOOOOOOOOOOOCCUOOL....", ".....OO...OOOSSOOOOOOOOOOOOOOOOOOOOSOOO....OO.....", ".....OO....OOSSOOSSOOOOOOOOOOOOSSSOSOOO....OO.....", "....OO......OOSOSSASOOSSOSSOOOSSSSOSSO.....OO.....", "....OOBD....OOSSSAAAOOAAOAASOOSASSOOS.....VOOO....", "....OOOO....SSSSSAAASOLASAAAOSSAASOOS.....OOOO....", "....OOJO...SSOSSSLLAOSLAALAASOSAASSOOSSO.OOOOO....", ".....OOOOOOSOOASALLAOALAALALAOSAASASOOSSOOOOO.....", "......OOOOOOOAAOALLAOALAALLLAOSAASAAOOSSOOOO......", "........OOOOOLASAAASOLLALLLLLOSALSAAOOSOOO........", ".........OOOOLSOAASOOLLLLLLLLOOAASOAAOOOO.........", ".........OOOAAOOSAOOOLAALLLLLOOSASOAAOOO..........", "..........OOALOOSASOSAAALLLALOOSSSOALAOO..........", "..........OOAAOOSAOOOASALLLAAOOSSOOAASOO..........", "..........OSAAOOOSOOOASAALASSOOSSOOOSSOO..........", "..........OOOSOOOOOOOSSSAAASSOOSOOOOOSOO..........", "..........OOOOOOOOOOOSSSSAOOOOOOO.OOOOOO..........", "...........OOOOO..OOOOOSSSOOOOOO.OOOOOO...........", "............OOOO.....OOOOOOOOO...OOOOO............", ".............OOO......OOOOOO......OOO............."]}]},
  top: {
    sleeves: {
      outlineRadius: 4.35,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        // Wide draped sakura pastel kimono sleeves
        { ratio: 0.78, radius: 3.3, color: '#F9B2C3', endCapRadius: 3.15, endCapColor: '#EE7A99', cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#FFFFFF', glintDy: -1, glintColor: '#FFE4EA' } },
        { ratio: 0.64, radius: 3.35, color: '#FFE4EA' },
        { ratio: 0.56, radius: 2.8, color: '#FFF7F8' },
        { ratio: 0.54, radius: 1.4, color: '#FFFFFF', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
    },
    front: [
      {
        // Sakura ivory top w/ pink cross-collar wrap, blossom prints & rose-ivory obi sash (ox=36, oy=49, w=24)
        ox: 36,
        oy: 49,
        palette: QUY_CO_V1_PALETTE,
        rows: [
          '....OOOO........OOOO....',
          '...OWWMFO......OFMWWO...',
          '..OWWWMMFO....OFMMWWWO..',
          '..OIIIWWMFO..OFMWWIIIO..',
          '.OIIFFIWWMMFFMMWWIFFIIO.',
          '.OIIPFIIWWMMMMWWIIWWIIO.',
          '.OWWWWWIIWMMMDWIIWWWWWO.',
          '.OWWWIIWWMMMDWWWIFFWWWO.',
          '.OWWWWWWMDDMWWWWIFFWWWO.',
          '.OIIWWWMDDMWWWIIIWWIIIO.',
          '.OIIPPWMDMWWWWWIIPPIIIO.',
          '..OIIIWMMWWWWWWWWIIICO..'.replace('C','O'),
          '..OIIIIIIIIIIIIIIIIIIO..',
          '..ODDDDDDDDDDDDDDDDDDO..',
          '..ODMRRWWPPWWPPWWRRMDO..'.replace(/R/g,'M'),
          '..ODDDDYYYYYYYYYYDDDDO..'.replace('YYYYYYYYYY','PPPPPPPPPP'),
          '..OKKKKKKKKKKKKKKKKKKO..',
          '..OPPPPPPPPPPPPPPPPPPO..',
          '..OMMMMMMMMMMMMMMMMMMO..',
        ],
      },
    ],
    back: [
      {
        // Clean pastel sakura back blouse w/ pink collar & blossom shoulder accents + rose obi belt (ox=36, oy=49, w=24 mirrored)
        ox: 36,
        oy: 49,
        mirrored: true,
        palette: QUY_CO_V1_PALETTE,
        rows: [
          '....OOOOOOOO',
          '...OPPPPPPPP',
          '..OWMMMMMMMM',
          '..OWWWWWWWWW',
          '.OWWWWFFWWWW',
          '.OIIIFFPFFII',
          '.OIIIWWPWWII',
          '.OWWWWWWWWWW',
          '.OWWWWWWWWWW',
          '.OIIIIIIFFII',
          '.OIIIIIPFFPI',
          '..OIIIIIIIII',
          '..OIIIIIIIII',
          '..ODDDDDDDDD',
          '..ODMMMMMMMM',
          '..ODDDDDDDDD',
          '..OKKKKKKKKK',
          '..OPPPPPPPPP',
          '..OMMMMMMMMM',
        ],
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        // Left-hip rose sash bow + gold floral jade medallion & long red ribbon tassel (ox=37, oy=62, w=22)
        ox: 37,
        oy: 62,
        palette: QUY_CO_V1_PALETTE,
        rows: [
          '..OOOO................',
          '.ODYYDO...............',
          '.ODGYYDO..............',
          '.OKDDDDDO.............',
          '..OOODOO..............',
          '...ODMO...............',
          '...OYYO...............',
          '..OPYFPO..............',
          '..OFYYFO..............',
          '...OYYO...............',
          '...ODMO...............',
          '...ODMO...............',
          '...ODMO...............',
          '...ODKO...............',
          '...ODKO...............',
          '...ODKO...............',
          '...OKKO...............',
          '....OO................',
        ],
      },
    ],
    frontSit: [
      {
        ox: 37,
        oy: 62,
        palette: QUY_CO_V1_PALETTE,
        rows: [
          '..OOOO................',
          '.ODYYDO...............',
          '.ODGYYDO..............',
          '.OKDDDDDO.............',
          '..OOODOO..............',
          '...ODMO...............',
          '...OYYO...............',
          '..OPYFPO..............',
          '..OFYYFO..............',
          '...OYYO...............',
          '...ODMO...............',
          '...ODKO...............',
          '....OO................',
        ],
      },
    ],
    back: [
      {
        // Lush centered rose-pink sakura obi bow + ribbon tails over back waist (ox=41, oy=62, w=14 mirrored)
        ox: 41,
        oy: 62,
        mirrored: true,
        palette: QUY_CO_V1_PALETTE,
        rows: [
          '.OOOO..',
          'ODMMDO.',
          'OMPPDDO',
          'OMMMMDO',
          'ODDDDDO',
          '.OOKDO.',
          '.ODMMO.',
          'ODMMDO.',
          'ODMMDO.',
          'ODKDO..',
          '.OOO...',
        ],
      },
    ],
    backSit: [
      {
        ox: 41,
        oy: 62,
        mirrored: true,
        palette: QUY_CO_V1_PALETTE,
        rows: [
          '.OOOO..',
          'ODMMDO.',
          'OMPPDDO',
          'OMMMMDO',
          'ODDDDDO',
          '.OOKDO.',
          '.ODMMO.',
          'ODMMDO.',
          'ODKDO..',
          '.OOO...',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#EE7A99',
    shadeColor: '#C9446B',
  },
  bottomSkirt: {
    front: [
      {
        // Long flowing sakura pleated A-line skirt w/ crisp ivory-pink folds & falling blossom hem (ox=32, oy=67, w=32 mirrored => y=67..88)
        ox: 32,
        oy: 67,
        mirrored: true,
        palette: QUY_CO_V1_PALETTE,
        rows: [
          '.....OKKKKKKKKKK',
          '....ODMMMPPPPMMM',
          '....OMPPPIPPIMMM',
          '....OMPPPIPPIMPM',
          '...OOMMPPIPPIMPM',
          '...OMMPPPIPPIMMM',
          '...OMMPPPIIIIMPM',
          '..OOMMMPPIPPIMPM',
          '..OMMMMPPIPPIMMM',
          '..OMMMDDPIPPIMDM',
          '..OMDDMDPIPPIDDM',
          '.OOMDDFDPIFPIDDM',
          '.OMMDFWFDPFFPIDM',
          '.OMMDPFFDFFFPIDM',
          '.OMDDPFFPFPFPIDD',
          'OOMDDFFFPFFPFIDD',
          'OMMDDPFPFFFPPIDD',
          'OMDDDFPPDPFFPIDD',
          'ODDDDDPPDDPPDDDD',
          'ODDDDDDDDDDDDDDD',
          '.OOOOOOOOOOOOOOO',
        ],
      },
    ],
    back: [
      {
        ox: 32,
        oy: 67,
        mirrored: true,
        palette: QUY_CO_V1_PALETTE,
        rows: [
          '.....OKKKKKKKKKK',
          '....ODMMMPPPPMMM',
          '....OMPPPIPPIMMM',
          '....OMPPPIPPIMPM',
          '...OOMMPPIPPIMPM',
          '...OMMPPPIPPIMMM',
          '...OMMPPPIIIIMPM',
          '..OOMMMPPIPPIMPM',
          '..OMMMMPPIPPIMMM',
          '..OMMMDDPIPPIMDM',
          '..OMDDMDPIPPIDDM',
          '.OOMDDFDPIFPIDDM',
          '.OMMDFWFDPFFPIDM',
          '.OMMDPFFDFFFPIDM',
          '.OMDDPFFPFPFPIDD',
          'OOMDDFFFPFFPFIDD',
          'OMMDDPFPFFFPPIDD',
          'OMDDDFPPDPFFPIDD',
          'ODDDDDPPDDPPDDDD',
          'ODDDDDDDDDDDDDDD',
          '.OOOOOOOOOOOOOOO',
        ],
      },
    ],
    frontSit: [
      {
        ox: 32,
        oy: 67,
        mirrored: true,
        palette: QUY_CO_V1_PALETTE,
        rows: [
          '.....OKKKKKKKKKK',
          '....ODMMMPPPPMMM',
          '....OMPPPIPPIMPM',
          '...OOMMPPIPPIMPM',
          '...OMMPPPIPPIMMM',
          '..OOMMMPPIPPIMPM',
          '..OMDDMDPIPPIDDM',
          '.OOMDDFDPIFPIDDM',
          '.OMMDFWFDPFFPIDM',
          '.OMDDPFFPFPFPIDD',
          '.OMDDDFPPDPFFPID',
          '.ODDDDDPPDDPPDDD',
          '..OOOOOOOOOOOOOO',
        ],
      },
    ],
    backSit: [
      {
        ox: 32,
        oy: 67,
        mirrored: true,
        palette: QUY_CO_V1_PALETTE,
        rows: [
          '.....OKKKKKKKKKK',
          '....ODMMMPPPPMMM',
          '....OMPPPIPPIMPM',
          '...OOMMPPIPPIMPM',
          '...OMMPPPIPPIMMM',
          '..OOMMMPPIPPIMPM',
          '..OMDDMDPIPPIDDM',
          '.OOMDDFDPIFPIDDM',
          '.OMMDFWFDPFFPIDM',
          '.OMDDPFFPFPFPIDD',
          '.OMDDDFPPDPFFPID',
          '.ODDDDDPPDDPPDDD',
          '..OOOOOOOOOOOOOO',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // White tabi ankle socks + sweet rose-pink traditional slippers
      { kind: 'rect', dx: 1, dy: -8, w: 5, h: 4, color: '#FFF7F8', backColor: '#FFE4EA' },
      { kind: 'rect', dx: 1, dy: -5, w: 5, h: 1, color: '#F9B2C3', backColor: '#EE7A99' },
      { kind: 'rect', dx: 0, dy: -4, w: 7, h: 3, color: '#EE7A99', backColor: '#C9446B' },
      { kind: 'rect', dx: 1, dy: -3, w: 5, h: 1, color: '#F9B2C3', onlyFront: true },
      { kind: 'rect', dx: 2, dy: -2, w: 3, h: 1, color: '#FFE4EA', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
  vfx: {
    hairFrontSparkles: [
      { x: 24, y: 18, period: 1850, phase: 0.08, kind: 'bling', size: 'medium', tone: 'pink' },
      { x: 71, y: 18, period: 2050, phase: 0.42, kind: 'bling', size: 'medium', tone: 'gold' },
      { x: 35, y: 13, period: 2200, phase: 0.71, kind: 'jewel', tone: 'pink' },
      { x: 60, y: 14, period: 2300, phase: 0.25, kind: 'bling', size: 'small', tone: 'pearl' },
    ],
    hairBackSparkles: [
      { x: 27, y: 24, period: 1950, phase: 0.14, kind: 'bling', size: 'medium', tone: 'pink' },
      { x: 68, y: 24, period: 2100, phase: 0.53, kind: 'bling', size: 'medium', tone: 'gold' },
    ],
    chestFrontSparkles: [
      { x: 34, y: 69, period: 1900, phase: 0.15, kind: 'bling', size: 'small', tone: 'gold' },
      { x: 60, y: 78, period: 2100, phase: 0.58, kind: 'bling', size: 'medium', tone: 'pink' },
      { x: 38, y: 84, period: 2250, phase: 0.84, kind: 'jewel', tone: 'pink' },
    ],
    chestBackSparkles: [
      { x: 48, y: 67, period: 1950, phase: 0.22, kind: 'bling', size: 'small', tone: 'pink' },
      { x: 37, y: 82, period: 2150, phase: 0.67, kind: 'bling', size: 'small', tone: 'pearl' },
    ],
    motes: [
      { x: 29, y: 74, period: 2500, phase: 0.10, rise: 14, color: '#F9A8D4', maxAlpha: 0.85 },
      { x: 66, y: 72, period: 2700, phase: 0.48, rise: 15, color: '#FDE68A', maxAlpha: 0.80 },
      { x: 33, y: 46, period: 2900, phase: 0.78, rise: 12, color: '#FFE4E6', maxAlpha: 0.75 },
    ],
  },
};

const QUY_CO_V2_PALETTE: Record<string, string> = {
  O: OUTLINE,
  W: '#F8FBFF', // Crisp frosted white collar & daisy petals
  I: '#C8D9F6', // Ice sky-blue upper sleeves, sash & center pleat
  L: '#9FB6E5', // Cool periwinkle-blue sleeve shading & back shoulder
  M: '#5A6B9F', // Midnight slate-blue bodice & sakura petal base
  N: '#3E4B7A', // Deep indigo-navy main skirt & waist drape
  D: '#283157', // Dark shadow navy pleats & back obi bow
  K: '#1B2240', // Deepest pleat & belt fold
  Y: '#FACC15', // Warm golden bead & hanging tassel
  G: '#D97706', // Amber tassel shade
};

const QUY_CO_V2_DEF: UnifiedOutfitDefinition = {
  id: 'quy_co_truyen_thong_v2',
  setId: 'quy_co_truyen_thong_v2',
  topId: 'quy_co_truyen_thong_v2_top',
  bottomId: 'quy_co_truyen_thong_v2_bottom',
  hairStyle: 'quy_co_truyen_thong_v2_hair',
  hair: {"front": [{"ox": 21, "oy": 0, "palette": {"O": "#1B120E", "A": "#9CA9D9", "B": "#4A3A44", "C": "#E2E7F6", "D": "#586396", "E": "#7E5D5B", "F": "#847C8B", "G": "#BDC7ED", "H": "#595676", "I": "#7E8BC4", "J": "#E2E0E4", "K": "#919DCF", "L": "#424062", "M": "#57434C", "N": "#6E79AD", "P": "#AFBAE3", "Q": "#624D55", "R": "#CDD5F1", "S": "#8994C3", "T": "#616BA1", "U": "#7A84B4", "V": "#4C496C"}, "rows": ["...........OOOOO...................OOOOO............", ".........OOOOVOOO.....OOOOOOOOOO...OOHVOOOO.........", ".......OOOOOVVVOOOOOOOOOOOOOOOOOOOOOVVVOOOOOO.......", "......OOOMOOVLLOOOOOOBBBMBBBBBOOOOOOVLLLOOBOO.......", ".....OOOOBOOOOLLOOOBBMMBBBBBBBMBBBOOVOOOOBBBOO......", ".....OOMOOOOAKOOOBBBBMMBBBOBBBMMMBBOOOPAOBOBBOO.....", "....OOBMOOOKPAOOOBBBOBBBBBBBBBBBBBOOOORCKOOOBOO.....", "....OOBOOOOIAPNOOBBBMBBOOOOBBBBMBOOOONAGKTAGHOO.....", "....OOOOCRNDNSSOOBMMMMMBBOOOBBMMMBBOOIIISPCCPOO.....", "...OOOOSRRSADDOOOMMMBBBBBMBBBOBBBBMBOOUSJKAPUOOOO...", "...OOGSDKKRCGOOOBMBBBMMBBOBBBBBMMBBMBOOPJKINOAGGO...", "..OOPRATIACCCOBBBBMMMMBBBBBBBBBMMQMBBBOPCGKNIPRGOO..", "..OOAAINUIAGAOBBBMQQMMBBBBBBBBBBMMQMBBOSPAUNFKPAOO..", "..OOUNISSKINOOBBMQQQMMMMMBBBBMMMMMMQMBOOOTSSSAUNOO..", "...OOPRPARPOOOOMQQQQQMMMMBBBBMMMQMMQQMBBOPRPSRGOO...", "...OORRKIGPOOBOQQQQQQMMMMBMBMMMQQMMQQQBBOAGAOGRPO...", "...OOOIOOISOBBMQQQQQQQQMMMBBMMMQQQQQQQBBOOOOOOPOO...", "...OOOOOOUOOBBMQQQQEQQQOOBBBOOOQQQQMMMMOBOOOHOOOO...", "..OONTUJEAGOOBMMMMQEEQOOOOMOOOOQEEQQMMMOOOF..ODNOO..", ".OOSITUOEPOOOMMMMMQQEMOOOOBOOOOOEQQQMMMBOOOEOODTSOO.", ".OOAKTOOHOOBBMBMMMQQQOOOOOOBBOOOQQQQMMMBOOOOOONIKOO.", ".OOONDOOTOOOBMBMMQQQMOOOOOOOBOOOMQMQMMMBOBONNOONOOO.", "..OOOOOONOOOBBBMMQQQMOO.OO.O...EMMMMMMBBOOOUUOOOOO..", "...OOOONIUOOBBBMMMQQQ..........EOMMMMMBBBOOUNOOOO...", "...OOOOOKIOOBBBMMMMMOE..........OMMMMMBBBOOUIOOOOO..", "...OOOOOPAOBBBBMMMMMO...........OOQMMBBOOOOKAOTOOO..", "..OOOOOPPPOBBOOMMMMMO...........OOQMMBBOOOOAPOTOOOO.", ".OOOOONPGGOBBOBMBBMME............OMBMBBBOOOAPOOTOOO.", ".OOBOUNGGGOOOOBBBBMO.............OMOBBBBBOOAPKONOOOO", ".OOBOSOPGPOOOOMBBMBO.............OOOOBBBBOOAPAOUOMOO", ".OOOOKOPGGOOO............................BOAGAOIOMOO", ".OOOSAOGRGOOO............................OOPGPOSOOO.", ".OOOAAOGRGOOO............................OOPRGKKSOO.", "..OOAKOGRGSOO............................OOPRGAAKOO.", ".OOOAKOPGPS.O.............................TAGGOKAOO.", ".OOOAKOPGGP...............................APPPOKPOOO", "OOBOKSOGGGPO..............................OPPPOKOOOO", "OOMOOOOPPGOO..............................OGPPOOOOBO", "OMMBOOSPPPOO..............................GGPPOOOBBO", "OBMBOOSAAAAO..............................AAAAOOOBOO", "OOBOOOOKKKAO..............................KKIOOOOBOO", "OOBOOOOOOKAO..............................SSOOOOOOO.", "OOOOOOOOOOAO..............................OOOO.OOO..", ".OOOOO.OOOOO..............................OOOO.OO...", "..OOOO.OOBOO..............................OBOO......", ".......OOBOO..............................OBOO......", ".......OOOOO..............................OBOO......", "........OOOO..............................OOO.......", "........OOOO..............................OOO.......", "..........OO..............................O........."]}], "back": [{"ox": 23, "oy": 1, "palette": {"O": "#1B120E", "A": "#A9B4E1", "B": "#473742", "C": "#6A73AB", "D": "#947648", "E": "#D5DCF4", "F": "#808BC1", "G": "#4A4A6F", "H": "#C7BEBB", "I": "#775A36", "J": "#8384A2", "K": "#584650", "L": "#C5CCEA", "M": "#99A3CE", "N": "#42405E", "P": "#5A6297", "Q": "#747DB7", "R": "#9BA7DB", "S": "#7C674B", "T": "#4F3E49", "U": "#8C97CA", "V": "#B7C1EB"}, "rows": ["........OOOOOO.....................OOOO..........", "........OOGGOO...OOOOOOOOOOOOOO...OOGGOO.........", "......OOONGGOO.OOOOOOOOOOOOOOOOOOOOOGGOOOOO......", "....OOOOONNOOOOOOOBBTKTBBBBTBOOOOOOGNGGOOOOO.....", "..OOOOTOONOONOOOBTTKKKBBBTTKKKTOOOOGNOGOOOOOO....", "..OOOOOOOORAOOOBBBTTTTBBBBTTTTTTBBOOOOOOOOOOOO...", ".OOOOEEAOQFMOOBBBBTTBBBOOBTTTTTBBBOOOVLMAELOOOO..", ".OOPUEERAEQPOBBBTKKKKTBBBBTKKKKKTBOOOVEMMELOOOO..", "OOFUFAAULLMOOBTTKKKKTTTBBBKKKKKKKTBOOMLLURMFVOOO.", "OOVEVFJQUUOOOBTTKKKKTTTBBTKKKKKTBOOOOOFFCCULLUOO.", "OOOVRQCCFPOOOOBBTKKKKKTBBBTKTTBBBTTBOOPUQPQRAFOO.", "OOOOFUQRVMOOOBTTKKKKKKTTBBTTTTKKKKKTBOALRCFQQOOO.", ".OOORVQRVMOOBBTKKKKTTBTTBBBTKKKKKKKTOOVEVCRROOO..", ".OOOFQOOQOOOBBBBTKKKKTTBBBKKKKKKKKTBOOOUFOUAMOO..", "..OOMJOUMOOOBBTTKKTKKKTTBTKKKKKTTBBTBOOCCGOCOO...", "..OOLADLAOBBOBTKKKKKTTBBBBBTKKKTBTTTTOOMAIJFO....", "...OOOOCOOOTBOBTKKKKKKTTOBKKKTTKKKKTOOOOJSHOO....", "..OOCPOPOOOOTTBBTTTTTTBOOOBKKKKKKTBBOOOOOOOPOO...", ".OOQCPPCOOOOBTKKKKKKTTOTOOBTTTTTTBBTBOOOPOPCCOO..", ".OOFQOPCOOBBBTTTKKKKTBBTOOTTTKKKKKTTBBOOPOCQFOOO.", "OOMAQOCQOOBTTTTTTTBBBBTTBBTKBBTKKKTBBOOOQOOFAROO.", "OOFAFOQFOOOBTTTTTOOTTBKTBBTKKBOBTTTTBOOOQPOUVVOOO", "OFQCCOQFOOOOBBOOOOTTBTKTTTTKKTBOOOOBOOOOUCOORUCOO", "OOCCOOFROOOOOOTTBBKTTKKTTTBKKKTBTBOOOOOOMQOOFQOOO", "OOOCOOUAOOOBBTKTBTKKKKTBBTOTKKKBTTOBBOOOAFOOCCOO.", ".OOOOORVOOOOOTKTTKTKKKTOBTBTKKKBTTBOBOOOAROOOOO..", "..NOOOAVOOOOOTTBTKTKKTTOBTBBKKKTBTTOBOOOAROOOO...", "..OOOOAVMOOOOTTTTTTKKTTOTTTBKKKTBBTBBOOORRFOOO...", "..OOOQAVUOOOOBTTTBTKKTBBTKTBKKKKTOBBOOOORRUOOO...", "..OTOUVVUOBOOTTTBBTKKTBTTKKBTKKKTOOBBOOOAAAOTOO..", ".OOKOMVVMOOOOTTBOBKKKTBTKKKBBTKKTOOBBOOOVVVOBOO..", "OOOTOMVVAOOOBTBOOTKKKTOTKKKTOTKTTBOOBOOOVVMOBOOO.", "OOTTOOVVVOOOBBOOTKKKTBBKKKKTOBKTTTBOBBOOVVMOBTOO.", "OOTBORVVVOOOBBOBTKTTTOTKKKKKOOTKTTBOOBOOVVMOBTOO.", "OTTOORVVVOOBBOOTKKTTBOBKKTKKBOTTTKBBOOOOVVROOTTO.", "OTBOOAVVVOOBBOBKKTTBOOTKTTKKTOBBTKTBOOOOVVVOOBOO.", "OBBOOVVVVOOBOOTKKTBBOBTKTTKKTOOBBKTTOOOOVVLOOBOO.", "OOBBOAVVVOOOOOTKTBOBOBTKKKKKTOOOOTTBOOOVVVVOOBOO.", "OOOBOVVVVOOOOOTTBOOBOBTKKKTKTOOBOBBBBOOAVVVAOOOO.", ".OOBOVVVVOOOOTTTOOBBOBTTKKTTTOOBOOBBOOOAVAAAOOO..", "..OOOAARAOOOOTTBOOBOOBBTTTTTTOOBOOBBOOOOVAAROOO..", "...OOARRROOOOTBBOOBBOOBTTTBBBOBBOOOBOOOOAAAROOOO.", "..OOOARRROOOOBBOOOBBOOBBTTBBOOBOOOOBOOOAARRROBOO.", ".OOTOMUUAOOOOBBOOOOOOOOBTTBOOOOOOOBBOOOURRRUOTTOO", ".OOTOUFFRROOOOOOOOOOOOOBTTOOOOOOOOOOOBOURUUFOTTOO", ".OBBOOOFUUO..OOOOOOOOOOOOOOOOOOOOOOOBOOFUUOOOBBOO", ".OBBOOOOOOO...OOOO..OOOOOOOOOO.OOOO..OOFUOOOOOOOO", ".OOBOOBOOOO..........................OOOOOOOOOOOO", ".OOOOOOOOO............................OOOOOOOOOO.", "..OOOOO...................................OOOOO..", "....OO.....................................OO...."]}]},
  top: {
    sleeves: {
      outlineRadius: 4.35,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        // Wide frosted ice-blue sleeves with delicate white blossom cuff accents
        { ratio: 0.78, radius: 3.3, color: '#9FB6E5', endCapRadius: 3.15, endCapColor: '#5A6B9F', cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#F8FBFF', glintDy: -1, glintColor: '#C8D9F6' } },
        { ratio: 0.64, radius: 3.35, color: '#C8D9F6' },
        { ratio: 0.56, radius: 2.8, color: '#E2ECFC' },
        { ratio: 0.54, radius: 1.4, color: '#F8FBFF', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
    },
    front: [
      {
        // Indigo bodice w/ white-navy cross collar, ice-blue sleeves & waist obi (ox=36, oy=49, w=24)
        ox: 36,
        oy: 49,
        palette: QUY_CO_V2_PALETTE,
        rows: [
          '....OOOO........OOOO....',
          '...OLNWWO......OWWNLO...',
          '..OIINWWWO....OWWWNIIO..',
          '..OIINNIWWO..OWWINNIIO..',
          '.OIIINNWWMMWWMMWWNNIIIO.',
          '.OIIINNNWMMMMMMWNNNIIIO.',
          '.OIIINNNMMMDNMMMNNNIIIO.',
          '.OMMMNNNMMMDWMMNNNNMMMO.',
          '.OMMMNNNMDDMNMMNNNNMMMO.',
          '.OMMMNNNNDMNNNNNNNNMMMO.',
          '.ONNNMMNNNNNNNNNNMMNNNO.',
          '..ONNNNNNNNNNNNNNNNNNO..',
          '..ODDDDDDDDDDDDDDDDDDO..',
          '..OIIIIIIIIIIIIIIIIIIO..',
          '..OIWWIIIIIIIIIIIIWWIO..',
          '..ODDDDDDDDDDDDDDDDDDO..',
          '..OKKKKKKKKKKKKKKKKKKO..',
          '..ONNNNNNNNNNNNNNNNNNO..',
          '..ODDDDDDDDDDDDDDDDDDO..',
        ],
      },
    ],
    back: [
      {
        // Ice-periwinkle upper back w/ crisp indigo collar & dark navy obi belt (ox=36, oy=49, w=24 mirrored)
        ox: 36,
        oy: 49,
        mirrored: true,
        palette: QUY_CO_V2_PALETTE,
        rows: [
          '....OOOOOOOO',
          '...OIIIIIIII',
          '..OLLLLLLLLL',
          '..OIIIIIIIII',
          '.OLIIIIIIIII',
          '.OLLLLIIIIII',
          '.OLLLLLLIIII',
          '.OLLLLLLLLLL',
          '.OLMMLLLLLLL',
          '.OMMMMLLLLLL',
          '.OMMMMMLLLLL',
          '..ONNNNNNNNN',
          '..ODDDDDDDDD',
          '..ODDDDDDDDD',
          '..OKKKKKKKKK',
          '..ODDDDDDDDD',
          '..OKKKKKKKKK',
          '..ONNNNNNNNN',
          '..ODDDDDDDDD',
        ],
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        // Left-hip ice-blue sash knot + white daisy brooch, gold beads & gold tassel (ox=37, oy=62, w=22)
        ox: 37,
        oy: 62,
        palette: QUY_CO_V2_PALETTE,
        rows: [
          '..OOOO................',
          '.OIIIIO...............',
          '.OLWWILO..............',
          '.OKDDDDDO.............',
          '..OOIIOO..............',
          '...OYYO...............',
          '..OOWWOO..............',
          '.OWWWWWIO.............',
          '.OWWYYWIO.............',
          '..OWWWWO..............',
          '...OYYO...............',
          '...OGYO...............',
          '...OYYO...............',
          '..OGYYGO..............',
          '..OYYYYO..............',
          '..OGYYGO..............',
          '...OOOO...............',
        ],
      },
    ],
    frontSit: [
      {
        ox: 37,
        oy: 62,
        palette: QUY_CO_V2_PALETTE,
        rows: [
          '..OOOO................',
          '.OIIIIO...............',
          '.OLWWILO..............',
          '.OKDDDDDO.............',
          '..OOIIOO..............',
          '...OYYO...............',
          '..OOWWOO..............',
          '.OWWWWWIO.............',
          '.OWWYYWIO.............',
          '..OWWWWO..............',
          '...OYYO...............',
          '..OYYYYO..............',
          '...OOOO...............',
        ],
      },
    ],
    back: [
      {
        // Deep midnight-indigo back obi bow w/ folded ribbon tails (ox=41, oy=62, w=14 mirrored)
        ox: 41,
        oy: 62,
        mirrored: true,
        palette: QUY_CO_V2_PALETTE,
        rows: [
          '.OOOO..',
          'ODNNDO.',
          'ONMMNDO',
          'ONNNNDO',
          'OKKKKDO',
          '.OOKDO.',
          '.ODNNO.',
          'ODNNDO.',
          'ODNKDO.',
          'ODKKO..',
          '.OOO...',
        ],
      },
    ],
    backSit: [
      {
        ox: 41,
        oy: 62,
        mirrored: true,
        palette: QUY_CO_V2_PALETTE,
        rows: [
          '.OOOO..',
          'ODNNDO.',
          'ONMMNDO',
          'ONNNNDO',
          'OKKKKDO',
          '.OOKDO.',
          '.ODNNO.',
          'ODNNDO.',
          'ODKKO..',
          '.OOO...',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#3E4B7A',
    shadeColor: '#283157',
  },
  bottomSkirt: {
    front: [
      {
        // Pleated indigo A-line skirt w/ crisp pale ice-blue central slit & lavender-white floral hem (ox=32, oy=67, w=32 mirrored => y=67..88)
        ox: 32,
        oy: 67,
        mirrored: true,
        palette: QUY_CO_V2_PALETTE,
        rows: [
          '.....OKKKKKKKKKK',
          '....ODNNNNNNNDII',
          '....ONNMNNNNNDII',
          '....ONNMNNNNKDII',
          '...OONNMNNNNKDII',
          '...ONNNMNNNNKDII',
          '...ONNNNNNNNKDII',
          '..OONNNNNNNNKDII',
          '..ONNDNNNNNNKDII',
          '..ONNDMNNNNNKDII',
          '..ONDDNNNNNWKDIL',
          '.OONDDIWNWNWKDIL',
          '.ONNDWIWWLNWKDIL',
          '.ONNDIWWINWWKDIL',
          '.ONDDIINWNWNKDLL',
          'OONDWWNNWIWNKDLL',
          'ONNDWIINWWNNKDLL',
          'ONDDDIWWNDIWKDLL',
          'ODDDDDWWDDIWDDDD',
          'ODDDDDDDDDDDDDDD',
          '.OOOOOOOOOOOOOOO',
        ],
      },
    ],
    back: [
      {
        ox: 32,
        oy: 67,
        mirrored: true,
        palette: QUY_CO_V2_PALETTE,
        rows: [
          '.....OKKKKKKKKKK',
          '....ODNNNNNNNNND',
          '....ONNMNNNNNMND',
          '....ONNMNNNNNMND',
          '...OONNMNNNNNMND',
          '...ONNNMNNNNNNND',
          '...ONNNNNNNNNNND',
          '..OONNNNNNNNNNND',
          '..ONNDNNNNNDNNND',
          '..ONNDMNNNMDNNND',
          '..ONDDNNNNNNWNND',
          '.OONDDIWNWNWWNND',
          '.ONNDWIWWLNWWNDD',
          '.ONNDIWWINWWNIDD',
          '.ONDDIINWNWNIIDD',
          'OONDWWNNWIWNIWDD',
          'ONNDWIINWWNWWIDD',
          'ONDDDIWWNDIWWIDD',
          'ODDDDDWWDDIIWDDD',
          'ODDDDDDDDDDDDDDD',
          '.OOOOOOOOOOOOOOO',
        ],
      },
    ],
    frontSit: [
      {
        ox: 32,
        oy: 67,
        mirrored: true,
        palette: QUY_CO_V2_PALETTE,
        rows: [
          '.....OKKKKKKKKKK',
          '....ODNNNNNNNDII',
          '....ONNMNNNNKDII',
          '...OONNMNNNNKDII',
          '...ONNNMNNNNKDII',
          '..OONNNNNNNNKDII',
          '..ONDDNNNNNWKDIL',
          '.OONDDIWNWNWKDIL',
          '.ONNDWIWWLNWKDIL',
          '.ONDDIINWNWNKDLL',
          '.ONDDDIWWNDIWKDL',
          '.ODDDDDWWDDIWDDD',
          '..OOOOOOOOOOOOOO',
        ],
      },
    ],
    backSit: [
      {
        ox: 32,
        oy: 67,
        mirrored: true,
        palette: QUY_CO_V2_PALETTE,
        rows: [
          '.....OKKKKKKKKKK',
          '....ODNNNNNNNNND',
          '....ONNMNNNNNMND',
          '...OONNMNNNNNMND',
          '...ONNNMNNNNNNND',
          '..OONNNNNNNNNNND',
          '..ONDDNNNNNNWNND',
          '.OONDDIWNWNWWNND',
          '.ONNDWIWWLNWWNDD',
          '.ONDDIINWNWNIIDD',
          '.ONDDDIWWNDIWWID',
          '.ODDDDDWWDDIIWDD',
          '..OOOOOOOOOOOOOO',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // White socks + indigo-blue & ivory embroidered traditional slippers
      { kind: 'rect', dx: 1, dy: -8, w: 5, h: 4, color: '#F8FBFF', backColor: '#C8D9F6' },
      { kind: 'rect', dx: 1, dy: -5, w: 5, h: 1, color: '#9FB6E5', backColor: '#5A6B9F' },
      { kind: 'rect', dx: 0, dy: -4, w: 7, h: 3, color: '#3E4B7A', backColor: '#283157' },
      { kind: 'rect', dx: 1, dy: -3, w: 5, h: 1, color: '#9FB6E5', onlyFront: true },
      { kind: 'rect', dx: 2, dy: -2, w: 3, h: 1, color: '#F8FBFF', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
  vfx: {
    hairFrontSparkles: [
      { x: 25, y: 17, period: 1900, phase: 0.05, kind: 'bling', size: 'medium', tone: 'cyan' },
      { x: 70, y: 17, period: 2050, phase: 0.45, kind: 'bling', size: 'medium', tone: 'pearl' },
      { x: 23, y: 31, period: 2250, phase: 0.72, kind: 'jewel', tone: 'cyan' },
      { x: 72, y: 31, period: 2250, phase: 0.28, kind: 'jewel', tone: 'cyan' },
    ],
    hairBackSparkles: [
      { x: 28, y: 20, period: 1950, phase: 0.16, kind: 'bling', size: 'medium', tone: 'cyan' },
      { x: 67, y: 20, period: 2100, phase: 0.56, kind: 'bling', size: 'medium', tone: 'pearl' },
    ],
    chestFrontSparkles: [
      { x: 40, y: 74, period: 1950, phase: 0.12, kind: 'bling', size: 'small', tone: 'gold' },
      { x: 58, y: 81, period: 2100, phase: 0.52, kind: 'bling', size: 'medium', tone: 'cyan' },
      { x: 37, y: 83, period: 2250, phase: 0.85, kind: 'jewel', tone: 'pearl' },
    ],
    chestBackSparkles: [
      { x: 48, y: 68, period: 2000, phase: 0.24, kind: 'bling', size: 'small', tone: 'pearl' },
      { x: 59, y: 82, period: 2150, phase: 0.68, kind: 'bling', size: 'small', tone: 'cyan' },
    ],
    motes: [
      { x: 29, y: 75, period: 2550, phase: 0.14, rise: 14, color: '#93C5FD', maxAlpha: 0.85 },
      { x: 66, y: 72, period: 2750, phase: 0.52, rise: 15, color: '#E0F2FE', maxAlpha: 0.80 },
      { x: 33, y: 46, period: 2950, phase: 0.81, rise: 12, color: '#BFDBFE', maxAlpha: 0.75 },
    ],
  },
};

const QUY_CO_V3_PALETTE: Record<string, string> = {
  O: OUTLINE,
  R: '#C4383F', // Vibrant crimson lacquer red robes
  H: '#DF5F64', // Warm vermilion-red cloth highlight
  S: '#8C2229', // Deep burgundy shadow fold
  W: '#FFF5F6', // Crisp white cross-collar & sakura petals
  P: '#F9B4C0', // Blush pink sakura blossom inner edge
  C: '#342F3A', // Obsidian slate-charcoal inner panel & obi
  B: '#4B4554', // Charcoal fabric sheen
  K: '#211D25', // Deep charcoal pleat fold & back bow shadow
  Y: '#FACC15', // Rich gold-corded knot & twin tassels
  G: '#D97706', // Warm amber-gold cord shadow
};

const QUY_CO_V3_DEF: UnifiedOutfitDefinition = {
  id: 'quy_co_truyen_thong_v3',
  setId: 'quy_co_truyen_thong_v3',
  topId: 'quy_co_truyen_thong_v3_top',
  bottomId: 'quy_co_truyen_thong_v3_bottom',
  hairStyle: 'quy_co_truyen_thong_v3_hair',
  hair: {"front": [{"ox": 21, "oy": -5, "palette": {"O": "#1B120E", "A": "#BB644E", "B": "#F8ECEF", "C": "#4B3A43", "D": "#684F54", "E": "#883B3E", "F": "#987871", "G": "#984649", "H": "#C46271", "I": "#956958", "J": "#5A454C", "K": "#A45864", "L": "#815C48", "M": "#D56860", "N": "#F1DCE5", "P": "#824A4C", "Q": "#B04B50", "R": "#865A5D", "S": "#6D473C", "T": "#C45F60", "U": "#B85C62", "V": "#A35250"}, "rows": ["...................OOOOOOOOO.......................", "..................OOOOCCCOOOOO.....................", ".................OOOJCCJCCOOOOO....................", "................OOCJJCCJCOOOCOOOO..................", "...........OOO.OOCCJCOOOOOCCCCCCOOOO..OO...........", ".....OOOOOOOOOOOOCCCOOOOOOOOOCCCCOOOOOOOOOOO.......", "....OOOOOOOUHOOOOOOOOOOOOOOOOOOOOOOOOOOUOOOOO......", "....OOCCCOOTHOOOOOOOOOCCCCCJJCCOOOOOOOUTOOOCOO.....", "...OOJJOOOOQQE.VOOCCJCCCCCCCJJJCCOOVOEGVOOOOCOO....", "...OOJJOKMVEQQT.OOCJDJJCCCCJJJJJCCOVHGEEGVOOCOO....", "...OOJJOUMVIVGQOOCCCCJCCCCCOOCCJCCOOVVPVQTOOJOO....", ".OOOOOCOOOVVGVOOOCCCCCCCCCOOCCCCCCCOOVAVQVOOCOO....", "OOOOOOOOQOPHU.OOCJJJCCOOCCOOCCJJJJCCOMAGRROOOOOOO..", "OOCCCOOQTOOOOOOJJJJCJJCCCCCOCJJJDDJCOOTORNBNOOOOOO.", "OCJCOKOQQGOOOOCJJJJJJCCCCCCOCJJJJJJJOOOORKUUKOKUOO.", "OCCOOUGEEQHOOCJJJJJJJCJJCCJJJCJDJJJJJCOO.KAAARVUOO.", "OOCOTTGOOQUOOCJCJDJJJJJJJJJJJJCJDJJJJCO...AAAOOGOO.", "OOOOOUVOVGOOCCCJDDJJJJJJJJJJJJJJJJJJCCCOOHTUT.OOOOO", "COOOOEEOHUOOCCJDDDJJJJJJJCJJJJJJJDDJCCCOO..OO.RODOO", ".OOOOOOOOOOOCOJDRJJJJJJJJCJJJJDDJDDDCCCOOK.OOOOOOO.", ".OO.POOOOOOCCCDDDJRDDJDDJOJDJJDDJJDDJCCCOOOOOOOOOOO", ".OORELIOOOCCCJJDJDRRDDDDJOJDDDDRDJDDJCOCCOOGOOOOOOO", "OOOGPLL.OOCCCJJJJDRRRDRDOOJRDDDDDJCJJCCCCOUVOGKOOCO", "OOHKRLR.OOCOCJJJJJDDDJDJODODDDJJJJCCJJCCCOGOOOKOOOO", "OOROOOOOOCCCJJJJJJJJJDDCO.JJDJJJJJJCJJCOCOOODOOOOOO", "OOOOOOOOOCCCJJCJJJJJJJJJO.OJDJJJJJJCCJCCCCOOOOOOOO.", ".OOOOOOOOCOCJCCJJJJJJJJOI.RJJJJJJJJCCCCOCCOOBDOOO..", "..OOOROOOCOCCCJJJJJJJDJO...OJJJJJJJJCCCOOOOOOOOCO..", "...OOOOOOOOCCCJJJJJJJJJ.....JJJJCJJJJCCOOOOOOOOCOO.", "...OOOOOOOOCOCJJJJJJDJO.....OJDJJJJJCCCOOOOOOOOOOO.", "...OOOOOOOOOCCJCJJCJDJ......SJJDJCJJCCCOOOOOOOOOPO.", "..OOSROOOOOCCCCCJJOJJO.......IJJJCCCCCCCOOOOLLOOKOO", "..OOOLOOOOOCCCOCCJJCR.........OJJJCCCOCCOOOOOOOOPOO", "...OOOOOOOCCCOCCOJOO...........OOJJCCOOCOOOOIOOOLOO", "..OOOSOOOOCCOCCCOOO.............OOJCCCOOOOOOOOOOROO", "..OOOLOOOOOOC............................O.OOOOL.OO", "..OOLLOOOOOOO............................PIOPPOOIOO", "..OO.IOOOROOO..............................LIFOORVO", "..OO..OOOO.OO..............................I..OOIOO", "..OOIIOOOOOCC...............................LIOOOOO", ".OO.ILOO.OOOC...............................SIOOO..", ".OOOILOO..OO...............................LSLOO...", "..OOOOOO...O...............................OOOOO...", "...OOOO.....................................OO.....", "...........O.......................................", "..........OO.......................................", ".........OOO.......................................", "........OOOO.......................................", "........OOCC..............................O........", "........OCCO..............................O........", "........OOCO..............................O........", "........OOCO..............................O........", "........OOOO.......................................", ".........OOO......................................."]}], "back": [{"ox": 24, "oy": -3, "palette": {"O": "#1B120E", "A": "#A9484F", "B": "#EDE9E6", "C": "#493943", "D": "#CCB3B1", "E": "#97807B", "F": "#D06671", "G": "#5E4B54", "H": "#863F33", "I": "#926B59", "J": "#B95B66", "K": "#54414B", "L": "#CA5E6A", "M": "#E5DCDA", "N": "#865846", "P": "#954145", "Q": "#9B4929", "R": "#816560", "S": "#A8535B", "T": "#D3C1C0", "U": "#714C33", "V": "#BC555B"}, "rows": [".................OOOOOOOOOOOOO..................", "................OOOOOCCOOCOOOOO.................", "...............OOOCCCCOOKKCOOOOO................", "..............OOOCCKKKCKKKCCCCCOO...............", "..............OOOCKKKCKGGKKCOCCOOOO...OOOO......", "......OO.....OOOCKGGKCGGGKKKCOKOOOOOOOOOOOO.....", ".....OOOO....OOCKGGGCCGGGGGKCCKCOOOOOOVFVOO.....", "....OOOSOOOOOOCCCKGKOCGGGGGKKCKCCOOOOOAVVAOO....", "....OOFFOOOOOOOCCKKKOCKKKKKKCCKCCOOOVSOAVAOOO...", "....OSJVPSJOOOOCCCKKOCKKKKCCCCCCCOOOAAPPOOOOO...", "...OOPPPPVSOCCOCCCCKOCCCCCCCCOCOOOOOOAAAOOVSOO..", ".OOOOOOOPSOCCCOOOOCCCOCCCOCCOOCOOOOOOOOAFVAOOOOO", "OOOOOOFOOOOCCCOOOOOCCOCCOOOOOOOOOOOOOOOPFAOOAVOO", "OJFJOPLOOOOCCKKCOOOOOOOOOOOOOOOOCCCOOFVPPHOOALJO", "OJLVPPAOLJOKGGKCOOOOOOOOOOOOOCKGKKCOSLVPUQAOPSOO", "OOOOPPHPLVOOKKCCCCCCCOOCCOOCCCCKKKCOASAPHHPPOOOO", "OOOJAPAPAVOOOCKGGKCCCOCKKKOCOCKCCOOOOOALAAFJAOO.", "OOJLVVLAPOOCCKGGGKOOOOCKKCOOOOCKKCCOOOVLSOJJSOO.", "OOOOOOLVAOCKGGGGCCCCOOOKOOOOCCKGGGGKCOOOOOOOOOO.", ".OOOOOOOOCCKGGGCOCCCCCOOOOOOKKGGGGGKOCOOOOOOOO..", "OOOHNOSOOKOKKGKKKKOOCCOCKKCOOKGGKGKKKCOOPPONSOO.", "OOPOOOJSOCOIINOKGCOCKKKCKKKCOOKKOOOKCCOOJOOOJOOO", "OOSOOOJOOKKOINOCKOCGGGKKKGKKCOCCONIOKKOOAPOOSSOO", "OOOOGOOOCKGGOOOCOOKGGKKGGGKKKOOKONOKKCOOOOOOOOO.", "OOOOGOOOCKGGCOOCOCGGGGKGGGKKGKOKKOOKKCOOOOOOOO..", "..OOMOOCCKGGKKKCOKGGGGGGGGGGGKOCCCKKKOOOON.OO...", "..OODOOCCCKGKKKCOKKGKKKKGGGGKCOCCKGKCOOOOOGOO...", "..OOOOOCKOCKKKCCOKKGKKKKGGKKKCOOKKGKCOCOOOBOO...", "..OOBOOOCOOKKKCOOCKKKCKKGKKKKOOOKKKCOOCOOOBOO...", "..OOMOOOCCOCKKKCOCCKKCKKKKCCKCOOCKKCOCCOOOROO...", "..OONOOOCCOOCKKKOOCCKCCKKCCCCCOCCKCOCCCOOOIOO...", ".OORTOOOCKCOOCKCCOOOCOOCCCOOOOOCCCCOCKCOOOROO...", ".OOOMOOOKKCOOOOCCOOOOOOOOOOOOOCCCOOCKKCOOOROO...", "..OOGOOOCKKKOOOOOOOOOOOOOOOOOOOOOOOKKCCOOGEOO...", "..OO.IOOCKKKKOOOOOOOOOOOOOOOOOOOOOKCCCOOOO.OO...", "..OOUOOCCCKKKCOOOOKKKKKCCCOOOCOCCKKCOCOONN.OO...", ".OOO.OOOOOKGGKCOCCKGGKKCCCKCOCOOKKKOOCOONNIOO...", ".OO..OOOOOOCKCOCCKKGKCCCKKKOCKCOCCCOCCOONNU.O...", ".OO....OOCOOOOOCKKKKCCKKKKCCKKCOOOOCCOOO..OIO...", ".OOIN..OOCCCOOCKKKKCKKKGKKCKKKCOOOOCOOOOOOOOO...", ".OOONOOOOOCCOOCCCCCCKGKGKCKKKKOOOOOCOOOOOOOOO...", "..OOOO.OOOOOOOCCCOOKKKKGKKKKKCOOOOCOOOOO........", ".......OOOOOOOCCOCCKKKKKKKKKCOOOCOOOOOO.........", "........OOOOOOOOCCCCCCCCKKCOOOOOOOOOOO..........", ".........OOOOOOOOOCOOOCCCOOOOOOOOOOOO...........", "...........OOOOOOOOOOOOOOOOOOOOOOOO.............", ".............OOOOOOOOOOOOOOOOO..................", "...............OOOOOOOOOOOO.....................", "..................OOOOO........................."]}]},
  top: {
    sleeves: {
      outlineRadius: 4.35,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        // Wide flowing crimson kimono sleeves w/ sakura petals
        { ratio: 0.78, radius: 3.3, color: '#8C2229', endCapRadius: 3.15, endCapColor: '#C4383F', cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#FFF5F6', glintDy: -1, glintColor: '#F9B4C0' } },
        { ratio: 0.64, radius: 3.35, color: '#C4383F' },
        { ratio: 0.56, radius: 2.8, color: '#DF5F64' },
        { ratio: 0.54, radius: 1.4, color: '#F9B4C0', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
    },
    front: [
      {
        // Crimson sakura overcoat over obsidian inner vest, white cross-collar & charcoal obi (ox=36, oy=49, w=24)
        ox: 36,
        oy: 49,
        palette: QUY_CO_V3_PALETTE,
        rows: [
          '....OOOO........OOOO....',
          '...ORRWO........OWRRO...',
          '..ORRRWWO......OWWRRRO..',
          '..OHRRRWWO....OWWRRRHO..',
          '.OHHRRRWWRROORRWWRRRHHO.',
          '.ORRRRRWWRRRRRRWWWRRRRO.',
          '.ORRWWRRRRWSSWRRRWRRWRO.',
          '.ORWWPRRRRRWWWRRRRPRWRO.',
          '.ORRRRRRRCCSSCCRRRRRRRO.',
          '.ORRRRRRCCCCCCCCRRRRRRO.',
          '.OSSRRRRCCCCCCCCRRRRSSO.',
          '..OSRRRRCCCCCCCCRRRRSCO.'.replace('CO','SO'),
          '..OCCCCCCCCCCCCCCCCCCO..',
          '..OKKKKKKKKKKKKKKKKKKO..',
          '..OCBCCCCCCCCCCCCCCBCO..',
          '..OKKKKKKKKKKKKKKKKKKO..',
          '..OCCCCCCCCCCCCCCCCCCO..',
          '..ORRRRRCCCCCCCCRRRRRO..',
          '..OSSSSSKKKKKKKKSSSSSO..',
        ],
      },
    ],
    back: [
      {
        // Center obsidian panel flanked by crimson sakura sleeves/side panels & charcoal obi (ox=36, oy=49, w=24 mirrored)
        ox: 36,
        oy: 49,
        mirrored: true,
        palette: QUY_CO_V3_PALETTE,
        rows: [
          '....OOOOOOOO',
          '...ORRRRRRRR',
          '..ORRRCCCCCC',
          '..ORRRCCCCCC',
          '.OHRRRCCCCCC',
          '.ORRWWCCCCCC',
          '.ORRWPCCCCCC',
          '.ORRRRCCCCCC',
          '.ORRRRCCCCCC',
          '.OSSRRCCCCCC',
          '.OSSSRCCCCCC',
          '..OSSSCCCCCC',
          '..OCCCCCCCCC',
          '..OKKKKKKKKK',
          '..OCBCCCCCCC',
          '..OKKKKKKKKK',
          '..OCCCCCCCCC',
          '..ORRRCCCCCC',
          '..OSSSCCCCCC',
        ],
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        // Centered gold rope knot & twin hanging golden tassels over black obi & skirt (ox=43, oy=62, w=10 mirrored)
        ox: 43,
        oy: 62,
        mirrored: true,
        palette: QUY_CO_V3_PALETTE,
        rows: [
          '.OOOO',
          'OYYGO',
          'OYOYO',
          '.OOYO',
          '.OYO.',
          '.OGO.',
          '.OYO.',
          '.OYO.',
          '.OGO.',
          'OYYYO',
          'OYGYO',
          'OGGGO',
          '.OOO.',
        ],
      },
    ],
    frontSit: [
      {
        ox: 43,
        oy: 62,
        mirrored: true,
        palette: QUY_CO_V3_PALETTE,
        rows: [
          '.OOOO',
          'OYYGO',
          'OYOYO',
          '.OOYO',
          '.OYO.',
          '.OGO.',
          '.OYO.',
          'OYYYO',
          'OGGGO',
          '.OOO.',
        ],
      },
    ],
    back: [
      {
        // Plush obsidian-charcoal center obi bow w/ gold dot pattern (ox=41, oy=62, w=14 mirrored)
        ox: 41,
        oy: 62,
        mirrored: true,
        palette: QUY_CO_V3_PALETTE,
        rows: [
          '.OOOO..',
          'OKCCKO.',
          'OCBCCKO',
          'OCGYCKO',
          'OKKKCKO',
          '.OOKKO.',
          '.OKCCO.',
          'OKCCKO.',
          'OKCCKO.',
          'OKKKO..',
          '.OOO...',
        ],
      },
    ],
    backSit: [
      {
        ox: 41,
        oy: 62,
        mirrored: true,
        palette: QUY_CO_V3_PALETTE,
        rows: [
          '.OOOO..',
          'OKCCKO.',
          'OCBCCKO',
          'OCGYCKO',
          'OKKKCKO',
          '.OOKKO.',
          '.OKCCO.',
          'OKCCKO.',
          'OKKKO..',
          '.OOO...',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#342F3A',
    shadeColor: '#211D25',
  },
  bottomSkirt: {
    front: [
      {
        // Crimson sakura overcoat panels flanking deep charcoal central pleats (ox=32, oy=67, w=32 mirrored => y=67..88)
        ox: 32,
        oy: 67,
        mirrored: true,
        palette: QUY_CO_V3_PALETTE,
        rows: [
          '.....OKKKKKKKKKK',
          '....ORRRRROCCBCC',
          '....ORRRRROCCKCC',
          '....ORRWPROCCKCC',
          '...OORWPWWOCCKCC',
          '...ORRRPWROCCBCC',
          '...ORRRRRROCCKCC',
          '..OORRRRRROCCKCC',
          '..ORRHWRRROCCKCC',
          '..ORRWWPRROCCKCC',
          '..ORRSPPRROCCKCC',
          '.OORRRRSSROCCBCC',
          '.ORWWPRSSROCCKCC',
          '.ORPWPRRSROCCKCC',
          '.ORRWPRRSROCCKCC',
          'OORSSSSWPROCCKCC',
          'ORSSSWWPWROCCKCC',
          'OSSSWWWPRSOCCBCC',
          'OSSSSSSSSSOCCKCC',
          'OKKKKKKKKKOKKKKK',
          '.OOOOOOOOOOOOOOO',
        ],
      },
    ],
    back: [
      {
        ox: 32,
        oy: 67,
        mirrored: true,
        palette: QUY_CO_V3_PALETTE,
        rows: [
          '.....OKKKKKKKKKK',
          '....ORRRRROCCBCC',
          '....ORRRRROCCKCC',
          '....ORRWPROCCKCC',
          '...OORWPWWOCCKCC',
          '...ORRRPWROCCBCC',
          '...ORRRRRROCCKCC',
          '..OORRRRRROCCKCC',
          '..ORRWRRRROCCKCC',
          '..ORRWWPRROCCKCC',
          '..ORRSPPRROCCKCC',
          '.OORRRRSSROCCBCC',
          '.ORWWPRSSROCCKCC',
          '.ORPWPRRSROCCKCC',
          '.ORRWPRRSROCCKCC',
          'OORSSSSWPROCCKCC',
          'ORSSSWWPWROCCKCC',
          'OSSSWWWPRSOCCBCC',
          'OSSSSSSSSSOCCKCC',
          'OKKKKKKKKKOKKKKK',
          '.OOOOOOOOOOOOOOO',
        ],
      },
    ],
    frontSit: [
      {
        ox: 32,
        oy: 67,
        mirrored: true,
        palette: QUY_CO_V3_PALETTE,
        rows: [
          '.....OKKKKKKKKKK',
          '....ORRRRROCCBCC',
          '....ORRWPROCCKCC',
          '...OORWPWWOCCKCC',
          '...ORRRPWROCCBCC',
          '..OORRRRRROCCKCC',
          '..ORRSPPRROCCKCC',
          '.OORRRRSSROCCBCC',
          '.ORWWPRSSROCCKCC',
          '.ORRWPRRSROCCKCC',
          '.OSSSWWWPRSOCCBC',
          '.OSSSSSSSSSOCCKC',
          '..OOOOOOOOOOOOOO',
        ],
      },
    ],
    backSit: [
      {
        ox: 32,
        oy: 67,
        mirrored: true,
        palette: QUY_CO_V3_PALETTE,
        rows: [
          '.....OKKKKKKKKKK',
          '....ORRRRROCCBCC',
          '....ORRWPROCCKCC',
          '...OORWPWWOCCKCC',
          '...ORRRPWROCCBCC',
          '..OORRRRRROCCKCC',
          '..ORRSPPRROCCKCC',
          '.OORRRRSSROCCBCC',
          '.ORWWPRSSROCCKCC',
          '.ORRWPRRSROCCKCC',
          '.OSSSWWWPRSOCCBC',
          '.OSSSSSSSSSOCCKC',
          '..OOOOOOOOOOOOOO',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // White socks + black & crimson traditional slippers
      { kind: 'rect', dx: 1, dy: -8, w: 5, h: 4, color: '#FFF5F6', backColor: '#CBD5E1' },
      { kind: 'rect', dx: 1, dy: -5, w: 5, h: 1, color: '#C4383F', backColor: '#8C2229' },
      { kind: 'rect', dx: 0, dy: -4, w: 7, h: 3, color: '#211D25', backColor: '#151218' },
      { kind: 'rect', dx: 1, dy: -3, w: 5, h: 1, color: '#C4383F', onlyFront: true },
      { kind: 'rect', dx: 2, dy: -2, w: 3, h: 1, color: '#FACC15', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
  vfx: {
    hairFrontSparkles: [
      { x: 25, y: 17, period: 1850, phase: 0.04, kind: 'bling', size: 'medium', tone: 'gold' },
      { x: 70, y: 17, period: 2050, phase: 0.39, kind: 'bling', size: 'medium', tone: 'pink' },
      { x: 22, y: 31, period: 2200, phase: 0.72, kind: 'jewel', tone: 'gold' },
      { x: 73, y: 31, period: 2200, phase: 0.25, kind: 'jewel', tone: 'pink' },
    ],
    hairBackSparkles: [
      { x: 27, y: 20, period: 1950, phase: 0.14, kind: 'bling', size: 'medium', tone: 'gold' },
      { x: 68, y: 20, period: 2100, phase: 0.56, kind: 'bling', size: 'medium', tone: 'pink' },
    ],
    chestFrontSparkles: [
      { x: 48, y: 69, period: 1900, phase: 0.15, kind: 'bling', size: 'small', tone: 'gold' },
      { x: 36, y: 79, period: 2100, phase: 0.54, kind: 'bling', size: 'medium', tone: 'gold' },
      { x: 60, y: 81, period: 2250, phase: 0.85, kind: 'jewel', tone: 'pink' },
    ],
    chestBackSparkles: [
      { x: 48, y: 68, period: 1950, phase: 0.22, kind: 'bling', size: 'small', tone: 'gold' },
      { x: 37, y: 81, period: 2150, phase: 0.67, kind: 'bling', size: 'small', tone: 'pink' },
    ],
    motes: [
      { x: 29, y: 74, period: 2500, phase: 0.12, rise: 14, color: '#FACC15', maxAlpha: 0.85 },
      { x: 66, y: 72, period: 2700, phase: 0.48, rise: 15, color: '#FCA5A5', maxAlpha: 0.82 },
      { x: 33, y: 46, period: 2900, phase: 0.78, rise: 12, color: '#FEF08A', maxAlpha: 0.75 },
    ],
  },
};

const QUY_CO_V4_PALETTE: Record<string, string> = {
  O: OUTLINE,
  W: '#FFFFFF', // Pure white silk robe & ocean sea-foam crests
  I: '#E3ECFC', // Ice-silver silk pleat shading
  S: '#A3B8EC', // Soft sky-blue wave wash
  B: '#5373C7', // Vibrant cobalt ocean wave pattern
  D: '#354E9B', // Deep ocean blue wave trough
  N: '#252E56', // Royal midnight-navy obi belt & huge back bow
  K: '#161B38', // Deepest navy bow crease & belt fold
  Y: '#FACC15', // Golden braided sash rope, knot & hanging tassels
  G: '#D97706', // Amber gold rope shadow
};

const QUY_CO_V4_DEF: UnifiedOutfitDefinition = {
  id: 'quy_co_truyen_thong_v4',
  setId: 'quy_co_truyen_thong_v4',
  topId: 'quy_co_truyen_thong_v4_top',
  bottomId: 'quy_co_truyen_thong_v4_bottom',
  hairStyle: 'quy_co_truyen_thong_v4_hair',
  hair: {"front": [{"ox": 21, "oy": 0, "palette": {"O": "#1B120E", "A": "#9395C2", "B": "#493842", "C": "#E4E5EF", "D": "#936360", "E": "#B9B6C6", "F": "#62606F", "G": "#78728B", "H": "#A08E84", "I": "#5D4851", "J": "#B1A6B6", "K": "#D0D0E5", "L": "#ADAED1", "M": "#7B7EB3", "N": "#908BAA", "P": "#54414A", "Q": "#D0CBD8", "R": "#695259", "S": "#6B677B", "T": "#C0C0D9", "U": "#A2A0C6", "V": "#D9D9E7"}, "rows": ["....................OOOOOOOOOOOOO....................", "..........OOOO....OOOOOOOOOOOBOOOOOO....OOO..........", ".........OOTOO...OOOOBBBPBOBBBOOOOOOO..OOOOO.........", "........OOTTLOOOOOBBBPPBBBBOOBBPPBBOOOOOTKKOO........", "........OOCVUKOOOBBPPIIPPBBBBBBPPPBBOOOVAKCCO........", ".......OOOLLLCVOOBPPPPBOOBOBOBPPPPPBOOOCTULOOO.......", ".......OVKAMATEOBBBBBBBBOOOOBBBPPPIPBOOKLAAVVO.......", "......FOCKLUMMOBBBOBPIPPBOOOOOOBBBPPPBOUALLVKOI......", ".....OOOKTKTLLBPPBPIIPBOOOOOBBPIIPBBPPPOOKLATOOOF....", "....OOVCKAUAOIPIIIIIPBBPPBBBOOBBPIIPBBBOOQLMTCCOOO...", "...OOVVKTTOOOPPPRIIIPPIIPBBBBPPBBPIIIBPBOOOLUVKTQO...", "...OVCLLKCKOBPPIRIIPPIIIPPBBBPPPPPIIRPOBOOOKTUUVCOO..", "...OKTLJKCOOBPPRRIIPIIIIPPBBBPPPIPPIRRBBBOOKKNJTKOO..", "...OOTLATOOOBBRRRRPIIRIIIPPPPPPIIIPIRRIBBBOOLNTLLOO..", "...OKCLUKOOBBPRRRIPRRRIIIPPPPPIIIIIIRRRPBPBOTTAKKOO..", "...OOKNUTOBBBIRRRIRRRRRIPPPPIPPIIRRPRRIIBBBOOTMLTO...", "...IOOOOOOBBBIIRRIRRRRROOOPPOOORRRRIIIIIPBBOOOOOOO...", "..OONGQGOBBOPIIIIIRRRRROOOPPOOORRRRIIIIIPOBBOOSETOOO.", "..OQTCCQOBBOPIIIPPRIIRIOOOBOOOORRRIIIPPPPOOBOETCSTOO.", ".OOVEOOEOBOOPIIIPIIIIROOOOBBOOOORIIIIPIPPOOOOEEVEQOO.", "..OOOOOOOBOOPIIPPIIIIIOOOOBOOOOOIIIIIPPPPPOBOOOTOOOO.", "...OOKVOOOOBPIIPPIIIIIOOOOOOOOOOPIIIIPPPPPOBOOOLOOO..", "....OQTOOOOBBPPBPIIIRPO........OPRIIIIPPPPOOBOOKOO...", "...OOKVOOOOBPPPBPIPIIP.........OIRRIIIPBBBOOOOOKQOO..", "...OOUGOOOBBPPBBPIPIIII.........PIRIIIPBBBOOOOOLSOO..", "....OOOOOOOBPBBPIPPIPO..........OIRIIIPOOBOOOOOOOO...", "...OOVQOOOOBBBBPPBPIPO..........OPRPPIIBOBOOOOOVVOO..", "...OOTTOOOOOBOPPPBPPO...........DIIPOPIIOOBOOOOTQOO..", "...OOUGOOOOOOOPPBBPII............OPPOBIIPOBOOOONLOO..", "...OOTKOOOOOOOBBBPIDD............RPPOBPIPBOOOOOLOO...", "...OOTTOIIOOO............................POOOOOUUOO..", "...OOCQOOOOOB............................OBBOOOQQOO..", "...OOVEOOOOOO............................OOBOOOQQOO..", "..OOOJJOOOOOO............................OOOOOO.HOO..", "..OOJUEOOOOOO............................OOOOOOJNOO..", "...OOOOOOOOOO............................OOOOOOOOOO..", "..OOOOOOOBOO..............................OOOOOOOOO..", ".OOOOOOBOBOO..............................OOOBOOOOOO.", ".OOOOOBBBOOO..............................OBOBOOOOOOO", "OOOOOOBBBBOO..............................OOOOBOOOOOO", "OOOOOOBPBOOO..............................OOBBOOOOOOO", "OOO.OOBPBOPO..............................BOBPOOO.OOO", "OOOOOOPPBBIB..............................BOBPOOO.OOO", "OOOOOOBPBBIB..............................BOBPOOOOOOO", "OOOOOOBPBBBO..............................BOBBOOOOOOO", ".OOOOOOPBOOO..............................OOBOOOOOOO.", "..OOOOOPBBOO..............................OBBBOOOO...", "....OOPBBBOP..............................OOBBPOO....", "....OBPBOOOI..............................OOOBPOO....", "...OOBBOOOOP..............................OOOOBOO....", "....OBBOOOOP..............................OOOOBOO....", "....OOOOOOOBBOO.......................OOBBOOOOBOO....", "....OOOOOOOBBOOO......................OOOOOOOOOO.....", ".....OOOO.OOOOOO....................OOOOOOO.OOO......", "...........OOOOO.....................OOOO............"]}], "back": [{"ox": 24, "oy": 1, "palette": {"O": "#1B120E", "A": "#B8BAD9", "B": "#483842", "C": "#5265AE", "D": "#EDEDF8", "E": "#9496BA", "F": "#5C4953", "G": "#434D87", "H": "#636CA3", "I": "#D5D7E9", "J": "#7C89C4", "K": "#464765", "L": "#9EA6D4", "M": "#4F5B98", "N": "#ACA0A4", "P": "#52404A", "Q": "#787EB1", "R": "#A5A6CB", "S": "#E1E2F0", "T": "#8D97CA", "U": "#C6C9E2", "V": "#6576B8"}, "rows": ["................OOOOOOOOOOOOO..................", "...............OOOOOOOOOOOOOOOO................", ".........OOO.OOOOBOBBOBBBBOOOOOO...............", "........OOOOOOOBOOBPBBPPBBBOBBOOO.OOOO.........", "........OJJHOOBBOOPPBBPPPBPPBBBOOOORAOO........", ".......OOJVJTOBBBPFPPPPPPPPPBBPOOOAJAOO........", ".......OTVMJJOBBBPFFPFPPPPPPBBFBBOATLUO........", ".....OOOVVGVVOBPPFFFPFFPPPFPBPFPBOTQQROO.......", "....OOOOOCVVOOBFPFFFFFFFFFFFPPFFPOQHERHOOO.....", "...OOMJJMOHQOBPFFPFFFFFFFFFFPPFPPBOMQGCJVOO....", "...OOCVJGOULOBPPFPPFPPFFFFFFBPPPBBOJLHCJVOO....", "...OOVCCGTLTOOPPPBBPPBFFFFFPBPPBOOOVJJKHVJO....", "...KOMMHHVVVASOOBBOPPBPFFFFPBFPBOOOOMVSQMOO....", "..OOOGGEHMMADDIOOPBBPBPPPPPBPPBOOISIOGHEMOOO...", "..OOVMMTMGORSDURUIOBBBBBBBOBBBPOUSDIOOMEHMHOO..", ".OOVVMOCCAIRRARADIOBBBBOOOOBOOUIAAIAROMGGVVOO..", ".OOOVMOVQSDSREEUDSUOBBOOOOOOOOSDURRASSEHHOCCO..", "..OOOOMOOUIUTQQRIUOOPPFFFFPPOOISURNASIEOOOMOO..", "...OOHTVOOORLTAAQEOBPOOFFOOBOOOTERJLTOOHJOOOO..", "....OQTJMOOSSASDUOOOOOOOOOBBOOOQUULIAOOVLHO....", "....OOVCOOOISRSDIOOOOBOBBPPPBOOUDSEUIOOHVOO....", "...OOOOOOOOAAOAUUOOOPPOBBPPOBBOUIUHLAOOOOOO....", "...OOOOOOBOORHHEOOOBPFOBPPPOBBOOOQQLOOOOOOOO...", "..OOPOOOOBOUAHOEAOOPFPOBPPPPOBOALJOTAOOOOOOO...", "..OOOMMOOBOOEMOQOOOPFPBPPPPPOOOOOOOQOOOOOKKO...", "..OOOOOOOOOOQQJJOOOBPBBBPPBBBOOOOHOHOOOOOKOO...", "...OOOOOOOOOLJLTOOBOBOOBBBBBBBBOOQOTOOOOOOOO...", "....OOOOOOOOUTLTOOOOOOOBBOBBOOOOLTOLOOOOOOO....", "....OOOOOOOOATAAOOOOOOOBBOBBOOBOATOAAOOOOO.....", "....OOOOOBOUUTUUOOOOOOOBBOOBOOBOULOUUOOOOOO....", "....OOBOOBOIILUUOOOOBOBBPBOBBOBOUAOUUOOOBOOO...", "...OOBBOBOOISAIIUOBPBOPPPPOBBOOOIUOUIOOOOOOO...", "..OOBBOBBOOSSOISUOBPBOPPPPOOBBOOIUOISOOBOOOOO..", ".OOOBOOPPOOSDOUIIOPPOOPPPPOOBPBOSIOSSOOBOOOOOO.", ".OOOOOOBBOUSDOUIIOPPOBPPPPBOBPOOIUOSSAOBOOOOOO.", "OOOOOOBBBOOUUOUUUOPBOPFPPPPOBPOUIUOIIOOBOOOOOOO", "OOBOOOBPBOOOOOOOOBBOBFFPPPFOBBBOOAOOOOBBPOOOOOO", "OOBOOOBPBOBPOOOOOBBOPFFPPFFBOBBOOOOOBOBPBOOOOOO", "OOOOOBPPBOPPBOOOBBOOFFFPPFFBOBBBOOOBPBOPBOOOOOO", ".OOOOBPPBBPPBOOBBBOBFFFPPFFPOBBBOOOBPBOBPOOOOO.", ".OOOOBPBOPPBPBOBPBOPFFFPPFFPOOBPBOBBPPOOPBOOOO.", "..OOOPPOOPPPPBOBBOOFFFFPPFFPOOPOOOBBPPBOBBOOO..", ".OOOPPPOBPPPPBBOOOOPFFFPPFFPBOPOOOOBFPPOBBBOO..", ".OOBPPBOPFFPBBBOOBOPPPFFFFFPBOPOOOOBFPPBOBBBOO.", "OOOPPBOBFFFPOOOOBBOPPPFFFFPPOOBOOOOPFFPPOOBBBOO", "OOBPPOOPFFFPOOOBPBOPPPFFFPPBOOBBOOOOPFPPOOBBBOO", "OPBPBOOPPFFFPOOPPBOBBBPFPPBBOBBPBOOOBPPPOOOPBBO", "OPBBOOOBBPFFPOOPFPOOBBPPPBBOOBBPPOOOBPPBOOOBBBO", "OOOBOOOOBPPBBOOBPPBOOBBPOBBOOBBBBOOBBBBOOOOOOOO", "OOOOOOOOBBBBOOOOBPBOOOBPOOOOOOBBBOOBBBOOOOOOOOO", ".OOOOOOOOOOBOOOOOBBBOOOBOOOOOOBOOOBBBOOOOOOOOO.", "..OOOOOOOOOBBOOOOBBBOOBBOOOOOOBOOOOBOOOOOOOOO..", "...OOOOOOOOBBOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO..", "..OOOOO.OOOOOOOOOOOOOOOO..OOOOOOOOOOOOOOOOOOO..", "...OOO..OOOOOO.OOOOOO.....OOOOOO.OOOOOO...OO...", ".........OOOOO.OOOOO.......OOOO...OOOO........."]}]},
  top: {
    sleeves: {
      outlineRadius: 4.35,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        // Pure white silk sleeves transitioning into cobalt ocean wave cuffs w/ white foam
        { ratio: 0.78, radius: 3.3, color: '#5373C7', endCapRadius: 3.15, endCapColor: '#A3B8EC', cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#FFFFFF', glintDy: -1, glintColor: '#354E9B' } },
        { ratio: 0.64, radius: 3.35, color: '#E3ECFC' },
        { ratio: 0.56, radius: 2.8, color: '#FFFFFF' },
        { ratio: 0.54, radius: 1.4, color: '#FFFFFF', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
    },
    front: [
      {
        // Pure white silk wrap dress w/ cobalt cross-collar, royal navy obi & golden braided rope sash (ox=36, oy=49, w=24)
        ox: 36,
        oy: 49,
        palette: QUY_CO_V4_PALETTE,
        rows: [
          '....OOOO........OOOO....',
          '...OWWWO........OWWWO...',
          '..OWWWBSO......OWSWWWO..',
          '..OWWWWBWO....OWBWWWWO..',
          '.OWWWWWWWSSOOSSWWWWWWWO.',
          '.OWWWWWWWWSSSSWWWWWWWWO.',
          '.OWWWWWWWWWNNBWWWWWWWWO.',
          '.OIWWWWWWWWWNBWWWWWWWIO.',
          '.OIWWWWWWWWNNIWWWWWWWIO.',
          '.OIIWWWWWWBBIWWWWWWWWIO.',
          '.OIIWWWWWWWWWWWWWWWWIIO.',
          '..OIIIIIIIIIIIIIIIIIIO..',
          '..OKKKKKKKKKKKKKKKKKKO..',
          '..ONNNNNNNNNNNNNNNNNNO..',
          '..ONNYYGYNNNNYYYGYNNNO..',
          '..OKKKKKKKKKKKKKKKKKKO..',
          '..OWWWWWWWWWWWWWWWWWWO..',
          '..OIIIIIIIIIIIIIIIIIIO..',
        ].concat(['..OIIIIIIIIIIIIIIIIIIO..']),
      },
    ],
    back: [
      {
        // Clean pure-white silk upper back w/ subtle shoulder waves & wide royal navy obi (ox=36, oy=49, w=24 mirrored)
        ox: 36,
        oy: 49,
        mirrored: true,
        palette: QUY_CO_V4_PALETTE,
        rows: [
          '....OOOOOOOO',
          '...OWWWWWWWW',
          '..OWWWWWWWWW',
          '..OIIIIWWWWW',
          '.OWWWWWWWWWW',
          '.OWWWSWWWWWW',
          '.OWWBSWWWWWW',
          '.OWWWWWWWWWW',
          '.OIWWWWWWWWW',
          '.OIIWWWWWWWW',
          '.OIIIWWWWWWW',
          '..OIIIIIIIII',
          '..OKKKKKKKKK',
          '..ONNNNNNNNN',
          '..ONNNNNNNNN',
          '..OKKKKKKKKK',
          '..OWWWWWWWWW',
          '..OIIIIIIIII',
          '..OIIIIIIIII',
        ],
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        // Asymmetric right-shifted gold braided bow & single long golden tassel (ox=44, oy=62, w=12)
        ox: 44,
        oy: 62,
        palette: QUY_CO_V4_PALETTE,
        rows: [
          '....OOOOO...',
          '...OYYGYYO..',
          '..OYYOYYGO..',
          '...OOYYYO...',
          '....OYYO....',
          '....OGYO....',
          '....OYYO....',
          '....OYYO....',
          '....OGYO....',
          '...OYYYYO...',
          '...OGYYGO...',
          '...OYYYYO...',
          '....OOOO....',
        ],
      },
    ],
    frontSit: [
      {
        ox: 44,
        oy: 62,
        palette: QUY_CO_V4_PALETTE,
        rows: [
          '....OOOOO...',
          '...OYYGYYO..',
          '..OYYOYYGO..',
          '...OOYYYO...',
          '....OYYO....',
          '....OGYO....',
          '....OYYO....',
          '...OYYYYO...',
          '...OGYYGO...',
          '....OOOO....',
        ],
      },
    ],
    back: [
      {
        // Lush thick royal-navy back obi bow + golden medallion & center gold tassel (ox=40, oy=61, w=16 mirrored)
        ox: 40,
        oy: 61,
        mirrored: true,
        palette: QUY_CO_V4_PALETTE,
        rows: [
          '.OOOOOOO',
          'OKNNNNNN',
          'ONNKKNNN',
          'ONNNNNNN',
          'OKKKOOYY',
          'ONKOYGYW',
          'ONKOYGYY',
          'OKKKOOYY',
          '.OOO.OYG',
          '....OYYG',
          '....OYYY',
          '....OGYY',
          '....OGGG',
          '.....OOO',
        ],
      },
    ],
    backSit: [
      {
        ox: 40,
        oy: 61,
        mirrored: true,
        palette: QUY_CO_V4_PALETTE,
        rows: [
          '.OOOOOOO',
          'OKNNNNNN',
          'ONNKKNNN',
          'OKKKOOYY',
          'ONKOYGYW',
          'ONKOYGYY',
          'OKKKOOYY',
          '....OYYG',
          '....OYYY',
          '....OGGG',
          '.....OOO',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#FFFFFF',
    shadeColor: '#5373C7',
  },
  bottomSkirt: {
    front: [
      {
        // White pleated A-line silk skirt w/ intricate cobalt Seigaiha wave crest & white sea-foam hem (ox=32, oy=67, w=32 mirrored => y=67..88)
        ox: 32,
        oy: 67,
        mirrored: true,
        palette: QUY_CO_V4_PALETTE,
        rows: [
          '.....OKKKKKKKKKK',
          '....OWWWIIWWWIWW',
          '....OWWWIIWWWIWW',
          '....OWWWIIWWWIWW',
          '...OOWWWIIWWWIWW',
          '...OWWWWIIWWWIWW',
          '...OWWWSIIWWWIWW',
          '..OOWWWSIIWWWIWW',
          '..OWWWBSIIWWWIWW',
          '..OWWBBBSIWWWSWW',
          '..OWWBWBSWWWSBSW',
          '.OOWBBWWBSWWBBBS',
          '.OWBBBWBSSWBBWBS',
          '.OWDBBWWBBBDBWBS',
          '.OWDBBWDBBBBDBSS',
          'OOBDBWBDBBDBDBBB',
          'OBDDBWBBDDWBBDBB',
          'ODDBDBBDDDWBBDBB',
          'ODDDDDDDDDDDDDDD',
          'ODDDDDDDDDDDDDDD',
          '.OOOOOOOOOOOOOOO',
        ],
      },
    ],
    back: [
      {
        ox: 32,
        oy: 67,
        mirrored: true,
        palette: QUY_CO_V4_PALETTE,
        rows: [
          '.....OKKKKKKKKKK',
          '....OWWWIIWWWIWW',
          '....OWWWIIWWWIWW',
          '....OWWWIIWWWIWW',
          '...OOWWWIIWWWIWW',
          '...OWWWWIIWWWIWW',
          '...OWWWSIIWWWIWW',
          '..OOWWWSIIWWWIWW',
          '..OWWWBSIIWWWIWW',
          '..OWWBBBSIWWWSWW',
          '..OWWBWBSWWWSBSW',
          '.OOWBBWWBSWWBBBS',
          '.OWBBBWBSSWBBWBS',
          '.OWDBBWWBBBDBWBS',
          '.OWDBBWDBBBBDBSS',
          'OOBDBWBDBBDBDBBB',
          'OBDDBWBBDDWBBDBB',
          'ODDBDBBDDDWBBDBB',
          'ODDDDDDDDDDDDDDD',
          'ODDDDDDDDDDDDDDD',
          '.OOOOOOOOOOOOOOO',
        ],
      },
    ],
    frontSit: [
      {
        ox: 32,
        oy: 67,
        mirrored: true,
        palette: QUY_CO_V4_PALETTE,
        rows: [
          '.....OKKKKKKKKKK',
          '....OWWWIIWWWIWW',
          '....OWWWIIWWWIWW',
          '...OOWWWIIWWWIWW',
          '...OWWWWIIWWWIWW',
          '..OOWWWSIIWWWIWW',
          '..OWWBWBSWWWSBSW',
          '.OOWBBWWBSWWBBBS',
          '.OWBBBWBSSWBBWBS',
          '.OWDBBWDBBBBDBSS',
          '.OBDDBWBBDDWBBDB',
          '.ODDDDDDDDDDDDDD',
          '..OOOOOOOOOOOOOO',
        ],
      },
    ],
    backSit: [
      {
        ox: 32,
        oy: 67,
        mirrored: true,
        palette: QUY_CO_V4_PALETTE,
        rows: [
          '.....OKKKKKKKKKK',
          '....OWWWIIWWWIWW',
          '....OWWWIIWWWIWW',
          '...OOWWWIIWWWIWW',
          '...OWWWWIIWWWIWW',
          '..OOWWWSIIWWWIWW',
          '..OWWBWBSWWWSBSW',
          '.OOWBBWWBSWWBBBS',
          '.OWBBBWBSSWBBWBS',
          '.OWDBBWDBBBBDBSS',
          '.OBDDBWBBDDWBBDB',
          '.ODDDDDDDDDDDDDD',
          '..OOOOOOOOOOOOOO',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // White socks + crisp white & cobalt ocean traditional slippers
      { kind: 'rect', dx: 1, dy: -8, w: 5, h: 4, color: '#FFFFFF', backColor: '#E3ECFC' },
      { kind: 'rect', dx: 1, dy: -5, w: 5, h: 1, color: '#A3B8EC', backColor: '#5373C7' },
      { kind: 'rect', dx: 0, dy: -4, w: 7, h: 3, color: '#E3ECFC', backColor: '#A3B8EC' },
      { kind: 'rect', dx: 1, dy: -3, w: 5, h: 1, color: '#5373C7', onlyFront: true },
      { kind: 'rect', dx: 2, dy: -2, w: 3, h: 1, color: '#FFFFFF', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
  vfx: {
    hairFrontSparkles: [
      { x: 25, y: 17, period: 1900, phase: 0.05, kind: 'bling', size: 'medium', tone: 'pearl' },
      { x: 70, y: 17, period: 2050, phase: 0.42, kind: 'bling', size: 'medium', tone: 'cyan' },
      { x: 22, y: 31, period: 2200, phase: 0.72, kind: 'jewel', tone: 'cyan' },
      { x: 73, y: 31, period: 2200, phase: 0.25, kind: 'jewel', tone: 'pearl' },
    ],
    hairBackSparkles: [
      { x: 27, y: 20, period: 1950, phase: 0.14, kind: 'bling', size: 'medium', tone: 'pearl' },
      { x: 68, y: 20, period: 2100, phase: 0.54, kind: 'bling', size: 'medium', tone: 'cyan' },
    ],
    chestFrontSparkles: [
      { x: 52, y: 69, period: 1900, phase: 0.15, kind: 'bling', size: 'small', tone: 'gold' },
      { x: 35, y: 80, period: 2100, phase: 0.56, kind: 'bling', size: 'medium', tone: 'cyan' },
      { x: 61, y: 82, period: 2250, phase: 0.85, kind: 'jewel', tone: 'pearl' },
    ],
    chestBackSparkles: [
      { x: 48, y: 67, period: 1950, phase: 0.22, kind: 'bling', size: 'small', tone: 'gold' },
      { x: 36, y: 82, period: 2150, phase: 0.67, kind: 'bling', size: 'small', tone: 'cyan' },
    ],
    motes: [
      { x: 29, y: 74, period: 2500, phase: 0.10, rise: 14, color: '#BAE6FD', maxAlpha: 0.85 },
      { x: 66, y: 72, period: 2700, phase: 0.48, rise: 15, color: '#FFFFFF', maxAlpha: 0.82 },
      { x: 33, y: 46, period: 2900, phase: 0.78, rise: 12, color: '#FEF08A', maxAlpha: 0.75 },
    ],
  },
};


// ============================================================================
// QUÝ ÔNG TRUYỀN THỐNG V1..V4 (PREMIUM + EXTRACTED ROW 4 HAIR + SPARKLE VFX)
// ============================================================================

const QUY_ONG_V1_PALETTE: Record<string, string> = {
  O: OUTLINE,
  C: '#35303A',
  S: '#242128',
  L: '#4B4552',
  I: '#EFE5D1',
  W: '#FFFBF2',
  B: '#B8A280',
  G: '#D6C098',
  P: '#7C85B8',
  H: '#C7CEEA',
};

const QUY_ONG_V1_DEF: UnifiedOutfitDefinition = {
  id: 'quy_ong_truyen_thong_v1',
  setId: 'quy_ong_truyen_thong_v1',
  topId: 'quy_ong_truyen_thong_v1_top',
  bottomId: 'quy_ong_truyen_thong_v1_bottom',
  hairStyle: 'quy_ong_truyen_thong_v1_hair',
  hair: {"front": [{"ox": 21, "oy": -2, "palette": {"O": "#1B120E", "A": "#5D4952", "B": "#996A61", "C": "#4A3942", "D": "#83504F", "E": "#6D555D", "F": "#5C3A33", "G": "#54414A", "H": "#704F4C", "I": "#92605C"}, "rows": ["...........................OOOOOOOO..................", "................OOOOOOOO..OOOCCOOOOO.................", "..............OOOOOOCOOOOOOOCCOOOOOOOOO..............", "...........OOOOOCCGGGGCCOOOCCOOCGGGCOOOOO............", ".........OOOOOCCCCGGAAGCCOCGCOCGGGGGCCOOOO...........", "..........OOOOOOOCCCCCCGGCCGCCGAAAGGGGCCOOO..........", "..........OOOOOCCGGGGCCCCCCGCGGGGCGCCGGCCOOO.........", ".........OOOOCCCGGAAAGGGGCCCGCCCCGGGGCCCCCOOO........", "........OOOCCCCGAAAAGGGGGGCCCOOGAAAEAAGCCOOOOO.......", "........OOCCCGAAEAAGCCCOCGCOCOGGAAAAAAAGGCOOOO.......", "......OOOOCGAAAAAGGGGGOOOOCOOCCCCCGGAGGGAGCCOOO......", "...OOOOOOCCCGGGAGGAAAAAGCOOOOOCCGAAAAGGCGAGGCOOO.....", "..OOOOOCCCCCGGGGAAAAAAGGGOOOOCCGGGAAAAGGGCGGCOOO.....", "...OOOOOOCGGGGAAAAAAGCCCCCOOOCCCCCGAAAAGGGCCCCOOO....", "....OOOOCGGGCAEAAAGGGGGCCCOOCCCCGGAAAAAAGGGCCOCOOOO..", "...OOOCGGGGCGEEAAGGAGGGGCCCCCCCCGGGAEEEAGGGGGCOOOOO..", "..OOOCGCGGCGEEEEAGAGGAAGGGCOCGGGGAAAEEEAACCGGCCOOOOO.", ".OOOCCCCGCGAEEEAAEAGAAAGGGCCCGGGAAAAAEEAAGCCGGCOOOO..", ".OOCCCOCCCGAAAAAEEAAAAGOOCCOCCOOAAAEAEEAAAGCGGCCOOO..", "OOOCCOCGCGAAAAAEEEAAAAOOOOCCCOOOGEAEAAEAAAACCGCCCOO..", "OOCOOOCCCGAGGGGEEEEEEGOOOOOCOOOOOEEEAGAAAAAGCCCOOOOO.", "OOOOOCCCCGGGGGGAEAEEEOOOOOOCOOOOOHEAAGGAGGAGOCCOOOOOO", "OOOOOCCOGGGGGGAAAAEEOOOOOOOOOOOOOOAAAGGGGGGACOCCOOOOO", "OOOOCCOCCCGGGGAAAAAAOOOOOOOOOOOOOOGAAGCGGGGGGOOCOOOOO", "OOOOCOOCOCGGCGAAAAAGB............OAAAGCGGGCGGCOCCOO..", "OOOOOOOOOCGCCAAGGAAAI............OGAAGGGGGCCGGCOOCOO.", "..OOOOOOCCCCCAGGGAAOI.............AAACGGGGGOCCCOOOOO.", "..OOOOOCGCOCGAGCGAA..............HAAGCCGCCGOOOOOOOOO.", "..OOOOOCCOOCGGGOAAAD.............BHAGOCCCCGCOOOOOOOO.", ".OOOOOOOOOOGGGCOAAO...............OAGOCCOOCGCOOOOOO..", ".OOOOOOOOOOGAGCOGAO................ACOCCOOOGGOOOOOO..", ".OOOOOOOOOCGACCOGGO................GO.CCOCOOCCOOOOO..", "..OOOOOOCOGGC............................CCOOOOOOO...", "...OCOOOOCGCO............................GCOOOOOO....", "...OOOOOOOOOO............................GOOOOOOO....", "...OOOOOOOOGG............................GOI.OOOO....", "...OOOOO.DOGG............................OO..OOOO....", "...OOOOO..OOC............................O..OOOO.....", "......OO..IO...............................FOOOO.....", "......OOOD.................................OOO.......", ".......OOO.................................OO........", "........OO..........................................."]}], "back": [{"ox": 22, "oy": -3, "palette": {"O": "#1B120E", "A": "#493942", "B": "#9A605E", "C": "#614C56", "D": "#55434D", "E": "#8E545C"}, "rows": ["........................OOOOOOOOO..................", "................OOOO...OOOODAOOOOOO................", "...............OOOOOOOOOOAAAOOOOOOOOO..............", ".............OOOAAAAAOOOOOOOOAAAAAAOOOO............", "............OOOAAADAAAOOOOAAAOOADDAAAOOO...........", "...........OOOAADDAOOOOOOAAAAAOOADDAAAAOO..........", ".........OOOOOAADAOOOOOOOOAADDDAADDDAAAOOO.........", ".......OOOOOOAADDAOOAAAOOOOOADDDAADDDDAAOOO........", "......OOOOAOOADDDOOADDDAOAAOODDDDADDDCDAOOO........", "......OOOOAAADDDDOADDCDDAAAAOOCCDDADDCDAAAOO.......", "......OOOAAADDDDDOADCCCDAADDAODCCDADDCCDAAAOOO.....", ".....OOOAAAOCCDDDOADCCCCDADCDAOCCCADDDCDAAAAOOO....", "....OOOAAAAOCDCCDADCCCCCDADCDAODCCADCCCCDAAAOOOOO..", "....OOAAADAOCCCCDADCCCCCCADCCDAACCADCCCCDAAOOAOOO..", "...OOOAAADAOCCCCCADCCCCCCADCCDAACCAOCCCCCDDDOOOO...", "...OOOAADCDACCCCCADCCCCCCDDCCCDACDAACCCCCDDDOOO....", "..OOOOOACCDODCCCCDDCCCCCCDDCCCDADAAADCCCCDDDAOOO...", "..OOOOOACCCOADCCCDDCCCCCCDACCCCDAADDDCCDDDADDAOO...", ".OOOOAADCCCDODDCCDDCCCCCCDACCCCDAADDDDDDDDADDAOO...", ".OOOOAADCCCDOADCCDDCCCCCCCDDCCCCADCDDDDDDDDDADAOO..", "..OOOAADDCCDAODCCCODCCCCCDDDCCCCDDCDADCDADDDAAAOO..", "..OOAAAADDCDAAADCCAADDCCDDDDDCDDDDDDADDDAADDAOAOOO.", "..OOAAAOADDDADAADDDOADDCCDDDDDDDDDDAADDDAOADAOOOOOO", "..OOAAOOADDDADAOODDAODDDCDDDDCCDDDDAADDDAODDAOOOOOO", "..OOAOOOAADDADDAOODDOADDDDAADCDDDCDAADDAOADDAAOOOOO", ".OOOOOAOOADDADDDAOOOOOAADDAADCDDDCDOADDOOADAAAOOOOO", ".OOOOOAOOODDAADDDAAAAOOAADAOACDADDAODDAOOAAAOOOOO..", "OOOOOOAAOOAAAADDDADDDAOAADAODCDADDOODDOOOOAAOOOOO..", "OOOOOAAAAOOAAAADDDDDDDAOODAOADDDDAOODOOAAAAOOOAOO..", "...OOAAOAOOOOAOADDADDDDAOOAODDDAOOOOOOOAAOAOOOAOO..", "...OOAOOAAOOOOOODDAADDDDAOOODDDAOAOOOAODDOAOOOOOO..", "...OAOOOAAOAAOOODDAADDDDAAAODDAOOAOOAAODAAAOOOOOO..", "...OAOOOAAAAAAAADDAADDADDAOADAOOAAAOAAOAAAAOOOOOO..", "...OOOOOOAAOAAAOAAOOADADDAOAAOAAADAOAAOAAAAOOOOOO..", "...OOOOOOOAAAAAOAAOOADAAAOOOOOAADDDAAOOAAOOOOOOO...", "...OOOOCOOAOOAAAAAOOOAAAAOOOAAAADDAAAAAAOOOOOOO....", "...OOOOOOOOOOOAAOOOOOAAAAOAAAAAADAAAAAAOOOOOOO.....", "....OOOOBOOOOOAAOOOOOAAAAOAAAAAAAAAAOOOOOOBOOO.....", ".....OOO.EO.OOAAOOOOOAAAAOAAAAOOAOOAOOOOOB.OO......", "......OOO...OOOAOOOOOAAAAOOAAOOOAOOAOOOOB.OOO......", ".......OO....OAAOAAAOOAOOOOAAOOAAAAOOOO...OO.......", ".......OO....OAAOOAAOOAAAOOAAOOOAOOOOOO............", ".............OAOOOOOAOOAAAOOOOOOAOOOOOO............", "...........OOOOOOOOOOOOOOAOOOOOOOOOOOOOO...........", "............OOOOOOOOOOOOOOOOOOOOOOOOOOO............", ".............OOOOOOOOOOOOOOOOOOOOOOOOOO............", "..............OOOOOOOOOOOOOOOOOOOOOOOO.............", "...............OO..OOOO.OOOOOO.OOO.O..............."]}]},
  top: {
    sleeves: {
      outlineRadius: 4.35,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        { ratio: 0.78, radius: 3.3, color: '#35303A', endCapRadius: 3.1, endCapColor: '#B8A280', cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#EFE5D1', glintDy: -1, glintColor: '#D6C098' } },
        { ratio: 0.64, radius: 3.35, color: '#4B4552' },
        { ratio: 0.56, radius: 2.8, color: '#35303A' },
        { ratio: 0.54, radius: 1.4, color: '#B8A280', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
    },
    front: [{ ox: 36, oy: 49, palette: QUY_ONG_V1_PALETTE, rows: ["....OOOO........OOOO....", "...OWWWO........OWWWO...", "..OCCCWIO......OIWCCCO..", "..OCCCIWWO....OWWICCCO..", ".OCCGCCCWIO..OIWCCCGCCO.", ".OCCBBCCIWWOOIWWICCBCCO.", ".OCCCCCIIWWWWWWIICCCCCO.", ".OCCCCCIWCCCCCCWICCCCCO.", ".OSSCCCIWCCCCCCWICCCSSO.", ".OSSCCCICCCSSCCCICCCSSO.", "..OCCCCICCCCCCCWICCCCO..", "..OIIIIWIIIIIIIIWIIIIO..", "..OIIIIIIIIIIIIIIIIIIO..", "..OSSSSSSSSSSSSSSSSSSO..", "..OIIIIIIIIIIIIIIIIIIO..", "..OIWWIIIIIIIIIIIIWWIO..", "..OSSIIIIIIIIIIIIIISSO..", "..OCCCCIIIIIIIIIIICCCO..", "..OCCCCBIIIIIIIIBCCCCO.."] }],
    back: [{ ox: 36, oy: 49, palette: QUY_ONG_V1_PALETTE, rows: ["....OOOOOOOOOOOOOOOO....", "...OCCCCCIWCCCCCCCCCO...", "..OCCCCCCCIWCCCCCCCCCO..", "..OCBCCCCCIWCCCCCCCCCO..", ".OCCBBCCCCIWCCCCCCCCCCO.", ".OCCCCCCCCIWCCCCCCCCCCO.", ".OCCCCCCCCIWCCCCBBCCCCO.", ".OCCCCCCCCIWCCCCGCCCCCO.", ".OSSCCCCCCIWCCCCCCCCSSO.", ".OSSCCCCCCIWCCCCCCCCSSO.", "..OCCCCCCCIWCCCCCCCCCO..", "..OCCCCCCCIWCCCCCCCCCO..", "..OSSSSSSSIWSSSSSSSSSO..", "..OCCCCCCCIWCCCCCCCCCO..", "..OCCCCCCCIWCCCCCCCCCO..", "..OSSSSSSSIWSSSSSSSSSO..", "..OCCCCCCCIWCCCCCCCCCO..", "..OCCGCCCCIWCCCCCCCCCO..", "..OCCBBCCCIWCCCCCCCCCO.."] }],
  },
  topSkirtOverlay: {
    front: [{ ox: 39, oy: 62, palette: QUY_ONG_V1_PALETTE, rows: ["....OOOOOOOOOO....", "...OIIIIIIIIIIO...", "..OIIWWOOIIWWIIO..", "..OIIOOHOOOIIIIO..", "..OIOOHPPOIIIIIO..", "..OIIOHPPOOIIIIO..", "..OIIO.OO..OIIIO..", "..OIIO.....OIIIO..", "..OIIO.....OIIIO..", "..OIBO.....OBIIO..", "..OIBO.....OBIIO..", "..OIBO.....OBIIO..", "..OOIO.....OIOO...", "...OO.......OO...."] }],
    frontSit: [{ ox: 39, oy: 62, palette: QUY_ONG_V1_PALETTE, rows: ["....OOOOOOOOOO....", "...OIIIIIIIIIIO...", "..OIIWWOOIIWWIIO..", "..OIIOOHOOOIIIIO..", "..OIOOHPPOIIIIIO..", "..OIIOHPPOOIIIIO..", "..OIBO.....OBIIO..", "..OIBO.....OBIIO..", "..OIBO.....OBIIO..", "...OO.......OO...."] }],
  },
  bottomUnder: {
    color: '#EFE5D1',
    shadeColor: '#242128',
  },
  bottomSkirt: {
    front: [{ ox: 32, oy: 67, mirrored: true, palette: QUY_ONG_V1_PALETTE, rows: [".....OSSSSSSSSSS", "....OCCCIIIOICCC", "....OCCCIIIOICSS", "....OCCCIIIOCCCS", "...OOCCCIICCCCCS", "...OCLLCIICCSCCS", "...OCCCCIICCSCCS", "..OOCCCCIICCSCCS", "..OCCBCCIOCCSCCS", "..OCCGBCIOCCSCSS", "..OCBBCCIOCCSCSS", ".OOCCCCCIOCCSCSS", ".OCCGCCCIOCCSCSS", ".OCBBCCCIOCCSCSS", ".OCCCCCCIOCCSCSS", ".OCCCCCCIOCCSCSS", "OOSCCCCCOOCCSCSS", "OOCBBCCCOOOCSCSS", "OOBBBBBCO..OSSSS", ".OIIIIIIO..OIIII", ".OIIIIIIO..OIIII", "..OOOOOOO..OOOOO"] }],
    frontSit: [{ ox: 32, oy: 66, mirrored: true, palette: QUY_ONG_V1_PALETTE, rows: [".....OSSSSSSSSSS", "....OCCCIIIOICCC", "....OCCCIIIOICSS", "....OCCCIIIOCCCS", "...OOCCCIICCCCCS", "...OCLLCIICCSCCS", "...OCCCCIICCSCCS", "..OOCCCCIICCSCCS", "..OCCBCCIOCCSCCS", "..OCCGBCIOCCSCSS", "..OCBBCCIOCCSCSS", ".OOCCCCCIOCCSCSS", "OOCBBCCCOOOCSCSS", "OOBBBBBCO..OSSSS", ".OIIIIIIO..OIIII", ".OIIIIIIO..OIIII", "..OOOOOOO..OOOOO"] }],
    back: [{ ox: 32, oy: 67, palette: QUY_ONG_V1_PALETTE, rows: [".....OSSSSSSSSSSSSSSSSSSSSO.....", "....OCCCIWCCCCCCCCCCCCCCCCCO....", "....OCCCIWCCCCCGCCCCCCCCCCCO....", "....OCCCIWCCCCCBBCCCCCCCCCCO....", "...OOCCCIWCCCCCGCCCCCCCCCCCOO...", "...OCCCCIWCCCCGBGGCCCCCCCCCCO...", "...OCCBBIWCCCCBGBBCCCCCCCCCCO...", "..OOCCGBIWCCCCBGBCCCCGCCCCCCO...", "..OCCCCCIOCCCCGBBCCCBBCCCCCCOO..", "..OCCCCCIOCCCBGGGCCCBCCCCCCBCO..", "..OCCCCCIOCCCBGBGCCCCCCCCCGBCO..", ".OOCCCCCIOCCGBBGBCCCCCCCCCCCCO..", ".OCCSSCCIOCCCBGBBCCCCCCCCCCCSOO.", ".OCCSSCCIOCCCBBBBCCCCCCCCCCSSCO.", ".OCCCCCCOCCCCBGGBCCCCCCCCCCCCCO.", ".OCCCCCCOCCCCCBBCCCCCCCCCCCCBCO.", "OOSCCCCCCSSSSSSCCSSCCSSSSSSBBCOO", "OOCBBBBCCCCCCCCCCCCCCCCCCBBBBBCO", "OOIIIIIIIIIIIIIIIIIIIIIIIIIIIIOO", ".OIIIIIIIIIIIIIIIIIIIIIIIIIIIIO.", ".OOOOOOOOOOOOOOOOOOOOOOOOOOOOOO."] }],
    backSit: [{ ox: 32, oy: 66, palette: QUY_ONG_V1_PALETTE, rows: [".....OSSSSSSSSSSSSSSSSSSSSO.....", "....OCCCIWCCCCCCCCCCCCCCCCCO....", "....OCCCIWCCCCCGCCCCCCCCCCCO....", "....OCCCIWCCCCCBBCCCCCCCCCCO....", "...OOCCCIWCCCCCGCCCCCCCCCCCOO...", "...OCCCCIWCCCCGBGGCCCCCCCCCCO...", "...OCCBBIWCCCCBGBBCCCCCCCCCCO...", "..OOCCGBIWCCCCBGBCCCCGCCCCCCO...", "..OCCCCCIOCCCCGBBCCCBBCCCCCCOO..", "..OCCCCCIOCCCBGGGCCCBCCCCCCBCO..", "..OCCCCCIOCCCBGBGCCCCCCCCCGBCO..", ".OOCCCCCIOCCGBBGBCCCCCCCCCCCCO..", "OOCBBBBCCCCCCCCCCCCCCCCCCBBBBBCO", "OOIIIIIIIIIIIIIIIIIIIIIIIIIIIIOO", ".OIIIIIIIIIIIIIIIIIIIIIIIIIIIIO.", ".OOOOOOOOOOOOOOOOOOOOOOOOOOOOOO."] }],
  },
  boots: {
    ops: [
      { kind: 'rect', dx: 1, dy: -8, w: 5, h: 4, color: '#EFE5D1', backColor: '#C5BBA8' },
      { kind: 'rect', dx: 1, dy: -5, w: 5, h: 1, color: '#B8A280', backColor: '#8B7960' },
      { kind: 'rect', dx: 0, dy: -4, w: 7, h: 3, color: '#242128', backColor: '#1B1820' },
      { kind: 'rect', dx: 1, dy: -3, w: 5, h: 1, color: '#4B4552', onlyFront: true },
      { kind: 'rect', dx: 2, dy: -2, w: 3, h: 1, color: '#EFE5D1', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
  vfx: {
    hairFrontSparkles: [
      { x: 24, y: 17, period: 2050, phase: 0.12, kind: 'bling', size: 'medium', tone: 'gold' },
      { x: 71, y: 21, period: 2200, phase: 0.55, kind: 'jewel', tone: 'pearl' },
    ],
    hairBackSparkles: [
      { x: 26, y: 20, period: 2100, phase: 0.25, kind: 'bling', size: 'small', tone: 'gold' },
      { x: 69, y: 24, period: 2250, phase: 0.68, kind: 'jewel', tone: 'pearl' },
    ],
    chestFrontSparkles: [
      { x: 48, y: 69, period: 1850, phase: 0.08, kind: 'bling', size: 'medium', tone: 'cyan' },
      { x: 32, y: 76, period: 2150, phase: 0.45, kind: 'bling', size: 'small', tone: 'gold' },
      { x: 63, y: 78, period: 2250, phase: 0.80, kind: 'jewel', tone: 'gold' },
    ],
    chestBackSparkles: [
      { x: 50, y: 74, period: 1950, phase: 0.22, kind: 'bling', size: 'medium', tone: 'gold' },
      { x: 36, y: 80, period: 2200, phase: 0.64, kind: 'jewel', tone: 'pearl' },
    ],
    motes: [
      { x: 28, y: 74, period: 2600, phase: 0.10, rise: 14, color: '#D6C098', maxAlpha: 0.82 },
      { x: 67, y: 72, period: 2800, phase: 0.48, rise: 15, color: '#EFE5D1', maxAlpha: 0.85 },
      { x: 33, y: 46, period: 3000, phase: 0.78, rise: 12, color: '#C7CEEA', maxAlpha: 0.75 },
    ],
  },
};

const QUY_ONG_V2_PALETTE: Record<string, string> = {
  O: OUTLINE,
  B: '#4C62A6',
  D: '#35457A',
  N: '#242F58',
  S: '#7C93D6',
  C: '#B8C8F2',
  W: '#FFFFFF',
  I: '#E1E9FA',
  Y: '#EAB308',
  G: '#A16207',
};

const QUY_ONG_V2_DEF: UnifiedOutfitDefinition = {
  id: 'quy_ong_truyen_thong_v2',
  setId: 'quy_ong_truyen_thong_v2',
  topId: 'quy_ong_truyen_thong_v2_top',
  bottomId: 'quy_ong_truyen_thong_v2_bottom',
  hairStyle: 'quy_ong_truyen_thong_v2_hair',
  hair: {"front": [{"ox": 22, "oy": -8, "palette": {"O": "#1B120E", "A": "#52404A", "B": "#A4837F", "C": "#675159", "D": "#9E6864", "E": "#483943", "F": "#5B4852"}, "rows": ["........................OOOOOOOOO..................", ".......................OOOOAAOOOOO.................", ".....................OOOOEAAEOOOOOO................", ".....................OOEEAFFEEAEEOOO...............", "....................OOEEAAFAFFFAEOOO...............", "....................OOAEEAAEFFFAAEOOO..............", "....................OOAOOAAEAAEAAOOOO..............", "....................OOEOOEEEEOOOOOOOOOOO...........", "....................OOOOOOOOOOOOOEOOOOOO...........", ".................OOOOOOOOOEOOOOOOOOOEOOO...........", "..............OOOOOOOOOEEEEEOOOOOOOOOOOO...........", "............OOOOOEEEOOEAAEEEAEEEEEOOOOO............", "...........OOOOEEAAEOOEAFAEAAAFEEAEOOOOO...........", "..........OOOEOEAAAAEEAFFAAAEAFAAAEOOOOOO..........", "........OOOOAEEAFFFAEAFFCFAEAFCFFAEOOEOOOO.........", "........OOOAFAOAFCCFAOAFCCAEFCCCFAEOEAEEOOO........", ".......OOOEFFAEEAFFAAEEFFAEFCCFFAEEEAAAEEOOO.......", "......OOOOAFCFAAEAAAAEOAAEAFFAEOEEAFFFAEEEOOO......", ".....OOOOOAFCCFFAEOOOEOOAEAAAOOOAFFCCFAAAEEOO......", ".....OOEEOAFFFEEAAAEEEEEEAAEOAAAEEAFFFAAEOOOOO.....", "....OOOAEEFFFEAFFFAAAAEOOAEEAAAAAAAEEAAAEOEEOO.....", "...OOOEFAEAAAFCFFAAEEEEOOEEEEEAAAFFAOEAAAEAEOOO....", "...OOOEAFEOAFCFFAAEEEEEEOOAAAAEEAAAFAEEAEAFAEOO....", "...OOEEAAEOFCFFFFAAAAAEOEEEAFFFAAFFFCAOEAFAEEOO....", "...OOEEAEOACCCFFFAFFAAAEEEAAFFFFAFFFCFAEAAEEOOOO...", "..OOOEEEOAFCCCCFFFFFFAAEEEAAFFFFFFCCCCFAEEEEEEOOO..", "OOOOOOOOOFFCCFCCAFCCAOOOEEEOOFFFFACCFFFFOOOOEOOOOOO", "OOOOOOOEAFFFFCCFFCCCOOOOEEOOOOCCCFCCFFFFAOOOOOOOOOO", ".OOOOEEEAAFFFCCAFCCFOOOOOOOOOOFCCCFCCFFAEEEOOOOOOO.", "..OOEEEEAAAFFFFAFCFOOOOOOOOOOOOCCFAFCAFFAOOOOOOOO..", ".OOOOEOAAAAFFFFACCFOO...OO..OOOACFAFFFAFFEOOOOOOO..", ".OOOOOOAAAFFFFAACCF...........OEFFAFFFAAFAOOOOOOO..", "OOOOOOOAAAFFFFAACFE...........OOFFAAFFEAAAEOOOOOOO.", "OOOOOOEEEAFAFFEAFFO............OFFAAFFEEAEEOEOOOOOO", ".OOOOOEEOAAAFFOFCFO............OFFAEFFAEAAEOOOOOOOO", ".OOOOOEOOAAAFAAFCFO.............AFAOAFAEAAAOOOOOOOO", "...OOEEOOAEEAAOCFF..............OFOOAAEEEAAEOOOO...", "...OOEEOEFAOAEOOAA..............FFOAAAOOOOEEOOOO...", "...OOEEOEFAO............................EOOOOOOO...", "...OOEOOEAAO............................EOOOOOOOO..", "...OOEOOOOEO............................EOOOOOOO...", "...OOODOOOEO............................OOODOOO....", "...OOOOOOOEE............................OOODOO.....", "...OOOODDOOA............................OO..OO.....", "...OOOOB.EO................................OOO.....", "....OOOO.AA................................OOO.....", ".....OOOOEA...............................OOO......", ".......OOOE...............................OO.......", "........OOA..............................O.........", ".........OO........................................", ".........OO........................................", "..........O........................................"]}], "back": [{"ox": 24, "oy": -7, "palette": {"O": "#1B120E", "A": "#4D3E49", "B": "#CACDED", "C": "#848CBE", "D": "#A2625C", "E": "#A9AED7", "F": "#62689A", "G": "#574652", "H": "#BFC4E5", "I": "#929ACD", "J": "#453742", "K": "#767DAF"}, "rows": ["..................OOOOOOO.......................", "................OOOOOOJOOOO.....................", "...............OOOOOOOJAAOOO....................", "..............OOOJAAOJJAAAOOO...................", "..............OOOOGAAAAJAAOJOO..................", ".............OOOOAGAGGGAAAJJOO..................", ".........OO..OOOAGAGGGGAAAJJOOO.................", ".........OOOOOOOJAOAGGGAAGAJJOO.................", ".........OOOJJOOJJJAAAAAAAAJJOO.................", "..........OOOJOOJAOJAAAAAOJJJOOOOO..............", "...........OOOOOAAJJJJAAAOJJOOOOOOOO............", "............OOOOJJJJJJOJJOJOOJJJJJOOOO..........", "..........OOOOOOOJJOOOOOOOOOOOOOAAJJOOO.........", ".........OOOOOOOOOOOOOOOOOOCOOOJAAAAOOOO........", "........OOOJAAJOOOOOOOOOOCCCOOOJAAAAAJOOO.......", ".......OOOJAGAOOOOCCFIICFCIOOOJAGGGGAJOOOO......", ".......OOOAAAOOOOOOKKIIIKCOOOOOOJAGGGAJJOOO.....", "......OOOJAAAGAJOOOKKOOOCCOJJJAAAJJGGGGJOOO.....", ".....OOJJAGGGGAAJOCCKOOOKCOOJAAAGGAJAGGAOOOO....", ".....OOJAGGGGAAAJOICKOOOKCOOAAAAGGGAJAAAJOOO....", "....OOOJAGAJGGGAJOEICOOOCCIOAGGAGGGGAAJAAOOOO...", "...OOOJJAJJGGGGGOOEEOOOOCCEOJGGGGGGGAAAJJJOOO...", "...OOOOJAJGGGGGGOHHEOOJOCIEOJAAGGGGGGAJAOJOOO...", ".OOOOOOAAAGGGGGGOHEEOOJOEEHOOGAAGGGGGAJAJOOOOO..", "OOOOOOJAJGGGGGGAOHEEOOJOOHHOOGGAGGAGGGAAAOOOOO..", ".OOOOJAJAGGGGGAOOHHEOJAJOHHEOAGGAGAAGGAJJJOOOO..", "..OOOJJOAGAAAAAOHHHOOAGAOHHEOJGGAGGAGGGJJJOOOO..", "..OOOOOOGGAAAAAOHBBOOGGAOHHHOJAGAAGAAGAJOJOOOOO.", ".OOOOOOAGAAAGGAOBBHOOAGAOHHHOJAAGAGAJAAAOJJOOOO.", "OOOOOOOAAAJAGGAOBBHOOAAJOHHHOJJAGAAAJJAAOOJOOOO.", "OOOOOOJAJAAAGAOHBHHOOAAJOHBBOJJAAAJAAAAAOOOOOOO.", "OOOOOJJJJAJAAJOHHHHOJAAOOBBBOOOJAAJJJJAAJOOOOOO.", "..OOJJOOAJJJAJOHHHBOAGGAOBBBOOJOAAJJJJJAJOOOOOO.", ".OOOJOOOJJOAAAOHHHHOAGGGABHBOOJJOAAJJJJJJOOOJOO.", ".OOOOOOOJOOAAAOOOHHOAAGGOHEOOJAAOOAJJJJJJOOOOJO.", ".OOOOOOOOOOAAJOOOOOOJJAGOOOOJJJAJOOOOOJJOOOOOOOO", ".OOOOOOOJJOJJOOJOOOOJOAAAJJAAAJAAOOJOOJOOOOOOOOO", ".OOOOOOOOJOJJOOJAJOJAOAAAAAAAAAAAOJOOOJJOOOOOOOO", ".OOOOOOOOOOJJOOAAAAAAOAAAAJAAJJAAOJJOOJJOOOOOOOO", ".OOOOOOOOOOJJOOOAAJAAOOAAJJAAJAAAOOJJOOOOOOOOOOO", ".OOOOO.OOOOOOOOOJJJJAOOAAJJAJOAAJOJJJJJOOOO.OOOO", "..OOOO.OOOOOOOOOOJJJJJOAAOJAOOAAJOJAOJJO.OO.OOO.", "...OOO..OOOOOOOOOJOOJJOAJOJJOOAJJOJAOOOO.OO.OOO.", "....OOO.DOOOOJOOOOOOJJOJJOJOOJJJJOAJOOODOOO..O..", ".....OO....OOJOOJOOOOJOOOOOOOJJOOOJO....OOO.....", ".....OO.....JJOOJJOOOJOOOOOOJJJOOJOO....OO......", "......O.....OOOOOOOOOOOOOJJJJJOOOJOO....O.......", "............OOOOOOOOOOOOOJJOOOOOOOOO............", "..........OOOOOOOOOOOOOOOOOOOOJOOOOOO...........", "..........OOOOOOOOOOJOOOOOOOOOOOOOOOO...........", "...........OOOOOOOOOJOOOOOOOOOOOOOOO............", "............OOOOOOOOJOOOOOOOOOOOOOOO............", "..............OOOOOOOOOOOOOOOOOOOOO.............", "..............OOOO.OOOOOOOOOOOOO................"]}]},
  top: {
    sleeves: {
      outlineRadius: 4.35,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        { ratio: 0.78, radius: 3.3, color: '#B8C8F2', endCapRadius: 3.15, endCapColor: '#35457A', cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#FFFFFF', glintDy: -1, glintColor: '#7C93D6' } },
        { ratio: 0.64, radius: 3.35, color: '#7C93D6' },
        { ratio: 0.56, radius: 2.8, color: '#4C62A6' },
        { ratio: 0.54, radius: 1.4, color: '#FFFFFF', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
    },
    front: [{ ox: 36, oy: 49, palette: QUY_ONG_V2_PALETTE, rows: ["....OOOO........OOOO....", "...OWWWO........OWWWO...", "..OBBWWIO......OIWWBBO..", "..OBBBIWWO....OWWIBBBO..", ".OBBBBBWWIO..OIWWBBBBBO.", ".OBBSSBBWWOOOOOWWBBSSBO.", ".OBBCCBBWWWWWWWWBBCCBBO.", ".ODDBBBBBWBBBBBWBBBBDBO.", ".ODDWWBBBWBBBBBWBBBWWDO.", ".ODDIWBBBBBBBBBBBBBWWDO.", "..OBWWBBWWWWWWWWWWBWWBO.", "..OBWWBBBBBBBBBBBBWWWBO.", "..ODWWBBBBBBBBBBBBWWDDO.", "..ONNNNNNNNNNNNNNNNNNNO.", "..OYYGYYYYYYYYYYYYYGYYO.", "..ONNNNNNNNNNNNNNNNNNNO.", "..OBWWBBWWWWWWWWWWBWWBO.", "..OBWWBBIIIIIIIIIIBWWBO.", "..ODWWBBWWWWWWWWWWBWWDO."] }],
    back: [{ ox: 36, oy: 49, mirrored: true, palette: QUY_ONG_V2_PALETTE, rows: ["....OOOOOOOO", "...OBBBBBBBB", "..OBBBBBBBBB", "..OBBBSSBBBB", ".OBBBBBBBBBB", ".OBBCCSSBBBB", ".OBBWWCCBBBB", ".ODDBBBBBBBB", ".ODDBBBSBBBB", ".ODDBBCCBBBB", "..OBBBBBBBBB", "..ODDDDDDDDD", "..ONNNNNNNNN", "..ONNNNNNNNN", "..ODDDDDDDDD", "..OBBBBBBBBB", "..OBBBSSBBBB", "..OBBCCCBBBB", "..ODDDDDDDDD"] }],
  },
  topSkirtOverlay: {
    front: [{ ox: 42, oy: 62, mirrored: true, palette: QUY_ONG_V2_PALETTE, rows: [".OOOO.", "OYYGYO", "OYWYGO", "OGGGYO", ".OBYO.", ".OGYO.", ".OYYO.", ".OBWO.", ".OYYO.", "OYYYYO", "OGYYGO", "OYYYYO", ".OOOO."] }],
    frontSit: [{ ox: 42, oy: 62, mirrored: true, palette: QUY_ONG_V2_PALETTE, rows: [".OOOO.", "OYYGYO", "OYWYGO", "OGGGYO", ".OBYO.", ".OGYO.", ".OYYO.", "OYYYYO", "OGYYGO", "OYYYYO", ".OOOO."] }],
  },
  bottomUnder: {
    color: '#FFFFFF',
    shadeColor: '#35457A',
  },
  bottomSkirt: {
    front: [{ ox: 32, oy: 67, mirrored: true, palette: QUY_ONG_V2_PALETTE, rows: [".....ONNNNNNNNNN", "....OBWWBBWWWWII", "....OBWWBBWWWWII", "....OBWWBBWWWWII", "...OOBWWBBWWWWII", "...OBBWWBBWWWWII", "...OBSBBBBWWWWII", "..OOBSCCBBWWWWII", "..OBBSWWBBWWWWII", "..OBCCWWBBWWWWII", "..OBWWCCBBWWWWII", ".OOBBSBBBBWWWWII", ".OBBBCCBBBWWWWII", ".OBBCWWCCBWWWWII", ".OBWWWWCCBWWWWII", ".OBSSWWCCBWWWWII", "OODBBSSBBBWWWWII", "OODCCWWCCBWWWWII", "OODWWWWWSBWWWWII", ".OOBBBBBBOOOOOOO", "..OOOOOOO......."] }],
    frontSit: [{ ox: 32, oy: 66, mirrored: true, palette: QUY_ONG_V2_PALETTE, rows: [".....ONNNNNNNNNN", "....OBWWBBWWWWII", "....OBWWBBWWWWII", "....OBWWBBWWWWII", "...OOBWWBBWWWWII", "...OBBWWBBWWWWII", "...OBSBBBBWWWWII", "..OOBSCCBBWWWWII", "..OBBSWWBBWWWWII", "..OBCCWWBBWWWWII", "..OBWWCCBBWWWWII", ".OOBBSBBBBWWWWII", "OODCCWWCCBWWWWII", "OODWWWWWSBWWWWII", ".OOBBBBBBOOOOOOO", "..OOOOOOO......."] }],
    back: [{ ox: 32, oy: 67, palette: QUY_ONG_V2_PALETTE, rows: [".....ONNNNNNNNNNNNNNNNNNNNO.....", "....OBBBBBBBBBBBBBSSCCBBBBBO....", "....OBBBBBBBBBBBBBCCWWCCBBBO....", "....OBBBBBBBBBBBBSSSSWWCSBBO....", "...OOBBBBBBBBBBBBBBCCWWCSBBOO...", "...OBBBBBBBBBBBBBSSWWWWCCBCCO...", "...OBBBBBBBSSBBBCCWWWWWWCSCCO...", "..OOBBBBBBCCSSBCWWWWWWWWWCCCOO..", "..OBBBBSSWWWWWWSSCCWWWWWWWCCBO..", "..OBBBCCWWWWWWWWWWWSSWWWWWWWCO..", "..OBBSSWWWWWWWWWWWWWCCWWWWWWWO..", ".OOBCCWWWWWWWWWWWWWWSSWWWWWCCOO.", ".OBCCWWWWWWSSWWWWWWWWWCWWWWCCBO.", ".OBBWWWWWWCCWWWWWWWWWWWCWWWCCBO.", ".OBSCCWWWWWWWWWCWWWWWWWCWWWWCCO.", ".OBBWCCWWWWWWWWCCWWWWWWSCWWWCCO.", "OODBBSSCCWWWWWWSSWWWWWWSSCCWWCOO", "OODBBBBCCWWSSWWWWWWWWWWWCCWWCCOO", "OODDDDDDDDDDDDDSSCCSSCCDDDDDDDOO", ".OOOOOOOOOOOOOOOOOOOOOOOOOOOOOO."] }],
    backSit: [{ ox: 32, oy: 66, palette: QUY_ONG_V2_PALETTE, rows: [".....ONNNNNNNNNNNNNNNNNNNNO.....", "....OBBBBBBBBBBBBBSSCCBBBBBO....", "....OBBBBBBBBBBBBBCCWWCCBBBO....", "....OBBBBBBBBBBBBSSSSWWCSBBO....", "...OOBBBBBBBBBBBBBBCCWWCSBBOO...", "...OBBBBBBBBBBBBBSSWWWWCCBCCO...", "...OBBBBBBBSSBBBCCWWWWWWCSCCO...", "..OOBBBBBBCCSSBCWWWWWWWWWCCCOO..", "..OBBBBSSWWWWWWSSCCWWWWWWWCCBO..", "..OBBBCCWWWWWWWWWWWSSWWWWWWWCO..", "..OBBSSWWWWWWWWWWWWWCCWWWWWWWO..", ".OOBCCWWWWWWWWWWWWWWSSWWWWWCCOO.", "OODBBBBCCWWSSWWWWWWWWWWWCCWWCCOO", "OODDDDDDDDDDDDDSSCCSSCCDDDDDDDOO", ".OOOOOOOOOOOOOOOOOOOOOOOOOOOOOO."] }],
  },
  boots: {
    ops: [
      { kind: 'rect', dx: 1, dy: -8, w: 5, h: 4, color: '#F8FAFC', backColor: '#B8C8F2' },
      { kind: 'rect', dx: 1, dy: -5, w: 5, h: 1, color: '#4C62A6', backColor: '#35457A' },
      { kind: 'rect', dx: 0, dy: -4, w: 7, h: 3, color: '#242F58', backColor: '#18203D' },
      { kind: 'rect', dx: 1, dy: -3, w: 5, h: 1, color: '#4C62A6', onlyFront: true },
      { kind: 'rect', dx: 2, dy: -2, w: 3, h: 1, color: '#E1E9FA', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
  vfx: {
    hairFrontSparkles: [
      { x: 48, y: 6, period: 1850, phase: 0.05, kind: 'bling', size: 'medium', tone: 'cyan' },
      { x: 25, y: 20, period: 2100, phase: 0.42, kind: 'jewel', tone: 'pearl' },
      { x: 70, y: 20, period: 2250, phase: 0.75, kind: 'bling', size: 'small', tone: 'cyan' },
    ],
    hairBackSparkles: [
      { x: 48, y: 12, period: 1900, phase: 0.14, kind: 'bling', size: 'medium', tone: 'cyan' },
      { x: 48, y: 23, period: 2150, phase: 0.56, kind: 'jewel', tone: 'pearl' },
    ],
    chestFrontSparkles: [
      { x: 48, y: 67, period: 1900, phase: 0.15, kind: 'bling', size: 'medium', tone: 'gold' },
      { x: 34, y: 78, period: 2100, phase: 0.52, kind: 'bling', size: 'medium', tone: 'cyan' },
      { x: 62, y: 78, period: 2250, phase: 0.85, kind: 'jewel', tone: 'pearl' },
    ],
    chestBackSparkles: [
      { x: 49, y: 76, period: 1950, phase: 0.22, kind: 'bling', size: 'medium', tone: 'cyan' },
      { x: 37, y: 81, period: 2150, phase: 0.67, kind: 'jewel', tone: 'pearl' },
    ],
    motes: [
      { x: 28, y: 74, period: 2500, phase: 0.10, rise: 15, color: '#B8C8F2', maxAlpha: 0.88 },
      { x: 67, y: 72, period: 2700, phase: 0.48, rise: 15, color: '#FFFFFF', maxAlpha: 0.85 },
      { x: 33, y: 46, period: 2900, phase: 0.78, rise: 13, color: '#FDE68A', maxAlpha: 0.78 },
    ],
  },
};

const QUY_ONG_V3_PALETTE: Record<string, string> = {
  O: OUTLINE,
  K: '#2B2832',
  D: '#1D1B22',
  M: '#413D4B',
  W: '#FFFFFF',
  P: '#F3C4CE',
  R: '#9A6B74',
  Y: '#EAB308',
  G: '#B45309',
  S: '#C8C4D4',
};

const QUY_ONG_V3_DEF: UnifiedOutfitDefinition = {
  id: 'quy_ong_truyen_thong_v3',
  setId: 'quy_ong_truyen_thong_v3',
  topId: 'quy_ong_truyen_thong_v3_top',
  bottomId: 'quy_ong_truyen_thong_v3_bottom',
  hairStyle: 'quy_ong_truyen_thong_v3_hair',
  hair: {"front": [{"ox": 21, "oy": -2, "palette": {"O": "#1B120E", "A": "#493944", "B": "#F1EDF4", "C": "#9E8B9B", "D": "#C8C0CF", "E": "#725B64", "F": "#78514E", "G": "#D8D2DE", "H": "#AEA1B6", "I": "#837888", "J": "#5D4A55", "K": "#976263", "L": "#865854", "M": "#67525D", "N": "#D0C9D6", "P": "#53414C", "Q": "#BDB4C3", "R": "#E4DFE8", "S": "#776671"}, "rows": [".....................OOOOOOOO.........................", "....................OOOOOAOOOO........................", ".................OOOOOOOOOAAOOOOOOOO..................", "..........OOO.OOOOOOAAAAAOOAAOOOOOOOOO................", "..........OOOOOOOOAPPPPAAAOOAOOOPPAOOOOO..............", "..........OOOOAAAPPJJJPPAAOOAOOPPPPAAAOOOOOOOOO.......", "...........OOOOOAAPJPPAOOAAAAAPPPPAAAAAAOOOOOOO.......", ".....O....OOOOAPPJJPPAAAOOOAAAAAAAPPPAAAAAOOOOO.......", "....OOOOOOOOOAPJMJPPPPPPPPOOAOOAPPPJPPAAOOOOO.........", ".....OOOOOOOAPPJJPPJJPPPAAAOOOAPPPPJJMJPPAOOOO........", ".....OOOOAAAAAAOAJJMJPAOOOOAOOOOOOOAPJJPPAOOOOO.......", "......OOOOOOAAAAJJJJAAAPPPOOOOOAAPPPAPPPPOODOOOOOO....", ".......OOOAPPPPMJJPAAJJJPAAAAOPAAPJJJPPJJSRRQOOOOOO...", "......OOAAAPPPMEMJAAJJJPAAAAAAAAAAPJMJPOSQGBNRBNOO....", ".....OOOAPPPOJEEMPPJJJPAPPAAPPAPPPAPJJJOGRDGDGBNOO....", ".....OOAPPPAOMEMJPMJJJPPJPPAAAAPJPPPJMJDRBGHHHNOOO....", "....OOOAAPAAJMMJAJEJJJJJJPPPAAPPPJJPPMJMNGDHCQGOOO....", "...OOOAAOOAPPJJAAJMMJJJJJPPPPAPPPPJJAJEJJINGQGRDOOO...", "..OOOAAAAOAAAJPAPEEEMMMJJOOPPPAOPJJJJJMMJNRBGGRDOAOOO.", ".OOOOAAOOAAAAPPAJMMEMEMMPOOOPAOOOJMMMMJJJNRRGSQOOAOOOO", "OOOOAAOOOAAAOPAPJJJMMSSEOOOOAOOOOJEEEJPPPJOOOOOOOOOOOO", "OOOOOOOAPPAOOAOPJJJJMESMOOOOOOOOOOEMMJPAPAOODDOAAOOOO.", ".OOOOOOAPPAOOAOPJJJJJMEOOOOOOOOOOOMMJJPAPPJINNOOAOOO..", "..OOOOOAPPOOPPAPJJJPJJMOOOOOOOOOOOJJJPPAOJJOOOOOAOOO..", "..OOAOAAAAOAPPPPJJPPJJJO.........OPJJPPPAPPPOJOOOOOOO.", "..OOOOAOOOOPAAAPJJPPJJAO.........LPMJPPJPAPPOSOOOOOOOO", "..OOOOAOOOAAOOAPPJPPJMOO.........LOJJPPJJPAAOAPAOOOOOO", "...OOOAOOAAAOAPPPPAPJMO...........OJJPPJJPAAAOPPOOOOO.", "..OOOOOOOAAAOAPAPPAAJMO............JJPAJJPOOOOOAOOOO..", ".OOOOOOOOAAOOPPAPPAOJJ.............MMPOJPPAOOOOOOOO...", "OOOOOOOOOAAOPPAAPPAOJJ.............JJPOAPPPOOOOOOOOO..", "..OOOOOOAAOOPPAAPPOOPJ.............JJOAOOPPAOOOOOAOO..", ".....OOOAAOOP............................OAAOOOOOAOO..", ".....OOOAOOAP............................OOOOOOOOOOO..", "....OOOOOOOAA............................AOOOOOOOOO...", "....OOOOOKJAO............................AAOFOOOOOO...", "....OOOOOOOOO............................POO.OO.......", ".....OOOOOOOA............................AOL.OO.......", "......OOOO.O..............................L.OOO.......", ".......OOO..................................OOO.......", "........OOO................................OOO........", "........OOOF...............................OO.........", "...........................................O..........", "..........................................O...........", "..........................................O..........."]}], "back": [{"ox": 21, "oy": -3, "palette": {"O": "#1B120E", "A": "#5F4B57", "B": "#473843", "C": "#95605A", "D": "#844E4B", "E": "#51414C"}, "rows": [".....................OOOOOOOO........................", "....................OOOOOOOOO........................", "..............OOOO.OOOBOOOOOOOOOO.......O............", "............OOOOOOOOOBBOOOOOBOOOOOOOOOOOOO...........", "..........OOOOOBBBOOOBBOOOBBBBBBOOOOOOOOOO...........", "..........OOBBOBEEBOOBBOBBOOBBEEBBBBBBOOO............", ".........OOBOOOOOOOOOBOOOOOOOOOOOBBBOOOOO............", ".........OOOOOOBEBOOOOOBBBOOOBEEEOBBEEOOOOOOOOOOO....", ".........OOOOBEEEBOBBOOEEEBOOOEAAEEEBEEBOOOOOOOOO....", "........OOOBBEEBOOBEEOEEEEEBBOOEAAEEBOBEEEBOOOOOO....", "......OOOOBEEAEBOBEEBOEAEEEEBBOOEAEEEEOBBBOOOOOO.....", "....OOOOBBBEEEEBOEEEBOAAAAEEBEEBOAAEEEEEEEBOOOO......", "....OOOOOOBEEAEOEEEEBEAAAAAEBEEEOAAAEEAEEEEBOOOO.....", ".....OOOOEEEAABEAAAEBOAAAAAAEEAEBOAAAEAAEBEEBOOOO....", "......OOBEBEAEOAAAAEBOAAAAAAEAAAEOAAAEAAABBBEBOOO....", ".....OOEEEBAAEBAAAAEBBEAAAAAEAAAABEAAEEAABBBBBBOOO...", ".....OOEEBEAAEEAAAAEBBOAAAAAEAAAABOAABBEEEBEBBOOOO...", "....OOOEBBAAAOEAAAAEBBOAAAAAEEAAAEOEABOEEEBBEOOOOOOO.", "....OOBEBEEAABEAAAAEAEBEAAAAEBEAAEBEABOEEAEBEBOOOOOOO", "....OOEEBEEAAOEAAAAEAAEOEAAAEBEEAEBOABOOBEEOEBOOOOOOO", "...OOBEBOEEEEOEAAAAEAAABOEEEAEBEEEBOEOBOOBEOBBBOOOOO.", "...OOBBOBEEEBOBEAAEBAAABOOBEEEBBEBBBBOEEOOBBOEBOOO...", "..OOOOOOBEEEBBBEEAEBEAAEOOOBEEEOBBOBOOEEBOBBOBBOOO...", "OOOOOOOBBEEEBBOEEAABBAAEBBOOOEEBOOOOOBEEBOBOOBBBOO...", "OOOOOOOBBBEBBEOEEAAEBEAEBEEOOOOOOOOOOBEEEOBBOOBBOO...", ".OOOOOBEBOEBBEEOEEEEBEEBEAAEBBBBOOOBEEEEEBBBBBOBOO...", "...OOOBEBOOBBEEOOEEEOBEBEAABBEEBBOBBEEEEEBBBEBBOOO...", "....OOBBOOOOOEEBOBEEOBBOEAEOBEEEEBBEEEEEEBOOEBBOOO...", "...OOBEOOBOOBEEBBOOEBOBOAEOOBEEEEEBEEEEEBBOBBBBOOO...", "...OOBBOOBBOEEEBEBOOOBOEEOOBBBEAAEBBEEEEBOOBOBBOOO...", "...OOBOOBBOOEEBOBOEEBOBOOOEEEBEAAEBOBEEBBOEBOOBBOO...", "...OOOOOBBOOEBOOBOEBOOOOOBEEEBEAAEBOBEEBBOBBOOOBOOO..", "...OOOOOOOOOEBOBBBEEBBBOBEEEBBEAEEBOOEEBOOBBOOOOOOO..", "...OOOOOOOOBEOOBBBEEEBBOBEEEBBEEEBBOBBBOOOBBOOOOOOOOO", "...OOOOOOOOBBOOOEBOEEEBOBEEEBBEEEBOOBBOOOOBOOOOOOOOO.", "....OO.OOOOOOOOOEBOBEEBOOBEEBBEEEBOOBOOOOOBOOOOOOO...", ".......OOOOOOOOOBBOOBBBOOBBBBBEEBOOOOOOOOBOCOOO......", ".......OOOO..OOOOBOOOBBBOBBBOBEBOOOOOBBOOOCCOOO......", ".......OOOD..OOBOOBOOOBBOOOOOBEBOOBBBBOOOOCCOO.......", "........OOO...BBOOOOBOOOOOOOOBBOOOBBBOOO.DDOOO.......", "........OOO....BOOOOBBOOOOOOBBOOOOBOBBO....OOO.......", ".........OO....OOOOBBBBOOOOOOOOOOOBOOOB....OO........", "...............OOBOOBBOOOBOOOOOOOOOOOOO..............", ".............OOOOBOOOBBOOBBBBBOOOOOOOOOO.............", ".............OOOOOOOOOBOOOBBOOOOBOOOOOOO.............", "...............OOOOOOOOOOOOOOOOOOOOOOOO..............", "................OOOOOOOOOOOOOOOOOOOOOOO..............", "................OOOOOOOOOOOOOOOOOOOOOOO..............", "................OOO.OOOOOOOOO..OOOO.OO..............."]}]},
  top: {
    sleeves: {
      outlineRadius: 4.35,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        { ratio: 0.78, radius: 3.3, color: '#2B2832', endCapRadius: 3.15, endCapColor: '#1D1B22', cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#FFFFFF', glintDy: -1, glintColor: '#F3C4CE' } },
        { ratio: 0.64, radius: 3.35, color: '#413D4B' },
        { ratio: 0.56, radius: 2.8, color: '#2B2832' },
        { ratio: 0.54, radius: 1.4, color: '#FFFFFF', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
    },
    front: [{ ox: 36, oy: 49, palette: QUY_ONG_V3_PALETTE, rows: ["....OOOO........OOOO....", "...OWWWO........OWWWO...", "..OKKWMMO......OMMWKKO..", "..OKKKWMMO....OMMWKKKO..", ".OKKKKKWMMO..OMMWKKKKKO.", ".OKKKWWKMMOOOOMMKWWKKKO.", ".OKKWPWKKWWWWWWKKPWKKKO.", ".OKKKWKKKKMKKMKKKKWKKKO.", ".ODKKKKKKKMKKMKKKKKKKDO.", ".ODKKWWKKKMKKMKKWWKKKDO.", "..OKWPWKKKKKKKKKWPWKKO..", "..OKKWKKKKKKKKKKKWKKKO..", "..ODDDDDDDDDDDDDDDDDDO..", "..OMMMMMMMMMMMMMMMMMMO..", "..OKKKKSSSSSSSSSSKKKKO..", "..ODDDDDDDDDDDDDDDDDDO..", "..OKKKKKKKMKKMKKKKKKKO..", "..OKKWWKKKMKKMKKWWKKKO..", "..ODKWPWKKMKKMKKWPWKDO.."] }],
    back: [{ ox: 36, oy: 49, palette: QUY_ONG_V3_PALETTE, rows: ["....OOOOOOOOOOOOOOOO....", "...OKKKKKKKKKKKKKKKKO...", "..OKKKKKKKKKKKKKKKKKKO..", "..OKKKKKKKKKKKKKKKKKKO..", ".OKKKKKKKKKKKKKKKKKKKKO.", ".OKKKKKKKKKKKKKKKWKKKKO.", ".OKKKKKKKKKKKKKKWPWKKKO.", ".OKKKKKKKKKKKKKKKWKKKKO.", ".ODKKKKKKKKKKKWKKKKKKDO.", ".ODKKKKKKKKKKWPWKKKKKDO.", "..OKKKKKKKKKKKWKKKKKKO..", "..OKKKKKKKKKKKKKKKKKKO..", "..ODDDDDDDDDDDDDDDDDDO..", "..OKKKKKKKKKKKKKKKKKKO..", "..OKKKKKKKKKKKKKKKKKKO..", "..OKKKWWKKKKKKKKKKKKKO..", "..OKKWPWKKKKKKKWWKKKKO..", "..ODKKWKKKKKKKWPWKKKDO..", "..ODDDDDDDDDDDDWDDDDDO.."] }],
  },
  topSkirtOverlay: {
    front: [{ ox: 42, oy: 62, mirrored: true, palette: QUY_ONG_V3_PALETTE, rows: [".OOOO.", "OSSWSO", "OYYGYO", "OYYOYO", ".OY.O.", ".OG.O.", ".OY.O.", ".OY.O.", ".OG.O.", "OYYYO.", "OYGYO.", "OGGGO.", ".OOO.."] }],
    frontSit: [{ ox: 42, oy: 62, mirrored: true, palette: QUY_ONG_V3_PALETTE, rows: [".OOOO.", "OSSWSO", "OYYGYO", "OYYOYO", ".OY.O.", ".OG.O.", ".OY.O.", "OYYYO.", "OYGYO.", "OGGGO.", ".OOO.."] }],
  },
  bottomUnder: {
    color: '#2B2832',
    shadeColor: '#1D1B22',
  },
  bottomSkirt: {
    front: [{ ox: 32, oy: 67, palette: QUY_ONG_V3_PALETTE, rows: [".....ODDDDDDDDDDDDDDDDDDDDO.....", "....OKKKKKKKKMDDKMKKKKKKKKKO....", "....OKKKWWKKKMDDKMKKKKKKWKKO....", "....OKKWPWKKKMDDKMKKKKKWPWKO....", "...OOKKKWKKKKMDDKMKKKKKKWKKOO...", "...OKKKKKKKKMKDDKMKKKKKKKKKKO...", "...OKKKKKKKKMKDDKMKKKKWWKKKKO...", "..OOKKKKKKKKMKDDKMKKKWPWKKKKOO..", "..OKKWWKKKKKMKDDKMKKKKWKKKKKKO..", "..OKWPWKKKKKMKDDKMKKKKKKKKKKKO..", "..OKKWKKKKKKMKDDKMKKKKKWKKKKKO..", ".OOKKKKKKKKKMKDDKMKKKKWPWKKKKOO.", ".OKKKKKWWKKKMKDDKMKKKKKWKKKKKKO.", ".OKKKKWPWKKKMKDDKMKKKKKKKKKKKKO.", ".OKKKKKWKKKKMKDDKMKKKWWKKKKKKKO.", ".OKKKKKKKKKKMKDDKMKKWPWKKKKKKKO.", "OODKKKKKKKKKMKDDKMKKKWKKKKKKKDOO", "OODDDDDDDDDDMDDDDMDDDDDDDDDDDDOO", ".OOMMMMMMMMMMOOOOOMMMMMMMMMMMOO.", "..OMMKDMKDMKD....OKDMKDMKDMKKO..", "..ODDDDDDDDDD....ODDDDDDDDDDDO..", "..OOOOOOOOOOO....OOOOOOOOOOOOO.."] }],
    frontSit: [{ ox: 32, oy: 66, palette: QUY_ONG_V3_PALETTE, rows: [".....ODDDDDDDDDDDDDDDDDDDDO.....", "....OKKKKKKKKMDDKMKKKKKKKKKO....", "....OKKKWWKKKMDDKMKKKKKKWKKO....", "....OKKWPWKKKMDDKMKKKKKWPWKO....", "...OOKKKWKKKKMDDKMKKKKKKWKKOO...", "...OKKKKKKKKMKDDKMKKKKKKKKKKO...", "...OKKKKKKKKMKDDKMKKKKWWKKKKO...", "..OOKKKKKKKKMKDDKMKKKWPWKKKKOO..", "..OKKWWKKKKKMKDDKMKKKKWKKKKKKO..", "..OKWPWKKKKKMKDDKMKKKKKKKKKKKO..", "..OKKWKKKKKKMKDDKMKKKKKWKKKKKO..", ".OOKKKKKKKKKMKDDKMKKKKWPWKKKKOO.", "OODDDDDDDDDDMDDDDMDDDDDDDDDDDDOO", ".OOMMMMMMMMMMOOOOOMMMMMMMMMMMOO.", "..OMMKDMKDMKD....OKDMKDMKDMKKO..", "..ODDDDDDDDDD....ODDDDDDDDDDDO..", "..OOOOOOOOOOO....OOOOOOOOOOOOO.."] }],
    back: [{ ox: 32, oy: 67, palette: QUY_ONG_V3_PALETTE, rows: [".....ODDDDDDDDDDDDDDDDDDDDO.....", "....OKKKKKKKKKKKKKKKKKKKKKKO....", "....OKKKKKKWKKKKKKKKKKKKKKKO....", "....OKKKKKWPWKKKKWWKKKKKKKKO....", "...OOKKKKKKWKKKKWPWKKKKKKKKOO...", "...OKKKKKKKKKKKKKWKKKKKKKKKKO...", "...OKKKWWKKKKKKKKKKKKKKKKKKKO...", "..OOKKWPWKKKKKKKKKKKKWWKKKKKOO..", "..OKKKKWKKKKKKKKKKKKWPWKKKKKKO..", "..OKKKKKKKKKKKKKKKKKKWKKKKKKKO..", "..ODDDDDDDDDDDDDDDDDDDDDDDDDDO..", ".OOMMKDDKMKKDDKMKKDDKMKKDDKMMOO.", ".OOMMKDDKMKKDDKMKKDDKMKKDDKMMOO.", ".OOMMKDDKMKKDDKMKKDDKMKKDDKMMOO.", ".OOMMKDDKMKKDDKMKKDDKMKKDDKMMOO.", ".OOMMKDDKMKKWPKMKKDDKMKKDDKMMOO.", "OOMMKDDKMKKKWWKMKKDDKMKKDDKMMOO.", "OODDDDDDDDDDDDDDDDDDDDDDDDDDDOO.", ".OOOOOOOOOOOOOOOOOOOOOOOOOOOOOO."] }],
    backSit: [{ ox: 32, oy: 66, palette: QUY_ONG_V3_PALETTE, rows: [".....ODDDDDDDDDDDDDDDDDDDDO.....", "....OKKKKKKKKKKKKKKKKKKKKKKO....", "....OKKKKKKWKKKKKKKKKKKKKKKO....", "....OKKKKKWPWKKKKWWKKKKKKKKO....", "...OOKKKKKKWKKKKWPWKKKKKKKKOO...", "...OKKKKKKKKKKKKKWKKKKKKKKKKO...", "...OKKKWWKKKKKKKKKKKKKKKKKKKO...", "..OOKKWPWKKKKKKKKKKKKWWKKKKKOO..", "..OKKKKWKKKKKKKKKKKKWPWKKKKKKO..", "..OKKKKKKKKKKKKKKKKKKWKKKKKKKO..", "..ODDDDDDDDDDDDDDDDDDDDDDDDDDO..", ".OOMMKDDKMKKDDKMKKDDKMKKDDKMMOO.", ".OOMMKDDKMKKWPKMKKDDKMKKDDKMMOO.", "OOMMKDDKMKKKWWKMKKDDKMKKDDKMMOO.", "OODDDDDDDDDDDDDDDDDDDDDDDDDDDOO.", ".OOOOOOOOOOOOOOOOOOOOOOOOOOOOOO."] }],
  },
  boots: {
    ops: [
      { kind: 'rect', dx: 1, dy: -8, w: 5, h: 4, color: '#FFFFFF', backColor: '#D6D3DE' },
      { kind: 'rect', dx: 1, dy: -5, w: 5, h: 1, color: '#413D4B', backColor: '#2B2832' },
      { kind: 'rect', dx: 0, dy: -4, w: 7, h: 3, color: '#1D1B22', backColor: '#141218' },
      { kind: 'rect', dx: 1, dy: -3, w: 5, h: 1, color: '#FFFFFF', onlyFront: true },
      { kind: 'rect', dx: 2, dy: -2, w: 3, h: 1, color: '#C8C4D4', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
  vfx: {
    hairFrontSparkles: [
      { x: 64, y: 18, period: 1850, phase: 0.08, kind: 'bling', size: 'medium', tone: 'pearl' },
      { x: 24, y: 21, period: 2150, phase: 0.50, kind: 'jewel', tone: 'pink' },
    ],
    hairBackSparkles: [
      { x: 26, y: 19, period: 2000, phase: 0.22, kind: 'bling', size: 'small', tone: 'pearl' },
      { x: 69, y: 21, period: 2200, phase: 0.64, kind: 'jewel', tone: 'pink' },
    ],
    chestFrontSparkles: [
      { x: 48, y: 66, period: 1900, phase: 0.14, kind: 'bling', size: 'medium', tone: 'gold' },
      { x: 34, y: 74, period: 2100, phase: 0.52, kind: 'bling', size: 'small', tone: 'pearl' },
      { x: 62, y: 78, period: 2250, phase: 0.85, kind: 'jewel', tone: 'pink' },
    ],
    chestBackSparkles: [
      { x: 51, y: 72, period: 1950, phase: 0.18, kind: 'bling', size: 'medium', tone: 'pearl' },
      { x: 35, y: 78, period: 2150, phase: 0.66, kind: 'jewel', tone: 'pink' },
    ],
    motes: [
      { x: 28, y: 74, period: 2550, phase: 0.12, rise: 14, color: '#FFFFFF', maxAlpha: 0.88 },
      { x: 67, y: 70, period: 2750, phase: 0.48, rise: 15, color: '#F3C4CE', maxAlpha: 0.84 },
      { x: 33, y: 45, period: 2950, phase: 0.78, rise: 12, color: '#FDE68A', maxAlpha: 0.76 },
    ],
  },
};

const QUY_ONG_V4_PALETTE: Record<string, string> = {
  O: OUTLINE,
  W: '#F5F4FD',
  I: '#E3E1F7',
  L: '#C2C0EE',
  P: '#9895D8',
  B: '#6C6AA8',
  N: '#3B396E',
  K: '#242348',
  Y: '#FACC15',
  G: '#CA8A04',
};

const QUY_ONG_V4_DEF: UnifiedOutfitDefinition = {
  id: 'quy_ong_truyen_thong_v4',
  setId: 'quy_ong_truyen_thong_v4',
  topId: 'quy_ong_truyen_thong_v4_top',
  bottomId: 'quy_ong_truyen_thong_v4_bottom',
  hairStyle: 'quy_ong_truyen_thong_v4_hair',
  hair: {"front": [{"ox": 21, "oy": -4, "palette": {"O": "#1B120E", "A": "#CEBECA", "B": "#72576A", "C": "#99879E", "D": "#E3D7DD", "E": "#A76A68", "F": "#837188", "G": "#B2A1B4", "H": "#D9CAD3", "I": "#905D6A", "J": "#725F75", "K": "#C0B0C0", "L": "#8D7C92", "M": "#79677E"}, "rows": [".......................OOO...........................", "........................OOO..........................", "........................OOOO.........................", ".................OOOOOOOOKKO.OOOOOO..................", "...............OOOOOOOOOOKKOOOOOOOOOOO...............", "..............OOOKKKAKGGJKKOOKAAAKGKOOO..............", "............OOOKKAHDDHKGGKGKKAHHHHHAAKOO.............", "...........OOOKAAHHHHAAAGGKAAAAAAHHAAKGOOO...........", "..........OOKAKKKKAKKKKKKGKKKKKKAAAAKKGGOOO..........", ".........OOCGKKAAHDDHAAGGGKKGKAHHHHHHAKGGLOO.........", "........OOLGGAHDDDHAKKAKGGGGKAAAAADDDHHAAKKOOOOO.....", "......OOOOKKHDDDDHAGGKKCKGLKKCCCKGAHDDDAKKKKKOOOO....", ".OOOOOOOKKAHHHDDHKKAHHKGAGGGGKAHAAKKAHHAAKGGCGOO.....", ".OOOOOGKKKKKAHDHKKHHAKKAAKGGKKAAHHHAAAHHHAKGOOOO.....", "..OOOGGGGKAAHDHKAHHHKKHHAKKKKKKKAHHHHAHHHHAKGOO......", "....OOOKKHHDDDAHHHHAAHHHHKKKAAAAAHDHHHAAHHHAGGO......", "....OOGKAHHDHAADDHHAHHHHHKGKAHHHAAHHHDHAAHAHAGOO.....", "...OOGGKDDDDAKHDDDHHDHHHAKGAKAHHHAAHDDDHKHHAAKGOO....", "...OGGGKHHHKKADDDDHDDHHHAAAAAHHHHAADDDDDAKAAAKGOO....", "..OOGGGKAHKKKDDDDHDDDDHAKKHAAHHHHHAHHHDDHKKAKKKOO....", ".OOGGGKAKKKKADDDDHDDDDAFKKAAKKAHHDHHDHHDHAGKKKKGOO...", ".OOGGKKKKKKKHDDHHHDDDDAFLKAALFLDDDDHDHAHHHKGGKKKOO...", ".OOGOKKGAAKAHDDAAHDDDHJLCLKCFFMDDDDHDHKAHHHAGGGKGOO..", "OOMOMGAAAAGADHHKAHDDDDMLLLCLFFMADDHHHHAKAAHHAGCGGGOO.", "OOOOGGAAAKKHHAKKAHDDDHFFFLCFMJMFDDHAHHHAKKKAHAKLCGCOO", ".OOOGGGGGKHHAKGAAHHHHMMFFFFFMMFMAHHAAHHHAKCCKCLCOOOOO", "..OOGKKGKHHAKGKHAHHHHM.........FAHHAAHDHHAKGGKGGGOOO.", "..OOGGKKHHAAKGAHAAHHAM..........AHHAKDDHHHKCGKGGGOO..", "..OGGGGKAKKGGGAHAKHHA...........HHHAKHHAHAKGCGGGCOO..", "..OLCGGGGGGKAKHHKKHHH...........KAHAGHHAHAAGGGGGCLO..", "..OOGGGGGGKAAAHHKKHHH...........KHHKGHHAHAAKGGGGCLO..", "..OOKKGGCKAHAADHAKAHH...........GAHKGAHAAAAALKGGGGO..", "..OOKGLCGAHAGADHKKAHA...........LAHLGAHKAHHKFGGCGOO..", "..OOGLGCKAAKGAHKGLAHKG..........LHAFFKHKKAHAFFLLLOO..", "..OLFJGCKHKKA............................AAAGMLOFOO..", ".OOOOLCFAAKGK............................KKAKJLOOOOO.", ".OOOOCLOAAKCA............................KLKKKMOOOO..", "...OOGOAAKLKH............................KLJGGFOO....", "....OCOKABGKK............................GCJJJFOOO...", "....OOOMFBGGF............................GFB.OOOO....", "...OOOOO.EBG..............................B.OOOOO....", "...OOOOO..BG................................OOO......", "....O.OOO.II...............................OOOO......", ".......OOO.E...............................OOO.......", "........OO.................................O........."]}], "back": [{"ox": 23, "oy": -5, "palette": {"O": "#1B120E", "A": "#C8B8C6", "B": "#514E7F", "C": "#907F97", "D": "#8C5858", "E": "#DFD3DA", "F": "#78667A", "G": "#AF9EB2", "H": "#D5C6D1", "I": "#755565", "J": "#817085", "K": "#8884B1", "L": "#93606C", "M": "#BBABBC", "N": "#9B89A2", "P": "#87768F"}, "rows": ["........................OOOO.....................", "........................OOOOO....................", ".................OOOOOO.COAMOO...................", "..............OOOOOOOOOOOOAMOOOOOOO..............", "............OOOAMAAAAAMMMOAAMOOOOOOOO............", "...........OOOMAAHHHHAAAMGMAMOAAHAAMOO...........", ".........OOOGMHHEHAMMMGMMGGMMMMAAHHAGOO..........", "........OOOMAAHHHAAAHMGPGGGGMMAHAAAAAMOO.........", ".......OOGMMAAMAHHEEAMPAAMMMMMAHEHHMMAMOO........", "......OOGGGMAMAEEEEHMGAHAAAAAMMAHHHHAMMGOO.......", ".....OOGPMAHMAEHHHHMMMEHAHAAHHAMAHHEHAMGCOO......", "....OOOOMAAMAEEHHHAMMHEHHHHAHHHMGHEEEEHMCJOO.....", ".....OOGAHMAEEEEEHMMMHEEEHHHHEHHGAEEEEHAMNOO.....", "....OOGMHAMHEEEEEAMAAHEEEEHHHEEEAMHEEEEAAMCOO....", "...OOMMAHMHEEEEEEAHAAEEEEEAHEEEEHMHEEEEAHHMJOO...", "...OOMMAMAEEEEEEEAHAHEEEEHMHEEEEEAAEEEEHAHAMO....", "..OOGGGAMHEEEEEEHAEAHEEEEEMHEEEEEHMEEHEHAAHMOO...", ".OOGGGAAHEEHEEEEAHEAHEEEEHMEEEEEEHMHEEHEAMAMMO...", ".OGGFAAAHEHHEEEEMHEHHEEEEHAHEEEEEHMHEHHHHMMMMOO..", "OOGOMAAAHHAAEEEHAEEHAEEEEHAEEEEEEHAHHHHHHMMGGMOO.", "OOOOAHAAHHAAEEEAAEEHAEEEEAAEEEEEEHAHAAHHAMMMPGGOO", "OOOOAAMAEHAHEEEAHEEHAHEEEAAHEEEHHHAAAAHHAMAMOOOOO", "OFOOAAMHEAAEEEHHHHEEAAEEHAAHEEEHHHAMAMHHMGHAGOOOO", "..OGMMMHHAAEEHHHHHEEAAHEEAMHEEHHAHAAHMAHAGAAGOO..", ".OOGGGAHHMHEEHHHAAEEHMAEEHNAHEHAAHMAEMAHMGAAGOO..", ".OOGGNAHAMHEHHHHAAEEHMAEEAMMHEHAAHMHEAMAMGMAGOO..", ".OOGGNAHMMHEHAHHMAEEEAMHEHNMAHEMMAMHEAGGMAMMGOO..", ".OOGCMHAMMHHAAHAMAEEEANAHHNCAHEAMANHEHGGAHMMMOO..", ".OOPNMAMCCHHAAAAGAEEEAJMAAMGAHHAMMMHEHGNAHMGMMO..", "..OPNGCGGMAAAAAAMAEEHMMMMAMGGAHAGGMHEAGGAAGCGGOO.", "..OGGGMGGMAAAAMMMHEHAMMMCAAGGMAAMMAHHMGGMAGPONCOO", ".OOGGGGCMMGMAHMGMEHAMCAAMCMGMCAAMMAHAMMAGMGCOOOOO", ".OOGPPNGMMGMAHMGHHAMGMAHAMPMAMCMMMAHMMAAGNGGOOOOO", "OOPJONCMMGGGMAAMHAMMNGAHHAGMAMGJPPMMGMAGCCGGOO...", "OOOOONFMMMCPMMMAAMGGMMMHHAGMAMGMMMMGGAAMCJCGO....", "OOOOOGOMMMMMGMMAMGGMAAGMHAMAMNMMAAMGAAANNFOJOO...", "...OOOOJMMMMGPMMMMMNAAMOOOMMNMAAAMPPMMMGGLOJOO...", "...OOOO.PGGGMMCAAAAGNMOOKKOOMAMMAJPGGPPNP.OOO....", "...OOOO.IGGGMMMNMMAMGOOOOOBBGMCCPGGMMJNNL.OO.....", ".....OO..JGGMAMNNGMNNOGNMANOOCPCGMMNCCPLLOOO.....", ".....OOO.LFPCMAMGGGGCMMGAHMMAPNGGMMGGP...OO......", ".....OOO..IJCGMMMGGGMMMMAHAMMFJCNGNGGF...OO......", "......OO..DFCNGNGGGPMMAAHEHAMMFNGGGGJI...O.......", "...........DJNGGGGGCAMAAHEEAMAOGGNNCO............", "..........OOOOGGGGGAMPAAHEEHMAOGNCNJPO...........", "..........OOOOCNPPPMOJMAHEHAMMHJFCGOOO...........", "...........OOOOCPOPGOPNMHHHAJPMOOJOOOO...........", "..............OOOOOOOOGMHHAAGOOOOOO..............", "................OOOOOOGMHHAGGOO.OO...............", "...................OOOOMHMGCOO...................", "......................OGMMOGOO...................", ".....................OOGGOOOO....................", ".....................OOOOO......................."]}]},
  top: {
    sleeves: {
      outlineRadius: 4.35,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        { ratio: 0.78, radius: 3.3, color: '#C2C0EE', endCapRadius: 3.15, endCapColor: '#9895D8', cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#FFFFFF', glintDy: -1, glintColor: '#E3E1F7' } },
        { ratio: 0.64, radius: 3.35, color: '#E3E1F7' },
        { ratio: 0.56, radius: 2.8, color: '#F5F4FD' },
        { ratio: 0.54, radius: 1.4, color: '#FFFFFF', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
    },
    front: [{ ox: 36, oy: 49, palette: QUY_ONG_V4_PALETTE, rows: ["....OOOO........OOOO....", "...OWWWO........OWWWO...", "..OWWWPPO......OPPWWWO..", "..OWWWWPPO....OPWWWWWO..", ".OWWWWWWPPO..OPWWWWWWWO.", ".OWWWWWWWPPOOPWWWWWWWWO.", ".OWWWIIWWWPPLPWWWWWWIIO.", ".OIWWLLWWWPPPPWWWWWWIIO.", ".OIWWWWWWWWPPWWWWWWLLIO.", ".OIIWWWWWWLPWWWWWLLWWIO.", ".OIIWWWWWWWWWWWWWWWWWIO.", "..OIIIIIIIIIIIIIIIIIIO..", "..OKKKKKKKKKKKKKKKKKKO..", "..ONNNNNNNNNNNNNNNNNNO..", "..ONNYYGYNNNNYYYGYNNNO..", "..OKKKKKKKKKKKKKKKKKKO..", "..OWWWWWWWWWWWWWWWWWWO..", "..OIIIIIIIIIIIIIIIIIIO..", "..OWWWWWWWWWWWWWWWWWWO.."] }],
    back: [{ ox: 36, oy: 49, mirrored: true, palette: QUY_ONG_V4_PALETTE, rows: ["....OOOOOOOO", "...OWWWWWWWW", "..OWWWWWWIII", "..OIIIIIIIII", ".OWWWWWWWWWW", ".OWWWWWWWWWW", ".OWWLLWWWWWW", ".OWWWWWWWWWW", ".OIWWWWWWWWW", ".OIIWWWWWWWW", ".OIIIWWWWWWW", "..OIIIIIIIII", "..OKKKKKKKKK", "..ONNNNNNNNN", "..ONNNNNNNNN", "..OKKKKKKKKK", "..OWWWWWWWWW", "..OIIIIIIIII", "..OWWWWWWWWW"] }],
  },
  topSkirtOverlay: {
    front: [{ ox: 42, oy: 62, palette: QUY_ONG_V4_PALETTE, rows: ["...OOOOOO...", "..OYYGYYYO..", "..OYYOYYGO..", "...OOYYYO...", "...OYYOYYO..", "...OGYO.YO..", "...OYYO.YO..", "...OYYO.GO..", "..OYYYO.YO..", "..OGYYO.YO..", "...OOO.OYYO.", ".......OGYO.", ".......OYYO.", ".......OGGO.", "........OO.."] }],
    frontSit: [{ ox: 42, oy: 62, palette: QUY_ONG_V4_PALETTE, rows: ["...OOOOOO...", "..OYYGYYYO..", "..OYYOYYGO..", "...OOYYYO...", "...OYYOYYO..", "...OGYO.YO..", "...OYYO.YO..", "...OOO.OYYO.", ".......OGYO.", ".......OYYO.", ".......OGGO.", "........OO.."] }],
    back: [{ ox: 39, oy: 60, mirrored: true, palette: QUY_ONG_V4_PALETTE, rows: [".OOOOOO..", "OLLLLLLBO", "OLPPBPLPO", "OLLLLLLPO", "OBBBBBBO.", ".OOLPBO..", "OLLLLLPO.", "OLPPPLPO.", "OPPPPBPO.", "OBBBBBO..", ".OOOOO..."] }],
    backSit: [{ ox: 39, oy: 60, mirrored: true, palette: QUY_ONG_V4_PALETTE, rows: [".OOOOOO..", "OLLLLLLBO", "OLPPBPLPO", "OLLLLLLPO", "OBBBBBBO.", ".OOLPBO..", "OLLLLLPO.", "OLPPPLPO.", "OBBBBBO..", ".OOOOO..."] }],
  },
  bottomUnder: {
    color: '#F5F4FD',
    shadeColor: '#3B396E',
  },
  bottomSkirt: {
    front: [{ ox: 32, oy: 67, mirrored: true, palette: QUY_ONG_V4_PALETTE, rows: [".....OKKKKKKKKKK", "....OWWWIIWWONNN", "....OWWWIIWWONNN", "....OWWWIIWWONKN", "...OOWWWIIWWONKN", "...OWWLLIIWWONKN", "...OWLLWIIWWONKN", "..OOWWWWIWWWONKN", "..OWWWWWIWWWONKN", "..OWWLLLIWWWONKN", "..OWWLPLWWIIPNKN", ".OOWWWLLWWIIPNKN", ".OWWWWWWWIIPPNKN", ".OWWWLLWWIIPPNKN", ".OWWLLPWWIILPNKN", ".OWWWLLWWIILLNKN", "OOWWWWWWWIILPNKN", "OOWLLWWWWILLPNKN", "OOLLPLLLWLLPPNNN", ".OIIIIIIIIIIINNN", ".OIIIIIIIIIIINNN", "..OOOOOOOOOOOOOO"] }],
    frontSit: [{ ox: 32, oy: 66, mirrored: true, palette: QUY_ONG_V4_PALETTE, rows: [".....OKKKKKKKKKK", "....OWWWIIWWONNN", "....OWWWIIWWONNN", "....OWWWIIWWONKN", "...OOWWWIIWWONKN", "...OWWLLIIWWONKN", "...OWLLWIIWWONKN", "..OOWWWWIWWWONKN", "..OWWWWWIWWWONKN", "..OWWLLLIWWWONKN", "..OWWLPLWWIIPNKN", ".OOWWWLLWWIIPNKN", "OOWLLWWWWILLPNKN", "OOLLPLLLWLLPPNNN", ".OIIIIIIIIIIINNN", ".OIIIIIIIIIIINNN", "..OOOOOOOOOOOOOO"] }],
    back: [{ ox: 32, oy: 67, palette: QUY_ONG_V4_PALETTE, rows: [".....OBBBBBBBBBBBBBBBBBBBBO.....", "....OWWWWWWWWWWWWWWWWWWWWWWO....", "....OWWWWWWWWWWWWWWWWWWWWWWO....", "....OWWWWWWWWWWWWWWWWWWWWWWO....", "...OOWWWWWWWWWWWWWWWWWWWWWWOO...", "...OWWWWWWWWWWLLWWWWWWWWWWWWO...", "...OWWWWWWWWWLLPLWWWWWWWWWWWO...", "..OOWWWWWWWWWWLLWWWWWWWWWWWWOO..", "..OWWWLLWWWWWWWWWWWWWWLLWWWWWO..", "..OWWLLPLWWWWLLWWWWWWLLPLWWWWO..", "..OWWWLLWWWWLLPLWWWWWWLLWWWWWO..", ".OOWWWWWWWWWWLLWWWWWWWWWWWWWWOO.", ".OWWWWWLLWWWWWWWWWWLLWWWWWWWWWO.", ".OWWWWLLPLWWWWLLWWLLPLWWLLWWWWO.", ".OWWWWWLLWWWWLLPLWWLLWWLLPLWWWO.", ".OWWLLWWPPWWWWLLWWWWWWWWLLWWWWO.", "OOWLLPPWWLLPWWPPWWLLPWWPPWWLLPOO", "OOWPPWWLLPWWLLPPWWPPWWLLPWWPPWOO", "OOIIIIIIIIIIIIIIIIIIIIIIIIIIIIOO", ".OOOOOOOOOOOOOOOOOOOOOOOOOOOOOO."] }],
    backSit: [{ ox: 32, oy: 66, palette: QUY_ONG_V4_PALETTE, rows: [".....OBBBBBBBBBBBBBBBBBBBBO.....", "....OWWWWWWWWWWWWWWWWWWWWWWO....", "....OWWWWWWWWWWWWWWWWWWWWWWO....", "....OWWWWWWWWWWWWWWWWWWWWWWO....", "...OOWWWWWWWWWWWWWWWWWWWWWWOO...", "...OWWWWWWWWWWLLWWWWWWWWWWWWO...", "...OWWWWWWWWWLLPLWWWWWWWWWWWO...", "..OOWWWWWWWWWWLLWWWWWWWWWWWWOO..", "..OWWWLLWWWWWWWWWWWWWWLLWWWWWO..", "..OWWLLPLWWWWLLWWWWWWLLPLWWWWO..", "..OWWWLLWWWWLLPLWWWWWWLLWWWWWO..", ".OOWWWWWWWWWWLLWWWWWWWWWWWWWWOO.", "OOWPPWWLLPWWLLPPWWPPWWLLPWWPPWOO", "OOIIIIIIIIIIIIIIIIIIIIIIIIIIIIOO", ".OOOOOOOOOOOOOOOOOOOOOOOOOOOOOO."] }],
  },
  boots: {
    ops: [
      { kind: 'rect', dx: 1, dy: -8, w: 5, h: 4, color: '#F5F4FD', backColor: '#D4D2F0' },
      { kind: 'rect', dx: 1, dy: -5, w: 5, h: 1, color: '#9895D8', backColor: '#6C6AA8' },
      { kind: 'rect', dx: 0, dy: -4, w: 7, h: 3, color: '#C2C0EE', backColor: '#9895D8' },
      { kind: 'rect', dx: 1, dy: -3, w: 5, h: 1, color: '#E3E1F7', onlyFront: true },
      { kind: 'rect', dx: 2, dy: -2, w: 3, h: 1, color: '#FFFFFF', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
  vfx: {
    hairFrontSparkles: [
      { x: 25, y: 16, period: 1900, phase: 0.08, kind: 'bling', size: 'medium', tone: 'pearl' },
      { x: 70, y: 18, period: 2100, phase: 0.45, kind: 'jewel', tone: 'cyan' },
    ],
    hairBackSparkles: [
      { x: 26, y: 19, period: 1950, phase: 0.16, kind: 'bling', size: 'small', tone: 'pearl' },
      { x: 48, y: 42, period: 2150, phase: 0.56, kind: 'jewel', tone: 'cyan' },
    ],
    chestFrontSparkles: [
      { x: 48, y: 66, period: 1850, phase: 0.12, kind: 'bling', size: 'medium', tone: 'gold' },
      { x: 35, y: 78, period: 2100, phase: 0.52, kind: 'bling', size: 'medium', tone: 'pearl' },
      { x: 61, y: 80, period: 2250, phase: 0.85, kind: 'jewel', tone: 'cyan' },
    ],
    chestBackSparkles: [
      { x: 48, y: 66, period: 1950, phase: 0.22, kind: 'bling', size: 'medium', tone: 'pearl' },
      { x: 37, y: 80, period: 2150, phase: 0.67, kind: 'jewel', tone: 'cyan' },
    ],
    motes: [
      { x: 29, y: 74, period: 2500, phase: 0.10, rise: 14, color: '#C2C0EE', maxAlpha: 0.86 },
      { x: 66, y: 72, period: 2700, phase: 0.48, rise: 15, color: '#FFFFFF', maxAlpha: 0.84 },
      { x: 33, y: 46, period: 2900, phase: 0.78, rise: 12, color: '#FDE68A', maxAlpha: 0.76 },
    ],
  },
};

// ============================================================================
// POMPURIN COLLECTION (Mũ rời, Tóc nơ nữ, Set Pompurin Nam & Nữ - Premium)
// ============================================================================

const POMPURIN_HEADWEAR_DEF: UnifiedHeadwearDefinition = {
  id: 'pompurin_hat',
  pass: 'overHair',
  hairMask: {
    clipAboveY: 12,
    boundsByY: [
      { yFrom: 12, yTo: 14, minX: 30, maxX: 65 },
      { yFrom: 15, yTo: 29, minX: 30, maxX: 65 },
      { yFrom: 30, yTo: 35, minX: 28, maxX: 67 },
    ],
  },
  front: [{"ox": 17, "oy": 1, "palette": {"O": "#1B120E", "A": "#FCF090", "B": "#FCF084", "C": "#FCFCFC", "D": "#FCE454", "E": "#FC90A8", "F": "#FC9C0C", "G": "#90483C", "H": "#FCF09C", "I": "#FCE460", "J": "#FCF078", "K": "#783C30", "L": "#FC909C", "M": "#FC9C18", "N": "#84483C", "P": "#FCE46C", "Q": "#FC9C00", "R": "#90543C", "S": "#F09000", "T": "#603024", "U": "#FCD854", "V": "#FCD848", "W": "#F0FCFC", "X": "#E4F0F0", "Y": "#543018", "Z": "#D87800", "a": "#F09C0C", "b": "#F0F0FC"}, "rows": ["............................XOOOO.............................", "............................OOGOON............................", "........................OOOOOGGGOOOOOO........................", "......................OOOOOOOTTTOOOOOOO.......................", "...................OOOOGGGGGGRGGGNNNNNOOOO....................", "..................OOGGGGGGGGGRGGGNNNNRRRROOO..................", ".................OORRGGGGGGGGGGGNNNNGRRRRNNOO.................", ".................OKKKKKKKKKKKKKKKKKKKKKKKKTOO.................", "...............OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO................", "............ROOJJBAAAAAAAAAAAAAAAAAAAAAABAAABBOOO.............", "...........OOAABBBAAAAAAAAAAAAAAAAAAAAABAAAAAAHHOO............", "..........OOABAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJAAOO...........", ".........OOBBJMBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVBBBOO..........", "........OOBBBJHAAAABYYHAAAAAAAAAAAAAAAATTAAAAAAMABAAO.........", ".......OOJJJBZHAAAAATTOAAAAAAAYHHAAAAAAOYRAAAAHZBJUUOO........", "......OOJJJJZAAAAAAHHHHAAHHAAYYYHAAAAAAYYAAAAAABGJDIIOO.......", ".....OOPPJJJZAAEEAAAAAAAHOAAAHTHHHHOOBAAAAAHLHAAKIDDUDOO......", ".....OJPPJJZZLEEEELHAAAAAOAAHTTYHHHYOBBAAALEEEELTZDDDDIOO.....", "....OOIIPPPZEEEEEELLAAAAAAYTTYABYYYTAAAAAALEEEEEETDDDDDDO.....", "...OOIIIIPZLLLEEEEELAAAAAAAAAABAAAAAAAAAAAEEEEEEEESDDDDDOO....", "...OPIIIIPVALLEEEEEHAAAAAAAAABAAAAAAAAAAAAEEEEEELLZDDDDDDOO...", "..OPIIIIIMZAALLEEEAAAAAAAAAAAAAAAAAAAAAAAAAEEEEELBZVDDDDDIOO..", ".OOIIIIIIMZAAAABBBAAAAAAAAAAAAAAAAAAAAAAAAABBBBBAAKZVDDDDDOO..", ".OIDDIDIMRAAAABBBBBBBAAIAFFFMMMMMMMFFAIAABBBBBBBAAASMDDDDDDOO.", "OOIDDDDMaRBBBBBAAABBVaQFFFFMMMMMMMFFMMFMMABABBBAABAaMMDDDVUOO.", "OOIDDDMMOOBBBBBBBVZFFQQQOOOOOOOOOOOOOFFFFFZVBBAAABBBOOFMVVVOO.", "OOFMFFMOOOBBBBBBMSQQQaOOOOOOOOOOOOOOOOOMFFFFMUAABBBBOOOVVVVOO.", "ROOMFOOOOABBBBBZFFQSOOO...............OOOFFFFFUBBBBBOOOOOOOOO.", "..OOOO..OABBBBMSQFFOO...................OOOFFFZVBBAAOO..OOO...", "........OBBAAVZSSSO.......................OOFQFIAAAAOO........", ".......EOAABBVQQQO.........................OOFFZABBAOO........", ".......OOABBBZSSO...........................OFQFZAAAOO........", ".......OOBBABZSOO...........................OOFFZABBOO........", ".......OOBBBVFaO.............................OOaFBBBAO........", ".......OOBBBZSOO..............................OaFPBAAO........", ".......OOAAAZQO...............................OaaZBBBO........", ".......OOBJVZOO................................OFZJBBO........", ".......OBJJZZO.................................OFZAAAO........", ".......OBBBSSO.................................OOZAAAO........", ".......OBBPSOO.................................OOSBBAOO.......", "......OOBJBSOO..................................OZBBAOO.......", "......OOBJJSOO..................................OZJAAOX.......", "......OOABJSO...................................OSBAHBO.......", "......OAAABZO...................................OOAAAAOX......", "......OABAAOO....................................OHBBBOO......", ".....OOAAABOO....................................OVBBBOO......", ".....OOHAABO.....................................OYBBBOO......", ".....OOAAABO.....................................OUBBBOO......", ".....OOHABUO.....................................OYBBBOO......", ".....OOAABUO.....................................OMBBBOO......", ".....OOAAAUO.....................................OOBBBOO......", ".....OOHAAVO.....................................OOJBBOO......", ".....OOHHHVO.....................................OOABBOO......", ".....NOHHHIO.....................................OOAAAOO......", "......OHHHUO.....................................OOAAPOK......", "....OOOCCCCOOO..................................OOCCCCOOO.....", "....OCCCCCCCXO.................................OOCCCCCCCOO....", "...OCCCCCCCCCCO...............................OOCCCCCCCCCOT...", "...OCCCCCCCCCCO...............................OOCCCCCCCCCOO...", "...OCCCCCCCCCCO...............................OOCCCCCCCCCOO...", "...OCCCCCCCCCXO...............................OOWCCCCCCWXOO...", "...OOXbWWWWbbOO................................OObXXXbWXOO....", "....OOOXXWXOOO.................................OOOXXbXbOO.....", ".....OOOOOOOO...................................LOOOOOOO......", ".......OOOO.......................................OOOO........", ".............................................................."]}],
  back: [{"ox": 17, "oy": 1, "palette": {"O": "#1B120E", "A": "#FCF084", "B": "#FCF090", "C": "#FCD83C", "D": "#FCFCFC", "E": "#90543C", "F": "#FCF078", "G": "#905448", "H": "#FCA80C", "I": "#FCD848", "J": "#90483C", "K": "#E4F0F0", "L": "#FCC018", "M": "#FC9C0C", "N": "#FCD830", "P": "#6C3C30", "Q": "#783C30", "R": "#784830", "S": "#FCCC30", "T": "#FCB40C", "U": "#FCC048", "V": "#FCE460", "W": "#FCA818", "X": "#F09C0C", "Y": "#F09000", "Z": "#FC9C00", "a": "#FCB424", "b": "#F0F0F0"}, "rows": [".............................OOOO.............................", "............................OOOOOO............................", "...........................OOOJJPOO.OO........................", ".......................OOOOOOOPPPOOOOOOOO.....................", "....................OOOJJGGEEEEEEGGEGGGOOOO...................", "..................OOOJJJJEEEEEEEEGGGGGGGGEOOO.................", ".................OOGEEJJJJEEEEEEEGGGEGGGGGGOOO................", ".................OOJJEEEJJJEEEEEEEEEGGGEEEPPOO................", ".................OOQQQEGJJJEEEGEEEEGGGEPPPPPOO................", "..............OOOVOOOQPPQQQQQRRRRRRRRPPPPOOOOOOO..............", "............OOOIIFAAOOOOOOOOOOOOOOOOOOOOOAAAFFVOOO............", "...........OOCSSFAAAAAAAAAAAAAAAAAAAAAAAAAAFFFSSSOOB..........", ".........OOONNCSAAAAAAAAAAAAAAAAAAAAAAAAAAAAFFLSCCOOB.........", "........OOOCCNNHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHCCCCCOK........", "........OCCCCNYFAAAAAAAAAAAAAAAAAAAABBABAAAAAAAYCCCCOO........", ".......OOICCCCRAAAAAAAAAAAAAAAAAAAAAABBAAAAAAAABCCCCIOO.......", "......OOCCCCCXFAAAAAAAAAAABBBBBAAAABBBBAAAAAAAAAYNCIIIOOK.....", ".....OOCCCCCHEAAAAAAAAAAABBBBBBBBABABBAAAAAAABAAACCIIIIOO.....", "....OONCCCCCYAAAAAAAAABBBBBBBBBBBBAAAAAAAAAABBBBAXCCCIIIO.....", "....OOCCCCCYIAAAAAAAAABBBBBBBBBBBBBBBAAAAAABBBBAAUXCCICIOO....", "...OOICCCCCLAAAAAAABBBBBBBBBBBBBBBBBBBBBAAAAABBBAAYSCCCCCOO...", "..OOCCCCCCTYAAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAAQNCCCCCIOO..", ".OOICCCCCCHLAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAABHCCCCCCIO..", ".OOIICCCCTPFAAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAABRTCCCCCIOO.", "OOCCCCCCLTQFAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAAAXTNCCCCCCO.", "OONCCCCLLOYFAAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBAAAAAWOLCCCCCNNO", "OOCCCCLLYOIAAAAAAABABBABBBBBBBBBBBBBBBBBBBBBABBAAAAIOLTTNNNNNO", "OOLLLLLOOOIAAAAAAAABBAABBBABBBBBBBBBBBBBBBBABBBBAAABOOOTLLLLOO", ".OOLLLOOOOBAAAAAAAAAAAAABBBBABABBBABBBBBBBBBBABBABAAOOOOLLLOO.", "..OOOOO.OOBAAAAAABAAAAAAABAAABBBBAAAABBBBBAAAAAAAAAAOO..OOOO..", "........OOAAAAAAAAAAAAAABABBABBBBAABABBBBBBABAABBAAAOO........", "........OSAAAAAAAAAAAAAAABBBABBBAAAAABBBBAAAAAAAAAAAOO........", "........OFAAAAAAAAAAABBBBBBBABBBBAAAAABBAAAAAAAAAAAAAO........", ".......OOFAAAAAAAAABABBBBBBAABBAAAAAAABBBBBAAAAAAAAAAO........", ".......OOFAAAAAAAABBBBBABBAABBBBAAAAAAABAAAAAAAAAAAABO........", ".......OOAAAAAAAABBBBBVVVUUUUUUUUUUUIVVVAAAAAAAAAAAAAOO.......", ".......OOAAAAAABBAAIWHHHWHHHHHHHHHHHWHHHHIVBAAAAAAAAAOO.......", ".......OOAAAAAAAAXMWWWHOOOOOOOOOOOOOOOOHHHMMVVAAAAAAAOO.......", ".......OOAAAAAAIMMMOOOO................OOOOZMXVAAAAAAOO.......", ".......OOAAAAAVMMMOO....................K.OOMMMIAAAABOO.......", ".......OOAAAAFXMOO..........................OOMXIAAABBO.......", ".......OBAAAAYYOO............................OOMYFAABBO.......", ".......OBAAAAYOO.............................POHHFAAAAO.......", ".......OAAAAVZOO..............................OOHCAAAAO.......", "......OOAAFFYHO................................OXYAAAAOO......", "......OOFFFIMOO................................OOHLAAAVO......", "......OFFAAVMO..................................OZVFFFFO......", ".....OOAAAAUOO..................................OYZFAAFOO.....", ".....OOAAFFZOO..................................OOZFFFAOO.....", "......OAFFLYO....................................OXFFFFOO.....", "......OAAFaaO....................................OXFFFAOO.....", "......OAAAaOO....................................OOaFABOO.....", ".....OOAAAaOO....................................OOaAABOO.....", "......OAAAWOO....................................OOaAAAOO.....", "......OBAAWOO....................................OOWBBAO......", ".....OODDDDOOO..................................OOOBDDDOO.....", "....OODDDDDDOOO................................OOODDDDDDOO....", "...OODDDDDDDDDOO...............................OODDDDDDDDOO...", "...OODDDDDDDDDOO..............................OODDDDDDDDDDO...", "...OODDDDDDDDDOO..............................OODDDDDDDDDDO...", "...OODDDDDDDDKOO..............................OODDDDDDDDDKOO..", "...OObKDDDDDKbOO..............................OOKKDDDDDbKOO...", "....OOKKbDKKKOO.................................OKKKDDKKOO....", ".....OOObbKOOO..................................GOObKKKOO.....", ".......OOOOO......................................OOOOOO......", "........KK...................................................."]}],
};

const POMPURIN_BOW_HAIR_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'pompurin_bow_hair_female',
  hairStyle: 'pompurin_bow_hair_female',
  hair: {
    front: [{"ox": 17, "oy": 0, "palette": {"O": "#1B120E", "A": "#84483C", "B": "#78483C", "C": "#6C3C30", "D": "#603024", "E": "#84543C", "F": "#543024", "G": "#905448", "H": "#FCFCC0", "I": "#603C30", "J": "#482418", "K": "#FCFCCC", "L": "#A86054", "M": "#9C6048", "N": "#FCE46C", "P": "#90543C", "Q": "#603030", "R": "#FCF078", "S": "#845448", "T": "#FCF06C", "U": "#FCFCD8", "V": "#FCE460", "W": "#784830", "X": "#783C30", "Y": "#9C5448", "Z": "#FCF0C0", "a": "#FCF0CC", "b": "#9C6054", "c": "#90483C", "d": "#542418", "e": "#A85448", "f": "#FCF0D8"}, "rows": ["............................OOOO..............................", ".............................OGGO.............................", "..............................OSS.............................", "......................ZOOOOOO.OOB..OOOOOOO....................", "....................OOOOOOOOOOOOOOOOOOOOOOOO..................", "..................OOOGGPAAAASGOOOOAGGAAAEPAOOO................", "................OOOGAAPPPFDDDFCOOBBJCQDEEAABAOO...............", "...............OOOGPAADDFAAEEFCCDBFBBEDCCAAAAAOOO.............", "...............OAAGPcFDSAAAAABAAAABAAAAABFFAAAAOOO............", "..............OAPAAcdAAEEEEAAAAAABBBAAAAAAEDAAAEGO............", ".............OAAAAcFAAEAAJFFFAAABBAACFFAEEEAAFAAAAOb..........", "............OGAAADAAAEEEJDAAAAAAAAAAAABFGEAAAADAAAEO..........", "...........OOAAACJGAEPPFEEAAAAAAAAAAAAESFAAAAEECBBGOO.........", "...........OOOOBJAGEAEGJEAAAAAAAAAAAAEEEEDAAAEEAFBOOO.........", "..........OOYeeOOAEAAADAAAAAAAAAAAAAAAEESCAAEEAAOOYYOO........", "..........ODdYecOAGPPGAAAAAAAAAAAAAAAAEEEAAAEEAAOLYYYOO.......", ".........OOHHHHZOOGGGIAAAAACAAAAAAAEAEAAAACGGGGOHHHHHHOO......", ".........OKHHHHHZOGAGDAAAAAAAAAAAAAESEAAAAALGLGOKHHHHKUO......", "........OOKHKHHaKKOLLMAAAASAAAAAAAAEBAAEMAbCMMOZHKKHKUUOO.....", "........ONNUFHKNKKJMMMMLAGDGAGAEPEEEIAAALLMFMGOZHaHKJUNNO.....", "........ONUUUKHNKUdMLMMLMGCLLLLLPMALbDMMMLbBAAOaKZHHKUfOO.....", ".......OOOaKKKaZNDAGAAALGGCSbLLLLMBbbDLLGGBBDPEOLfUZZafOOO....", "......OOOOOOOOOOOAAFBAAABBJAAGBBBBAAGOAABBBBFEAAOOOOOOOOOOO...", "......ORRReTPNNOOAAFBAAABBJBADBBBAAAAOBBBBBBDAAAORRRLVVTTNO...", "......ORRRcReNVDGAAFAAABBBOBADBBAAAAAOBBBCAAFAAEFNVVeTeVNNO...", "......ORReOOVNNTAAAFBBBBBAOABFBAAADBBOAAACBBFCAAFNNTeOeeNNO...", "......OOeVOOVVNdBAAFAABBAEOAADAAAAFBBOAAACBBDDAADRTeeOOVcOO...", ".....ODOTTOORddBAAAJAAOAAOOAADAAAAFBAOOAAJBBFFBABJWeVOOVVO....", ".....OONROBONVBBBAAOBBJBAOOOAABBAADABOOCAJAADOBAAWWRVOIOVOO...", ".....OVVRDBOTTDAAAAOBISWAO.OBBFFAACGO.OBCFFSDOAAAAENNOCdVVO...", ".....OFMTCEOTVDEAAAOCCLOOOOOOOOOOOOOO.OOOODAFOAAAAVNNOFDDRO...", "....OOEAFBBDRTDAAAAOCOO..................LOOFOEAAADTNOCDDOO...", "....OOAIQBBDJOAAAAAOO......................OOOAAAAFOOIBFAAO...", "....OBBCAABDOOCAAEEO........................OOBAAACOOWWFBBOO..", "...OOAABBABFFOCAE............................OBBBADOIBBFBBBO..", "...OABAABBFFOOFBA............................OAACFFOIAAIIBBO..", "...OBBQAABDFOOFEA............................OAACFCOCCBDDDBO..", "..OBBFJAABDDOOJEA............................AAFBOXOCCABOOBBO.", "..OABOAAAAFDZOBJA............................ABFOOBODCAAJOAAO.", ".OAAOOBAADDDZOCJA............................DDDOBBOFBBAAOOAOO", ".OSOOOBAADFIZOBCC............................OOOCBEOQBBAAOOOCO", "OOCOOBAAAFQDBOACW............................OOCCEEOQBBABOOOCO", "OCOfOAABBJIIBOAAC............................OIIAAAODBAAAOOOCO", "OBOfOBBABDCCAcAAC............................OCCAAAODDAAAOOfCO", "OBUOBBAAABICOAAAA............................OIAAAEODDABBOOUBO", "OOUOBAAADAIDOAAAACOO........................OOCAAAEODCABWBOOO.", "OOOOAAAFCBIIOAAAAAWO.......................NOOBEAAGODCBBCBOOO.", ".OOOAABJCCCCOAAAAAAO......................LOOOBAAEAODCFBCXOOO.", "..OOXXCJOBCCOBAAAAAO......................OFDOAAAAAODCDDXOOO..", "...OCCDFOBCCOADAAABO......................OFOOAAACAODDIIDOO...", "...OCCCOOBCCDODAAAAO.....................OFFOOAAACBODODIIOO...", "...OOXCOOQCCFODBAAAO.....................ODFOABAACODDOFIQOO...", "...OOBCOODDIFODBBADO.....................ODOOABBCXODOOQICO....", "....OABOOODDFOOCBBDO......................OOODACCOOOOOQQOO....", ".....OXOOOODFOOOCBBO......................OOOOGCCOOO.OCOO.....", ".....OOOO.OOOQOOCWCO......................OOOAQCOOO.OOOO......", "......OOO..OOOOOOXXO......................OSOAQOO..OOO........", "..............OOLOOO.......................ODDOO..............", "..........................................OOOO................"]}],
    back: [{"ox": 18, "oy": 0, "palette": {"O": "#1B120E", "A": "#78483C", "B": "#84483C", "C": "#6C3C30", "D": "#543024", "E": "#603C30", "F": "#603030", "G": "#603024", "H": "#84543C", "I": "#905448", "J": "#845448", "K": "#9C6048", "L": "#FCFCC0", "M": "#482418", "N": "#FCF078", "P": "#FCF06C", "Q": "#FCFCCC", "R": "#FCFCD8", "S": "#784830", "T": "#FCFCFC", "U": "#9C5448", "V": "#9C6054", "W": "#A86054", "X": "#F0F0F0", "Y": "#A85448", "Z": "#FCF0C0", "a": "#FCE46C", "b": "#FCF060", "c": "#FCF0CC", "d": "#482424", "e": "#FCFCB4", "f": "#FCF0D8"}, "rows": ["...........................OOOOO............................", "..........................OBBBOOEO..........................", ".........................OOBOOOOOOO.........................", ".........................OIIOXXTOOO.........................", ".........................OIJOXTTXOO.........................", ".........................OOAOOXXXOO.........................", "....................OOOOOOOOAOOOOOOOOOOO....................", ".................OOOBHHBAACOOOOOJBAIIIIOOOV.................", "...............OOOBBBBHAAABACOOABBBIIUIIJJOOO...............", "..............OOBHHBBAAADDDCCOEEADDGFCABBIIBOO..............", "............OOBHBBBHDDdBBBOOOFGOABBBMODBBHJJBOO.............", "...........OOBBHHBBDDHBBBBAAOOABBBBBAABBDBJIBHOO............", "..........OOIBBBHDBBBBBBBBAADOMBBBBBBBBBBDIBBAAOO...........", "..........OIBBHBDIIBBBBBBAMODOMMMDABBBBBBKGBAABAOO..........", ".........OOAABBGHIKBBBBBABABADDAAABBBBBBBAAMCBBCAO..........", "........OOOAAAMBBHBBBBBABBBAADDABHAABBBKBBBADABCOOO.........", ".......OOOYOCMBBBCKABBBBBBBBADAABHHCBBBVVBBBBGCOOOOO........", "......OOUUUYOOADBKKKWBBBBBBAFDBBBBBBFDKWIKHBAGOYYUYOO.......", "......OOLUYYOOCFBJKKKBdBBBABADBBBBBBHDKBHJJCOOOUUULZOO......", ".....OOLLLLeLOOAAAAKCABBBBBBADAABBBBIWCGBBJJOOQLeeLLOO......", ".....OOOLLLLLLOODDCCCKKBBBBBADABBBBWWWKADDECOQQQLeLQROO.....", "....OOaZZZLQQQOOABBBBKKVWBKIADIIKWBVIIBABBCOOZZRQRQRROO.....", "....OOaRRDQQaLZOCHBBBAKVVBWAAGAAVVBBIBBBBBCOOZaaRDRRaaO.....", "....OOfRRcfRfZOOCCHBBBBBBAAAADBBBBBBBBBBACEAOZaQccQRREO.....", "...OOOOOccOOROOEEABBBBBBBBAAAGBBBAABBBAAAAACOOfQOOLQOOOO....", "..OOKNaGOOOOOOECECABBBBBBBAACGAABBBBAAAAAEFEDOOOOOOOONNOO...", "..ONNbWaNYPPPOOGBHBABBBBBBBAADAABBBBAAABBBADOONNaYaNYNNNO...", "..ONPNYWYNaaPODDDGBBBBBABBHJDDCBBBABBBBAAOOOAONaNaYbYNaaO...", "..OObGSOOSPNbODFIADDODFEFFDDACBDDDAFDDDDCAJFAOabPYOObYbOO...", "...OObOOOWMYOEFAJJJJFAABAAAAAEAAJJAADDABBBBDCCDYGWOOMbOOO...", "...ONNOCOPNSSEFAABHJEAAAAAAAAFABBHAADDBBBBADCAABaNODDPPGO...", "..OONNOCOaPSCFEABBBBFAAAAABAAFBBBBAAAFBAABBDEAASNNOEEPNGOO..", "..ObPOCAGabGADEBBBBAFAAAABAAAFAAABBBAFBAABHDEAACPNOGEOPbOO..", "..OObOCCDNPGADCAAAAAAAAAAABBHAAAABBHHFBBAAAADAAGPNOCSSPOOO..", ".OOCOOAEDbYAADAAAAAAAAAAAABHJAAAABBBAFAAAAAADCASbNGGCAOGOO..", ".OOCODACCDAAAMAAABAGAAAAABBBBAAABBAAAEAAAAAADEAAAMADAAODOO..", ".OAAOBBCEAAAAAAABBAAAAAAAABBBAAABBAAAEAAAAAADEAAAAAGAAOOOO..", ".OAOOAADAAAADAAABAAAAAAAAAAAAAAAAAAAAAAAAAAADDAAAAAEGAAOOO..", ".OFOAAADAAAADAAAAAAAAAAAAAABBAAAAAAAAAAAAAAAADAAAAAEGAAOO...", ".OOOAADAAAAADBBBBBABAAAAAABBAAAAAAAAABEAAAAAADAABBBBEAAOO...", "..OOAADBAAAADBBBBBABAAAAAABBAAAAABAAAAEAAAAAADCABBBBBDAAO...", "..OBADMAAAAADBBBBBABAAAAAAAAAAAABBBAAAFAABBAAMAABBBBBDASOO..", ".OOBFOBAAAAFDBBBBBFBBBAAAAAAAAAAABBAAAGABBBBBMAABBBBBOOABO..", ".OAAGOBBAAAGDBBBBHDBBBAAACAAAAAABAAAAAFAAABBBMAACBBBBBOGBOO.", ".OCOOOABBBAGDBBBBBDBBBAAADAAAAAABABBBBFAABBBBMABDABBBBOOAAO.", "OOCOOOBBBAADDBBBBBDBBBBAADAAAAAADBBBBAFBBBBBAMGADCBBBBOOOAO.", "OOOOOOBBBADDOAABBBGBABABADCAAAAABBBAAAFJBBBAAOAACCBBBAOOXAAO", "OOOOOOAAAADAOAABAAFFAABBADCAAEAGAABBAAEABBBAAODAACBAAAAOXOSO", "OOOTOAAAACGCDCABBAFCAABBBBGFAEEEAAABBEFGBHAAEOCCASDAAAAOXOAO", ".OOTOCCACCECDDAAAAFDAAABBBdEEEEEAAABCEEEBBAAEOMCSCDAAAAOXOCO", ".OOOOCGACCCCGOAEAAFFAAAABBDEEEFDBBAACEEAAAAFFOCCCCDAAAAOXOO.", ".OOOOCCCCCCCGOGFAAAFOAAAAAFCEEFAABBEEEEAAAEEOOGCCCDMAAAOTOO.", "..OOOOCEEOFCGOOEFASEOCCAAACdEEDAAACCECMAAAEEOGCCCCOOFACOOO..", "....OOCEEODFEDOFFAAEOCCEAACOEECAAECCCOABBEFEOFCCCDOOGAEOO...", "....OOCEFOGFEDOOFEEFFOEECACEOEBACEECCOABBCFOOGCCCDOOGFEO....", ".....OOFFOOEEEOOOEEFDOOEECCCOFCCCCEEOOABBMOOOCCCDOOOGDOO....", ".....OOFEOOEEEEOOOEFDOOODEECCOEEECCOOOACDOOOOCCEOOOOGGO.....", "......OOCOOOOEEO.OODGFOOOOEECDEEEOO.OCCCOO.OCCCOOOOOFOO.....", ".......OOOOTOODOO.OOOGOTOOOEEDCCOO.ZOCOOO.OOCCOOO.OCOO......", "........OOOO.OOOOO..OOOO.OOOODOOO..OOOO...OOOOO..OOOO.......", "...............OOO..........OO.....O.....OOO................"]}],
  },
};

const POMPURIN_OUTFIT_PALETTE: Record<string, string> = {"O": "#1B120E", "Y": "#FACC15", "H": "#FEF08A", "G": "#EAB308", "A": "#CA8A04", "N": "#A16207", "W": "#FFFBEB", "C": "#FFFFFF", "E": "#CBD5E1", "R": "#AE3E3A", "L": "#C44F4A", "M": "#96322F", "D": "#7C2623", "S": "#5D1B19", "B": "#6D3B26", "K": "#4A2518"};

const POMPURIN_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'pompurin_male',
  setId: 'pompurin_male',
  topId: 'pompurin_male_top',
  bottomId: 'pompurin_male_bottom',
  hairStyle: 'pompurin_hair_male',
  hair: {
    front: [{"ox": 18, "oy": -4, "palette": {"O": "#1B120E", "A": "#FCE478", "B": "#84483C", "C": "#543024", "D": "#6C3C30", "E": "#603C30", "F": "#6C483C", "G": "#FCF078", "H": "#FC909C", "I": "#FCE484", "J": "#FCF084", "K": "#FCE46C", "L": "#FCF0F0", "M": "#E4D8D8", "N": "#FCFCF0", "P": "#482418", "Q": "#FC9C9C", "R": "#FCFCFC", "S": "#C07824", "T": "#6C3C3C", "U": "#482424", "V": "#FCC054", "W": "#603030", "X": "#F0F0F0", "Y": "#FC9090", "Z": "#F0B448", "a": "#F0B43C", "b": "#FCCC60", "c": "#D89030", "d": "#F0C048", "e": "#FCB448", "f": "#D8D8D8"}, "rows": [".............................OOOO...........................", "............................OOBBOO..........................", "............................OOBBBO..........................", "........................OOOOOCBBPOOOOO......................", ".....................OOOOBBBBBBBBBBBBOOO....................", "....................OOBBBBBBBBBBBBBBBBBBOOO.................", ".................OOOOBBBBBBBBBBBBBBBBBBBOOOOO...............", "..............OOOOVAACBBBBBBBBBBBBBBBBBDDAAAOOO.............", "............OOOAAAAAIOOCBBBBBBBBBBBBBWOOAAAAAAOOO...........", "...........OOAAAAAAAAAJOOOOOOOOOOOOOOOAAAAAAAAAAOO..........", "..........OAAAAAAAAAAAIAAAAAbbSbbSAAAAJGAAAAAAAAAOO.........", ".........OKAAAAAAAAAAAAAAAAAAIAAAAAAAAIGAAGGGAAAAKO.........", ".........OAAAAAAAAAGIOOOAAAAAAAAAAAAAOOOIGAAGAAAAAcO........", "........OIAAAAAAAAAGIOOOIAAAAJJJAAAAIOOOIGGGAGAAAAAO........", ".......OOJGGAAAAHYHIIJOAAAAAAIIIIAAAAJOOAJQQHAAAcGAOO.......", "......OOAGAJAAAHYHHHIAAAAAAJJIOOJJJAGJGGGHQHHQAAcAAAOO......", ".....OOAAAAcAAIYHHHHAAAAAJIJAAOOIJJJAAAAAHHHHQQAAAAAAOO.....", ".....OAAAAAcAAHHHHHHAAAAAIOAAIOOIJJOAAAAAYHHQQQAASAAAAO.....", "....OAAAAAASAAGHHHHHAAAAAAOOOOIPPPOAAAAAAYHQQQAAASAAAAAO....", "...OOAAAAAASAAAAHHQAAAAAAAAAIJGIJGAAAAAAAAYQQAAAASAAAAAOO...", "..OOAAAAAAAGAAAAAAAAAAAAAAAAGGAAAAAAAAAAAAAAAAAAASAAAAAAOO..", "..OAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOO.", ".OOAAAAAAAAAAAAAAAAAAAAAIAAKOOOOKADIIAAAAAAAAAAAAcAAAAAAAKO.", ".OAAAAAAAASAAAAAGAAAAJOOOOOCCCUUUUOOOOKAAAAAAAAAASAAAAAAAAOO", "OOAAAAAAAASAAAAAGAbOOOCCCCCCDDCCCOCCOUOOOAAAAAAAASAGAAAAAAAO", "OIAAAAAAAVAAAAAAdOPOOCDDCDDDDDDFFOEEOCCCPPOcAAAAAJVGAAAAAAAO", "OIAAAAAAVZAAAAaOOCEOCFDECDDDDDDFFOEEOOFFFPUOOcAGJJSVAAAAAAAO", "OVeAAAAdZaAAAOOCCTECBFFWCDDDDDDFEOFFOOBFDCECCOOJJGceVGAAAAVO", ".OZZdZeeaAGAOCCFFFECFBBECDDCDDDFOOFC.QCDDEDDDCCOaKGSVeaadVOO", "..OOOOOOVAGAOCEFFDOFFFEODDECDDDCOPFO..OEDEEDDFEOOAGZCOaaaOO.", "...OOOOOAGGZCEDDDCCFFFCODDCEDDCOPCEP..PCFEPDTFEOOKGbOOOOOO..", ".......OAAAOCEDDDCODDFOUWCPFTEOOOFO....OEEOTTTOEOVAKO.......", ".......OAKKOCCDDCCODDEOOCOEDECC.OOQ....OEEOFFEOEWCAKOO......", ".......OKKdOCDDPCCEDEOQOOOCCOY..O.......OOCFTEOEWOKKOO......", "......OOKAOEECPCEEECCB..OCOOQ...........OOTTFEOCOcAAOO......", "......OOAASCCOEEEOCCO..OOOQ.............OQOFFWCCOOKIAO......", "......OOGGSOCCCFFCOO.....................EFFEPCCOaSAAO......", "......OKASOOCCOWFFO......................OEEOOCOOacAKO......", "......OKKKOOOUOOCFO......................OEOOQOOOOSKKO......", "......OKKOO.OO.QOEFF....................OEOOQQOO.OSAAO......", "......OAKOO..OOQQ..........................QMOO..OOZJO......", "......OAKO....OO...........................QOO....OVJDO.....", ".....OOAAO.....OO..........................OO.....OZGGO.....", ".....OKAAO.....OO..........................OO.....OaKGO.....", ".....OAKO.......O..........................O.......OKGO.....", ".....OIaO..........................................OVVO.....", "...OOORROO........................................OORRROO...", "..OONRRRXOO......................................OOLRRRXOO..", "..ORNLLLXXOO....................................OORNLNNNLO..", ".OOLLLLLLLXO....................................OOLNNLNNLOO.", ".OOMXLNNLfMO....................................OOXLLNNNMOO.", ".OOMMLLLMfOO....................................OOMMNLLfMOO.", "..OOMMMMMMO......................................OfMMMffOO..", "...OOMMMOO........................................OOMMMOO...", "....OOOOO..........................................OOOOO...."]}],
    back: [{"ox": 18, "oy": -4, "palette": {"O": "#1B120E", "A": "#FCE478", "B": "#6C3C30", "C": "#F0B448", "D": "#543024", "E": "#84483C", "F": "#6C483C", "G": "#603C30", "H": "#90483C", "I": "#FCE46C", "J": "#FCF0F0", "K": "#F0F0F0", "L": "#603030", "M": "#6C3C3C", "N": "#FCFCFC", "P": "#D8D8D8", "Q": "#E4D8D8", "R": "#F0A83C", "S": "#482424", "T": "#603024", "U": "#FCD860", "V": "#FCFCF0", "W": "#F0B43C", "X": "#FCE460", "Y": "#FCF078", "Z": "#482418", "a": "#C07824", "b": "#FCE484", "c": "#FCB448", "d": "#78483C", "e": "#F0C054", "f": "#FCC054"}, "rows": [".............................OOO............................", "............................OOdOO...........................", "............................OBdEO...........................", "......................OOOOOOOBBOOOOOOO......................", "....................OOOEEHEEEEEEEEEEEOOO....................", "...................OHEEEEEEEEEEEEEHEEEHOO...................", "..............OOOOOOHHHEEEEEEEEEEHHHHHEEOOOOO...............", "............OOOOAAAOBHHEEEEEEHHHEEEHHHHBOAAAAOO.............", "...........OOAAAAAAYTHEEEEEEEEHHHHEEEHBObAAAAAAOO...........", "..........OOAAAAAAAbOTEEHEEEEEEEHHHEETOAAAAAAAAAOO..........", ".........OOAAAAAAAAAAOTBEEEEEHEEEEBBOOAAAAAAAAAAIOO.........", "........OOAYAAAAAAAAAAaOOODTBBBTTOOZeAAAAAAAAAAAARO.........", "........OCAAAAAAAAAAAAAARDCOOOOORCAAAAAAAAAAAAAAAAOO........", "........OAAARAAAAAAAAAAAAAAACCCAIIAAAAAAAAAAAAARAAAO........", ".......OAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAaAAAOO.......", "......OOAAAAaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAaAAAAOO......", ".....OOAAAAAaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAaYYYAbOO.....", "....OOAAAAAACRAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAeAAAAAAOO....", "....OAAAAAAAARAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOO....", "...OOAAAAAAAAaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOO...", "..OOAAAAAAAAAaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOO..", "..OAAAAAAAAAAaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAO..", ".OOAAAAAAAAAYRAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARAAAAAAAAAOO.", ".OIIAAAAAAAAaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAaAAAAAAAAAAO.", "OOIIAAAAAAAAaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAaCAAAAAAAAAO.", "OEIAAAAAAAAfaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYffAAAAAAAAbO", "OAAAAAAAAACCaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAaCAAAAAAAbbO", "OAAAAAAAAeCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCCCAAAAAAOO", "OORWAAACCCcCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCCcCCCAAACO.", ".OOWCCCCCcCCeAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCCCccCCCCOO.", "..OOOOOOBRRcCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCRCCCOOOOOOO..", "......OOCRfROcCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAfCWOCICOO.......", ".......OWCUROOCCWCCCCCCCCACCCCAACCCCCCCCCCWCfZDORACOO.......", ".......ORUIUODORCCCCCCCCCCCCCCCCRCCCCCCCCCCROZDORICOO.......", ".......OOIIUODSOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOSDOaIAO........", ".......OOIIUODGDDDDDDDODDDDSSSDODDDDODDDDDDGGGDOaAIO........", ".......OOXXZODBBTBBBFdGGBGZGGGDDdFFODBFFBLFBGDDOeAaO........", ".......OOXXOODBBDBBBFFGOOGGGBFFFFFGOBBBBBDBBBDDOaAO.........", "........OAAOODBBDDBBBFFBDOGFDddddGOBBBBBDDBBBDOOWIO.........", "........OIIOODDBLDBBBBBBBDGDFFZFFDDFBBBBDGBGBDOOCXO.........", "........OUUOOODGDDLBBBBBBFBBFGFZDFFFBBBBDBLGFOOOUIO.........", "........OUUOFOODDODBBBBBFFFFGOOGMMFFBBBDGGDGDO.OWIIO........", "........OUWO..ODDOTLBBBBBFBBBBMMMBMGBBDDDSZLOO.OOAIO........", ".......OOUWO..OODODLLGBLFBBBBGMMMBBBBBDLDOLLO...OAYO........", ".......OObO....OOOODLLGGDBBMFLBMMBDDBBDDOOOOO...OXXOO.......", ".......OOROO...OO.OOSDDDDDFFDGMBMDDMGDDOO.OO....OCXOO.......", "......OONNOOO......OOSLODDDFDLMMDDZGDDOO........OOIOO.......", ".....OKKNNKKOO......OOTOOSDDOGBDSODDOOO.........OONNOOO.....", "....OOJKJJVNNO.......OOOOODOODSOOOOOO..........OONNNNKOO....", "....ONNVVJJJQO........OO.OOOOOOO.OO...........OOKNVVJKKO....", "....OKNNJJVKPO............OOOO................OKJJJJJVKO....", "....OOQPKKKQPO................................OKJJJVJKKO....", ".....OPPPQPPOO................................OQQJVVJPPO....", "......OOQPOOO.................................OOQQQQQQOO....", ".......OOOO....................................OOPPQQOO.....", ".................................................OOOOO......"]}],
  },
  top: {
    skipSideOutline: true,
    sleeves: {
      outlineRadius: 4.1,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        {
          ratio: 0.78,
          radius: 3.1,
          color: '#CBD5E1',
          endCapRadius: 2.8,
          endCapColor: '#FFFFFF',
          cuffRect: { dx: -2, dy: 0, w: 5, h: 1, color: '#FFFFFF', glintDy: -1, glintColor: '#FACC15' },
        },
        { ratio: 0.67, radius: 3.25, color: '#CA8A04' },
        { ratio: 0.64, radius: 2.95, color: '#FACC15' },
        { ratio: 0.62, radius: 1.4, color: '#FEF08A', offsetX: -0.3, endOffsetX: -0.1, offsetY: -0.5 },
      ],
    },
    front: [
      {
        ox: 36,
        oy: 49,
        palette: POMPURIN_OUTFIT_PALETTE,
        rows: ["....OOOO........OOOO....", "...OHYYYO......OYYYHO...", "..OYYGGWWOOOOOOWWGGYYO..", ".ORYGYYAAWWWWWWAAYYGYRO.", "OORRYGYYAAWWWWAAYYGYRROO", "ORLLRYGYYAWWWWAYYGYRLLRO", "ORLRRRDYGYYGGYYGYDRRRLRO", "ORRRRRRYHYGGGGYHYRRRRRRO", "ORRRRBBBRRRYGRRRBBBRRRRO", "ORRRHHHHHRRYGRRHHHHHRRRO", "ORRRHOHOHRDYGDRHOHOHRRRO", "ORRWWWWWWWDYGDWWWWWWWRRO", "ORRAYAYAYADYGDAYAYAYARRO", "OMLYHYAYHYDYGDYHYAYHYMLO", "OMRAYAYAYADYGDAYAYAYAMRO", "OMMYHYAYHYDYGDYHYAYHYMMO", "ODDAYAYAYADYGDAYAYAYADDO", "OMMDDDDDDDDYGDDDDDDDDMMO", "OMMMMMRRRRRYGYRRRRRMMMMO", "OGGGGGGGGGGGGGGGGGGGGGGO"],
      },
    ],
    back: [
      {
        ox: 36,
        oy: 49,
        palette: POMPURIN_OUTFIT_PALETTE,
        rows: ["....OOOOOOOOOOOOOOOO....", "...OHHHHHHHHHHHHHHHHO...", "..OYYYYYYYYYYYYYYYYYYO..", "..OHYYYYYYYYYYYYYYYYHO..", ".ORGGYYYYYYYYYYYYYYGGRO.", "OORRAAGGYYYYYYYYGGAARROO", "ORLLRRAAAAGGGGAAAARRLLRO", "ORLRRRRRAAAAAAAAARRRRRLO", "ORRRRRRRRRRRRRRRRRRRRRRO", "ORRRLLRRRRRRRRRRRRLLRRRO", "ORRRLLRRRRRRRRRRRRLLRRRO", "ORRRRRRRRRRRRRRRRRRRRRRO", "OMRRRRRRRRRRRRRRRRRRRRMO", "OMMRRMRRRRRRRRRRRRMRRMMO", "OMMRRRRRRRRRRRRRRRRRRMMO", "OMMMMMMMMMMMMMMMMMMMMMMO", "OMDDDDMMMMMMMMMMMMDDDDMO", "OMMMMMMMMMMMMMMMMMMMMMMO", "ODDDDDDDDDDDDDDDDDDDDDDO", "OGGGGGGGGGGGGGGGGGGGGGGO"],
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        ox: 36,
        oy: 68,
        palette: POMPURIN_OUTFIT_PALETTE,
        rows: ["OGGGGGGGGGGYYGGGGGGGGGGO", "OYYYYYYYYYYYYYYYYYYYYYYO", "OAAAAAAAAAAAAAAAAAAAAAAO", ".OOOOOOOOOOOOOOOOOOOOOO."],
      },
    ],
    frontSit: [
      {
        ox: 36,
        oy: 68,
        palette: POMPURIN_OUTFIT_PALETTE,
        rows: ["OGGGGGGGGGGYYGGGGGGGGGGO", "OYYYYYYYYYYYYYYYYYYYYYYO", "OAAAAAAAAAAAAAAAAAAAAAAO", ".OOOOOOOOOOOOOOOOOOOOOO."],
      },
    ],
    back: [
      {
        ox: 36,
        oy: 68,
        palette: POMPURIN_OUTFIT_PALETTE,
        rows: ["OGGGGGGGGGGGGGGGGGGGGGGO", "OYYYYYYYYYYYYYYYYYYYYYYO", "OAAAAAAAAAAAAAAAAAAAAAAO", ".OOOOOOOOOOOOOOOOOOOOOO."],
      },
    ],
    backSit: [
      {
        ox: 36,
        oy: 68,
        palette: POMPURIN_OUTFIT_PALETTE,
        rows: ["OGGGGGGGGGGGGGGGGGGGGGGO", "OYYYYYYYYYYYYYYYYYYYYYYO", "OAAAAAAAAAAAAAAAAAAAAAAO", ".OOOOOOOOOOOOOOOOOOOOOO."],
      },
    ],
  },
  bottomUnder: {
    color: '#AE3E3A',
    shadeColor: '#7C2623',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [
      {
        ox: 36,
        oy: 71,
        palette: POMPURIN_OUTFIT_PALETTE,
        rows: [".ODDDDDDDDDDDDDDDDDDDDO.", ".ORRRRRRRDDDDRRRRRRRRRO.", ".ORDRRRRRRRRRRRRRRRRDRO.", ".ORDLRRRRDDDDDDDRRRRDRO.", ".ORRLRRRRDDDDDDDRRRRLRYO", ".ORRLLRRRRDDDDDRRRRLLRYO", ".ORRLLRRRROOOORRRRRLLRAO", ".ORRLLRRRDO..ODRRRRLLRO.", ".ORRLLRRRRO..ORRRRRLLRO.", ".ORRLLRRRRO..ORRRRRLLRO.", ".ORRLLRRRRO..ORRRRRLLRO.", ".ORRRRRRRRO..ORRRRRRRRO.", ".OMMRRMMRRO..ORRMMRRMMO.", ".ORRLLRRRRO..ORRRRRLLRO.", ".ORRRRRRRRO..ORRRRRRRRO.", ".ODDDDDDDDO..ODDDDDDDDO.", ".OGGGGGGGGO..OGGGGGGGGO.", ".OYYYYYYYYO..OYYYYYYYYO.", ".OAAAAAAAAO..OAAAAAAAAO.", "..OOOOOOOO....OOOOOOOO.."],
      },
    ],
    back: [
      {
        ox: 36,
        oy: 71,
        palette: POMPURIN_OUTFIT_PALETTE,
        rows: [".ODDDDDDDDDDDDDDDDDDDDO.", ".ORRRRRRRRRRRRRRRRRRRRO.", ".ORRRDDDDDRRRRDDDDDRRRO.", ".ORRRDRRRDRRRRDRRRDRRRO.", ".ORRRDDDDDRRRRDDDDDRRRYO", ".ORRLLRRRRRRRRRRRRRLLRYO", ".ORRLLRRRROOOORRRRRLLRAO", ".ORRLLRRRDO..ODRRRRLLRO.", ".ORRLLRRRRO..ORRRRRLLRO.", ".ORRLLRRRRO..ORRRRRLLRO.", ".ORRLLRRRRO..ORRRRRLLRO.", ".ORRRRRRRRO..ORRRRRRRRO.", ".OMMRRMMRRO..ORRMMRRMMO.", ".ORRLLRRRRO..ORRRRRLLRO.", ".ORRRRRRRRO..ORRRRRRRRO.", ".ODDDDDDDDO..ODDDDDDDDO.", ".OGGGGGGGGO..OGGGGGGGGO.", ".OYYYYYYYYO..OYYYYYYYYO.", ".OAAAAAAAAO..OAAAAAAAAO.", "..OOOOOOOO....OOOOOOOO.."],
      },
    ],
    frontSit: [
      {
        ox: 36,
        oy: 71,
        palette: POMPURIN_OUTFIT_PALETTE,
        rows: [".ODDDDDDDDDDDDDDDDDDDDO.", ".ORDLRRRRDDDDDDDRRRRDRO.", ".ORRLRRRRDDDDDDDRRRRLRYO", ".ORRLLRRRRDDDDDRRRRLLRYO", ".ORRLLRRRROOOORRRRRLLRAO", ".OMMRRMMRRO..ORRMMRRMMO.", ".OGGGGGGGGO..OGGGGGGGGO.", ".OYYYYYYYYO..OYYYYYYYYO.", ".OAAAAAAAAO..OAAAAAAAAO.", "..OOOOOOOO....OOOOOOOO.."],
      },
    ],
    backSit: [
      {
        ox: 36,
        oy: 71,
        palette: POMPURIN_OUTFIT_PALETTE,
        rows: [".ODDDDDDDDDDDDDDDDDDDDO.", ".ORRRDDDDDRRRRDDDDDRRRO.", ".ORRRDRRRDRRRRDRRRDRRRYO", ".ORRLLRRRRRRRRRRRRRLLRYO", ".ORRLLRRRROOOORRRRRLLRAO", ".OMMRRMMRRO..ORRMMRRMMO.", ".OGGGGGGGGO..OGGGGGGGGO.", ".OYYYYYYYYO..OYYYYYYYYO.", ".OAAAAAAAAO..OAAAAAAAAO.", "..OOOOOOOO....OOOOOOOO.."],
      },
    ],
  },
  boots: {
    ops: [
      { kind: 'rect', dx: 1, dy: -6, w: 5, h: 1, color: '#AE3E3A', backColor: '#7C2623' },
      { kind: 'rect', dx: 0, dy: -5, w: 7, h: 4, color: '#FFFFFF', backColor: '#E2E8F0' },
      { kind: 'rect', dx: 2, dy: -5, w: 3, h: 1, color: '#AE3E3A', onlyFront: true },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#CBD5E1', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -2, w: 7, h: 1, color: '#CBD5E1', backColor: '#94A3B8' },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};

const POMPURIN_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'pompurin_female',
  setId: 'pompurin_female',
  topId: 'pompurin_female_top',
  bottomId: 'pompurin_female_bottom',
  hairStyle: 'pompurin_hair_female',
  hair: {
    front: [{"ox": 18, "oy": -3, "palette": {"O": "#1B120E", "A": "#FCE478", "B": "#78483C", "C": "#FCF078", "D": "#6C3C30", "E": "#543024", "F": "#482418", "G": "#FC909C", "H": "#603024", "I": "#F0B448", "J": "#603030", "K": "#FCF084", "L": "#F0A83C", "M": "#F0F0F0", "N": "#FCF0F0", "P": "#603C30", "Q": "#FCE46C", "R": "#783C30", "S": "#FC9C9C", "T": "#E4D8D8", "U": "#84483C", "V": "#FCE484", "W": "#784830", "X": "#D8D8D8", "Y": "#FCC054", "Z": "#F0B43C", "a": "#FCD86C", "b": "#FCFCF0", "c": "#C07824", "d": "#F0A848", "e": "#FCFCFC", "f": "#FCF090"}, "rows": ["............................OOO.............................", "...........................OOBOO............................", "..........................OOBBBDO...........................", "....................OOOOOOOUBBBDOOOOOO......................", "...................OOBBUUUBUBBBBBUWRWOOOO...................", ".................OOBBBUUBBDFHHFEFWFWBUUDOOO.................", "...............OOOAOHWWFOUIAAAAAAALIBBDDFKEOO...............", "..............OOAAQZIWZLAAAAAAAAACCAAIYACCAAOOO.............", "............OOAAAAAACCAAAAAAAAAACCCAAAACCAAAAAOO............", "...........OOAAAAAACCCAAAAAAAAACCCCAACKCCAAAAAAOO...........", "..........OOAAAACAAAKCAACAAAACACCCCCCAKKAAACAACCAOO.........", ".........OOQAAAACCCAOOCCAAAAKKVCCCCCVVOFVCAAALCCAAO.........", "........OOAAAAAACCCfFOACAAAVKOOCCCCAAVFOAAAAACAAAAOO........", "........OAAAALCCCCCCAKCCAAAAAOKACKAAAAAAAAGGKCcAAAAOO.......", ".......OAAAAKLCSSSSAAAAAAOAAQOfAAVOAAAACCGGGGAaAAAAAOO......", "......OAAAAAcCSGGGGAAAAAKOEFOHOOFOACAAAACGGGGGQLAAAAAOO.....", ".....OAAAAAAcCSSSGGSAAAACCAACCAAAAACCAAACGGGGSKcAAAAAAOO....", "....OAAAAAAAAAGGGGGAAAAACCAACCAAAAAAAAAAAGGGGGACAAAAAAAOO...", "...OOAAAAAACAAASSSCAAAAAACCCAACCCAACAAAAACGGCAAAcAAAAAAAO...", "..OOAAAAAAAcAAAAACCCAACAACKCAAAACAAAAACCAAAAAAAALAAAAAAAAO..", "..OAAAAAAAAcAAAAAACAAACKCOOOOOOFOOAAAACCCCAAAAAAcAAAAAAAAOO.", ".OAAAAAAAAAAAAACCCAAAAOOOOFEHHHEFOOOOOCCAAAAAAAAcAAAAAAAAAO.", "OOQAAAAAAAAcAACCCCCZOOEHFDEBBBDDDEJJHEOOOAAACAAAcAAAAAAAAVOO", "OOAAAAAAAAYcAAAACLOOEEDEOBBBBDDDRHDBBHDFOOFLAAAAKLAAAAAAAAVO", "OOAAAAAAAAYAAAAAOOFEEBROODBBBBDRRBFBBPDBEEEOZAAAKYYAAAAAAAVO", "OOQQAACAIIcAAAIOHHEDEBBOBBEBBBBRRBOBDDBBBFDEOOLKKLLICCAAAAIO", ".OIIYIIIIIYQAcFEBJDDDBDFBBDRBBBDBBODBBBBBEDDEFOKKAWIIIIIIZO.", "..OOYIIIWYCAQOEBBEWWBBBDRDDRBBBJRBODBBHBBFDBDEOYAAYWIIIIOOO.", "...OOOOOOYAAIOBBBFBFBBDFFDFBBBBEDBFDBDEDBRDDBBFOAAALOOOOO...", ".......OOAAYOEBBDOBFBBDOFBHBBBDFBBFDRDEBBHDBBBFOYCAAO.......", ".......OAAAZOEBBBOBFBBDOOBBBBBDBBBSODDOJBHBBBBFOLAAQOO......", ".......OAAAROEDBBOBDEBPOSBFBBBBBEDOSODBHBBODBBFPOIAAOO......", ".......OAAARDDDBBODDDBDO.OPEBBBBPPO.GDDFDDFBBBFPOLAACO......", ".......OQAAcFDBBBOODDBDF..PBBBBBPPP..EOSOEOBBBOJOWACAO......", "......OOQAALFDDDEOOPSSS.................SOOBBBOJOcACAO......", "......OOAAcdODJBBO........................FBBEPHLLACAO......", "......OOAKcLODDBBO........................EBDEJOLdaCAO......", "......OOACILOJHHB..........................DDFEOLLACIO......", ".......OACWdOHDDB..........................BBEEOLLAAOO......", ".......OOCWdLOJHD..........................BJHFOdLQQO.......", "........OAcILOJJD..........................DJEOOLcaOO.......", "........OOALOOHJE..........................JFEOOOcaO........", ".........OALOOOJJ..........................EHOO.OLOO........", ".........OfLO.OOD..........................FEO..OaOO........", ".........OfOO..OJJ........................EDO...OOaO........", ".........OQOO..OOJ........................JDO...OOYOO.......", "........OOYO....OD........................DEO..OOOMOOO......", "......OOOeeOO...OH........................BEO..OMMMeMOO.....", ".....OOMMNMMMO..OJ........................DEO.OOMMNbbMO.....", ".....OeeNNMMNOO.OH........................PPO.ONbbbNNMO.....", ".....ONMNNNNMOOOJH........................DHO.OXTbNNMTO.....", ".....OXMMNNNXOOODD........................PFDOOOTTMXTTO.....", ".....OOXTNXTXOOOED........................OODO.OOTTTXO......", "......OTTXXTOO.ODDO......................OOODOO.OOOOO.......", ".......OOOOO..OJDOO.....................OO.OJOO.............", "..............OJOOO........................OFO..............", "...............OO..........................OOO..............", "...............OOO........................OOO...............", "................OO.........................................."]}],
    back: [{"ox": 18, "oy": -3, "palette": {"O": "#1B120E", "A": "#FCE478", "B": "#6C3C30", "C": "#543024", "D": "#78483C", "E": "#783C30", "F": "#F0B448", "G": "#603024", "H": "#482418", "I": "#84483C", "J": "#F0A83C", "K": "#603030", "L": "#FCF078", "M": "#FCE46C", "N": "#784830", "P": "#F0F0F0", "Q": "#FCF0F0", "R": "#FCFCF0", "S": "#FCC048", "T": "#D8D8D8", "U": "#F0B43C", "V": "#FCF084", "W": "#FCB448", "X": "#FCFCFC", "Y": "#542424", "Z": "#E4D8D8", "a": "#FCC054", "b": "#F0C048", "c": "#F0A830", "d": "#603C30", "e": "#542418", "f": "#A86C18"}, "rows": ["...............................OO...........................", ".............................OOENOO.........................", "......................OOOOOOOOINNNOOO.......................", "....................OOOEDIIIIIGNEGDOOOOO....................", "..............OOOOOOOIDDDDIIIIIDDDDDDIIOO...................", "............OOOOMAAFIIIIDDDIIIDDDIIIIIIIIO..................", "..........OOOAMMMAALGBDDIDDDDDDDDDIIIIIDDGO.................", ".........OOAAAAAAAAAMOKKDDDGGGGDDDBBBIIBCOOOOO..............", "........OOAAAAAAAAAAAAOOOOOOOOOOOOGGOOOOOaAAMOOO............", ".......OOAAAAAAAAAAAAAAAFGFFJJJJJJJJJJJUAMAAAAAOO...........", "......OOMMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOOO.........", "......OUAAAAAAAAAFAAAAAALAAAAAAAAAAAAAAAAAAAAAAAAAOO........", "......OcAAAAAAAAAJAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAO........", ".....OOAAAAAAAAASAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAMO.......", ".....OAAAAAAAAASfAAAAAAAAAAAAAAAAAAAAAAAAAAcLLAAAAAAOO......", "....OOAAAAAAAAFFAAAAAAAAAAAAAAAAAAAAAAAAAAAfSAAAAAAAAOO.....", "...OOAAAAAAAAAFFAAAAAAAAAAAAAAAAAAAAAAAAAAAASSAAAAAAAAOO....", "...OAAAAAAAAAaFfAAAAAAAAAAAAAAAAAAAAAAAAAAAAfSSAAAAAAAAOO...", "..OOAAAAAAAAFaaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWWAAAAAAAAAOO..", "..OMMAAAAAAFFFfAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWFAAAAAAAAAOO.", ".OOMMMAAAAAFFFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAfWbAAAAAAAAAO.", ".OMMAAAAAAFFfMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAfWWFAAAAAAAAOO", ".OMMAAAAFFFFSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAfFFFAAAALLLAO", ".OMALLAFFFFSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFfFFFAAAAAAaO", ".OOaFFFFUNFFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFFFFFFLAAUOO", "..OOOOOfeFFFWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMFFFFFFFFFFOO.", "....OOOFFAMJJWWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFFFFAbUOOOOOO..", ".....OOFAAaOHOSFFFAAAAAAAAAAAAAAAAAAAAAAAAASaFFOFSAMbOOO....", ".....OaAAFFCGCOHFFJJFAAALAAAAAAAAAAAAAAAFFFFaeHOHUAAbO......", ".....OAALUOHBBCGHOHFFJJFJJJJJJJJJFFFFFUUFJOOCGGHOOMAAOO.....", ".....OALLFHHBBECCCCOCOOOOOOOOOOOOOOOOOOOGOHHBBOCOObAAOO.....", "....OMAAaeCHEEECCBBGGCGHKGCOCCCGGGHHGCCCCCGBBBOCHONAMMO.....", "....OMAANOKBBBBGKBNDDBBHKDBOCGGGGGGOCCBBBCCBBBOGHONAAMO.....", "...OOAAMNOKBBBBdGEDDNEBDODDCBEEEEBBCBBBBBCGBBDBCOOcbSVOO....", "...OOVLFJOKBBBBGHEDDNDDBOBDDeEBBBBBCGEBBBCKDEDHCOcJNLVOO....", "...OOVVfJHCBBBEKGDNENEDDBGDDeEBBBBBCEEBBBKKBDDCOOOccFVOO....", "...OALLfcOHGBBBGGNEENNDDDDGDDBBBBEBCEEEEHKKBBKHOOOccULLO....", "...OALLJJOCHEBBGGEEENDDDDDBHBGBEEEDGEBBBCKKBDCGKO.OcbVLO....", "...OALFFJOCCBBBGHEEEDDDDDDDBBCHEEEDEBBBBCdCBGOCCO.OcaVLO....", "...OAVFJOOHHBBBGHDEENEEEDEEEDEEEEEGBBBBBCBBBHCBBO.OONVOO....", "...OLAfJOOdCGBBBODDDDNDGEEEBDNEEBBBBBBBGBDBHCBBCO.OOfAO.....", "...OOMcOOOBGHBBBOCBEEEEBDEEBNEEEBBBBEEBeDHCOCBBCO..OfAO.....", "....OLcOOOCBOGBBCHBEEEEBDDEBBEEEBBEEEEKGBdCOCBBCO..OMOO.....", "....OLUO.OOBCOBBGOBEEEEDCDEBCBEEBBBBBKCBDDCOCBBCO..OFOO.....", "....OFcO.OOBBCCBDOCEEBEECBEBCBEBGBBEBGCBBBHCBBBOO..OOOO.....", "....OFOO..OBBCHBDCOCBBBECGBBGBBCBBBBGOBBBCOGDBBO...OOOO.....", "....OJO...OOBBCOBCOOKBBBBOGBBBBCBBBCOCBBCOCCDDOO...OOaOO....", "...OOfOO...OOBCCOCOOOGBBBOCKCCCBBBCOCBBGOOCCDDO...OPQQXXOO..", ".OOOQXXOO...OKCBHOOO.OCBBOOCCCCBBGOOBBOOOGCBBOO..OPPQQPPPO..", ".OXPQRRPOO..OHCBKOOO..OOGOOOCOKKOOOGOOOOCCBBOOO.OOPQQQQPPO..", "OOXRRQRXXO..OOCBdCOO...OOOOOOOOOO.OOO..OKOHHGOO.OOPPQRQPTO..", "OORRRRRQTO..OOBBBCOO....OO..OOO.......OYKOYCBeO..OZZZQRTTO..", "OOZXRRRZTO..OOBHBCO...................OYBOYYBBO..OOZZTTTOO..", "OOZZPTZTOO..OOCOBOO...................OYOOOYdGO...OOTTTOO...", ".OOTTTTOO..OOKOBGO.....................OOOOOCBOO...OOOO.....", "..OOOOOO..OOKCYYO.......................OO.OOGCGOO..........", "...........OOOOO............................OOOO............"]}],
  },
  top: {
    skipSideOutline: true,
    sleeves: {
      outlineRadius: 4.1,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        {
          ratio: 0.78,
          radius: 3.1,
          color: '#CBD5E1',
          endCapRadius: 2.8,
          endCapColor: '#FFFFFF',
          cuffRect: { dx: -2, dy: 0, w: 5, h: 1, color: '#FFFFFF', glintDy: -1, glintColor: '#FACC15' },
        },
        { ratio: 0.67, radius: 3.25, color: '#CA8A04' },
        { ratio: 0.64, radius: 2.95, color: '#FACC15' },
        { ratio: 0.62, radius: 1.4, color: '#FEF08A', offsetX: -0.3, endOffsetX: -0.1, offsetY: -0.5 },
      ],
    },
    front: [
      {
        ox: 36,
        oy: 49,
        palette: POMPURIN_OUTFIT_PALETTE,
        rows: ["....OOOO........OOOO....", "...OHYYYO......OYYYHO...", "..OYYGGWWOOOOOOWWGGYYO..", "..OYYGGYAWWWWWWAYGGYYO..", "..ORRYYYYGGGGGGYYYYRRO..", "..ORLLRRRRRYGRROBBBRRO..", "..ORRRRRRRRDRROHHHHHRO..", "..ORRRRRRRRDRROHOHOHOO..", ".OORRRRRRRRYGRROHHHHROO.", ".ORRRRRRRRRDRRRHHWWDROO.", ".ORRLRRRRRRDRRRDDDDDRRO.", ".ORRRRRRRRRYGRRRRRRRRRO.", ".ORRRRRRRRRDRRRRRRRRRRO.", ".OMRRRRRRRRDRRRRRRRRRMO.", ".OMRRRRRRRRYGRRRRRRRRMO.", ".OMRRRRRRRRDRRRRRRRRRMO.", ".ORRRRRRRRRDRRRRRRRRRRO.", ".ORRRRRRRRRDRRRRRRRRRRO.", ".ORRRRRRRRRDRRRRRRRRRRO."],
      },
    ],
    back: [
      {
        ox: 36,
        oy: 49,
        palette: POMPURIN_OUTFIT_PALETTE,
        rows: ["....OOOOOOOOOOOOOOOO....", "...OHHHHHHHHHHHHHHHHO...", "..OYYYYYYYYYYYYYYYYYYO..", "..OHYYYYYYYYYYYYYYYYHO..", "..OGGYYYYYYYYYYYYYYGGO..", "..OAAAAGGGYYYYGGGGAAAO..", "..ORRRAAAAAAAAAAAAARRO..", "..ORRRRRRRRRRRRRRRRRRO..", ".OORRRLLRRRRRRRRLLRRROO.", ".ORRRRRRRDDRRRDDRRRRRRO.", ".ORRRRRRDSDRRRDSDRRRRRO.", ".ORRRRRRRDDSSSDDRRRRRRO.", ".OMRRRRRRDRRRRDRRRRRRMO.", ".OMRRRRRRDRRRRDRRRRRRMO.", ".OMRRRRRRRRRRRRRRRRRRMO.", ".ORRRRRRRRRRRRRRRRRRRRO.", ".ORRRRRRRRRRRRRRRRRRRRO.", ".ORRRRRRRRRRRRRRRRRRRRO.", ".ORRRRRRRRRRRRRRRRRRRRO."],
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        ox: 33,
        oy: 63,
        palette: POMPURIN_OUTFIT_PALETTE,
        rows: ["....ORRRBBBRRRYGRRRBBBRRRO....", "....ORRHHHHHRRDRRRHHHHHRRO....", "....ORRHOHOHRRDRRRHOHOHRRO....", "...ORRWWWWWWWRDRRWWWWWWWRRO...", "...ORRAYAYAYARDRRAYAYAYARRO...", "...ORLYHYAYHYRDRRYHYAYHYLRO...", "..ORLLAYAYAYARDRRAYAYAYALLRO..", "..ORMMYHYAYHYRDRRYHYAYHYMMRO..", "..ORMMAYAYAYARDRRAYAYAYAMMRO..", "..ODDDDDDDDDDDDDDDDDDDDDDDDO..", "...OOOOOOOOOOOOOOOOOOOOOOOO..."],
      },
    ],
    frontSit: [
      {
        ox: 33,
        oy: 63,
        palette: POMPURIN_OUTFIT_PALETTE,
        rows: ["....ORRRBBBRRRYGRRRBBBRRRO....", "....ORRHHHHHRRDRRRHHHHHRRO....", "....ORRHOHOHRRDRRRHOHOHRRO....", "...ORRWWWWWWWRDRRWWWWWWWRRO...", "...ORRAYAYAYARDRRAYAYAYARRO...", "...ORLYHYAYHYRDRRYHYAYHYLRO...", "..ORMMAYAYAYARDRRAYAYAYAMMRO..", "..ODDDDDDDDDDDDDDDDDDDDDDDDO..", "...OOOOOOOOOOOOOOOOOOOOOOOO..."],
      },
    ],
    back: [
      {
        ox: 33,
        oy: 63,
        palette: POMPURIN_OUTFIT_PALETTE,
        rows: ["....ORRRBBBRRRRRRRRBBBRRRO....", "....ORRHHHHHRRRRRRHHHHHRRO....", "....ORRHOHOHRRRRRRHOHOHRRO....", "...ORRWWWWWWWRRRRWWWWWWWRRO...", "...ORRAYAYAYARRRRAYAYAYARRO...", "...ORLYHYAYHYRRRRYHYAYHYLRO...", "..ORLLAYAYAYARRRRAYAYAYALLRO..", "..ORMMYHYAYHYRMMRYHYAYHYMMRO..", "..ORMMAYAYAYARMMRAYAYAYAMMRO..", "..ODDDDDDDDDDDDDDDDDDDDDDDDO..", "...OOOOOOOOOOOOOOOOOOOOOOOO..."],
      },
    ],
    backSit: [
      {
        ox: 33,
        oy: 63,
        palette: POMPURIN_OUTFIT_PALETTE,
        rows: ["....ORRRBBBRRRRRRRRBBBRRRO....", "....ORRHHHHHRRRRRRHHHHHRRO....", "....ORRHOHOHRRRRRRHOHOHRRO....", "...ORRWWWWWWWRRRRWWWWWWWRRO...", "...ORRAYAYAYARRRRAYAYAYARRO...", "...ORLYHYAYHYRRRRYHYAYHYLRO...", "..ORMMAYAYAYARMMRAYAYAYAMMRO..", "..ODDDDDDDDDDDDDDDDDDDDDDDDO..", "...OOOOOOOOOOOOOOOOOOOOOOOO..."],
      },
    ],
  },
  bottomUnder: {
    color: '#FACC15',
    shadeColor: '#CA8A04',
  },
  bottomSkirt: {
    front: [
      {
        ox: 32,
        oy: 70,
        mirrored: true,
        palette: POMPURIN_OUTFIT_PALETTE,
        rows: [".....OAAAAAAAAAA", "....OYYAYYAYYAYY", "....OYYAYYAYYAYY", "...OHYYAYYAYYAYY", "...OHYYAYYAYYAYY", "..OOHYYAYYAYYAYY", "..OHYYYAYYAYYAYY", "..OHYYYAYYAYYAYY", ".OOHYYYAYYAYYAYY", ".OGYYYYGYYGYYGYY", ".OGGGGGAGGGGGAGG", "..OOOOO.OOOOO.OO"],
      },
    ],
    back: [
      {
        ox: 32,
        oy: 70,
        mirrored: true,
        palette: POMPURIN_OUTFIT_PALETTE,
        rows: [".....OAAAAAAAAAA", "....OYYAYYAYYAYY", "....OYYAYYAYYAYY", "...OHYYAYYAYYAYY", "...OHYYAYYAYYAYY", "..OOHYYAYYAYYAYY", "..OHYYYAYYAYYAYY", "..OHYYYAYYAYYAYY", ".OOHYYYAYYAYYAYY", ".OGYYYYGYYGYYGYY", ".OGGGGGAGGGGGAGG", "..OOOOO.OOOOO.OO"],
      },
    ],
    frontSit: [
      {
        ox: 32,
        oy: 70,
        mirrored: true,
        palette: POMPURIN_OUTFIT_PALETTE,
        rows: [".....OAAAAAAAAAA", "....OYYAYYAYYAYY", "...OHYYAYYAYYAYY", "..OOHYYAYYAYYAYY", "..OHYYYAYYAYYAYY", ".OOHYYYAYYAYYAYY", ".OGYYYYGYYGYYGYY", ".OGGGGGAGGGGGAGG", "..OOOOO.OOOOO.OO"],
      },
    ],
    backSit: [
      {
        ox: 32,
        oy: 70,
        mirrored: true,
        palette: POMPURIN_OUTFIT_PALETTE,
        rows: [".....OAAAAAAAAAA", "....OYYAYYAYYAYY", "...OHYYAYYAYYAYY", "..OOHYYAYYAYYAYY", "..OHYYYAYYAYYAYY", ".OOHYYYAYYAYYAYY", ".OGYYYYGYYGYYGYY", ".OGGGGGAGGGGGAGG", "..OOOOO.OOOOO.OO"],
      },
    ],
  },
  boots: {
    ops: [
      { kind: 'rect', dx: 1, dy: -10, w: 5, h: 1, color: '#FEF08A', backColor: '#EAB308' },
      { kind: 'rect', dx: 1, dy: -9, w: 5, h: 4, color: '#FFFFFF', backColor: '#E2E8F0' },
      { kind: 'rect', dx: 0, dy: -5, w: 7, h: 4, color: '#AE3E3A', backColor: '#7C2623' },
      { kind: 'rect', dx: 1, dy: -5, w: 5, h: 1, color: '#FFFFFF', backColor: '#E2E8F0' },
      { kind: 'rect', dx: 1, dy: -4, w: 5, h: 1, color: '#FACC15', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -2, w: 7, h: 1, color: '#CBD5E1', backColor: '#94A3B8' },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};


// ============================================================================
// AKATSUKI SUPREME SETS, NINJA HAIRS & LEAF HEADBAND
// ============================================================================

const AKATSUKI_HAIR_PALETTE: Record<string, string> = {
  O: OUTLINE,
  D: '#232330',
  B: '#303040',
  H: '#46485A',
  C: '#991B1B',
  R: '#DC2626',
  Q: '#F87171',
  P: '#94A3B8',
  S: '#CBD5E1',
  W: '#F8FAFC',
};

const KAKASHI_HAIR_PALETTE: Record<string, string> = {
  O: OUTLINE,
  K: '#1F212B',
  N: '#2C303D',
  B: '#3C4252',
  G: '#9EA3B0',
  M: '#B8BCC8',
  L: '#D2D5E0',
  W: '#E9ECF4',
};

const LEAF_HEADBAND_PALETTE: Record<string, string> = {
  O: OUTLINE,
  D: '#1F212B',
  B: '#2C303D',
  P: '#94A3B8',
  S: '#CBD5E1',
  W: '#F8FAFC',
};

const AKATSUKI_CLOAK_PALETTE: Record<string, string> = {
  O: OUTLINE,
  S: '#141419',
  D: '#21222B',
  B: '#2E303D',
  H: '#444759',
  N: '#5A1118',
  C: '#8F1D24',
  R: '#C82832',
  Q: '#EF4444',
  W: '#FFFFFF',
  E: '#E2E8F0',
};

const AKATSUKI_TOP_FRONT_ROWS = [
  "....OOOOOOOOOOOOOOOOOOOO....",
  "...ONNNCCCCCCCCCCCCCCNNNO...",
  "..ODNNCCRRRRRRRRRRRRCCNNDO..",
  "..ODNNCCRRQQQQQQQQRRCCNNDO..",
  "..ODDDOOOOONNNNNNOOOOODDDO..",
  "..OBBDDDDDSCRRRRCSDSSBBBBO..",
  ".OOBBHHHBBBSCRRCSBBBBHHHBOO.",
  ".ODBBBBBOWWWORRSBBBBBBBBBDO.",
  ".ODBBBOWRRRRRWROBBBBBBBBBDO.",
  ".ODBBOWRRRRRRRWROWWOBBBBBDO.",
  ".ODBBOWRRRRQRRRRWRRROWBBBDO.",
  ".ODBBBOWWRRRRRRRRRROWBBBBDO.",
  ".ODBBBBBOOWWWWRWWWOOOBBBBDO.",
  ".ODBBBSSBBBBCRRSBBBBSSBBBDO.",
  ".ODBBBHBBBBBRCCOWWOBBHBBBDO.",
  ".ODBBBBBBBBBRCOWWRRWOBBBBDO.",
  ".ODBBBBBBBBBRCOWRRRROWBBBDO.",
  ".ODBBSSBBBBBRCOWRRRRROWBBDO.",
  ".ODBBBHBBBBBRCOOWWWRWROBBDO.",
  ".ODBBBBBBBBBRCCOOOOOOBBBBDO.",
  ".ODBBBSSBBBBRCCBSSSBBBBBBDO.",
  ".ODBBBHBBBBBRCCBBBBHBBBBBDO.",
  ".ODBBBBBBBBBRCCBBBBBBBBBBDO.",
  ".ODBBBBBBBBBRCCBBBBBBBBBBDO.",
];

const AKATSUKI_TOP_BACK_ROWS = [
  "....OOOOOOOOOOOOOOOOOOOO....",
  "...OCCCCCCCCCCCCCCCCCCCCO...",
  "..ODNNNNNNNNNNNNNNNNNNNNDO..",
  "..ODSSDDDDDDDDDDDDDDDDSSDO..",
  "..OBBBHHHBBBBBBBBBBHHHBBBO..",
  ".OOBBBBBBBBBBBBBBBBBBBBBBOO.",
  ".ODBBBBBBBOWWWWWOBBBBBBBBDO.",
  ".ODBBBBBBOWRRRRRWOBBBBBBBDO.",
  ".ODBBBBBOWRRRRRRRWOWWWOBBDO.",
  ".ODBBBBBOWRRRRQRRRWRRRWOBDO.",
  ".ODBBBBBBOWRRRRRRRRRRRWOBDO.",
  ".ODBBBBBBBOWWWWRRRWWRWWOBDO.",
  ".ODBBBSSBBBBOOWWWWOOOWWOBDO.",
  ".ODBBBHBBBBBBBBBBBBBHBBBBDO.",
  ".ODBBBBBBBBBBBBBBBBBBBBBBDO.",
  ".ODBBBSSBBBBBBBBBBBBSSBBBDO.",
  ".ODBBBHBBBBBBBBBBBBBHBBBBDO.",
  ".ODBBBBBBBBBBBBBBBBBBBBBBDO.",
  ".ODBBBSSBBBBBBBBBBBBSSBBBDO.",
  ".ODBBBHBBBBBBBBBBBBBHBBBBDO.",
  ".ODBBBBBBBBBBBBBBBBBBBBBBDO.",
  ".ODBBBSSBBBBBBBBBBBBSSBBBDO.",
  ".ODBBBHBBBBBBBBBBBBBHBBBBDO.",
  ".ODBBBBBBBBBBBBBBBBBBBBBBDO.",
];

const AKATSUKI_SLEEVES_SPEC = {
  outlineRadius: 4.55,
  outlineRatio: 0.80,
  outlineColor: OUTLINE,
  segments: [
    {
      ratio: 0.80,
      radius: 3.55,
      color: '#18181F',
      endCapRadius: 3.25,
      endCapColor: '#8F1D24',
      cuffRect: { dx: -2, dy: 0, w: 5, h: 1, color: '#C82832', glintDy: -1, glintColor: '#EF4444' },
    },
    { ratio: 0.70, radius: 3.65, color: '#21222B' },
    { ratio: 0.62, radius: 3.35, color: '#2E303D' },
    { ratio: 0.54, radius: 1.85, color: '#444759', offsetX: -0.35, endOffsetX: -0.2, offsetY: -0.45 },
  ],
};

const AKATSUKI_VFX_SPEC = {
  chestFrontSparkles: [
    { x: 42, y: 56, period: 1450, phase: 0.08, kind: 'bling' as const, size: 'medium' as const, tone: 'pearl' as const },
    { x: 55, y: 64, period: 1700, phase: 0.48, kind: 'bling' as const, size: 'small' as const, tone: 'pearl' as const },
    { x: 47, y: 74, period: 1850, phase: 0.76, kind: 'bling' as const, size: 'small' as const, tone: 'gold' as const },
  ],
  chestBackSparkles: [
    { x: 47, y: 57, period: 1500, phase: 0.22, kind: 'bling' as const, size: 'medium' as const, tone: 'pearl' as const },
    { x: 40, y: 76, period: 1800, phase: 0.65, kind: 'bling' as const, size: 'small' as const, tone: 'pearl' as const },
  ],
  motes: [
    { x: 30, y: 80, period: 1950, phase: 0.05, rise: 18, color: '#EF4444', maxAlpha: 0.88 },
    { x: 65, y: 78, period: 2150, phase: 0.38, rise: 19, color: '#F87171', maxAlpha: 0.84 },
    { x: 33, y: 62, period: 1800, phase: 0.66, rise: 16, color: '#FCA5A5', maxAlpha: 0.82 },
    { x: 62, y: 64, period: 2050, phase: 0.21, rise: 17, color: '#DC2626', maxAlpha: 0.86 },
    { x: 39, y: 84, period: 2300, phase: 0.52, rise: 15, color: '#FFFFFF', maxAlpha: 0.75 },
    { x: 56, y: 82, period: 2250, phase: 0.85, rise: 16, color: '#EF4444', maxAlpha: 0.82 },
  ],
};

const AKATSUKI_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'akatsuki_male',
  setId: 'akatsuki_male',
  topId: 'akatsuki_male_top',
  bottomId: 'akatsuki_male_bottom',
  hairStyle: 'akatsuki_hair_male',
  fullSetCheck: { setId: 'akatsuki_male', hairStyle: 'akatsuki_hair_male' },
  hair: {
    front: [
      {
        ox: 20,
        oy: 2,
        palette: AKATSUKI_HAIR_PALETTE,
        hairTintKeys: ['D', 'B', 'H'],
        rows: [".......................OO...............................", ".......................OOOOO..........O.................", "........................ODDOOO........OO................", "........................OBBBBOO......OOOO...............", "...........OO...........ODDBBBBOO....OODO...............", "...........OOOOOOOOOOO..ODDBBBBBOO...OBBOO..............", "...........OOBBBBBDBOOOOOODBBBBBBBOOOOBDDO.......OOO....", "............OOBBBBBBBBBBDODDBBBBBBBOODDDDO...OOOODO.....", ".............ODBBBBBBBBBBBDDBBBBBBBDODBDDO..OOODDOO.....", "..............ODDBBBBBBBBBBDDBBBBBBBDDDBBOOOOBDDDO......", "....OO.......OOODDBBBBBBBBBBBDBBBBBBBDBBDOODBBBDOO......", "....OOOOOOOOOOODDDDDBBBBBBBBBBDBBBBBBBBBDDDDBBBDO.......", ".....ODDDBBBBBBBBBBBBBBBBBBBBBBBBDBBBBBBBBBBBDDOOOOOOOOO", "......OODBDDBBBBBBBBBBBBBBBBDDBBBBDBBBDDBBBBDDDBBBBBDOO.", ".......OODDDBBBBBDBBBBBBBBBBBBDDBBBDBBDDBDDDBBBBBBBDOO..", "........OODDBBBDDBBBBBBBBBBBBBBDDBBDDDDDDDDDBBBDDDDOO...", ".......OODDBBBDBBBBBBBBDBBBBBBBBDBBDDDDDDDDBBBBBDDOO....", ".....OOOBBBBBDBBBBBBBDDDDDDBBBBBDDDDOOODDDDBBBBBDOO.....", "...OOOBBBBBBBBBBBBBDBBBBBBDBBBBBDDDOBBBBODDBBBBBBDOO....", "...OOODDDBBBBBBBBDDBBOOOOOOOOOOOOOOOBBBBBODBBBBBBDDDO...", ".....OOOODDOOOOOOOOOOOWWSSSSSSSSSSPOOOOOOOOOOBBBBDBDOO..", ".......OODBDDDDDDDDDDOPSWSSOOSSSSSSODDDDDDDDDBDDDDDBDOO.", ".......OOBBDDDDDDDDDDOSSWSOPWOSWSPSODDDDDDDDDDDDDDODOOOO", "......OOBBBDDDDDDDDDDOSSSWOSSOWSSSSODDDDDDDDDBBBDDOOOOOO", ".....OOBBBDOOOOOOOOOOOPPPPPSSSPPPPPOOOOOOOOOODBBDDDO....", ".....OBBDDDBDODBBBBDBOOOOOOOOOOOOOOOSPOBBBOODODDDDDO....", "....OODDDDDBDO............................OODODDDDDOO...", "....ODDOOOBDDO............................OODODDDDDDO...", "...OOOOOODDDOO............................OODOODDODDO...", "...OO...ODDDOO............................OODDODDOODO...", ".......OODDOOO............................ODDDODDOOOOO..", ".......OODDOOO............................ODDDODBOO.OO..", ".......ODDOODO............................ODDDOODOO.....", ".......ODOOODO............................ODDDOODDO.....", ".......ODOOOOO............................OODDOOODO.....", "......OOO..ODO............................OODDOOODO.....", "......OO...ODO............................OODDO.OOO.....", "...........OO..............................ODDO..OO.....", "...........OO..............................ODDO.........", "...........OO..............................ODOO.........", "...........OO..............................ODO..........", "...........OO..............................ODO..........", "............................................OO..........", "............................................O...........", "............................................O..........."],
      },
    ],
    back: [
      {
        ox: 25,
        oy: 6,
        palette: AKATSUKI_HAIR_PALETTE,
        hairTintKeys: ['D', 'B', 'H'],
        rows: ["........................OO........OO..........", "...........OOO..........ODO......OOO..........", "...........OOOOOOO......ODOO...OOOO...........", "............ODDDDOOO....ODOO..OODDO...........", "............OODDDDBOOOOOODDOOOODDDO...........", ".............OODDBBBBOOODBBDOOBDDOO...........", ".......OOOOOOOODDDBBDDDDDBBDDBDDDOOOOOOOOOOO..", "..OOOOOOOOOOOOODDDDDDDBDBBBDBBBDOOOOOOOODDO...", "...OOODDDDDDDBBDDBDBBBBBBBBBBBBBDBDDDDDDOO....", ".....OODDDDDDBBBBBBBBBBBBBBBBBBBBBBDDDDOOO....", "......OODDDBBBBBBBBBBBBBBBBBBBBDBBBBDDOOO.....", "....OOOOODDBBBBBBBBDBBBBBBBBBBBDBBBBBBOOOO....", "...OOODDBBBBBBBBBBBBBBDBBBBBBBBBBBBBBBBBBOOO..", ".OOODDDDBBBBBBBDBBBBBBBDBBBBBBBBBBBBDDBBBDDOO.", "OOODDDDDDDDBBBDBBBBBBBBBBBBBBBBBBBBBDDDDDOOOOO", "..OOOOOODDDBBDDBBBBBDDBBBBBBBBBBBBDDDDDOOOO...", "....OOOODDDDDDDDBDBBDBBBBBBBBBBBBBDDDDDDOO....", "....OOBBBDDDDDDDBBBBBBBBBBBBBBBBBBDDDDDDDOO...", "....ODDBBBDDDDDDBBBBDDBBBBBBDBBBBBDDDDDDDOO...", "...OODBBDDDDDDDBBBBDODBBBBBBDDDDDDDDODDDDDOO..", "...ODDDDDODDBDOBBBBODOOBBBDDDODDDBBDOODDDDOO..", "..ODDDOOOOBBDOOBBBOODDOOBBBDOOOODBBBOOOOODDOO.", ".OODDOOOODBBOOOBDOODDDDOOBBDOODOODBBODOOOODOO.", ".ODDOOOOODDOOOODOOODDDDDOOBOOODDOODDOOOOOOOOOO", ".OOOOBOOOOOOOOOOOOODDDDDDOOOODDDOOOOOOOOBBBOOO", ".OBBBBOOOOOOOOOOOOODDDDDDOOOODDOOOOOOOOOBBBBO.", ".OBBBBOOOOOOOOOOOODDDDDDDDDOODDOOOOOOOOOBBBBO.", ".OBBBBOOOOOOOOOOOODDDDDOOOODDDDOOOOOOODOBBBBO.", ".OBBBBODOOOOOOOOOOOOOOOOOOOODOOOOOOOOODOOBBBO.", ".OBBBOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOBBBO.", ".OBBBODOOOOOOOOOOOOOOOOOOOOOOOOOOOOODOOOOOBBO.", ".OBBBOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOBOOOBBO.", ".OBBOOOBBOOOOOODOOOOOOOOOOOODOOOOOOOOOBBOOBBO.", ".....OBBBOOOOODDOOOOOODOOOOODOODDOOOOOBBO.....", ".....OBBBBOOOODDOOOOODDOOOOOOOOODOOOOBBBO.....", ".....OBBBBOOOODDOOOOODDDOOOOODOOOOOOOBBBO.....", ".......OBBBOODDDOOOOODDOOBOOOOOODOOOBBO.......", "........DDOOODDOOOOOODOOOOOOOOODDOOODD........", ".........DDDOODOOODDODOODDDDOOODOODDD.........", "..........DDOODOOODDDOODDDDDDOOOOODD..........", "...........DDOOOODDDDODDDDDDDDOOODD...........", ".............OOOOOOOOOOOOOOOOOOOO.............", "..............O..OOOOOOOOOOOO..O.............."],
      },
    ],
  },
  top: {
    skipSideOutline: true,
    sleeves: AKATSUKI_SLEEVES_SPEC,
    front: [
      {
        ox: 34,
        oy: 47,
        palette: AKATSUKI_CLOAK_PALETTE,
        rows: AKATSUKI_TOP_FRONT_ROWS,
      },
    ],
    back: [
      {
        ox: 34,
        oy: 47,
        palette: AKATSUKI_CLOAK_PALETTE,
        rows: AKATSUKI_TOP_BACK_ROWS,
      },
    ],
  },
  bottomUnder: {
    color: '#21222B',
    shadeColor: '#141419',
    extendToCalf: false,
  },
  bottomSkirt: {
    front: [
      {
        ox: 30,
        oy: 71,
        palette: AKATSUKI_CLOAK_PALETTE,
        rows: [
          ".....ODBBBSSBBBBRCCBBBBSSBBBDO......",
          ".....ODBBBHBBBBBRCCBBBBHBBBBDO......",
          "....OODBBBBBBBBBRCCBBBBBBBBBDOO.....",
          "....ODBBBOWWWOBBRCCBBBBBBBBBBDO.....",
          "....ODBOWRRRRWOBRCCBBBBBBBBBBDO.....",
          "...OODBOWRRRRRWOORBBBBOWWWOBBDOO....",
          "...ODBBOWWRRRWOBRCOCRBBWRRWOBBDO....",
          "...ODBSSBBOOOOBBRCSNNCRWRRRWOBDO....",
          "...ODBBHBBBBBBBBRCSNNORWRRRRWOBDO...",
          "..OODBBBBBBBBBBBRCSNNSORWWRWWOBDOO..",
          "..ODBBBOWWWOBBBBRCSNNNSROOOOOBBBDO..",
          "..ODBOWRRRRWOBBBRCNNNNNSRBBBBBBBDO..",
          "..ODBOWRRRRRWOBBRCSNNNNSRBBBSSBBDO..",
          "..ODBOWWRRRWWOBBRCNNNNNSRBBBHBBBDO..",
          "..ODBBBOOOOOOBBBRCSNNNNSRBBBBBBBDO..",
          "..ORRRRRRRRRRRRROSSSSSSORRRRRRRRRO..",
          "..OOOOOOOOOOOOOOO......OOOOOOOOOOO..",
        ],
      },
    ],
    back: [
      {
        ox: 30,
        oy: 71,
        palette: AKATSUKI_CLOAK_PALETTE,
        rows: [
          ".....ODBBBSSBBBBBBBBBBBSSBBBDO......",
          ".....ODBBBHBBBBBBBBBBBBHBBBBDO......",
          "....OODBBBBBBBBBBBBBBBBBBBBBDOO.....",
          "....ODBBBBBBBBBBBBBOWWWWWOBBBDO.....",
          "....ODBBBBBBBBBBBBOWRRRRRWOBBDO.....",
          "...OODBBBBOWWWOBBBOWRRRRRRWOBDOO....",
          "...ODBBBBOWRRRRWOBBOWWRRRRWOBBDO....",
          "...ODBSSBOWRRRRRWOBBBOOWWWOBBBDO....",
          "...ODBBHBOWWRRRWWOBBBBBBBBBBBBDO....",
          "..OODBBBBBOOOOOOOBBBBBBBSSBBBBDOO...",
          "..ODBBBBBBBBBBBBBBBBBBBBHBBBBBDO....",
          "..ODBBBSSBBBBBBBBBBBBBBBBBBBBBDO....",
          "..ODBBBHBBBBBBBBBBBBBBBBSSBBBBDO....",
          "..ODBBBBBBBBBBBBBBBBBBBBHBBBBBDO....",
          "..ODBBBBBBBBBBBBBBBBBBBBBBBBBBDO....",
          "..ORRRRRRRRRRRRRRRRRRRRRRRRRRRRO....",
          "..OOOOOOOOOOOOOOOOOOOOOOOOOOOOOO....",
        ],
      },
    ],
    frontSit: [
      {
        ox: 30,
        oy: 71,
        palette: AKATSUKI_CLOAK_PALETTE,
        rows: [
          ".....ODBBBSSBBBBRCCBBBBSSBBBDO......",
          "....OODBBOWWWOBBRCCBBBBBBBBBDOO.....",
          "....ODBOWRRRRWOBRCCBBBBOWWWOBDO.....",
          "...OODBOWRRRRRWOORCOCRBBWRRWOBDOO...",
          "...ODBBOWWRRRWOBRCSNNCRWRRRWOBBDO...",
          "..OODBSSBBOOOOBBRCSNNSORWWRWWOBDOO..",
          "..ODBBBOWWWOBBBBRCSNNNSROOOOOBBBDO..",
          "..ODBOWRRRRRWOBBRCNNNNNSRBBBSSBBDO..",
          "..ODBBBOOOOOOBBBRCSNNNNSRBBBHBBBDO..",
          "..ORRRRRRRRRRRRROSSSSSSORRRRRRRRRO..",
          "..OOOOOOOOOOOOOOO......OOOOOOOOOOO..",
        ],
      },
    ],
    backSit: [
      {
        ox: 30,
        oy: 71,
        palette: AKATSUKI_CLOAK_PALETTE,
        rows: [
          ".....ODBBBSSBBBBBBBBBBBSSBBBDO......",
          "....OODBBBBBBBBBBBBOWWWWWOBBDOO.....",
          "....ODBBBBOWWWOBBBOWRRRRRWOBBDO.....",
          "...OODBBBOWRRRRWOBOWRRRRRRWOBDOO....",
          "...ODBSSBOWRRRRRWOBOWWRRRRWOBBDO....",
          "..OODBBHBOWWRRRWWOBBBOOWWWOBBBDOO...",
          "..ODBBBBBBBOOOOOOOBBBBBBBSSBBBDO....",
          "..ODBBBSSBBBBBBBBBBBBBBBBHBBBBDO....",
          "..ODBBBHBBBBBBBBBBBBBBBBBBBBBBDO....",
          "..ORRRRRRRRRRRRRRRRRRRRRRRRRRRRO....",
          "..OOOOOOOOOOOOOOOOOOOOOOOOOOOOOO....",
        ],
      },
    ],
  },
  boots: {
    ops: [
      { kind: 'rect', dx: 0, dy: -10, w: 7, h: 5, color: '#F1F5F9', backColor: '#CBD5E1' },
      { kind: 'rect', dx: 0, dy: -8, w: 7, h: 1, color: '#CBD5E1', backColor: '#94A3B8' },
      { kind: 'rect', dx: 0, dy: -10, w: 1, h: 5, color: OUTLINE },
      { kind: 'rect', dx: 6, dy: -10, w: 1, h: 5, color: OUTLINE },
      { kind: 'rect', dx: 0, dy: -5, w: 7, h: 1, color: OUTLINE },
      { kind: 'rect', dx: -1, dy: -3, w: 9, h: 2, color: OUTLINE },
      { kind: 'rect', dx: 0, dy: -4, w: 7, h: 4, color: '#272936', backColor: '#1E202B' },
      { kind: 'rect', dx: 0, dy: -3, w: 7, h: 2, color: '#333747', backColor: '#252836' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#F7C9B0', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
  vfx: AKATSUKI_VFX_SPEC,
};

const AKATSUKI_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'akatsuki_female',
  setId: 'akatsuki_female',
  topId: 'akatsuki_female_top',
  bottomId: 'akatsuki_female_bottom',
  hairStyle: 'akatsuki_hair_female',
  fullSetCheck: { setId: 'akatsuki_female', hairStyle: 'akatsuki_hair_female' },
  hair: {
    front: [
      {
        ox: 23,
        oy: 3,
        palette: AKATSUKI_HAIR_PALETTE,
        hairTintKeys: ['D', 'B', 'H'],
        rows: ["..........OOOO.......................OOOO.........", "........OOBBBBOO..................OOOBBBBOO.......", "......OOBBBBBBBBOO...............OOBBBBBBBBOO.....", ".....OOBBHHBBBBBDO..............OODBBBBBHBBBOO....", ".....OBBBHBBBBDBDOO.....OOOOOOO.ODDBDBBBBBBBBOO...", "....OOBBBBBBBBDDOOOOOOOODBBDBBOOOOODDBBBBBBBBOO...", "....ODBBBBBBBDDOOOBBBBBBDBBBBBBBBBOODDBBBBBBBDOO..", "....ODDBBBBBDDOOBBBBBBBBBBBBBBBBBBBBOODBBBBBDDO...", "....ODDBBDDDDOBBBBBBBBBBBBBBBBBBBBBBBOOOOBBDDDO...", "....ODDDDDDOOBBBBBBBBBBBBBBBBBBBBBBBBBOOODBDDOO...", ".....ODDDDOOBBBBBBBBBBBBBBBBBBBBBBBBBBBOODDDDO....", "......OODOOBBHHBBBBBBBBOBBBBBBBBBBBBHHHBOOOOOO....", ".......OOOOBBHBHBBBBBBOOOBOOOBBBBDBBHHHBBOOO......", "......OCRODBBHBBBBBBBBOOOOOOOOBBHBDBHHBBBORCOO....", "....OCRCOOBBBBBBBHHBBOOOBBBOOOBBHBBBBBBBBBORROO...", "...ORROCODBBBBBBBOWWSSSSSSSSSSPOBBBDBBBBBBOBOCRO..", ".OORRQROOBBDDDDDDOPSWSSOOSSSSSSODDDDDDBBDBOORRRRO.", ".ORCQRROOBBDDDDDDOSSWSOPWOSWSPSODDDDDDBBDBBORRRROO", "OCRCRRROBBBDDDDDDOSSSWOSSOWSSSSODDDDDDBBDDBORRRRRO", "ORCROCOOBDBBBBOBBOPPPPPSSSPPPPPOOBBDDBBBODBOOOCCRO", ".OCCOOCOBDBBBBOBBBOOOOOOOOOOPPOOOBBODBBBDOBOOOORO.", ".OOODOCOBDBBBDOOBOOOOBBBBBBBOOOOOHHODBBBDOBOOBOOO.", "....OCOODDBBBDOOBOD............OOBBODDBBDOBOCO....", "....OCOBDOBBBOOOOO..............ODOOODBBDOBORO....", "...OCCODOOBBBOOOO...............ODOOODBBOOBOOCO...", "...OCOODOOBBBOOOO...............OOOOODBBOOBOORO...", "...OCOODOOBBBDO.O................O.OODBBOOOOORO...", "..OCCOOOOODBBOO....................OODBDOOOOOCCO..", "..OCO.OOOODDBOO....................OOBBDOOO..OCO..", "..OCO.OOODODBOO....................OOBOOOOO..OCO..", "..ORO.OCODDOBDO....................OOBOOOOC..ORO..", "..ORO.OCODOODDO....................ODDODOOC..OCOO.", ".ORRO.OCO.ODODO....................ODOOOOOC..ORRO.", ".ORCO.OCO.ODOOOO...................OOOOO.OC..ORRO.", ".OOO..OCO.ODDOOO...................OOODO.OC...OCO.", "......OCO.OODOOO..................OOOODO.OC.......", "......OCO.OOBO......................OODO.OC.......", ".....OCCOO.ODO......................ODBOOOCO......", ".....OCCOO.ODOO.....................OBO.ORRO......", ".....OCCO..OOOO.....................OBO.OOCO......", "...........OODO....................OODO..OOO......", "............OOO....................ODOO...........", "............OOOO...................OOO............", ".............OOO...................OOO............", "..............OO..................OOO.............", "...............OO.................OO.............."],
      },
    ],
    back: [
      {
        ox: 21,
        oy: 5,
        palette: AKATSUKI_HAIR_PALETTE,
        hairTintKeys: ['D', 'B', 'H'],
        rows: ["........OOOOOOO......................OOOOOOOO.........", ".....OOOOBBOOOOOO..................OOOOOOOOOOOOO......", "...OOOBBBBBBBDDDOOO..............OOOOBBBBBBBBBOOO.....", "..OOBBBBBBBBBBBBDOOO.OOOOOOOOOODOODDBBBBBBBBBBBBOOO...", ".OOBBBBBBBBBBBBDDDOOOOOOOOOOOOOOOODDBBBBBBBBBBBBBOOO..", "OOBBBBBBBBBBBBBBDDDDODBBBBBBBBDODDDBBBBBBBBBBBBBBBOO..", "OOBBBBBBBBBBBBBBBDDDOODBBBBBBDOODDBBBBBBBBBBBBBBDBDOO.", "OBBBBBBBBBBBBBBBBDDDOODBBBBBBDOODDBBBBBBBBBBBBBBDBBOO.", "OBBDDBBBBBBBBBBBBBDDOOBBBBBBBDOODDDBBBBBBBBBBBBBBDBOO.", "ODDDBBBBBBBBBBBBBDDDOODBBBBBDDOODDDBBBBBBBBBBBBDDDDOO.", "OODDDBBBBBBBBBDBDDDDODBBBBBBBDDOODDDBDDBBBBBBDDBDDDOO.", "OODDDDBBBDBBBBDDDDOOODBBBBBBBBDOOOODDDDDDBBBDDDDDDOOO.", ".OODDDDDBBDDDDOOOOOODDBBBBBBBBDDOOOOOODDDDDDDDOOOOOO..", "..OOODDDDDDOOOOOOOODBBBBBBBBBBBDDOOOOOOOOOOOOODOOO....", "....OOOODOOOOOOOODDBBBBBBBBBBBBBDDOOOOOOOOOOOOOOO.....", "......OOOOOOOOOOODBBBBBBBBBBBBBBBBOOOOOOOCROOOO.......", ".....OOCRRRCOODDDBBBBBBBBBBBBBBBBBBDODOOCRRRCOOO......", ".....ORRRRCOODDDBBBBBBBBBBBBBBBBBBBDDDDOCCRRRRCO......", "....ORRW.RRODDDDBBBBBBBBBBBBBBBBBBBBBBDOORRRQRRRO.....", "...OOOCRQRODDDBBBBBBBBBBBBBBBBBBBBBBBBDDOOCRRRROO.....", "..CCRCCCCCODDDBBBBBBBBBBBBBBBBBBBBBBBDDDDOCCCCORROO...", "COOCCQRROOODDDBBBBBBBBBBBBBBBBBBBBBBDDBDDOOOCRRRRROO..", "OCRCCRQRROODDDBBBBBBBBBBBBBBBBBBBBBBDBBDOOORRRQCRRRRO.", "OCCCWQRRRCODDDBBBBBBBBBBBBBBBBBBBBBBBBBDDOORRRRRRRRRO.", "OOCRCRROOOODDBBBBBBBBBBBBBBBBBBBBBBBBBBDDOOOOORRRRCOO.", "..OOOOCOOCODDBBBBBBBBBBBBBBBBBBBBBBBBBBBDOOCCOCCOOOO..", "...OCCCOOCODDDBBBBBBBBBBBBBBBBBBBBBBBBDBDOOCCOCCCO....", "...OCRCOOCODDDBBBBBBBDBBBBBBBBDBBBBBBDBBDOOCCOOCCO....", "...OOROOOCODDDDDBBBBBDDBBBBBBDDBBBBBBDBDDOOCCOOCCCO...", "...OORODOCODDDDDDBBBDDDDBBBBDDDBBBBDDBBDDOOCCOOORCO...", "..OOCRODOCOODDBDDDBBBDDDDBBDDDDDBBDDDBDDDOOCCOOOCCO...", "..OCCCODOROODDBDDDDBBDDDDDDDDDDBBDDDDDDDDOOCCOOCCCO...", "..OCCCOOOROOODDDDDDDDDDDDDDDDDDDDDDDDDDDDOOCCODOOCCO..", "..OCCO.OOROOODDDDDDDDDDDDDDDDDDDDDDDDDDDDDOCCOC.ORCO..", "..ORCO.OORODDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDORROC.ORRO..", "..ORRO.OORODDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDORROC.OCCO..", "..ORRO.OORODDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDORROC.OCCO..", "..ORRO.OORODDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDORROC.OCCO..", "..ORRO.OORO.DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDORROO.OCRO..", "..ORRO.OORO..DDDDDDDDDDDDDDDDDDDDDDDDDDDD.OCCOO.OCRO..", "..ORRO.OORO...DDDDDDDDDDDDDDDDDDDDDDDDDD..OCCOO.OCRO..", "..ORRO.OORO....OODDDDDDDDDDDDDDDDDDDDOO...OCCOO.OCROO.", "OORROO.OORO......OOOODDDDDDDDDDDDOOOO.....ORROO.OORROO", "OORRRO.OORO..........OOOOOOOOOOOO.........ORROO.ORRRRO", "OORRCO.OORO...............................ORROO.OCCCOO", "OOCCOO.OORO...............................ORROO..OCCOO", "..OO...OORO...............................ORROO...OO..", ".......OORO...............................ORROO.......", ".......OORO...............................OCROO.......", ".......OOCO................................OCO........", ".......OOOO..........................................."],
      },
    ],
  },
  top: {
    skipSideOutline: true,
    sleeves: AKATSUKI_SLEEVES_SPEC,
    front: [
      {
        ox: 34,
        oy: 47,
        palette: AKATSUKI_CLOAK_PALETTE,
        rows: AKATSUKI_TOP_FRONT_ROWS,
      },
    ],
    back: [
      {
        ox: 34,
        oy: 47,
        palette: AKATSUKI_CLOAK_PALETTE,
        rows: AKATSUKI_TOP_BACK_ROWS,
      },
    ],
  },
  bottomUnder: {
    color: '#21222B',
    shadeColor: '#141419',
    extendToCalf: false,
  },
  bottomSkirt: {
    front: [
      {
        ox: 31,
        oy: 71,
        palette: AKATSUKI_CLOAK_PALETTE,
        rows: [
          "....ODBBBSSBBBBRCCBBBBSSBBBDO.....",
          "....ODBBBHBBBBBRCCBBBBHBBBBDO.....",
          "...OODBBBBBBBBBRCCBBBBBBBBBDOO....",
          "...ODBBBOWWWOBBRCCBBBBOWWWOBDO....",
          "...ODBOWRRRRWOBRCOCRBBWRRWOBDO....",
          "..OODBOWRRRRRWORCSNNCRWRRRWOBDOO..",
          "..ODBBOWWRRRWWORCSNNSORWWRWWOBDO..",
          "..ODBBBOOOOOOOBRCSNNNSROOOOOOBDO..",
          "..ODBBBSSBBBBBBRCNNNNSRBBSSBBBDO..",
          "..ODBBBHBBBBBBBRCSNNNSRBBHBBBBDO..",
          "..ORRRRRRRRRRRROSSSSSSORRRRRRRRO..",
          "..OOOOOOOOOOOOOO......OOOOOOOOOO..",
        ],
      },
    ],
    back: [
      {
        ox: 31,
        oy: 71,
        palette: AKATSUKI_CLOAK_PALETTE,
        rows: [
          "....ODBBBSSBBBBBBBBBBBSSBBBDO.....",
          "....ODBBBHBBBBBBBBBBBBHBBBBDO.....",
          "...OODBBBBBBBBBBBBOWWWWOBBBDOO....",
          "...ODBBBBOWWWOBBBOWRRRRWOBBBDO....",
          "..OODBBBOWRRRRWOBOWRRRRRWOBBDOO...",
          "..ODBBBOWRRRRRRWOBOWWRRRWOBBBDO...",
          "..ODBSSOWWRRRRWWOBBBOOWWOBBBBDO...",
          "..ODBBHBBOOOOOOOBBBBBBBSSBBBBDO...",
          "..ODBBBBBBBBBBBBBBBBBBBHBBBBBDO...",
          "..ODBBBBBBBBBBBBBBBBBBBBBBBBBDO...",
          "..ORRRRRRRRRRRRRRRRRRRRRRRRRRRO...",
          "..OOOOOOOOOOOOOOOOOOOOOOOOOOOOO...",
        ],
      },
    ],
    frontSit: [
      {
        ox: 31,
        oy: 71,
        palette: AKATSUKI_CLOAK_PALETTE,
        rows: [
          "....ODBBBSSBBBBRCCBBBBSSBBBDO.....",
          "...OODBBOWWWOBBRCCBBBBOWWWOBDOO...",
          "...ODBOWRRRRWOBRCOCRBBWRRWOBBDO...",
          "..OODBOWRRRRRWORCSNNCRWRRRWOBDOO..",
          "..ODBBOWWRRRWWORCSNNSORWWRWWOBDO..",
          "..ODBBBOOOOOOOBRCSNNNSROOOOOOBDO..",
          "..ODBBBSSBBBBBBRCNNNNSRBBSSBBBDO..",
          "..ORRRRRRRRRRRROSSSSSSORRRRRRRRO..",
          "..OOOOOOOOOOOOOO......OOOOOOOOOO..",
        ],
      },
    ],
    backSit: [
      {
        ox: 31,
        oy: 71,
        palette: AKATSUKI_CLOAK_PALETTE,
        rows: [
          "....ODBBBSSBBBBBBBBBBBSSBBBDO.....",
          "...OODBBBBBBBBBBBBOWWWWOBBBDOO....",
          "..OODBBBBOWWWOBBBOWRRRRWOBBBDOO...",
          "..ODBBBOWRRRRWOBBOWRRRRRWOBBBDO...",
          "..ODBSSOWRRRRRRWOBOWWRRRWOBBBDO...",
          "..ODBBHBOWWRRRRWWOBBBOOWWOBBBDO...",
          "..ODBBBBBOOOOOOOBBBBBBBBBBBBBDO...",
          "..ORRRRRRRRRRRRRRRRRRRRRRRRRRRO...",
          "..OOOOOOOOOOOOOOOOOOOOOOOOOOOOO...",
        ],
      },
    ],
  },
  boots: {
    ops: [
      { kind: 'rect', dx: 0, dy: -12, w: 7, h: 7, color: '#F8FAFC', backColor: '#CBD5E1' },
      { kind: 'rect', dx: 0, dy: -12, w: 7, h: 1, color: OUTLINE },
      { kind: 'rect', dx: 0, dy: -10, w: 7, h: 1, color: '#CBD5E1', backColor: '#94A3B8' },
      { kind: 'rect', dx: 0, dy: -8, w: 7, h: 1, color: '#CBD5E1', backColor: '#94A3B8' },
      { kind: 'rect', dx: 0, dy: -12, w: 1, h: 7, color: OUTLINE },
      { kind: 'rect', dx: 6, dy: -12, w: 1, h: 7, color: OUTLINE },
      { kind: 'rect', dx: 0, dy: -5, w: 7, h: 1, color: OUTLINE },
      { kind: 'rect', dx: -1, dy: -3, w: 9, h: 2, color: OUTLINE },
      { kind: 'rect', dx: 0, dy: -4, w: 7, h: 4, color: '#272936', backColor: '#1E202B' },
      { kind: 'rect', dx: 0, dy: -3, w: 7, h: 2, color: '#333747', backColor: '#252836' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#F7C9B0', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
  vfx: AKATSUKI_VFX_SPEC,
};

const NINJA_FEMALE_HAIR_DEF: UnifiedOutfitDefinition = {
  id: 'ninja_female_hair',
  hairStyle: 'ninja_female_hair',
  hair: {
    frontBehind: [
      {
        ox: 25,
        oy: 28,
        palette: AKATSUKI_HAIR_PALETTE,
        hairTintKeys: ['D', 'B', 'H'],
        rows: [".OBBOBBDBBBBBBBBBDBBBBBDBBBBDDBBBBBBBBDBOOBBO.",".OBBOBBDBBBBBBBBBDDBBBDDBBBBDDBBBBBBBBDBOOBBO.",".OBBOBBDBBBBBBBBBDDDBBDDBBBDDBBBBBBBBBDDBOBBO.",".OBBOBDDBBBBBBBBBDDDDBDDBBDDDBBBBBBBBBDDBOOBO.",".OBOOBDDBBBBBBBBBDDDDBDDOODODBBBBBBBBBDDBOOBO.",".OBOOBDDBBBBBBBBBDDOOBBBBOODDBBBBBBBBBDDBOOBO.",".OBOBBODBBBBBBBBBDDOBBBBBBODDBBBBBBBBBBODBOBO.",".OOODDOBBBBBBBBBBDDOOOOOOOODDBBBBBBBBBBODDOOO.",".OOODDOBBBBBBDBBBDDDDDOODDODDBBBDBBBBBBDDDOOO.",".OOBDODBBDBBBDBBBDODBBDDDDDODBBBDBBBBBBBODDOO.",".OODDODBBDBBBDBBBDOBBDDBDBBDODBBDBBBBBBBOODOO.",".ODDOOBBBDBBBDBBDOBBBDBBDDBDODBBDDBBBDBBOODDO.",".ODOOOBBBDBBBDBDDDBBDDBBDDBBODDBDDBBBDBBOOODOO","OODO.OBBDDBBBDBDDBBBDDBBBODBBODBDDBBBDBBOOOODO","ODO..OBBDDBBDDDDDBBDDDBBBDODBBODDDBBBDDDBOOODO","OOO..OBBDBBBDDDDBBDODBBBBDDODBODDDDBBDDDDOOODO","OOO.OBBBDBBBDDDOBDDDDBBBBDDODDDDDDDBBDDDDOOOOO","OOO.OBBDDBBBDDDDDODDDBBBBBDDODDODDDBBDDDDDOOO.","OOO.OBBDDBBBDDDDODDDBBBBBBDDDDDDDDDBBBODDDOOO.",".OOOOBBOOBBBDDDODDDDBBBBBBDDDDDDDDDBBBODDDOO..","..OODBDOBBBDDDDDDDDDBBBBBBDDODDODDDBBDODDBO...","...OBBDOBBBDDDDBDDODDBBBBBDDODDDDDDBBBOODBO...","...OBDDOBBBDODBDDOODDBBBBBDDODDDDDOBBBOODDO...","..OOBBDODBBDODDDDOODDBBBBDDDOODDDDODBBOOODOO..","..ODBDOODBDDODDDDOODDDBBBDDDOODDDDODDBOOODOO..","..OBBOOODBBDODDDDOODDDBBBDDDOODBDDODDBOOOOOO..","..ODDOOODDDOOODDDOOODDBBDDDOOODDDOODDDOO.OOO..","..OODO.ODDDOOODDDO.ODDDBDDDO.ODDDOODDDO..OOO..","...OOO.OODOOOODDDO.OOODDDDO..ODDOOODDOO..OO...","...OOO..ODDO.OODOO..ODDDDOO..OOOOOOODO...O....",".....O..OODO..OOOO...ODDDO...OOOO.OOOO........",".........OOOO..OOO....OOO....OOO..OOO.........","..........OOO.........OO..........OO.........."],
      },
    ],
    front: [
      {
        ox: 24,
        oy: 8,
        palette: AKATSUKI_HAIR_PALETTE,
        hairTintKeys: ['D', 'B', 'H'],
        rows: ["...................OOOOOOOOOOO..................","................OOOOBBBBBBBBBOOOO...............","..............OOOBBBBBBBBBBBBBBBOOOO............","............OOBBBBBBBBBBBBBBBBBBBBBOO...........","...........OOBBBBBBBBBBBBBBBBBBBBBBBOOO.........","..........OBBBBBBBBBBBBBBBBBBBBBBBBBBBOO........",".........OBBBBBBBBBBBBBBBBBBBBBBBBBBBBBOO.......","........OOBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDOO......",".......OOBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDBO......","......OOBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBO.....","......OBBBBBBBDBBBBBBBBBBBBBBBBBBDBBBBBBBBOO....",".....OOBBBBBBBBBBBBBBBBBBBBBBBBBBBDBBBBBBBBO....","....OOBBBHHBDBBBBBODBBBBBBBBDOBBBBDDBBBBBBBOO...","....OOBBBBBBDBBBBOOOOOOOOOOOOOOOBBBDBBBBBBBOO...","....OBBOOOOOOOOOOOWWSSSSSSSSSSPOOOOOOOOOODBDOO..","...OOBBDDDDDDDDDDOPSWSSOOSSSSSSODDDDDDDDDDDDOO..","...OBBBDDDDDDDDDDOSSWSOPWOSWSPSODDDDDDDDDDDDDO..","..OOBDBDDDDDDDDDDOSSSWOSSOWSSSSODDDDDDDDDBDDDOO.","..OOBDBOOOOOOOOOOOPPPPPSSSPPPPPOOOOOOOOOOBBDDOO.","..OBDDBBBBDDBBBOPOOOOOOOOOOOOOOOBBDOBDDBDBBDDDO.",".OODOBBBBO............................ODDDDDDDOO",".OODOBBBBO............................OBBDDDOBOO","OODOOBBBBO............................OBBBDDODBO","OODOOBDBBO............................OBBBDDOODO","OOOOOBDBBO............................ODBDDOOODO",".OOOOBDBBO............................ODDDDODOOO",".OOOODDDBO............................ODDDDOOOO.","..OOODDDBO............................ODDDDOODO.","..OOODDDBO............................ODDDDOOO..","..OOODDDDO............................ODDDDOOO..","..OOODODDO............................ODDDDOOO..","..OBODODO..............................ODDDOCO..",".OCDODDOO..............................ODODOOCO.","OOCOODDOO..............................OODDOOCOO","OCCOODDOO..............................OODDOOCCO",".OO.ODDOO..............................OODDOOOO.","....ODDO................................ODDOO...","....ODDO................................ODDOO...","....ODDO................................ODDOO...","....ODDO................................OODOO...","....OODO................................ODDOO...","....OODO................................ODDOO...","....OODO................................OODOO...",".....ODO................................OODOO...",".....OOO................................OODO....","......OO................................OOOO....",".......O.................................OO.....","........................................OO......"],
      },
    ],
    back: [
      {
        ox: 25,
        oy: 7,
        palette: AKATSUKI_HAIR_PALETTE,
        hairTintKeys: ['D', 'B', 'H'],
        rows: ["..................OOOOOOOOOO..................","...............OOOODDBBBBBBOOOO...............",".............OOOBBBBBBBBBBBBBBOOO.............","...........OOOBBBBBBBBBBBBBBBBBBOO............","..........OOBBBBBBBBBBBBBBBBBBBBBBOO..........",".........OOBBBBBBBBBBBBBBBBBBBBBBBBOO.........","........OOBBBBBBBBBBBBBBBBBBBBBBBBBBOO........","........OBBBBBBBBBBBBBBBBBBBBBBBBBBBDO........",".......ODBBBBBBBBBBBBBBBBBBBBBBBBBBBBOO.......","......OOBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBOO......","....OBOBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBOOBO....","....OBOBBBBBBBBBBBHBBBBBBBBBBBBBBBBBBBOOBO....","....OOOBBBBBBBHHBBBBBBBBBBBHBBBBBBBBBBDOOO....","....OODBBBBBBBHBBBBBBBBBBBBBBDBBBBBBBBBOOO....","....OODBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBOOO....","....OOBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBOOO....","....OOBBBBBBBBBBBBBBBBBBBBBBBDBBBBBBBBBOOO....","....OOBBBBBBBBBBBBBBBBBDBBBBBDBBBBBBBBBOOO....","....OOBDBBBBBBBBBDBBBBBDBBBBBDBBBBBBBBBBOO....","....OOBDBBBBBBBBBDBBBBBDBBBBDDBBBBBBBBBBOO....","....OOBDBBBBBBBBBDBBBBBDBBBBDDBBBBBBBBDBOO....",".OBBOBBDBBBBBBBBBDBBBBBDBBBBDDBBBBBBBBDBOOBBO.",".OBBOBBDBBBBBBBBBDDBBBDDBBBBDDBBBBBBBBDBOOBBO.",".OBBOBBDBBBBBBBBBDDDBBDDBBBDDBBBBBBBBBDDBOBBO.",".OBBOBDDBBBBBBBBBDDDDBDDBBDDDBBBBBBBBBDDBOOBO.",".OBOOBDDBBBBBBBBBDDDDBDDOODODBBBBBBBBBDDBOOBO.",".OBOOBDDBBBBBBBBBDDOORRRROODDBBBBBBBBBDDBOOBO.",".OBOBBODBBBBBBBBBDDOCRRRCBODDBBBBBBBBBBODBOBO.",".OOODDOBBBBBBBBBBDDOOOOOOOODDBBBBBBBBBBODDOOO.",".OOODDOBBBBBBDBBBDDDDDOODDODDBBBDBBBBBBDDDOOO.",".OOBDODBBDBBBDBBBDODBBDDDDDODBBBDBBBBBBBODDOO.",".OODDODBBDBBBDBBBDOBBDDBDBBDODBBDBBBBBBBOODOO.",".ODDOOBBBDBBBDBBDOBBBDBBDDBDODBBDDBBBDBBOODDO.",".ODOOOBBBDBBBDBDDDBBDDBBDDBBODDBDDBBBDBBOOODOO","OODO.OBBDDBBBDBDDBBBDDBBBODBBODBDDBBBDBBOOOODO","ODO..OBBDDBBDDDDDBBDDDBBBDODBBODDDBBBDDDBOOODO","OOO..OBBDBBBDDDDBBDODBBBBDDODBODDDDBBDDDDOOODO","OOO.OBBBDBBBDDDOBDDDDBBBBDDODDDDDDDBBDDDDOOOOO","OOO.OBBDDBBBDDDDDODDDBBBBBDDODDODDDBBDDDDDOOO.","OOO.OBBDDBBBDDDDODDDBBBBBBDDDDDDDDDBBBODDDOOO.",".OOOOBBOOBBBDDDODDDDBBBBBBDDDDDDDDDBBBODDDOO..","..OODBDOBBBDDDDDDDDDBBBBBBDDODDODDDBBDODDBO...","...OBBDOBBBDDDDBDDODDBBBBBDDODDDDDDBBBOODBO...","...OBDDOBBBDODBDDOODDBBBBBDDODDDDDOBBBOODDO...","..OOBBDODBBDODDDDOODDBBBBDDDOODDDDODBBOOODOO..","..ODBDOODBDDODDDDOODDDBBBDDDOODDDDODDBOOODOO..","..OBBOOODBBDODDDDOODDDBBBDDDOODBDDODDBOOOOOO..","..ODDOOODDDOOODDDOOODDBBDDDOOODDDOODDDOO.OOO..","..OODO.ODDDOOODDDO.ODDDBDDDO.ODDDOODDDO..OOO..","...OOO.OODOOOODDDO.OOODDDDO..ODDOOODDOO..OO...","...OOO..ODDO.OODOO..ODDDDOO..OOOOOOODO...O....",".....O..OODO..OOOO...ODDDO...OOOO.OOOO........",".........OOOO..OOO....OOO....OOO..OOO.........","..........OOO.........OO..........OO.........."],
      },
    ],
  },
};

const NINJA_BUN_HAIR_DEF: UnifiedOutfitDefinition = {
  id: 'ninja_bun_hair',
  hairStyle: 'ninja_bun_hair',
  hair: {
    front: [
      {
        ox: 25,
        oy: 1,
        palette: AKATSUKI_HAIR_PALETTE,
        hairTintKeys: ['D', 'B', 'H'],
        rows: ["...........................OOOOOOOO.............", ".........................OOODDDDDDOOOO..........", ".......................OOOBBDDDBBBBDDOO.........", "......................OOBBBDBBBBBBBBDDOO........", ".....................OOBBDDDBBBBBBBBDDDO........", "....................OODBBDDBBBBDDDDDDDDOO.......", "...................OODDBDDBBDDODBBBDDDDDO.......", "..................OODOOODBBDDDDDBBBBBDDDOO......", "..................OOCRRRCOOODDDODDBBBBBDOO......", "..................OCCCRCCCOOOOOOOODBBBBDDOO.....", "................OOOOOOOOOCBBOOODDDOOBBBDDOO.....", ".............OOOODBBBDDDDOOOODDDDDDODBBBDDOO....", "...........OOODDDDDBBBDDDDBBBOOODDDDODBDDDDO....", ".........OOOBBBBDDDDBDDBBBBBBBBOOODDDODDDDDOO...", "........OOBBBBBBBDDDDDBBBBBBBBBBOOODDDDBBDDDO...", ".......OBBBBBBBBBBDDDBBBBBBBBBBBBBOODDDBBDDOO...", "......OBBBBBBBBBBBBBBBBBBBBBBBBBBBDOODDBBDDDO...", ".....OBBBBBBBBBBOBBBBBBOBBBBBBBBBBBDOODDBDDDO...", "....OOBBBBBBBBBOOOBBBOOOOBBBBBBBBBBBOOODBDDDOO..", "....OBBBBBBBBBOOOOOBOOOOOBBBBBBBBBBBBOODBBDDDO..", "...OOBBBBDBBBOOOOOOOOOOOOOOOOOOBBBBBBOODBBDODOO.", "...OBBOOOOOOOOOOOWWSSSSSSSSSSPOOOOOOOOOODBBODDO.", "..OOBBDDDDDDDDDDOPSWSSOOSSSSSSODDDDDDDDDDBBOODOO", "..ODBBDDDDDDDDDDOSSWSOPWOSWSPSODDDDDDDDDDBBOODDO", ".OOBBBDDDDDDDDDDOSSSWOSSOWSSSSODDDDDDDDDDBBOODDO", ".OOBBBOOOOOOOOOOOPPPPPSSSPPPPPOOOOOOOOOODDDOOODO", ".OOBBBBDBBOOSSSWOOOOOOOOOOOOOOODBBBBDDDODDDOOOOO", ".OBBDBBDO............................ODODDDO.OOO", ".OBDDBBDO............................ODODDDO.OOO", "OODDDBBOO............................ODOODDO.OO.", "OODOBBBOO............................ODOODDO.OO.", "ODDDDBBOO............................ODOODDO....", "ODDODBBOO............................ODOODOO....", "ODDODDBOO............................OOOODDO....", "ODOODDBOO............................OOOOODO....", "ODOODDDDO............................OOODOOO....", "ODOOODDDO............................OOODOOOO...", "OOOOODDBO............................OOODOOOO...", "OOOOOODO..............................OOOOO.....", ".OO.OODO..............................OOOOO.....", ".OO.OOOO..............................OOOOO.....", ".OO..OOO..............................OOOO......", "..O..OOO..............................OOOO......", ".....OO................................OOO......", ".....OO................................OO.......", ".....OO................................O........", ".....OO................................O........", "......O.........................................", "......O........................................."],
      },
    ],
    back: [
      {
        ox: 25,
        oy: 3,
        palette: AKATSUKI_HAIR_PALETTE,
        hairTintKeys: ['D', 'B', 'H'],
        rows: ["..................OOOOOOOOO...................", "..............OOOOODDDOOOOOOOO................", "............OODDDODDDBDDOODDDOOO..............", "..........OOOBBDDDODDBBBDODDBBDOOO............", ".........OOBBBBBDDDODBBBBDDDDBBBDOO...........", "........OOBBBBBBDDDODBBBBBDDDBBBDDOO..........", ".......OODBBBBBBDDDDDBBBBBDDDBBDDDDO..........", ".......OODBBBBBBDDDDDBBBBBBDDBBBBDDOO.........", "......OODDBBBBBDDDBDDBBBBBBDDDBBBBBDOO........", "......OODBBBBBBDDBBBDBBBBBBBDDBBBBBBOO........", ".....OOODBBBBBBDDBBBDBBBBBBBDDBBBBBBOO........", ".....OODDBBBBBBDDBBBBBBBBBBBDDBBBBBBDOO.......", "....OOOODBBBBBBDBBBBBBBBBBBBDDBBBBBBBOOO......", "....OOOOBBBBBBBDBBBBBBBBBBBBDDBBBBBBBOOOO.....", "...OODOOBBBBBBDDBBBBBBBBBBBBBBDBBBBBBOODOO....", "...OODOOBBBBBBDDBBBBBBBBBBBBBBBBBBBBBOODOOO...", "...OODOOBBBBBBDBBBBBBBBBBBBBBDBBBBBBDOODDOO...", "...ODDOOBBBBBDDBBBBBBBBBBBBBBDBBBBBBDODDDDO...", "...ODDOOBBBBBDDBBBBBBBBBBBBBBDBBBBBBDODDDDOO..", "...ODDOODBBBBDDBBBBBBBBBBBBBBDBBBBBBDODDODOO..", "..ODDDOODBBBBDDBBBBBBBBBBBBBBDDBBBBBDODDODOO..", "..ODDDDODBBBBDDBBBBBBBBBBBBBBDDBBBBBDODDOODOO.", "..ODDDDODBBBBDDBBBBBBBBBBBBBDDDBBBBDOODDOODOO.", ".OODODDOOBBBDDDBBBBBBBBBBBBBDDDBBBBDODDDOODDO.", ".OODODDOOBBBDDDBBBBBBBBBBBBBDDDBBBBDODDDOOODO.", ".ODOOBBDOBBBDDDDBBBBBBBBBBBBDDDBBBBDODDDOOOOOO", "OOOOODDDODDBDDDDDBBBBBBBBBBBDDDBBBDOODDDOOOOOO", "OOOOOODDOODBDDDDDBBBBBBBBBBDODBBBBDODDDDOOBOOO", "OOOBOODDOODBDDDDDBBBBBBBBBBDODDBBDOODDDDOOBOOO", "OOOBOODDDOODBDODDBBBBBBBBBBDOODBDDODDDDDOOBOOO", "OOOBOODDDOODBDODDDBBBBBBBBDDODDDDDODDDDDOOBOOO", "OOOBOODDDDODDDOODDBBBBBBBBDDODDDDODDDDDOOOBOO.", "OOOBOODDDDOODDDODDBBBBBBBDDOODDDOODDDDOOOOBOO.", ".OOBOOODDDDODDDOODDBBBBBBDDODDDDODDDDDOOOOBOO.", ".OOBOOODDDDDODDOODDBBBBBBDDODDOODDDODDDOOBBOO.", ".OBBBOODDDDDDODOODDDDBBBDDOODOODDDODDDDOOBBBO.", ".....OODDDDDDOODODDDBBBBDDODOODDDDODDODOO.....", ".....OODODDDDDOOOODDBBBDDDOOODDDDOODDODOO.....", ".....ODDODDOODDDDOODDBBDDOODDDDDOODDDOOOOO....", ".....ODOOODDOODDDOODDBBDDODDDDDDOODDDOOOOO....", ".....ODOOODDOODDDDOODDBDODDDDDDDOOODOOOOOO....", ".....OOOOODDOOODDDDODDDDODDDDDDOOOOOOOOOOO....", ".....OOOOODDOOOODDDDODDDDDDDDOOOOOOOOOOOOO....", "......OOOODDOOOOODDDDDDDDDDDOOOOOOOOO.OOOO....", ".......OOODDOOOOODDDDDDDDDDOOOOOOOOOO..OOO....", "........OOOOOO.OOODDDDDDDDDOOOO..OOO...OO.....", ".........OOOOO..OOODDDODDDOOOO...OOO...O......", "..........OOOO...OOODDODDDOOO....OO...........", "...........OOO....OOODDDDDOO....OOO...........", "............OO.....OODDDDOO.....OO............", ".............O......OOOOOOO.....O.............", ".....................OOOOO....................", ".....................OOOO.....................", "......................OO......................"],
      },
    ],
  },
};

// Fixed signature silver/charcoal palette (no hairTintKeys -> cannot change color)
const KAKASHI_HAIR_DEF: UnifiedOutfitDefinition = {
  id: 'kakashi_hair',
  hairStyle: 'kakashi_hair',
  hair: {
    front: [
      {
        ox: 23,
        oy: 1,
        palette: KAKASHI_HAIR_PALETTE,
        rows: ["..................O.............OOOOOOO...........", "................OOOO........OOOOLLLMGO............", "...............OOLOO.....OOOLLLLLLMMOO............", "..............OOLLLOG.OOOOLLLLLLMMMOO.............", ".......O......OLLLMOGOOLLLLLLLLMMMKOOOOOOOOOOO....", ".......OKO...OOLLLLOOLWLLLLLLLMMMMMWWLLLLLLLOO....", ".......OMOO..OLLLLLLLLLLLLLLLLMLLLLLLLLLLLLOO.....", ".......OLLOOOOLLLLLLLLLLLLLLLLLLLLLLLLLLMMOO......", ".......OLLLLOLLLLLLLLLLLLLLLLLLLLLLLLLLMMOG.......", "..OO...OLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLMMOOGO......", "..OOOOOOLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLWWWWWOOO....", "...OLLLLMLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLWWWLLLOOO..", "...OOLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLMOO", "....OLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLMMLLMOOO", ".....OMLLLLLLLLLLLLLLLLLLLLLLLLLLLLWLLLLMMMMMOO...", "...OOOMLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLMMOOOO....", "..OOLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLWLMOO.....", "OOMLLLLLLLMMMLMMLLMLLLLMLWWLLLLLLLLLLLLWLLLLOO....", "OOOOOMMMMMMMMMMMMMMMLMMMLLWLLLLLLLLLLLLLLLLLLOO...", "....OOMMMMMMMMMMMMMMMMMMMMMLLLLLLLLLLLLMMMMLLMOO..", ".....OMMMMLLMMMMMMMMMMMMMMMMLLLLLLMLLLLLMMMMMMMO..", "....OOMOOOOOOOOOOOOOOMMMMMMMMLLLLLMMLWLLMMMMMMMMO.", "....OMMNNNNNNNNNNNNOOOOOOOMMMMLLLLLMMMLLMMOOOOOOO.", "...OOMOKKKKKKKKKKKKNNOWWLOOOOLLLLLLLLLLLLLLK......", "...OOOOKKKKKKKKKKKKKKNOGLLLLLOOOLLLLLLLLLLLO......", "...OO.OKKKKKKKKKKKKKKKOLLWLLOLLLOLLLLLLLLLLOO.....", "......OKKKKKKKKKKKKKKKKOGWLOGOLLGOOOOOOOOOOMO.....", "......OOOOOOOOOOOOKKKKKKOGGGGWOLLLONNNNNNNOMO.....", "......O...........OKKKKKKOOOOLLLWLGOKKKKKKOMO.....", "......O............OOKKKKKKKKOOOGGGOKKKKKKOKO.....", "......O..............OKKKKKKKKKKOOOOKKKKKKOOO.....", "......................OKKKKKKKKKKKKKKKKKKKO.O.....", ".......................OOKKKKKKKKKKKKKKKKKO.......", ".........................OKKKKKKKKKKKKKKKKO.......", "..........................OKKKKKKKKKKKKKKKO.......", "...........................OOKKKKKKKKKKKKKO.......", ".............................OKKKKKKKKKKKKO.......", ".......OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO.......", ".......OKNBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBNKO.......", ".......OKNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNKO.......", ".......OKNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNKO.......", ".......OKNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNKO.......", ".......OKNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNKO.......", "........OKNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNKO........", ".........OKNNNNNNNNNNNNNNNNNNNNNNNNNNNNKO.........", "...........OKKKKKKKKKKKKKKKKKKKKKKKKKKO...........", ".............OKKKKKKKKKKKKKKKKKKKKKKO.............", ".................OOOOOOOOOOOOOOOO................."],
      },
    ],
    back: [
      {
        ox: 25,
        oy: 2,
        palette: KAKASHI_HAIR_PALETTE,
        rows: [".......................OOOO...................", "....................OOOOMMO...................", "................OOOOOLLMMOO.......OO..........", "..............OOOWLLLLLMOO.....OOOOOO.........", "............OOOLLLLLLLMMOGOOOOOOLMMO..........", "...........OOLLLLLLLLMMLOLLLLLLLLMOK..........", ".........OOLLLLLLLLLLMLLLLLLLLLLMMOOKOOO......", "........OOLLLLLLLLLLLLLLLLLLLLLMMLLLLMOO......", "........OWLLLLLLLLLLLLLLLLLLLLMLLLLLMOO.......", "...OOOOOWLLLLLLLLLLLLLLLLLLLLLLLLLLMMOOOOOOO..", "....KLOOLLLLLLLLLLLLLLLLLLLLLLLLLLLLLWLLLLLOO.", "....OLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLOO..", "....OLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLMMOO...", "....KKLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLMMMOO....", "....OOMLLLLLLLLLLLLLLLLLLLLLLLLLLLLMMMMOKO....", "..OOLLWWLLLLLLLLLLLLLLLLLLLLLLLLMMMMMMMMMOO...", ".OOLLLMLLLLLLLLLLLLLLLLLLLLLLLLLLMMMMMMMMMOO..", "OOOOMMMLLLLLLLLLLLLLLLLLLLLMLLLLLLMMMMMMMMMOOO", "...GOLLWLLLLLLLLLLLLLLLLLLWMMMLLLLMMMMMMOOOO..", "...OOLLLLLLLLMLLLLLLLLLLLLLMMMMMLLLMMMMMOO....", "...OLLLMMLLLLMMLLLLMLLLLLLLMMMMMMMMMMMMMMO....", "..OOLLMMMWWWLMMLWWLMMMWLLLLMMMMMMMMMMMMMMOO...", "..OLMMMMMWWWMMMMLLLMMMMLLLLOOMMMMMMMMMMMMMO...", "..OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO..", ".OONNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNOO..", ".OOKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKMO..", ".OOKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKGOO.", ".OMOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO.", ".OMMMOOOKOMOKKKKKKKKKKKOOOOOKKKOOKOOOOOMMMMOO.", ".OMMMOOOKKOKKKKKKKKKKKKKOOOKKKKOOOOOOOOMMMMMO.", ".OMMMKOOKOOOKKKKKKKKKKKOOOOKKKKOOOOOOOOMMMMMO.", ".OMMOOMOMMMMMMMMMMMMMMMMMMOOOKOOOOKOOOOMMMMMO.", ".OMMOOMOOMMMMMMMMMMMMMMMMMMOOOOOKKKKKOOOMMMMO.", ".OMMMOMOOMMMLLMMMMMMMMMMMMOKOOOOOOKKKOKOMMMMO.", ".OMMMOOOMMMMLLLMMMMMMMMMMMOOOOOOOOOKKOOOMMMMO.", ".OMMMKOOMMMMLLMMMMMLMMMMMMOKOOKOMMMOOOOMMMMMO.", ".OMMMMOOOOOMLMMMMMMMMMMMMOKKOOOOMMMGOOMMMMMMO.", ".....OOOOKOMMMMMMMMMMMMMMOKKOOOOMMMOMOMMO.....", ".....OOOMMOMMMMMMMMMMMMMOOKKOOKOOMOOOOMMO.....", ".....OMMMMOMMOMMMMMMMMMMOKKKOOKOOMOMOOMMO.....", ".......OMMOMOKOMMOMMMMOLOKKKOOOOOOOMMMO.......", "........OKOOOOOOMOMMMOOOOKKOOOOKKOOOKO........", ".........OOOKKKKOOOMMOKOOOOOOOOKKOOKO.........", "..........OKKKKKKOOMOKKKOOKOOOOOOOOO..........", "...........OOKKKKKOOKKKKOOKOOKOOOOOO..........", ".............OOOOKKKKKKKKKKKKOOOOOOO..........", ".................OOOOOOOOOOOO................."],
      },
    ],
  },
};

const LEAF_HEADBAND_DEF: UnifiedHeadwearDefinition = {
  id: 'leaf_headband',
  pass: 'overHair',
  front: [
    {
      ox: 29,
      oy: 19,
      palette: LEAF_HEADBAND_PALETTE,
      rows: ["............OOOOOOOOOOOOOOO...........","..OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO..","OBBBBBBBBBBBOWWSSSSSSSSSSPOBBBBBBBBBBO",".ODDDDDDDDDDOPSWSSOOSSSSSSODDDDDDDDD..","OODDDDDDDDDDOSSWSOPWOSWSPSODDDDDDDDDO.","OODDDDDDDDDDOSSSWOSSOWSSSSODDDDDDDDDO.","OODDDDDDDDDDOPPPPPSSSPPPPPODDDDDDDDDOO","OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO","............OOOOOOOOOOOOOOO..........."],
    },
  ],
  back: [
    {
      ox: 29,
      oy: 20,
      palette: LEAF_HEADBAND_PALETTE,
      rows: ["OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO","OOODDDDOOOOODDDDOOOOOOOOOOOOODDDDDDOBO","OODDDDDDOOOOODOOOOOODDDDDDDOOOODDDOODO","OOOOODOOOOOOOOOOOOODDDDDDDDDDOOOOOODDO","OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO",".......OOOOOOOOOOO....................",".......ODDOOOOOOOO....................","......OODOOOOOOOOOO...................","......OOOOOOOOOOOOO...................",".....OOOOOOOOOOOOOO...................","....OODDOOOOO.OOOOOO..................","....OOODOOOO..OOOOOO..................","...OOOODOOOO..OOOODOO.................","...OOOOOOOO...OOOODDO.................","..OOOOOOOO....OOODDDOO................","..OOOOOOO.....OOODDDOO................","..OOOOOO.......OOODDOO................","...............OOODDDO................","................OOODDO................",".................OOODO................","..................OOOO................",".....................O................"],
    },
  ],
};

// ============================================================================
// BUNNIES PREMIUM SETS (NAM & NỮ)
// ============================================================================

const BUNNIES_OUTFIT_PALETTE: Record<string, string> = {
  O: OUTLINE,
  W: '#FFFFFF',
  E: '#E8EDF5',
  C: '#CBD5E1',
  V: '#A488DF',
  P: '#C4B0F6',
  Q: '#EAE2FC',
  S: '#28334A',
  D: '#3B4B6B',
  B: '#4E6288',
  M: '#6278A2',
  H: '#7991BC',
  G: '#E2E8F0',
  K: '#94A3B8',
};

const BUNNIES_VFX_SPEC: UnifiedOutfitVfxSpec = {
  hairFrontSparkles: [
    { x: 58, y: 18, period: 1650, phase: 0.12, kind: 'jewel', tone: 'pink' },
    { x: 37, y: 24, period: 1950, phase: 0.56, kind: 'bling', size: 'small', tone: 'pearl' },
  ],
  hairBackSparkles: [
    { x: 55, y: 20, period: 1750, phase: 0.28, kind: 'jewel', tone: 'pink' },
  ],
  chestFrontSparkles: [
    { x: 42, y: 58, period: 1750, phase: 0.18, kind: 'bling', size: 'small', tone: 'pearl' },
    { x: 55, y: 76, period: 1550, phase: 0.62, kind: 'jewel', tone: 'pink' },
    { x: 41, y: 83, period: 1900, phase: 0.84, kind: 'bling', size: 'small', tone: 'pearl' },
  ],
  chestBackSparkles: [
    { x: 41, y: 76, period: 1650, phase: 0.25, kind: 'jewel', tone: 'pink' },
    { x: 54, y: 82, period: 1850, phase: 0.72, kind: 'bling', size: 'small', tone: 'pearl' },
  ],
  motes: [
    { x: 32, y: 76, period: 2200, phase: 0.08, rise: 15, color: '#DDD6FE', maxAlpha: 0.8 },
    { x: 63, y: 74, period: 2350, phase: 0.42, rise: 16, color: '#FFFFFF', maxAlpha: 0.78 },
    { x: 35, y: 58, period: 2050, phase: 0.71, rise: 14, color: '#C4B5FD', maxAlpha: 0.75 },
    { x: 60, y: 60, period: 2150, phase: 0.24, rise: 15, color: '#F5D0FE', maxAlpha: 0.74 },
  ],
};

const BUNNIES_SLEEVES_SPEC = {
  outlineRadius: 3.55,
  outlineRatio: 0.44,
  outlineColor: OUTLINE,
  segments: [
    {
      ratio: 0.44,
      radius: 2.65,
      color: '#E8EDF5',
      cuffRect: { dx: -2, dy: 0, w: 5, h: 1, color: '#CBD5E1' },
    },
    { ratio: 0.42, radius: 2.55, color: '#FFFFFF' },
    { ratio: 0.40, radius: 1.25, color: '#FFFFFF', offsetX: -0.2, endOffsetX: -0.1, offsetY: -0.3 },
  ],
};

const BUNNIES_BOOTS_SPEC = {
  ops: [
    { kind: 'rect' as const, dx: 0, dy: -7, w: 7, h: 1, color: '#6278A2', backColor: '#4E6288' },
    { kind: 'rect' as const, dx: 0, dy: -6, w: 7, h: 1, color: '#3B4B6B', backColor: '#28334A' },
    { kind: 'rect' as const, dx: 0, dy: -5, w: 7, h: 4, color: '#FFFFFF', backColor: '#E8EDF5' },
    { kind: 'rect' as const, dx: 2, dy: -5, w: 3, h: 1, color: '#A488DF', backColor: '#A488DF' },
    { kind: 'rect' as const, dx: 2, dy: -4, w: 3, h: 1, color: '#C4B0F6', onlyFront: true },
    { kind: 'rect' as const, dx: 0, dy: -3, w: 7, h: 1, color: '#E2E8F0', backColor: '#CBD5E1' },
    { kind: 'rect' as const, dx: 0, dy: -2, w: 7, h: 1, color: '#C4B0F6', backColor: '#A488DF' },
    { kind: 'rect' as const, dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
  ],
};

const BUNNIES_JEANS_FRONT_ROWS = [
  '.OOOOOOOOOOOOOOOOOOOOOO.',
  '.OGVGVVVVGKWWKGVVVVGVGO.',
  '.OPPPPPPPPKGGKPPPPPPPPO.',
  '.ODGDDDDDDBBBBDDGGDDDDO.',
  '.ODWGBBBBBBBBBBBKPKBBDO.',
  '.OBSWGBBBBBBBBBBOPOPBDO.',
  '.OBBWGOBBBBBBBBBOQLQOBO.',
  '.OBBMOOOBBBSSBBBOQOQOBO.',
  '.OBBHHHHBOOOOOOOBOQQOBO.',
  '.OBBMMMMBBO..OBBOOOOBBO.',
  '.OBBWBBWBBO..OBBBBBBWBO.',
  '.OBBWBBWBBO..OBBBBWBBBO.',
  '.OBWBWWBWBO..OBBBWBWBBO.',
  '.OBWWBBWWBO..OBBBBBWBBO.',
  '.OBWBBBBWBO..OBBBBWBWBO.',
  '.OBBWWWWBBO..OBBHHHHBBO.',
  '.OBBMMMMBBO..OBBMMMMBBO.',
  '.ODBBBBBBDO..ODBBBBBBDO.',
  '.ODDDDDDDDO..ODDDDDDDDO.',
  '.OMMMMMMMMO..OMMMMMMMMO.',
  '.OSSSSSSSSO..OSSSSSSSSO.',
];

const BUNNIES_JEANS_FRONT_SIT_ROWS = [
  '.OOOOOOOOOOOOOOOOOOOOOO.',
  '.OGVGVVVVGKWWKGVVVVGVGO.',
  '.OPPPPPPPPKGGKPPPPPPPPO.',
  '.ODGDDDDDDBBBBDDGGDDDDO.',
  '.ODWGBBBBBBBBBBBKPKBBDO.',
  '.OBSWGBBBBBBBBBBOPOPBDO.',
  '.OBBWGOBBBBBBBBBOQLQOBO.',
  '.OBBMOOOBBBSSBBBOQOQOBO.',
  '.OBBHHHHBOOOOOOOBOQQOBO.',
  '.OBBMMMMBBO..OBBOOOOBBO.',
  '.ODDDDDDDDO..ODDDDDDDDO.',
  '.OSSSSSSSSO..OSSSSSSSSO.',
];

const BUNNIES_MALE_JEANS_BACK_ROWS = [
  '.OOOOOOOOOOOOOOOOOOOOOO.',
  '.OVGVVVVGVVVVVVVGVVVVGO.',
  '.OPPPPPPPPPPPPPPPPPPPPO.',
  '.ODGDDDDDDBBBBDDDDDDDDO.',
  '.ODKPKDBBBDBBBDBDDDDDDO.',
  '.OBOPOPDBBDBBBDBDDDDDDO.',
  '.OBOQLQOBBBBBBBBBBBBBBO.',
  '.OBOQOQOBBBSSBBBBBBBBBO.',
  '.OBBOQQOBOOOOOOBBHHHHBO.',
  '.OBBOOOOBBO..OBBMMMMBBO.',
  '.OBBWBBBBBO..OBBWBBWBBO.',
  '.OBWWWBBBBO..OBBWBBWBBO.',
  '.OBBWBBWBBO..OBWBWWBWBO.',
  '.OBBBBWWWBO..OBWWBBWWBO.',
  '.OBBBBBWBBO..OBWBBBBWBO.',
  '.OBBHHHHBBO..OBBWWWWBBO.',
  '.OBBMMMMBBO..OBBMMMMBBO.',
  '.ODBBBBBBDO..ODBBBBBBDO.',
  '.ODDDDDDDDO..ODDDDDDDDO.',
  '.OMMMMMMMMO..OMMMMMMMMO.',
  '.OSSSSSSSSO..OSSSSSSSSO.',
];

const BUNNIES_MALE_JEANS_BACK_SIT_ROWS = [
  '.OOOOOOOOOOOOOOOOOOOOOO.',
  '.OVGVVVVGVVVVVVVGVVVVGO.',
  '.OPPPPPPPPPPPPPPPPPPPPO.',
  '.ODGDDDDDDBBBBDDDDDDDDO.',
  '.ODKPKDBBBDBBBDBDDDDDDO.',
  '.OBOPOPDBBDBBBDBDDDDDDO.',
  '.OBOQLQOBBBBBBBBBBBBBBO.',
  '.OBOQOQOBBBSSBBBBBBBBBO.',
  '.OBBOQQOBOOOOOOBBHHHHBO.',
  '.OBBOOOOBBO..OBBMMMMBBO.',
  '.ODDDDDDDDO..ODDDDDDDDO.',
  '.OSSSSSSSSO..OSSSSSSSSO.',
];

const BUNNIES_FEMALE_JEANS_BACK_ROWS = [
  '.OOOOOOOOOOOOOOOOOOOOOO.',
  '.OVGVVVVGVVVVVVVGVVVVGO.',
  '.OPPPPPPPPPPPPPPPPPPPPO.',
  '.ODDDDDDDDBBBBDDDDDDGDO.',
  '.ODDDDDDBBDBBBDBDDKPKDO.',
  '.ODDDDDDBBDBBBDBDOPOPBO.',
  '.OBBBBBBBBBBBBBBBOQLQOBO',
  '.OBBBSSBBBBBBBBBBOQOQOBO',
  '.OBBHHHHBOOOOOOOBOQQOBO.',
  '.OBBMMMMBBO..OBBOOOOBBO.',
  '.OBBWBBWBBO..OBBBBBBWBO.',
  '.OBBWBBWBBO..OBBBBWBBBO.',
  '.OBWBWWBWBO..OBBBWBWBBO.',
  '.OBWWBBWWBO..OBBBBBWBBO.',
  '.OBWBBBBWBO..OBBBBWBWBO.',
  '.OBBWWWWBBO..OBBHHHHBBO.',
  '.OBBMMMMBBO..OBBMMMMBBO.',
  '.ODBBBBBBDO..ODBBBBBBDO.',
  '.ODDDDDDDDO..ODDDDDDDDO.',
  '.OMMMMMMMMO..OMMMMMMMMO.',
  '.OSSSSSSSSO..OSSSSSSSSO.',
];

const BUNNIES_FEMALE_JEANS_BACK_SIT_ROWS = [
  '.OOOOOOOOOOOOOOOOOOOOOO.',
  '.OVGVVVVGVVVVVVVGVVVVGO.',
  '.OPPPPPPPPPPPPPPPPPPPPO.',
  '.ODDDDDDDDBBBBDDDDDDGDO.',
  '.ODDDDDDBBDBBBDBDDKPKDO.',
  '.ODDDDDDBBDBBBDBDOPOPBO.',
  '.OBBBBBBBBBBBBBBBOQLQOBO',
  '.OBBBSSBBBBBBBBBBOQOQOBO',
  '.OBBHHHHBOOOOOOOBOQQOBO.',
  '.OBBMMMMBBO..OBBOOOOBBO.',
  '.ODDDDDDDDO..ODDDDDDDDO.',
  '.OSSSSSSSSO..OSSSSSSSSO.',
];

const BUNNIES_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'bunnies_male',
  setId: 'bunnies_male',
  topId: 'bunnies_male_top',
  bottomId: 'bunnies_male_bottom',
  vfx: BUNNIES_VFX_SPEC,
  top: {
    torsoSideBottom: 70,
    sleeves: BUNNIES_SLEEVES_SPEC,
    front: [
      {
        ox: 38,
        oy: 49,
        palette: BUNNIES_OUTFIT_PALETTE,
        rows: [
          '....OOO......OOO....',
          '...OCWCOOOOOOCWCO...',
          '..OCWWCCCCCCCCWWCO..',
          '.OCWWWWWWWWWWWWWWCO.',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWVWWWWWWWWWWWWWWWWC',
          'CWWWWVWWVVWWVVWWWVVC',
          'CWVWVVVWWWVWVWVWVWWC',
          'CWVWVWWWWVVWVWVWWWVC',
          'CVVWWVVWVVVWVWVWVVWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWEVEVWC',
          'CWWWWWWWWWWWWWEVEVWC',
          'CWWWWWWWWWWWWWEVWVWC',
          'CWWWWWWWWWWWWVPWPVWC',
          'CWWWWWWWWWWWWVWPWVWC',
          'CWWWWWWWWWWWWWEVVVWC',
          'CCEEEEEEEEEEEEEEEECC',
          'CEEEEEEEEEEEEEEEEEEC',
        ],
      },
    ],
    back: [
      {
        ox: 38,
        oy: 49,
        palette: BUNNIES_OUTFIT_PALETTE,
        rows: [
          '....OOOOOOOOOOOO....',
          '...OCWWWWWWWWWWCO...',
          '..OCWWCCCCCCCCWWCO..',
          '.OCWWWWWWWWWWWWWWCO.',
          'CWWEEWWWWWWWWWWEEWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWEEEEEEEEEEEEEEWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CCEEEEEEEEEEEEEEEECC',
          'CEEEEEEEEEEEEEEEEEEC',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#4E6288',
    shadeColor: '#3B4B6B',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [{ ox: 36, oy: 70, palette: BUNNIES_OUTFIT_PALETTE, rows: BUNNIES_JEANS_FRONT_ROWS }],
    back: [{ ox: 36, oy: 70, palette: BUNNIES_OUTFIT_PALETTE, rows: BUNNIES_MALE_JEANS_BACK_ROWS }],
    frontSit: [{ ox: 36, oy: 70, palette: BUNNIES_OUTFIT_PALETTE, rows: BUNNIES_JEANS_FRONT_SIT_ROWS }],
    backSit: [{ ox: 36, oy: 70, palette: BUNNIES_OUTFIT_PALETTE, rows: BUNNIES_MALE_JEANS_BACK_SIT_ROWS }],
  },
  boots: BUNNIES_BOOTS_SPEC,
};

const BUNNIES_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'bunnies_female',
  setId: 'bunnies_female',
  topId: 'bunnies_female_top',
  bottomId: 'bunnies_female_bottom',
  vfx: BUNNIES_VFX_SPEC,
  top: {
    torsoSideBottom: 67,
    sleeves: BUNNIES_SLEEVES_SPEC,
    handGloves: {
      color: '#FFFFFF',
      shadeColor: '#CBD5E1',
      cuffColor: '#1B120E',
      outlineColor: OUTLINE,
      radius: 3.1,
    },
    front: [
      {
        ox: 38,
        oy: 49,
        palette: BUNNIES_OUTFIT_PALETTE,
        rows: [
          '....OOO......OOO....',
          '...OCWCOOOOOOCWCO...',
          '..OCWWCCCCCCCCWWCO..',
          '.OCWWWWWWWWWWWWWWCO.',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWVWWWWWWWWWWWWWWWWC',
          'CWWWWVWWVVWWVVWWWVVC',
          'CWVWVVVWWWVWVWVWVWWC',
          'CWVWVWWWWVVWVWVWWWVC',
          'CVVWWVVWVVVWVWVWVVWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CEEWWWWWWWWWWWWWWEEC',
          'CCEEEEEEEEEEEEEEEECC',
          'CCCCCCCCCCCCCCCCCCCC',
          'OOOOOOOOOOOOOOOOOOOO',
        ],
      },
    ],
    back: [
      {
        ox: 38,
        oy: 49,
        palette: BUNNIES_OUTFIT_PALETTE,
        rows: [
          '....OOOOOOOOOOOO....',
          '...OCWWWWWWWWWWCO...',
          '..OCWWCCCCCCCCWWCO..',
          '.OCWWWWWWWWWWWWWWCO.',
          'CWWEEWWWWWWWWWWEEWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CWWEEEEEEEEEEEEEEWWC',
          'CWWWWWWWWWWWWWWWWWWC',
          'CCEEEEEEEEEEEEEEEECC',
          'CCCCCCCCCCCCCCCCCCCC',
          'OOOOOOOOOOOOOOOOOOOO',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#4E6288',
    shadeColor: '#3B4B6B',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [{ ox: 36, oy: 70, palette: BUNNIES_OUTFIT_PALETTE, rows: BUNNIES_JEANS_FRONT_ROWS }],
    back: [{ ox: 36, oy: 70, palette: BUNNIES_OUTFIT_PALETTE, rows: BUNNIES_FEMALE_JEANS_BACK_ROWS }],
    frontSit: [{ ox: 36, oy: 70, palette: BUNNIES_OUTFIT_PALETTE, rows: BUNNIES_JEANS_FRONT_SIT_ROWS }],
    backSit: [{ ox: 36, oy: 70, palette: BUNNIES_OUTFIT_PALETTE, rows: BUNNIES_FEMALE_JEANS_BACK_SIT_ROWS }],
  },
  boots: BUNNIES_BOOTS_SPEC,
};

// ============================================================================
// CÚN COOKIES (COOKIES PAW) PREMIUM SETS (MALE & FEMALE)
// ============================================================================

const CUN_COOKIES_OUTFIT_PALETTE: Record<string, string> = {
  O: OUTLINE,
  W: '#FFFFFF',
  E: '#E2E8F0',
  S: '#CBD5E1',
  Q: '#94A3B8',
  H: '#E8C598',
  T: '#CFA06B',
  A: '#B7834F',
  B: '#966439',
  D: '#6E4125',
  M: '#56301B',
  K: '#3F2112',
  P: '#DFAD74',
};

const CUN_COOKIES_VFX_SPEC: UnifiedOutfitVfxSpec = {
  hairFrontSparkles: [
    { x: 57, y: 18, period: 1650, phase: 0.14, kind: 'gold', tone: 'gold' },
    { x: 37, y: 24, period: 1950, phase: 0.58, kind: 'bling', size: 'small', tone: 'pearl' },
  ],
  hairBackSparkles: [
    { x: 54, y: 20, period: 1750, phase: 0.31, kind: 'gold', tone: 'gold' },
  ],
  chestFrontSparkles: [
    { x: 42, y: 58, period: 1700, phase: 0.16, kind: 'bling', size: 'small', tone: 'gold' },
    { x: 54, y: 69, period: 1550, phase: 0.54, kind: 'gold', tone: 'gold' },
    { x: 42, y: 80, period: 1900, phase: 0.82, kind: 'bling', size: 'small', tone: 'pearl' },
  ],
  chestBackSparkles: [
    { x: 41, y: 64, period: 1680, phase: 0.25, kind: 'gold', tone: 'gold' },
    { x: 54, y: 78, period: 1850, phase: 0.72, kind: 'bling', size: 'small', tone: 'pearl' },
  ],
  motes: [
    { x: 31, y: 78, period: 2200, phase: 0.08, rise: 15, color: '#FDE68A', maxAlpha: 0.82 },
    { x: 64, y: 76, period: 2350, phase: 0.44, rise: 16, color: '#FFF7ED', maxAlpha: 0.78 },
    { x: 34, y: 60, period: 2050, phase: 0.71, rise: 14, color: '#F5D0A9', maxAlpha: 0.76 },
    { x: 61, y: 62, period: 2150, phase: 0.26, rise: 15, color: '#FBBF24', maxAlpha: 0.72 },
  ],
};

const CUN_COOKIES_MALE_SLEEVES: SleeveConfigSpec = {
  outlineRadius: 4.15,
  outlineRatio: 0.78,
  outlineColor: OUTLINE,
  segments: [
    {
      ratio: 0.78,
      radius: 3.15,
      color: '#CBD5E1',
      endCapRadius: 2.85,
      endCapColor: '#FFFFFF',
      cuffRect: { dx: -2, dy: 0, w: 5, h: 1, color: '#FFFFFF', glintDy: -1, glintColor: '#E2E8F0' },
      cuffBow: { color: '#CFA06B', shadeColor: '#966439', outlineColor: OUTLINE },
    },
    { ratio: 0.75, radius: 2.9, color: '#E2E8F0' },
    { ratio: 0.71, radius: 2.45, color: '#FFFFFF', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.35 },
  ],
};

const CUN_COOKIES_FEMALE_SLEEVES: SleeveConfigSpec = {
  outlineRadius: 3.9,
  outlineRatio: 0.48,
  outlineColor: OUTLINE,
  segments: [
    {
      ratio: 0.48,
      radius: 2.95,
      color: '#E2E8F0',
      endCapRadius: 2.85,
      endCapColor: '#FFFFFF',
      cuffRect: { dx: -2, dy: 0, w: 5, h: 1, color: '#FFFFFF' },
      cuffBow: { color: '#CFA06B', shadeColor: '#966439', outlineColor: OUTLINE },
    },
    { ratio: 0.46, radius: 2.65, color: '#FFFFFF' },
    { ratio: 0.44, radius: 1.45, color: '#FFFFFF', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.3 },
  ],
};

const CUN_COOKIES_TOP_FRONT_ROWS = [
  '....OOOO........OOOO....',
  '...OWWWWO......OWWWWO...',
  '..OWWSSWWOOOOOOWWSSWWO..',
  '.OWWKDWWWEWWWWWEWWWDWWO.',
  'OOWWDTKWWWOEEOWWWKTDWWOO',
  'OWWDTBKDWWOOOOOWWKBTDWWO',
  'OWWDBTHDWOOWWWOOWHTBDWWO',
  'OWWDTKTHAOWWWWODHTATDWWO',
  'OOKDTHBKTDWWWWODKKBKDKOO',
  '.ODTHABDKBOOOOBDKKKATHO.',
  '.ODTHABTDKBATHBDKKKKTHO.',
  '.ODTHABTDKBATHBDTBKKTHO.',
  '.ODTHABTDTBKTHBDTHABTHO.',
  '.ODTHABTHTBKDTHBTHABTHO.',
  '.ODTHABTHTAKBDHBTHABTHO.',
  '.ODTHABTHTAKDKHBTHABTHO.',
  '.ODTHABTHTHABDKBTHABTHO.',
  '.OMMMMMMMMMMMMMMMMMMMMO.',
  '.OKKKKKKKKKKKKKKKKKKKKO.',
  '.OWWWWWWWWWWWWWWWWWWWWO.',
  '.OEEEEEEEEEEEEEEEEEEEEO.',
  '..OOOOOOOOOOOOOOOOOOOO..',
];

const CUN_COOKIES_TOP_BACK_ROWS = [
  '....OOOOOOOOOOOOOOOO....',
  '...OSSSSSSSSSSSSSSSSO...',
  '..OWWWWWWWWWWWWWWWWWWO..',
  '.OWWKKKKKKKKKKKKKKKKWWO.',
  'OOWWDMDDDDDDDDDDDDMDWWOO',
  'OWWDTHABTDTHABTDTHABDWWO',
  'OWWDTHABTDTHABTDTHABDWWO',
  'OWWDTHABTDTHABTDTHABDWWO',
  'OOKDTHABTDTHABTDTHABDKOO',
  '.ODTHABTDTHABTDTHABTDHO.',
  '.ODTHABTDTHABTDTHABTDHO.',
  '.ODTHABTDTHABTDTHABTDHO.',
  '.ODTHABTDTHABTDTHABTDHO.',
  '.ODTHABTDTHABTDTHABTDHO.',
  '.ODTHABTDTHABTDTHABTDHO.',
  '.ODTHABTDTHABTDTHABTDHO.',
  '.ODTHABTDTHABTDTHABTDHO.',
  '.OMMMMMMMMMMMMMMMMMMMMO.',
  '.OKKKKKKKKKKKKKKKKKKKKO.',
  '.OWWWWWWWWWWWWWWWWWWWWO.',
  '.OEEEEEEEEEEEEEEEEEEEEO.',
  '..OOOOOOOOOOOOOOOOOOOO..',
];

const CUN_COOKIES_BAG_OVERLAY_ROWS = [
  '...OOBBOOO...',
  '.OOODDDDOOOO.',
  'OHDDPDDPDDHHO',
  'ODPDDPPDDPPDO',
  'ODDDDDDDDDDDO',
  'ODDDPPPPDDDDO',
  'ODDPPPPHPPDDO',
  'ODDPPPPPPPDDO',
  '.ODDPPPPDDMO.',
  '..OMMMMMMMO..',
  '...OOOOOOO...',
];

const CUN_COOKIES_PANTS_FRONT_ROWS = [
  '.OOOOOOOOOOOOOOOOOOOOOO.',
  '.OKMMMMMMMMMMMKWWKMKKKO.',
  '.OMMMMMMMMMMMMKSSWMMMMO.',
  '.OMMPPPMMMMMMMKMMSWMMMO.',
  '.OMMPMPMMMMMMMKMMMKSWMO.',
  '.OMMMKMMWWWWWMMWWWWMMMO.',
  '.OMMMMMMEEEEEMMEEEEMMMO.',
  '.OMMMWWMMMMMMMKMMMMMMMO.',
  '.OMMMEEEMOOOOOOMMMMMMMO.',
  '.OMMMMMMMO....OMMMMMMMO.',
  '.OMMMMMMMO....OMMMMMMMO.',
  '.OMMMMMMMO....OMMPPPMMO.',
  '.OMMMMMMMO....OMMPMPMMO.',
  '.OMMMMMMMO....OMMMMMMMO.',
  '.OMMMMMMMO....OMMMMMMMO.',
  '.OMMPPPMMO....OMMMMMMMO.',
  '.OMMPMPMMO....OMMMMMMMO.',
  '.OMMMMMMMO....OMMMMMMMO.',
  '.ODDDDDDDO....ODDDDDDDO.',
  '.OKKKKKKKO....OKKKKKKKO.',
  '.OOOOOOOOO....OOOOOOOOO.',
];

const CUN_COOKIES_PANTS_FRONT_SIT_ROWS = [
  '.OOOOOOOOOOOOOOOOOOOOOO.',
  '.OKMMMMMMMMMMMKWWKMKKKO.',
  '.OMMMMMMMMMMMMKSSWMMMMO.',
  '.OMMPPPMMMMMMMKMMSWMMMO.',
  '.OMMPMPMMMMMMMKMMMKSWMO.',
  '.OMMMKMMWWWWWMMWWWWMMMO.',
  '.OMMMMMMEEEEEMMEEEEMMMO.',
  '.OMMMWWMMMMMMMKMMMMMMMO.',
  '.OMMMEEEMOOOOOOMMMMMMMO.',
  '.ODDDDDDDO....ODDDDDDDO.',
  '.OKKKKKKKO....OKKKKKKKO.',
  '.OOOOOOOOO....OOOOOOOOO.',
];

const CUN_COOKIES_PANTS_BACK_ROWS = [
  '.OOOOOOOOOOOOOOOOOOOOOO.',
  '.OKMMMMMMMMMMMKWWKMKKKO.',
  '.OMMMMMMMMMMMMKSSWMMMMO.',
  '.OMMMMMMMMMMMMKMMSWMMMO.',
  '.OMMMMMMMMMMMMKPPPKWWMO.',
  '.OMMMMMMMKKKKKKPMPMMMMO.',
  '.OMMMMMMMKKKKKKMMMMMMMO.',
  '.OMMMMMMMMMMMMMMMMMMMMO.',
  '.OMMMMMMMOOOOOOMMMMMMMO.',
  '.OMMMMMMMO....OMMMMMMMO.',
  '.OMMPPPMMO....OMMMMMMMO.',
  '.OMMPMPMMO....OMMMMMMMO.',
  '.OMMMMMMMO....OMMMMMMMO.',
  '.OMMMMMMMO....OMMMMMMMO.',
  '.OMMMMMMMO....OMMPPPMMO.',
  '.OMMMMMMMO....OMMPMPMMO.',
  '.OMMMMMMMO....OMMMMMMMO.',
  '.OMMMMMMMO....OMMMMMMMO.',
  '.ODDDDDDDO....ODDDDDDDO.',
  '.OKKKKKKKO....OKKKKKKKO.',
  '.OOOOOOOOO....OOOOOOOOO.',
];

const CUN_COOKIES_PANTS_BACK_SIT_ROWS = [
  '.OOOOOOOOOOOOOOOOOOOOOO.',
  '.OKMMMMMMMMMMMKWWKMKKKO.',
  '.OMMMMMMMMMMMMKSSWMMMMO.',
  '.OMMMMMMMMMMMMKMMSWMMMO.',
  '.OMMMMMMMMMMMMKPPPKWWMO.',
  '.OMMMMMMMKKKKKKPMPMMMMO.',
  '.OMMMMMMMOOOOOOMMMMMMMO.',
  '.OMMPPPMMO....OMMMMMMMO.',
  '.OMMPMPMMO....OMMMMMMMO.',
  '.ODDDDDDDO....ODDDDDDDO.',
  '.OKKKKKKKO....OKKKKKKKO.',
  '.OOOOOOOOO....OOOOOOOOO.',
];

const CUN_COOKIES_SKIRT_FRONT_ROWS = [
  '.....OOOOOOOOOOOOOOOOOOOO.....',
  '....OKMMMMMMMMMMMMMMMMMMKO....',
  '...OMMDMMKMMMDMMKMMMDMMKMMO...',
  '...OMMDMMKMMMDMMKMMMDMMKMMO...',
  '..OMMMDMMKMMMDMMKMMMDMMKMMMO..',
  '..OMMMDMMKMMMDMMKMMMDMMKMMMO..',
  '.OMMMKPPPMMMMDMMKMMMKPPPMMMMO.',
  '.OMMMKPMPMMMMDMMKMMMKPMPMMMMO.',
  'OMMMMMKMMKMMMDMMKMMMMKMMKMMMMO',
  'OMMMDMMKMMKMMDMMKMMMDMMKMMKMMO',
  'ODDDDDKDDDKDDDDDKDDDDDKDDDKDDO',
  '.OOOOOOOOOOOOOOOOOOOOOOOOOOOO.',
];

const CUN_COOKIES_SKIRT_BACK_ROWS = [
  '.....OOOOOOOOOOOOOOOOOOOO.....',
  '....OKMMMMMMMMMMMMMMMMMMKO....',
  '...OMMDMMKMMMDMMKMMMDMMKMMO...',
  '...OMMDMMKMMMDMMKMMMDMMKMMO...',
  '..OMMMDMMKMMMDMMKMMMDMMKMMMO..',
  '..OMMMDMMKMMMDMMKMMMDMMKMMMO..',
  '.OMMMMDMMKMMKPPPMMMMDMMKMMKMMO',
  '.OMMMMDMMKMMKPMPMMMMDMMKMMKMMO',
  'OMMMMMDMMKMMMMKMMKMMDMMKMMMMMO',
  'OMMKPPPMMKMMMDMMKMMMKPPPMMMKMO',
  'ODDKPMPDDKDDDDDDKDDDKPMPDDDKDO',
  '.OOOOOOOOOOOOOOOOOOOOOOOOOOOO.',
];

const CUN_COOKIES_SKIRT_SIT_ROWS = [
  '.....OOOOOOOOOOOOOOOOOOOO.....',
  '....OKMMMMMMMMMMMMMMMMMMKO....',
  '...OMMDMMKMMMDMMKMMMDMMKMMO...',
  '..OMMMDMMKMMMDMMKMMMDMMKMMMO..',
  '.OMMMKPPPMMMMDMMKMMMKPPPMMMMO.',
  '.OMMMKPMPMMMMDMMKMMMKPMPMMMMO.',
  'OMMMDMMKMMKMMDMMKMMMDMMKMMKMMO',
  'ODDDDDKDDDKDDDDDKDDDDDKDDDKDDO',
  '.OOOOOOOOOOOOOOOOOOOOOOOOOOOO.',
];

const CUN_COOKIES_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'cun_cookies_male',
  setId: 'cun_cookies_male',
  topId: 'cun_cookies_male_top',
  bottomId: 'cun_cookies_male_bottom',
  hairStyle: 'cun_cookies_hair_male',
  vfx: CUN_COOKIES_VFX_SPEC,
  top: {
    skipSideOutline: true,
    sleeves: CUN_COOKIES_MALE_SLEEVES,
    front: [
      {
        ox: 36,
        oy: 49,
        palette: CUN_COOKIES_OUTFIT_PALETTE,
        rows: CUN_COOKIES_TOP_FRONT_ROWS,
      },
    ],
    back: [
      {
        ox: 36,
        oy: 49,
        palette: CUN_COOKIES_OUTFIT_PALETTE,
        rows: CUN_COOKIES_TOP_BACK_ROWS,
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        ox: 42,
        oy: 63,
        palette: CUN_COOKIES_OUTFIT_PALETTE,
        rows: CUN_COOKIES_BAG_OVERLAY_ROWS,
      },
    ],
    frontSit: [
      {
        ox: 42,
        oy: 63,
        palette: CUN_COOKIES_OUTFIT_PALETTE,
        rows: CUN_COOKIES_BAG_OVERLAY_ROWS,
      },
    ],
  },
  bottomUnder: {
    color: '#56301B',
    shadeColor: '#3F2112',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [{ ox: 36, oy: 70, palette: CUN_COOKIES_OUTFIT_PALETTE, rows: CUN_COOKIES_PANTS_FRONT_ROWS }],
    back: [{ ox: 36, oy: 70, palette: CUN_COOKIES_OUTFIT_PALETTE, rows: CUN_COOKIES_PANTS_BACK_ROWS }],
    frontSit: [{ ox: 36, oy: 70, palette: CUN_COOKIES_OUTFIT_PALETTE, rows: CUN_COOKIES_PANTS_FRONT_SIT_ROWS }],
    backSit: [{ ox: 36, oy: 70, palette: CUN_COOKIES_OUTFIT_PALETTE, rows: CUN_COOKIES_PANTS_BACK_SIT_ROWS }],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: 0,
        dy: -7,
        onlyFront: true,
        palette: CUN_COOKIES_OUTFIT_PALETTE,
        rows: [
          '.OKKKO.',
          'OMMMMMO',
          'OHTDTHO',
          'OTDMDTO',
          'OTMMMTO',
          'OBBBBBO',
          'OOOOOOO',
        ],
      },
      {
        kind: 'bitmap',
        dx: 0,
        dy: -7,
        onlyBack: true,
        palette: CUN_COOKIES_OUTFIT_PALETTE,
        rows: [
          '.OKKKO.',
          'OMMMMMO',
          'OBTTTBO',
          'OAAAAAO',
          'OBBBBBO',
          'ODDDDDO',
          'OOOOOOO',
        ],
      },
    ],
  },
};

const CUN_COOKIES_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'cun_cookies_female',
  setId: 'cun_cookies_female',
  topId: 'cun_cookies_female_top',
  bottomId: 'cun_cookies_female_bottom',
  hairStyle: 'cun_cookies_hair_female',
  vfx: CUN_COOKIES_VFX_SPEC,
  top: {
    skipSideOutline: true,
    sleeves: CUN_COOKIES_FEMALE_SLEEVES,
    front: [
      {
        ox: 36,
        oy: 49,
        palette: CUN_COOKIES_OUTFIT_PALETTE,
        rows: CUN_COOKIES_TOP_FRONT_ROWS,
      },
    ],
    back: [
      {
        ox: 36,
        oy: 49,
        palette: CUN_COOKIES_OUTFIT_PALETTE,
        rows: CUN_COOKIES_TOP_BACK_ROWS,
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        ox: 42,
        oy: 63,
        palette: CUN_COOKIES_OUTFIT_PALETTE,
        rows: CUN_COOKIES_BAG_OVERLAY_ROWS,
      },
    ],
    frontSit: [
      {
        ox: 42,
        oy: 63,
        palette: CUN_COOKIES_OUTFIT_PALETTE,
        rows: CUN_COOKIES_BAG_OVERLAY_ROWS,
      },
    ],
  },
  bottomUnder: {
    color: '#56301B',
    shadeColor: '#3F2112',
  },
  bottomSkirt: {
    front: [{ ox: 33, oy: 70, palette: CUN_COOKIES_OUTFIT_PALETTE, rows: CUN_COOKIES_SKIRT_FRONT_ROWS }],
    back: [{ ox: 33, oy: 70, palette: CUN_COOKIES_OUTFIT_PALETTE, rows: CUN_COOKIES_SKIRT_BACK_ROWS }],
    frontSit: [{ ox: 33, oy: 70, palette: CUN_COOKIES_OUTFIT_PALETTE, rows: CUN_COOKIES_SKIRT_SIT_ROWS }],
    backSit: [{ ox: 33, oy: 70, palette: CUN_COOKIES_OUTFIT_PALETTE, rows: CUN_COOKIES_SKIRT_SIT_ROWS }],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: -3,
        dy: -15,
        mirrorForRightLeg: true,
        palette: CUN_COOKIES_OUTFIT_PALETTE,
        rows: [
          '.O.ODDDDDO',
          'OTBOATHTAO',
          '.OOBATHTAO',
          '.OO.OBBBBO',
          'OWWOATHTAO',
          'OWSOATHTAO',
          '.OO.OBBBBO',
          '...OATHTAO',
          '...OABABAO',
          '...OOBBBOO',
        ],
      },
      {
        kind: 'bitmap',
        dx: 0,
        dy: -5,
        onlyFront: true,
        palette: CUN_COOKIES_OUTFIT_PALETTE,
        rows: [
          'OHTDTHO',
          'OTDMDTO',
          'OTMMMTO',
          'OBBBBBO',
          'OOOOOOO',
        ],
      },
      {
        kind: 'bitmap',
        dx: 0,
        dy: -5,
        onlyBack: true,
        palette: CUN_COOKIES_OUTFIT_PALETTE,
        rows: [
          'OBTTTBO',
          'OAAAAAO',
          'OBBBBBO',
          'ODDDDDO',
          'OOOOOOO',
        ],
      },
    ],
  },
};


// ============================================================================
// ONE PIECE COLLECTION SETS & FIXED-COLOR HAIRS (7 CHARACTERS)
// ============================================================================

const OP_LUFFY_OUTFIT_PALETTE: Record<string, string> = {"O":"#1B120E","R":"#DC2626","H":"#EF4444","D":"#991B1B","K":"#7F1D1D","G":"#FACC15","Y":"#FEF08A","A":"#CA8A04","C":"#9A5B3C","E":"#7C3A2D","B":"#2563EB","L":"#60A5FA","N":"#1E40AF","W":"#FFFFFF","S":"#CBD5E1","M":"#92400E","T":"#D97706"};
const OP_ZORO_OUTFIT_PALETTE: Record<string, string> = {"O":"#1B120E","E":"#1E5B3A","H":"#2E7D52","D":"#133E27","K":"#0B2416","G":"#FACC15","Y":"#FEF08A","P":"#9D174D","M":"#BE185D","S":"#6B0F35","C":"#9A5B3C","B":"#1E293B","N":"#0F172A","T":"#334155","W":"#E2E8F0","R":"#DC2626","A":"#0D9488"};
const OP_NAMI_OUTFIT_PALETTE: Record<string, string> = {"O":"#1B120E","C":"#38BDF8","L":"#7DD3FC","D":"#0284C7","W":"#FFFFFF","S":"#E2E8F0","M":"#92400E","T":"#B45309","G":"#FACC15","Y":"#FEF08A","B":"#2563EB","H":"#60A5FA","N":"#1D4ED8","K":"#1E3A8A","R":"#F97316","P":"#C2410C"};
const OP_USOPP_OUTFIT_PALETTE: Record<string, string> = {"O":"#1B120E","S":"#8D5B34","L":"#B45309","C":"#C2410C","D":"#7C2D12","Y":"#FBBF24","M":"#F59E0B","A":"#D97706","W":"#FEF3C7","E":"#E7D5B8","K":"#78350F","T":"#92400E","B":"#38BDF8","G":"#FACC15"};
const OP_SANJI_OUTFIT_PALETTE: Record<string, string> = {"O":"#1B120E","B":"#18181B","D":"#27272A","H":"#3F3F46","Y":"#FACC15","L":"#FEF08A","G":"#EAB308","W":"#FFFFFF","S":"#09090B"};
const OP_HANCOCK_OUTFIT_PALETTE: Record<string, string> = {"O":"#1B120E","P":"#86198F","H":"#A21CAF","V":"#C026D3","D":"#581C87","K":"#3B0764","L":"#E9D5FF","M":"#C084FC","W":"#F5D0FE","E":"#F3E8FF","G":"#FACC15"};
const OP_SHANKS_OUTFIT_PALETTE: Record<string, string> = {"O":"#1B120E","C":"#1E1B2E","H":"#2E2945","D":"#12101C","V":"#4C1D95","P":"#3B0764","W":"#FFFFFF","E":"#E2E8F0","R":"#991B1B","M":"#DC2626","K":"#7F1D1D","G":"#D97706","Y":"#F59E0B"};

const OP_LUFFY_DEF: UnifiedOutfitDefinition = {
  id: 'op_luffy',
  setId: 'op_luffy',
  topId: 'op_luffy_top',
  bottomId: 'op_luffy_bottom',
  hairStyle: 'op_luffy_hair',
  hair: {
    front: [
        {
          ox: 19,
          oy: -2,
          palette: {"O":"#1B120E","A":"#19161D","B":"#221E28","C":"#24202A","D":"#292430","E":"#332E3C","F":"#3B3544","G":"#473F4F"},
          rows: [
          "...........................OOOOO.........................",
          "...........................OOOOOO........................",
          "............................OOBBOO.......................",
          ".............OOO.............OOBBBO.....OOOOO............",
          "..............OOOO.....OOOOOOOOABBBO..OOAAAOOO...........",
          "..............OABBOOOOOBBBBBBOOABBBOOOBBAAO..............",
          "..............OOABBBBBBBBBBCCBBOABBBOBBAAO...............",
          "...............OAABBBBBBBBAAABBAABBBABBAOOOOOOOO.........",
          "...............OOOAABBBBBBBAAAAAAABAABBABBBBBBBOO........",
          ".............OOOOBBBBCCCBBBBBAAAAAAAABBCCBBBBAAOOO.......",
          "....OOOOOOOOOABCBBBCCBBBAAAAABAAAAAAABCCCBBAAOO..........",
          "....OOAOOOBBBCDEEDCBBBAAAABBBCCBAAAAAAABCBBBCBOO.........",
          ".....OOABCCCDEFFEEDCBBAABCCCCCCCBACBBAAABCDEDBBOO........",
          "......OOAABBCCDEFEDCAABCCCCCCCCCCBCCBBBAADEFFDCBOOO......",
          ".......OOAAAABDFEDDCABCCCBDCCCCCCCCBCCCCCDEFGFDBBBOOOOO..",
          ".......OOOOABDFFGFDBDDCCBCEDCBBDDCCBCCDEDCDEFEDBBBBAAOO..",
          ".....OOOBBABDEEEFDCDFEDBADFEDBBDFEDBBCDFFCBCDCBBBBAAOO...",
          "...OOBBBBABCDDDEEDCEGFDAAEGFDABDFGECCCEFGECBBBAAAAAOO....",
          "..OOOAAAAABBCCCDDCDFGEBABEGFCBACFGFCBCDEFECBBBBBOOOO.....",
          "...OOOOOABCCBABCCBDFECAABCFDCAABDFEBABBDDECBBBBBBBOO.....",
          "....OOOBBBCBAABCCBBDDBAOBBECBAOBCDDBABBBBDCBABBBBBBOO....",
          "...OOBBCCBBAOBBCBABCBAAOOBDCBAOABCDBBABBBBBBBOABBBBBOOO..",
          "OOOOBBBCBAAOBBBBABBBBAOOOBCCBOOOACCBAAABBBBBBOAAABBBBAOOO",
          "OOAAAAAAABAOBCCBABBBAAOCOBCCBOCOAABBBAABBBBBBBOAAAAAAAOO.",
          ".OOOAAAAABABBBCAABBAABCCOOBBBOBCOABCCOOABBBBBBOAAAAAOOO..",
          "..OOOOOABBOBBBBAOCBAOOA..OBCBOOA.OABCOOAABBBBBBOAAAOO....",
          "....OOABBAOBBBBAOCAAO....OABBO...OOABOOOABABBBBOAAAAOO...",
          "....OAAAAAABBBAOOBAOO....OOABO....OAAAOOABAABBBAAAAAAOO..",
          "...OOAAAAABBBBAOOAAO......OAAO.....OAAO.OAAABBBAAAAAAAOO.",
          ".OOOAAAAAABABBAOOAAO.......OAA.....OOAO.OAAABBAAAAAAAAOOO",
          "OOOAAAOAABBABAAO.OOO.......OOA......OOO.OAAOABAAAAAOOOO..",
          ".OOOOOOAABAABAO..OO.........OO......OOO..OOOABAAAAAAO....",
          "....OOAAAAAABAO...O..........OO......OO..OOOOBAAAAAAOO...",
          "....OAAAAAAOBBO...............O..........OOOOBAOAAOAAO...",
          "....OOOOO...AAO.............................OBA..OOOOO...",
          "...OO.............................................O..O...",
          ],
        },
    ],
    back: [
        {
          ox: 20,
          oy: -3,
          palette: {"O":"#1B120E","A":"#19161D","B":"#221E28","C":"#24202A","D":"#292430","E":"#332E3C","F":"#3B3544","G":"#473F4F"},
          rows: [
          ".............................OOO........................",
          ".............................OOOO.......................",
          "...................OOOOOOO....OBBOO.....................",
          ".................OOOABBBBOOO..OOBCOO....................",
          "...........OOO.....OOABBBBBBOOOOABBOO...................",
          "..........OOOOOOOOOOOOOBBCCCCOOOAABBOO..OOOOOOO.........",
          "..........OABBCBBBABBOOOBBCCCBBOAABBBO.OOBBBOO..........",
          "...........OOBBCBBBBCCBBBBCCBBBAOABBBOOBCCBOO...........",
          "...........OOOABBBCCCBBBBBBAAABBAAABBOOBBBAOO...........",
          "...........OOOOABCBCCBBAAAAAAAABBAABBABBBAOOO...........",
          "..........OOOBBBBBBCBAAABBBBBBAABAABCBCBBBCBOOO.........",
          ".........OOBCEECCCCBAABCCCCBBBBAAAABBCBBBDDCBBOO........",
          ".......OOOCEFFDCCCCBBCCCCBAAAAAAAAAABBBCDEFFDCCOOOOO....",
          "....OOOOBBDEDDCCDCBBCCCCBAAAAABBBABBBBCCDEFFEDCCBAAOO...",
          "...OOOBBBCDDCBDEDCBCCCCCAAABCCCBBBBBBCCDCCDDCCCBBAAO....",
          "....OAAAABBBBCFFDDCDDCCAABCCCCCBCCBBBBCDEDCCAAAAAOO.....",
          "....OOAAAAAACEGFFDCEDCBABCCCDDCCCCBBBDEEFEDCBOOOOO......",
          "......OOOOBBEGGGDDFFEDBBCCCCEECBBCCABCEFFGECCBBBOO......",
          "......OOOBCCFFGFCEGGFDBCCCCDFFDCBBCBABCFGGGDCCBBBOO.....",
          ".....OOBBCCDEDEDCEGGFDCCCBCEGGECCBCBABCEFEFDBBBBBBOO....",
          ".....OBBBBBDDCDCCFGFECCCCBCEGGECCCCBAACDECDDBBBBBCBOOOOO",
          "....OOBBBBBCCCCBBFFDCCCCBACDFFDCCCCCBABBDBCCBAAABBBAAOO.",
          "..OOOBBCBBBBCCCABEDCBCCCAACCEDCCCCCCBABBCBBBBCBOAAAOOO..",
          "OOOOBBBAAABBBCBABDCCBBBBABCCDCCCCCCCCBBBBBBBBBBAOOOOO...",
          "OOAAAAAAOBCBBBAACBCBBBBAABCCCCCCCCCCCBBBBBBBBBBBBOO.....",
          ".OOOAAOOABBBBAABCBBABBBAACCCCCCCCCCCCCBBBBBBBBBBBBOO....",
          "..OOOOOABBBBBAABCCBABBBABBCCCCCCCCCCCCBBBBBBBBBBBBBO....",
          ".....OOBBBBBAABCBBAABBABCBBBBBCCCCCBBBBABBABBBAABBBAOO..",
          ".....OBBBBBBAACCBAAABBBBCCBBBBCCCCBBBBAABBAABBAAAABBAOOO",
          "....OOBBBBBBAACBAAAABBBBBBBBAABCCCBABBAABBAABBAAAAAAAOOO",
          "....OBBBAABAABBAAAABBBBABBBBAABBBBAABBAABAAABBAAAOOOOO..",
          "...OOBBAAABAABAAAAABBBAABBCBAABBBBAABAAABAAAAAAAAAO.....",
          ".OOAAAAOOAAAAAAAAAABBAAABBBAAAABBBAABAAAAAAAAAAAAAOO....",
          ".OOOAOOOOAAAAAAAAAABBAAABBBAAAABBAAAAAAAAAAAAAAOAAAO....",
          "...OOO.OAAAAAAAAAAABAAAAABBAAAABBAAAAAAAAAAAAAAOOOOOO...",
          ".......OAAAAAAAAAAABAAAAABBAAAAAAAAAAAAAAAAAAAAAO.OO....",
          "......OOAAAAAAAAAAABAAAAABAAAAAAAAAAAAAAAAAAAAAAO.......",
          "......OAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAO......",
          "......OOOOOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOOOOO......",
          "......OOO.OOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAO.OOO......",
          ".......OO.OOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOOGOO.......",
          "........OOOOAAAOAAAAAAAAAAAAAAAAAAAAAAAAOAAAOOOO........",
          ".........OOOOAAOOAAAAAAAAAAAAAAAAAAAAAAOOAAOOO..........",
          "............OOOOOAAAOAAAAAAAOOAAAAAOAAAOOOOO............",
          ".............OO..OAAOOAAOAAAOOAAAAOOAAOO.OO.............",
          ".............O...OAOOOAAOAAOO.OAAAOOOAO..OO.............",
          "..................OO.OOOOOO...OOOOO.OO..................",
          "..................O...OO.O.....OOO......................",
          ],
        },
    ],
  },
  top: {
    skipSideOutline: true,
    torsoSideBottom: 67,
    sleeves: {
      outlineRadius: 3.55,
      outlineRatio: 0.65,
      outlineColor: OUTLINE,
      segments: [
        {
          ratio: 0.65,
          radius: 2.65,
          color: '#991B1B',
          endCapRadius: 2.55,
          endCapColor: '#DC2626',
          cuffRect: { dx: -2, dy: 0, w: 5, h: 1, color: '#EF4444' },
        },
        { ratio: 0.62, radius: 2.45, color: '#DC2626' },
        { ratio: 0.58, radius: 1.5, color: '#EF4444', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.3 },
      ],
    },
    front: [
      {
        ox: 37,
        oy: 50,
        palette: OP_LUFFY_OUTFIT_PALETTE,
        rows: ["....OO..........OO....","...ORRO........ORRO...","..OHRRRO......ORRHO...",".OHRRRRRO....ORRRHRO..",".ORRRRRRO.CC.ORRRRRO..","OORRRRGROC..CORRRRROO.","ORRRRRRDO.CE.ORRRRRDRO","ORRRRRGRO.CC.ORRRRGRO.","ORRRRRRDOC..CORRRRRO..",".ORRRRRRO....ORRRRRO..",".ORRRRGRO....ORRRRRO..",".ORRRRRRO....ORRRRRO..",".ODRRRRDO....ODRRRDO..",".ODRRRRDO....ODRRRDO..",".ODDDDDDO....ODDDDDO..",".OKKKKKKO....OKKKKDO..",".OOOOOOOOOOOOOOOOOOO.."],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 50,
        palette: OP_LUFFY_OUTFIT_PALETTE,
        rows: ["....OOOOOOOOOOOOOO....","...ORRRRRRRRRRRRRRO...","..OHRRRRRRRRRRRRRRHO..",".OHRRRRRRRRRRRRRRRRHO.",".ORRRRRRRRRRRRRRRRRRO.","OORRRRRRDDRRRRDRRRRROO","ORRRRRRRRRRRRRRRRRRRDO","ORRRRRRRRRRRRRRRRRRRDO","ORRRRRRRRRRRRRRRRRRRDO",".ORRRRRRRRRRRRRRRRRRO.",".ORRRRRRDDRRRRRRRRRRO.",".ORRRRRRRRRRRRRRRRRRO.",".ODRRRRRRRRRRRRRRRRDO.",".ODRRRRRRRRRRRRRRRRDO.",".ODDDDDDDDDDDDDDDDDDO.",".OKKKKKKKKKKKKKKKKKKO.",".OOOOOOOOOOOOOOOOOOOO."],
      },
    ],
  },
  topSkirtOverlay: {
    front: [{ ox: 37, oy: 66, palette: OP_LUFFY_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOO..",".OGYYYYGGGGGGGGGGGGGO..",".OGGGGGGGGGGGGGGGAGGO..",".OAGGAAAGGAGGGGGGAAAO..",".OOOOOOOOOOOOOOOOAGGOO.","................OAGGYO.","................OAGGGO.",".................OGGGO.",".................OAAO..","..................OO..."] }],
    back: [{ ox: 37, oy: 66, palette: OP_LUFFY_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOO..",".OGGGGGGGGGGGGGYYYYGO..",".OGGAGGGGGGAGGGGGGAGO..",".OAAAGGAAAAGGGGGGGAAO..","OOGGAOOOOOOOOOOOOOOOO..","OYGGAO.................","OGGGAO.................",".OGGGO.................","..OAAO.................","...OO.................."] }],
    frontSit: [{ ox: 37, oy: 66, palette: OP_LUFFY_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOO..",".OGYYYYGGGGGGGGGGGGGO..",".OGGGGGGGGGGGGGGGAGGO..",".OAGGAAAGGAGGGGGGAAAO..",".OOOOOOOOOOOOOOOOAGGOO.","................OAGGYO."] }],
    backSit: [{ ox: 37, oy: 66, palette: OP_LUFFY_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOO..",".OGGGGGGGGGGGGGYYYYGO..",".OGGAGGGGGGAGGGGGGAGO..",".OAAAGGAAAAGGGGGGGAAO..","OOGGAOOOOOOOOOOOOOOOO..","OYGGAO................."] }],
  },
  bottomUnder: {
    color: '#1E40AF',
    shadeColor: '#1E3A8A',
  },
  bottomSkirt: {
    front: [{ ox: 36, oy: 70, palette: OP_LUFFY_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOOOO.",".ONBBBBBBBBBBBBBBBBBBNO.",".OBBLLBBBBBBBBBBBBLLBBO.",".OBBBBBBBBOOOOBBBBBBBBO.",".OBBBBBBBBBOOBBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".ONBBBBBBNO..ONBBBBBBNO.",".ONBBBBBBNO..ONBBBBBBNO.",".ONBBBBBBNO..ONBBBBBBNO.",".OOOOOOOOOO..OOOOOOOOOO.","OOWWWWWWWWO..OWWWWWWWWOO","OWWWWWWWWWWOOWWWWWWWWWWO","OWWSSWWWSSWOOWSSWWWSSWWO",".OSSSSSSSSO..OSSSSSSSSO.","..OOOOOOOO....OOOOOOOO.."] }],
    back: [{ ox: 36, oy: 70, palette: OP_LUFFY_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOOOO.",".ONBBBBBBBBBBBBBBBBBBNO.",".OBBLLBBBBBBBBBBBBLLBBO.",".OBBBBBBBBOOOOBBBBBBBBO.",".OBBBBBBBBBOOBBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".ONBBBBBBNO..ONBBBBBBNO.",".ONBBBBBBNO..ONBBBBBBNO.",".ONBBBBBBNO..ONBBBBBBNO.",".OOOOOOOOOO..OOOOOOOOOO.","OOWWWWWWWWO..OWWWWWWWWOO","OWWWWWWWWWWOOWWWWWWWWWWO","OWWSSWWWSSWOOWSSWWWSSWWO",".OSSSSSSSSO..OSSSSSSSSO.","..OOOOOOOO....OOOOOOOO.."] }],
    frontSit: [{ ox: 36, oy: 70, palette: OP_LUFFY_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOOOO.",".ONBBBBBBBBBBBBBBBBBBNO.",".OBBLLBBBBBBBBBBBBLLBBO.",".OBBBBBBBBOOOOBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.","OOWWWWWWWWO..OWWWWWWWWOO","OWWWWWWWWWWOOWWWWWWWWWWO","OWWSSWWWSSWOOWSSWWWSSWWO",".OSSSSSSSSO..OSSSSSSSSO.","..OOOOOOOO....OOOOOOOO.."] }],
    backSit: [{ ox: 36, oy: 70, palette: OP_LUFFY_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOOOO.",".ONBBBBBBBBBBBBBBBBBBNO.",".OBBLLBBBBBBBBBBBBLLBBO.",".OBBBBBBBBOOOOBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.","OOWWWWWWWWO..OWWWWWWWWOO","OWWWWWWWWWWOOWWWWWWWWWWO","OWWSSWWWSSWOOWSSWWWSSWWO",".OSSSSSSSSO..OSSSSSSSSO.","..OOOOOOOO....OOOOOOOO.."] }],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: 0,
        dy: -4,
        onlyFront: true,
        palette: OP_LUFFY_OUTFIT_PALETTE,
        rows: [
          'OM...MO',
          'OTMMMT0'.replace('0', 'O'),
          'OMMMMOO',
          'OOOOOOO',
        ],
      },
      {
        kind: 'bitmap',
        dx: 0,
        dy: -4,
        onlyBack: true,
        palette: OP_LUFFY_OUTFIT_PALETTE,
        rows: [
          'OMMMMOO',
          'OMMMMOO',
          'OOOOOOO',
        ],
      },
    ],
  },
};

const OP_ZORO_DEF: UnifiedOutfitDefinition = {
  id: 'op_zoro',
  setId: 'op_zoro',
  topId: 'op_zoro_top',
  bottomId: 'op_zoro_bottom',
  hairStyle: 'op_zoro_hair',
  hair: {
    front: [
        {
          ox: 22,
          oy: 2,
          palette: {"O":"#1B120E","A":"#2C563D","B":"#346D4E","C":"#3E7353","D":"#44815D","E":"#4A8962","F":"#62A471","G":"#79BE81"},
          rows: [
          "...................OO.........OO...................",
          "..................OOOO........OOO..................",
          "..................OFFOO.OOO..OFGO..................",
          ".............OO..OFGGFOOOFOOOOGGFO.OOO.............",
          "............OOEOOOGGGGGFFGGFEGGGGOOOFOO............",
          "............OFGGFFGGGGGGGGGGGGGGGGOFGFOO...........",
          "........OOOOOFGGGGGGGGGGGGGGGGGGGGGGGGOOOOOO.......",
          ".......OOFGFOGGGGGGGGGGGGGGGGGGGGGGGGGGOOFEO.......",
          "........OFGGGGGGGGGGGGGFGGGGGGGGGGGGGGGFFGFO.......",
          ".......OOOGGGGGGFFGGGGFFGGGFGGGGGFGGGGGGGGOO.......",
          "....OOOEFGGGGGGGGEGGGGEGGGFDGGGGEFGGGGGGGGFOOOO....",
          "....OEFGGGGGGFGGGFEGGFBGGGCEGGGEDGGGGFFGGGGGFEOO...",
          "....OOGGGGGGGEFGGGEFGFCGGGBFGGFCFGGGFEGGGGGGGFDO...",
          ".....OFGGGGGGFCFGGFEGFBFGFBGGGDEGGGGDFGGGGGGGFO....",
          "....OOOFGGGGGGECFGGFFGCEGEDGGFDFGGFCEGGGFFGGEOO....",
          "...OOFGGGFEFGGGECFGFEFECFDFGGEFGGFDEGGFEBFGGGEOO...",
          "..OOFGGGGGFEEFFGFFFFEFFBEDFGEEFEFFFFFEDDFGGGGGFOO..",
          "..OOFFGGGGGGFFFFEGFCDDEECDFEDCBDDEFFEFGGGGGGGGGFOO.",
          "...OOEFGGGGGFGEDEFDOABOBCDECAOBOOOOGEDEFGGGGGGGOO..",
          "...OOGGGGGFEFFOOOEOEAOOAOBBOOEOOEEOEEOACDEEGGFDOA..",
          "..OFGGGGGEBOECOOOCDOOOODOOODOOOOODOAOOOOCEFGGGFOO..",
          "OOOFGGGGGFCOOO.DO..EDO..EFE...OED..OD..OOFGGGGGGEOO",
          ".OOOEEGGFDAO........O....D.....O........ADFGGFFFDOO",
          "..AOOFGGFEBO.............O..............OCEFFFCOOO.",
          "..OOFGFFFGFOO..........................OOFFGGGFOO..",
          ".OOEFFEFFEDO............................OCEFGGFFOO.",
          ".OOOBDFFFDO..............................ODEFFEDBOO",
          "...OOEGGFEO..............................AEFFFCOOO.",
          "...OCFFEECAO.............................ODEFFEBO..",
          "..OODEEDDBO..............................ADDEEDCO..",
          "..OOOBDCBDO..............................ADCDCBBO..",
          "...OOO...DO..............................AC...OOO..",
          ".........BO..............................OC....A...",
          ],
        },
    ],
    back: [
        {
          ox: 23,
          oy: 1,
          palette: {"O":"#1B120E","A":"#2C563D","B":"#346D4E","C":"#3E7353","D":"#44815D","E":"#4A8962","F":"#62A471","G":"#79BE81"},
          rows: [
          "......................OOO..........................",
          "...............OO....OOOO......OO..................",
          "..............OOOO..OOFGOO..OOOFOO.................",
          "..............OOFOOOOGGGFOOOOFGGOO...OO............",
          "..........OO..OEGFOOGGGGFOFFGGGFOOOOOOO............",
          ".........OOOOOOFGGGFGGGGFFGGGGGEOOGFGFO............",
          ".........OOGGGFFGGGGGGGGGGGGGGGGGGGGGFO............",
          ".........OOFGGGGGGGGGGGGGGGGGGGGGGGGGEOOOOO........",
          "......OOOOOEGGGGGGGGGGGGGGGGGGGGGGGGGFFFFFOO.......",
          ".....OOFFGGGGGGGGGGGGGGGGGGFFGGGGGGGGGGGGFOO.......",
          ".....OOFGGGGGGGGGGGGGGGGGFEFGGGGGGGGGGGGFOOO.......",
          ".....OOOGGGGGGGFFFGGGGGGFEEFGGGGGGGGGGGGGGFOOO.....",
          "....OOOFFGGGGGGGFFGFGGFGGFEFGGFGGEFGGGGGGGGGFOOO...",
          "..OOOFGGGGGGGGGGGGGFFFFGGGEEGGFFFEGGGGGGGGGGGEOO...",
          "..OCFGGGGGGGGGGGGGGFEEGGGGFEFGGEEFGGGGGGGGGFEOO....",
          "...OOEGGGGGGGGGGGGGFEFGGGGGFFGGFFGGGGFGGGGGFFOO....",
          "...OOFGGGGGGGGGFGGGGFFGGGGGGGGGFFGGGGFFFGGGGGFOOO..",
          "..OOFGGGGGGGGGGEFGGGGGGGGGGGGGGGGGGGGGFFFGGGGGFDOO.",
          ".OOGGGGGGGGGGGGFEFFGGGGGGGGGGGGGGGGGGGGGGGGGGFDOO..",
          "OOOFFGGGGGFGGGGFEEFGGGGGGGGGGGGGGFGGFGGGGGGGGEOO...",
          ".OOODFGGGFFGGGGGFEFGGGGGGGGGGGGGGFFFFGGGGGGGGGEO...",
          "..OOGGGFEFGGGGGGGFGGGGGGGGGFGFGGGGFEFGGGGGGGGGGOO..",
          ".OOFGGGFFGGFGGGGGGGGGGFGGGGFFFGGGGFEFGGGFFGGGGGFOOO",
          "OOFGGGGGGGGFFFFGGGGGGGFFGGGFEFGGGGFEGGGGFEFGGFEEOOO",
          "OOEEFFFFGGGEEEGGGGGGGGEFGGGFEEGGGGFFGGGGFFFGGFOOOOO",
          "OOOOEEFGGGGFEFGGGGGGGGFEFGGGFEGGGGGGGGGGGGGFGGFO...",
          "..ODEEFGGGFFFFGGGGGGGGFEEFGGGFGGGGGGGGGGGGGFEFFOO..",
          ".OBEEEFGGFFFGFGGGGFGFGGFEFGGGGGGGGGGGGGFFGGFDDFEO..",
          "OOCCAFGGGFEFGGGFFGFFEGGGFFFGGGGGGGGGGGGFEFGFEBBCO..",
          "OOOOCFFFGEEFGGFEFGFEEGGGGFGGGGGGGGGFFGGFEFGFDCOOO..",
          "..OOEFEFFEEFGGFEEGFEEFGGGGGGGGGGGGGFEFGEEEFEDCO....",
          "..OOEEDEEEEEGGFEEFGFEFGGGGFFGGGGGGGFEFFEDEECDDOO...",
          "..OCCOOEEEEEFFEEEFGGFFGGGGFFGGGFFGGEEFFEDDCOOBBO...",
          "..OOOOOBDEEEFFEEDFGGGFFGGFEFGGGFFFFEEEEDDDBOOOOO...",
          "...OO.COCDDDEEEEEEFGFEFGGFEEFGGFEFFEEEEDDCO..OO....",
          "...OO..OCEDDDEDEEEFGFEEFGFEEEFFEEFEEDDDDDAO..OO....",
          "...OO..OODEDDDDEEEEFEEEFFEEEEFFEEEEDDDDDCOO..OO....",
          "...OO...OCEDDDDEEEEEEEEEFEEEEFEEEEDDDDDDOO...OO....",
          "....OO..OODDDDDEEEEEEEEEEEEEEEEEEDDDDDDCOO..OO.....",
          ".....OO..OCDDDDDEEEEDDDEEEEEEEDDDDDDDDDBO..OOO.....",
          ".....OOOOOBDDDDDDEEEDDDDEEEEEDDDDDDDDDCOOOOOO......",
          ".......OOOOCDBCDDEDDDDDDDDDDDDDDDDDBDDCOOOO........",
          "..........OBCOBDDDBDDDDDDDDCDDDDDDBOBCOO...........",
          "..........OOOOOBDCOBDDABDCBOBDDABCOOOOO............",
          "...........OO.OOBOOOBBOOBAOOOBBOOO...OO............",
          "...............OOO.OOOO.OOO.AOOOO..................",
          ],
        },
    ],
  },
  top: {
    skipSideOutline: true,
    torsoSideBottom: 66,
    sleeves: {
      outlineRadius: 3.6,
      outlineRatio: 0.72,
      outlineColor: OUTLINE,
      segments: [
        {
          ratio: 0.72,
          radius: 2.7,
          color: '#133E27',
          endCapRadius: 2.6,
          endCapColor: '#1E5B3A',
          cuffRect: { dx: -2, dy: 0, w: 5, h: 1, color: '#2E7D52' },
        },
        { ratio: 0.69, radius: 2.5, color: '#1E5B3A' },
        { ratio: 0.64, radius: 1.5, color: '#2E7D52', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.3 },
      ],
      leftArmBadge: {
        ratio: 0.34,
        pixels: [
          { dx: -2, dy: 0, color: '#0F172A' },
          { dx: -1, dy: 0, color: '#1E293B' },
          { dx: 0, dy: 0, color: '#0F172A' },
          { dx: 1, dy: 0, color: '#1E293B' },
          { dx: 2, dy: 0, color: '#0F172A' },
          { dx: -2, dy: 1, color: '#0F172A' },
          { dx: -1, dy: 1, color: '#0F172A' },
          { dx: 0, dy: 1, color: '#0F172A' },
          { dx: 1, dy: 1, color: '#0F172A' },
        ],
      },
    },
    front: [
      {
        ox: 37,
        oy: 50,
        palette: OP_ZORO_OUTFIT_PALETTE,
        rows: ["....OO..........OO....","...OEEO........OEEO...","..OHEEEO..CC..OEEEHO..",".OHEEEEEO..C.OEEEEHHO.",".OEEEEEOO.CC.OOEEEEEO.","OOEEEEEOO.C...OEEEEEOO","OEEEEEGEO.CC..OEGEEEEO","OEEEEEEDOOOOOOODEEEEEO","OEEEEEEEGEEEEGEEEEEEEO",".OEEEEEEDEEEEEDEEEEEO.",".OEEEEEEGEEDEEGEEEEEO.",".ODEEEEEDEEEEDEEEEEDO.",".ODDDDDDDEEEEDDDDDDDO.",".OKKKKKKKKKKKKKKKKKKO.",".OOOOOOOOOOOOOOOOOOOO."],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 50,
        palette: OP_ZORO_OUTFIT_PALETTE,
        rows: ["....OOOOOOOOOOOOOO....","...OEEEEEEEEEEEEEEO...","..OHEEEEEEEEEEEEEEHO..",".OHEEEEEEEEEEEEEEEEHO.",".OEEEEEEEDDDDEEEEEEEO.","OOEEEEEEEDDDDEEEEEEEOO","OEEEEEEEEEEEEEEEEEEEEO","OEEEEEDEEEEEEEEEDEEEEO","OEEEEEDEEEEEEEEEDEEEEO",".OEEEEEDEEEEEEEDEEEEO.",".OEEEEEEDEEEEEDEEEEEO.",".ODEEEEEDEEEEEDEEEEEDO",".ODDDDDDDDDDDDDDDDDDO.",".OKKKKKKKKKKKKKKKKKKO.",".OOOOOOOOOOOOOOOOOOOO."],
      },
    ],
  },
  topSkirtOverlay: {
    front: [{ ox: 30, oy: 64, palette: OP_ZORO_OUTFIT_PALETTE, rows: [".......OOOOOOOOOOOOOOOOOOOO..",".......OPMMMMMMMMMMMMMMMMPO..",".......OPPPPPPPPPPPPPPPPPSO..",".......OPPPPPPMMMMPPPPPPPPO..","......OOGOGPPSSSSSSPPPPPPSO..","....OOGWGYGOPPPPPPPPPPPPPSO..","..OOGOGWROGOOOOOOOOOOOOOOOO..",".OOGWGYGOROGOEHEEDEOEEHEEDO..",".OGWRGOOOOOOOEEEEEDOEEEEEEDO.",".OGOGOBBBO..OEEEEEO.OEEEEEDO.","..OOOBBBO...ODEEEEDO.ODDDEDO.","....OBBO....ODEEEEDO.ODDDEDO.","............ODDDDDO..ODDDDDO.","............OKKKKKO..OKKKKKO.","............OOOOOOO..OOOOOOO."] }],
    back: [{ ox: 37, oy: 64, palette: OP_ZORO_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOO........",".OPMMMMMMMMMMMMMMMMPO........",".OPPPPPPPPPPPPPPPPPSO........",".OPPPPPPPPPPPPPPPPPSO........",".OSSSSSSSSSSSSSSSSSSO........",".OOOOOOOOOOOOOOOOOOOO........",".OEEEEEDEOOOEEDEEEEEO........",".OEEEEEDEO.OEEEDEEEEOO.......",".OEEEEEDEO.OEEEDEEEEOBO......",".ODEEEEDO..ODDDEDEEOOBBO.....",".ODDDDDO...ODDDDDDEOOOBBO....",".ODDDDDO...ODDDDDDDO.OBBBO...",".OKKKKKO...OKKKKKKKO..OBBGO..",".OOOOOOO...OOOOOOOOO...OGYO..","........................OO..."] }],
    frontSit: [{ ox: 30, oy: 64, palette: OP_ZORO_OUTFIT_PALETTE, rows: [".......OOOOOOOOOOOOOOOOOOOO..",".......OPMMMMMMMMMMMMMMMMPO..",".......OPPPPPPPPPPPPPPPPPSO..","......OOGOGPPSSSSSSPPPPPPSO..","....OOGWGYGOPPPPPPPPPPPPPSO..","..OOGOGWROGOOOOOOOOOOOOOOOO..",".OOGWGYGOROGOEHEEDEOEEHEEDO..",".OGWRGOOOOOOOEEEEEDOEEEEEEDO.","..OOOBBBO...ODDDDDO..ODDDDDO.","............OOOOOOO..OOOOOOO."] }],
    backSit: [{ ox: 37, oy: 64, palette: OP_ZORO_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOO........",".OPMMMMMMMMMMMMMMMMPO........",".OPPPPPPPPPPPPPPPPPSO........",".OSSSSSSSSSSSSSSSSSSO........",".OOOOOOOOOOOOOOOOOOOO........",".OEEEEEDEOOOEEDEEEEEO........",".ODDDDDO...ODDDDDDEOOOBBO....",".OKKKKKO...OKKKKKKKO..OBBGO..",".OOOOOOO...OOOOOOOOO...OGYO.."] }],
  },
  bottomUnder: {
    color: '#1E293B',
    shadeColor: '#0F172A',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [{ ox: 36, oy: 70, palette: OP_ZORO_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOOOO.",".OBBBBBBBBBBBBBBBBBBBBO.",".OBTTBBBBBBBBBBBBBBTTBO.",".OBBBBBBBBBOOOBBBBBBBBO.",".OBBBBBBBBBOOBBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".OOOOOOOOOO..OOOOOOOOOO."] }],
    back: [{ ox: 36, oy: 70, palette: OP_ZORO_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOOOO.",".OBBBBBBBBBBBBBBBBBBBBO.",".OBTTBBBBBBBBBBBBBBTTBO.",".OBBBBBBBBBOOOBBBBBBBBO.",".OBBBBBBBBBOOBBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".OOOOOOOOOO..OOOOOOOOOO."] }],
    frontSit: [{ ox: 36, oy: 70, palette: OP_ZORO_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOOOO.",".OBBBBBBBBBBBBBBBBBBBBO.",".OBTTBBBBBBBBBBBBBBTTBO.",".OBBBBBBBBBOOOBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".OOOOOOOOOO..OOOOOOOOOO."] }],
    backSit: [{ ox: 36, oy: 70, palette: OP_ZORO_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOOOO.",".OBBBBBBBBBBBBBBBBBBBBO.",".OBTTBBBBBBBBBBBBBBTTBO.",".OBBBBBBBBBOOOBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".ONNNNNNNNO..ONNNNNNNNO.",".OOOOOOOOOO..OOOOOOOOOO."] }],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: 0,
        dy: -8,
        onlyFront: true,
        palette: OP_ZORO_OUTFIT_PALETTE,
        rows: [
          'OOOOOOO',
          'ONTTTNO',
          'ONBBBNO',
          'ONNNNNO',
          'ONNNNNO',
          'OTTTTTO',
          'ONNNNNO',
          'OOOOOOO',
        ],
      },
      {
        kind: 'bitmap',
        dx: 0,
        dy: -8,
        onlyBack: true,
        palette: OP_ZORO_OUTFIT_PALETTE,
        rows: [
          'OOOOOOO',
          'ONBBBNO',
          'ONNNNNO',
          'ONNNNNO',
          'ONNNNNO',
          'OBBBBBO',
          'ONNNNNO',
          'OOOOOOO',
        ],
      },
    ],
  },
};

const OP_NAMI_DEF: UnifiedOutfitDefinition = {
  id: 'op_nami',
  setId: 'op_nami',
  topId: 'op_nami_top',
  bottomId: 'op_nami_bottom',
  hairStyle: 'op_nami_hair',
  hair: {
    frontBehind: [
        {
          ox: 17,
          oy: 36,
          palette: {"O":"#1B120E","A":"#61260B","B":"#89340E","C":"#A43E0F","D":"#C04C14","E":"#DD5E1A","F":"#F97421","G":"#FC812D"},
          rows: [
          "......ODED..........................................DFFOO.....",
          ".....OOEFED........................................CDEFEO.....",
          "....OOEFFEDB......................................CCDEFGEO....",
          "...OOEFFEDCD......................................DDCEFFFEOO..",
          "..OOEFFFEDDD......................................DDCCEFFFEO..",
          ".ODFGFFEDBDD......................................DDCBDFFGFDO.",
          "OOEGGGFDBCDD......................................CDDCCEFFGDOO",
          "OCFGGFDBCDDC......................................CDDDBCEFGFOO",
          "OEGGGFCBDDDB......................................CDDDBBEFFFOO",
          "OEFGFEBCDDCB......................................BDDDCBEFFFOO",
          "ODFFFEBCDDDB......................................CDDDCCEFFEOO",
          "OOEFFEBCDDDB......................................BDDDBCFFFDO.",
          ".ODFFFDBDDCB......................................BCDDCDFFEOO.",
          "..ODFFFBBCAD......................................EBCCDEFEOO..",
          "...OOFFDBABF......................................GDBCDFEOO...",
          "....OEFEDADG......................................FDACEFDO....",
          "....ODGFDBDFFEOA..............................OOFFFDACFFOO....",
          "....OEFEDABEFECO..............................OOFFFCADEFEO....",
          "..OOOEFECOACFFEOO............................OOEFFDAACDFFOOO..",
          "..OOEFEDOOOBCEFDBO..........................OCEFEDBBAOBEFEDOO.",
          "...OOOOOOOODCBDDOO..........................OODDBBCCOAOODDOO..",
          ".........ODEDOOOO.............................OOOCDCO..OOO....",
          "........OODDOOAO................................OOCCOO........",
          "........OOOOO....................................OOOOO........",
          ".........OOO......................................AAA.........",
          ],
        },
    ],
    front: [
        {
          ox: 20,
          oy: 0,
          palette: {"O":"#1B120E","A":"#61260B","B":"#89340E","C":"#A43E0F","D":"#C04C14","E":"#DD5E1A","F":"#F97421","G":"#FC812D"},
          rows: [
          "........................OOOOOOOO.......................",
          "......................OOBOOOOOOOBOOO...................",
          "..................OOOODEEFGGGFFFEEECOOO................",
          "...............OOOOEFFFFFFFFFGGGFFFEEDCOO..............",
          "..............OOEEFFFFFFFFFEFGGGFFFFFFFEDOO............",
          "............OOEFFFFFEEFFFFFEDDDEFFFFFFFFFEOO...........",
          "...........OOEGFFFFEEFGGGFFFFEDCDFFFFFFFFGGDO..........",
          "..........ODGGGGFFEEFFFFGGFFFFFEDDFFFFFFFGGGEO.........",
          ".........ODGGGGGGFEFFEEFFFFFFFFFFDDFFFFGGGGGGEO........",
          "........ODGGGGGGFFFGFDDFFFFFFFFFFFDEFGEFGGGGGGDO.......",
          ".......OCGGGGGGGEEGGFCDGGFFFFFFGGFFEFGGEEGGGGGFDO......",
          "......OOEGGGFGGFEFGGFCDGGFEEGGFGGFFFGGGECFGGFFFEOO.....",
          "......OEGGGGGGGEEGGFEBDGGGDEGGGGGGFFGGGGDDFGFFFFEO.....",
          ".....OEFFGGGGGGEGGGECODGGGCDGGGFGGFEFGGGFDEGFFFFFEO....",
          "....OOEFFFFGGGEDGGGEBOEGGGCCGGGFGGGDEGGGFECFFFFFFEO....",
          "....ODFFFEFGGFDDGGFDAAEGGGCBFGGFFGGEDFGFFFCDFFFEFFOO...",
          "...OOEFFEEFFFFCEFFECOACFFFCAEGFEFFFFDDFFFFDCEFFEFGDO...",
          "...ODFFFDFFFFECFFFCOFAAEFFDAEFFDDFFFECEFFFFBDFGEEFEO...",
          "...OEFFDDFFFFDCFFEBOFAAEFFEBCFFECFFFFCDFFFFCCFFEDFEOO..",
          "..OOEFFCEFFFFCDFFDAAFAAEFFEBAEFFBDFFFDCEFFFDBEFECDGEO..",
          "..OOEFECFFFFECEFECOAFAACFFFBACFGDBEFFECDFFFEBDECBCFEO..",
          "..OOFFDDFFFFEBEFEBBAFAACFFFBAAEFEBCFFFCDFFFFCABDGBEDOO.",
          "..OEFFCDFFFFEBEFCOBAFAAODFFCAABEFCADFFDCFFFFCBGGDADEOO.",
          "..OEFFCDFFFFDBEEB...EEOOOCDC..ABOEFBDFEBEFFFECGDBBDFOO.",
          "..OEEFCDEFFFCAEDA.......ODGDA..ODEBAADECDFFFEBBCDBEFOO.",
          "..ODEECDEFFFCODCA........BEEA...OOCAAADCCFEFEBEFDCEFOO.",
          "..ODDEEDDFFEBOCCO........ACECO....AAO.ABBEEFFBDDBDFEOO.",
          "..OCCFEDCEFEBABD..........ACDA.........AAEDEFBBABEFDB..",
          "..OBCFFDADFEB.AB...........ABA..........ODCEFCAADFECO..",
          "...OCFFDADFFB..O............AAO.........ODCFFCABDFFDO..",
          "...OEGFEBCGEB..O........................ODOFFCACDEFEOO.",
          "..OOEFEDBCFFO...........................OAOEFD..CEFFDO.",
          "OODEFEDC.ADGC............................OOEFB..BDEFFDO",
          "OOEEDCD..BAEC.............................AEEB.D.CDEFDO",
          ".OOOBDD...ABCO............................OEEB...CEDOOO",
          "..AODED...AABO............................BEC....CEEOO.",
          "..........ABDA...........................ODEBB.........",
          ".........B.CEDO..........................OED...........",
          "..........BBEEO.........................ODGD...........",
          ".........B.ODFDO........................OEFDO.C........",
          ".........CBBOFEOO......................OEFEBCCC........",
          ".........CCBOEFEO......................OEFEBCCB........",
          ".........CCCOEFEO.....................OOFFCBDCB........",
          ".........CDCOEFFO.....................ODFFBACCC........",
          ".........CCCAEFFO.....................OEFFCACDD........",
          ".........CCBBFFEO.....................OOEFEBBDC........",
          ".........BBBEFFDO......................OEFFEABB........",
          ".........ABEFFEOO......................OOEFFECA........",
          ".........DFFFEOO........................OCEFFFD........",
          ".........FFFEOO..........................OOEFFF........",
          ".........GFDOO............................OOEFG........",
          ".........GEBO..............................ODFF........",
          ],
        },
    ],
    back: [
        {
          ox: 20,
          oy: 1,
          palette: {"O":"#1B120E","A":"#61260B","B":"#89340E","C":"#A43E0F","D":"#C04C14","E":"#DD5E1A","F":"#F97421","G":"#FC812D"},
          rows: [
          "........................OOOOOOO.........................",
          "....................OOOBCEEEEEOOOOO.....................",
          "..................OOOEEEFGFFFFFFEEOOO...................",
          "................OOEFFFFFGGFEEFFFGGFEDOO.................",
          "..............OOEFGGFFFFFFFGFEFFGGGFFFDO................",
          ".............OOEFGGFFFFFFEFGGFEFGGFFFFFEOO..............",
          "............ODFFFFEFGGFFFFFGGGFFGFFFFFGFEOO.............",
          "...........ODFGGFEEFGFGGFFFFFFFFGGGGFFFGGEOO............",
          "..........OOFGGGFEFGFFGGFGGFFFFFGGGGGEFGGGEO............",
          "..........OEGGGGEFGGFFFFGGGFFFGGGGGGGGEFGGGEO...........",
          ".........OEGGGGFEGGGGGGFGGGFFFGGFFFGGGEEGGGFOO..........",
          "........OBFGGGGEFGGGGGGGGGGGFFGGGGGFGGFDFGGFEO..........",
          "........ODFGGGEEFGGGGGGGGGGGGGGGGGGGGGGEEGGFFDO.........",
          ".......OOEFGGFEEGGGGGGGGGGGGGFGGGGGFFGGEDFFFGEO.........",
          ".......ODFFFFFEFGGGGGFGGGGGGFFFGGGGFFFFFDFGGGFOO........",
          "......OBEFFFFFEFFGGGGFGGGGGGFFFGGGGFFFFFCEFFFFBO........",
          "......OCDGFFFEEFFGFFGFFGGGGGGGGGGFFFFFFFDEFFFFBDO.......",
          ".....OCDEFFFFEEGFFFFFFFFFGGGGGFFFFFFFFFFDDFFFFDDO.......",
          ".....OEEEFFFFEEGFFFFFFFFFGGGFFFFFFFFFFFFEEFFFFDEOO......",
          ".....OEFEFFFFEEFFFFFFFFFGGFFFFFGGGFFFFFFEDFFFFEFOO......",
          ".....OEFEFFFFEEFFFFFFFFFGGFFFFGGGFFFFFFFEDFFFFFGOO......",
          ".....OEFEFFFFFEFFFFFFFFGGGFEFFFFGFFFFFFFDDFFFFFGOO......",
          ".....OEFEFFFFFFGFFFFFFFGGGEEFFFGGFFGGFFFDDFFFFFFOO......",
          ".....OEFDEFFFFFGFFFFFFFFFFFEFFFFGFGGGFFFDEFFFEFFOO......",
          ".....ODEDEFFEFGGEFFFFGFFFGFDFFFFFFGGGFFFDEGFFEEDOO......",
          "......ODCEFFEFFGEFFFFGFGGGFDEFFFFFFFFEFEEEGFFEEDO.......",
          "......OCCFGGEFFFEFFFFFEFGGFDEFFFFFFFFEFEEEFFFDDDO.......",
          "......OODFGGEEGFEEGFFGEFGFFEEFFFFFFFEEFEEEEFFDDO........",
          "......OOFFFFEEGGEEFFGGEFFFFEEEFFFFFFEDEEEFEFFDCO........",
          "......ODEEGFDEGGEEFFFFEEFFFEDEEFFFFFEDEDEEEFFDCO........",
          ".....OODCEFEDEGGFEFFFFEEFFFFDEEFFFFFEDEEFFEFFDOO........",
          "......OOCFFEDFGGFEEFFFFEFFFFEDDEFFFFFDDEFFEFFEOO........",
          ".......ODGFEEFGFFEEFFFFEEFFFFEDEEFFGFDDEFFEEGGOO........",
          "......OOFGFDEGFFFFEEFFFEEFFFFEDEEFGGFEDEFFEEGFEO........",
          "......OEFFEDFGFFFFEDFFFEEEFFFFDDDEFFFFCDFFFEFFFOO.......",
          ".....OEFFFEEGGFFGFEDEFFFEEFGFFEDDDFFFFDDFFFEEFFFOO......",
          "..OOODFFFEEFGFEFFFFEEFFFEEEFFFFEDEEFFFDCEFFFEEFFFDOOOO..",
          "OOOOEFFFEEFFFEEFFFFEDEFFEEEFFFFECDEFGFECEFFFFEEFFFEEOOO.",
          ".OOEEFEDEFFFEDFFFFFEDEFFEEEEFFFFDDDEGFECEFFFFFFEDDDDOO..",
          "..OOBOOCFGFEDEFFFFFEEEFFEEEEFFFFDCDEGGDCFFFFFFFFEBOOO...",
          "....AOOEFFFDDFFFFFFEEEFFEEEEFFFFDCDEGGCDFFFEGFFFFEOO....",
          "....AOFFFFECEGFFFFFEEEFEEEEEFFFFDCDEFECEFFFEFFFFFFFDO...",
          "....OEGFFECDFGFFFFFEEFEEEEEEFFFECCEFFDDEFFEDEFFEFFGFOO..",
          "...ODFGFEECEFFFEFFFEEFEDDDEEFFFECDEFDCEFFFEDEFFFEFGGEO..",
          "..OOFFFEEDDFFFEEGFEDEEDDDDEEFFEDCDFECDFFFFDCEFGGDDFFFDO.",
          "..OEGFEDDDDGFFDEFFEEEDDDDDEFFEEDDDDDDEFFFFCDEFGGEODFFEOO",
          "..OFGFDBEDDGFEDEFFEDDDDCDDEFEDDCDCDEEFFFFECEEEFFEOOEFEOO",
          "..OFFECOFEEFFECEFFDDDDDDDEFEDDCDDEEEFFFFEDCEDEFFEOOCFEOO",
          "..OEFDOOFFEFEDCEFFEDDDCDEEEDDDDEEFEEFFFFDCDEDEFFEOAOFDOO",
          "..OOECOOFFFFEDBDFFEDDDBDDEEDDDEEEDDEFFFDCBDEEFFFDO.OEO..",
          "...OCOAOEGFEECBDFFFEDDBCDDDDDEEDCBDEFFEDBCEEEFFEOO.OOO..",
          "....OOAOOFFFEDBCGFFEDDBBDDDDDDDBOODEFEDDODEEFFEDO..OO...",
          "....OO..OEFFEDCOEFFFDDCADDDDDDOOOODEFECOOCDEFFDO...O....",
          ".........OEFFEDOOEFFEDDBCDDDDCO.OODDEDBOOODEFEOO........",
          ".........OOEFEDOOOEEFEDDODDDDO...OCDDDO..ODEFDO.........",
          "..........OOEDCOO.OBFEEOOOCDDO...OODEDO..OCDEDO.........",
          "..........OCDCOO...ODEDOAOBDDCO...OODDOO..OOCCOO........",
          "..........OOOOO....ODDOO..OOCCOO....OOOO...OOOOO........",
          "...................OOOO.....OOOO........................",
          "...................AOO.......OO.........................",
          ],
        },
    ],
  },
  top: {
    skipSideOutline: true,
    wristRings: {
      ratios: [0.76],
      radius: 2.2,
      color: '#FACC15',
      outlineColor: OUTLINE,
      highlightColor: '#38BDF8',
    },
    front: [
      {
        // Slender halter straps on bare collarbone (y=51..55), fuller & lower striped bikini cups (y=56..64)
        ox: 37,
        oy: 51,
        palette: OP_NAMI_OUTFIT_PALETTE,
        rows: [
          ".....OO........OO.....", // y=51: neck halter strap start
          ".....OCO......OCO.....", // y=52: dainty 1px strap leaving collarbone 100% bare
          ".....OCO......OCO.....", // y=53
          "....OCCO......OCCO....", // y=54
          "....OCWO......OWCO....", // y=55: cup top starts
          "..OOCCCOO....OCCCOOO..", // y=56: rounded full bikini cups
          ".OCWWWWCCO..OCCWWWWCO.", // y=57: crisp white & sky-blue stripe
          ".OCCCCCCCCOOCCCCCCCCO.", // y=58: center knot bridge + wide cups (20px chest coverage)
          "OCWWWWWWWCCCCWWWWWWWCO", // y=59: bold bikini middle stripe covering chest cleanly
          "OCCCCCCCCWLLWCCCCCCCCO", // y=60: covers y=60 nipple zone completely
          "OWWWWWWWWCCCCWWWWWWWWO", // y=61: lower white stripe + tie knot
          ".ODDDDDCCOOOOCDDDDDDO.", // y=62: rounded under-bust shading
          "..ODDDDDO....ODDDDDO..", // y=63: sculpted cup lower curve
          "...OOOOO......OOOOO...", // y=64: crisp bottom cup outline, bare midriff y=65..69!
        ],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 51,
        palette: OP_NAMI_OUTFIT_PALETTE,
        rows: [
          ".....OO........OO.....", // y=51
          ".....OCO......OCO.....", // y=52
          ".....OCO......OCO.....", // y=53
          "....OCCO......OCCO....", // y=54
          "......................", // y=55: bare upper back
          "......................", // y=56
          "......................", // y=57
          "..OOOOOOOOOOOOOOOOOO..", // y=58: horizontal bikini clasp strap aligned with front cups
          "..OCWWCLLCOOCCLLCWCO..", // y=59
          "..ODDDCCCCOOCCCDDDDO..", // y=60
          "...OOOOOOCOOOCOOOOO...", // y=61: back tie ends
          "........OO..OO........", // y=62
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#1D4ED8',
    shadeColor: '#1E3A8A',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [{
      ox: 36,
      oy: 70,
      palette: OP_NAMI_OUTFIT_PALETTE,
      rows: [
        ".OOOOOOOOOOOOOOOOOOOOOO.", // y=70: brown leather belt + gold buckle
        ".OMMMMMMMMGYYGMMMMMMMMO.", // y=71
        ".OTTTTTTTTGMMGTTTTTTTTO.", // y=72
        ".OBBBBBBBBNNNNBBBBBBBGO.", // y=73: clean stitched denim fly + gold hip chain
        ".OBHHBBBBBBBBBBBBBHBBGO.", // y=74: light denim thigh highlight + hip chain
        ".OBBBBBBBBNNNNBBBBGGGBO.", // y=75: clean denim crotch (NO chunky black block)
        ".ONBBBBBBBOOOOBBBBGBBBO.", // y=76
        ".ONBHHBBBBO..OBBBBHHBBO.", // y=77
        ".ONBBBBBBBO..OBBBBBBBBO.", // y=78
        ".ONBBBBBBBO..OBBBBBBBBO.", // y=79
        ".ONBBBBBBNO..ONBBBBBBNO.", // y=80
        ".ONBBBBBBNO..ONBBBBBBNO.", // y=81
        ".OKBBBBBBNO..ONBBBBBBKO.", // y=82
        ".OKBBBBBBKO..OKBBBBBBKO.", // y=83
        ".OKBBBBBBKO..OKBBBBBBKO.", // y=84
        ".OKNNNNNNKO..OKNNNNNNKO.", // y=85
        ".OKNNNNNNKO..OKNNNNNNKO.", // y=86
        ".OKNNNNNNKO..OKNNNNNNKO.", // y=87
        ".OKNNNNNNKO..OKNNNNNNKO.", // y=88
        ".OKKKKKKKKO..OKKKKKKKKO.", // y=89
        ".OOOOOOOOOO..OOOOOOOOOO.", // y=90
      ],
    }],
    back: [{
      ox: 36,
      oy: 70,
      palette: OP_NAMI_OUTFIT_PALETTE,
      rows: [
        ".OOOOOOOOOOOOOOOOOOOOOO.",
        ".OMMMMMMMMMMMMMMMMMMMMO.",
        ".OTTTTTTTTTTTTTTTTTTTTO.",
        ".OBBBBBBBBBBBBBBBBBBBBO.",
        ".OBBKKKKBBBBBBBBKKKKBBO.",
        ".OBBKHKKBBOOOOBBKHKKBBO.",
        ".ONBKKKKBBO..OBBKKKKBNO.",
        ".ONBBBBBBBO..OBBBBBBBNO.",
        ".ONBBBBBBNO..ONBBBBBBNO.",
        ".ONBBBBBBNO..ONBBBBBBNO.",
        ".ONBBBBBBNO..ONBBBBBBNO.",
        ".OKBBBBBBKO..OKBBBBBBKO.",
        ".OKBBBBBBKO..OKBBBBBBKO.",
        ".OKBBBBBBKO..OKBBBBBBKO.",
        ".OKNNNNNNKO..OKNNNNNNKO.",
        ".OKNNNNNNKO..OKNNNNNNKO.",
        ".OKNNNNNNKO..OKNNNNNNKO.",
        ".OKNNNNNNKO..OKNNNNNNKO.",
        ".OKKKKKKKKO..OKKKKKKKKO.",
        ".OKKKKKKKKO..OKKKKKKKKO.",
        ".OOOOOOOOOO..OOOOOOOOOO.",
      ],
    }],
    frontSit: [{
      ox: 36,
      oy: 70,
      palette: OP_NAMI_OUTFIT_PALETTE,
      rows: [
        ".OOOOOOOOOOOOOOOOOOOOOO.",
        ".OMMMMMMMMGYYGMMMMMMMMO.",
        ".OTTTTTTTTGMMGTTTTTTTTO.",
        ".OBBBBBBBBNNNNBBBBBBBGO.",
        ".OBHHBBBBBBBBBBBBBHBBGO.",
        ".ONBBBBBBBO..OBBBBGGGBO.",
        ".ONBBBBBBNO..ONBBBBBBNO.",
        ".OKBBBBBBNO..ONBBBBBBKO.",
        ".OKNNNNNNKO..OKNNNNNNKO.",
        ".OKKKKKKKKO..OKKKKKKKKO.",
        ".OOOOOOOOOO..OOOOOOOOOO.",
      ],
    }],
    backSit: [{
      ox: 36,
      oy: 70,
      palette: OP_NAMI_OUTFIT_PALETTE,
      rows: [
        ".OOOOOOOOOOOOOOOOOOOOOO.",
        ".OMMMMMMMMMMMMMMMMMMMMO.",
        ".OTTTTTTTTTTTTTTTTTTTTO.",
        ".OBBBBBBBBBBBBBBBBBBBBO.",
        ".OBBKKKKBBBBBBBBKKKKBBO.",
        ".ONBKKKKBBO..OBBKKKKBNO.",
        ".ONBBBBBBNO..ONBBBBBBNO.",
        ".OKBBBBBBKO..OKBBBBBBKO.",
        ".OKNNNNNNKO..OKNNNNNNKO.",
        ".OKKKKKKKKO..OKKKKKKKKO.",
        ".OOOOOOOOOO..OOOOOOOOOO.",
      ],
    }],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: 0,
        dy: -5,
        onlyFront: true,
        palette: OP_NAMI_OUTFIT_PALETTE,
        rows: [
          '.ORRRO.',
          'ORGGGRO',
          'ORRRRRO',
          'OPPPPPO',
          '.OOOOO.',
        ],
      },
      {
        kind: 'bitmap',
        dx: 0,
        dy: -5,
        onlyBack: true,
        palette: OP_NAMI_OUTFIT_PALETTE,
        rows: [
          '.ORRRRO',
          '.OPPPPO',
          '.OPPPPO',
          '.OPPPPO',
          '..OOOO.',
        ],
      },
    ],
  },
};

const OP_USOPP_DEF: UnifiedOutfitDefinition = {
  id: 'op_usopp',
  setId: 'op_usopp',
  topId: 'op_usopp_top',
  bottomId: 'op_usopp_bottom',
  hairStyle: 'op_usopp_hair',
  hair: {
    front: [
        {
          ox: 14,
          oy: 5,
          palette: {"O":"#1B120E","A":"#18151A","B":"#2F2624","C":"#725133","D":"#8D602B","E":"#9F6C2F","F":"#B87F3A","G":"#CB7C33","H":"#E19041","I":"#CE9F50","J":"#F8C96E"},
          rows: [
          "..............................OOOOOOOOO............................",
          "..........................OOOOOOOOOOOOOOOO.........................",
          "........................OOOOOOFJJJJJJJGOOOOO.......................",
          ".......................OOOIHHHGHJJJJJHHHGGIOOO.....................",
          ".....................OOOIIHHJJHGHJJJHHIJHGHIIOO....................",
          "....................OOFJJHHJJJJJHHHHHJJJJJHHIFOO...................",
          "...................OOHGHHGJJJJJJHGGHJJJJJJJHGGHOO..................",
          "..................OOJJHGGIJJJJJJHHHGHJJJJJJHGHJJOO.................",
          ".................OOJJJHHHHJJJJJGHJJJHHJJJIGHJHHJJOO................",
          "................OOIJJHHJJHHHJHGHJJJJJHHJHGHJJJHHJIO................",
          "................OIJJJHJJJJHGHGHJJJJJJJGGHJJJJJHGJJIO...............",
          "...............OOGIJHIJJJJJHGGJJJJJJJJHGHJJJJJJHHHGO...............",
          "...............ODGGHGIJJJJJHHGHJJJJJJHHHGHJJJJJJGGGOO..............",
          "...............OFIGGGJJJJJHHJHGHJJJJHHJJJHHJJJJHGGHOO..............",
          "...............OFHGGGIJJJGHJJJJHHJJHHJJJJJGHJJHGHGGFO..............",
          "..............OOGGGIHGHJHHJJJJJJGHHGJJJJJJJHHGGHJHGGO..............",
          "..........OO..OOGGIIIHGGHJJJIJJJHGGIJJJJJJJJGGIIIIEEOO.............",
          ".........OOAOOOOEGFIJDEFGHFOOOOOOOOOOOOOEFHGFEDJIFDDOOOOOOO........",
          "........OOAAAAAODFIJJOOOOO................OOOOOJJIEDOAAOAAOO.......",
          "........OAAAAAAOEIIIFOOO....................OOOFIJIDOAAAAAAO.......",
          ".......OAAAAAAAOFFFOOO........................OODFFFOOAABBBAO......",
          "......OAAAAAAAOEFEOAOO........................OOABDFEOAAAAAOO......",
          "......OAAAAAAAOEDOAAAO........................OAAAOEEOAAAAOO.......",
          "....O.OOAAAAAAODOCABAO........................OAAOOOOOAAAABOOOOO...",
          "...OOOOAAAAAAAAOOFOAOO........................OAACIOOAAAAABAAAAOO..",
          "..OAAAAAAAAAAAAAOIOAO.........................OOAFIOAAAAAAAAAAAAOO.",
          "..OAAAAAAAAAAA...IEAO..........................AACF...AAAAAAAAAAAOO",
          "OOAAAAAAAAAAA....ICAO..........................OABE....AAAAAAAAAAOO",
          "OOAAAAAAAAAA....C.AAO..........................OBBC.....AAAAAAAAOOO",
          "OOAAAAAAAAAA......BBO..........................OBA......AAAAAAAOO..",
          "..OOAAAAAAAA......BBO..........................OAA......AAAAAAOO...",
          "...OOAAAAAAA......AAAO........................OOAA......AAAAAAAO...",
          "...OAAAAAAAAA.C....AAO.........................OBA.....AAAAAAAAOO..",
          "..OOAAAAAAAAAA...BOAO..........................OAO.....AAAAAAAAAO..",
          "..OOAAAAAAAAAAA..OOAAO........................OAAAO...AAAAAAAAAOO..",
          "...OAAAAAAAAAAAAAOAAAO........................OAAAOAAAAAAAAAOOOO...",
          "...OOOOOAAAAAAAAAOAAAOO......................OAAAAOAAAAAAAAOO......",
          ".......OAAAAAAAAAOAAAAO......................OAAAOAAAAAAAAAOO......",
          "......OAAAAAAAAAAOOAAAO......................OAAOOAAAAAAAAAAO......",
          "......OAAAAAAAAAOOOOAAO.......................OOOOOAAAAAAAAAOO.....",
          "......OAAAAAAOAOO..OOO............................OAAAAAAAAAO......",
          ".......OOAAAOOOO..................................OOAOOAAAOO.......",
          "........OOAOO......................................OOOOOAOO........",
          ".........OOO...........................................OOO.........",
          ],
        },
        {
          ox: 45,
          oy: 33,
          palette: {"O":"#1B120E","L":"#FFEAD9","M":"#FCD5B5","S":"#E5AA80","D":"#C8885C"},
          rows: [
          "..OO..",
          ".OLMO.",
          ".OMMO.",
          "OMLMSO",
          "OLLMSO",
          "OMMSSO",
          "OMSSDO",
          ".OSDO.",
          "..OO..",
          ],
        },
    ],
    back: [
        {
          ox: 17,
          oy: 5,
          palette: {"O":"#1B120E","A":"#18151A","B":"#2F2624","C":"#725133","D":"#8D602B","E":"#9F6C2F","F":"#B87F3A","G":"#CB7C33","H":"#E19041","I":"#CE9F50","J":"#F8C96E"},
          rows: [
          ".........................OOOOOOOOOOO..........................",
          "......................OOOOOOOOOOOOOOOOO.......................",
          "...................OOOOEFIJJJJJJJJGGIOOOOO....................",
          "..................OOEIGHJJJJJJJJJJJHHGGGOOO...................",
          "................OOOHGGGHJJJJJJJJJJIHGGIJJJOOO.................",
          "..............OOIJJJHHHHHHJJJJJJIHGHJHHJJJJIOO................",
          ".............OOJJJJHHJJJIHGHJJJHGHJJJJHHJJJJIOO...............",
          "............OOJJJJHGJJJJJJJHHHHHJJJJJJJHHJJJJIOO..............",
          "............OIJJJJGHJJJJJJJJHGGIJJJJJJJJGHJJJJOO..............",
          "...........OOGHIJHHJJJJJJJJJHHHHJJJJJJJJIGHJJHEO..............",
          "...........OIJHGGHJJJJJJJJJHHJJHGIJJJJJJJHGHHHIOO.............",
          "...........OIJIEEHHJJJJJJJHHJJJJHGJJJJJJJJGGHJIOO.............",
          "..........OOIJFDHHGHJJJJJHHJJJJJJHHJJJJJHHHHHJIFO.............",
          "..........OFIIDEJJJHHJJJHHJJJJJJJJHHJJJHGJJJHJIFO.............",
          ".........OOFIFDHJJJJHHIHHJJIIJJJJJJGHHHHJJJJHGHFOO............",
          ".........OEGFDEJJJJJJHGGHJIIJJJJJJJHGGHJJJJJJGGIEO............",
          ".........OOEEDIJJJJJJJGGGIIJJJJJJJJHGGJJJJJJJGEGEO............",
          "..........OOCEIJJJJJJHHHGGJJJJJJJIHHJHHJJJJJIIGEOO............",
          ".........OOOOFIIJJJJHGJJIGHJJJJIIGGIJJGHJJJIIIFDOAOO..........",
          "......OOOOABBFIIIJJJGHJJJIGGIIIIGGIJJJIGIJIIIIFOOAAOOOOO......",
          ".....OOAOABBADFIIIIHHJJJJIGEGIHGGJJJJJJHGHIIIIIOBBBAAAAO......",
          "....OABBABBAAOOIIFGGHIJJIIIGEGGGJJJJJJIFEGGIFFOOAABBAAAOO.....",
          "....OAAAAAAAAAAOOEDEFEOOOOFFEDDFIIIFEOOEDDEEOOAAAABBABBAAOO...",
          "....OOAAAAAAAAAAAAOOOJJJJJIOOIIOOEIIJJJJIOOAAAAAAAAABBBBBAO...",
          "....OOAAAAAAAABAAAAOJJJJJJJIOJJJOIJJJJJJJOAAAABAAAAABBBAAOO...",
          "...OOAAAAABAABBAAAAOJJJJIFEFIJJJIIIEFJJJJOAAABBBAABBBBAAAO....",
          "..OOAAAAABBAABBAAAOIJJJIFDCDFIJIIOCDFIJJJOAAAABBBAABBBBAOO....",
          ".OOAAAAAAABBBBBAAAOIJJJJIFIIEFIFEFIFIJJJJOAAAAABBBAABBBBAOOO..",
          "OOAAAAAABAABBBBAAAAEJJJJJJJIOEIOOIJJJJJJJOAAAAABBBAABBBBAABBOO",
          "OOAAAAAAAAABBBBAAAAOJJJJJIFOOOOBOOIJJJJJIOAAAAABBBAAABAAABBAOO",
          ".OOAAAAAAAABBBBBAAAAOIIIOOOO....OOOOIJJIOAAAABBBBBAAAAAAAAAAOO",
          "..OOAAAAAAAAAABBBAAAAOOOOAOO.....OOAAOOOAAAABBBAAAAAAAAAAAAAOO",
          ".OOAAAAAAAAAAAAAABAAAAAAAAOO.....OAAAAAAAAAABBBAAAAAAAAAAAAOO.",
          "OOAAAAAAAAAAAAAAABBAAAAAAAAO.....OAAAAAAAAAAAAAAAAAAAAAAAOOO..",
          "OAAAAAAAAAAAAAAAABBAAAAAAAAO.....OAAAAAAAABAAAAAAAAAAAAAAO....",
          "OOAAAAAAAAAABAAAABBBAAAAAAO......OOAAAAAABBAAAAAAAAAAAAAAO....",
          ".OOAAAAAAAAAAAAAAABBAAAAAOO.......OOAAAAAABAAAAAAAAAAAAAAAO...",
          "..OOAAAAAAAAAAAAAAAAAAAAAAO........OAAAAAAAAAAAAAAAAAAAAAAO...",
          "..OAAAAAAAAAAAAAAAAAAAAAAAOO......OAAAAAAAAAAAAAAAAAAAAAAAO...",
          "..OAAAAAAAAAAAAAAAAAAAAAAAAO.....OOAAAAAAAAAAAAAAAAAAAAAAOO...",
          "...OAAAOAAAAAAAAAAAAAAAAAAO......OOAAAAAAAAAAAAAAAAAOOAAOO....",
          "...OOOOOOAAAAAAAAAAAAAAOOO........OOOOAAAAAAAAAAAAAAO.OOO.....",
          ".......OOAAAAAAAAAAAAAAAO..........OOOAAAAAAAAAAAAAAOO........",
          ".......OAAAAOAAAAAAOAAAAO............OOAOOAAAAAAAAAAOO........",
          ".......OOAAOOAAAAAAOOOOO..............OOOOAAAAAOOAAOO.........",
          "........OOO..OAAAAOO.....................OOAAAOO.OOO..........",
          ".............OOAAOO........................OOOO...............",
          "..............OOOO............................................",
          ],
        },
    ],
  },
  top: {
    skipSideOutline: true,
    wristRings: {
      ratios: [0.73, 0.80],
      radius: 2.35,
      color: '#FFFFFF',
      outlineColor: OUTLINE,
      highlightColor: '#38BDF8',
    },
    front: [
      {
        // Two brown overalls suspenders + cream diagonal crossbody leather strap over bare chest
        ox: 37,
        oy: 50,
        palette: OP_USOPP_OUTFIT_PALETTE,
        rows: [
          "..OO..............OO..", // y=50: suspender & shoulder strap top
          ".OSSO............OSSO.", // y=51: symmetrical brown suspenders (x=38..40, 55..57)
          ".OWWO............OSSO.", // y=52: diagonal cream bag strap crosses from viewer left shoulder!
          ".OEEWO...........OSSO.", // y=53
          "..OWWWO..........OSSO.", // y=54
          "..OSSWWO.........OSSO.", // y=55
          "..OSSOOWO........OSSO.", // y=56
          "..OSSO.OWWO......OSSO.", // y=57
          "..OSSO..OWWO.....OSSO.", // y=58
          "..OSSO...OWWO....OSSO.", // y=59
          "..OSSO....OWWO...OSSO.", // y=60
          "..OSSO.....OWWO..OSSO.", // y=61
          "..OSSO......OWWO.OSSO.", // y=62
          "..OSSO.......OWWOOSSO.", // y=63
          "..OSSO........OWWWSSO.", // y=64: connects smoothly into waist sash + bag
          ".OSSSSOOOOOOOOOOWWWSO.", // y=65: waist top anchor
        ],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 50,
        palette: OP_USOPP_OUTFIT_PALETTE,
        rows: [
          "..OO..............OO..",
          ".OSSO............OSSO.",
          ".OSSO............OWWO.",
          ".OSSO...........OWEEO.",
          ".OSSO..........OWWWO..",
          ".OSSO.........OWWSSO..",
          ".OSSO........OWOOSSO..",
          ".OSSO......OWWO.OSSO..",
          ".OSSO.....OWWO..OSSO..",
          ".OSSO....OWWO...OSSO..",
          ".OSSO...OWWO....OSSO..",
          ".OSSO..OWWO.....OSSO..",
          ".OSSO.OWWO......OSSO..",
          ".OSSOWWO........OSSO..",
          ".OSSWWWO........OSSO..",
          ".OSWWWOOOOOOOOOOSSSSO.",
        ],
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        // Detailed white waist sash, overalls front bib/pocket flap w/ brass buttons + large round rust-brown satchel (ox=37, oy=65, w=25 => x=37..61)
        ox: 37,
        oy: 65,
        palette: OP_USOPP_OUTFIT_PALETTE,
        rows: [
          ".OOOOOOOOOOOOOOOOOOOO....", // y=65: waist sash top
          ".OWWWWWWWWWWWWWWWWWWWOOO.", // y=66: crisp wrapped white waist sash + bag strap top
          ".OEEEEEEEEEEEEEEEEEEOCCCO", // y=67: sash shade + top of round rust satchel
          ".OWWWWGWWWWWWWGWWWWOCLLCO", // y=68: brass suspender buttons (G) + bag highlight
          "..OOOOWWWWWWWWWOOOOOCCCCC", // y=69: sash bottom + central overalls bib pocket start
          "......OWWSSSWWO....OCCCCC", // y=70: yếm front pocket flap w/ brown trim
          "......OWWMMMWWO....OCCCCD", // y=71: pocket body + gold button
          "......OWWGWGWWO....OCCDDD", // y=72: stitched overalls pocket flap
          "......OEEEEEEE0....OCDDDO".replace('0', 'O'), // y=73: pocket shade + satchel curve
          ".......OOOOOOO......ODDO.", // y=74: crisp bib pocket outline
          ".....................OO..", // y=75: satchel bottom outline
        ],
      },
    ],
    back: [
      {
        ox: 34,
        oy: 65,
        palette: OP_USOPP_OUTFIT_PALETTE,
        rows: [
          "....OOOOOOOOOOOOOOOOOOOO.", // y=65
          ".OOOWWWWWWWWWWWWWWWWWWWWO", // y=66
          "OCCCOEEEEEEEEEEEEEEEEEEEO", // y=67
          "OCLLCOOWWWWWWWWWWWWWWWWWO", // y=68
          "CCCCCOOOOOOOOOOOOOOOOOOO.", // y=69
          "CCCCCO...................", // y=70
          "DCCCCO...................", // y=71
          "DDDCCO...................", // y=72
          "ODDDCO...................", // y=73
          ".ODDO....................", // y=74
          "..OO.....................", // y=75
        ],
      },
    ],
    frontSit: [
      {
        ox: 37,
        oy: 65,
        palette: OP_USOPP_OUTFIT_PALETTE,
        rows: [
          ".OOOOOOOOOOOOOOOOOOOO....",
          ".OWWWWWWWWWWWWWWWWWWWOOO.",
          ".OEEEEEEEEEEEEEEEEEEOCCCO",
          ".OWWWWGWWWWWWWGWWWWOCLLCO",
          "..OOOOWWWWWWWWWOOOOOCCCCC",
          "......OWWSSSWWO....OCCDDD",
          "......OEEEEEEE0....OCDDDO".replace('0', 'O'),
          ".......OOOOOOO......ODDO.",
        ],
      },
    ],
    backSit: [
      {
        ox: 34,
        oy: 65,
        palette: OP_USOPP_OUTFIT_PALETTE,
        rows: [
          "....OOOOOOOOOOOOOOOOOOOO.",
          ".OOOWWWWWWWWWWWWWWWWWWWWO",
          "OCCCOEEEEEEEEEEEEEEEEEEEO",
          "OCLLCOOWWWWWWWWWWWWWWWWWO",
          "CCCCCOOOOOOOOOOOOOOOOOOO.",
          "DCCCCO...................",
          "ODDDCO...................",
          ".ODDO....................",
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#F59E0B',
    shadeColor: '#D97706',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [{
      ox: 36,
      oy: 70,
      palette: OP_USOPP_OUTFIT_PALETTE,
      rows: [
        ".OOOOOOOOOOOOOOOOOOOOOO.", // y=70: mustard-yellow baggy overalls trousers (bib draws cleanly over center!)
        ".OMYYYYYYYYYYYYYYYYYYMO.", // y=71
        ".OYYYYYYYYYYYYYYYYYYYYO.", // y=72
        ".OYYYYYYYYOOOOOYYYYYYYMO", // y=73: center leg rise
        ".OMYYYYYYYO..OYYYYYYYYMO", // y=74
        ".OMYYYYYYMO..OMYYYYYYYMO", // y=75
        ".OMYYYYYYMO..OMYYYYYYYMO", // y=76
        ".OMYYYYYYMO..OMYYYYYYYMO", // y=77
        ".OMYYYYYYMO..OMYYYYYYYMO", // y=78
        ".OAMMMMMMAO..OAMMMMMMAO.", // y=79
        ".OAMMMMMMAO..OAMMMMMMAO.", // y=80
        ".OAMMMMMMAO..OAMMMMMMAO.", // y=81
        ".OAAAAAAAOO..OOAAAAAAAO.", // y=82
        "OOOWWWWWWWOOOWWWWWWWWOOO", // y=83: wide fluffy cream knee/calf cuffs start
        "OWWWWWWWWWWOOWWWWWWWWWWO", // y=84
        "OWWWWWWWWWWOOWWWWWWWWWWO", // y=85
        "OWWEEEEEEWWOOWWWEEEEEEWO", // y=86: folded cream fluff shade
        "OEEEEEEEEEEOOEEEEEEEEEEO", // y=87
        ".OEEEEEEEEO..OEEEEEEEEO.", // y=88
        ".OOOOOOOOOO..OOOOOOOOOO.", // y=89: sits cleanly right atop boots at y=90!
      ],
    }],
    back: [{
      ox: 36,
      oy: 70,
      palette: OP_USOPP_OUTFIT_PALETTE,
      rows: [
        ".OOOOOOOOOOOOOOOOOOOOOO.",
        ".OMYYYYYYYYYYYYYYYYYYMO.",
        ".OYYYYYYYYYYYYYYYYYYYYO.",
        ".OYYYYYYYYOOOOOYYYYYYYMO",
        ".OMYYYYYYYO..OYYYYYYYYMO",
        ".OMYYYYYYMO..OMYYYYYYYMO",
        ".OMYYYYYYMO..OMYYYYYYYMO",
        ".OMYYYYYYMO..OMYYYYYYYMO",
        ".OMYYYYYYMO..OMYYYYYYYMO",
        ".OAMMMMMMAO..OAMMMMMMAO.",
        ".OAMMMMMMAO..OAMMMMMMAO.",
        ".OAMMMMMMAO..OAMMMMMMAO.",
        ".OAAAAAAAOO..OOAAAAAAAO.",
        "OOOWWWWWWWOOOWWWWWWWWOOO",
        "OWWWWWWWWWWOOWWWWWWWWWWO",
        "OWWWWWWWWWWOOWWWWWWWWWWO",
        "OWWEEEEEEWWOOWWWEEEEEEWO",
        "OEEEEEEEEEEOOEEEEEEEEEEO",
        ".OEEEEEEEEO..OEEEEEEEEO.",
        ".OOOOOOOOOO..OOOOOOOOOO.",
      ],
    }],
    frontSit: [{
      ox: 36,
      oy: 70,
      palette: OP_USOPP_OUTFIT_PALETTE,
      rows: [
        ".OOOOOOOOOOOOOOOOOOOOOO.",
        ".OMYYYYYYYYYYYYYYYYYYMO.",
        ".OYYYYYYYYOOOOOYYYYYYYMO",
        ".OMYYYYYYYO..OYYYYYYYYMO",
        ".OAAAAAAAOO..OOAAAAAAAO.",
        "OOOWWWWWWWOOOWWWWWWWWOOO",
        "OWWWWWWWWWWOOWWWWWWWWWWO",
        "OWWEEEEEEWWOOWWWEEEEEEWO",
        ".OOOOOOOOOO..OOOOOOOOOO.",
      ],
    }],
    backSit: [{
      ox: 36,
      oy: 70,
      palette: OP_USOPP_OUTFIT_PALETTE,
      rows: [
        ".OOOOOOOOOOOOOOOOOOOOOO.",
        ".OMYYYYYYYYYYYYYYYYYYMO.",
        ".OYYYYYYYYOOOOOYYYYYYYMO",
        ".OMYYYYYYYO..OYYYYYYYYMO",
        ".OAAAAAAAOO..OOAAAAAAAO.",
        "OOOWWWWWWWOOOWWWWWWWWOOO",
        "OWWWWWWWWWWOOWWWWWWWWWWO",
        "OWWEEEEEEWWOOWWWEEEEEEWO",
        ".OOOOOOOOOO..OOOOOOOOOO.",
      ],
    }],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: 0,
        dy: -7,
        onlyFront: true,
        palette: OP_USOPP_OUTFIT_PALETTE,
        rows: [
          'OOOOOOO',
          'OTTTTTO',
          'OKKKKKO',
          'OKTTTKO',
          'OKKKKKO',
          'OKKKKKO',
          'OOOOOOO',
        ],
      },
      {
        kind: 'bitmap',
        dx: 0,
        dy: -7,
        onlyBack: true,
        palette: OP_USOPP_OUTFIT_PALETTE,
        rows: [
          'OOOOOOO',
          'OKKKKKO',
          'OTTTTTO',
          'OKKKKKO',
          'OKKKKKO',
          'OKKKKKO',
          'OOOOOOO',
        ],
      },
    ],
  },
};

const OP_SANJI_DEF: UnifiedOutfitDefinition = {
  id: 'op_sanji',
  setId: 'op_sanji',
  topId: 'op_sanji_top',
  bottomId: 'op_sanji_bottom',
  hairStyle: 'op_sanji_hair',
  hair: {
    front: [
        {
          ox: 19,
          oy: 2,
          palette: {"O":"#1B120E","A":"#664B27","B":"#8D6728","C":"#9F7224","D":"#B48328","E":"#C89632","F":"#E1B245","G":"#FAD967"},
          rows: [
          "........................OOOOOOOOOO.......................",
          "....................OOOOBEFOFFFEEOOAOOO..................",
          ".................OOOOGGGGGGGGGGGGFOOEFEOOO...............",
          "...............OOOFFFGGGGGGGGGGGGFFGGGGFFOO..............",
          "..............OOFFGGGGGGGGGGGFFFFFGGFFGGGFEOO............",
          "............OOFGGGGGGGGGGFFFGGFFFFGGGFFFGGGFDO...........",
          "...........OOFGGGGFGGGGGEEFGGGGFFGGGGGGFFGGGGDO..........",
          "..........OOFGGGGFGGGGFDEGGGGGGGGGGGGGGGFFFGGGDO.........",
          ".........OOGGGGGFGGGGFDFGGGGGGGGGGGGGGGGGGFGGGGDO........",
          ".........OFGGGGFGGGGGEFGGGGGGGGFGGGGGGGGGGGFGGGGOO.......",
          "........OFGGGGGGGGGGFEGGGGGGGFBBCFGGGGGGGGGGGGGGFO.......",
          ".......OOGGGGGGGGGGFEGGGGGGGGCBBBBGGGGGGGGGGGGGGGOO......",
          "......OOFGGGGGGGGGGFFGGGGGGGFAACBAEGGGGGGFGGGGGGGFOO.....",
          "......OEGGGGGGGGGGGGGGGGGGGGFOABAAEGGGGGGFGGGGGGGGOO.....",
          ".....OOFGGGGFGGGGGGFGGGGGGGFDOABAAOGGGGGGFEGGGGGGGFO.....",
          ".....OFGGGGGFGGGGGFFGGGFGGGFOFABAAOEGGGGGGFFGGGFGGGOO....",
          "....OOFGGGGFFGGGGGEGGGGFGGGCOFABAABCGGGGGGFEGGGGFGGOO....",
          "....OFGGGGGFGGGGGFEGGGGGGGFBBFABAABAFGGGGGGEFGGGFGGFO....",
          "..OOFFFGGGFEFGGGGFEGGGFFGGEOBFABAABAFGGGGGGEEGGGFFGFO....",
          "OOOFFCFGGGFEGGGGGEFGGGFGGGFOBFABAABOEGGGGGGFDGGGFFGGFO...",
          ".OOOOOGGGGEEGGGGGDFGGGFFGGFOBFABAABBBGGGGGGGDFGGGEGGFO...",
          "....OFGGFGEEGGGGGDFGGGEFEDOOCEEDO...BFGGGGGGEEGGGDFGGOO..",
          "....OFGFGGEEGGGGFDGGGGEFGFBBAO.OO...OEGGGGGGEDGGGDEFGFO..",
          "....OFGEGGEDGGGGFEGGGFEFGEACBAAOO...BBFGGFGGFDFGGEECDFEOO",
          "....OGFEGGEDFGGGFEGGGFEFGDABO.AA....OOFGGFGGFDFGGEEDOOOOO",
          "....OFFEFFFEFGGGDFGGGFEEFEO.O....OOOOODGGFFGFEFGFDEEOO...",
          "....OFDDFFFEFGGFDFGGGFDCFEO.AOOOOOO...AFGFFGGFEGFCEEO....",
          "....OEBDFFFFEGGFEGGGFEEBFDO..OOOO.....OFGDFGGEDFFBEEO....",
          "...OCOODFEEGEFGEFGGGFEECEDO...........OEGCEGGEDFEBEEO....",
          "...OOOODFEDGFGFFFGGGEDDCCEO...........OCGCDFGECEDADDO....",
          "......OOFDCGGGGFFGGFECDDODO............CGBCFGEBCCBBCO....",
          "......OEFCDGGGGFFGGFEBEDOOO............CFOOFFEBB.BBCO....",
          "......OEDA.FGGGFFGGFEADOOOO............BDOOEFD..A..OO....",
          ".....OOD.A.EGGFFFGFECABO...............BCOOOFC.....O.....",
          "....OOO...........FDOOOO.................................",
          ],
        },
    ],
    back: [
        {
          ox: 24,
          oy: 3,
          palette: {"O":"#1B120E","A":"#664B27","B":"#8D6728","C":"#9F7224","D":"#B48328","E":"#C89632","F":"#E1B245","G":"#FAD967"},
          rows: [
          "......................OOOOOO....................",
          "...............OOOOOOOOFFFFBOOOO................",
          ".............OOOEFFOCFGGGGGFFFFOOO..............",
          "...........OOOFGGGGGFGGGGGGGGGGFFOOO............",
          ".........OOFGGGGFEFGGGGGGGGGFFFGGGFOO...........",
          "........ODGGGGGEDFGGGGGGFEFGGFFFGGGFOO..........",
          ".......OEGGGGGDEFGGGGFGGGFEFGGGFFGGGFOO.........",
          "......OEGGGGGEEGGGGGFFGGGGFEGGGGGFGGGGOO........",
          ".....OOGGGGGFEGGGGGGEGGGGGGEFGGGGFGGGGGOO.......",
          "....OOGGGGGGFFGGGGGFEGGGGGGFEGGGGGGGGGGFO.......",
          "....OFGGGFFGFGGGGGGEEGGGGGGGEGGGGGGGGGGGOO......",
          "...OEGGGGEGGGGGGGGGEFGGGGGGGFFGGFFGGGGGGFOO.....",
          "...OFGGGEFGGGGGGGGFDFGGGGGGGFFGGFCGGGGFGGOO.....",
          "..OOGGGFCGGGGGGGGGFEGGGGGGGGGFGGGDEGGGFGGFO.....",
          "..OFGGGEDGGGGGGGGGFEGGGGGGGGGFGGGFDFGGFEGGOO....",
          ".OOFGGGDFGGGGGGGGGFEGGGGGGGGGFGGGGCEGGGEGGGO....",
          ".OEGGGFCFGGGGGGFGGFEGGGGGGGGGFGGGGEDGGGEFGFO....",
          ".OEGGGFDGGGGGFGEGGFEGGGGGGGGGGGGGGFDGGGFFGFC....",
          "OOFGGGFEGGGGFEFDGGFEGGGGGGGGGGGGGGGDFGGFFGGEO...",
          "OOGGGGFEGGGGFEFDGGGFGGGGGGGGFFGFGGGDEGGFFGFFOO..",
          "OOGGGGGFGGGGFEFDGGGFGGGGGGGGFFFFGGGDEGGFFGEDFOO.",
          "OEGGFGGGGGGGEEFEGGGFGGGGGGGGFFFFGGGDEGGGGGFODOOO",
          "OFGGFGGGFGGGEFFDGGGFFGGGGGGGEFFDGGGEFGGGGGFOOOO.",
          "OFGGFGGGFGGGEFFDFGGFFGGGGGGGDFFCFGGEGGGGGGFOO...",
          "OFGGFFGGEGGGEFGEFGGFFGGGGGGFDGFCFGFEGGGGFGFOO...",
          "OFGGFFGFDFGGDFGFFGGFEGGGGGGFEGFCFGFFGGGFFGFOO...",
          "OFGGEFGFEFGGDEGGFGGFDGGGGGGEFGECFGGGGGGFFGFOO...",
          "OFGFEEFFEEGGDEGGGGGGDEGGGGFEGGEDGGGFGGGFEFEO....",
          "OEGFEEFFECFGEDGGGGGGEDGGGGEEGGDEGGGFFGGFEFEO....",
          "OOFFEFFFEDEGFCFGGGGGFCFGGGEFGGDFGGGFFGFECEEO....",
          "OOFECFEFEEDEFBFGGGGGFDCGGFFGGFDGGGFEFGFEBEEO....",
          ".OEFOFEEEFECEDEGGGGFEECEGGGGGDDGGGEDFFEEOOEO....",
          ".OEDOEEEDFFEDEDGGGGFEEECFGGGFEEGGGDEFFEDOOOBO...",
          ".OEOOEEECFFEEECEGGGFEEEEDEGGFEFGGFDFFEEDOAOOO...",
          ".OOOODEECEFFEEDCFGGFEEEEEDFGFEFGGDDFFDEDO.......",
          ".OOOOODECDFFEEEDDGGFEEEEEEGFEDEGECEFECEOO.......",
          ".OO..ODECCEFEEEECDGFEEEEEFFFEDFFCDEEEBDOO.......",
          ".....OODCCEEFEEEECDFDEEEEFFEEEFCDEEEDOOOO.......",
          "......OOCCDEFEEEEDCDEEEEEEEEEDDDEEEDDOOO........",
          ".......OOCCCEEEEEEEDDEEEEEEEEDEEEEDDDO..........",
          ".......OODCBDEEEDEEEEEEEEEEEEEDCEECCDO..........",
          ".......OOCOODEEDCEEEDDEEEEEEEECCEDOOOO..........",
          ".......OBOOOODEDODEEDADEEECDDDOOEDO.OO..........",
          ".......OO...ODDBOCDEBOCEEDACDOOODOO.............",
          "............OCCOOOCCOAODECOCDO.OOO..............",
          "............OOO..OOBO.OODOOOOO...O..............",
          "............O.....OOO..OOO..O...................",
          "...................OO..OO.......................",
          ],
        },
    ],
  },
  top: {
    skipSideOutline: true,
    torsoSideBottom: 72,
    sleeves: {
      outlineRadius: 3.65,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        {
          ratio: 0.78,
          radius: 2.75,
          color: '#18181B',
          endCapRadius: 2.6,
          endCapColor: '#27272A',
          cuffRect: { dx: -2, dy: 0, w: 5, h: 1, color: '#FFFFFF' },
        },
        { ratio: 0.74, radius: 2.65, color: '#18181B' },
        { ratio: 0.69, radius: 1.5, color: '#3F3F46', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.3 },
      ],
    },
    front: [
      {
        // Tailored double-breasted black suit coat reaching cleanly over trouser waistband (y=50..72 => ZERO belly gap!)
        ox: 37,
        oy: 50,
        palette: OP_SANJI_OUTFIT_PALETTE,
        rows: [
          "....OO..........OO....", // y=50: shoulders
          "...OBBO..OOOO..OBBO...", // y=51: yellow shirt collar
          "..ODBBBOLYYYYLOBBBDO..", // y=52
          ".ODBBBBOYYSSYYOBBBBDO.", // y=53: tie knot
          ".OBBBBBBOYSSYOBBBBBBO.", // y=54
          "OOBBBBBDYYSSYDBBBBBBOO", // y=55
          "OBBBBBBDHOSSOHDBBBBBBO", // y=56: sharp dark lapels
          "OBBBBBBDDSSSSODBBBBBBO", // y=57
          "OBBBBBBBBBSSBBBBBBBBBO", // y=58: yellow V closes neatly into black jacket
          ".OBBBBBBBBBBBBBBBBBBO.", // y=59
          ".OBBBBBGBBBBBGBBBBBBO.", // y=60: upper gold double-breasted buttons
          ".OBBBBBBBBBBBBBBBBBBO.", // y=61
          ".OBBBBBBBBBBBBBBBBBBO.", // y=62
          ".ODBBBBGBBBBBGBBBBBDO.", // y=63: lower gold double-breasted buttons
          ".ODBBBBBBBBBBBBBBBBDO.", // y=64
          ".ODBBBBBBBBBBBBBBBBDO.", // y=65
          ".ODBBBBBBBBBBBBBBBBDO.", // y=66
          ".ODBBBBBBBSSBBBBBBBDO.", // y=67: center tailored lapel seam
          ".ODBBBBBBBSSBBBBBBBDO.", // y=68
          ".ODDDDDDDDSSDSSSSDDDO.", // y=69: suit pocket/hem shade
          ".OSSSSSSSSSSSSSSSSSSO.", // y=70: overlaps pants cleanly!
          ".OSSSSSSSSSSSSSSSSSSO.", // y=71: crisp tailored jacket hem
          ".OOOOOOOOOOOOOOOOOOOO.", // y=72
        ],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 50,
        palette: OP_SANJI_OUTFIT_PALETTE,
        rows: [
          "....OOOOOOOOOOOOOO....", // y=50
          "...OBBBBBBBBBBBBBBO...", // y=51
          "..OHDDDDDDDDDDDDDDHO..", // y=52
          ".ODBBBBBBBBBBBBBBBBDO.", // y=53
          ".OBBBBBBBBBBBBBBBBBBO.", // y=54
          "OOBBBBBBBBBBBBBBBBBBOO", // y=55
          "OBBBBBBBBBBBBBBBBBBBBO", // y=56
          "OBBBBBBDDDDDDDDDBBBBBO", // y=57
          "OBBBBBBBBBBBBBBBBBBBBO", // y=58
          ".OBBBBBBBBBBBBBBBBBBO.", // y=59
          ".OBBBBBBBBSSBBBBBBBBO.", // y=60
          ".OBBBBBBBBSSBBBBBBBBO.", // y=61
          ".OBBBBBBBBSSBBBBBBBBO.", // y=62
          ".ODBBBBBBBSSBBBBBBBDO.", // y=63
          ".ODBBBBBBBSSBBBBBBBDO.", // y=64
          ".ODBBBBBBBSSBBBBBBBDO.", // y=65
          ".ODBBBBBBBSSBBBBBBBDO.", // y=66
          ".ODBBBBBBBSSBBBBBBBDO.", // y=67
          ".ODBBBBBBBSSBBBBBBBDO.", // y=68
          ".ODDDDDDDDSSDSSSSDDDO.", // y=69
          ".OSSSSSSSSSSSSSSSSSSO.", // y=70
          ".OSSSSSSSSSSSSSSSSSSO.", // y=71
          ".OOOOOOOOOOOOOOOOOOOO.", // y=72
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#18181B',
    shadeColor: '#09090B',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [{ ox: 36, oy: 70, palette: OP_SANJI_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOOOO.",".ODBBBBBBBBBBBBBBBBBBDO.",".OBHBBBBBBBBBBBBBBBBHBO.",".OBBBBBBBBOOOOBBBBBBBBO.",".OBBBBBBBBBOOBBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".OBHBBBBBBO..OBBBBBBHBO.",".OBHBBBBBBO..OBBBBBBHBO.",".OBBBBBBBBO..OBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".ODBBBBBBDO..ODBBBBBBDO.",".ODBBBBBBDO..ODBBBBBBDO.",".ODBBBBBBDO..ODBBBBBBDO.",".ODBBBBBBDO..ODBBBBBBDO.",".ODBBBBBBDO..ODBBBBBBDO.",".ODBBBBBBDO..ODBBBBBBDO.",".ODDDDDDDDO..ODDDDDDDDO.",".ODDDDDDDDO..ODDDDDDDDO.",".OSSSSSSSSO..OSSSSSSSSO.",".OSSSSSSSSO..OSSSSSSSSO.",".OOOOOOOOOO..OOOOOOOOOO."] }],
    back: [{ ox: 36, oy: 70, palette: OP_SANJI_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOOOO.",".ODBBBBBBBBBBBBBBBBBBDO.",".OBHBBBBBBBBBBBBBBBBHBO.",".OBBBBBBBBOOOOBBBBBBBBO.",".OBBBBBBBBBOOBBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".OBHBBBBBBO..OBBBBBBHBO.",".OBHBBBBBBO..OBBBBBBHBO.",".OBBBBBBBBO..OBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".ODBBBBBBDO..ODBBBBBBDO.",".ODBBBBBBDO..ODBBBBBBDO.",".ODBBBBBBDO..ODBBBBBBDO.",".ODBBBBBBDO..ODBBBBBBDO.",".ODBBBBBBDO..ODBBBBBBDO.",".ODBBBBBBDO..ODBBBBBBDO.",".ODDDDDDDDO..ODDDDDDDDO.",".ODDDDDDDDO..ODDDDDDDDO.",".OSSSSSSSSO..OSSSSSSSSO.",".OSSSSSSSSO..OSSSSSSSSO.",".OOOOOOOOOO..OOOOOOOOOO."] }],
    frontSit: [{ ox: 36, oy: 70, palette: OP_SANJI_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOOOO.",".ODBBBBBBBBBBBBBBBBBBDO.",".OBHBBBBBBBBBBBBBBBBHBO.",".OBBBBBBBBOOOOBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".OBHBBBBBBO..OBBBBBBHBO.",".ODBBBBBBDO..ODBBBBBBDO.",".ODBBBBBBDO..ODBBBBBBDO.",".ODDDDDDDDO..ODDDDDDDDO.",".OSSSSSSSSO..OSSSSSSSSO.",".OOOOOOOOOO..OOOOOOOOOO."] }],
    backSit: [{ ox: 36, oy: 70, palette: OP_SANJI_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOOOO.",".ODBBBBBBBBBBBBBBBBBBDO.",".OBHBBBBBBBBBBBBBBBBHBO.",".OBBBBBBBBOOOOBBBBBBBBO.",".OBBBBBBBBO..OBBBBBBBBO.",".OBHBBBBBBO..OBBBBBBHBO.",".ODBBBBBBDO..ODBBBBBBDO.",".ODBBBBBBDO..ODBBBBBBDO.",".ODDDDDDDDO..ODDDDDDDDO.",".OSSSSSSSSO..OSSSSSSSSO.",".OOOOOOOOOO..OOOOOOOOOO."] }],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: 0,
        dy: -6,
        onlyFront: true,
        palette: OP_SANJI_OUTFIT_PALETTE,
        rows: [
          'OOOOOOO',
          'OBBBBBO',
          'OHHHHHO',
          'OBBBBBO',
          'OSSSSSO',
          'OOOOOOO',
        ],
      },
      {
        kind: 'bitmap',
        dx: 0,
        dy: -6,
        onlyBack: true,
        palette: OP_SANJI_OUTFIT_PALETTE,
        rows: [
          'OOOOOOO',
          'OBBBBBO',
          'ODDDDDO',
          'OBBBBBO',
          'OSSSSSO',
          'OOOOOOO',
        ],
      },
    ],
  },
};

const OP_HANCOCK_DEF: UnifiedOutfitDefinition = {
  id: 'op_hancock',
  setId: 'op_hancock',
  topId: 'op_hancock_top',
  bottomId: 'op_hancock_bottom',
  hairStyle: 'op_hancock_hair',
  hair: {
    frontBehind: [
        {
          ox: 14,
          oy: 38,
          palette: {"O":"#1B120E","A":"#1A171F","B":"#26212E","C":"#2B2533","D":"#3D3548","E":"#5B5169","F":"#8F6924","G":"#76676B","H":"#716684","I":"#BD9136","J":"#CEAC5A"},
          rows: [
          "........OB................................................BOO........",
          ".......OOB................................................BBO........",
          ".......OOB................................................BBO........",
          ".......OOB................................................BBO........",
          ".......OBB................................................BBOO.......",
          ".......OBB................................................BABO.......",
          "......OOBB................................................AAAOO......",
          "......OBBA................................................AAABO......",
          ".....OOBAA................................................ABABBO.....",
          ".....OABAA................................................ABBABOO....",
          "....OOBAAA................................................ABBOAAO....",
          "...OOABAOA................................................OABOOAAO...",
          "..OOAAAAOA................................................OAABOOAOO..",
          "..OAOAAOOB................................................OOABOOAAO..",
          ".OOAABAOOB................................................OOABOOOAO..",
          ".OAOAAAOOBBBAAAAAAAAAAO......................OAAAAAAAOABBBOOOBAO.AAOO",
          "OOOOAAO.OABBAAAAAAAOAO........................OOOAAAAAABBAO.OAAO.OAOO",
          "OO.OAAO.OOBBBAOOAAOO............................OOAAAABBAO..OOOO.OOOO",
          "O..OOA...OABBB.......................................BBAAO...OO...OOO",
          ],
        },
    ],
    front: [
        {
          ox: 22,
          oy: 0,
          palette: {"O":"#1B120E","A":"#1A171F","B":"#26212E","C":"#2B2533","D":"#3D3548","E":"#5B5169","F":"#8F6924","G":"#76676B","H":"#716684","I":"#BD9136","J":"#CEAC5A"},
          rows: [
          "...................OOOOOOOOOOOOOOO..................",
          "................OOOOOOOOOOOOOOOOOOOO................",
          "..............OOOOOBBBBBBABBBBBBBOOOOO..............",
          "............OOOBBBBBBBBBBBABBBBBBBBBBOOO............",
          "..........OOOBBBBBBBAAAABBBBBAAABBBBBBBOOO..........",
          ".........OOBBCBBBBBBBBBAABBBAAABCBBBBBBBBOO.........",
          "........OOBCCCBBBBBBBBBBAABAABBBBBBBBBCCCCOO........",
          ".......OOCDDCCBCBBBBBBBBBAAABBBBBBBBBBCCDDDOO.......",
          "......OOCDDDCBCCBBBBBBBBCBABCCBBBBBBBCCCDDDCOO......",
          ".....OOCDDDDBCCCBBBBBOOBBBABCCBOBBBBCDDCCDDDDOO.....",
          ".....OCDDDDCBDDCCBBBOAAOBBBBBOAAOABCDDEDBDDEEDO.....",
          "....OOCEDDDCDEDDCBAOAAAAOBBBAAAAAOACDDEHDCEHHDOO....",
          "....OCDEEECCEEDDCBOAAAAAAOBBAAAAAAOBDEEHECDHHECO....",
          "...OODEHHDCDHEEECBOAAAOAAOBOAOOAOAOACEHHECCEEEDOO...",
          "...OCDHHHDCEHHEDBAAOOOOOOOOOOOBOOAOOBEEEECBDDDDBO...",
          "..OOCEEEECCEHHEDBOOOBBBBBBOOBBBBBOOOBDEDECBCDDDCOO..",
          "..OODEDDDBCEDEECBOBBBBBBBOOBBBBBBBBOBCDDDDBBCCCCOO..",
          "..OBCDCDCBDDCDDBBOBBBBBBBOOBBBBBBBBOBBCCCDAACCBBBO..",
          ".OOBCCCCBBDCCDCBOOBBBCDBBOOBBDCBBBBBOBBBBCBABBBBBO..",
          ".OOBBBBBABCCCCCBOBBBBBCBBOOBBCBBBBBBOBBBBCBABBBBBOO.",
          ".OOBBBBBAABBCBBAOBBBBBBBBOOBBBBBBBBBOBBBCCBAABAABOO.",
          ".OBBBABBOBBBBBBAOBBBBBBBBOOBBBBBBBBBOBABCCBAABAABBO.",
          ".OBBAABAOBBBBABOOBBBBBBBBOOBBBBBBBBBOBBABBBAABAABBO.",
          ".OBBAABAOBBBBABOO....BAO....OAB.....OBBABBBBABAABBO.",
          ".OBBAABAOBBBBABOO....AO......OA.....OBOABBBBOAAABBO.",
          ".OBAAABOABBBAABOO....O........O.....OAOABBBBOAAAABO.",
          ".OBAAAAAABBBAABOO...................OAOABBBBOABAABO.",
          ".OAAAAAAABBBAOBOO...................OAOABBBBOAAAABO.",
          ".OAAAAAOABBBAOBOO...................OOOAABBBOAAAAAO.",
          ".OAAAAAOABBBAOAOO...................OOOAABBBOAAAAAO.",
          ".OAAAAAOAABBAOAOO...................OOOAABBAOAAAAAO.",
          "OOAAAAAOAABBAO........................OOABBAOAAAAAO.",
          "OOAAAOOOAABBAO........................OOABBAOOOAAAO.",
          "OOAAOODOAABBAO........................OOABAAO.OOAAOO",
          "OOAOO..OAABAAO........................OOABAOO..OAAOO",
          "OOAOO..OAAABAO........................OOAAAOO..OOBBO",
          "OOBOO..OOAABAO........................OOAAAOO..OOABO",
          "OOBOO...OAABAO........................OOAAAO...OOABO",
          "..BAOO..OAAAA..............................O..GOAA..",
          "..BAOOO.DOAAA..............................OGOOAAA..",
          "..AAAOOODOOOA..............................OOOOOAA..",
          "..AAOJJOJJOOOO.........................AOIJFOJJOAA..",
          "..AOJJJFIJOOO..........................OOFFOJIJOOA..",
          "..AAFIIOOIOOO..........................OOOFOOIIOAA..",
          "..AAOFFOOIOAOO.........................OOIFAOIOAAA..",
          "..AAOOIAOIOAOO........................OOOJFAOIFAAA..",
          "..AAOIOAOJOAAOO......................OOAOJIAOIIABA..",
          "..BAAIJOOJOAAAO......................OOAOJJCIJFABA..",
          "..BAAIJIJJOAAAOO.....................OAAOIJJJIOABB..",
          "..BAAOIJJIOAAAAO....................OOAAAOIJIFOABB..",
          "..BAAOFIFOAAAAAOO...................OAAAAAOOOOAABB..",
          "..BAAAOOOAAAAAAOO...................OAAAAAAAAAAABB..",
          "..BBAAAAAAAAOAAO....................OOAAAOAAAAAABB..",
          ],
        },
    ],
    back: [
        {
          ox: 15,
          oy: 0,
          palette: {"O":"#1B120E","A":"#1A171F","B":"#26212E","C":"#2B2533","D":"#3D3548","E":"#5B5169","F":"#8F6924","G":"#76676B","H":"#716684","I":"#BD9136","J":"#CEAC5A"},
          rows: [
          "...........................OOOOOOOOOOOOOO.........................",
          "........................OOOOOOOOOOOOOOOOOOO.......................",
          "......................OOOOOABBBBBCCBBBBAOOOO......................",
          "....................OOOBBBBBBBBCBBCBBBBBBBBOOO....................",
          "...................OOABBCCBBAABCBBBBAAABCCCCBOO...................",
          ".................OOOBBBBCCBAABCCBAABBBAABCCCCCOO..................",
          "................OOCCCCCCCBAACCCCCBABBBBABCCCCDCCO.................",
          "................OBCDDCCDCAABCCCCCCBABBBBBBCCCDEDCO................",
          "...............OBCDDCCDDBABCCCCCCBBABCCCBBCCCDEHDOO...............",
          "...............OCEEDDCDDBBCCCCCCCBBBBBCCCBBDDDEHECO...............",
          "..............OODHEEDDDCBCDCCCCCDCBBBBCDDCCDEEEHHDCO..............",
          ".............OODEHHEDEDCBDDCCBCDEDCBBCDDDDCDEHEHHEDO..............",
          ".............OCDHHHEEHDCCDEDCCDDEEDBBCDDEDCCDEEEEEDOO.............",
          "............OOBEHEDEHHDBCEEDDCDEEHDCCCEEHECBCDDCDDDCO.............",
          "............OOCEEDDEHEDBDHHEDCDEHHECCDEHHEDBCDDDCDDCO.............",
          "............OBDEDDCDEECBDHHEDCDEEHECBCDHHHDCCCDCBCCCOO............",
          "............OBCDCCCDDDCBDHHDCCDDDEECBCDEEEDCBBCCBBCCOO............",
          "...........OOBCCCBCCDCBBDEDDCBCDCEECBCCDDDDBBBBBBBBBBO............",
          "...........OBBCCCBCCDCBBDEDCBBCCCDDCBBBCDDCCCBBBBBBBBOO...........",
          "...........OBBBBBBBCCCBBCDDCBBBBCDDCBBBCDDCCCBABBBBBBOO...........",
          "...........OBBBBBBBBCBABCCCBBBBBCCCCCBBBCCCBBBABBBBBBOO...........",
          "..........OOBBBBBCBBBABCBCCBCBCBCCCCCBABCCBBBBAABBBBBBO...........",
          "..........OOBBBABBBBBABBBCCBCBCCBCCCCBABBBBBBBAABBBBBBOO..........",
          "..........OOBBBABBBBBAABBBCBCCCCCCBBBBABBBBCCBAABBBABBOO..........",
          "..........OOBBBABBBBBABBBBBCBBCCBBBBBBABBBBBBBAAABBAABOO..........",
          "..........OOBBBABBBBBABBBBBCCCCCCBBBBBAABBBBBBAAABBAABOO..........",
          "..........OOBBBABBBBAABBBBBBBCCCBBBBBBAABCBBBBBAABBAABOO..........",
          "..........OOBBBABBBBBABBBBBCBCBBBBBBBBAABCCBBBBAABBAABOO..........",
          "..........OOBBAABBBBBABBBBBBBBBBBBBBBBBABCBBBBBAABBAABOO..........",
          "..........OOBBAABBBBAABBBBBBBBBBBBBBBBBABBBBBBBAABBAABOO..........",
          "..........OOBBAABBBBBABBBBBBBBBBBBBBBBBAABBBBBBAABBAABOO..........",
          "..........OOBBAABBBBAABBBBBBBBBBABBBBBBAABBBBBBAAABAAAOO..........",
          "..........OOBBAABBBBAABBBBBBBBBBAABBBBBAAABBBBBAAABAAAOO..........",
          "..........OOBAAABBBBAABBBBBABBBBAABBBBBAAACCBBBAAABAAAOO..........",
          "..........OOBAAABBBBAABBBBBABBBBAABBBBBAAABCBBBAAABBAAOO..........",
          "..........OOBAAABBBBAABBBBAABBBBAAABBBBAAABBBBBAAABBAAOO..........",
          "..........OBBAAABBBBAABBBBAABBBBAAABBBBAAAABBBBBAABBBAAO..........",
          ".........OOBBAABBBBAAABBBBAABBBBAAABCBBAAAABBBBBAABBAABO..........",
          ".........OOBAAABBBBAAABBBBAAABBBAAAABBBBAAAABBBBAAABAAAO..........",
          ".........OOBAAABBBBAABBBBAAAABBBAAAABBBBAAAABBBBAAABBAAOO.........",
          "........OOBBAAABBBAAABBBBAAAABBBAAAAABBBAAAAABBBAAABBAAAO.........",
          "........OOBAAABBBBAAABCBBAAAABBBAAAAABBBAAAAABBBAAABBBAAOO........",
          "........OABAAABBBBAAABBBAAAAAABBAAAAABBBAAAAAABBAAAABBOAAO........",
          ".......OABAAAABBBAAABBBBAAAAAABBAAAAAABBAAAAAABBAAAABBAAAOO.......",
          "......OOBBAOABBBBAAABBBAAAAAAABBAAAAAABBAAAAAABBBAAABBAOAAOO......",
          ".....OOABAOAABBBAAAABBBAAAAAAABBAAAAAABBAAAAAAABBAAAABBOOAAO......",
          "....OOAAAOAABBBBAAABBBBAAAAAAAABAAAAAAABAAAAAAABBAAAABBBOOBAO.....",
          "....OAAAOOAABBBAAAABBBAAAAAAAAABAAAAAAABAAAAAAABBBOAAABBOOOAAO....",
          "...OAAOOOAABBBBAAAABBBAAAAAAAAABAAAAAAAAAAAAAAAABBOOAABBBOOOAAO...",
          "..OAAOOOOAABBBAAAABBBAAAAAAAAAABAAAAAAAAAAAAAAAABBBOAABBAOOOOAAO..",
          ".OOAAO.OAAABBAAAAABBBAAAAAAAAAAAAAAAAAAAAAAAAAAABBBOAAABBOO.OOAOO.",
          "OOAAO..OAABBBAAOABBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBOOAABBAO..OAAOO",
          "OOAAO.OOAABBAAAOABBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBOOAABBBO..OAAOO",
          "OOAOO.OOABBBAAOOABBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBOOOAABBO...OAOO",
          "OOAOO.OOABBBAAOAABBAAAAAAAAAAAAAAAAAAAAAAAAAAOAAABBO.OAABBO...OAOO",
          "OOOOO.OOAOBBAOOABBBAOOAAAAAAAAAAAAAAAAAAAAAAAOAAABBO.OAABAO...OOOO",
          "..OOO.OOAOBBAOOAABBAOOAAAAAAAAAAAAAAAAOAAAAAOOAAABBO.OAABAO..OOO..",
          "...OO..OAOBBAOOOABAAOOAAAAAAAAAAAAAAAOOAAAAAOOAAABBO.OAAAOO..OO...",
          "....OO..OOABAO.OABAAOOAAAAOOAAAAAAAAAOOAAAAAOOAAABOO.OAAAO..OO....",
          "........OOOAAO.OAAAAO.OAAAOOAAAAAAAAOOOAAAAOOOAAAAO..OAOOO........",
          "..........OOAOOOOAAAO.OOAAOOOAAAAAAAO.OAAAOO.OAAAOO..OOO..........",
          "............OOO.OOAAO..OOOOOOOAAAAAO..OAOOO..OAAOO..OO............",
          "..................OOOO...OO.................OOOO..................",
          ],
        },
    ],
  },
  top: {
    skipSideOutline: true,
    front: [
      {
        // Stand-up mandarin collar (y=48..51) + sleeveless fitted magenta-purple sườn xám w/ frog clasps & Kuja emblem (y=52..66)
        ox: 37,
        oy: 48,
        palette: OP_HANCOCK_OUTFIT_PALETTE,
        rows: [
          "....OOO........OOO....", // y=48: high stand-up mandarin collar tips flanking bare neck!
          "....OPHO......OHPO....", // y=49: crisp purple collar border
          "....OPVO......OVPO....", // y=50: bare neck center (.) cleanly shown
          "...OPPPO......OPPPO...", // y=51: collar meets shoulders (bare shoulders x=37..39, 56..58)
          "...OPVVPO....OPVVPO...", // y=52: shallow V neckline
          "..OPPPWWPO..OPPPPPPO..", // y=53: diagonal frog clasps (WW) on upper left chest!
          "..OHPPVPPPOOPPWLLWPO..", // y=54: frog clasps + right-chest Kuja skull medallion start
          "..OHPVWVVPPPPWLKKLWO..", // y=55: clasp + skull eyes (KK)
          "..OPPPVVPPPPPWLWWLPO..", // y=56: medallion base
          "...OHPPPPPPPPPMLLMPDO.", // y=57: sculpted bust/ribcage waist contour
          "...OPPPPPPPPPPPPPPPDO.", // y=58: fitted waist (x=40..56)
          "...ODPPPPPPVVPPPPPPDO.", // y=59: magenta silk sheen
          "...ODPPPPPVWWVPPPPPDO.", // y=60: waist Kuja ornament motif
          "...ODPPPPPVLMVPPPPPDO.", // y=61
          "...ODDPPPPPVVPPPPPDDO.", // y=62
          "...ODDPPPPPPPPPPPPDDO.", // y=63
          "..ODPPPPPLWWLPPPPPPPDO", // y=64: hip curve + lower Kuja emblem start
          "..OHPPPPLMKKMLPPPPPPDO", // y=65: skull eyes
          "..OHPPPPLWWWWLPPPPPPDO", // y=66: connects seamlessly into fitted cheongsam skirt!
        ],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 48,
        palette: OP_HANCOCK_OUTFIT_PALETTE,
        rows: [
          "....OOOOOOOOOOOOOO....", // y=48: stand-up back collar
          "....OPHHHHHHHHHHPO....", // y=49
          "....OPVVVVVVVVVVPO....", // y=50
          "...OPPPPPPPPPPPPPPO...", // y=51
          "...OHPPPPPPPPPPPPHO...", // y=52
          "..OPPPPPPLWWLPPPPPPO..", // y=53: upper back Kuja emblem
          "..OHPPPPLMKKMLPPPPPO..", // y=54
          "..OHPPPPPLWWLPPPPPDO..", // y=55
          "..OPPPPPPPPPPPPPPPDO..", // y=56
          "...OPPPPPPPPPPPPPDO...", // y=57
          "...ODPPPPPPPPPPPPDO...", // y=58
          "...ODPPPPVVVVPPPPDO...", // y=59
          "...ODPPPLWWWWLPPPDO...", // y=60
          "...ODPPPLMKKMLPPPDO...", // y=61
          "...ODDPPPLWWLPPPDD0...".replace('0', 'O'), // y=62
          "...ODDPPPPPPPPPPDDO...", // y=63
          "..ODPPPPPPPPPPPPPPPDO.", // y=64
          "..OHPPPPPPWWPPPPPPPDO.", // y=65
          "..OHPPPPPLWWLPPPPPPDO.", // y=66
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#581C87',
    shadeColor: '#3B0764',
  },
  bottomSkirt: {
    front: [{
      // Sleek fitted column sườn xám (ox=34, oy=66, w=28 => x=34..61, NO wide white cape!), bare leg high slit on viewer left + pale lavender fur bottom hem!
      ox: 34,
      oy: 66,
      palette: OP_HANCOCK_OUTFIT_PALETTE,
      rows: [
        ".....OHPPPPPPPPPPPPPPDO.....", // y=66: hip contour (x=39..56)
        "....OHPPPPPPPPPPLWLPPPDO....", // y=67: Kuja emblem on right hip
        "....OPPPPPPPPPPLMKKMLPDO....", // y=68
        "....OPPPPPPPPPPPWWWWLPDO....", // y=69
        "....OPPPVVPPPPPPPMMMPPDO....", // y=70: fitted hip silhouette
        "...ODPPPVPPPPPPPPPPPPPPDO...", // y=71
        "...ODPPPPPPPPPPPPPPPPPPDO...", // y=72
        "...ODPPPKPPPPPPPLWWLPPPDO...", // y=73: covers bottomUnder cleanly!
        "...ODPPPKKPPPPPLMKKMLPPDO...", // y=74: diagonal slit fold starts
        "...ODPPKDKPPPPPPWWWWLPPDO...", // y=75: high slit seam curves across hip
        "..ODPKO.OKPPPPPPPMMMPPPDO...", // y=76: slit opens cleanly right below hip bottomUnder!
        "..ODKO...OKPPPPPPPPPPPPDO...", // y=77: exposed bare thigh/leg on viewer's left!
        ".ODKO.....OKPPPPPPVVPPPDO...", // y=78
        ".OKKO.....OKPPPPLWWLPPPDO...", // y=79: tall bare leg slit + large lower Kuja skull-sun emblem
        ".OKKO......OKPPLMKKMLPPDO...", // y=80
        ".OKKO......OKPPPLWWWWLPDO...", // y=81
        ".OMO.......OKPPPPPMMMPPDO...", // y=82: pale lavender fur starts peeking behind calf & along bottom edge
        "OEEO.......OEEPPPPPPPPPEEO..", // y=83: fluffy pale-lavender fur hem!
        "OLMO.......OELLWWWWWWLLMEO..", // y=84: plush lavender fur trim
        "OMMO.......OOMMLLLLLLMMMEO..", // y=85: fluffy fur bottom
        ".OO.........OOOOOOOOOOOOO...", // y=86: crisp scalloped hem above dark purple pumps!
      ],
    }],
    back: [{
      ox: 34,
      oy: 66,
      palette: OP_HANCOCK_OUTFIT_PALETTE,
      rows: [
        ".....OHPPPPPPPPPPPPPPDO.....",
        "....OHPPPPPLWWLPPPPPPPDO....",
        "....OPPPPPLMKKMLPPPPPPDO....",
        "....OPPPPPPLWWLPPPPPPPDO....",
        "....OPPPPPPPPPPPPPPPPPDO....",
        "...ODPPPPPPPPPPPPPPPPPPDO...",
        "...ODPPPPPPPPPLWWLPPPPPDO...",
        "...ODPPPPPPPPLMKKMLPPPPDO...",
        "..ODPPPPPPPPPPWWWWLPPPPPDO..",
        "..ODPPPPPVVPPPMMMMPPPPPPDO..",
        "..ODPPPPPVVPPPPPPPPPPPPPDO..",
        ".ODPPPPPPPPPPPPPPPPPPPPPPDO.",
        ".OKPPPPPPPPPPPPPPPPPPPPPPDO.",
        ".OKPPPPPPPLWWLPPPPPPPPPPPDO.",
        ".OKPPPPPPLMKKMLPPPPPPPPPPDO.",
        ".OKPPPPPPPLWWLPPPPPPPPPPPDO.",
        ".OMPPPPPPPMMMMPPPPPPPPPPPDO.",
        "OEEPPPPPPPPPPPPPPPPPPPPPPPEO",
        "OELLWWWWWWLLLLWWWWWWLLLLLMEO",
        "OOMMLLLLLLMMMMLLLLLLMMMMMEEO",
        ".OOOOOOOOOOOOOOOOOOOOOOOOOO.",
      ],
    }],
    frontSit: [{
      ox: 34,
      oy: 66,
      palette: OP_HANCOCK_OUTFIT_PALETTE,
      rows: [
        ".....OHPPPPPPPPPPPPPPDO.....",
        "....OHPPPPPPPPPPLWLPPPDO....",
        "....OPPPPPPPPPPLMKKMLPDO....",
        "....OPPPVVPPPPPPWWWWLPDO....",
        "...ODPPPOPPPPPPPPPPPPPPDO...",
        "..ODPKO...OKPPPLWWLPPPDO....",
        "..OKKO.....OKPPLMKKMLPPDO...",
        "OEEOO.......OEELLLLLLLEEO...",
        "OMMO........OOMMMMMMMMMEO...",
        ".OO..........OOOOOOOOOOO....",
      ],
    }],
    backSit: [{
      ox: 34,
      oy: 66,
      palette: OP_HANCOCK_OUTFIT_PALETTE,
      rows: [
        ".....OHPPPPPPPPPPPPPPDO.....",
        "....OHPPPPPLWWLPPPPPPPDO....",
        "....OPPPPPLMKKMLPPPPPPDO....",
        "....OPPPPPPPPPPPPPPPPPDO....",
        "...ODPPPPPPPPPPLWWLPPPPDO...",
        "..ODPPPPPPPPPPLMKKMLPPPDO...",
        "..ODPPPPPPPPPPPLWWLPPPPDO...",
        "OEEPPPPPPPPPPPPPPPPPPPPPEO..",
        "OELLLLLLMMMMLLLLLLMMMMMEEO..",
        ".OOOOOOOOOOOOOOOOOOOOOOOO...",
      ],
    }],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: 0,
        dy: -4,
        onlyFront: true,
        palette: OP_HANCOCK_OUTFIT_PALETTE,
        rows: [
          'O.....O',
          'ODPPPDO',
          'OKKKKDO',
          '.OOOOO.',
        ],
      },
      {
        kind: 'bitmap',
        dx: 0,
        dy: -4,
        onlyBack: true,
        palette: OP_HANCOCK_OUTFIT_PALETTE,
        rows: [
          '.OOOOO.',
          '.ODPDO.',
          '.OKKKO.',
          '..OOO..',
        ],
      },
    ],
  },
};

const OP_SHANKS_DEF: UnifiedOutfitDefinition = {
  id: 'op_shanks',
  setId: 'op_shanks',
  topId: 'op_shanks_top',
  bottomId: 'op_shanks_bottom',
  hairStyle: 'op_shanks_hair',
  hair: {
    front: [
        {
          ox: 21,
          oy: 1,
          palette: {"O":"#1B120E","A":"#5D0C12","B":"#6A1218","C":"#7E141C","D":"#911921","E":"#9C1D24","F":"#A12127","G":"#B8282E"},
          rows: [
          ".........................OOOOOOO......................",
          "...................OOOOOOOOOOOOOOOO...................",
          ".................OOODDFFCEGGFFGFFEOOO.................",
          "...............OOEFFEDDEFEFGGGGGFFFGGOOO..............",
          "............OOOEFGGGGGECDFFGGGGDCDFGGFGOO.............",
          "...........OOFGGGGGGGGGGEEGGGFDEFGGGGGGGFOO...........",
          "..........OOGGGGGEDDFGGGGFGGFDFGGGGFFGGGGGOO..........",
          ".........OOGGGFDCCCCCCEGGGGGFFGGGFDCCDDFGGGDO.........",
          "........OOGGGFDEGGGGFDCDGGGGGGGFCCDFGGGFFGGGOO........",
          ".......OOFGGFFGGGGGGGGGFFGGGGGFCDFGGGGGGGGGGFOO.......",
          ".......OFGGGGGGGFFGGGGGGGGGGGFDEGGGGGGFGGGGGGEO.......",
          "......OFGGGGGGGFGGGGGGGGGGGGGFFGGGGGGGFFGGGGGFO.......",
          "......OGGGGGGGFGGGGFCBBCEGGFFFECBCFGGGGFFGGGGGDO......",
          ".....ODGGGGGGGFGGGGBAABBADFEECAABABGGGGGEFGGGGFOO.....",
          ".....OFGGGGGGEGGGGCACBABBADDCABBABACGGGGFDGGGGGFO.....",
          ".....OFGFFGGEEGGGDAAAABABABDAABABBAAFGGGGEFGGGGFCO....",
          "....OOGGEGGGEFGGGCAAAABABAADAABABBAODGGGGFEGGFGGCO....",
          "...OOFGEDGGGEGGGEAAAAABFGAADAGFABBAACGGGGGCFGFFGCO....",
          "...OFGFCDGGFEGGGDOAAAABABAADAABABBAAAFGGGGCFGGEGCO....",
          "..OEFDDCEGGEEGGGCCAAAABABAADAABABBAAAEGFFGCEGGCEDO....",
          ".OCECBECFGGDFGGGCCAAAABABAADAABABBAAADGEFGDEGGCCFO....",
          ".OCCOEEDGGGDFGGFCCAAAABABAADAABABBAAACGDFGDEFGEBDDO...",
          "OBBOOFDDGGFDGFGDO......DBO..OBD.....ACGDFGDDEFEBBEDO..",
          "OOOOOFCDGGFDGEGDO......BO....OB.....ACFDFFEDDFECOODBOO",
          "OO.ODECDGGEDGDFDO......O......O.....ADEDFEFCDFFCCOOOOO",
          "OO.ODDCCGGEEGCEDO...................AEDEEDGCCDFCBO....",
          "...OCDCBGGCDGDDFB...................AFBFDDGEBCFCBO....",
          "...OOFCCGFBDGDOFO...................ADBFCBFGBBDECO....",
          "....OFCCGFADFDOCD...................CDDGDBDGCACDDO....",
          "...ODDACGDACECOBE..................OCACGDACEFBACDBO...",
          ".OOCCBOEFBAAFDOAO..................OA.AFDAACEDAACCOO..",
          ".OOOOOOECABBECO.O..................O..OEFAAABCCOOOOO..",
          "..OO.OCCA..ODB..O......................BFCO.ACDCO.....",
          "......BA....CB..O......................OBD...ABC.O....",
          "....OBCA....AA..........................OA.....BBO....",
          "....OBB.....OA..........................OAA.....BO....",
          "....OA.A....OOO.........................OO.......O....",
          "....O............................................O....",
          ".....O................................................",
          ],
        },
    ],
    back: [
        {
          ox: 23,
          oy: 1,
          palette: {"O":"#1B120E","A":"#5D0C12","B":"#6A1218","C":"#7E141C","D":"#911921","E":"#9C1D24","F":"#A12127","G":"#B8282E"},
          rows: [
          "...................OOOOOOOOOOOO...................",
          "................OOOOOOOOOOOOOOOOOO................",
          "..............OOOFFFFFCFGGGGGGEEFOOO..............",
          ".............OOFGGGGFEFGGGGGGFFGGGFDOO............",
          "...........OOFGGGGGEDGGGGGGGGFEFGGGGFOOO..........",
          ".........OOFFGGGGFDDGGGGEFGGGGFDFGGGGGFOO.........",
          "........OOFGGGGGGDDGGGGFDGGGGGGEDGGGGGGGOO........",
          "........OFGGFGGGGDGGGGGDEGGGGGGGDFGGGFGGGO........",
          ".......OFGGFFGGGFFGGGGGCFGGGGGGGFEGGGEFGGFO.......",
          ".......OGGFEGGGFEGGGGGFDGGGGGGGGGEGGGGEGGGO.......",
          "......OFGGDGGGGFFGGGGGFEGGGGGGGGGEFGGGEGGGDO......",
          "......OGGGCGGGGEGGGGGGFFGGGGGGGGGFEGGGFFGGFO......",
          ".....ODGGEEGGGGFGGGGGGEFGGGGGGGGGGEGGGGDGGGFO.....",
          "....OOFGGDGGGGEEGGGGGGDFGGGGGGGGGGEFGGGDFGGGOO....",
          "...OOFGGGDGGGGDFGGGGGFDGGGGGGGGGGGDEGGGEFGGGFO....",
          "...OEGGGGEGGGFDGGGGGGGDGGGGGGGGGGGEEGGGEGGGGGOO...",
          "..ODGGGGEFGGGFFGGGGGGGDGGGGGGGGGGGEEGGGEFGGGGDO...",
          ".OOFEGGGEFGGGEEGGGGGGGDGGGGGGGGGGGFFGGGDFGGGGFO...",
          ".OEDDGGGEEGGGEEGGGGFGFDGGGGGGFFGGGEFGGGDFGGFGGO...",
          "OOCOFGGGDEGGGEDGGGGFFGDFGGGGGEFGGGEFGGGDGGGFFGO...",
          "OOOOFFGGEEGGGEDGGGGEDGEFGGGGGEEGGGEGGGFCFGGFDGO...",
          "OOOOFEGGFEGGGEDGGGGFDGEFGGGGGFDGGGFGGGGCFGGFDDO...",
          "OOOEEEGGFEGGGEDGGGGGCFFDGGGGGFCFGGGGGGGCEGGGCCOO..",
          "O.ODDEGGGDGGGFCGGGGGDDFDGGGGGFCEGGGGFGGCDGGGEBDOOO",
          "..OCCEGFFEFGGGDEGGGGFCFDFGGGGGCDFGGGFGGDCFGGGOOOO.",
          "..OCCEGFEFDGGGEDGGGFGDCDEGGGGGDCEGGGEFGFBFFGGFO...",
          "..OBBEGFDGDEGGFDGGGFFGCDDGGGGGFCDFGGEDGGCDFFGFO...",
          "...OOEGDDGFCFGGEEGGFDGFCCEGGGGGCCEGGFCFGFCCDFEO...",
          "...OOEFCCGFCDGGGDFGGEEGFCCFGGGGDCDGGGCEGGDACECO...",
          "....OFFBDGGEBEGGFFGGFDFGFDCFGGGFCDFGGCCFGEABDDO...",
          "...OCFCADGGFCBFGGFFGGDDFGGFGGGGFBDFGGCBFGFCACDO...",
          "OOOOECBAEGGECBCGGGEFGDCEGGGGFFGFBDFGGCCEGFCBOCCOO.",
          "OOOCCBOADGFDBCBEGGDFGECDFGGGFEGFBDEGFCCEGEBBOOAO..",
          "..OOOOABCGFCCCBCGGDDGFBCDGGGEDGDBCEGEBCEGCBBO.....",
          ".....OBCBEFCCCBBFGCCFFBCDFGGDCFCCDFGDBCEDBCAO.....",
          ".....OCCABFCCCCAEFBCFEBCCEGFDCDBCDGFCBCDBCDOO.....",
          ".....OCCBACDCCCADDBDFDCCCDGFCCCBCEFCBBCCACDO......",
          ".....OCCABABBCCBDABDECCCCDFDCBBCCEDCBBBBBBDO......",
          ".....OBBOBBBBCCCBBCDDCCCCDECCBCCCDCCBABCCOCO......",
          ".....OBOOACCCCAABCCCCCCBCCCCBBCCCCCBCCCBOOOOO.....",
          ".....OA..OBCBBBBCBCCCCCBCCCCBCCCCCBACCCBO..OO.....",
          "......O..OOBBABCCACCCCCACCCCBCBACCBOCCBOO.........",
          "......O...OBBOOCCACCCACABCCCABABCCAOBCBO..........",
          "...........OBOOBCOACBABAOCCCABOACBOOACBO..........",
          "...........OO.OBBOOBOOBBOBCCAAOAAO..OABO..........",
          "...........O..OOO.OBO.OOOOOCBOAOO.....OO..........",
          "..............OO..OO...OO.OOAO....................",
          "...........................OOO....................",
          ],
        },
    ],
  },
  behindBody: {
    front: [
      {
        ox: 29,
        oy: 52,
        palette: OP_SHANKS_OUTFIT_PALETTE,
        rows: ["......OOOOOOOOOOOOOOOOOOOOOOOOOO......",".....OCHHHHHHHHHHHHHHHHHHHHHHHHCO.....","....OCCHCCCCCCCCCCCCCCCCCCCCCCCCHO....","...OCHCCCCCCCCCCCCCCCCCCCCCCCCCCCHO...","..OCHCVPCCCCCCCCCCCCCCCCCCCCCCCCPVHO..","..OCCVPCCCCCCCCCCCCCCCCCCCCCCCCCCPVCO.",".OCHCVPCCCCCCCCCCCCCCCCCCCCCCCCCCPVHO.",".OCCVPCCCCCCCCCCCCCCCCCCCCCCCCCCCCPVCO",".OCVVPCCCCCCCCCCCCCCCCCCCCCCCCCCCCPVVO","OOCCVPCCCCCCCCCCCCCCCCCCCCCCCCCCCCPVCO","OCHCVPCCCCCCCCCCCCCCCCCCCCCCCCCCCCPVHO","OCCVVPCCCCCCCCCCCCCCCCCCCCCCCCCCCCPVVO","OCCVPCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCPVO","OCVVPCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCPVO","OCCVPCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCPVO","OCVVPCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCPVO","OCCVPCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCPVO","OCVVPDCCCCCCCCCCCCCCCCCCCCCCCCCCCCDPVO","OCVVPDCCCCCCCCCCCCCCCCCCCCCCCCCCCCDPVO","ODVVPDCCCCCCCCCCCCCCCCCCCCCCCCCCCCDPVO","ODVVPOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOPVO",".ODVPO............................OPVO",".ODVPO............................OPDO",".ODPPO............................OPPO","..ODPO............................ODPO","..ODPO............................ODPO","..OODO............................OODO","...OO..............................OO."],
      },
    ],
  },
  top: {
    skipSideOutline: true,
    torsoSideBottom: 68,
    sleeves: {
      outlineRadius: 3.65,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        {
          ratio: 0.78,
          radius: 2.75,
          color: '#1E1B2E',
          endCapRadius: 2.6,
          endCapColor: '#2E2945',
          cuffRect: { dx: -2, dy: 0, w: 5, h: 1, color: '#FFFFFF' },
        },
        { ratio: 0.74, radius: 2.65, color: '#1E1B2E' },
        { ratio: 0.69, radius: 1.5, color: '#2E2945', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.3 },
      ],
    },
    front: [
      {
        ox: 37,
        oy: 50,
        palette: OP_SHANKS_OUTFIT_PALETTE,
        rows: ["....OO..........OO....","...OCCO........OCCO...","..OCCHCO......OCHCCO..",".OCCHCCWO....OWCCHCCO.",".OCCCCCWWO..OWWCCCCCO.","OOCVCCCWWEOOEWWCCCVCOO","OCCVCCCCWWOOWWCCCCVCCO","OCCPCCCCWWWEWWCCCCPCCO",".OCVCCCCWWWWWWCCCCVCO.",".OCVCCCCWWEWWWCCCCVCO.",".OCPCCCCWWWWWWCCCCPCO.",".ODPCCCCEWEEWECCCCPDO.","..OOCCCCWWWWWWCCCCOO..","..OOWWWWWWWWWWWWWWOO..","...ORRRRRRRRRRRRRRO...","...OMRRRRRRRRRRRMMO...","...ORRRRRRRRRRRRRRO...","...ORRRRRRRRRRRRRRO...","...OKKKKKKKKKKKKKKO...","...OKKKKKKKKKKKKKKO...","...OOOOOOOOOOOOOOOO..."],
      },
    ],
    back: [
      {
        ox: 29,
        oy: 50,
        palette: OP_SHANKS_OUTFIT_PALETTE,
        rows: ["...........OOOOOOOOOOOOOOOO...........",".........OOCHHHHHHHHHHHHHHCOO.........","........OCHCCCCCCCCCCCCCCCCCHO........",".......OCHCCCCCCCCCCCCCCCCCCCHO.......","......OCCHCCCHCCCCCCCCCCCHCCCCHO......",".....OCHCCCCCCCCCCCCCCCCCCCCCCHO......","....OCHCCCCCCCCCCCCCCCCCCCCCCCCCHO....","...OCHCHCCCCCCCCCCCCCCCCCCCCCCCHCHO...","..OCHCCCCCCCCCCCCCCCCCCCCCCCCCCCCCHO..","..OCCCCCCCCCHCCCCCCCCCCCCCHCCCCCCCCO..",".OCHCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCHO.",".OCCCCCCCCCHCCCCCCCCCCCCCCCHCCCCCCCCO.",".OCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCO.","OOCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCOO","OCCCCCCCCCHCCCCCCCCCCCCCCCCCHCCCCCCCCO","OCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCO","OCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCO","ODCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCDO","ODCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCDO","ODDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDO"],
      },
    ],
  },
  topSkirtOverlay: {
    back: [{ ox: 29, oy: 70, palette: OP_SHANKS_OUTFIT_PALETTE, rows: ["ODCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCDO","ODCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCDO","ODCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCDO","ODCCCCCHCCCCCCCCCCCCCCCCCCCCCCCHCCCCDO","ODCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCDO","ODDDDDCCCCCCCCCCCCCCCCCCCCCCCCCCDDDDDO",".ODDDDDCCCCCCCCCCCCCCCCCCCCCCCCDDDDDO.",".ODDDDDDCCCCCCCCCCCCCCCCCCCCCCDDDDDDO.","..ODDDDDDCCCCCDDDDCCCCCCDDDDCCDDDDDO..","..OODDDDDDCCDOOOOOODDDDOOOOODDDDDDOO..","...OODDDDDDOO......OOOO......OODDDO...","....OOODDDO...................OODO....","......OOOO......................O....."] }],
    backSit: [{ ox: 29, oy: 70, palette: OP_SHANKS_OUTFIT_PALETTE, rows: ["ODCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCDO","ODCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCDO","ODDDDDCCCCCCCCCCCCCCCCCCCCCCCCCCDDDDDO",".ODDDDDDCCCCCCCCCCCCCCCCCCCCCCDDDDDDO.","..ODDDDDDCCCCCDDDDCCCCCCDDDDCCDDDDDO..","...OODDDDDDOO......OOOO......OODDDO...","....OOODDDO...................OODO...."] }],
  },
  bottomUnder: {
    color: '#7F1D1D',
    shadeColor: '#450A0A',
  },
  bottomSkirt: {
    front: [{ ox: 36, oy: 70, palette: OP_SHANKS_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOOOO.",".OKRRRRRRRRRRRRRRRRRRKO.",".ORRYRRRRRRRRRRRRRRYYRO.",".ORRGRRRRROOOORRRRRRGRO.",".ORRRRRRRRROORRRRRRRRRO.",".ORRYGRRRRO..ORRRRYGRRO.",".ORRRRRRRRO..ORRRRRRRRO.",".OKRRRRGYRO..OKRRRYGRKO.",".OKRRRRRRKO..OKRRRRRRKO.",".OKRRYRRRKO..OKRRRRGYKO.",".OKRRRRRRKO..OKRRRRRRKO.",".OKRGRRRRKO..OKRGYRRRKO.",".OKRRRRRRKO..OKRRRRRRKO.",".OKKKKKKKKO..OKKKKKKKKO.",".OOOOOOOOOO..OOOOOOOOOO."] }],
    back: [{ ox: 36, oy: 70, palette: OP_SHANKS_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOOOO.",".OKRRRRRRRRRRRRRRRRRRKO.",".ORRYRRRRRRRRRRRRRRYYRO.",".ORRGRRRRROOOORRRRRRGRO.",".ORRRRRRRRROORRRRRRRRRO.",".ORRYGRRRRO..ORRRRYGRRO.",".ORRRRRRRRO..ORRRRRRRRO.",".OKRRRRGYRO..OKRRRYGRKO.",".OKRRRRRRKO..OKRRRRRRKO.",".OKRRYRRRKO..OKRRRRGYKO.",".OKRRRRRRKO..OKRRRRRRKO.",".OKRGRRRRKO..OKRGYRRRKO.",".OKRRRRRRKO..OKRRRRRRKO.",".OKKKKKKKKO..OKKKKKKKKO.",".OOOOOOOOOO..OOOOOOOOOO."] }],
    frontSit: [{ ox: 36, oy: 70, palette: OP_SHANKS_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOOOO.",".OKRRRRRRRRRRRRRRRRRRKO.",".ORRYRRRRRRRRRRRRRRYYRO.",".ORRGRRRRROOOORRRRRRGRO.",".ORRYGRRRRO..ORRRRYGRRO.",".OKRRRRGYRO..OKRRRYGRKO.",".OKRGRRRRKO..OKRGYRRRKO.",".OKKKKKKKKO..OKKKKKKKKO.",".OOOOOOOOOO..OOOOOOOOOO."] }],
    backSit: [{ ox: 36, oy: 70, palette: OP_SHANKS_OUTFIT_PALETTE, rows: [".OOOOOOOOOOOOOOOOOOOOOO.",".OKRRRRRRRRRRRRRRRRRRKO.",".ORRYRRRRRRRRRRRRRRYYRO.",".ORRGRRRRROOOORRRRRRGRO.",".ORRYGRRRRO..ORRRRYGRRO.",".OKRRRRGYRO..OKRRRYGRKO.",".OKRGRRRRKO..OKRGYRRRKO.",".OKKKKKKKKO..OKKKKKKKKO.",".OOOOOOOOOO..OOOOOOOOOO."] }],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: 0,
        dy: -4,
        onlyFront: true,
        palette: OP_SHANKS_OUTFIT_PALETTE,
        rows: [
          'OC...CO',
          'ODCCCD0'.replace('0', 'O'),
          'OCCCCCO',
          'OOOOOOO',
        ],
      },
      {
        kind: 'bitmap',
        dx: 0,
        dy: -4,
        onlyBack: true,
        palette: OP_SHANKS_OUTFIT_PALETTE,
        rows: [
          'OCCCCCO',
          'ODDDDDO',
          'OOOOOOO',
        ],
      },
    ],
  },
};

// ============================================================================
// PINKBOY & ICEWINTER PREMIUM SETS (WITH CROPPED HAIRS FROM REFERENCE)
// ============================================================================
const PINKBOY_OUTFIT_PALETTE: Record<string, string> = {
  O: OUTLINE,
  D: '#3E1C2D',
  M: '#5A2942',
  K: '#260E1B',
  P: '#F7A8CA',
  L: '#FDD5E6',
  R: '#D9729D',
  S: '#CBD5E1',
  W: '#FFFFFF',
  C: '#64748B',
  H: '#FF5C9D',
  G: '#FFA6CA',
  B: '#BE2560',
  N: '#1E3052',
  U: '#334E7D',
  J: '#5173AB',
  I: '#6F93CC',
  F: '#F9A8D4',
  V: '#F472B6',
  E: '#BE185D',
  Q: '#94A3B8',
};

const PINKBOY_VFX_SPEC: UnifiedOutfitVfxSpec = {
  hairFrontSparkles: [
    { x: 61, y: 27, period: 1700, phase: 0.12, kind: 'jewel', tone: 'pink' },
    { x: 35, y: 18, period: 2100, phase: 0.55, kind: 'bling', size: 'small', tone: 'gold' },
  ],
  hairBackSparkles: [
    { x: 60, y: 28, period: 1750, phase: 0.28, kind: 'jewel', tone: 'pink' },
  ],
  chestFrontSparkles: [
    { x: 47, y: 55, period: 1600, phase: 0.18, kind: 'jewel', tone: 'pearl' },
    { x: 52, y: 58, period: 1450, phase: 0.48, kind: 'jewel', tone: 'pink' },
    { x: 38, y: 74, period: 1900, phase: 0.80, kind: 'jewel', tone: 'pink' },
  ],
  chestBackSparkles: [
    { x: 40, y: 74, period: 1650, phase: 0.25, kind: 'jewel', tone: 'pink' },
    { x: 54, y: 74, period: 1850, phase: 0.70, kind: 'jewel', tone: 'pink' },
  ],
  motes: [
    { x: 31, y: 74, period: 2250, phase: 0.10, rise: 15, color: '#F9A8D4', maxAlpha: 0.82 },
    { x: 64, y: 72, period: 2400, phase: 0.45, rise: 16, color: '#FBCFE8', maxAlpha: 0.78 },
    { x: 34, y: 54, period: 2100, phase: 0.75, rise: 14, color: '#FFFFFF', maxAlpha: 0.75 },
    { x: 62, y: 56, period: 2200, phase: 0.28, rise: 14, color: '#F472B6', maxAlpha: 0.74 },
  ],
};

const PINKBOY_DEF: UnifiedOutfitDefinition = {
  id: 'pinkboy',
  setId: 'pinkboy',
  topId: 'pinkboy_top',
  bottomId: 'pinkboy_bottom',
  hairStyle: 'pinkboy_hair',
  vfx: PINKBOY_VFX_SPEC,
  hair: {
    front: [{"ox":20,"oy":2,"palette":{"0":"#612148","1":"#F2E6F9","2":"#AC77B8","3":"#903367","4":"#C5B1E4","5":"#846C92","6":"#441735","7":"#694873","8":"#712651","9":"#C6CBEA","O":"#1B120E","A":"#E0D1EF","B":"#B096E0","C":"#812D5C","D":"#521C3E","E":"#C498EB","F":"#77507A","G":"#A471AB","H":"#622F55","I":"#D3C6EF","J":"#AA80BD"},"rows":[".....................OOOOOOO............................","...................OOOOOCC8OOO...OOO....................",".................OOOCCCCC8888OO.O00DOO..................","...............OOCCC8888000080OO00D6DDOO................","..............OOCC88008000D6D0DOD6D0000OOO....O.........","......O....OOO8CCC8888000D0D6DD66600000000OOOOO.........","......OOOOOO88C3CC880D666666D6DOODD6666D88080OO.........","......OODDD0883CC80DDD088006666O666D00DDDD6DOO..........","........OOO08C3C8DD088888880D6OO608880000D6D88OO........",".......OOC808C80D088888888000DOOD000D000000D080OO.......","......OOC880880D08888888800000OO0D66D00000080880OO......",".....OO3C80880D88888888D666OD0DOD66D00000008C8C80O......",".....OCC88080D08888888D66DD6O00O666D0000008C3CD00DO.....","....OCCCC888DD8888888D6D00DD6ODO66008800088C330DDDDOOO..","..OOCC83CC80D88888880D080D666OOO6008888808C3338DD6DDOOO.","OOO000C33C8D8C888888D0880D00D6O6D088888880C33C806DOOOO..","OOOOOCC3338DC8888880D880D0000DO6OOD0888C338CC8006DDO....","...OO88C3CD83CC8888D08800880D66OO60008C333808800D6DOO...","...OC088C0OC33CC888DC800888DDOOO6D88803333CD0000D66DO...","..OC800806DC33C33C003C0C880DOOOOD888CCC33C806D00D660O...","..O80D80DO08CCC33CD83C033CDDOOODOO8C338CC8806600DDDDDO..",".O806D0D6O08880880O838833CDDOOOOOOOCC88D00000660D5O6DOOO","OO06600D6D0000008DO08D8CC0DOO...OOO8808D0000066DF1OOO6OO","OO6O60D6O00000000DO00D080DDO.......O0000D0000O6D1G66OOO.","OOOO6D6600000D0006O0060006DO.......OD000D0000D6F1O6DOO..","OOOO6D6600000D00D6OD0600DODO.......OD0006D000DO112JOOO..","OO.OO6600000D00066OO06D0DOOO........OD00DD0000AI99AF6O..",".O.OO6D0000D60006OOOD660DOOO........O600D6000H2EB44O66O.","...OO00000D6O0006O.OD66DDO.O........O6D0DOD00DOO4IO6OOOO",".OOOD000D666OD0DOO.ODOO6DO..........OOD06O600D66A466O...",".OOD6DDO66DDOD06O...OOO66O...........ODD6OO00DOOJO66O...","..OOOO6666DD6O06O...OOOO6O...........OD06OODD6OO76O6O...","....OOD666DDOODOO....OOOOOO..........OODOOODDOOO66O6O...","....ODD66ODDOO6O......O.OOO...........O6O.ODDOO66OOOO...","....OD666O6D6OOO.........OO...........OOO.OD6OO66OOO....","....O6OOOOOD6O.O......................OO..O6OOOOOO......","...OOOOO6OOD6O.......................OO..OO6O.OOOO......","...OO.OOOOOO6OO..........................OOOO.OOO.......",".......OOO.OO6O..........................OOO..OOO.......",".......OOO..OOO.........................OOO...OO........","........OO....OO.............................OO.........",".........OOOO..............................OOO..........","...........OOO............................OOO..........."]}],
    back: [{"ox":20,"oy":3,"palette":{"0":"#441734","1":"#FBF5FC","2":"#A36BC8","3":"#8B3164","4":"#64234A","5":"#CBBAE6","6":"#855397","7":"#DCC5EE","8":"#9C74A5","9":"#6C477D","O":"#1B120E","A":"#C19CDE","B":"#7C2B59","C":"#561E40","D":"#CCD6E7","E":"#6A3863","F":"#EFE2F2","G":"#B077B8","H":"#855586","I":"#905F98","J":"#702651"},"rows":[".........................OOOOO.........................",".......................OOO33BOOO.......................",".....................OOOJJB33BJOOO.OOOO................","....................OO44JBB333BBBOOJBBOOOO.............","............OOOOOOOOOCCCJJBJB3BBBB4CJJB3JOO............","...........OO33BB4OOC0C444CC4JJ4JBBJCC4BBBBO...........","..........OO33BJJ44400C4C004JJJJ4C4JB40CCJBBOO.........",".........OO33B4CC00COOCO004JJJJJJJC4JJOO00CJJOOOO......","........OO33BCCCCCOOOOCO0CC44JJJJJJ44JB400CCC4COO......","........O333JJBJJJ4C00O00000CCJJJJJJC4BB40C4JOOO.......",".......OB33BBBJJJ444C0O0O0CC00CJJJJJJCJBBC0CJBOO.......",".....OOBBBBJJJJ400004C0O0C444C0CJJJJJC4BBB0C4B3OO......","..OOO4JJBBJJJJC00000O000000C44004JJJJJC4BBCCCB33O......","...OO0CBBJJJJC0CC4400440C44C44C004JJJBC4B3B444B3BO.....","....OO33JJJJ40C4JJC04JC00C44444C0CJJBBJCB334BC4JJJO....","....OB33BJJJCC444404JJ0000444444C04BBB3CB33JJJ0CC4COO..","....O33B3JJCCJJ440CJJJ0000C4444440CJB334433JCJCC4OOO...","...OB3B333BC4JJJ404JJJ00000444444C0B33340JJJCJ40CJO....","...OBBJ333BCBJJJ4CJJJJC0000C444JBJ0J333404JJC4JO04JO...","..OBJC4333JB33BBCBBJJBC0C0C4JJBB3B0C33B40CJJ4CHO0CJO...","..O4C04B33CB333BC3333340444J33333BC04J440CJJ48O0C0C4O..",".O4C0C4JJJCB333J433333BOCBBB3BBBB4C0C444004JE7400OOCOO.",".OC0OC4444CJJBBCJ33BBBBC04JJ4BJJ4440C444004JF7C0C4OOOOO","OO0OOC444CC44J4CJBBJJ4JC0C444444444C044C004HF500C4O.OO.","O0OOOC444C44444CJJJ444J400CC44444444C44OO041FF1G44OO...","O0OOOC444CC444404J4CJJJJC000C4444444CC4O00I75DF6C4OO...","OO.OOCC44CC444C0044C4JJJ40000CC44444444O00O2655O04OO...","OO.OOCC440C444C004JC4JJJ4C0000C44444444O0000A7E004OO...",".O.OO00440C4440004J444JJJ40000C4444444CO0000F9000COO...","...OC00C40C44C000O44OC4JJJ4000C44444444O000OAO0O0COO...","..OOC00CC0044C0000CCOCC444J4C0444444444CO00OO00O0COO...","..OCC0O000044C0000O4O0C4444J4C4444COC4444OOOO0OOO0CO...",".OO0OOO0000C4CO0000OC00C44OOC4444COOOO444COOO0OOOO0O...","OOOOO.OO000O4CO000000O00C4CO0O044CO000OOOOO000OOOOOOO..",".OOO...O00OOC4O0000000000C4O0OC4CO0000OOOO0000OO...O...",".......OOOOOOCO00000000000CC0O4CO00000OO000000OO.......","........OOOOOOCO000000000000OOO0000000O000000OO........","........OOOOOOOO000000000000O00000000OOO00OOOO.........",".........OOOOOOOO00000000000O00000000OOO0OOOOO.........",".........OOOOOOOO000O0000000OO0000000OOOOOO0O..........","..........OOOOOOOO00OO00000OOO000000OOOOO.OOO..........","..........OOOOOOOO00OO00000OOO000000OO0OO.OO...........","...........OOOOOOOOOOOO000OOOOO0000OOOOO..O............","...............OOOOOOOOO00OOOOO000OOOOO................","...............OOOOOOOOOO0OOOOO00OOOOOO................","................OOOOOOOOOOOOOOO0OO.OOO.................","..................OOO.OOOOOOOOOOO......................","...................O...OO.OO.OOO......................."]}],
  },
  top: {
    skipSideOutline: true,
    sleeves: {
      outlineRadius: 4.05,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        {
          ratio: 0.78,
          radius: 3.05,
          color: '#3E1C2D',
          endCapRadius: 2.8,
          endCapColor: '#F7A8CA',
          cuffRect: { dx: -2, dy: 0, w: 5, h: 1, color: '#FDD5E6', glintDy: -1, glintColor: '#FFFFFF' },
        },
        { ratio: 0.70, radius: 3.0, color: '#F7A8CA' },
        { ratio: 0.58, radius: 3.0, color: '#3E1C2D' },
        { ratio: 0.45, radius: 3.0, color: '#F7A8CA' },
        { ratio: 0.33, radius: 3.0, color: '#3E1C2D' },
        { ratio: 0.21, radius: 3.0, color: '#F7A8CA' },
        { ratio: 0.11, radius: 3.0, color: '#3E1C2D' },
      ],
    },
    front: [
      {
        ox: 36,
        oy: 49,
        palette: PINKBOY_OUTFIT_PALETTE,
        rows: [
          '....OOOO........OOOO....',
          '...OLPPPO......OPPPPO...',
          '..OLPPPPSO....OSPPPPRO..',
          '..ODDDDDSWO..OWSDDDDDO..',
          '.ODMMMMM.SW..WS.MMMMMDO.',
          '.ODDDDDD..SWWS..DDDDDDO.',
          '.OPPPPPPPOCWWCOPPPPPPPPO',
          '.OLPPPPPPOOCCOOPPPRRRRRO',
          '.ODDDDDDDDDDKKGHHDDDDDDO',
          '.ODMMMMMMMMDKGGHHBMMMMDO',
          '.OPPPPPPPPPDKHHHHBPPPPPO',
          '.OPPPPPPPPPPDKHHBPPPPPPO',
          '.ODDDDDDDDDDDDKBDDDDDDDO',
          '.ODMMMMMMMMMMMMMMMMMMMDO',
          '.OPPPPPPPPPPPPPPPPPPPPPO',
          '.OLPPPPPPPPPPPPPPPPPPPRO',
          '.ODDDDDDDDDDDDDDDDDDDDDO',
          '.ODMMMMMMMMMMMMMMMMMMMDO',
          '.OPPPPPPPPPPPPPPPPPPPPPO',
          '.ORRRRRRRRRRRRRRRRRRRRRO',
          '..OLLLLLLLLLLLLLLLLLLLO.',
          '..OOOOOOOOOOOOOOOOOOOO..',
        ],
      },
    ],
    back: [
      {
        ox: 36,
        oy: 49,
        palette: PINKBOY_OUTFIT_PALETTE,
        rows: [
          '....OOOOOOOOOOOOOOOO....',
          '...OPPPPPPPPPPPPPPPPO...',
          '..OPPPPPPPPPPPPPPPPPPO..',
          '..ODDDDDDDDDDDDDDDDDDO..',
          '.ODMMMMMMMMMMMMMMMMMMDO.',
          '.ODDDDDDDDDDDDDDDDDDDDO.',
          '.OPPPPPPPPPPPPPPPPPPPPO.',
          '.OLPPPPPPPPPPPPPPPPPPRO.',
          '.ODDDDDDDDDDDDDDDDDDDDO.',
          '.ODMMMMMMMMMMMMMMMMMMDO.',
          '.OPPPPPPPPPPPPPPPPPPPPO.',
          '.OLPPPPPPPPPPPPPPPPPPRO.',
          '.ODDDDDDDDDDDDDDDDDDDDO.',
          '.ODMMMMMMMMMMMMMMMMMMDO.',
          '.OPPPPPPPPPPPPPPPPPPPPO.',
          '.OLPPPPPPPPPPPPPPPPPPRO.',
          '.ODDDDDDDDDDDDDDDDDDDDO.',
          '.ODMMMMMMMMMMMMMMMMMMDO.',
          '.OPPPPPPPPPPPPPPPPPPPPO.',
          '.ORRRRRRRRRRRRRRRRRRRRO.',
          '..OLLLLLLLLLLLLLLLLLLO..',
          '..OOOOOOOOOOOOOOOOOOOO..',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#334E7D',
    shadeColor: '#1E3052',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [
      {
        ox: 35,
        oy: 70,
        palette: PINKBOY_OUTFIT_PALETTE,
        rows: [
          '..OOOOOOOOOOOOOOOOOOOOOO..',
          '..OVFFFFFFFFQWWQFFFFFFVO..',
          '..OUEEEUUUUUQSSQUUUUEEEO..',
          '.OOFGHFOUUJJJJJJJJUUOFHGFO',
          '.OUFHHFOUJIIIIIIJUUUOFHHFO',
          '.OOUUUEOUJJIIIIJJUUUOEUUUO',
          '.OUJJJJJJUUUNNUUUJJJJJJUUO',
          'OOFJJJJJUUUUNNUUUJJJJJJUFO',
          'OFVUJJJUUUNNOONNUUUJJJUVFO',
          'OFVUJJUUUNNO..ONNUUUJJUVFO',
          'OFVUJJUUUNNO..ONNUUUJJUVFO',
          'OEEUJJUUUNNO..ONNUUUJJUEEO',
          'OUUUJJUUUNNO..ONNUUUJJUUUO',
          '.OOUJJUUUNNO..ONNUUUJJUUO.',
          '.OUUJJJJUNNO..ONNUUJJJJUO.',
          '.OUUUJJUUUNO..ONNUUUJJUUO.',
          '.OUUNUUUUUNO..ONNUUUUNUUO.',
          '.OUNNUUUUUNO..ONNUUUUNNUO.',
          '.OOUUUUUUNOO..OONUUUUUUOO.',
          '.OOUUUUUUNOO..OONUUUUUUOO.',
          '..ONNNNNNOO....OONNNNNNO..',
          '..OOOOOOOO......OOOOOOOO..',
        ],
      },
    ],
    back: [
      {
        ox: 35,
        oy: 70,
        palette: PINKBOY_OUTFIT_PALETTE,
        rows: [
          '..OOOOOOOOOOOOOOOOOOOOOO..',
          '..OVFFFFFFFFFFFFFFFFFFVO..',
          '..OUEUUUUUUUUUUUUUUUUEUO..',
          '.OOFUUGGHUUUUNNUUUGGHUFO..',
          '.OUFUUGHHBUUUNNUUUGHHBUO..',
          '.OOUUUEHBEEEUNNUUUEHBUUUO.',
          '.OUJJJUUUUUUUNNUUUUUUJJUO.',
          'OOFJJJJUUUUUUNNUUUUUJJJUFO',
          'OFVUUUUUUUNNOONNUUUUUUUVFO',
          'OFVUUUUUUUNNO..ONNUUUUUVFO',
          'OFVUUUUUUUNNO..ONNUUUUUVFO',
          'OEEUUUUUUUNNO..ONNUUUUUEEO',
          'OUUUUUUUUUNNO..ONNUUUUUUUO',
          '.OOUUUUUUUNNO..ONNUUUUUUO.',
          '.OUUUUUUUUNNO..ONNUUUUUUO.',
          '.OUUJJUUUUNNO..ONNUUUJJOO.',
          '.OUUNUUUUUNNO..ONNUUUNUUO.',
          '.OUNNUUUUUNNO..ONNUUUNNUO.',
          '.OOUUUUUUNNOO..OONUUUUUOO.',
          '.OOUUUUUUNNOO..OONUUUUUOO.',
          '..ONNNNNNNOO....OONNNNNNO.',
          '..OOOOOOOOO......OOOOOOOO.',
        ],
      },
    ],
    frontSit: [
      {
        ox: 35,
        oy: 70,
        palette: PINKBOY_OUTFIT_PALETTE,
        rows: [
          '..OOOOOOOOOOOOOOOOOOOOOO..',
          '..OVFFFFFFFFQWWQFFFFFFVO..',
          '..OUEEEUUUUUQSSQUUUUEEEO..',
          '.OOFGHFOUUJJJJJJJJUUOFHGFO',
          '.OUFHHFOUJIIIIIIJUUUOFHHFO',
          '.OOUUUEOUJJIIIIJJUUUOEUUUO',
          '.OUJJJJJJUUUNNUUUJJJJJJUUO',
          'OOFJJJJJUUUUNNUUUJJJJJJUFO',
          'OFVUUUUUUUNNOONNUUUUUUUVFO',
          'OEEUUUUUUUNNO..ONNUUUUUEEO',
          '.ONNNNNNNNOO....OONNNNNNNO',
          '.OOOOOOOOOO......OOOOOOOOO',
        ],
      },
    ],
    backSit: [
      {
        ox: 35,
        oy: 70,
        palette: PINKBOY_OUTFIT_PALETTE,
        rows: [
          '..OOOOOOOOOOOOOOOOOOOOOO..',
          '..OVFFFFFFFFFFFFFFFFFFVO..',
          '..OUEUUUUUUUUUUUUUUUUEUO..',
          '.OOFUUGGHUUUUNNUUUGGHUFO..',
          '.OUFUUGHHBUUUNNUUUGHHBUO..',
          '.OOUUUEHBEEEUNNUUUEHBUUUO.',
          '.OUJJJUUUUUUUNNUUUUUUJJUO.',
          'OOFJJJJUUUUUUNNUUUUUJJJUFO',
          'OFVUUUUUUUNNOONNUUUUUUUVFO',
          'OEEUUUUUUUNNO..ONNUUUUUEEO',
          '.ONNNNNNNNOO....OONNNNNNNO',
          '.OOOOOOOOOO......OOOOOOOOO',
        ],
      },
    ],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: 0,
        dy: -6,
        onlyFront: true,
        palette: PINKBOY_OUTFIT_PALETTE,
        rows: [
          '.OOVVO.',
          'OVFFWVO',
          'OFWWWFV',
          'OFVVVFO',
          'OWWWWWO',
          'OQQQQQO',
          'OOOOOOO',
        ],
      },
      {
        kind: 'bitmap',
        dx: 0,
        dy: -6,
        onlyBack: true,
        palette: PINKBOY_OUTFIT_PALETTE,
        rows: [
          '.OOVVO.',
          'OVVVVVO',
          'OFEEFFO',
          'OVVVVVO',
          'OWWWWWO',
          'OQQQQQO',
          'OOOOOOO',
        ],
      },
    ],
  },
};

const ICEWINTER_OUTFIT_PALETTE: Record<string, string> = {
  O: OUTLINE,
  Z: '#5B6B8C',
  M: '#8FA4CE',
  W: '#FFFFFF',
  I: '#F3F8FF',
  S: '#DCEAFD',
  B: '#B4CCF5',
  C: '#80D8FF',
  A: '#38BDF8',
  L: '#EAEFFF',
  V: '#D0DAFE',
  P: '#ABB9F7',
  D: '#8B9CF5',
  Q: '#94A3B8',
};

const ICEWINTER_VFX_SPEC: UnifiedOutfitVfxSpec = {
  hairFrontSparkles: [
    { x: 31, y: 14, period: 1550, phase: 0.10, kind: 'jewel', tone: 'cyan' },
    { x: 64, y: 14, period: 1700, phase: 0.45, kind: 'jewel', tone: 'pearl' },
    { x: 25, y: 37, period: 1950, phase: 0.72, kind: 'jewel', tone: 'cyan' },
    { x: 70, y: 37, period: 2050, phase: 0.25, kind: 'jewel', tone: 'pearl' },
  ],
  hairBackSparkles: [
    { x: 33, y: 15, period: 1650, phase: 0.20, kind: 'jewel', tone: 'cyan' },
    { x: 62, y: 15, period: 1850, phase: 0.62, kind: 'jewel', tone: 'pearl' },
  ],
  chestFrontSparkles: [
    { x: 47, y: 52, period: 1450, phase: 0.08, kind: 'jewel', tone: 'cyan' },
    { x: 47, y: 58, period: 1600, phase: 0.36, kind: 'jewel', tone: 'pearl' },
    { x: 52, y: 67, period: 1500, phase: 0.64, kind: 'jewel', tone: 'cyan' },
    { x: 42, y: 79, period: 1750, phase: 0.22, kind: 'jewel', tone: 'pearl' },
    { x: 28, y: 88, period: 1900, phase: 0.50, kind: 'jewel', tone: 'cyan' },
    { x: 67, y: 88, period: 1900, phase: 0.85, kind: 'jewel', tone: 'cyan' },
  ],
  chestBackSparkles: [
    { x: 47, y: 67, period: 1500, phase: 0.18, kind: 'jewel', tone: 'cyan' },
    { x: 29, y: 88, period: 1850, phase: 0.48, kind: 'jewel', tone: 'pearl' },
    { x: 66, y: 88, period: 1850, phase: 0.82, kind: 'jewel', tone: 'cyan' },
  ],
  motes: [
    { x: 27, y: 86, period: 2200, phase: 0.05, rise: 18, color: '#BAE6FD', maxAlpha: 0.86 },
    { x: 68, y: 84, period: 2350, phase: 0.38, rise: 18, color: '#FFFFFF', maxAlpha: 0.84 },
    { x: 32, y: 64, period: 2050, phase: 0.68, rise: 16, color: '#E0E7FF', maxAlpha: 0.80 },
    { x: 63, y: 66, period: 2150, phase: 0.22, rise: 16, color: '#7DD3FC', maxAlpha: 0.80 },
    { x: 48, y: 92, period: 2500, phase: 0.52, rise: 14, color: '#DDD6FE', maxAlpha: 0.72 },
  ],
};

const ICEWINTER_DEF: UnifiedOutfitDefinition = {
  id: 'icewinter',
  setId: 'icewinter',
  topId: 'icewinter_top',
  bottomId: 'icewinter_bottom',
  hairStyle: 'icewinter_hair',
  vfx: ICEWINTER_VFX_SPEC,
  hair: {
    front: [{"ox":19,"oy":4,"palette":{"0":"#EED5C2","1":"#304379","2":"#AD8973","3":"#9FAAD2","4":"#75543E","5":"#CCA790","6":"#F8F1EC","7":"#6F7584","8":"#CBD2E5","9":"#948FA2","O":"#1B120E","A":"#8F6B54","B":"#C2BBC2","C":"#DEBDA7","D":"#E2E3ED","E":"#7A5D4B","F":"#BD9982","G":"#F4E2D5","H":"#947C74","I":"#454F6F","J":"#BCA8A3","K":"#A07B63","L":"#B8C2DB","M":"#D6B39C","N":"#604E44"},"rows":["............OOOO..........................OOOOOO..........",".........IOOFM5FO......OOOOOOOOOOOO......OO2005FO.........","....OOOOO8DJM5MM2O..OOOKK22222K2222OOO..OO000MG0GOOOOO....","...ODG52DD66DFFCMKOO2FMM0000C0G000C5FKOOO5GFF66GGDF00OO...","..O8DG0G66D6DGFMMKKFMCC000000000000CCMF2ACGFG6GG66G00G9O..","..OJM0GG666DG0F0MK25MMMMCCCCCCCCMMMMM552KMGFGGG666G0M5JO..","..OFCM0G66GG0JFCFKFF55MMCCMMMMMMMMCCMMFFKFMFL0G666G05M2O..","..O50500G6GJDD6F2F5MC000CCCMMMM000000CM5F2566DGG6G005C2O..","..O505C0CGDJ6G6H555M000CCCCCMM0000000CM55FH6C6FGGG0C502O..","..OFGM5CG666DDD25000000CCMMCC00000000000MFK8D8D66DCMMC2O..",".OFFMGM566DDDD25G0000000CCCCC000000000000G52DD6D6D5MCM22O.","OFC52MCMFD0G6FG6G0000000CCCCC00000000000006M26658FMCMFFCFO","O500FFFFD6BB6566G0000000CMMCC00000000000GG66566LD6F52200FO","O5GG60FHDD8DDD66GG000M0MMMMMC0000000CCC0G666G6D8882F5GGG5O","OMGGGGGMHD8880G666GG00000CM5M0MM000000G0666G09D88H5GGGG05O","OFMC00MFF9HFM0G66G6G00000CCM55M000000006G66GC5FHL8FMCCC5FO",".O5MM55FLHF5MC0GG660000CCC5M5MCM00C000G66GG00M5FH8HFF5MMOO",".OFCCM5282FMMC0G666GGGC00CM55M50000CGGG666G0CMCF2LF55MC5O.","..OF55FK2F50CC5666666GG0000M55M0G000G666666MMMC5F2KF5FFO..","...OONO4F5500MGG6666GGG0KK2CM5CKKK006G6666GG5C05FFOO8OO...","...O8D8O555005GGG666F6GKK222MM2KKKK66M666G00FCC5FFE8D8O...","...OLB8AM5FCM0000G66G6AA44AK2FKK44AKGG6G000005CF55A8JDO...","...OO9LKMMF550000GGF0G4....A22A....EG0M00000055F55KO3OO...","...O8DOK5MF50000000F0E..............A050000000FF55KODDO...","...O86OK5MFF0000C00F04..............N5F00C0000FFMFKO88O...","..OLL9OAF5F00000005F2E...............KFM0000000FMFKO333O..","..O8DBOKF5F0000000M2O................OFM0000000252KNO6DO..","..138ONKFFG0000M00MKE................AK500M0000F22KEO8LOO.","..OL3OOA22G000CM0CFKO................OKFM0MC00C022AOOO8LO.",".O88DOOA22CC0CMM0M2A..................OFM0M5C00CF2ANOOD8O.","OD667..E2MC00M500M2O..................O25M0FMC0CM2A..ODD8O","OD6DO..O5M00CMFCM5A....................O5M0F5C005F4..O6D6O","O8B8O..F5M00MF5CMFO....................OF5C5FMC05F2O.ODB8O","OOD8O.OFF00M5FMM5O......................OFMMF5M0022O.O8DO.",".OLO..O2F00MF5M5AO......................OO5M5FMCG5KOO.O8O.",".O6O..OA00M55MMKO........................O25CFFM00AOO.ODO.","..DO..OK0C5FCMFO..........................OA5MF5M0AO..ILO.",".O68..O00M55FFO............................O2F5FMC0O..DDL.",".O6DO.OGCM2F55O............................O5F2F5M2O.O8DL.",".O88O.O0CFK555O............................O5552KM0O..O3O.","..OO..O0CH25MCFO..........................O2MM524M2O......","......OOCOFCCG5O..........................O50CMFOC2O......",".......OMO2CC005O........................OFG0MCFOMO.......",".......OOOO005G00OO.....................OFGG0CCOOOO.......",".......OO2E00M2G005OO................OOM00G25GCOFOO.......",".......OMMEG0CAOGG2O..................O2F0OKGG0OC0O.......","......OGGFOGGGKOOOO....................OOOOKG0GOGGJO......",".....OG6GO.OCGGO..........................O6G0OOOJGGO.....",".....OG6OO.OMGGHO.........................O6G0O..O6GO.....",".....OCGOO.OOGGGO........................O66GOO..O00O.....","......O00O..OOGGFO......................OOGGJO..O00O......",".......OOO...OGGCOO....................OOMG5O...OOOO......","........O.....OMMO......................O5MO.....O........","..............OMFO......................OHFO..............",".............O2FO........................OKKO.............",".............OOO..........................OOOO............"]}],
    back: [{"ox":21,"oy":4,"palette":{"0":"#EED5C1","1":"#2B487E","2":"#BA957E","3":"#7D95D5","4":"#D4B19A","5":"#F4F1F2","6":"#77635A","7":"#B8C2DA","8":"#6C6F91","9":"#9AA0BC","O":"#1B120E","A":"#C8A38C","B":"#E1E3ED","C":"#4A4D5E","D":"#A1816D","E":"#A5B3D6","F":"#486085","G":"#F4E0CF","H":"#CED3E3","I":"#D19DB6","J":"#998C8E","K":"#897875","L":"#DEBDA6","M":"#A88E83","N":"#B59C91"},"rows":[".........OOOOOO.......................OOOOOO..........","........OO4GGGAOO...................OO4GG0A2O.........","......OODAL04GGL2O..O...........O..OMLGGLLL42OOO......","....J8GG0GGGG4AG4OOOBO.........O5OOO0GG4GG04GGBHO.....","...OH55GGGGGGG2G4OOBBOOOOOOOOOOH5HOO4G2G5GGG5BB5BO....","...OG55552A4LGAGL25MNGG000G000G0NNMD4GAGGL4A5555BBO...","...O555552AA404L4DA0GGGG004L00GGG0A2AL40L4A25555GOO...","...OGGGGGG2AA44A2ALGGGLLLL4LL000G0L42A44AAA25GG0LOO...","..OO2L00GGGA55A2ALLL0GGGG0LL00GG00LL4225552GGG004DO...","..O4A4LL055BB5B5ALL00GGGGG00GGGG00GL42555555G004AAAO..",".O4GLA4L455BHB555N444GGGGG00GGGGGL4AM555BH55H44AALLAO.","O0GG44AAAN5BG4H5MAL0GGGGGG00GGGGGG04NBBHGGHBNAAA40GLDO","O0G5GGA2225BAAHMAL0GGGGGGG00GGGGGGG04NBHAAHBM22AGAGGDO","O00AG54AM55BHBB5ML000G0LLL0LLGGG00004N5BB7555M20G5ALDO","OMLA555LNBBHBBBBM4L0000000LL0000000L4J5BHHBBBNGG5G2LDO",".O4AG5G04N79BB77GGL44L000LL4L000LLL40477BBE7N00GG0A2O.",".OMALGG04JE7EJN4GGG0L4LLLL444LLLLLGGGG4NJE7EM4GGG4ADO.","..OAL4LLLJ7HEAA0GGGGG0LLLL444LL00GGGGG44N7IEM44L4A2O..","..OO24LLADEBKALL0GGGGG000L44L00GGGGGGGLL4MB7D24L4AO...","...OOKOMD2MJA4LLLGGGGGGG004400GGGGGGGL0LAAMM2DDD6O....","...OBBOD22M5N4L00LGGGGGGGGGGGGGGGGGGL00L4A5B22DOBHO...","...OHH622A55M4L0000GGGGGGGGGGGGGGGG0000LLN5H222OB7O...","...OHHOA2ANJ4LL00000LGGGGGG0GGGGGL00000LL4MNA24K9O....","...7B7O42AN54000000000LLGGG00G0L00000000045NAA4DBBO...","..OOHEML4A55N0G00000000LLLL44LL0000000000M55MA42HBOO..","..OOEOA44AJMA0G0000000000L44L000000000000NJJ2A42C7FO..","..OBHOAL4AN44000GG00000000L400000000GG0004NAA44A6BBO..",".OE7EO2LLAN5N4000000000000000000000000004N55NL42OH91O.","..EEEO2L0A55E4000000000000000000000000004N5BNL4AO3HHO.",".O7BKO24L4NNA44000000000000000000000000L44NMAL42O7BBO.","O755HO24LL2N4L4L0000000000000000000000L444NN4L42OH5B7.","1B55BOM4L455MLL4LL00000000LL00000000LL44LN55NLADOH55HO","1BBBBOO4L455JLL44LLL00000LL4L00000444444LM5BJL4MOHBBBO",".OHBO.KALLMMALL44L44444LLL44LLL44A4444444AMDAL4DOOHH7O","..O9O.O244NNA4L4444444AA4444444A444444444ANJ4LAO.O9OO.","..O5O.O44N55BALL44444444AA4AAA44444444444955E4AO.OBO..","..OHO.OA4N55HA4444444444444A44444444444449557LAO.O5O..","..OFO.OD44JBM4A444444444444444444444444442KH9LMO.OHO..","..HB7..O44NJ24AA444444444444444444A4444A42D77LOO.O5HO.",".OBBHO.OD4BBMA4A4444A444444444444A4444A4A27BBJO..O7EO.","..OHC...OD5BMA4AA4444A4444444444A4444AAA22KBHO....OO..","...O.....OKJAAA4AAA444A44444444A4444AAAAAAM9O.........","........OD5BDAA4AAAA4444AA444AA444AAA4AAA27B7O........",".......OONHHOMAA4AAAAA44444A44444AAAAAAA2OCHJAO.......",".......O4NO..O2444AA22AA44AA444AAAAAA2A2O..O7LO.......",".......OLO....ON2AA22AAA22AAA2AAAAD2AMMO....ONO.......",".......OOO....OGOO26MA42OAAA4OMAA2ODDOMO....OKO.......","........HO....OOOOOO22OOOOA4AOOOOAOOOOOO....O7O.......",".......O5BO...OOO..OOO...OOOO...OOO..OOO...OHBH.......",".......OHHO...OOO...O............O...OOO....OHO.......","........O.....OBO....................OHO....OO........","..............OHO....................OHO..............","..............OOO....................OOO.............."]}],
  },
  behindBody: {
    front: [
      {
        ox: 24,
        oy: 72,
        mirrored: true,
        palette: ICEWINTER_OUTFIT_PALETTE,
        rows: [
          '.....OOOOOOOOOOOOOO.....',
          '....OLLLLLLLLLLLLLLLO...',
          '...OLLVVVVVVVVVVVVVLLO..',
          '..OLVVPPPPLLLLPPPVVVLLO.',
          '..OLVPPPLLLLLLLLPPPVVLO.',
          '.OLVPPPLLLVVVVLLLPPPVVLO',
          '.OLVPPPLLVVPPVVLLLPPVVLO',
          '.OLVPPPLLVPPPPVVLLPPVVLO',
          'OLVPPPLLVVPPPPVVLLPPPVVO',
          'OLVPPPLLVVPPPPVVLLPPPVVO',
          'OLVVPPPLVVPPPPVVLLPPPVVO',
          'OLVVPPPLLVVPPVVLLLPPVVVO',
          'OLVVPPPLLVVVVVVLLLPPVVVO',
          '.OLVVPPPLLVVVVVVLLPPVVLO',
          '.OLVVPPPPLLLLLLLLPPPVVLO',
          '..OLVVPPPPLLLLLLPPPVVLO.',
          '..OLVVVPPPPPPPPPPPVVVLO.',
          '...OLLVVVVVVVVVVVVVLLO..',
          '....OOZLLLLVVVVVVLLZOO..',
          '.....ZWZ..ZWWZ..ZWWZ....',
          '....ZWCWZ.ZCAZ..ZWCWZ...',
          '....ZCAZZ.ZWZ...ZCAZZ...',
          '.....ZWZ..ZDZ....ZWZ....',
          '.....ZDZ...O.....ZDZ....',
          '......O...........O.....',
        ],
      },
    ],
    back: [],
  },
  top: {
    torsoSideBottom: 64,
    wristRings: {
      ratios: [0.80],
      radius: 2.2,
      color: '#E0F2FE',
      outlineColor: '#5B6B8C',
      highlightColor: '#FFFFFF',
    },
    front: [
      {
        ox: 37,
        oy: 47,
        mirrored: true,
        palette: ICEWINTER_OUTFIT_PALETTE,
        rows: [
          '.....OO....',
          '....OWZ....',
          '.....OWZ...',
          '......OWZ..',
          '.......OWCA',
          '........OZC',
          '.........OO',
          '..OOOO.....',
          '.OIIIIOO...',
          '.OWWWWWIOO.',
          '.OWIIIIWIOC',
          '.OISSSWWICA',
          '.OBSSSWIIZC',
          '..OBSSIIIII',
          '..OZMWWIIWW',
          '...OOOOOOOO',
        ],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 47,
        mirrored: true,
        palette: ICEWINTER_OUTFIT_PALETTE,
        rows: [
          '.....OOOOOO',
          '....OWWWWWW',
          '.....OOZZZZ',
          '......OIWIO',
          '.....OIWO..',
          '....OIWO...',
          '...OIWO....',
          '...OZZO....',
          '..OIIIIOOZZ',
          '..OWWWWWZWS',
          '..OISSSSIZW',
          '..OBSSSSIIW',
          '...OZZWSMZZ',
          '......OZZ..',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#F3F8FF',
    shadeColor: '#DCEAFD',
  },
  bottomSkirt: {
    front: [
      {
        ox: 24,
        oy: 65,
        mirrored: true,
        palette: ICEWINTER_OUTFIT_PALETTE,
        rows: [
          '.............OOOOOOOOOOO',
          '............OWWWWWWWWWWW',
          '...........OISSSSSSSSSSI',
          '..........OIWWMMMMMMWWII',
          '.........OIWWIILLLLIIWWI',
          '........OIIWIILLVVLLIIWW',
          '.......OIIWWILLVVVVLLIIW',
          '......OIIWWIILLVVVVLLIIW',
          '.....OIIWWLLVVPPVVVVLLII',
          '....OIIWWLLVVPPPVVVLLIIW',
          '...OIIWWLLVVPPVVVLLIIWWZ',
          '...OIWWLLVVPPVVLLIIWWZZ.',
          '..OIWWLLVVPPVVLLIWZZ....',
          '..OIWWLLVVPPVVLLIWZ.....',
          '.OIWWLLVVPPVVZZWO.......',
          '.OIWZLVVPPVWZZO.........',
          '..ZWZOVVPPWZZO..........',
          '..ZCZ.ZWWZ.O............',
          '.ZWCWZ.ZWZ..............',
          '.ZCAZZZWCWZ.............',
          '..ZWZ.ZCAZZ.............',
          '..ZDZ..ZWZ..............',
          '...O...ZDZ..............',
          '........O...............',
        ],
      },
      {
        ox: 36,
        oy: 65,
        palette: ICEWINTER_OUTFIT_PALETTE,
        rows: [
          '.............ZCAZ.......',
          '...ZWZ......ZCAACZ......',
          '....ZWZZ....OZCAZO......',
          '.....OZWZZZ.OZWWZO......',
          '.......OZWCCZWWZO.......',
          '.........OOZZZOO........',
          '........................',
          '........................',
          '........................',
          '........................',
          '........................',
          '........................',
          '........................',
          '....OZZZZZZO............',
          '....OWCWCCWO............',
          '....OZZZZZZO............',
        ],
      },
    ],
    back: [
      {
        ox: 24,
        oy: 65,
        mirrored: true,
        palette: ICEWINTER_OUTFIT_PALETTE,
        rows: [
          '.............OOOOOOOOOOO',
          '............OIIIIIIIIIWC',
          '...........OISSSSSSSSWCA',
          '..........OIWWMMMMMMWWIZ',
          '.........OIWWIILLLLIIWWI',
          '........OIIWIILLVVLLIIWW',
          '.......OIIWWILLVVVVLLIIW',
          '......OIIWWIILLVVVVLLIIW',
          '.....OIIWWLLVVPPVVVVLLII',
          '....OIIWWLLVVPPPVVVLLIIW',
          '...OIIWWLLVVPPVVVLLIIIIW',
          '...OIWWLLVVPPVVLLIIWWWWW',
          '..OIWWLLVVPPVVLLIIWWSSSS',
          '..OIWWLLVVPPVVLLIIWWLLLL',
          '.OIWWLLVVPPVVLLVVVVLLLLV',
          '.OIWWLLVVPPVVLLVVPPPVVVV',
          '.OIWWLLVVPPVVLLVVPPVVVVV',
          '.OIWWLLVVPPVVLLVVPPVVVVV',
          '.OIWWLLVVPPVVLLVVPPVVVVV',
          '.OIWWLLVVPPVVLLVVPPVVVVV',
          '.OIWZLVVPPVVLLVVPPVVVVZZ',
          '..ZWOZVVPPVVZZVVPPVVZZO.',
          '..ZWZOVVPPWZZ.OOVVPPO...',
          '.ZWCWZZWWZ.ZWZ..ZWWZ....',
          '.ZCAZZZCAZZWCWZ.ZCAZ....',
          '..ZWZ..ZWZ.ZCAZZ.ZWZ....',
          '..ZDZ..ZDZ..ZWZ..ZDZ....',
          '...O....O...ZDZ...O.....',
          '.............O..........',
        ],
      },
    ],
    frontSit: [
      {
        ox: 24,
        oy: 65,
        mirrored: true,
        palette: ICEWINTER_OUTFIT_PALETTE,
        rows: [
          '.............OOOOOOOOOOO',
          '............OWWWWWWWWWWW',
          '...........OISSSSSSSSSSI',
          '..........OIWWMMMMMMWWII',
          '.........OIWWIILLLLIIWWI',
          '........OIIWIILLVVLLIIWW',
          '.......OIIWWILLVVVVLLIIW',
          '......OIIWWIILLVVVVLLIIW',
          '.....OIIWWLLVVPPVVVVLLII',
          '....OIIWWLLVVPPPVVVLLIIW',
          '...OIIWWLLVVPPVVVLLIIWWZ',
          '...OIWWLLVVPPVVLLIIWWZZ.',
          '..OIWZLVVPPVWZZZ.ZWZ....',
          '..ZWO.ZWCWZZO...ZWCWZ...',
          '..ZDZ.ZCAZZ.....ZCAZZ...',
          '...O...ZWZ.......ZWZ....',
          '........O.........O.....',
        ],
      },
      {
        ox: 36,
        oy: 65,
        palette: ICEWINTER_OUTFIT_PALETTE,
        rows: [
          '.............ZCAZ.......',
          '...ZWZ......ZCAACZ......',
          '....ZWZZ....OZCAZO......',
          '.....OZWZZZ.OZWWZO......',
          '.......OZWCCZWWZO.......',
          '.........OOZZZOO........',
        ],
      },
    ],
    backSit: [
      {
        ox: 24,
        oy: 65,
        mirrored: true,
        palette: ICEWINTER_OUTFIT_PALETTE,
        rows: [
          '.............OOOOOOOOOOO',
          '............OIIIIIIIIIWC',
          '...........OISSSSSSSSWCA',
          '..........OIWWMMMMMMWWIZ',
          '.........OIWWIILLLLIIWWI',
          '........OIIWIILLVVLLIIWW',
          '.......OIIWWILLVVVVLLIIW',
          '......OIIWWIILLVVVVLLIIW',
          '.....OIIWWLLVVPPVVVVLLII',
          '....OIIWWLLVVPPPVVVLLIIW',
          '...OIIWWLLVVPPVVVLLIIIIW',
          '..OIWWLLVVPPVVLLIIWWWWWW',
          '..OIWZLVVPPVVZZVVPPVVZZO',
          '..ZWO.ZWCWZZO...OZZWCWZZ',
          '..ZDZ.ZCAZZ.......ZCAZZ.',
          '...O...ZWZ.........ZWZ..',
          '........O...........O...',
        ],
      },
    ],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: -1,
        dy: -10,
        onlyFront: true,
        mirrorForRightLeg: true,
        palette: ICEWINTER_OUTFIT_PALETTE,
        rows: [
          '..OZZZO..',
          '..OW.WO..',
          '...ZIZ...',
          '..OW.WO..',
          '..ZIIIZ..',
          '.OICWCIO.',
          '.OWSSSWO.',
          '.OZZZZZO.',
          '.OIIIIIO.',
          '.OSSSSSO.',
          '.OZZZZZO.',
        ],
      },
      {
        kind: 'bitmap',
        dx: -1,
        dy: -10,
        onlyBack: true,
        mirrorForRightLeg: true,
        palette: ICEWINTER_OUTFIT_PALETTE,
        rows: [
          '..OZZZO..',
          '..OW.WO..',
          '...ZIZ...',
          '..OW.WO..',
          '..ZSSSZ..',
          '.OSSSSSO.',
          '.OSSSSSO.',
          '.OZZZZZO.',
          '.OIIIIIO.',
          '.OSSSSSO.',
          '.OZZZZZO.',
        ],
      },
    ],
  },
};

const SNOWMAN_OUTFIT_PALETTE: Record<string, string> = {
  O: OUTLINE,
  H: '#F87171',
  R: '#DC2626',
  r: '#B91C1C',
  D: '#7F1D1D',
  W: '#FFFFFF',
  I: '#F8FAFC',
  C: '#E2E8F0',
  S: '#CBD5E1',
  M: '#FAF3E3',
  N: '#E6D6BC',
  g: '#4ADE80',
  G: '#2E8B57',
  V: '#3CA36A',
  E: '#1F663E',
  F: '#14472B',
  t: '#E9C9A2',
  T: '#D4A574',
  B: '#A67B51',
  K: '#6B4226',
  Y: '#FACC15',
  y: '#CA8A04',
  A: '#F97316',
  Z: '#475569',
  z: '#0F172A',
};

const SNOWMAN_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'snowman_female',
  setId: 'snowman_female',
  topId: 'snowman_female_top',
  bottomId: 'snowman_female_bottom',
  hairStyle: 'snowman_hair_female',
  top: {
    skipSideOutline: true,
    sleeves: {
      outlineRadius: 4.1,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        {
          ratio: 0.78,
          radius: 3.15,
          color: '#FFFFFF',
          endCapRadius: 2.9,
          endCapColor: '#FFFFFF',
          cuffRect: { dx: -2, dy: 0, w: 5, h: 1, color: '#CBD5E1', glintDy: -1, glintColor: '#FFFFFF' },
        },
        { ratio: 0.68, radius: 3.1, color: '#DC2626' },
        { ratio: 0.44, radius: 3.1, color: '#EF4444' },
        { ratio: 0.25, radius: 3.05, color: '#DC2626' },
      ],
      leftArmBadge: {
        ratio: 0.44,
        pixels: [
          { dx: 0, dy: -1, color: '#FFFFFF' },
          { dx: -1, dy: 0, color: '#FFFFFF' },
          { dx: 1, dy: 0, color: '#FFFFFF' },
          { dx: 0, dy: 1, color: '#FFFFFF' },
        ],
      },
    },
    front: [
      {
        ox: 36,
        oy: 49,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '....OOOO....', // y=49 collar top
          '...ORRRRO...', // y=50 red neck band
          '..ORHHHROO..', // y=51 collar curve
          '.ORRRRRRROWW', // y=52 white neck piping + red raglan shoulder
          '.ORWRRRWWWWW', // y=53 snowflake dot + snowy chest
          'ORWWRRWWKWWW', // y=54 antlers + snowy chest
          'ORRRrWWTtKKW', // y=55 antlers branch + upper head
          'ORHRrWBTTttT', // y=56 reindeer ears + forehead
          'ORRRrWIITOOT', // y=57 eyes (O) + tan fur
          'ORrRrWIITTTt', // y=58 cheeks
          'ORWRrWIIMMMR', // y=59 reindeer cream muzzle + red nose center
          'ORrrWWIIMMMr', // y=60 muzzle lower + smile
          '.ORWWWIIMMMM', // y=61 chin & neck
          '.ORrWWIIITTT', // y=62 clean white chest lower -> wait replace with white!
          '.ORWIIIIIIII', // y=63 snowflakes gap
          '.OWIWWRWRWRW', // y=64 red snowflake tops
          '.OIWRRWRRWRR', // y=65 red snowflake centers
          '.OWIWWRWRWRW', // y=66 red snowflake bottoms
          '.OIIIIIIICII', // y=67 knit transition
          '.OWICWCWCWCW', // y=68 cream/white ribbed waist
          '.OWICWCWCWCW', // y=69 ribbed waist
          '..OCCCCCCCCO', // y=70 hem shadow
          '..OOOOOOOOOO', // y=71 bottom outline
        ].map((r, idx) => (idx === 13 ? '.ORrWIIIIIII' : r)),
      },
    ],
    back: [
      {
        ox: 36,
        oy: 49,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '....OOOOOOOO', // y=49
          '...ORRRRRRRR', // y=50
          '..ORHHHHHHHH', // y=51
          '.ORRRRRRRrrr', // y=52
          '.ORWRRRWWWWW', // y=53
          'ORWWRRWWWWWW', // y=54
          'ORRRrWWWWWWW', // y=55
          'ORHRrWWWWIII', // y=56
          'ORRRrWWWWIII', // y=57
          'ORrRrWWWWIII', // y=58
          'ORWRrWWWWIII', // y=59
          'ORrrWWWWWIII', // y=60
          '.ORWWWWWIIII', // y=61
          '.ORrWWWWIIII', // y=62
          '.OWIIIIIIIIW', // y=63
          '.OWIWWRWRWRW', // y=64
          '.OIWRRWRRWRR', // y=65
          '.OWIWWRWRWRW', // y=66
          '.OIIIIIIICII', // y=67
          '.OWICWCWCWCW', // y=68
          '.OWICWCWCWCW', // y=69
          '..OCCCCCCCCO', // y=70
          '..OOOOOOOOOO', // y=71
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#B91C1C',
    shadeColor: '#7F1D1D',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [
      {
        ox: 35,
        oy: 70,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '..OOOOOOOOOOO', // y=70 waistband
          '..ORRRRRRRRRR', // y=71
          '..OHHHHHHHHHH', // y=72
          '.ORRRRRRRrrRr', // y=73
          '.OHRRRRRRrROO', // y=74
          '.ORRRRRRRrRO.', // y=75
          '.ORRRRRRRrRO.', // y=76
          'OORRRRRRRrRO.', // y=77 flared wide-leg pants start
          'ORHRRRRRRrRO.', // y=78
          'ORHRRRRRRrRO.', // y=79
          'ORRRRRRRRrRO.', // y=80
          'ORRRRRRRRrRO.', // y=81
          'ORRRRRRRRrRO.', // y=82
          'ORRRRRRRRrRO.', // y=83
          'ORWRRRRRRrRO.', // y=84 white side stripe starts
          'ORWRRRRRRrRO.', // y=85
          'ORWRRRRRRrRO.', // y=86
          'ORWRRRRRRrRO.', // y=87
          'ORWRRRRRRrRO.', // y=88
          'ORWRrRRRRrRO.', // y=89
          'ORWrDDDDDrRO.', // y=90 folded cuff line
          '.ORrRRRRRrRO.', // y=91 lower trouser cuff
          '.OrrrrrrrrRO.', // y=92
          '..OOOOOOOOO..', // y=93 sits atop dark winter sole
        ],
      },
    ],
    back: [
      {
        ox: 35,
        oy: 70,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '..OOOOOOOOOOO', // y=70
          '..Orrrrrrrrrr', // y=71
          '..ORRRRRRRRRR', // y=72
          '.ORRRRRRRrrRr', // y=73
          '.ORRRRRRRrROO', // y=74
          '.ORRRRRRRrRO.', // y=75
          '.ORRRRRRRrRO.', // y=76
          'OORRRRRRRrRO.', // y=77
          'OrrrrrrrrrRO.', // y=78
          'ORRRRRRRRRRO.', // y=79
          'ORRRRRRRRRRO.', // y=80
          'ORRRRRRRRRRO.', // y=81
          'ORRRRRRRRRRO.', // y=82
          'ORRRRRRRRRRO.', // y=83
          'ORWRRRRRRrRO.', // y=84
          'ORWRRRRRRrRO.', // y=85
          'ORWRRRRRRrRO.', // y=86
          'ORWRRRRRRrRO.', // y=87
          'ORWRRRRRRrRO.', // y=88
          'ORWRrRRRRrRO.', // y=89
          'ORWrDDDDDrRO.', // y=90
          '.ORrRRRRRrRO.', // y=91
          '.OrrrrrrrrRO.', // y=92
          '..OOOOOOOOO..', // y=93
        ],
      },
    ],
    frontSit: [
      {
        ox: 35,
        oy: 70,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '..OOOOOOOOOOO',
          '..ORRRRRRRRRR',
          '..OHHHHHHHHHH',
          '.ORRRRRRRrrRr',
          '.OHRRRRRRrROO',
          '.ORWRRRRRrRO.',
          'OORWRRRRRrRO.',
          'ORWRRRRRRrRO.',
          'ORWrDDDDDrRO.',
          '.ORrRRRRRrRO.',
          '.OrrrrrrrrRO.',
          '..OOOOOOOOO..',
        ],
      },
    ],
    backSit: [
      {
        ox: 35,
        oy: 70,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '..OOOOOOOOOOO',
          '..Orrrrrrrrrr',
          '..ORRRRRRRRRR',
          '.ORRRRRRRrrRr',
          '.ORRRRRRRrROO',
          '.ORWRRRRRrRO.',
          'OORWRRRRRrRO.',
          'ORWRRRRRRrRO.',
          'ORWrDDDDDrRO.',
          '.ORrRRRRRrRO.',
          '.OrrrrrrrrRO.',
          '..OOOOOOOOO..',
        ],
      },
    ],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: -1,
        dy: -5,
        mirrorForRightLeg: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '.OrrrrrO.',
          'ORRRRRrRO',
          'ORRRRRrRO',
          'ODDDDDDDO',
          '.OOOOOOO.',
        ],
      },
    ],
  },
};

const SNOWMAN_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'snowman_male',
  setId: 'snowman_male',
  topId: 'snowman_male_top',
  bottomId: 'snowman_male_bottom',
  hairStyle: 'snowman_hair_male',
  top: {
    skipSideOutline: true,
    sleeves: {
      outlineRadius: 4.15,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        // Inner crimson ribbed sleeve protruding below green mid-sleeve
        {
          ratio: 0.78,
          radius: 2.85,
          color: '#B91C1C',
          endCapRadius: 2.7,
          endCapColor: '#DC2626',
          cuffRect: { dx: -2, dy: 0, w: 5, h: 1, color: '#7F1D1D', glintDy: -1, glintColor: '#F87171' },
        },
        // Outer pine-green sweater sleeve (mid-arm so inner crimson ribbed sleeve protrudes clearly)
        {
          ratio: 0.40,
          radius: 3.45,
          color: '#2E8B57',
          endCapRadius: 3.2,
          endCapColor: '#1F663E',
        },
      ],
    },
    front: [
      {
        ox: 36,
        oy: 48,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '.....OOOOOOOOOOOOOO.....', // y=48 thick red turtleneck top
          '....ORrHRrHRrHRrHRrO....', // y=49 ribbed turtleneck
          '....ORrHRrHRrHRrHRrO....', // y=50 ribbed turtleneck
          '...OORrRrRrRrRrRrRrOO...', // y=51 turtleneck collar base
          '..OGVGGGGGGGGGGGGGGVGO..', // y=52 pine green shoulders + snow dots
          '.OGWGVVGGGzzzzGGGGGGGGGO', // y=53 black top hat crown peeking
          '.OGGGVVGGGzzzzGGGGWGGGGO', // y=54 top hat crown + snow dot
          'OGGGGGGGOzzzzzzOOGGGGGGO', // y=55 black hat brim
          'OGGVGGGGOWWWWWWGOGGVGGGO', // y=56 snowman white head
          'OGGGGGGGOWzWAAWOGGGWGGGO', // y=57 eye + orange carrot nose!
          'OGWGGGGGGOWWWWOGGGGGGGGO', // y=58 white chin
          'OGGGGGGGGOYYYYOOGGGGGVGO', // y=59 bright golden-yellow scarf
          'OGGGGGGGOWWYYyYOGGGGGGGO', // y=60 plump snowman belly + yellow scarf tail!
          'OGGGVGGGOWWWzYyOGGGGGWGO', // y=61 plump belly + coal button + scarf tip
          'OGGGGGGGOWWWWWWOGGGGGGGO', // y=62 plump round belly
          '.OGWGGGGOWWWzWWOGGGGGGGO', // y=63 belly + coal button
          '.OGGGGGGGOWWWWOGGGWGGGGO', // y=64 lower belly curve
          '.OGGVGGGGGOzzOOGGGGGGGGO', // y=65 belly bottom
          '.OGGGGGGGGGGGGGGGGGGGVGO', // y=66 lower green sweater
          '.OEFGEGFGEGFGEGFGEGFGEFO', // y=67 ribbed dark-green hem
          '.OEFGEGFGEGFGEGFGEGFGEFO', // y=68 ribbed hem
          '..OEEEEEEEEEEEEEEEEEEEO.', // y=69 bottom rim
          '..OOOOOOOOOOOOOOOOOOOO..', // y=70 outline
        ].map((r) => (r.length === 24 ? r : r.padEnd(24, '.').slice(0, 24))),
      },
    ],
    back: [
      {
        ox: 36,
        oy: 48,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '.....OOOOOOO', // y=48
          '....ORrHRrHR', // y=49
          '....ORrHRrHR', // y=50
          '...OORrRrRrR', // y=51
          '..OGVGGGGGGG', // y=52
          '.OGWGVVGGGGG', // y=53
          '.OGGGVVGGGGG', // y=54
          'OGGGGGGGGWGG', // y=55
          'OGGVGGGGGGGG', // y=56
          'OGGGGGGGGGWG', // y=57
          'OGWGGGGGGGGG', // y=58
          'OGGGGGGGGGGG', // y=59
          'OGGGGGGGWGVG', // y=60
          'OGGGVGGGGGGG', // y=61
          'OGGGGGGGGGGG', // y=62
          '.OGWGGGGGGGG', // y=63
          '.OGGGGGGGWGG', // y=64
          '.OGGVGGGGGGG', // y=65
          '.OGGGGGGGGGG', // y=66
          '.OEFGEGFGEGF', // y=67
          '.OEFGEGFGEGF', // y=68
          '..OEEEEEEEEE', // y=69
          '..OOOOOOOOOO', // y=70
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#2E8B57',
    shadeColor: '#1F663E',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [
      {
        ox: 35,
        oy: 70,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '..OOOOOOOOOOO', // y=70 waist
          '..OGGGGGGGGMG', // y=71 two separate drawstring cords
          '..OVGGGGGGGMG', // y=72 cream drawstring ties hanging
          '.OGGGGGGGGGNG', // y=73 drawstring tips
          '.OVGGGGGGGEOO', // y=74
          '.OGGGGGGGGEO.', // y=75
          '.OGGGGGGGGEO.', // y=76
          'OOGGGGGGGGEO.', // y=77 relaxed wide green legs
          'OGVGGGGGGGEO.', // y=78
          'OGVGGGGGGGEO.', // y=79
          'OGGGGGGGGGEO.', // y=80
          'OGGGGGGGGGEO.', // y=81
          'OGGGGGGGGGEO.', // y=82
          'OGGGGGGGGGEO.', // y=83
          'OGGGGGGGGGEO.', // y=84
          'OGGGGGGGGGEO.', // y=85
          'OGGGGGGGGGEO.', // y=86
          'OGGGGGGGGGEO.', // y=87
          'OGGGGGGGGGEO.', // y=88
          'OGGEEGGGGGEO.', // y=89
          'OGEFFFFFFFEO.', // y=90 folded green pant cuff line
          '.OGGGGGGGGEO.', // y=91 cuff
          '.OEEEEEEEEEO.', // y=92
          '..OOOOOOOOO..', // y=93
        ],
      },
    ],
    back: [
      {
        ox: 35,
        oy: 70,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '..OOOOOOOOOOO',
          '..OEEEEEEEEEE',
          '..OGGGGGGGGGG',
          '.OGGGGGGGGGEG',
          '.OGGGGGGGGEOO',
          '.OGGGGGGGGEO.',
          '.OGGGGGGGGEO.',
          'OOGGGGGGGGEO.',
          'OEEEEEEEEGEO.',
          'OGGGGGGGGGEO.',
          'OGGGGGGGGGEO.',
          'OGGGGGGGGGEO.',
          'OGGGGGGGGGEO.',
          'OGGGGGGGGGEO.',
          'OGGGGGGGGGEO.',
          'OGGGGGGGGGEO.',
          'OGGGGGGGGGEO.',
          'OGGGGGGGGGEO.',
          'OGGGGGGGGGEO.',
          'OGGEEGGGGGEO.',
          'OGEFFFFFFFEO.',
          '.OGGGGGGGGEO.',
          '.OEEEEEEEEEO.',
          '..OOOOOOOOO..',
        ],
      },
    ],
    frontSit: [
      {
        ox: 35,
        oy: 70,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '..OOOOOOOOOOO',
          '..OGGGGGGGGMG',
          '..OVGGGGGGGMG',
          '.OGGGGGGGGGNG',
          '.OVGGGGGGGEOO',
          '.OGGGGGGGGEO.',
          'OOGGGGGGGGEO.',
          'OGGGGGGGGGEO.',
          'OGEFFFFFFFEO.',
          '.OGGGGGGGGEO.',
          '.OEEEEEEEEEO.',
          '..OOOOOOOOO..',
        ],
      },
    ],
    backSit: [
      {
        ox: 35,
        oy: 70,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '..OOOOOOOOOOO',
          '..OEEEEEEEEEE',
          '..OGGGGGGGGGG',
          '.OGGGGGGGGGEG',
          '.OGGGGGGGGEOO',
          '.OGGGGGGGGEO.',
          'OOGGGGGGGGEO.',
          'OGGGGGGGGGEO.',
          'OGEFFFFFFFEO.',
          '.OGGGGGGGGEO.',
          '.OEEEEEEEEEO.',
          '..OOOOOOOOO..',
        ],
      },
    ],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: -1,
        dy: -5,
        mirrorForRightLeg: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '.OEEEEE.',
          'OGGGGGGEO',
          'OEEEEEEEO',
          'OFFFFFFFO',
          '.OOOOOOO.',
        ].map((r) => (r.length === 9 ? r : `.${r}`)),
      },
    ],
  },
};

const SNOWMAN_V2_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'snowman_v2_male',
  setId: 'snowman_v2_male',
  topId: 'snowman_v2_male_top',
  bottomId: 'snowman_v2_male_bottom',
  hairStyle: 'snowman_v2_hair_male',
  top: {
    skipSideOutline: true,
    sleeves: {
      outlineRadius: 4.1,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        {
          ratio: 0.78,
          radius: 3.15,
          color: '#FFFDF8',
          endCapRadius: 2.9,
          endCapColor: '#FFFFFF',
          cuffRect: { dx: -2, dy: 0, w: 5, h: 1, color: '#CBD5E1', glintDy: -1, glintColor: '#FFFFFF' },
        },
        { ratio: 0.68, radius: 3.1, color: '#DC2626' },
        { ratio: 0.44, radius: 3.1, color: '#EF4444' },
        { ratio: 0.25, radius: 3.05, color: '#DC2626' },
      ],
      leftArmBadge: {
        ratio: 0.46,
        pixels: [
          { dx: 0, dy: -1, color: '#FFFFFF' },
          { dx: -1, dy: 0, color: '#FFFFFF' },
          { dx: 1, dy: 0, color: '#FFFFFF' },
          { dx: 0, dy: 1, color: '#FFFFFF' },
        ],
      },
    },
    front: [
      {
        ox: 36,
        oy: 49,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '....OOOO....', // y=49
          '...ORRRRO...', // y=50 ribbed red collar
          '..ORHHHROO..', // y=51
          '.ORRRRRRROOO', // y=52
          '.ORWRRWRWRRR', // y=53 white snowflakes across red yoke
          'ORWWWRRWWWRR', // y=54 snowflakes
          'ORWRrWRWRKRR', // y=55 antlers start
          'ORRRRRRWTKKW', // y=56 snowflakes + antlers
          'OIIIIIBTTttT', // y=57 white lower band begins + reindeer ears/forehead
          'OIWWWIITOOTt', // y=58 eyes + tan face
          'OIIIIIIITTTt', // y=59 cheeks
          'OIIIIIIIMMMR', // y=60 cream muzzle + red nose center
          '.OIIIIIIMMMr', // y=61 muzzle lower
          '.OIIIIIIMMMM', // y=62 white sweater chin
          '.OIIIIIIIIII', // y=63 clean cream-white chest
          '.OWIWWRWRWRW', // y=64 red snowflakes row
          '.OIWRRWRRWRR', // y=65 red snowflakes row
          '.OWIWWRWRWRW', // y=66 red snowflakes row
          '.OIIIIIIICII', // y=67
          '.OWICWCWCWCW', // y=68 cream ribbed hem
          '.OWICWCWCWCW', // y=69 ribbed hem
          '..OCCCCCCCCO', // y=70
          '..OOOOOOOOOO', // y=71
        ],
      },
    ],
    back: [
      {
        ox: 36,
        oy: 49,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '....OOOOOOOO',
          '...ORRRRRRRR',
          '..ORHHHHHHHH',
          '.ORRRRRRRrrr',
          '.ORWRRWRWRRR',
          'ORWWWRRWWWRR',
          'ORWRrWRWRRRR',
          'ORRRRRRRRRRR',
          'OIIIIIIIIIII',
          'OIWWWWWWWWWW',
          'OIIIIIIIIIII',
          'OIIIIIIIIIII',
          '.OIIIIIIIIII',
          '.OIIIIIIIIII',
          '.OIIIIIIIIII',
          '.OWIWWRWRWRW',
          '.OIWRRWRRWRR',
          '.OWIWWRWRWRW',
          '.OIIIIIIICII',
          '.OWICWCWCWCW',
          '.OWICWCWCWCW',
          '..OCCCCCCCCO',
          '..OOOOOOOOOO',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#B91C1C',
    shadeColor: '#7F1D1D',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [
      {
        ox: 35,
        oy: 70,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '..OOOOOOOOOOO',
          '..ORRRRRRRRRR',
          '..OHHHHHHHHHH',
          '.ORRRRRRRrrRr',
          '.OHRRRRRRrROO',
          '.ORRRRRRRrRO.',
          '.ORRRRRRRrRO.',
          'OORRRRRRRrRO.',
          'ORHRRRRRRrRO.',
          'ORRRRRRRRrRO.',
          'ORRRRRRRRrRO.',
          'ORRRRRRRRrRO.',
          'ORRRRRRRRrRO.',
          'ORRRRRRRRrRO.',
          'ORRRRRRRRrRO.',
          'ORRRRRRRRrRO.',
          'ORRRRRRRRrRO.',
          'ORRRRRRRRrRO.',
          'ORRRRRRRRrRO.',
          'ORrrRRRRRrRO.',
          'ORrDDDDDDrRO.',
          '.ORrRRRRRrRO.',
          '.OrrrrrrrrRO.',
          '..OOOOOOOOO..',
        ],
      },
    ],
    back: [
      {
        ox: 35,
        oy: 70,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '..OOOOOOOOOOO',
          '..Orrrrrrrrrr',
          '..ORRRRRRRRRR',
          '.ORRRRRRRrrRr',
          '.ORRRRRRRrROO',
          '.ORRRRRRRrRO.',
          '.ORRRRRRRrRO.',
          'OORRRRRRRrRO.',
          'OrrrrrrrrrRO.',
          'ORRRRRRRRRRO.',
          'ORRRRRRRRRRO.',
          'ORRRRRRRRRRO.',
          'ORRRRRRRRRRO.',
          'ORRRRRRRRRRO.',
          'ORRRRRRRRRRO.',
          'ORRRRRRRRRRO.',
          'ORRRRRRRRRRO.',
          'ORRRRRRRRRRO.',
          'ORRRRRRRRRRO.',
          'ORrrRRRRRrRO.',
          'ORrDDDDDDrRO.',
          '.ORrRRRRRrRO.',
          '.OrrrrrrrrRO.',
          '..OOOOOOOOO..',
        ],
      },
    ],
    frontSit: [
      {
        ox: 35,
        oy: 70,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '..OOOOOOOOOOO',
          '..ORRRRRRRRRR',
          '..OHHHHHHHHHH',
          '.ORRRRRRRrrRr',
          '.OHRRRRRRrROO',
          '.ORRRRRRRrRO.',
          'OORRRRRRRrRO.',
          'ORRRRRRRRrRO.',
          'ORrDDDDDDrRO.',
          '.ORrRRRRRrRO.',
          '.OrrrrrrrrRO.',
          '..OOOOOOOOO..',
        ],
      },
    ],
    backSit: [
      {
        ox: 35,
        oy: 70,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '..OOOOOOOOOOO',
          '..Orrrrrrrrrr',
          '..ORRRRRRRRRR',
          '.ORRRRRRRrrRr',
          '.ORRRRRRRrROO',
          '.ORRRRRRRrRO.',
          'OORRRRRRRrRO.',
          'ORRRRRRRRrRO.',
          'ORrDDDDDDrRO.',
          '.ORrRRRRRrRO.',
          '.OrrrrrrrrRO.',
          '..OOOOOOOOO..',
        ],
      },
    ],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: -1,
        dy: -5,
        mirrorForRightLeg: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '.OrrrrrO.',
          'ORRRRRrRO',
          'ODDDDDDDO',
          'OzzzzzzzO',
          '.OOOOOOO.',
        ],
      },
    ],
  },
};

const SNOWMAN_V2_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'snowman_v2_female',
  setId: 'snowman_v2_female',
  topId: 'snowman_v2_female_top',
  bottomId: 'snowman_v2_female_bottom',
  hairStyle: 'snowman_v2_hair_female',
  top: {
    skipSideOutline: true,
    sleeves: {
      outlineRadius: 4.1,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        {
          ratio: 0.78,
          radius: 3.15,
          color: '#FFFDF8',
          endCapRadius: 2.9,
          endCapColor: '#FFFFFF',
          cuffRect: { dx: -2, dy: 0, w: 5, h: 1, color: '#CBD5E1', glintDy: -1, glintColor: '#FFFFFF' },
        },
        { ratio: 0.68, radius: 3.1, color: '#DC2626' },
        { ratio: 0.44, radius: 3.1, color: '#EF4444' },
        { ratio: 0.25, radius: 3.05, color: '#DC2626' },
      ],
      leftArmBadge: {
        ratio: 0.46,
        pixels: [
          { dx: 0, dy: -1, color: '#FFFFFF' },
          { dx: -1, dy: 0, color: '#FFFFFF' },
          { dx: 1, dy: 0, color: '#FFFFFF' },
          { dx: 0, dy: 1, color: '#FFFFFF' },
        ],
      },
    },
    front: [
      {
        ox: 36,
        oy: 49,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '....OOOO....', // y=49
          '...ORRRRO...', // y=50
          '..ORHHHROO..', // y=51 clean red collar curve
          '.ORRRRRRROWW', // y=52 subtle white neck trim
          '.ORWRRWRWRRR', // y=53 white snowflakes across red yoke
          'ORWWWRRWWWRR', // y=54 snowflakes
          'ORWRrWRWRKRR', // y=55 antlers
          'ORRRRRRWTKKW', // y=56 antlers + forehead
          'OIIIIIBTTttT', // y=57 white body + reindeer face
          'OIWWWIITOOTt', // y=58
          'OIIIIIIITTTt', // y=59
          'OIIIIIIIMMMR', // y=60
          '.OIIIIIIMMMr', // y=61
          '.OIIIIIIMMMM', // y=62
          '.OIIIIIIIIII', // y=63
          '.OWIWWRWRWRW', // y=64
          '.OIWRRWRRWRR', // y=65
          '.OWIWWRWRWRW', // y=66
          '.OIIIIIIICII', // y=67
          '.OWICWCWCWCW', // y=68
          '.OWICWCWCWCW', // y=69
          '..OCCCCCCCCO', // y=70
          '..OOOOOOOOOO', // y=71
        ],
      },
    ],
    back: [
      {
        ox: 36,
        oy: 49,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '....OOOOOOOO',
          '...ORRRRRRRR',
          '..ORHHHHHHHH',
          '.ORRRRRRRrrr',
          '.ORWRRWRWRRR',
          'ORWWWRRWWWRR',
          'ORWRrWRWRRRR',
          'ORRRRRRRRRRR',
          'OIIIIIIIIIII',
          'OIWWWWWWWWWW',
          'OIIIIIIIIIII',
          'OIIIIIIIIIII',
          '.OIIIIIIIIII',
          '.OIIIIIIIIII',
          '.OIIIIIIIIII',
          '.OWIWWRWRWRW',
          '.OIWRRWRRWRR',
          '.OWIWWRWRWRW',
          '.OIIIIIIICII',
          '.OWICWCWCWCW',
          '.OWICWCWCWCW',
          '..OCCCCCCCCO',
          '..OOOOOOOOOO',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#8F1414',
    shadeColor: '#6E0F0F',
  },
  bottomSkirt: {
    front: [
      {
        ox: 35,
        oy: 70,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '..OOOOOOOOOOO', // y=70 skirt waist
          '..ORrRRRRrRRR', // y=71
          '.OOrHRRrRHRRr', // y=72 crisp pleats!
          '.ORrHRRrRHRRr', // y=73
          '.ORrHRRrRHRRr', // y=74
          'OORrRRRRrRRRR', // y=75
          'ORrRRRRRrRRRR', // y=76
          'OIIIIIIIIIIII', // y=77 bright cream-white hem stripe!
          'ORrRRRRRrRRRR', // y=78 red lower hem trim
          '.OOOOOOOOOOOO', // y=79 skirt bottom outline (leaves legs exposed y=80..85!)
        ],
      },
    ],
    back: [
      {
        ox: 35,
        oy: 70,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '..OOOOOOOOOOO',
          '..Orrrrrrrrrr',
          '.OOrRRRRrRRRR',
          '.ORrRRRRrRRRR',
          '.ORrRRRRrRRRR',
          'OORrRRRRrRRRR',
          'ORrRRRRRrRRRR',
          'OIIIIIIIIIIII',
          'ORrRRRRRrRRRR',
          '.OOOOOOOOOOOO',
        ],
      },
    ],
    frontSit: [
      {
        ox: 35,
        oy: 70,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '..OOOOOOOOOOO',
          '..ORrRRRRrRRR',
          '.OOrHRRrRHRRr',
          '.ORrHRRrRHRRr',
          'OORrRRRRrRRRR',
          'OIIIIIIIIIIII',
          'ORrRRRRRrRRRR',
          '.OOOOOOOOOOOO',
        ],
      },
    ],
    backSit: [
      {
        ox: 35,
        oy: 70,
        mirrored: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '..OOOOOOOOOOO',
          '..Orrrrrrrrrr',
          '.OOrRRRRrRRRR',
          '.ORrRRRRrRRRR',
          'OORrRRRRrRRRR',
          'OIIIIIIIIIIII',
          'ORrRRRRRrRRRR',
          '.OOOOOOOOOOOO',
        ],
      },
    ],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: -1,
        dy: -11,
        onlyFront: true,
        mirrorForRightLeg: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '.OOOOOOO.', // y=86 white sock top rim
          '.OWWWWWWO', // y=87 white knit sock
          '.ORrWRrWO', // y=88 cute red ribbon bow on sock!
          '.OIRRRIWO', // y=89 bow knot + tails
          '.OWRWRWWO', // y=90 bow tails
          '.OICCCCIO', // y=91 sock ankle shade
          'OOWWWWWWO', // y=92 plush white shoe cuff
          'ORRRRRRRO', // y=93 bright red winter shoe
          'ORHHHHrRO', // y=94 shoe highlight
          'ODDDDDDDO', // y=95 dark crimson sole
          '.OOOOOOO.', // y=96 bottom outline
        ].map((r) => (r.length === 9 ? r : r.padEnd(9, '.').slice(0, 9))),
      },
      {
        kind: 'bitmap',
        dx: -1,
        dy: -11,
        onlyBack: true,
        mirrorForRightLeg: true,
        palette: SNOWMAN_OUTFIT_PALETTE,
        rows: [
          '.OOOOOOO.',
          '.OWWWWWWO',
          '.ORrWRrWO',
          '.OIRRRIWO',
          '.OWRWRWWO',
          '.OICCCCIO',
          'OOWWWWWWO',
          'ORRRRRRRO',
          'ORrrrrrRO',
          'ODDDDDDDO',
          '.OOOOOOO.',
        ],
      },
    ],
  },
};

const ONG_TRUM_PALETTE: Record<string, string> = {
  O: '#1B120E', // crisp dark outline
  // Charcoal-black haori & relaxed trousers
  K: '#161315', // deep charcoal shadow
  B: '#231E21', // main charcoal black fabric
  H: '#383135', // subtle charcoal fabric highlight
  // White undershirt, socks/anklets, sandals & sneakers
  W: '#FFFFFF', // crisp pure white
  S: '#E2E8F0', // pale cool white shade
  C: '#CBD5E1', // silver-grey shade
  // Crimson red haori trim, cloud emblem, halter & wrap skirt
  R: '#DC2626', // vivid crimson red
  M: '#EF4444', // bright crimson highlight
  D: '#991B1B', // deep crimson shadow
  V: '#7F1D1D', // dark wine crease shadow
  // Gold embroidery, brooches & chains
  G: '#F59E0B', // warm antique gold
  Y: '#FDE047', // bright gold / stamen highlight
  E: '#FDE68A', // cream-gold cloud outline
  // Sakura blossom pinks (waistband flower & sandals)
  P: '#FBCFE8', // pastel sakura pink petal
  Q: '#F472B6', // deeper sakura pink petal shade
};

const ONG_TRUM_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'ong_trum_male',
  setId: 'ong_trum_male',
  topId: 'ong_trum_male_top',
  bottomId: 'ong_trum_male_bottom',
  hairStyle: 'nh_chom_dua_nau',
  top: {
    skipSideOutline: true,
    sleeves: {
      outlineRadius: 4.35,
      outlineRatio: 0.52,
      outlineColor: '#1B120E',
      segments: [
        // Crimson cuff band peeking cleanly at sleeve end
        { ratio: 0.52, radius: 3.35, color: '#DC2626' },
        // Charcoal-black short sleeve above red cuff
        { ratio: 0.44, radius: 3.35, color: '#231E21' },
        {
          ratio: 0.42,
          radius: 1.4,
          offsetX: -0.35,
          offsetY: -0.45,
          color: '#383135',
        },
      ],
    },
    front: [
      {
        // Open black haori jacket w/ red lapel trim & red-gold embroidery over crisp buttoned white shirt
        ox: 36,
        oy: 49,
        palette: ONG_TRUM_PALETTE,
        rows: [
          '......OOOO....OOOO......', // y=49: open collar tips flanking bare throat
          '......ORWO....OWRO......', // y=50: crimson inner collar + white shirt collar
          '..OOOOOBWO....OWBOOOOO..', // y=51: shoulders meet collar (V-neck skin center)
          '.OBBBBRBWWS..SWWBRBBBBO.', // y=52: open haori + buttoned white shirt
          '.OBBBBRBBWWKKWWBBRBBBBO.', // y=53: shirt top button + red lapel border
          'OOBBGGRBBWWSSWWBBRGGBBOO', // y=54: upper chest red-gold dragon/floral motif
          'OBBBGYRBBWWWWWWBBRYGBBBO', // y=55
          'OBBBRRDBBWWKKWWBBDDRBBBO', // y=56: shirt button 2
          'OBBBBBBBRWWWWWWBBRBBBBBO', // y=57
          'OBBBRBBBRWWSSWWBBRBBGYBO', // y=58: mid jacket embroidery
          'OBBGYBBBRWWWWWWBBRBBRDBO', // y=59
          'OBBRDBBBRWWKKWWBBRBBBBBO', // y=60: shirt button 3
          'OBBBBBBBRWWWWWWBBRBBBBBO', // y=61
          'OBBBRRBBWWWWWWWWBBRRBBBO', // y=62
          'OBBGYGBBRWWKKWWBBRBGYBBO', // y=63: lower pocket floral embroidery + button 4
          'OBBDRBBBRWWSSWWBBRBDRBBO', // y=64
          'OBBBBBBBRWWWWWWBBRBBBBBO', // y=65
          'OBBBRGBBRWWWWWWBBRBGYBBO', // y=66
          'OBBBGYBBRWWKKWWBBRBRDBBO', // y=67: button 5
          'OBBDRDBBRWWSSWWBBRBBBBBO', // y=68
          'ORRRRRRBRWWWWWWBBRRRRRRO', // y=69: crimson hem trim border
          'OGYRYGYBRWWSSWWBRYGYGYGO', // y=70: gold & red embroidered lower border
          'ORRRRRRBRWWWWWWBBRRRRRRO', // y=71: lower crimson trim
          '.OOOOOOOOWWWWWWWOOOOOOO.', // y=72: jacket bottom outline (shirt tucked cleanly)
        ],
      },
    ],
    back: [
      {
        // Back of charcoal-black haori featuring prominent crimson swirling cloud ("vầng mây") + gold-red lower border
        ox: 36,
        oy: 49,
        palette: ONG_TRUM_PALETTE,
        rows: [
          '......OOOOOOOOOOOO......', // y=49: back collar
          '......ORRRRRRRRRRO......', // y=50: crimson collar band
          '..OOOOBBBBBBBBBBBBOOOO..', // y=51: shoulders
          '.OBBBBBBBBBBBBBBBBBBBBO.', // y=52
          '.OBBBBBBBEEEEEBBBBBBBBO.', // y=53: top curl of crimson cloud (cream-gold outline)
          'OOBBBBBBERRRRRREBBBBBBOO', // y=54: upper cloud lobe
          'OBBBBEEERRDRRRDREEBBBBBO', // y=55: side cloud lobes + inner spiral crease
          'OBBBERRRREERRRERRREBBBBO', // y=56: full swirling vầng mây across center back!
          'OBBBERDRRREEDERRRDREBBBO', // y=57: unmistakable crisp swirling cloud curls
          'OBBBERRRRRRRRRRRRREBBBBO', // y=58: rich crimson cloud body
          'OBBBBEEERRRDEERRREBBBBBO', // y=59: lower cloud swirl outline
          'OBBBBBBEEEEEEEEEEBBBBBB0'.replace('0', 'O'), // y=60: crisp cloud bottom outline
          'OBBBBBBBBBBBBBBBBBBBBBO.', // y=61
          'OBBBBRRBBBBBBBBBBBBBRBBO', // y=62: subtle lower-back crimson accents
          'OBBBRDRBBBBBRRBBBBBRDRBO', // y=63
          'OBBBBBBBBBBRDRBBBBBBBBBO', // y=64
          'OBBBBBBBRBBBBBBBBBRBBBBO', // y=65
          'OBBBRRBRDRBBBBBBBRDRBBBO', // y=66
          'OBBGYBBBBBBBBBBBBBBGYBBO', // y=67
          'ORRRRRRRRRRRRRRRRRRRRRRO', // y=68: crimson lower border
          'OGYRYGYRYGYRYGYRYGYRYGYO', // y=69: gold & red embroidered hem band
          'ORRRRRRRRRRRRRRRRRRRRRRO', // y=70: crimson bottom edge
          'OBBBBBBBBBBBBBBBBBBBBBBO', // y=71
          '.OOOOOOOOOOOOOOOOOOOOOO.', // y=72
        ].map((r) => (r.length === 24 ? r : r.padEnd(24, '.').slice(0, 24))),
      },
    ],
  },
  bottomUnder: {
    color: '#231E21',
    shadeColor: '#161315',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [
      {
        ox: 35,
        oy: 70,
        mirrored: true,
        palette: ONG_TRUM_PALETTE,
        rows: [
          '..OOOOOOOOOOO', // y=70 waist
          '..OBBBBBBBBKB', // y=71 tailored charcoal trousers
          '..OBBBBBBBBKB', // y=72
          '.OBBBBBBBBBKB', // y=73
          '.OBBHBBBBBKOO', // y=74
          '.OBBHBBBBBKO.', // y=75
          '.OBBBBBBBBKO.', // y=76
          'OOBBBHBBBBKO.', // y=77 relaxed wide leg drape
          'OBBBBHBBBBKO.', // y=78
          'OBBBBBBBBBKO.', // y=79
          'OBBBHBBBBBKO.', // y=80
          'OBBBHBBBBBKO.', // y=81
          'OBBBBBBBBBKO.', // y=82
          'OBBBHBBBBBKO.', // y=83
          'OBBBBBBBBBKO.', // y=84
          'OBBBBBBBBBKO.', // y=85
          'OBBBHBBBBBKO.', // y=86
          'OBBBBBBBBBKO.', // y=87
          'OBBBBBBBBBKO.', // y=88
          'OBBKKBBBBBKO.', // y=89 subtle fold above cuff
          'OBKKKKKKKKKO.', // y=90 crisp pant cuff line
          '.OBBBBBBBBKO.', // y=91 cuff
          '.OKKKKKKKKKO.', // y=92 dark pant hem
          '..OOOOOOOOO..', // y=93
        ],
      },
    ],
    back: [
      {
        ox: 35,
        oy: 70,
        mirrored: true,
        palette: ONG_TRUM_PALETTE,
        rows: [
          '..OOOOOOOOOOO',
          '..OKKKKKKKKKK',
          '..OBBBBBBBBBB',
          '.OBBBBBBBBBKB',
          '.OBBBBBBBBKOO',
          '.OBBBBBBBBKO.',
          '.OBBBBBBBBKO.',
          'OOBBBBBBBBKO.',
          'OKKKKKBBBBKO.',
          'OBBBBBBBBBKO.',
          'OBBBHBBBBBKO.',
          'OBBBHBBBBBKO.',
          'OBBBBBBBBBKO.',
          'OBBBBBBBBBKO.',
          'OBBBBBBBBBKO.',
          'OBBBBBBBBBKO.',
          'OBBBHBBBBBKO.',
          'OBBBBBBBBBKO.',
          'OBBBBBBBBBKO.',
          'OBBKKBBBBBKO.',
          'OBKKKKKKKKKO.',
          '.OBBBBBBBBKO.',
          '.OKKKKKKKKKO.',
          '..OOOOOOOOO..',
        ],
      },
    ],
    frontSit: [
      {
        ox: 35,
        oy: 70,
        mirrored: true,
        palette: ONG_TRUM_PALETTE,
        rows: [
          '..OOOOOOOOOOO',
          '..OBBBBBBBBKB',
          '..OBBBBBBBBKB',
          '.OBBBBBBBBBKB',
          '.OBBHBBBBBKOO',
          '.OBBBBBBBBKO.',
          'OOBBBBBBBBKO.',
          'OBBBBBBBBBKO.',
          'OBKKKKKKKKKO.',
          '.OBBBBBBBBKO.',
          '.OKKKKKKKKKO.',
          '..OOOOOOOOO..',
        ],
      },
    ],
    backSit: [
      {
        ox: 35,
        oy: 70,
        mirrored: true,
        palette: ONG_TRUM_PALETTE,
        rows: [
          '..OOOOOOOOOOO',
          '..OKKKKKKKKKK',
          '..OBBBBBBBBBB',
          '.OBBBBBBBBBKB',
          '.OBBBBBBBBKOO',
          '.OBBBBBBBBKO.',
          'OOBBBBBBBBKO.',
          'OBBBBBBBBBKO.',
          'OBKKKKKKKKKO.',
          '.OBBBBBBBBKO.',
          '.OKKKKKKKKKO.',
          '..OOOOOOOOO..',
        ],
      },
    ],
  },
  boots: {
    ops: [
      {
        // Red & white low-top sneakers (front, covers y=92..97 completely)
        kind: 'bitmap',
        dx: -2,
        dy: -5,
        onlyFront: true,
        palette: ONG_TRUM_PALETTE,
        rows: [
          '.OORRRRO.', // y=92 crimson padded tongue/collar
          'ORRWWWRRO', // y=93 crimson upper + white laces/toe
          'OWWWWWWWO', // y=94 crisp white rubber midsole
          'ORRRRRRRO', // y=95 crimson mudguard accent
          'ODDDDDDDO', // y=96 deep crimson outsole
          '.OOOOOOO.', // y=97 bottom outline covering foot completely
        ],
      },
      {
        // Red & white sneakers (back, covers y=92..97 completely)
        kind: 'bitmap',
        dx: -2,
        dy: -5,
        onlyBack: true,
        palette: ONG_TRUM_PALETTE,
        rows: [
          '.OORRRRO.',
          'ORRRRRRRO',
          'OWWWWWWWO',
          'ORRRRRRRO',
          'ODDDDDDDO',
          '.OOOOOOO.',
        ],
      },
    ],
  },
};

const ONG_TRUM_FEMALE_PALETTE: Record<string, string> = {
  O: '#29090D', // crisp dark sepia-plum outline
  L: '#FB6D79', // silk specular sheen
  M: '#F23D4B', // bright crimson silk
  R: '#E21E2E', // classic Hong Kong red silk
  D: '#9E1320', // deep silk fold shadow
  V: '#6E0D16', // darkest burgundy seam/sole
  Y: '#FDE047', // golden plum blossom highlight
  G: '#F59E0B', // antique gold piping & frog clasp
  I: '#FFFBEB', // pearl-ivory flower stamen center
  W: '#FFE4E6', // glossy patent heel highlight
};

const ONG_TRUM_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'ong_trum_female',
  setId: 'ong_trum_female',
  topId: 'ong_trum_female_top',
  bottomId: 'ong_trum_female_bottom',
  hairStyle: 'ong_trum_hair_female',
  hiRes: {
    sheetUrl: ongTrumFemaleSheetUrl,
    top: {
      front: { sx: 8, sy: 8, sw: 96, sh: 88, dx: 36, dy: 46, dw: 24, dh: 22 },
      back: { sx: 112, sy: 8, sw: 96, sh: 88, dx: 36, dy: 46, dw: 24, dh: 22 },
    },
    bottomSkirt: {
      front: { sx: 8, sy: 100, sw: 104, sh: 88, dx: 35, dy: 63, dw: 26, dh: 22 },
      back: { sx: 120, sy: 100, sw: 104, sh: 88, dx: 35, dy: 63, dw: 26, dh: 22 },
      frontSit: { sx: 232, sy: 100, sw: 104, sh: 76, dx: 35, dy: 63, dw: 26, dh: 19 },
      backSit: { sx: 232, sy: 178, sw: 104, sh: 76, dx: 35, dy: 63, dw: 26, dh: 19 },
    },
    boots: {
      front: { sx: 8, sy: 212, sw: 36, sh: 28, dx: -1, dy: -6, dw: 9, dh: 7 },
      back: { sx: 52, sy: 212, sw: 36, sh: 28, dx: -1, dy: -6, dw: 9, dh: 7 },
    },
  },
  top: {
    skipSideOutline: true,
    torsoSideBottom: 67,
    sleeves: {
      outlineRadius: 3.7,
      outlineRatio: 0.28,
      outlineColor: '#29090D',
      segments: [
        // Articulated short cap-sleeve dark-crimson cuff trim + rich Hong Kong red silk sleeve
        { ratio: 0.26, radius: 2.8, color: '#9E1320' },
        { ratio: 0.22, radius: 2.8, color: '#E21E2E' },
        { ratio: 0.17, radius: 1.5, color: '#FB6D79', offsetX: -0.45, offsetY: -0.45 },
      ],
    },
    front: [
      {
        // Fallback crisp Hong Kong high-collar diagonal-closure red silk cheongsam bodice
        ox: 37,
        oy: 47,
        palette: ONG_TRUM_FEMALE_PALETTE,
        rows: [
          '......OOOOOOOOOO......', // y=47
          '......OGGGYYGGGO......', // y=48 gold-trimmed high mandarin collar
          '......ODMRGYRMDO......', // y=49 crimson collar + frog clasp
          '......OOGGGGGGGO......', // y=50 gold lower collar trim
          '...OOOOORRYRROOOOO....', // y=51 shoulder slope + diagonal clasp start
          '..ODRRRGIRMRRYGYRDO...', // y=52
          '.ODRMMGIRMLMRRYIYDRO..', // y=53 diagonal placket + gold plum blossom
          '.ODRMGRRLLMRRYRRYRDO..', // y=54
          '.ODRGDRMMMRRRRYGYRDO..', // y=55 silk sheen + plum blossom
          '.ODRRRDRRRRRRRRYRDO...', // y=56
          '.ODRRRRRRRRRYGYRRDO...', // y=57
          '..ODRRRRRRRYIYRRDO....', // y=58
          '..ODRRRRRRRRYRYRDO....', // y=59
          '..ODRRRRMRRRYGRRDO....', // y=60 waist cinch
          '..ODRRRMMRRRRRRRDO....', // y=61
          '..ODRRRMMRRRRRYGDO....', // y=62
          '..ODRRRRRRRRRYIYDO....', // y=63
          '..ODRRRRRRRRRRYRDO....', // y=64
          '..ODRRRRMRRRRRRRDO....', // y=65
          '..ODRRRRRRRRRRRRDO....', // y=66
        ],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 47,
        palette: ONG_TRUM_FEMALE_PALETTE,
        rows: [
          '......OOOOOOOOOO......',
          '......OGGGGGGGGO......',
          '......ODMRRDRMDO......',
          '......OOGGGGGGGO......',
          '...OOOOORRYRROOOOO....',
          '..ODRRRRRRDRRRRRRDO...',
          '.ODRRGYRRRDRRRRRRDO...',
          '.ODRYIYRRRDRRRRRRDO...',
          '.ODRRRYRRRDRRRRRRDO...',
          '.ODRRRRRRRDRRRRRRDO...',
          '.ODRRRRRRRDRYGYRRDO...',
          '..ODRRRRRRDRRIYRDO....',
          '..ODRRRRRRDRRYRRDO....',
          '..ODRRRRRRDRRRRRDO....',
          '..ODRRRRRRDRRRRRDO....',
          '..ODRRRRRRDRRRRRDO....',
          '..ODRRRRRRDRRRRRDO....',
          '..ODRRRRRRDRRRRRDO....',
          '..ODRRRRRRDRRRRRDO....',
          '..ODRRRRRRDRRRRRDO....',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#6E0D16',
    shadeColor: '#471014',
  },
  bottomSkirt: {
    front: [
      {
        // Sleek mid-thigh fitted pencil cheongsam skirt w/ golden plum blossom brocade & curved bound hem
        ox: 36,
        oy: 65,
        palette: ONG_TRUM_FEMALE_PALETTE,
        rows: [
          '..ODRRRRMRRRRRRRDO....',
          '.ODRRGYRMRRRRRRRRDO...',
          '.ODRYIYRLLMRRRRRRDO...',
          '.ODRRRYRLLMRRRRRRDO...',
          'ODRRRRRRRRRRRRRRRRDO..',
          'ODRRRGYRRRRRRRRRRRDO..',
          'ODRRRIYRRLLMRRRRRRDO..',
          'ODRRRRYRRGYRRRRRRRDO..',
          'ODRRRRRRRIYRRLLRRRDO..',
          'ODRRRRRRRRYRRLLRRRDO..',
          'ODRRRRRRRRRRGYRRRRDO..',
          'ODRRRRRRRRRRIYRRRRDO..',
          '.ODRRRRRRRRRRYRRRDO...',
          '.OGDRRRRRRRRRRRRDOGO..',
          '.OGGRRRRDRRRRRRRRGGO..',
          '..OOGGGGGGGGGGGGGGOO..',
          '....OOOOOOOOOOOOOO....',
        ],
      },
    ],
    back: [
      {
        ox: 36,
        oy: 65,
        palette: ONG_TRUM_FEMALE_PALETTE,
        rows: [
          '..ODRRRRRRDRRRRRDO....',
          '.ODRRRRRRRDRRGYRRDO...',
          '.ODRRRRRRRDRRIYRRDO...',
          '.ODRRRRRRRDRRRYRRDO...',
          'ODRRRRRRRRDRRRRRRRDO..',
          'ODRRRRRRRRYGYRRRRRDO..',
          'ODRRRRRRRRIYRRRRRRDO..',
          'ODRRRRRRRRYRRRRRRRDO..',
          'ODRRRRGYRRRRRRRRRRDO..',
          'ODRRRIYRRRRRRRRRRRDO..',
          'ODRRRRYRRRRRRRRRRRDO..',
          'ODRRRRRRRRRRRRRRRRDO..',
          '.ODRRRRRRRRRRRRRRDO...',
          '.OGDRRRRRRRRRRRRDOGO..',
          '.OGGRRRRRRRRRRRRRGGO..',
          '..OOGGGGGGGGGGGGGGOO..',
          '....OOOOOOOOOOOOOO....',
        ],
      },
    ],
    frontSit: [
      {
        ox: 36,
        oy: 65,
        palette: ONG_TRUM_FEMALE_PALETTE,
        rows: [
          '..ODRRRRMRRRRRRRDO....',
          '.ODRRGYRMRRRRRRRRDO...',
          '.ODRYIYRLLMRRRRRRDO...',
          '.ODRRRYRRRGYRRRRRDO...',
          'ODRRRRRRRRIYRRRRRRDO..',
          'ODRRRRRRRRYRRYGYRRDO..',
          'ODRRRRRRRRRRRIIYRRDO..',
          'ODDDDDDDDDDDDDDDDDDO..',
          '.OGGGGGGGGGGGGGGGGO...',
          '..OOOOOOOOOOOOOOOO....',
        ],
      },
    ],
    backSit: [
      {
        ox: 36,
        oy: 65,
        palette: ONG_TRUM_FEMALE_PALETTE,
        rows: [
          '..ODRRRRRRDRRRRRDO....',
          '.ODRRRRRRRDRRGYRRDO...',
          '.ODRRRRRRRDRRIYRRDO...',
          '.ODRRRRRRRDRRRYRRDO...',
          'ODRRRRRRRGYRRRRRRRDO..',
          'ODRRRRRRRIYRRRRRRRDO..',
          'ODRRRRRRRYRRRRRRRRDO..',
          'ODDDDDDDDDDDDDDDDDDO..',
          '.OGGGGGGGGGGGGGGGGO...',
          '..OOOOOOOOOOOOOOOO....',
        ],
      },
    ],
  },
  boots: {
    ops: [
      {
        // Glossy crimson pointed pumps leaving bare ankle & instep visible (front)
        kind: 'bitmap',
        dx: -1,
        dy: -4,
        onlyFront: true,
        palette: ONG_TRUM_FEMALE_PALETTE,
        rows: [
          'OO.....OO', // low-cut U-collar sides revealing bare instep
          'OROOOOORO', // curved pump throat rim
          'OMWMRRRRO', // glossy patent scarlet specular gleam
          '.ODVVVDO.', // tapered pointed toe & dark sole
          '..OOOOO..',
        ],
      },
      {
        // Crimson court pumps w/ heel post (back)
        kind: 'bitmap',
        dx: -1,
        dy: -4,
        onlyBack: true,
        palette: ONG_TRUM_FEMALE_PALETTE,
        rows: [
          '.OOOOOOO.',
          'ORRRMRRRO',
          'ORRVVVVRO',
          '.ODVVVDO.',
          '..OOOOO..',
        ],
      },
    ],
  },
  vfx: {
    motes: [
      { x: 35, y: 74, period: 2500, phase: 0.15, rise: 11, color: '#FEF08A', maxAlpha: 0.55 },
      { x: 61, y: 72, period: 2700, phase: 0.58, rise: 11, color: '#FDE047', maxAlpha: 0.52 },
    ],
  },
};

const STARTEA_PALETTE: Record<string, string> = {
  O: '#1B120E', // crisp dark pixel outline
  // Olive-sage jacket, bolero & pleated skirt
  L: '#959A84', // light olive-sage highlight
  S: '#737863', // main olive-sage fabric
  M: '#5A5E4D', // medium olive-sage shade
  D: '#434638', // deep olive-sage pleat/shadow
  // Dark charcoal-olive cargo pants & shoe mudguard
  P: '#525648', // charcoal-olive highlight
  C: '#3D4136', // main dark cargo charcoal-olive
  K: '#292C24', // deep cargo shadow
  // Fluffy cream fleece, bell sleeves, inner hoodie & leg warmers
  W: '#FFFDF7', // bright cream highlight
  F: '#F3EDE0', // warm cream fleece/cotton base
  E: '#DCD4BF', // cream shadow/stripe
  T: '#BDB39C', // warm cream crease shade
  // Taupe-brown bows, sleeve bear patch & drawstrings
  B: '#7B6956', // taupe-brown ribbon/patch
  N: '#4E4033', // dark chocolate-taupe shadow
  // Gold star charms & choker star
  Y: '#FCE26D', // bright gold star highlight
  G: '#D49E32', // rich gold star shade
  // Soft blush-pink inner ribbon tail on female waist sash
  R: '#F3C9CE',
};

const STARTEA_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'startea_male',
  setId: 'startea_male',
  topId: 'startea_male_top',
  bottomId: 'startea_male_bottom',
  hairStyle: 'startea_hair_male',
  top: {
    skipSideOutline: true,
    sleeves: {
      outlineRadius: 5.15,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        // Ribbed cream-and-olive wrist cuff at end of puffy bomber sleeve
        {
          ratio: 0.78,
          radius: 3.9,
          color: '#E5DEC9',
          endCapRadius: 3.75,
          endCapColor: '#FFFDF7',
          cuffRect: { dx: -2, dy: 0, w: 5, h: 1, color: '#FFFDF7', glintDy: -1, glintColor: '#737863' },
        },
        // Puffy oversized olive-sage bomber sleeve body
        { ratio: 0.67, radius: 4.3, color: '#5A5E4D' },
        { ratio: 0.64, radius: 4.0, color: '#737863' },
        {
          ratio: 0.58,
          radius: 1.75,
          offsetX: -0.45,
          endOffsetX: -0.25,
          offsetY: -0.5,
          color: '#959A84',
        },
      ],
      armBitmaps: [
        // Cute dark-brown bear emblem placed on outer upper sleeve (x=31..35 left, x=60..64 right)
        {
          ratio: 0.36,
          dx: -5,
          dy: -2,
          palette: STARTEA_PALETTE,
          rows: [
            'O...O',
            'OBBBO',
            'OBWBO',
            'OBBBO',
            '.OOO.',
          ],
        },
      ],
    },
    front: [
      {
        // Fluffy cream fleece hood collar + boxy open olive-sage jacket w/ left-chest star & inner cream hoodie
        // Narrowed outer torso to ox=36..59 (24px) so puffy outer sleeves + bear badges stay clearly visible!
        ox: 36,
        oy: 46,
        palette: STARTEA_PALETTE,
        rows: [
          '...OOOOOO......OOOOOO...', // y=46: fluffy cream fleece hood top edges
          '..OWFFFFWO....OWFFFFWO..', // y=47: puffy hood collar framing neck
          '.OWFFFFFFOOOOOOFFFFFFWO.', // y=48: inner neck opening
          '.OFEEFFFWWW..WWWFFFEEFO.', // y=49: open collar + cream inner hoodie
          '.OSFFFFWEFF..FFEFFFFSSO.', // y=50: wide shoulders + inner drawstrings
          'OSSSSSSFEWWFFFFWWEFSSSSO', // y=51: boxy jacket shoulders + cream hoodie
          'OSSLSSSFWWWFFFFWWWFSSLSO', // y=52: inner drawstring tips
          'OSSSSSSFEFFFFFFFFEFSSWWO', // y=53: left-chest star patch top peak
          'OSSSSSSFEFFFFFFFFEFOWWWO', // y=54: cream star emblem w/ outline
          'OSSSSSSFEFFWFFWFFEOWYWWO', // y=55: star crossarms + gold center glint
          'OSSSSSSFEFFFFFFFFEOSWWWO', // y=56: star waist
          'OSSSSSMFEFFFFFFFFEFOSWWO', // y=57: star lower points
          'OSSSSSMFEFFFFFFFFEFSOSSO', // y=58
          'OSSMMMSFEFFFFFFFFEFSSSSO', // y=59: relaxed boxy mid-torso
          'OSSMOMSFEFFFFFFFFEFSOMSO', // y=60: slanted welt pocket tops
          'OSSOMMSFEFFFFFFFFEFSMOSO', // y=61: slanted welt pockets
          'OSOMMMSFEFFFFFFFFEFSMMSO', // y=62
          'OSMMMMSFEFFFFFFFFEFSMMSO', // y=63
          'ODMMMMDFEEEEEEEEEEFDMMDO', // y=64: lower olive jacket shading
          'ODDDDDDOFFFFFFFFFFODDDDO', // y=65: jacket above ribbed waistband
          'OFWFEOFOFFFFFFFFFFOFOEWO', // y=66: ribbed cream & olive hem band
          'OEFEFEFOEEEEEEEEEEOFEFEO', // y=67: ribbed hem stripes
          'OFWFEFFOOOOOOOOOOOOFFEWO', // y=68: ribbed hem lower edge
          '.OOOOOO............OOOO.', // y=69: clean jacket hem outline
        ].map((r) => (r.length === 24 ? r : r.padEnd(24, '.').slice(0, 24))),
      },
    ],
    back: [
      {
        // Fluffy cream fleece hood resting over back + wide boxy olive jacket w/ large symmetric centered cream star (zero holes!)
        ox: 36,
        oy: 46,
        palette: STARTEA_PALETTE,
        rows: [
          '....OOOOOOOOOOOOOOOO....', // y=46: rounded cream fleece hood top
          '..OWFFFFFFFFFFFFFFFFWO..', // y=47: fluffy cream fleece hood
          '.OWFFFFFFFFFFFFFFFFFFWO.', // y=48
          '.OFFFFFFFFFFFFFFFFFFFFO.', // y=49: plush hood body
          '.OEFFFFFFFFFFFFFFFFFFEO.', // y=50: hood outer fold
          'OOSSOOEEEEEEEEEEEEEOOSS.', // y=51: hood lower rim meeting olive shoulders
          'OSSSSSOOOOOOOOOOOOOOSSO.', // y=52
          'OSSSSSSSSSSOOSSSSSSSSSSO', // y=53: symmetric centered star top point
          'OSSSSSSSSSOWWOSSSSSSSSSO', // y=54
          'OSSSSSSSSOWFFWOSSSSSSSSO', // y=55: upper star body
          'OSSSSSOOOWFFFFWOOOSSMMMO', // y=56: wide cream star arms
          'OSSSSOWFFFFFFFFFFWOSMMMO', // y=57: full crisp star silhouette
          'OSSSSSOWFFFFFFFFWOSMMMDO', // y=58
          'OSSSSSSOWFFFFFFWOOSSMMDO', // y=59: lower star waist
          'OSSSSSOWWWFOOWWWWOSMMMDO', // y=60: symmetric star bottom legs
          'OSSSSSOWWWOOMOWWWOSMMMDO', // y=61: solid olive fabric between star legs
          'OSSSSSSOOOSSSSOOOSSMMMDO', // y=62: solid olive jacket back below star
          'ODMMMMMSSSSSSSSSSMMMMMDO', // y=63: lower back shadow
          'ODDDDDDDDDDDDDDDDDDDDDDO', // y=64
          'ODDDDDDDDDDDDDDDDDDDDDDO', // y=65
          'OFWFEFWFEFWFEFWFEFWFEWFO', // y=66: ribbed cream & olive waistband
          'OEFEFEFEFEFEFEFEFEFEFEFO', // y=67: ribbed stripe
          'OFWFEFWFEFWFEFWFEFWFEWFO', // y=68
          '.OOOOOOOOOOOOOOOOOOOOOO.', // y=69
        ].map((r) => (r.length === 24 ? r : r.padEnd(24, '.').slice(0, 24))),
      },
    ],
  },
  topSkirtOverlay: {
    // Hanging cream & sage cord/strap tails peeking below left & right jacket waist
    front: [
      {
        ox: 36,
        oy: 69,
        palette: STARTEA_PALETTE,
        rows: [
          '.OFO................OFO.',
          '.OEO................OFO.',
          'OFO..................OEO',
          'OO....................OO',
        ],
      },
    ],
    frontSit: [
      {
        ox: 36,
        oy: 69,
        palette: STARTEA_PALETTE,
        rows: [
          '.OFO................OFO.',
          '.OEO................OFO.',
          '.OO..................OO.',
        ],
      },
    ],
    back: [
      {
        ox: 36,
        oy: 69,
        palette: STARTEA_PALETTE,
        rows: [
          '.OFO................OFO.',
          '.OEO................OFO.',
          'OFO..................OEO',
          'OO....................OO',
        ],
      },
    ],
    backSit: [
      {
        ox: 36,
        oy: 69,
        palette: STARTEA_PALETTE,
        rows: [
          '.OFO................OFO.',
          '.OEO................OFO.',
          '.OO..................OO.',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#3D4136',
    shadeColor: '#292C24',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [
      {
        // Wide baggy charcoal-olive cargo pants (x=36..46 & x=48..58 aligning to exact 1px gap at x=47 matching 11px boots!)
        ox: 33,
        oy: 69,
        palette: STARTEA_PALETTE,
        rows: [
          '...OOOOOOOOOOOOOOOOOOOOOOO...', // y=69: wide relaxed pant waist
          '..OKCCCCCCCCCCCCCCCCCCCCCKO..', // y=70
          '..OCPPPCCCCCCCCCCCCCCCPPPCO..', // y=71: slouchy thigh folds
          '..OCCCCCCCCCCCCCCCCCCCCCCCO..', // y=72
          '..OCCCCCCCCCCKKKKCCCCCCCCCO..', // y=73: solid crotch seam
          '..OCCCCCCCCCCKKKKCCCCCCCCCO..', // y=74: zero skin gap
          '.OOCCCCCCCCCCKOOKCCCCCCCCCOO.', // y=75: crotch split starts cleanly
          'OOKPCCCCCCCCCKOOKCCCCCCLCPKOO', // y=76: 3D outer cargo pocket flaps + pale star stitch on viewer-right thigh
          'OKCCCCCCCCCCCKOOKCCCCCLPLCCKO', // y=77: covers x=46..49 completely (zero skin gap at y=77!)
          'OKPCCCCCCCCCCO.OCCCCCCCLPCCKO', // y=78: 1px clean inner leg separation at x=47
          'OKKCCCCCCCCCCO.OCCCCCCLPLCKKO', // y=79: cargo pocket hem + star legs
          '.OKCCCCCCCCCCO.OCCCCCCCCCCKO.', // y=80: baggy lower thigh drape
          '.OCCCCCCCCCCCO.OCCCCCCCCCCCO.', // y=81: wide baggy knee volume (x=34..46 & 48..60)
          '.OCPCCCCCCCCCO.OCCCCCCCCCPCO.', // y=82
          '.OCCCCCCCCCCCO.OCCCCCCCCCCCO.', // y=83
          '.OCKCCCCCCCCCO.OCCCCCCCCCKCO.', // y=84: baggy drape above stacked cuff
          '..OCCCCCCCCCCO.OCCCCCCCCCCO..', // y=85
          '..OCCCCCCCCCCO.OCCCCCCCCCCO..', // y=86
          '..OCCCCCCCCCCO.OCCCCCCCCCCO..', // y=87: meets 11px stacked boots (x=36..46 & 48..58) pixel-for-pixel!
        ].map((r) => (r.length === 29 ? r : r.padEnd(29, '.').slice(0, 29))),
      },
    ],
    back: [
      {
        // Symmetric wide baggy cargo pants back (exact 1px gap at x=47, zero skin pixels!)
        ox: 33,
        oy: 69,
        palette: STARTEA_PALETTE,
        rows: [
          '...OOOOOOOOOOOOOOOOOOOOOOO...', // y=69
          '..OKKKKKKKKKKKKKKKKKKKKKKKO..', // y=70
          '..OCCCCCCCCCCCCCCCCCCCCCCCO..', // y=71
          '..OCCCCCCCCCCCCCCCCCCCCCCCO..', // y=72
          '..OCCCCCCCCCCKKKKCCCCCCCCCO..', // y=73
          '..OCCCCCCCCCCKKKKCCCCCCCCCO..', // y=74
          '.OOCCCCCCCCCCKOOKCCCCCCCCCOO.', // y=75
          'OOKCCCCCCCCCCKOOKCCCCCCCCCKOO', // y=76: 3D outer cargo pockets
          'OKPCCCCCCCCCCKOOKCCCCCCCCCPKO', // y=77: covers x=46..49 completely
          'OKCCCCCCCCCCCO.OCCCCCCCCCCCKO', // y=78: 1px clean inner leg separation at x=47
          'OKKCCCCCCCCCCO.OCCCCCCCCCCKKO', // y=79
          '.OKCCCCCCCCCCO.OCCCCCCCCCCKO.', // y=80
          '.OCCCCCCCCCCCO.OCCCCCCCCCCCO.', // y=81
          '.OCPCCCCCCCCCO.OCCCCCCCCCPCO.', // y=82
          '.OCCCCCCCCCCCO.OCCCCCCCCCCCO.', // y=83
          '.OCKCCCCCCCCCO.OCCCCCCCCCKCO.', // y=84
          '..OCCCCCCCCCCO.OCCCCCCCCCCO..', // y=85
          '..OCCCCCCCCCCO.OCCCCCCCCCCO..', // y=86
          '..OCCCCCCCCCCO.OCCCCCCCCCCO..', // y=87
        ].map((r) => (r.length === 29 ? r : r.padEnd(29, '.').slice(0, 29))),
      },
    ],
    frontSit: [
      {
        ox: 33,
        oy: 69,
        palette: STARTEA_PALETTE,
        rows: [
          '...OOOOOOOOOOOOOOOOOOOOOOO...',
          '..OKCCCCCCCCCCCCCCCCCCCCCKO..',
          '..OCPPPCCCCCCCCCCCCCCCPPPCO..',
          '..OCCCCCCCCCCKKKKCCCCCCCCCO..',
          '.OOCCCCCCCCCCKOOKCCCCCCCCCOO.',
          'OOKCCCCCCCCCCKOOKCCCCCCLCPKOO',
          'OKPCCCCCCCCCCO.OCCCCCCLPLCCKO',
          'OKKCCCCCCCCCCO.OCCCCCCCCCCKKO',
          '.OCCCCCCCCCCCO.OCCCCCCCCCCCO.',
          '..OKKKKKKKKKKO.OKKKKKKKKKKO..',
        ].map((r) => (r.length === 29 ? r : r.padEnd(29, '.').slice(0, 29))),
      },
    ],
    backSit: [
      {
        ox: 33,
        oy: 69,
        palette: STARTEA_PALETTE,
        rows: [
          '...OOOOOOOOOOOOOOOOOOOOOOO...',
          '..OKKKKKKKKKKKKKKKKKKKKKKKO..',
          '..OCCCCCCCCCCCCCCCCCCCCCCCO..',
          '..OCCCCCCCCCCKKKKCCCCCCCCCO..',
          '.OOCCCCCCCCCCKOOKCCCCCCCCCOO.',
          'OOKPCCCCCCCCCKOOKCCCCCCCCPKOO',
          'OKCCCCCCCCCCCO.OCCCCCCCCCCCKO',
          'OKKCCCCCCCCCCO.OCCCCCCCCCCKKO',
          '.OCCCCCCCCCCCO.OCCCCCCCCCCCO.',
          '..OKKKKKKKKKKO.OKKKKKKKKKKO..',
        ].map((r) => (r.length === 29 ? r : r.padEnd(29, '.').slice(0, 29))),
      },
    ],
  },
  boots: {
    ops: [
      {
        // Wide 11px stacked cargo cuffs w/ crisp cream bows + chunky white & olive sneakers (y=86..97)
        // Left: sxL=39, dx=-3 -> x=36..46 | Right (mirrorForRightLeg): sxR=49, dx=-1 -> x=48..58
        kind: 'bitmap',
        dx: -3,
        dy: -11,
        onlyFront: true,
        mirrorForRightLeg: true,
        palette: STARTEA_PALETTE,
        rows: [
          'OCCCCCCCCCO', // y=86 overlaps bottomSkirt smoothly
          'OCPPPCPPPCO', // y=87 stacked cargo pant fold
          'OCKCCCCCCKO', // y=88 gathered slouch above bow
          'OOWWOWWWOOO', // y=89 crisp cream bow loops on pant cuff!
          'OCOWWWWWOCO', // y=90 bow center knot & cream ribbon
          'OKOOWOOWOKO', // y=91 gathered cuff + dangling bow tails
          'OSSSSSSSSSO', // y=92 olive sneaker tongue/collar
          'OWWWWWWWWWO', // y=93 crisp chunky white toe/upper
          'OCCCCCCCCCO', // y=94 dark charcoal-olive mudguard
          'OWWWWWWWWWO', // y=95 chunky white rubber midsole
          'OEEEEEEEEEO', // y=96 cream-grey rubber tread
          '.OOOOOOOOO.', // y=97 outsole
        ],
      },
      {
        // Wide 11px stacked cargo cuffs + chunky white & olive sneakers (back, y=86..97)
        kind: 'bitmap',
        dx: -3,
        dy: -11,
        onlyBack: true,
        mirrorForRightLeg: true,
        palette: STARTEA_PALETTE,
        rows: [
          'OCCCCCCCCCO', // y=86
          'OCCCCCCCCCO', // y=87
          'OCKCCCCCCKO', // y=88
          'OCCCCCCCCCO', // y=89
          'OKKKKKKKKKA'.replace('A', 'O'), // y=90 clean dark hem
          'OSSSSSSSSSO', // y=91 olive sneaker heel collar
          'OSSSSSSSSSO', // y=92
          'OWWWWWWWWWO', // y=93 white heel trim
          'OCCCCCCCCCO', // y=94 dark mudguard
          'OWWWWWWWWWO', // y=95 chunky white midsole
          'OEEEEEEEEEO', // y=96 tread
          '.OOOOOOOOO.', // y=97 outsole
        ],
      },
    ],
  },
};

const STARTEA_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'startea_female',
  setId: 'startea_female',
  topId: 'startea_female_top',
  bottomId: 'startea_female_bottom',
  hairStyle: 'startea_hair_female',
  top: {
    skipSideOutline: true,
    torsoSideBottom: 60,
    sleeves: {
      outlineRadius: 4.55,
      outlineRatio: 0.80,
      outlineColor: OUTLINE,
      segments: [
        // Distinctly flared cream bell sleeve ("tay loe") wide at the wrist cuff!
        {
          ratio: 0.80,
          radius: 3.35,
          color: '#F3EDE0',
          endOffsetX: -1.15,
          endCapRadius: 4.55,
          endCapColor: '#FFFDF7',
          cuffRect: { dx: -2, dy: 0, w: 6, h: 1, color: '#E5DEC9', glintDy: -1, glintColor: '#FFFDF7' },
          cuffBow: { color: '#7B6956', shadeColor: '#5D4D3F', outlineColor: OUTLINE },
        },
        // Fluffy cream fleece shoulder/upper-arm puff
        {
          ratio: 0.28,
          radius: 3.7,
          color: '#FFFDF7',
          endCapRadius: 3.75,
          endCapColor: '#F3EDE0',
        },
      ],
      armBitmaps: [
        // Delicate dangling cream & soft-taupe ribbon streamers hanging from wrist bows
        {
          ratio: 0.84,
          dx: -1,
          dy: 2,
          palette: STARTEA_PALETTE,
          rows: [
            'W..W',
            'F..F',
            'E..E',
            'O..O',
          ],
        },
      ],
    },
    front: [
      {
        // Olive star choker + fluffy cream bolero lapels + fitted cream bandeau croptop (bare chest top & bare midriff y=60..66!)
        ox: 36,
        oy: 47,
        palette: STARTEA_PALETTE,
        rows: [
          '.......OOOOOOOOOO.......', // y=47: choker top around neck
          '.......ODDDYYDDDO.......', // y=48: dark olive choker + gold star pendant
          '......OODDOGYODDOO......', // y=49: star charm + fluffy hood shoulder tips
          '....OWFFWO.OO.OWFFWO....', // y=50: bare collarbone + puffy cream lapels
          '...OWFFFO......OFFFWO...', // y=51: bare upper chest + cream fleece lapels
          '...OSFFSOOOOOOOOSFFSO...', // y=52: cropped olive bolero flanks cream bandeau top
          '..OSSSSOFWWWWWWFOSSSSO..', // y=53: fitted cream bandeau highlight
          '..OSSSSOFFFFFFFFOSSSSO..', // y=54
          '..OSSSMOFFEFFEFFOMSSSO..', // y=55: soft underbust shading
          '..OSSSMOOODDDDOOOMSSSO..', // y=56: dark olive bandeau underbust band
          '..OSSSMO.OFFFFO.OMSSSO..', // y=57: bolero side panels + cream hem
          '..ODDDDO.OOOOOO.ODDDDO..', // y=58: clean cropped bolero hem (bare midriff below!)
          '...OOOO..........OOOO...', // y=59: crisp hem outline
        ].map((r) => (r.length === 24 ? r : r.padEnd(24, '.').slice(0, 24))),
      },
    ],
    back: [
      {
        // Fluffy cream fleece hood collar + proportional cropped olive-sage bolero (y=52..62) w/ crisp centered cream star + bare lower back y=63..66!
        ox: 36,
        oy: 47,
        palette: STARTEA_PALETTE,
        rows: [
          '.......OOOOOOOOOO.......', // y=47: choker back
          '.....OOWFFFFFFFFWOO.....', // y=48: fluffy cream fleece hood back
          '....OWFFFFFFFFFFFFWO....', // y=49
          '...OWFFFFFFFFFFFFFFWO...', // y=50: soft rounded hood drape
          '...OOEFFFFFFFFFFFFEOO...', // y=51
          '..OOSSOOOOOOOOOOOOSSOO..', // y=52: cropped olive bolero back starts
          '..OSSSSSSSSOOSSSSSSSSO..', // y=53: star top tip outline
          '..OSSSSSSSOWWOSSSSSSSO..', // y=54: top point
          '..OSSSSSOOWFFWOOSSSSSO..', // y=55: star shoulders
          '..OSSSSOWFFFFFFWOSSSSO..', // y=56: wide crisp 5-point arms
          '..OSSSMOOWFFFFWOOSSSSO..', // y=57: star waist
          '..OSSSMOWWWOOOWWWOSSSO..', // y=58: crisp V-notch between bottom star legs!
          '..ODDDDOWOSSSSOWODDDDO..', // y=59: star bottom tips
          '..ODDDDDOOOOOOOODDDDDO..', // y=60: solid olive bolero shading
          '..ODDDDDDDDDDDDDDDDDDO..', // y=61: curved cropped hem
          '...OOOOOOOOOOOOOOOOOO...', // y=62: clean cropped hem (bare lower back y=63..66!)
        ].map((r) => (r.length === 24 ? r : r.padEnd(24, '.').slice(0, 24))),
      },
    ],
  },
  bottomUnder: {
    color: '#434638',
    shadeColor: '#292C24',
  },
  bottomSkirt: {
    front: [
      {
        // High-waisted pleated olive mini skirt w/ crisp cream-blush hip bow sash & continuous ruffled cream lace hem
        ox: 33,
        oy: 67,
        palette: STARTEA_PALETTE,
        rows: [
          '.....OOOOOOOOOOOOOOOOOOO.....', // y=67: high-waisted skirt belt (centered on x=47!)
          '....ODDDDDDDDDDDDDYGDDDDDO...', // y=68: gold star waist charm on viewer-right hip!
          '....OSSSSSSSSSSSSOWYOSSSSO...', // y=69: pleated skirt upper + waist bow top
          '...OOSDSLSDSLSDSLSOFWOSLSDO..', // y=70: crisp alternating olive pleats + cream-pink bow!
          '...OSSDSLSDSLSDSLSOOWROSLSSO.', // y=71: dangling blush-cream sash
          '..OOSSDSLSDSLSDSLSOWROSLSDSSO', // y=72: flared A-line pleats + angled sash
          '..OSSSDSLSDSLSDSLSORWOSLSDSSO', // y=73
          '..OSSDSSSSSDSSSSDSOOORSDSSSSO', // y=74: lower pleated skirt
          '.OOWFFFFFFFFFFFFFFFFFFFFFFFFO', // y=75: continuous fluffy cream lace petticoat ruffle hem!
          '.OOEWEWEWEWEWEWEWEWOROEWEWEWO', // y=76: scalloped cream lace edge + sash tail
          '..OOOOOOOOOOOOOOOOOOOOOOOOOO.', // y=77: crisp ruffled hem (bare thighs y=78..84!)
        ].map((r) => (r.length === 29 ? r : r.padEnd(29, '.').slice(0, 29))),
      },
    ],
    back: [
      {
        ox: 33,
        oy: 67,
        palette: STARTEA_PALETTE,
        rows: [
          '.....OOOOOOOOOOOOOOOOOOO.....', // y=67
          '....ODDDDDDDDDDDDDDDDDDDDO...', // y=68
          '....OSSSSSSSSSSSSSSSSSSSSO...', // y=69
          '...OOSDSLSDSLSDSLSDSLSDSLSO..', // y=70
          '...OSSDSLSDSLSDSLSDSLSDSLSSO.', // y=71
          '..OOSSDSLSDSLSDSLSDSLSDSLSDDO', // y=72
          '..OSSSDSLSDSLSDSLSDSLSDSLSDDO', // y=73
          '..OSSDSSSSSDSSSSSDSSSSSDSSSSO', // y=74
          '.OOWFFFFFFFFFFFFFFFFFFFFFFFFO', // y=75: continuous fluffy cream lace hem!
          '.OOEWEWEWEWEWEWEWEWEWEWEWEWEO', // y=76
          '..OOOOOOOOOOOOOOOOOOOOOOOOOO.', // y=77
        ].map((r) => (r.length === 29 ? r : r.padEnd(29, '.').slice(0, 29))),
      },
    ],
    frontSit: [
      {
        ox: 33,
        oy: 67,
        palette: STARTEA_PALETTE,
        rows: [
          '.....OOOOOOOOOOOOOOOOOOO.....',
          '....ODDDDDDDDDDDDDYGDDDDDO...',
          '....OSSSSSSSSSSSSOWYOSSSSO...',
          '...OOSDSLSDSLSDSLSOFWOSLSDO..',
          '..OOSSDSLSDSLSDSLSOWROSLSDSSO',
          '..OSSDSSSSSDSSSSDSOOORSDSSSSO',
          '.OOWFFFFFFFFFFFFFFFFFFFFFFFFO',
          '.OOEWEWEWEWEWEWEWEWOROEWEWEWO',
          '..OOOOOOOOOOOOOOOOOOOOOOOOOO.',
        ].map((r) => (r.length === 29 ? r : r.padEnd(29, '.').slice(0, 29))),
      },
    ],
    backSit: [
      {
        ox: 33,
        oy: 67,
        palette: STARTEA_PALETTE,
        rows: [
          '.....OOOOOOOOOOOOOOOOOOO.....',
          '....ODDDDDDDDDDDDDDDDDDDDO...',
          '....OSSSSSSSSSSSSSSSSSSSSO...',
          '...OOSDSLSDSLSDSLSDSLSDSLSO..',
          '..OOSSDSLSDSLSDSLSDSLSDSLSDDO',
          '..OSSDSSSSSDSSSSSDSSSSSDSSSSO',
          '.OOWFFFFFFFFFFFFFFFFFFFFFFFFO',
          '.OOEWEWEWEWEWEWEWEWEWEWEWEWEO',
          '..OOOOOOOOOOOOOOOOOOOOOOOOOO.',
        ].map((r) => (r.length === 29 ? r : r.padEnd(29, '.').slice(0, 29))),
      },
    ],
  },
  boots: {
    ops: [
      {
        // Dainty double dark-olive thigh garter straps w/ tiny bow & gold star charm on one bare thigh (front, y=79..83)
        kind: 'bitmap',
        dx: 0,
        dy: -18,
        onlyFront: true,
        onlySide: 'right',
        palette: STARTEA_PALETTE,
        rows: [
          'DDDDDDD.', // y=79 thin upper olive garter strap
          'OSSDYDFW', // y=80 sage strap + gold star stud + tiny cream bow
          '........', // y=81 bare skin gap
          '........', // y=82
          'DDDDDDD.', // y=83 second lower olive garter strap
        ],
      },
      {
        // Single dainty olive thigh garter strap (back, y=80)
        kind: 'bitmap',
        dx: 0,
        dy: -17,
        onlyBack: true,
        onlySide: 'right',
        palette: STARTEA_PALETTE,
        rows: [
          'DDDDDDD',
          'SSSSSSS',
        ],
      },
      {
        // Fluffy cream slouchy 10px leg warmers w/ gold star + chunky white & olive bow sneakers (front, y=85..97)
        kind: 'bitmap',
        dx: -2,
        dy: -12,
        onlyFront: true,
        mirrorForRightLeg: true,
        palette: STARTEA_PALETTE,
        rows: [
          '.OOOOOOOO.', // y=85 top rim
          '.OSSSSSSO.', // y=86 olive knit top cuff
          'OOWWWWWWWOO'.slice(0, 10), // y=87 fluffy cream fleece leg warmer
          'OFFFFFFGYO', // y=88 cute gold star charm on outer shin!
          'OFFFFFYYFO', // y=89 slouchy fur fold + star
          'OFEFFFFFFO', // y=90
          'OEEEEEEEEO', // y=91 leg warmer bottom cuff
          'OOWWOWWWOO', // y=92 crisp cream ribbon bow on shoe tongue!
          'OWOWWWWOWO', // y=93 bow knot + white shoe
          'OCSSSSSSCO', // y=94 olive sneaker body
          'OWWWWWWWWO', // y=95 chunky white rubber midsole
          'OEEEEEEEEO', // y=96 cream tread
          '.OOOOOOOO.', // y=97 outsole
        ],
      },
      {
        // Fluffy cream leg warmers + chunky white & olive sneakers (back, y=85..97)
        kind: 'bitmap',
        dx: -2,
        dy: -12,
        onlyBack: true,
        mirrorForRightLeg: true,
        palette: STARTEA_PALETTE,
        rows: [
          '.OOOOOOOO.',
          '.OSSSSSSO.',
          'OFFFFFFFFO',
          'OFFFFFFFFO',
          'OFEFFFFFEO',
          'OFFFFFFFFO',
          'OEEEEEEEEO',
          'OSSSSSSSSO',
          'OSSSSSSSSO',
          'OCCCCCCCCO',
          'OWWWWWWWWO',
          'OEEEEEEEEO',
          '.OOOOOOOO.',
        ],
      },
    ],
  },
};

// ============================================================================
// SUPER SPIDERMAN PREMIUM SETS (NAM & NỮ) — IRON SPIDER RED / GOLD / NAVY
// ============================================================================

const SUPER_SPIDERMAN_PALETTE: Record<string, string> = {
  O: OUTLINE,        // #1B120E crisp dark ink outline
  K: '#0F172A',      // deep midnight-navy Iron-Spider armor
  N: '#1E293B',      // dark slate-navy bodysuit fill
  B: '#334155',      // cool slate armor contour
  W: '#450A0A',      // high-contrast dark maroon Spider-Man web line
  D: '#991B1B',      // deep crimson shadow
  R: '#DC2626',      // vivid Spider-Man crimson
  H: '#EF4444',      // bright crimson highlight
  A: '#B45309',      // warm bronze-gold shadow
  G: '#F59E0B',      // rich Iron-Spider gold
  Y: '#FACC15',      // bright metallic gold emblem
  L: '#FEF08A',      // pale gold/cream metallic highlight
  E: '#CBD5E1',      // cool silver-white lens rim shade
  I: '#FFFFFF',      // pure bright white Spider-Man lens
};

const SUPER_SPIDERMAN_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'super_spiderman_male',
  setId: 'super_spiderman_male',
  topId: 'super_spiderman_male_top',
  bottomId: 'super_spiderman_male_bottom',
  hairStyle: 'super_spiderman_hair_male',
  hair: {
    front: [
      {
        // Full Pixel-HD webbed Spider-Man mask covering head & ears cleanly (44x34 at ox=26, oy=15)
        ox: 26,
        oy: 15,
        palette: SUPER_SPIDERMAN_PALETTE,
        mirrored: true,
        rows: [
          '................OOOOOO', // y=15: 22 chars mirrored = 44px (x=26..69)
          '.............OOORRRRRW', // y=16
          '...........OORRRWRRRHW', // y=17
          '.........OORRRHRWRRRRW', // y=18
          '........OORRRWWWWWWWWR', // y=19: upper concentric web ring
          '.......OORRRHRRRWRRRWR', // y=20
          '......OORRRWRRRRWRRRWR', // y=21
          '......ORRHRRWWWWWRRRWR', // y=22: crown highlight + radial web
          '.....OORRRWRRRRRWWRRWR', // y=23
          '.....ORRWWWWWRRRWWRRRW', // y=24: mid forehead concentric web ring
          '.....ORRHRRRRWRRWRRRWR', // y=25
          '....OORRRWOOORRRWRRRWR', // y=26: outer top wing of angled Spider eye
          '....ORRRWOIIOORRRRRWRW', // y=27: crisp fierce Spider-Man eye outer wing
          '....ORRROIIIIIOORRRWRR', // y=28
          '..OOORROIIIIIIIOORRRWR', // y=29: ear mask coverage begins (x=26..29)
          '.OODOROIIIIIIIIIOORRRW', // y=30
          '.OORROIIIIIIIIIIIOORRW', // y=31: wide sharp iconic Spider-Man white lens
          'OORROOIIIIIIIIIIIEOORW', // y=32
          'ODRRROOIIIIIIIIIIEOORW', // y=33: cool silver underside shade on lens
          'ODWRRROOIIIIIIIIEOORRW', // y=34: radial temple web + nose bridge
          'ODRRRRROOOIIIIIEOORRRW', // y=35
          'ODRRRRRRRROOOOOOORRRWR', // y=36: bold black lower eye frame
          'ODWRRRRRWRRRRRRWRRRRWR', // y=37: lower cheek radial web lines
          '.OODRRRWRRWWWWWRRRRRWR', // y=38
          '..OODRRWRRRRRRRWRRRRWR', // y=39: ear contour ends cleanly
          '.....OODDRRWWWWWRRRRWR', // y=40: concentric cheek web ring
          '......OODRRRRRRRWRRRWR', // y=41
          '......OODDRRWRRRRWRRWR', // y=42
          '.......OODDRRWRRRRWRWD', // y=43: solid crimson jaw (NO skin hole at center!)
          '........OODDRRWRRRRRDD', // y=44
          '..........OODDRRRRRWDD', // y=45
          '............OODDDDDDDD', // y=46
          '..............OOOOOOOO', // y=47
          '......................', // y=48
        ],
      },
    ],
    back: [
      {
        // Full webbed crimson Spider-Man mask back covering ears & nape cleanly (44x34 at ox=26, oy=15)
        ox: 26,
        oy: 15,
        palette: SUPER_SPIDERMAN_PALETTE,
        mirrored: true,
        rows: [
          '................OOOOOO', // y=15
          '.............OOORRRRRW', // y=16
          '...........OORRRWRRRHW', // y=17
          '.........OORRRHRWRRRRW', // y=18
          '........OORRRWWWWWWWWR', // y=19
          '.......OORRRHRRRWRRRWR', // y=20
          '......OORRRWRRRRWRRRWR', // y=21
          '......ORRHRRWWWWWRRRWR', // y=22
          '.....OORRRWRRRRRWWRRWR', // y=23
          '.....ORRWWWWWRRRWWRRRW', // y=24
          '.....ORRHRRRRWRRWRRRWR', // y=25
          '....OORRRWRRRWRRWRRRWR', // y=26
          '....ORRRWRRRRWRRWRRRWR', // y=27
          '....ORRRWRRRRRWRWRRRWR', // y=28
          '..OOORRWWWWWWWRRWRRRWR', // y=29: webbed ear-cup & back-of-head web ring
          '.OODORRRRRRRRWRRWRRRWR', // y=30
          '.OORRRWRRRRRRWRRWRRRWR', // y=31
          'OORRRRWRRRRRRWRRWRRRWR', // y=32
          'ODRRRRWRRRRRRRWRWRRRWR', // y=33
          'ODWRRRWWWWWWWWRRWRRRWR', // y=34: mid back web ring
          'ODRRRRRRRRRRRWRRWRRRWR', // y=35
          'ODRRRRWRRRRRRWRRWRRRWR', // y=36
          'ODWRRRWRRRRRRWRRWRRRWR', // y=37
          '.OODRRWRRWWWWWRRWRRRWR', // y=38
          '..OODRRWRRRRRRRRWRRRWR', // y=39
          '.....OODDRRWWWWWRRRRWR', // y=40
          '......OODRRRRRRRWRRRWR', // y=41
          '......OODDRRWRRRRWRRWR', // y=42
          '.......OODDRRWRRRRWRWD', // y=43: solid crimson nape (NO chin/skin notch!)
          '........OODDRRWRRRRRDD', // y=44
          '..........OODDRRRRRWDD', // y=45
          '............OODDDDDDDD', // y=46
          '..............OOOOOOOO', // y=47
          '......................', // y=48
        ],
      },
    ],
  },
  top: {
    sleeves: {
      outlineRadius: 3.75,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        { ratio: 0.8, radius: 2.7, color: '#DC2626' },
        { ratio: 0.42, radius: 2.8, color: '#B91C1C' },
        {
          ratio: 0.36,
          radius: 0.95,
          offsetX: -0.35,
          offsetY: -0.45,
          color: '#EF4444',
        },
      ],
    },
    armBands: [
      // Poster-accurate gold & cream metallic Iron-Spider shoulder/bicep stripe
      { ratio: 0.24, color: '#F59E0B', trimColor: '#FEF9C3', variant: 'doubleStripe' },
    ],
    wristRings: {
      ratios: [0.73],
      radius: 2.35,
      color: '#F59E0B',
      highlightColor: '#FEF08A',
    },
    handGloves: {
      color: '#DC2626',
      shadeColor: '#7F1D1D',
      cuffColor: '#FACC15',
      radius: 3.0,
    },
    front: [
      {
        // Iron-Spider Male FRONT: crimson webbed chest, bold golden Spider emblem, cream-gold shoulder armor, navy abdomen
        ox: 36,
        oy: 47,
        palette: SUPER_SPIDERMAN_PALETTE,
        mirrored: true,
        rows: [
          '.......OOOOO', // y=47: high crimson armored collar
          '......ORRRWR', // y=48
          '....OORRRWRR', // y=49: webbed red collar base
          '..OORRRGGLLR', // y=50: sweeping cream-gold shoulder armor strap
          '.ORRRRGYLLYR', // y=51: bright Iron-Spider shoulder crest + upper spider fang
          'ORRRGYLYRRRY', // y=52: gold spider top legs + center spider head
          'ORGGYRRRYOYY', // y=53: dark framing behind central gold spider thorax
          'ORRRGGGGYYYY', // y=54: unmistakable gold Spider emblem + mid legs
          'ORGGYROYYYYR', // y=55: spider torso + lower sweeping gold legs
          'ORGNYROYYYRO', // y=56: gold rib-trim & spider abdomen over midnight-navy chest
          'ORGNKKGGYYKO', // y=57: navy-armor transition + gold spider lower legs
          'OKNNKKGYYNKO', // y=58: dark navy tactical torso w/ metallic gold V-piping
          'OKNNBKKGGNKO', // y=59
          'OKNNKKKKNNKO', // y=60: clean steel-navy abs
          'OKBNNKKKNNKO', // y=61
          'OKNNKKKKNNKO', // y=62
          'OKNNBKKKDDKO', // y=63: crisp crimson-gold hip chevron
          '.OKKKKKGYYKO', // y=64
          '.OKNNNKGYNKO', // y=65: dark navy waist armor
          '.OKKKNNKKNKO', // y=66
          '..OKKKKKKKKO', // y=67
          '..OOOOOOOOOO', // y=68
        ],
      },
    ],
    back: [
      {
        // Iron-Spider Male BACK: distinct dorsal view — crimson webbed trapezius, gold dorsal V-straps, sleek midnight-navy back
        ox: 36,
        oy: 47,
        palette: SUPER_SPIDERMAN_PALETTE,
        mirrored: true,
        rows: [
          '.......OOOOO', // y=47: high back collar
          '......ORRRWR', // y=48
          '....OORRRWRR', // y=49: upper trapezius web trim
          '..OORRRRRWRR', // y=50
          '.ORRRRGGYYDR', // y=51: gold dorsal shoulder strap angling inward to back socket
          'ORRRRGYYDRRK', // y=52: crimson shoulder-blades + navy dorsal spine recess
          'ORRGGGDRRKKN', // y=53
          'ORGGDRRKKNNN', // y=54
          'ODDRRKKNNNNB', // y=55: sleek dark navy lower back armor
          'OKKKNNNNNNBK', // y=56
          'OKNNNNNNNNKK', // y=57
          'OKNNBNNNNNKK', // y=58
          'OKNNNNNNNNKK', // y=59
          'OKBNNNNNNNKK', // y=60
          'OKNNNNNNNBKK', // y=61
          'OKNNNNNNNNKK', // y=62
          'OKKKNNNNKKKK', // y=63
          '.OKKKGYYKKKO', // y=64: sleek gold lower-back waist piping
          '.OKNNNGYNKKO', // y=65
          '.OKKKNNKKNKO', // y=66
          '..OKKKKKKKKO', // y=67
          '..OOOOOOOOOO', // y=68
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#0F172A',
    shadeColor: '#1E293B',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [
      {
        // Clean fitted midnight-navy tactical pants w/ razor-slim 1px crimson outer stripe
        ox: 35,
        oy: 69,
        palette: SUPER_SPIDERMAN_PALETTE,
        mirrored: true,
        rows: [
          '...OOOOOOOOOO', // y=69
          '..OKNNNNNNNNK', // y=70
          '..OKRNNNNNNBK', // y=71: slim crimson outer thigh piping
          '..OKRNNNNNNNK', // y=72
          '..OKRNNNKKKKK', // y=73
          '..OKRNNNKKKKK', // y=74
          '..OKRNNNKKOOK', // y=75
          '..OKBNNNKKOOK', // y=76
          '...OKNNNKKOOK', // y=77
          '...OKNNNKKO.O', // y=78
          '...OKBNNKKO.O', // y=79
          '...OKNNNKKO.O', // y=80
          '...OKBNNKKO.O', // y=81
          '...OKNNNKKO.O', // y=82
          '...OKKKKKKO.O', // y=83
          '...OKNNNNKO.O', // y=84
        ],
      },
    ],
    back: [
      {
        ox: 35,
        oy: 69,
        palette: SUPER_SPIDERMAN_PALETTE,
        mirrored: true,
        rows: [
          '...OOOOOOOOOO',
          '..OKNNNNNNNNK',
          '..OKRNNNNNNNK',
          '..OKRNNNNNNNK',
          '..OKRNNNKKKKK',
          '..OKRNNNKKKKK',
          '..OKRNNNKKOOK',
          '..OKNNNNKKOOK',
          '...OKNNNKKOOK',
          '...OKNNNKKO.O',
          '...OKNNNKKO.O',
          '...OKNNNKKO.O',
          '...OKBNNKKO.O',
          '...OKNNNKKO.O',
          '...OKKKKKKO.O',
          '...OKNNNNKO.O',
        ],
      },
    ],
    frontSit: [
      {
        ox: 35,
        oy: 69,
        palette: SUPER_SPIDERMAN_PALETTE,
        mirrored: true,
        rows: [
          '...OOOOOOOOOO',
          '..OKNNNNNNNNK',
          '..OKRNNNNNNBK',
          '..OKRNNNKKKKK',
          '..OKRNNNKKOOK',
          '..OKBNNNKKO.O',
          '...OKNNNKKO.O',
          '...OKKKKKKO.O',
        ],
      },
    ],
    backSit: [
      {
        ox: 35,
        oy: 69,
        palette: SUPER_SPIDERMAN_PALETTE,
        mirrored: true,
        rows: [
          '...OOOOOOOOOO',
          '..OKNNNNNNNNK',
          '..OKRNNNNNNNK',
          '..OKRNNNKKKKK',
          '..OKRNNNKKOOK',
          '..OKNNNNKKO.O',
          '...OKNNNKKO.O',
          '...OKKKKKKO.O',
        ],
      },
    ],
  },
  boots: {
    ops: [
      {
        // Tall crimson webbed Spider-Man boots w/ crisp metallic gold V-cuff & clean sole (y=84..97)
        kind: 'bitmap',
        dx: -1,
        dy: -13,
        onlyFront: true,
        mirrorForRightLeg: true,
        palette: SUPER_SPIDERMAN_PALETTE,
        rows: [
          '.OOOOOOOO.', // y=84: sharp gold cuff top rim
          'OAGGLLYYGO', // y=85: gleaming gold V-chevron top band
          'ORGGYYYYGO', // y=86: crimson meets sharp gold V-collar
          'ORRRWRRRRO', // y=87: vivid crimson webbed boot shaft
          'OHRWRRWRRO', // y=88
          'OWWWWWWWWO', // y=89: crisp horizontal web seam
          'ORRRWRRRRO', // y=90
          'ODRRWRRRRO', // y=91
          'OWWWWWWWWO', // y=92: horizontal web seam
          'OHRRWRRRRO', // y=93
          'ORRRWRRRRO', // y=94
          'ODDDDDDDDO', // y=95: deep crimson boot sole
          'OKKKKKKKKO', // y=96
          '.OOOOOOOO.', // y=97
        ],
      },
      {
        kind: 'bitmap',
        dx: -1,
        dy: -13,
        onlyBack: true,
        mirrorForRightLeg: true,
        palette: SUPER_SPIDERMAN_PALETTE,
        rows: [
          '.OOOOOOOO.',
          'OAGGYYYYGO',
          'ORGGYYYYGO',
          'ORRRWRRRRO',
          'ORRWRRWRRO',
          'OWWWWWWWWO',
          'ORRRWRRRRO',
          'ODRRWRRRRO',
          'OWWWWWWWWO',
          'ORRRWRRRRO',
          'ODRRWRRRRO',
          'ODDDDDDDDO',
          'OKKKKKKKKO',
          '.OOOOOOOO.',
        ],
      },
    ],
  },
};

const SUPER_SPIDERMAN_FEMALE_HAIR_PALETTE: Record<string, string> = {
  K: '#0B111C',
  S: '#0F172A',
  M: '#162030',
  B: '#1E293B',
  H: '#38465E',
  W: '#F8FAFC',
  P: '#F48FB1',
  T: '#38BDF8',
};

const SUPER_SPIDERMAN_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'super_spiderman_female',
  setId: 'super_spiderman_female',
  topId: 'super_spiderman_female_top',
  bottomId: 'super_spiderman_female_bottom',
  hairStyle: 'super_spiderman_hair_female',
  hair: {
    frontBehind: [
      {
        ox: 17,
        oy: -4,
        rows: [],
        palette: SUPER_SPIDERMAN_FEMALE_HAIR_PALETTE,
        baseSheetHairId: 'f_long_ahoge',
        baseSheetVariant: 'frontBehind',
      },
    ],
    front: [
      {
        // Layer 1: Pixel-HD crimson webbed half-mask with iconic white Spider lenses baked into this hairstyle
        ox: 30,
        oy: 18,
        palette: SUPER_SPIDERMAN_PALETTE,
        mirrored: true,
        rows: [
          '.....OORRRHRWRRRRW', // y=18
          '....OORRRWWWWWWWWR', // y=19
          '...OORRRHRRRWRRRWR', // y=20
          '..OORRRWRRRRWRRRWR', // y=21
          '..ORRHRRWWWWWRRRWR', // y=22
          '.OORRRWRRRRRWWRRWR', // y=23
          '.ORRWWWWWRRRWWRRRW', // y=24
          '.ORRHRRRRWRRWRRRWR', // y=25
          'OORRRWOOORRRWRRRWR', // y=26: top black brow wing of fierce Spider lens
          'ORRRWOIIOORRRRRWRW', // y=27
          'ORRROIIIIIOORRRWRR', // y=28
          'ORROIIIIIIIOORRRWR', // y=29: bright pure white Spider-Man eye
          'ORROIIIIIIIIOORRRW', // y=30
          'ODROIIIIIIIIIOORRW', // y=31
          'ODROOIIIIIIIEOORRW', // y=32: crisp silver lens underside
          'ODRROOIIIIIIEOORRW', // y=33
          'ODRRRROOIIIIEOORRW', // y=34
          'OODRRRROOOIEOORRRW', // y=35
          '.OODRRRROOOOOORRRW', // y=36: lower eye outline
          '...OODDRRWRRRRRWRR', // y=37: sharp half-mask cheekbone taper
          '......OODDRRRRRWRR', // y=38
          '.........OODDRRWRR', // y=39: crisp red nose-point above mouth
          '............OOOOOO', // y=40: clean lower rim exposing mouth & chin
        ],
      },
      {
        // Layer 2: Long wavy ahoge hair form draping naturally over the upper forehead & framing the half-mask
        ox: 17,
        oy: -4,
        rows: [],
        palette: SUPER_SPIDERMAN_FEMALE_HAIR_PALETTE,
        baseSheetHairId: 'f_long_ahoge',
        baseSheetVariant: 'front',
      },
    ],
    back: [
      {
        ox: 27,
        oy: 2,
        rows: [],
        palette: SUPER_SPIDERMAN_FEMALE_HAIR_PALETTE,
        baseSheetHairId: 'f_long_ahoge',
        baseSheetVariant: 'back',
      },
    ],
  },
  top: {
    sleeves: {
      outlineRadius: 3.6,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        // Matching Female Iron-Spider poster: sleek dark navy upper sleeve -> crisp crimson forearm
        { ratio: 0.8, radius: 2.55, color: '#DC2626' },
        { ratio: 0.44, radius: 2.6, color: '#0F172A' },
        {
          ratio: 0.36,
          radius: 0.88,
          offsetX: -0.3,
          offsetY: -0.4,
          color: '#EF4444',
        },
      ],
    },
    armBands: [
      { ratio: 0.3, color: '#F59E0B', trimColor: '#FEF9C3', variant: 'doubleStripe' },
    ],
    wristRings: {
      ratios: [0.74],
      radius: 2.25,
      color: '#F59E0B',
      highlightColor: '#FEF08A',
    },
    handGloves: {
      color: '#DC2626',
      shadeColor: '#7F1D1D',
      cuffColor: '#FACC15',
      radius: 2.95,
    },
    front: [
      {
        // Iron-Spider Female FRONT: crimson collar, dark navy shoulders, glowing gold V-spider crest, webbed crimson corset
        ox: 36,
        oy: 47,
        palette: SUPER_SPIDERMAN_PALETTE,
        mirrored: true,
        rows: [
          '.......OOOOO', // y=47: high crimson webbed collar
          '......ORRRWR', // y=48
          '....OORRRWRR', // y=49
          '...OOKKGGYLR', // y=50: midnight-navy shoulder armor w/ gleaming gold collarbone strap
          '..OKKKGYLLYR', // y=51
          '.OKKKGYLYRRR', // y=52: gold spider shoulder leg framing red chest
          '.OKKGYRRRYOY', // y=53: crisp gold Spider emblem centered on chest
          '.OKRRGGYYYYY', // y=54
          '.OKRGGGYYYYR', // y=55
          '.OKGYRRWYYYR', // y=56: sculpted webbed crimson corset w/ gold V-piping
          '.OKGDRRWRGYO', // y=57
          '..OKRRRWRGYK', // y=58
          '..OKDRWWRGYK', // y=59
          '..OKKDRRWRRK', // y=60: crimson abdomen diamond + dark navy side waist
          '..OKKDRRRWRO', // y=61
          '..OKNKDRRWRK', // y=62
          '..OKNNKGRRGK', // y=63: gold V-piping framing lower crimson bodice
          '..OKNNKKGYRK', // y=64
          '..OKNNNKKGYK', // y=65: dark midnight-navy fitted waist
          '..OKNNNKKNKO', // y=66
          '..OKKKKKKKKO', // y=67
          '...OOOOOOOOO', // y=68
        ],
      },
    ],
    back: [
      {
        // Iron-Spider Female BACK: clean back armor w/ crimson collar, dark navy back, subtle crimson spine diamond & gold piping
        ox: 36,
        oy: 47,
        palette: SUPER_SPIDERMAN_PALETTE,
        mirrored: true,
        rows: [
          '.......OOOOO', // y=47
          '......ORRRWR', // y=48
          '....OORRRWRR', // y=49
          '...OOKKGGYDR', // y=50: gold dorsal collar trim + dark navy shoulders
          '..OKKKGYDRRR', // y=51
          '.OKKKKNNDRRR', // y=52
          '.OKNNNNKKDRR', // y=53: slim crimson spine stripe on sleek navy back
          '.OKNNNNKKDRR', // y=54
          '.OKNNNBKKDRR', // y=55
          '.OKNNNNKKGDR', // y=56
          '.OKNNNNKKGYK', // y=57
          '..OKNNNKKGYK', // y=58
          '..OKNNNNKKNK', // y=59
          '..OKNNNBKKNK', // y=60
          '..OKNNNNKKNO', // y=61
          '..OKNNNNNNNK', // y=62
          '..OKNNNNNNNK', // y=63
          '..OKKKGYYKKK', // y=64: gold lower-back piping
          '..OKNNNGYNKK', // y=65
          '..OKNNNKKNKO', // y=66
          '..OKKKKKKKKO', // y=67
          '...OOOOOOOOO', // y=68
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#0F172A',
    shadeColor: '#1E293B',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [
      {
        // Sleek dark midnight-navy Iron-Spider female suit legs w/ razor-slim crimson outer piping
        ox: 35,
        oy: 68,
        palette: SUPER_SPIDERMAN_PALETTE,
        mirrored: true,
        rows: [
          '....OOOOOOOOO', // y=68
          '...OKNNNNNNNK', // y=69
          '...OKRNNNNNBK', // y=70: crisp 1px crimson outer stripe
          '...OKRNNNNNNK', // y=71
          '...OKRGNKKKKK', // y=72: subtle gold hip accent
          '...OKRNNKKKKK', // y=73
          '...OKRNNKKOOK', // y=74
          '...OKRNNKKOOK', // y=75
          '...OKBNNKKOOK', // y=76
          '...OKRNNKKOOK', // y=77
          '...OKRNNKKOOK', // y=78
          '...OKNNNKKO.O', // y=79
          '...OKBNNKKO.O', // y=80
          '...OKRNNKKO.O', // y=81
          '...OKKKKKKO.O', // y=82
          '...OKNNNNKO.O', // y=83
          '...OKNNNNKO.O', // y=84
        ],
      },
    ],
    back: [
      {
        ox: 35,
        oy: 68,
        palette: SUPER_SPIDERMAN_PALETTE,
        mirrored: true,
        rows: [
          '....OOOOOOOOO',
          '...OKNNNNNNNK',
          '...OKRNNNNNNK',
          '...OKRNNNNNNK',
          '...OKRGNKKKKK',
          '...OKRNNKKKKK',
          '...OKRNNKKOOK',
          '...OKRNNKKOOK',
          '...OKBNNKKOOK',
          '...OKRNNKKOOK',
          '...OKRNNKKOOK',
          '...OKNNNKKO.O',
          '...OKBNNKKO.O',
          '...OKRNNKKO.O',
          '...OKKKKKKO.O',
          '...OKNNNNKO.O',
          '...OKNNNNKO.O',
        ],
      },
    ],
    frontSit: [
      {
        ox: 35,
        oy: 68,
        palette: SUPER_SPIDERMAN_PALETTE,
        mirrored: true,
        rows: [
          '....OOOOOOOOO',
          '...OKNNNNNNNK',
          '...OKRNNNNNBK',
          '...OKRGNKKKKK',
          '...OKRNNKKOOK',
          '...OKRNNKKO.O',
          '...OKNNNKKO.O',
          '...OKKKKKKO.O',
        ],
      },
    ],
    backSit: [
      {
        ox: 35,
        oy: 68,
        palette: SUPER_SPIDERMAN_PALETTE,
        mirrored: true,
        rows: [
          '....OOOOOOOOO',
          '...OKNNNNNNNK',
          '...OKRNNNNNNK',
          '...OKRGNKKKKK',
          '...OKRNNKKOOK',
          '...OKRNNKKO.O',
          '...OKNNNKKO.O',
          '...OKKKKKKO.O',
        ],
      },
    ],
  },
  boots: {
    ops: [
      {
        // Tall crimson webbed female boots w/ gleaming gold V-cuff & clean sole (y=84..97)
        kind: 'bitmap',
        dx: -1,
        dy: -13,
        onlyFront: true,
        mirrorForRightLeg: true,
        palette: SUPER_SPIDERMAN_PALETTE,
        rows: [
          '.OOOOOOOO.',
          'OAGGLLYYGO',
          'ORGGYYYYGO',
          'ORRRWRRRRO',
          'OHRWRRWRRO',
          'OWWWWWWWWO',
          'ORRRWRRRRO',
          'ODRRWRRRRO',
          'OWWWWWWWWO',
          'OHRRWRRRRO',
          'ORRRWRRRRO',
          'ODDDDDDDDO',
          'OKKKKKKKKO',
          '.OOOOOOOO.',
        ],
      },
      {
        kind: 'bitmap',
        dx: -1,
        dy: -13,
        onlyBack: true,
        mirrorForRightLeg: true,
        palette: SUPER_SPIDERMAN_PALETTE,
        rows: [
          '.OOOOOOOO.',
          'OAGGYYYYGO',
          'ORGGYYYYGO',
          'ORRRWRRRRO',
          'ORRWRRWRRO',
          'OWWWWWWWWO',
          'ORRRWRRRRO',
          'ODRRWRRRRO',
          'OWWWWWWWWO',
          'ORRRWRRRRO',
          'ODRRWRRRRO',
          'ODDDDDDDDO',
          'OKKKKKKKKO',
          '.OOOOOOOO.',
        ],
      },
    ],
  },
};

const MINION_PALETTE: Record<string, string> = {
  O: OUTLINE,
  Y: '#FDE047', // vivid yellow tee
  H: '#FEF08A', // sunlit yellow highlight
  S: '#EAB308', // warm yellow shadow
  B: '#3B82F6', // washed denim mid-blue
  L: '#60A5FA', // soft denim highlight
  D: '#1D4ED8', // deep denim crease/shadow
  N: '#1E3A8A', // dark indigo pocket/stitch shadow
  K: '#1F2937', // charcoal button & Minion emblem ring
  W: '#F8FAFC', // button X stitch / highlight
};

const MINION_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'minion_male',
  setId: 'minion_male',
  topId: 'minion_male_top',
  bottomId: 'minion_male_bottom',
  hairStyle: 'minion_hair_male',
  hiRes: {
    sheetUrl: './packs/minion_sheet.png',
    top: {
      front: { sx: 8, sy: 240, sw: 96, sh: 96, dx: 36, dy: 47, dw: 24, dh: 24 },
      back: { sx: 112, sy: 240, sw: 96, sh: 96, dx: 36, dy: 47, dw: 24, dh: 24 },
    },
    bottomSkirt: {
      front: { sx: 8, sy: 344, sw: 104, sh: 94, dx: 35, dy: 67, dw: 26, dh: 23.5 },
      back: { sx: 120, sy: 344, sw: 104, sh: 94, dx: 35, dy: 67, dw: 26, dh: 23.5 },
      frontSit: { sx: 232, sy: 344, sw: 104, sh: 72, dx: 35, dy: 67, dw: 26, dh: 18 },
      backSit: { sx: 344, sy: 344, sw: 104, sh: 72, dx: 35, dy: 67, dw: 26, dh: 18 },
    },
  },
  top: {
    skipSideOutline: true,
    torsoSideBottom: 69,
    sleeves: {
      outlineRadius: 3.7,
      outlineRatio: 0.44,
      outlineColor: OUTLINE,
      segments: [
        { ratio: 0.42, radius: 2.75, color: '#FACC15' },
        {
          ratio: 0.36,
          radius: 1.0,
          offsetX: -0.3,
          offsetY: -0.4,
          color: '#FEF08A',
        },
      ],
    },
    front: [
      {
        ox: 36,
        oy: 47,
        palette: MINION_PALETTE,
        mirrored: true,
        rows: [
          '............',
          '............',
          '............',
          '..OOOOOOOOOO',
          '.OYYBYYYYYYH',
          'OYYBYYYYYYHY',
          'OYYBYYYYYYYY',
          'OYYBYYYYYYYY',
          'OYYBYYYYYYYY',
          'OYYKBLLLLLLB',
          'OYOKWBBBBBBB',
          'OYOKBLLLLLLB',
          'OYOBBBLKKKBL',
          'OYOBBBKWKWKB',
          'OYOBBBKWWKWB',
          'OYOBBBKWWKWB',
          'OYSDBBDKKKBD',
          'OYSDBBBBBBBB',
          '.OSDDDDDDDDD',
          '.OBBBBBBBBBB',
          '.OBBBBBBBBBB',
          '.OOOOOOOOOOO',
        ],
      },
    ],
    back: [
      {
        ox: 36,
        oy: 47,
        palette: MINION_PALETTE,
        mirrored: true,
        rows: [
          '............',
          '............',
          '............',
          '..OOOOOOOOOO',
          '.OYYBYYYYYYY',
          'OYYBYYYYYYYY',
          'OYYBBYYYYYYY',
          'OYYYBBYYYYYY',
          'OYYYYBBBBBBB',
          'OYYYYBLLLLLB',
          'OYYYYBBBBBBB',
          'OYYYYBBBBBBB',
          'OYYYYBBBBBBB',
          'OYYYYBBBBBBB',
          'OYYYYBBBBBBB',
          'OYYYYBBBBBBB',
          'OYYYSBDDDDDB',
          'OYYYSBBBBBBB',
          '.OYYSDDDDDDD',
          '.OBBBBBBBBBB',
          '.OBBBBBBBBBB',
          '.OOOOOOOOOOO',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#3B82F6',
    shadeColor: '#1D4ED8',
    extendToCalf: true,
    extendWhenSitting: true,
  },
  bottomSkirt: {
    front: [
      {
        ox: 35,
        oy: 68,
        palette: MINION_PALETTE,
        mirrored: true,
        rows: [
          '..OOOOOOOOOOO',
          '..OBLLLLLLLLB',
          '..OBBBBBBBBBB',
          '..OBBBBBBBBBB',
          '..OBBBBBDDDDD',
          '..OBDBBBDDDDD',
          '..OBBBBBKOOK.',
          '..OBBBBBKOOK.',
          '...OBBBBKOOK.',
          '...OBDBBKOOK.',
          '...OBBBBKOOK.',
          '...OBBBBKO.O.',
          '...OBBBBKO.O.',
          '...OBDBBKO.O.',
          '...OBBBBKO.O.',
          '...ODDDDKO.O.',
          '...OOOOOOO.O.',
        ],
      },
    ],
    back: [
      {
        ox: 35,
        oy: 68,
        palette: MINION_PALETTE,
        mirrored: true,
        rows: [
          '..OOOOOOOOOOO',
          '..OBBBBBBBBBB',
          '..OBBBBBBBBBB',
          '..OBDBBBBBBBB',
          '..OBBBBBDDDDD',
          '..OBDBBBDDDDD',
          '..OBBBBBKOOK.',
          '..OBBBBBKOOK.',
          '...OBBBBKOOK.',
          '...OBDBBKOOK.',
          '...OBBBBKOOK.',
          '...OBBBBKO.O.',
          '...OBBBBKO.O.',
          '...OBDBBKO.O.',
          '...OBBBBKO.O.',
          '...ODDDDKO.O.',
          '...OOOOOOO.O.',
        ],
      },
    ],
    frontSit: [
      {
        ox: 35,
        oy: 68,
        palette: MINION_PALETTE,
        mirrored: true,
        rows: [
          '..OOOOOOOOOOO',
          '..OBLLLLLLLLB',
          '..OBBBBBBBBBB',
          '..OBBBBBDDDDD',
          '..OBBBBBKOOK.',
          '...OBBBBKO.O.',
          '...OBDBBKO.O.',
          '...ODDDDKO.O.',
        ],
      },
    ],
    backSit: [
      {
        ox: 35,
        oy: 68,
        palette: MINION_PALETTE,
        mirrored: true,
        rows: [
          '..OOOOOOOOOOO',
          '..OBBBBBBBBBB',
          '..OBBBBBBBBBB',
          '..OBBBBBDDDDD',
          '..OBBBBBKOOK.',
          '...OBBBBKO.O.',
          '...OBDBBKO.O.',
          '...ODDDDKO.O.',
        ],
      },
    ],
  },
};

const MINION_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'minion_female',
  setId: 'minion_female',
  topId: 'minion_female_top',
  bottomId: 'minion_female_bottom',
  hairStyle: 'minion_hair_female',
  hiRes: {
    sheetUrl: './packs/minion_sheet.png',
    top: {
      front: { sx: 216, sy: 240, sw: 96, sh: 96, dx: 36, dy: 47, dw: 24, dh: 24 },
      back: { sx: 320, sy: 240, sw: 96, sh: 96, dx: 36, dy: 47, dw: 24, dh: 24 },
    },
    bottomSkirt: {
      front: { sx: 456, sy: 344, sw: 104, sh: 94, dx: 35, dy: 67, dw: 26, dh: 23.5 },
      back: { sx: 568, sy: 344, sw: 104, sh: 94, dx: 35, dy: 67, dw: 26, dh: 23.5 },
      frontSit: { sx: 680, sy: 344, sw: 104, sh: 72, dx: 35, dy: 67, dw: 26, dh: 18 },
      backSit: { sx: 792, sy: 344, sw: 104, sh: 72, dx: 35, dy: 67, dw: 26, dh: 18 },
    },
  },
  top: {
    skipSideOutline: true,
    torsoSideBottom: 69,
    sleeves: MINION_MALE_DEF.top!.sleeves,
    front: MINION_MALE_DEF.top!.front,
    back: MINION_MALE_DEF.top!.back,
  },
  bottomUnder: MINION_MALE_DEF.bottomUnder,
  bottomSkirt: MINION_MALE_DEF.bottomSkirt,
};

const HEN_UOC_HONG_PALETTE: Record<string, string> = {
  O: OUTLINE,
  M: '#9D4B6E', // rose collar & placket seam
  P: '#FDE2EC', // pastel blush-pink silk
  H: '#FFF7FA', // sakura silk sheen
  S: '#FBCBE0', // soft sakura fold
  K: '#EC4899', // frog button bow
  R: '#DC2626', // red pony motif accent
  W: '#FFFFFF', // crisp white shorts / shoes / lace
  L: '#F1F5F9', // pearl white shadow
  D: '#CBD5E1', // cool slate white crease
};

const HEN_UOC_HONG_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'hen_uoc_hong_male',
  setId: 'hen_uoc_hong_male',
  topId: 'hen_uoc_hong_male_top',
  bottomId: 'hen_uoc_hong_male_bottom',
  hiRes: {
    sheetUrl: './packs/hen_uoc_hong_sheet.png',
    top: {
      front: { sx: 8, sy: 8, sw: 96, sh: 100, dx: 36, dy: 47, dw: 24, dh: 25 },
      back: { sx: 112, sy: 8, sw: 96, sh: 100, dx: 36, dy: 47, dw: 24, dh: 25 },
    },
    bottomSkirt: {
      front: { sx: 8, sy: 116, sw: 104, sh: 68, dx: 35, dy: 67, dw: 26, dh: 17 },
      back: { sx: 120, sy: 116, sw: 104, sh: 68, dx: 35, dy: 67, dw: 26, dh: 17 },
      frontSit: { sx: 232, sy: 116, sw: 104, sh: 60, dx: 35, dy: 67, dw: 26, dh: 15 },
      backSit: { sx: 344, sy: 116, sw: 104, sh: 60, dx: 35, dy: 67, dw: 26, dh: 15 },
    },
    boots: {
      front: { sx: 8, sy: 268, sw: 36, sh: 44, dx: -1, dy: -10, dw: 9, dh: 11 },
      back: { sx: 52, sy: 268, sw: 36, sh: 44, dx: -1, dy: -10, dw: 9, dh: 11 },
    },
  },
  top: {
    skipSideOutline: true,
    torsoSideBottom: 69,
    sleeves: {
      outlineRadius: 3.7,
      outlineRatio: 0.46,
      outlineColor: OUTLINE,
      segments: [
        { ratio: 0.44, radius: 2.75, color: '#FDE2EC' },
        {
          ratio: 0.36,
          radius: 1.0,
          offsetX: -0.3,
          offsetY: -0.4,
          color: '#FFF7FA',
        },
      ],
    },
    front: [
      {
        ox: 36,
        oy: 47,
        palette: HEN_UOC_HONG_PALETTE,
        rows: [
          '.......OOOOOOOOOO.......',
          '......OHPPPMMPPPPO......',
          '......OPPPPKKPPPPO......',
          '..OOOOMMMMMMMMMMMMOOOO..',
          '.OHPPPPPPPPMPPRPPPPPPPO.',
          'OPPPPPPPRPPMPPPPPPPPPPSO',
          'OPPPPPPKPPPPPPPPPPPPPPPO',
          'OPPPPPKMPRPPPPPPHPPPPPPO',
          'OPPPPPWPPPPPPPPPHPPPPPPO',
          'OPPPPPWPPPPPPRPPPHPPPPPO',
          'OPPPPPWPPPPPHPPPPPPPPPPO',
          'OPPPPRPPPPPHPPPRPPPPPPPO',
          'OPPPPPPPPPPPPPPPPPPPPPPO',
          'OPPPPPPPPRPPPPPPPPPPSSPO',
          '.OPPPPPPPPPPPPPPPRPPPSO.',
          '.OSSSSSSSSSSSSSSSSSSSSO.',
          '..OOOOOOOOOOOOOOOOOOOO..',
        ],
      },
    ],
    back: [
      {
        ox: 36,
        oy: 47,
        palette: HEN_UOC_HONG_PALETTE,
        mirrored: true,
        rows: [
          '.......OOOOO',
          '......OHPPPP',
          '......OPPPPP',
          '..OOOOMMMMMM',
          '.OHPPPPPPPPP',
          'OPPPPRPPPPPP',
          'OPPPPPPPPPPP',
          'OPPPPPPPPRPP',
          'OPPPPPPPPPPP',
          'OPPPPPPPPHPP',
          'OPPPPRPPPPPP',
          'OPPPPPPPPPPP',
          'OPPPPPPPPPPP',
          'OPPPPPPPPRPP',
          '.OPPPPPPPPPS',
          '.OSSSSSSSSSS',
          '..OOOOOOOOOO',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#FFFFFF',
    shadeColor: '#CBD5E1',
    extendToCalf: false,
  },
  bottomSkirt: {
    front: [
      {
        ox: 35,
        oy: 68,
        palette: HEN_UOC_HONG_PALETTE,
        mirrored: true,
        rows: [
          '..OOOOOOOOOOO',
          '..OLLWWWWWWWL',
          '..OWWWWWWWWWW',
          '..OWWWWWWWWWD',
          '..OWWWWWWWDDD',
          '..OWWWWWWWDDD',
          '..OWWWWWWWDOO',
          '..OWWWWWWWDOO',
          '..OWWWWWWWDOO',
          '..OWWWWWWWDOO',
          '..ODDDDDDDDOO',
          '..OOOOOOOOOOO',
        ],
      },
    ],
    back: [
      {
        ox: 35,
        oy: 68,
        palette: HEN_UOC_HONG_PALETTE,
        mirrored: true,
        rows: [
          '..OOOOOOOOOOO',
          '..OLLWWWWWWWL',
          '..OWWWWWWWWWW',
          '..OWWDDDDWWWW',
          '..OWWWWWWWDDD',
          '..OWWWWWWWDDD',
          '..OWWWWWWWDOO',
          '..OWWWWWWWDOO',
          '..OWWWWWWWDOO',
          '..OWWWWWWWDOO',
          '..ODDDDDDDDOO',
          '..OOOOOOOOOOO',
        ],
      },
    ],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: -1,
        dy: -10,
        mirrorForRightLeg: true,
        palette: HEN_UOC_HONG_PALETTE,
        rows: [
          '.OOOOOOO.',
          'OWWWKWWWO',
          'OWWWWWWWO',
          'OWWWWWWWO',
          'OLWWWWLLO',
          'OWWWWWWWO',
          'OWWLWLWWO',
          'OWWWWWWWO',
          'ODDDDDDDO',
          '.OOOOOOO.',
        ],
      },
    ],
  },
  vfx: {
    chestFrontSparkles: [
      { x: 43, y: 57, period: 1900, phase: 0.1, kind: 'bling', size: 'small', tone: 'pink' },
      { x: 54, y: 63, period: 2200, phase: 0.9, kind: 'bling', size: 'small', tone: 'pearl' },
    ],
    chestBackSparkles: [
      { x: 46, y: 58, period: 2100, phase: 0.5, kind: 'bling', size: 'small', tone: 'pink' },
    ],
  },
};

const HEN_UOC_HONG_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'hen_uoc_hong_female',
  setId: 'hen_uoc_hong_female',
  topId: 'hen_uoc_hong_female_top',
  bottomId: 'hen_uoc_hong_female_bottom',
  hiRes: {
    sheetUrl: './packs/hen_uoc_hong_sheet.png',
    top: {
      front: { sx: 216, sy: 8, sw: 96, sh: 92, dx: 36, dy: 47, dw: 24, dh: 23 },
      back: { sx: 320, sy: 8, sw: 96, sh: 92, dx: 36, dy: 47, dw: 24, dh: 23 },
    },
    bottomSkirt: {
      front: { sx: 8, sy: 192, sw: 128, sh: 68, dx: 32, dy: 67, dw: 32, dh: 17 },
      back: { sx: 144, sy: 192, sw: 128, sh: 68, dx: 32, dy: 67, dw: 32, dh: 17 },
      frontSit: { sx: 280, sy: 192, sw: 128, sh: 60, dx: 32, dy: 67, dw: 32, dh: 15 },
      backSit: { sx: 416, sy: 192, sw: 128, sh: 60, dx: 32, dy: 67, dw: 32, dh: 15 },
    },
    boots: {
      front: { sx: 96, sy: 268, sw: 36, sh: 44, dx: -1, dy: -10, dw: 9, dh: 11 },
      back: { sx: 140, sy: 268, sw: 36, sh: 44, dx: -1, dy: -10, dw: 9, dh: 11 },
    },
  },
  top: {
    skipSideOutline: true,
    torsoSideBottom: 69,
    front: [
      {
        ox: 36,
        oy: 47,
        palette: HEN_UOC_HONG_PALETTE,
        rows: [
          '.......OOOOOOOOOO.......',
          '......OHPPPMMPPPPO......',
          '......OPPPPKKPPPPO......',
          '..OOOOMMMMMMMMMMMMOOOO..',
          '.OHPPPPPPPPMPPRPPPPPPPO.',
          'OOHPPPPPRPPMPPPPPPPPPHOO',
          '.OHPPPPKPPPPPPPPPPPPPHO.',
          '..OPPPKMPRPPPPPPPHPPPO..',
          '..OPPPWPPPPPPPPPPHPPPO..',
          '..OPPPWPPPPPPRPPPHPPPO..',
          '..OPPPWPPPPPHPPPPPPPPO..',
          '..OPPPRPPPPPHPPPRPPPPO..',
          '..OPPPPPPPPPPPPPPPPPPO..',
          '..OPPPPPPRPPPPPPPPPPSO..',
          '..OPPPPPPPPPPPPPRPPPSO..',
        ],
      },
    ],
    back: HEN_UOC_HONG_MALE_DEF.top!.back,
  },
  bottomUnder: {
    color: '#FFFFFF',
    shadeColor: '#E2E8F0',
    extendToCalf: false,
  },
  bottomSkirt: {
    front: [
      {
        ox: 32,
        oy: 68,
        palette: HEN_UOC_HONG_PALETTE,
        mirrored: true,
        rows: [
          '......OOOOOOOOOO',
          '......OPPPPPPPPP',
          '.....OPPPPRPPPPP',
          '.....OPPPPPPPPHH',
          '....OPPPPPPPPPHH',
          '....OPPRPPPPPPPH',
          '...OPPPPPPPPPPPP',
          '...OPPPPPPRPPPPP',
          '..OPPPPPPPPPPPPP',
          '..OSSSSSSSSSSSSS',
          '..OWWWWWWWWWWWWW',
          '...OOOOOOOOOOOOO',
        ],
      },
    ],
    back: [
      {
        ox: 32,
        oy: 68,
        palette: HEN_UOC_HONG_PALETTE,
        mirrored: true,
        rows: [
          '......OOOOOOOOOO',
          '......OPPPPPPPPP',
          '.....OPPPPPPRPPP',
          '.....OPPPPPPPPPP',
          '....OPPPPPPPPPPP',
          '....OPPPPRPPPPPP',
          '...OPPPPPPPPPPPP',
          '...OPPPPPPPPPPRP',
          '..OPPPPPPPPPPPPP',
          '..OSSSSSSSSSSSSS',
          '..OWWWWWWWWWWWWW',
          '...OOOOOOOOOOOOO',
        ],
      },
    ],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: -1,
        dy: -10,
        mirrorForRightLeg: true,
        palette: HEN_UOC_HONG_PALETTE,
        rows: [
          '.OOOOOOO.',
          'OWWKKKWWO',
          'OWWWWWWWO',
          'OLWWWWLLO',
          'OWWWWWWWO',
          'OWDDDDDWO',
          'OWWWWWWWO',
          'OHWWWWWHO',
          'ODDDDDDDO',
          '.OOOOOOO.',
        ],
      },
    ],
  },
  vfx: HEN_UOC_HONG_MALE_DEF.vfx,
};

const BIEN_VA_EM_PALETTE: Record<string, string> = {
  O: OUTLINE,
  K: '#0B1120', // black shoe sole
  B: '#74C4FC', // pastel sky blue blazer / corset
  H: '#BDE6FF', // bright sky highlight / flowers
  S: '#4BA4EB', // deeper sky shading
  C: '#1D5DE0', // cobalt blue tie / corset lacing & bow
  W: '#FFFFFF', // crisp white shirt / skirt / leg warmers / shoes
  L: '#F1F5F9', // pearl white highlight shadow
  D: '#CBD5E1', // cool slate white pleat / cuff shade
  P: '#EC4899', // pink candy wrapper charm
};

const BIEN_VA_EM_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'bien_va_em_male',
  setId: 'bien_va_em_male',
  topId: 'bien_va_em_male_top',
  bottomId: 'bien_va_em_male_bottom',
  hairStyle: 'bien_va_em_hair_male',
  hiRes: {
    sheetUrl: './packs/bien_va_em_sheet.png',
    top: {
      front: { sx: 8, sy: 180, sw: 96, sh: 100, dx: 36, dy: 48, dw: 24, dh: 25 },
      back: { sx: 112, sy: 180, sw: 96, sh: 100, dx: 36, dy: 48, dw: 24, dh: 25 },
    },
    bottomSkirt: {
      front: { sx: 8, sy: 290, sw: 96, sh: 96, dx: 36, dy: 69, dw: 24, dh: 24 },
      back: { sx: 112, sy: 290, sw: 96, sh: 96, dx: 36, dy: 69, dw: 24, dh: 24 },
      frontSit: { sx: 216, sy: 290, sw: 100, sh: 76, dx: 35.5, dy: 69, dw: 25, dh: 19 },
      backSit: { sx: 324, sy: 290, sw: 100, sh: 76, dx: 35.5, dy: 69, dw: 25, dh: 19 },
    },
    boots: {
      front: { sx: 8, sy: 398, sw: 36, sh: 32, dx: -1, dy: -7, dw: 9, dh: 8 },
      back: { sx: 52, sy: 398, sw: 36, sh: 32, dx: -1, dy: -7, dw: 9, dh: 8 },
      frontSit: { sx: 96, sy: 398, sw: 36, sh: 44, dx: -1, dy: -10, dw: 9, dh: 11 },
      backSit: { sx: 140, sy: 398, sw: 36, sh: 44, dx: -1, dy: -10, dw: 9, dh: 11 },
    },
  },
  top: {
    skipSideOutline: true,
    torsoSideBottom: 70,
    sleeves: {
      outlineRadius: 3.9,
      outlineRatio: 0.51,
      outlineColor: OUTLINE,
      segments: [
        // Draw longer white rolled cuff first, then crisp dark fold seam, then sky-blue upper blazer sleeve on top
        { ratio: 0.47, radius: 3.0, color: '#CBD5E1' },
        { ratio: 0.44, radius: 3.0, color: '#FFFFFF' },
        { ratio: 0.35, radius: 3.05, color: OUTLINE },
        { ratio: 0.32, radius: 2.95, color: '#78C2FB' },
        {
          ratio: 0.26,
          radius: 1.4,
          offsetX: -0.45,
          offsetY: -0.45,
          color: '#C4E8FF',
        },
      ],
    },
    front: [
      {
        ox: 36,
        oy: 47,
        palette: BIEN_VA_EM_PALETTE,
        rows: [
          '......OOOOOOOOOOOO......',
          '.....OWWWWWWCCCCCCO.....',
          '...OOOBBWWWWWCCCCBOOO...',
          '..OHBBBBWWWWWCCCBBBBBO..',
          '.OBBHBBBBWWWCWWBBBBBBBO.',
          'OBBBBBHBBWWWCWBBBBHBBBBO',
          'OBBBHBBBBWWWCWWBBBBBBBBO',
          'OBBBBBBBBWWWCWWBBHBBBBBO',
          'OBBHBBBBWWWWCWWWBBBBBBBO',
          'OBBBBBBBWWWWCWWWBBHBBBBO',
          'OBBBBBHBBWWWCWWBBBBBBBBO',
          'OBBBBBBBBWWWCWWBBBBBBBBO',
          'OBBHBBBBWWWWCWWWBBHBBBBO',
          'OBBBBBBBWWWWWWWWBBBBBBBO',
          '.OBBBBBBWWWWWWWWBBBBBSO.',
          '.OSSSSSSOOWWWWOSSSSSSSO.',
          '..OOOOOO..OOOO..OOOOOO..',
        ],
      },
    ],
    back: [
      {
        ox: 36,
        oy: 47,
        palette: BIEN_VA_EM_PALETTE,
        mirrored: true,
        rows: [
          '......OOOOOO',
          '.....OWWWWWW',
          '...OOOBBBBBB',
          '..OHBBBBBBBB',
          '.OBBHBBBBHBB',
          'OBBBBBBBBBBB',
          'OBBBHBBBBBBB',
          'OBBBBBBBBBHB',
          'OBBBBBHBBBBB',
          'OBBBBBBBBBBB',
          'OBBHBBBBHBBB',
          'OBBBBBBBBBBB',
          'OBBBBBBBBBBB',
          'OBBBHBBBBBBB',
          '.OBBBBBBBBBS',
          '.OSSSSSSSSSS',
          '..OOOOOOOOOO',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#FFFFFF',
    shadeColor: '#CBD5E1',
    extendToCalf: true,
    extendWhenSitting: true,
  },
  bottomSkirt: {
    front: [
      {
        ox: 35,
        oy: 68,
        palette: BIEN_VA_EM_PALETTE,
        mirrored: true,
        rows: [
          '..OOOOOOOOOOO',
          '..OLLWWWWWWWL',
          '..OWWWWWWWWWW',
          '..OWWWWWWWWWD',
          '..OWWWWWWWDDD',
          '..OWWWWWWWDOO',
          '..OWWWWWWWDOO',
          '..OWWWWWWWDOO',
          '..OWWWWWWWDOO',
          '..OWWWWWWWDOO',
          '..OLWWWWWLDOO',
          '..ODDDDDDDDOO',
          '..OOOOOOOOOOO',
        ],
      },
    ],
    back: [
      {
        ox: 35,
        oy: 68,
        palette: BIEN_VA_EM_PALETTE,
        mirrored: true,
        rows: [
          '..OOOOOOOOOOO',
          '..OLLWWWWWWWL',
          '..OWWWWWWWWWW',
          '..OWWDDDDWWWW',
          '..OWWWWWWWDDD',
          '..OWWWWWWWDOO',
          '..OWWWWWWWDOO',
          '..OWWWWWWWDOO',
          '..OWWWWWWWDOO',
          '..OWWWWWWWDOO',
          '..OLWWWWWLDOO',
          '..ODDDDDDDDOO',
          '..OOOOOOOOOOO',
        ],
      },
    ],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: -1,
        dy: -8,
        mirrorForRightLeg: true,
        palette: BIEN_VA_EM_PALETTE,
        rows: [
          '.OOOOOOO.',
          'OWWWWWWWO',
          'OLWWWWLLO',
          'OWWWWWWWO',
          'ODDDDDDDO',
          'OKKKKKKKO',
          'OKKKKKKKO',
          '.OOOOOOO.',
        ],
      },
    ],
  },
  vfx: {
    chestFrontSparkles: [
      { x: 43, y: 56, period: 1900, phase: 0.2, kind: 'bling', size: 'small', tone: 'cyan' },
      { x: 54, y: 62, period: 2200, phase: 1.0, kind: 'bling', size: 'small', tone: 'pearl' },
    ],
    chestBackSparkles: [
      { x: 47, y: 58, period: 2100, phase: 0.6, kind: 'bling', size: 'small', tone: 'cyan' },
    ],
  },
};

const BIEN_VA_EM_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'bien_va_em_female',
  setId: 'bien_va_em_female',
  topId: 'bien_va_em_female_top',
  bottomId: 'bien_va_em_female_bottom',
  hairStyle: 'bien_va_em_hair_female',
  hiRes: {
    sheetUrl: './packs/bien_va_em_sheet.png',
    top: {
      front: { sx: 216, sy: 180, sw: 96, sh: 96, dx: 36, dy: 49, dw: 24, dh: 24 },
      back: { sx: 320, sy: 180, sw: 96, sh: 96, dx: 36, dy: 49, dw: 24, dh: 24 },
    },
    bottomSkirt: {
      front: { sx: 432, sy: 290, sw: 132, sh: 64, dx: 31.5, dy: 66.5, dw: 33, dh: 16 },
      back: { sx: 572, sy: 290, sw: 132, sh: 64, dx: 31.5, dy: 66.5, dw: 33, dh: 16 },
      frontSit: { sx: 712, sy: 290, sw: 136, sh: 56, dx: 31, dy: 66.5, dw: 34, dh: 14 },
      backSit: { sx: 856, sy: 290, sw: 136, sh: 56, dx: 31, dy: 66.5, dw: 34, dh: 14 },
    },
    boots: {
      front: { sx: 192, sy: 398, sw: 38, sh: 54, dx: -1.25, dy: -12.5, dw: 9.5, dh: 13.5 },
      back: { sx: 238, sy: 398, sw: 38, sh: 54, dx: -1.25, dy: -12.5, dw: 9.5, dh: 13.5 },
      frontSit: { sx: 284, sy: 398, sw: 38, sh: 44, dx: -1.25, dy: -10, dw: 9.5, dh: 11 },
      backSit: { sx: 330, sy: 398, sw: 38, sh: 44, dx: -1.25, dy: -10, dw: 9.5, dh: 11 },
    },
  },
  top: {
    skipSideOutline: true,
    torsoSideBottom: 68,
    front: [
      {
        ox: 36,
        oy: 47,
        palette: BIEN_VA_EM_PALETTE,
        rows: [
          '....OO............OO....',
          '....OBO..........OBO....',
          '...OHBBOOOOOOOOOOBBHO...',
          '...OBBBBBBBBBBBBBBBBO...',
          '..OHBBBBBBCBBCBBBBBBBO..',
          '..OBBBBBBBCBBCBBBBBBBO..',
          '..OBBBBBBBBCCBBBBBBBBO..',
          '...OBBBBBBCBBCBBBBBBO...',
          '...OBBBBBBCCCCBBBBBBO...',
          '...OBBBBBBCBBCBBBBBBO...',
          '...OBBBBBCBBBBBBBBBSO...',
          '...OSSSSSCSSSSCSSSSSO...',
          '....OOOO.OOOOO..OOOO....',
        ],
      },
    ],
    back: [
      {
        ox: 36,
        oy: 47,
        palette: BIEN_VA_EM_PALETTE,
        mirrored: true,
        rows: [
          '....OO......',
          '....OBO.....',
          '...OHBBOOOOO',
          '...OBBBBBBBB',
          '..OHBBBBBBBB',
          '..OBBBBBBBBB',
          '..OBBBBBBBBB',
          '...OBBBBBBBB',
          '...OBBBBBCCC',
          '...OBBBBBBCB',
          '...OBBBBBCBB',
          '...OSSSSSCSS',
          '....OOOOOOOO',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#FFFFFF',
    shadeColor: '#E2E8F0',
    extendToCalf: false,
  },
  bottomSkirt: {
    front: [
      {
        ox: 32,
        oy: 68,
        palette: BIEN_VA_EM_PALETTE,
        rows: [
          '......OOOOOOOOOOOOOOOOOOOO......',
          '......OWWWWWWWWWWWWWWWWWWO......',
          '.....OWDWWWDWWWDWWWDWWWDWWO.....',
          '.....OWDWWWDWWWDWWWDWWWDWWO.....',
          '....OWWDWWWDWWWDWWWDCPPDWWWO....',
          '....OWWDWWWDWWWDWWWCPPCDWWWO....',
          '...OWWWDWWWDWWWDWWWCPCDWWWWO...',
          '...OWWWDWWWDWWWDWWWDWWWDWWWWO...',
          '..OWWWWDWWWDWWWDWWWDWWWDWWWWWO..',
          '..ODDDDDDDDDDDDDDDDDDDDDDDDDDO..',
          '...OOOOOOOOOOOOOOOOOOOOOOOOOO...',
        ],
      },
    ],
    back: [
      {
        ox: 32,
        oy: 68,
        palette: BIEN_VA_EM_PALETTE,
        mirrored: true,
        rows: [
          '......OOOOOOOOOO',
          '......OWWWWWWWWW',
          '.....OWDWWWDWWWD',
          '.....OWDWWWDWWWD',
          '....OWWDWWWDWWWD',
          '....OWWDWWWDWWWD',
          '...OWWWDWWWDWWWD',
          '...OWWWDWWWDWWWD',
          '..OWWWWDWWWDWWWD',
          '..ODDDDDDDDDDDDD',
          '...OOOOOOOOOOOOO',
        ],
      },
    ],
  },
  boots: {
    ops: [
      {
        kind: 'bitmap',
        dx: -1.5,
        dy: -13,
        mirrorForRightLeg: true,
        palette: BIEN_VA_EM_PALETTE,
        rows: [
          '..OOOOOO..',
          '.OWWWWWWO.',
          '.ODDDDDDO.',
          'OWWWWWWWWO',
          'ODDDDDDDDO',
          'OWWWWWWWWO',
          'ODDDDDDDDO',
          'OWWWWWWWWO',
          'OLWWWWWWLO',
          'ODDDDDDDDO',
          'OWWWWWWWWO',
          'ODDDDDDDDO',
          '.OOOOOOOO.',
        ],
      },
    ],
  },
  vfx: {
    hairFrontSparkles: [
      { x: 40, y: 4.5, period: 2100, phase: 0.4, kind: 'bling', size: 'small', tone: 'cyan' },
    ],
    chestFrontSparkles: [
      { x: 43, y: 58, period: 1900, phase: 0.1, kind: 'bling', size: 'small', tone: 'cyan' },
      { x: 54, y: 63, period: 2200, phase: 0.9, kind: 'bling', size: 'small', tone: 'pearl' },
    ],
    chestBackSparkles: [
      { x: 47, y: 58, period: 2100, phase: 0.5, kind: 'bling', size: 'small', tone: 'cyan' },
    ],
  },
};

const PIJAMA_BINH_NGO_SHEET_URL = './packs/pijama_binh_ngo_sheet.png';

function makePijamaBinhNgoDef(
  id: 'pijama_tim' | 'pijama_do' | 'pijama_hong' | 'pijama_cam',
  rowIdx: number,
  colors: {
    base: string;
    light: string;
    shade: string;
    trim: string;
    slipperBase: string;
    slipperSole: string;
  }
): UnifiedOutfitDefinition {
  const ry = rowIdx * 96 + 4;
  const pal: Record<string, string> = {
    O: OUTLINE,
    B: colors.base,
    L: colors.light,
    S: colors.shade,
    T: colors.trim,
    F: colors.slipperBase,
    D: colors.slipperSole,
  };
  return {
    id,
    setId: id,
    topId: `${id}_top`,
    bottomId: `${id}_bottom`,
    hiRes: {
      sheetUrl: PIJAMA_BINH_NGO_SHEET_URL,
      top: {
        front: { sx: 4, sy: ry, sw: 88, sh: 88, dx: 37, dy: 50, dw: 22, dh: 22 },
        back: { sx: 100, sy: ry, sw: 88, sh: 88, dx: 37, dy: 50, dw: 22, dh: 22 },
      },
      bottomSkirt: {
        front: { sx: 196, sy: ry, sw: 88, sh: 52, dx: 37, dy: 70, dw: 22, dh: 13 },
        back: { sx: 292, sy: ry, sw: 88, sh: 52, dx: 37, dy: 70, dw: 22, dh: 13 },
        frontSit: { sx: 388, sy: ry, sw: 88, sh: 40, dx: 37, dy: 70, dw: 22, dh: 10 },
        backSit: { sx: 484, sy: ry, sw: 88, sh: 40, dx: 37, dy: 70, dw: 22, dh: 10 },
      },
      boots: {
        front: { sx: 580, sy: ry, sw: 36, sh: 28, dx: -1, dy: -6, dw: 9, dh: 7 },
        back: { sx: 624, sy: ry, sw: 36, sh: 28, dx: -1, dy: -6, dw: 9, dh: 7 },
      },
    },
    top: {
      skipSideOutline: true,
      torsoSideBottom: 70,
      sleeves: {
        outlineRadius: 3.7,
        outlineRatio: 0.44,
        outlineColor: OUTLINE,
        segments: [
          { ratio: 0.44, radius: 2.8, color: colors.shade },
          {
            ratio: 0.42,
            radius: 2.75,
            color: colors.base,
            cuffRect: {
              dx: -2,
              dy: 0,
              w: 5,
              h: 1,
              color: colors.trim,
              glintDy: -1,
              glintColor: colors.light,
            },
          },
          {
            ratio: 0.39,
            radius: 1.45,
            color: colors.light,
            offsetX: -0.2,
            endOffsetX: -0.1,
            offsetY: -0.35,
          },
        ],
      },
      front: [
        {
          ox: 37,
          oy: 50,
          mirrored: true,
          palette: pal,
          rows: [
            '..OOOOO....',
            '.OTLLBTO...',
            'OBBBBBTTO..',
            'OBBBBBBTTO.',
            'OBBBBBBBTTO',
            'SBBBBBBBLTO',
            'SBBBBBBBLTO',
            'SBBBBBBBLTO',
            'SBBBBBBBLTO',
            'SBBBBBBBLTO',
            'SBBBBBBBLTO',
            'SBBBBBBBLTO',
            'SBBBBBBBLTO',
            'SBBBBBBBLTO',
            'SBBBBBBBLTO',
            'SBBBBBBBLTO',
            'SBBBBBBBLTO',
            'SBBBBBBBLTO',
            'SBBBBBBBLTO',
            'OTTTTTTTTTO',
            '.OOOOOOOOOO',
          ],
        },
      ],
      back: [
        {
          ox: 37,
          oy: 50,
          mirrored: true,
          palette: pal,
          rows: [
            '..OOOOOOOOO',
            '.OBBBBBLLLO',
            'OBBBBBBBTTO',
            'OBBBBBBBBBB',
            'SBBBBBBBBBB',
            'SBBBBBBBBBB',
            'SBBBBBBBBBB',
            'SBBBBBBBBBB',
            'SBBBBBBBBBB',
            'SBBBBBBBBBB',
            'SBBBBBBBBBB',
            'SBBBBBBBBBB',
            'SBBBBBBBBBB',
            'SBBBBBBBBBB',
            'SBBBBBBBBBB',
            'SBBBBBBBBBB',
            'SBBBBBBBBBB',
            'SBBBBBBBBBB',
            'SBBBBBBBBBB',
            'OTTTTTTTTTT',
            '.OOOOOOOOOO',
          ],
        },
      ],
    },
    bottomUnder: {
      color: colors.base,
      shadeColor: colors.shade,
    },
    bottomSkirt: {
      front: [
        {
          ox: 37,
          oy: 70,
          mirrored: true,
          palette: pal,
          rows: [
            'OSSSSSSSSSS',
            'OBBBBBBBBBS',
            'OBBLLBBBBBS',
            'OBBLLBBBBBS',
            'OBBBBBBBBBS',
            'OBBBBBBBBBO',
            'OBBBBBBBBO.',
            'OBBBBBBBBO.',
            'OBBBBBBBBO.',
            'OTTTTTTTTO.',
            '.OOOOOOOO..',
          ],
        },
      ],
      back: [
        {
          ox: 37,
          oy: 70,
          mirrored: true,
          palette: pal,
          rows: [
            'OSSSSSSSSSS',
            'OBBBBBBBBBS',
            'OBBBBBBBBBS',
            'OBBSSSSBBBS',
            'OBBBBBBBBBS',
            'OBBBBBBBBBO',
            'OBBBBBBBBO.',
            'OBBBBBBBBO.',
            'OBBBBBBBBO.',
            'OTTTTTTTTO.',
            '.OOOOOOOO..',
          ],
        },
      ],
      frontSit: [
        {
          ox: 37,
          oy: 70,
          mirrored: true,
          palette: pal,
          rows: [
            'OSSSSSSSSSS',
            'OBBLLBBBBBS',
            'OBBBBBBBBBS',
            'OBBBBBBBBBO',
            'OBBBBBBBBO.',
            'OTTTTTTTTO.',
            '.OOOOOOOO..',
          ],
        },
      ],
      backSit: [
        {
          ox: 37,
          oy: 70,
          mirrored: true,
          palette: pal,
          rows: [
            'OSSSSSSSSSS',
            'OBBSSSSBBBS',
            'OBBBBBBBBBS',
            'OBBBBBBBBBO',
            'OBBBBBBBBO.',
            'OTTTTTTTTO.',
            '.OOOOOOOO..',
          ],
        },
      ],
    },
    boots: {
      ops: [
        { kind: 'rect', dx: 0, dy: -4, w: 7, h: 1, color: OUTLINE },
        { kind: 'rect', dx: 1, dy: -3, w: 5, h: 2, color: colors.slipperBase, backColor: colors.slipperBase },
        { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: colors.trim, onlyFront: true },
        { kind: 'rect', dx: 1, dy: -2, w: 5, h: 1, color: colors.trim },
        { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: colors.slipperSole },
      ],
    },
  };
}

const PIJAMA_TIM_DEF = makePijamaBinhNgoDef('pijama_tim', 0, {
  base: '#8060E0',
  light: '#9E84F7',
  shade: '#6040BE',
  trim: '#F2EEFF',
  slipperBase: '#8060E0',
  slipperSole: '#5B3AB5',
});

const PIJAMA_DO_DEF = makePijamaBinhNgoDef('pijama_do', 1, {
  base: '#CC222C',
  light: '#E8444C',
  shade: '#9E141C',
  trim: '#FFFDF7',
  slipperBase: '#CC222C',
  slipperSole: '#8B1018',
});

const PIJAMA_HONG_DEF = makePijamaBinhNgoDef('pijama_hong', 2, {
  base: '#F7BBC3',
  light: '#FDE0E4',
  shade: '#E08F9C',
  trim: '#FFF8F9',
  slipperBase: '#FDECEF',
  slipperSole: '#D47686',
});

const PIJAMA_CAM_DEF = makePijamaBinhNgoDef('pijama_cam', 3, {
  base: '#EC8A30',
  light: '#FBB15C',
  shade: '#C96618',
  trim: '#FFF8E2',
  slipperBase: '#EC8A30',
  slipperSole: '#B45611',
});

const PHI_CONG_VUI_VE_SHEET_URL = './packs/phi_cong_vui_ve_sheet.png';

function makePhiCongVuiVeDef(gender: 'male' | 'female'): UnifiedOutfitDefinition {
  const id = `phi_cong_vui_ve_${gender}`;
  const hairStyle = `phi_cong_vui_ve_hair_${gender}`;
  const isMale = gender === 'male';
  const pal: Record<string, string> = {
    O: '#16263A',
    L: '#E2F7FF',
    B: '#7FD5FA',
    M: '#56B4E6',
    S: '#348BC4',
    W: '#FFFFFF',
    K: '#A46427',
    C: '#EFE5D4',
    D: '#562E0D',
  };
  return {
    id,
    setId: id,
    topId: `${id}_top`,
    bottomId: `${id}_bottom`,
    hairStyle,
    hiRes: {
      sheetUrl: PHI_CONG_VUI_VE_SHEET_URL,
      top: {
        front: { sx: isMale ? 4 : 212, sy: 264, sw: 96, sh: 92, dx: 36, dy: 49, dw: 24, dh: 23 },
        back: { sx: isMale ? 108 : 316, sy: 264, sw: 96, sh: 92, dx: 36, dy: 49, dw: 24, dh: 23 },
      },
      bottomSkirt: {
        front: { sx: 420, sy: 264, sw: 96, sh: 84, dx: 36, dy: 68, dw: 24, dh: 21 },
        back: { sx: 524, sy: 264, sw: 96, sh: 84, dx: 36, dy: 68, dw: 24, dh: 21 },
        frontSit: { sx: 628, sy: 264, sw: 96, sh: 56, dx: 36, dy: 68, dw: 24, dh: 14 },
        backSit: { sx: 732, sy: 264, sw: 96, sh: 56, dx: 36, dy: 68, dw: 24, dh: 14 },
      },
      boots: {
        front: { sx: 836, sy: 264, sw: 36, sh: 44, dx: -1, dy: -10, dw: 9, dh: 11 },
        back: { sx: 880, sy: 264, sw: 36, sh: 44, dx: -1, dy: -10, dw: 9, dh: 11 },
      },
    },
    top: {
      skipSideOutline: true,
      torsoSideBottom: 70,
      sleeves: {
        outlineRadius: 4.15,
        outlineRatio: 0.80,
        outlineColor: '#16263A',
        segments: [
          { ratio: 0.80, radius: 3.15, color: '#56B4E6' },
          {
            ratio: 0.77,
            radius: 3.15,
            color: '#7FD5FA',
            cuffRect: {
              dx: -2,
              dy: 0,
              w: 5,
              h: 1,
              color: '#348BC4',
              glintDy: -1,
              glintColor: '#E2F7FF',
            },
          },
          {
            ratio: 0.72,
            radius: 1.55,
            color: '#B5ECFF',
            offsetX: -0.25,
            endOffsetX: -0.1,
            offsetY: -0.4,
          },
        ],
      },
      front: [
        {
          ox: 37,
          oy: 50,
          mirrored: true,
          palette: pal,
          rows: [
            '.....OOOOOO',
            '....OLLMMBO',
            '.OOOBBBBWSO',
            'OBBBBBBBBSO',
            'MBBWBBBBBSO',
            'MBWWBBBBBSO',
            'MBBBBBBBBSO',
            'MBBBBBBBBSO',
            'MBBBBBBBBSO',
            'MBBBBBBBBSO',
            'MBBBWWBBBSO',
            'MBBBWWBBBSO',
            'MBBBBBBBBSO',
            'MBBBBBBBBSO',
            'MBBBBBBBBSO',
            'MBBBBBBBBSO',
            'OSSSSSSSSSO',
            'OSMWWMMMMMO',
            'OSSSSSSSSSO',
            '.OOOOOOOOOO',
          ],
        },
      ],
      back: [
        {
          ox: 37,
          oy: 50,
          mirrored: true,
          palette: pal,
          rows: [
            '.....OOOOOO',
            '....OLLMMMO',
            '.OOOBBBBBBO',
            'OBBBBBBBBBB',
            'MBBBBBWWBBB',
            'MBBBBWWWWBB',
            'MBBBBBWWBBB',
            'MBBBBBBBBBB',
            'MBBBBBBBBBB',
            'MBBBBBBBBBB',
            'MBBWWBBBBBB',
            'MBWWWWBBBBB',
            'MBBBBBBBBBB',
            'MBBBBBBBBBB',
            'MBBBBBBBBBB',
            'MBBBBBBBBBB',
            'OSSSSSSSSSS',
            'OSMMMMMMMMM',
            'OSSSSSSSSSS',
            '.OOOOOOOOOO',
          ],
        },
      ],
    },
    bottomUnder: {
      color: '#95DEFC',
      shadeColor: '#4CA5D9',
      extendToCalf: true,
    },
    bottomSkirt: {
      front: [
        {
          ox: 37,
          oy: 69,
          mirrored: true,
          palette: pal,
          rows: [
            'OSSSSSSSSSS',
            'OBBMMBBBBBS',
            'OBSMMBBBBBS',
            'OSBBBBBBBBS',
            'MBBBBBBBBBS',
            'MBBBBBBBBBS',
            'MBBWBBBBBBO',
            'MBWWBBBBBO.',
            'MBBBBBBBBO.',
            'MBBBBBBBBO.',
            'MBBBBBBBBO.',
            'MBBBWWBBBO.',
            'MBBBWWBBBO.',
            'MBBBBBBBBO.',
            'MBBBBBBBBO.',
            'OSSSSSSSSO.',
            '.OMMMMMMO..',
            '..OOOOOO...',
          ],
        },
      ],
      back: [
        {
          ox: 37,
          oy: 69,
          mirrored: true,
          palette: pal,
          rows: [
            'OSSSSSSSSSS',
            'OBBBBBBBBBS',
            'OBBBBBBBBBS',
            'MBBBBBBBBBS',
            'MBBBBBBBBBS',
            'MBBBBBBBBBO',
            'MBBWWBBBBO.',
            'MBWWWWBBBO.',
            'MBBBBBBBBO.',
            'MBBBBBBBBO.',
            'MBBBBBBBBO.',
            'MBBWWBBBBO.',
            'MBWWWWBBBO.',
            'MBBBBBBBBO.',
            'MBBBBBBBBO.',
            'OSSSSSSSSO.',
            '.OMMMMMMO..',
            '..OOOOOO...',
          ],
        },
      ],
      frontSit: [
        {
          ox: 37,
          oy: 69,
          mirrored: true,
          palette: pal,
          rows: [
            'OSSSSSSSSSS',
            'OBBMMBBBBBS',
            'OBBBBBBBBBS',
            'MBBWWBBBBBO',
            'MBBWWBBBBO.',
            'MBBBBBBBBO.',
            'OSSSSSSSSO.',
            '.OOOOOOOO..',
          ],
        },
      ],
      backSit: [
        {
          ox: 37,
          oy: 69,
          mirrored: true,
          palette: pal,
          rows: [
            'OSSSSSSSSSS',
            'OBBBBBBBBBS',
            'MBBWWBBBBBO',
            'MBBWWBBBBO.',
            'MBBBBBBBBO.',
            'OSSSSSSSSO.',
            '.OOOOOOOO..',
          ],
        },
      ],
    },
    boots: {
      ops: [
        { kind: 'rect', dx: 0, dy: -9, w: 7, h: 2, color: '#E3D6BF' },
        { kind: 'rect', dx: 0, dy: -7, w: 7, h: 6, color: '#A66832', backColor: '#78451D' },
        { kind: 'rect', dx: 2, dy: -6, w: 3, h: 1, color: '#FFFDF7', onlyFront: true },
        { kind: 'rect', dx: 2, dy: -4, w: 3, h: 1, color: '#FFFDF7', onlyFront: true },
        { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: '#472710' },
      ],
    },
  };
}

const PHI_CONG_VUI_VE_MALE_DEF = makePhiCongVuiVeDef('male');
const PHI_CONG_VUI_VE_FEMALE_DEF = makePhiCongVuiVeDef('female');

const ONI_HORNS_PALETTE: Record<string, string> = {
  O: '#14080A',
  K: '#27272A',
  S: '#71717A',
  D: '#991B1B',
  R: '#DC2626',
  H: '#F87171',
  F: '#FB923C',
  G: '#FED7AA',
};

const ONI_HORNS_HALO_DEF: UnifiedHeadwearDefinition = {
  id: 'oni_horns_halo',
  pass: 'overHair',
  hiRes: {
    sheetUrl: './packs/oni_horns_sheet.png',
    horns: {
      front: { sx: 0, sy: 0, sw: 208, sh: 84, dx: 22, dy: 0.5, dw: 52, dh: 21 },
      back: { sx: 216, sy: 0, sw: 208, sh: 84, dx: 22, dy: 0.5, dw: 52, dh: 21 },
    },
    halo: {
      front: { sx: 0, sy: 92, sw: 208, sh: 60, dx: 22, dy: -10.5, dw: 52, dh: 15 },
      back: { sx: 216, sy: 92, sw: 208, sh: 60, dx: 22, dy: -10.5, dw: 52, dh: 15 },
      floatAmp: 0.85,
      floatPeriod: 2200,
    },
  },
  front: [
    {
      ox: 31,
      oy: -6,
      mirrored: true,
      palette: ONI_HORNS_PALETTE,
      rows: [
        '........FFFFFFFFF',
        '.......FRRGGGGGRR',
        '......ORRRRRRRRRR',
        '.......ODDDDDDDDD',
        '.................',
        '.................',
        '..OO.............',
        '.ORHO............',
        '.ODRRO...........',
        'ODDRHO...........',
        'ODRRHO...........',
        'ODRRHOO..........',
        '.ODRRHO..........',
        '.ODRRRO..........',
        '.OKKSKO..........',
        '.OKKKKO..........',
      ],
    },
  ],
  back: [
    {
      ox: 31,
      oy: -6,
      mirrored: true,
      palette: ONI_HORNS_PALETTE,
      rows: [
        '........FFFFFFFFF',
        '.......FRRGGGGGRR',
        '......ORRRRRRRRRR',
        '.......ODDDDDDDDD',
        '.................',
        '.................',
        '..OO.............',
        '.ORHO............',
        '.ODRRO...........',
        'ODDRRO...........',
        'ODRRRO...........',
        'ODRRROO..........',
        '.ODRRRO..........',
        '.ODRRRO..........',
        '.OKKSKO..........',
        '.OKKKKO..........',
      ],
    },
  ],
};

export const BUILT_IN_SET_PACKS: UnifiedOutfitDefinition[] = [
  THUONG_QUAN_DEF,
  PHUC_THAN_DEF,
  THO_DAN_FEMALE_DEF,
  THO_DAN_MALE_DEF,
  TAY_BAC_FEMALE_DEF,
  TAY_BAC_MALE_DEF,
  THAILAND_MALE_DEF,
  THAILAND_FEMALE_DEF,
  HE_TUOI_MAT_MALE_DEF,
  HE_TUOI_TRE_MALE_DEF,
  BA_LO_THUY_THU_MALE_DEF,
  HE_TUOI_TRE_FEMALE_DEF,
  HE_TUOI_MAT_FEMALE_DEF,
  THUN_GAU_MALE_DEF,
  HE_SANG_KHOAI_MALE_DEF,
  TIEU_NHI_DUONG_PHO_FEMALE_DEF,
  NU_SINH_TRUNG_HOC_FEMALE_DEF,
  LIEN_HOAN_LOP_FEMALE_DEF,
  BO_THE_DUC_MALE_DEF,
  HOODIE_RONG_DEN_MALE_DEF,
  TONG_DAI_MALE_DEF,
  HOC_VIEN_AO_MALE_DEF,
  HOC_VIEN_AO_FEMALE_DEF,
  HOODIE_CATX_MALE_DEF,
  QUY_CO_V1_DEF,
  QUY_CO_V2_DEF,
  QUY_CO_V3_DEF,
  QUY_CO_V4_DEF,
  QUY_ONG_V1_DEF,
  QUY_ONG_V2_DEF,
  QUY_ONG_V3_DEF,
  QUY_ONG_V4_DEF,
  POMPURIN_BOW_HAIR_FEMALE_DEF,
  POMPURIN_MALE_DEF,
  POMPURIN_FEMALE_DEF,
  AKATSUKI_MALE_DEF,
  AKATSUKI_FEMALE_DEF,
  NINJA_FEMALE_HAIR_DEF,
  NINJA_BUN_HAIR_DEF,
  KAKASHI_HAIR_DEF,
  BUNNIES_MALE_DEF,
  BUNNIES_FEMALE_DEF,
  CUN_COOKIES_MALE_DEF,
  CUN_COOKIES_FEMALE_DEF,
  OP_LUFFY_DEF,
  OP_ZORO_DEF,
  OP_NAMI_DEF,
  OP_USOPP_DEF,
  OP_SANJI_DEF,
  OP_HANCOCK_DEF,
  OP_SHANKS_DEF,
  PINKBOY_DEF,
  ICEWINTER_DEF,
  SNOWMAN_FEMALE_DEF,
  SNOWMAN_MALE_DEF,
  SNOWMAN_V2_MALE_DEF,
  SNOWMAN_V2_FEMALE_DEF,
  ONG_TRUM_MALE_DEF,
  ONG_TRUM_FEMALE_DEF,
  STARTEA_MALE_DEF,
  STARTEA_FEMALE_DEF,
  SUPER_SPIDERMAN_MALE_DEF,
  SUPER_SPIDERMAN_FEMALE_DEF,
  MINION_MALE_DEF,
  MINION_FEMALE_DEF,
  HEN_UOC_HONG_MALE_DEF,
  HEN_UOC_HONG_FEMALE_DEF,
  BIEN_VA_EM_MALE_DEF,
  BIEN_VA_EM_FEMALE_DEF,
  PIJAMA_TIM_DEF,
  PIJAMA_DO_DEF,
  PIJAMA_HONG_DEF,
  PIJAMA_CAM_DEF,
  PHI_CONG_VUI_VE_MALE_DEF,
  PHI_CONG_VUI_VE_FEMALE_DEF,
];

const GLASSES_SHEET_URL = './packs/glasses_collection_sheet.png';
const GLASSES_EMPTY_BACK = { sx: 0, sy: 0, sw: 4, sh: 4, dx: 46, dy: 32, dw: 1, dh: 1 };

function makeGlassesHeadwearDef(
  id: UnifiedHeadwearDefinition['id'],
  col: number,
  row: number
): UnifiedHeadwearDefinition {
  return {
    id,
    pass: 'overHair',
    hiRes: {
      sheetUrl: GLASSES_SHEET_URL,
      horns: {
        front: {
          sx: 8 + col * 200,
          sy: 8 + row * 104,
          sw: 192,
          sh: 96,
          dx: 24,
          dy: 25,
          dw: 48,
          dh: 24,
        },
        back: GLASSES_EMPTY_BACK,
      },
    },
    front: [],
    back: [],
  };
}

const GLASSES_HEADWEAR_DEFS: UnifiedHeadwearDefinition[] = [
  makeGlassesHeadwearDef('glasses_round_black', 0, 0),
  makeGlassesHeadwearDef('glasses_round_gold', 1, 0),
  makeGlassesHeadwearDef('glasses_square_black', 2, 0),
  makeGlassesHeadwearDef('glasses_aviator_dark', 3, 0),
  makeGlassesHeadwearDef('glasses_white_round', 0, 1),
  makeGlassesHeadwearDef('glasses_white_square', 1, 1),
  makeGlassesHeadwearDef('glasses_white_hotboy', 2, 1),
  makeGlassesHeadwearDef('glasses_cool_black', 3, 1),
  makeGlassesHeadwearDef('glasses_halfrim_black', 0, 2),
  makeGlassesHeadwearDef('glasses_halfrim_gold', 1, 2),
  makeGlassesHeadwearDef('glasses_halfrim_silver', 2, 2),
  makeGlassesHeadwearDef('glasses_monocle_gold', 3, 2),
  makeGlassesHeadwearDef('glasses_heart_pink', 0, 3),
  makeGlassesHeadwearDef('glasses_star_gold', 1, 3),
  makeGlassesHeadwearDef('glasses_flower_daisy', 2, 3),
  makeGlassesHeadwearDef('glasses_cat_ear_pink', 3, 3),
  makeGlassesHeadwearDef('glasses_clear_round', 0, 4),
  makeGlassesHeadwearDef('glasses_clear_square', 1, 4),
  makeGlassesHeadwearDef('glasses_clear_pink', 2, 4),
  makeGlassesHeadwearDef('glasses_rimless_clear', 3, 4),
  makeGlassesHeadwearDef('glasses_slim_hex_gold', 0, 5),
  makeGlassesHeadwearDef('glasses_slim_hex_silver', 1, 5),
  makeGlassesHeadwearDef('glasses_slim_oval_rosegold', 2, 5),
  makeGlassesHeadwearDef('glasses_slim_cateye_black', 3, 5),
];

export const BUILT_IN_HEADWEAR_PACKS: UnifiedHeadwearDefinition[] = [
  THAILAND_EARRINGS_DEF,
  POMPURIN_HEADWEAR_DEF,
  LEAF_HEADBAND_DEF,
  ONI_HORNS_HALO_DEF,
  ...GLASSES_HEADWEAR_DEFS,
];

let initialized = false;

export function ensureBuiltInSetPacksRegistered(): void {
  if (initialized) return;
  initialized = true;
  registerUnifiedOutfitPack(BUILT_IN_SET_PACKS);
  registerUnifiedHeadwearPack(BUILT_IN_HEADWEAR_PACKS);
}

ensureBuiltInSetPacksRegistered();
