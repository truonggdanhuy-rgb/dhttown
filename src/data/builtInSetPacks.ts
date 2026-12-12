import {
  registerUnifiedHeadwearPack,
  registerUnifiedOutfitPack,
  UnifiedHeadwearDefinition,
  UnifiedOutfitDefinition,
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
  W: '#FFFDF9', // Pure warm ivory tee highlight
  C: '#FBF5EA', // Creamy off-white tee base
  L: '#EFE4D2', // Soft cotton drape fold
  S: '#D9CBB6', // Underarm & hem shade
  B: '#9C6644', // Bear fur base
  H: '#BC845E', // Bear fur highlight
  K: '#4A2C1D', // Bear dark outline, eyes & smile
  M: '#FDEBD2', // Bear creamy muzzle patch
  D: '#5C4030', // Chocolate-brown shorts base
  T: '#73523F', // Shorts thigh highlight
  P: '#432D21', // Waistband & pocket shadow
  N: '#2D1D14', // Deep seam crease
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
        { ratio: 0.45, radius: 2.8, color: '#D9CBB6' },
        {
          ratio: 0.43,
          radius: 2.75,
          color: '#FBF5EA',
          cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#D9CBB6', glintDy: -1, glintColor: '#FFFDF9' },
        },
        { ratio: 0.4, radius: 1.4, color: '#FFFDF9', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
    },
    front: [
      {
        // Creamy off-white boxy tee w/ centered smiling brown bear head strictly over chest (y=56..62) (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: THUN_GAU_MALE_PALETTE,
        rows: [
          '...OOO....', // y=49: shoulder collar rim
          '..OWCLO...', // y=50: gentle crew neck curve
          '..OCLLOOOO', // y=51: neck outline
          '.OWCCCCCCC', // y=52: bare neck above, soft ivory tee shoulder
          'OWWWCCCCCC', // y=53: upper chest highlight
          'OWCCCCCCCC', // y=54: clean upper chest
          'OCCCCCKKCC', // y=55: cute round bear ears (x=44..45 & x=50..51)
          'CCCCCKHBKK', // y=56: ear fur & rounded bear head crown over chest
          'CCCCCKBBBB', // y=57: bear forehead
          'CCCCCKBKBM', // y=58: dark dot eyes (x=45 & x=50) + muzzle bridge
          'SCCCCKBBMK', // y=59: cheeks + cream muzzle + cute nose
          'SCCCCCKBMM', // y=60: rounded lower cheeks + smile muzzle
          'SSCCCCCKKK', // y=61: bottom bear chin outline
          'SSCCCCCCCC', // y=62: clean chest tee below bear
          'SSCCCCCCCC', // y=63
          'SSLLCCCCCC', // y=64: soft cotton folds
          'SSSLLCCCCL', // y=65
          'SSSCCCCLLL', // y=66
          'SSLLLLCCCC', // y=67
          'SSSSLLLLLL', // y=68
          'LLLLLLLLLL', // y=69: leads into untucked boxy tee hem
        ],
      },
    ],
    back: [
      {
        // Clean creamy off-white tee back w/ subtle cotton fold shading (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: THUN_GAU_MALE_PALETTE,
        rows: [
          '...OOOOOOO', // y=49: clean back crew neck rim
          '..OWWWWWWW', // y=50: collar highlight
          '..OCCCCCCC', // y=51
          '.OWWWWWWWW', // y=52: shoulder yoke highlight
          'OWWWCCCCCC', // y=53
          'OWCCCCCCCC', // y=54
          'CCCCCCCCCC', // y=55
          'CCCCCCCCCC', // y=56
          'CCCCCCCCCC', // y=57
          'CCCCCCCCCC', // y=58
          'SCCCCCCCCL', // y=59
          'SCCCCCCCCL', // y=60
          'SSCCCCCCCL', // y=61
          'SSCCCCCCLL', // y=62
          'SSCCCCCCLL', // y=63
          'SSLLCCCCLL', // y=64
          'SSSLLCCLLL', // y=65
          'SSSLLLLLLL', // y=66
          'SSLLLLCCCC', // y=67
          'SSSSLLLLLL', // y=68
          'LLLLLLLLLL', // y=69
        ],
      },
    ],
  },
  topSkirtOverlay: {
    front: [
      {
        // Relaxed untucked cream tee hem over brown shorts waistband (ox=37, oy=70, w=22 mirrored)
        ox: 37,
        oy: 70,
        mirrored: true,
        palette: THUN_GAU_MALE_PALETTE,
        rows: [
          'OLLLLLLLLLL', // y=70: boxy hem drape
          '.OSSSSSSSSS', // y=71: soft hem shadow
          '..OOOOOOOOO', // y=72: crisp tee hem edge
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
          'OLLLLLLLLLL',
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
          'OLLLLLLLLLL',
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
          'OLLLLLLLLLL',
          '.OSSSSSSSSS',
          '..OOOOOOOOO',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#5C4030',
    shadeColor: '#432D21',
  },
  bottomSkirt: {
    front: [
      {
        // Dark chocolate-brown relaxed shorts (ox=37, oy=71, w=22 mirrored)
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: THUN_GAU_MALE_PALETTE,
        rows: [
          'OPPPPPPPPPN', // y=71: waistband
          'ODDDDDDDDDP', // y=72
          'ODTTTDDDDDP', // y=73: thigh highlight + side seam
          'ODPTTTDDDDN', // y=74: front pocket slant
          'ODDDDDDDDDP', // y=75
          'ODTTTDDDDDO', // y=76
          'ODTTTDDDPO.', // y=77: thigh split
          'ODTTDDDDDO.', // y=78
          'ODDDDDDDDO.', // y=79
          'OPPPPPPPPO.', // y=80: stitched shorts hem
          'ONNNNNNNNO.', // y=81: hem fold shadow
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
          'ODPTTTDPDDP', // y=74
          'ODPPPPPDDDP', // y=75
          'ODDDDDDDDDP', // y=76
          'ODTTTDDDPO.', // y=77
          'ODDDDDDDDO.', // y=78
          'ODDDDDDDDO.', // y=79
          'OPPPPPPPPO.', // y=80
          'ONNNNNNNNO.', // y=81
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
          'ODTTTDDDDDP',
          'ODPTTTDDDDN',
          'ODDDDDDDDDP',
          'ODTTTDDDPO.',
          'OPPPPPPPPO.',
          'ONNNNNNNNO.',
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
          'ODTTTDDDPO.',
          'OPPPPPPPPO.',
          'ONNNNNNNNO.',
          '.OOOOOOOO..',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // Warm cream & cocoa-brown casual low-top sneakers
      { kind: 'rect', dx: 0, dy: -4, w: 7, h: 3, color: '#FBF5EA', backColor: '#EFE4D2' },
      { kind: 'rect', dx: 1, dy: -4, w: 5, h: 1, color: '#5C4030', backColor: '#432D21' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#FFFDF9', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -2, w: 7, h: 1, color: '#E2D4C0', backColor: '#C5B39B' },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};

const HE_SANG_KHOAI_MALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  B: '#6EB6FA', // Sky-blue Cuban shirt base
  L: '#9CD2FF', // Soft sky highlight
  S: '#4992E6', // Shirt drape shadow
  D: '#2B6EC4', // Deep collar / pocket / placket fold
  K: '#1E3A8A', // Crisp dark shirt buttons
  F: '#D4EBFF', // Pale ice-blue tropical flower petals
  W: '#EDF7FF', // Bright petal highlight
  M: '#87C2FF', // Soft flower center dot
  C: '#F8F4EA', // Creamy off-white shorts base
  H: '#FFFFFF', // Shorts highlight
  Q: '#E5DEC9', // Shorts fold shade
  E: '#C4B99F', // Waistband & cuff crease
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
        { ratio: 0.46, radius: 2.8, color: '#4992E6' },
        {
          ratio: 0.44,
          radius: 2.75,
          color: '#6EB6FA',
          cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#4992E6', glintDy: -1, glintColor: '#9CD2FF' },
        },
        { ratio: 0.41, radius: 1.45, color: '#9CD2FF', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
      leftArmBadge: {
        ratio: 0.28,
        pixels: [
          { dx: 0, dy: -1, color: '#D4EBFF' },
          { dx: -1, dy: 0, color: '#EDF7FF' },
          { dx: 0, dy: 0, color: '#87C2FF' },
          { dx: 1, dy: 0, color: '#D4EBFF' },
          { dx: 0, dy: 1, color: '#D4EBFF' },
        ],
      },
    },
    front: [
      {
        // Sky-blue Cuban Aloha shirt w/ pale ice-blue flowers, buttons & left chest pocket (ox=38, oy=49, w=20)
        ox: 38,
        oy: 49,
        palette: HE_SANG_KHOAI_MALE_PALETTE,
        rows: [
          '....OOOO....OOOO....', // y=49: open Cuban collar tops
          '...OLBBLO..OLBBLO...', // y=50
          '..OOLBSDOOOODSBLLO..', // y=51: V-neck open lapel
          '.OLBBBBWDOODWBBBBLO.', // y=52: lapel points
          'LBBFFBBBDOODBBBFBBBL', // y=53: upper-left flower + lapel base
          'LBFWFBBLSKKSBBBBBBBL', // y=54: top button + 5-petal ice flower
          'LBBFFBBBSDLBBBBBBBBF', // y=55: right shoulder petal
          'LBBBBBBBSDLBBBBBFWFB', // y=56: right side flower
          'LBBBBBBBSDLBBDDDDFFB', // y=57: left chest pocket rim (viewer's right)
          'LBBBBBBBSKKBBLHHBBBL', // y=58: mid button + pocket highlight
          'LBBBFBBBSDLBBLBBBFBL', // y=59: pocket base + lower-left flower
          'SBBFWFBBSDLBBDDDDFWL', // y=60: pale ice flowers
          'SBBBFFBBSDLBBBBBBBFL', // y=61
          'SBBBBBBBSKKBBBBFBBBS', // y=62: third button + flower
          'SBBBBBBBSDLBBBFWFBBS', // y=63
          'SSBBBFBBSDLBBBBFFBBS', // y=64: lower-left flower
          'SSBBFWFBSKKBBBBBBBSS', // y=65: bottom button
          'SSBBBFFBSDLBBBBFBBSS', // y=66
          'SSSBBLLLSDLBBBFWFSSS', // y=67: soft drape
          'SSSSLLLBBSSBBBFFLLSS', // y=68
          'SSSSBBBBSSSDSSBBBBSS', // y=69
          'BBBBBBBBSKKBSBBBBBBB', // y=70: crisp shirt base before overlay
        ],
      },
    ],
    back: [
      {
        // Sky-blue Cuban Aloha shirt back w/ pale ice-blue 5-petal flowers (ox=38, oy=49, w=20)
        ox: 38,
        oy: 49,
        palette: HE_SANG_KHOAI_MALE_PALETTE,
        rows: [
          '....OOOOOOOOOOOO....', // y=49
          '...OLLLLLLLLLLLLO...', // y=50
          '..OOLBBBBBBBBBBLLOO.', // y=51
          '.OLBBBBBBBBBBBBBBLO.', // y=52
          'LBBLLLLLLLLLLLLLLBBL', // y=53: shoulder yoke highlight
          'LLLBBBBBBBBFBBBBBLLL', // y=54: upper-right flower
          'LBBBFBBBBBFWFBBBBFFL', // y=55: upper-left & right flowers
          'LBBFWFBBBBFFBBBBFWFL', // y=56
          'LBBBFFLLLLLLLLBBBFFL', // y=57
          'LBBBBBBBBBBBBBBBBFFL', // y=58
          'SBBBBBBBBBBBFBBBBBBBS'.slice(0, 20), // y=59
          'SBBBBBFBBBBFWFBBBBBS', // y=60
          'SBBBBFWFBBBBFFBBBBBS', // y=61
          'SSBBBBFFLLLLBBBBBBSS', // y=62
          'SSBBBBBBBBBBBFBBBBSS', // y=63: lower-right flower
          'SSBBFBBBBBBBFWFBBBSS', // y=64: lower-left flower
          'SSBFWFLLLLBBBFFBBBSS', // y=65
          'SSSBBFFBBBBBBBBBBBSS', // y=66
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
        ox: 37,
        oy: 70,
        palette: HE_SANG_KHOAI_MALE_PALETTE,
        rows: [
          'OBBBBBBBBSKKBSBBBBBBBO',
          '.OSSSSSSBSKKBSSSSSSSO.',
          '..OOOOOOO.OO.OOOOOOO..',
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
          '..OOOOOOO.OO.OOOOOOO..',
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
    color: '#F8F4EA',
    shadeColor: '#E5DEC9',
  },
  bottomSkirt: {
    front: [
      {
        // Creamy off-white relaxed cuffed shorts (ox=37, oy=71, w=22 mirrored)
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: HE_SANG_KHOAI_MALE_PALETTE,
        rows: [
          'OEEEEEEEEQE', // y=71: waistband
          'OCCCCCCCCCE', // y=72
          'OCHHCCCCCCQ', // y=73: side pocket stitch
          'OCQHHCCCCQE', // y=74
          'OCCCCCCCCCQ', // y=75
          'OCHHCCCCCCO', // y=76
          'OCHHHCCCQO.', // y=77
          'OCHHHCCCO..', // y=78
          'OCCHHCCCO..', // y=79
          'OHHHHHHHO..', // y=80: clean cuff highlight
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
        palette: HE_SANG_KHOAI_MALE_PALETTE,
        rows: [
          'OEEEEEEEEEE',
          'OCCCCCCCCCQ',
          'OCCEEEEECCQ', // y=73: twin rear patch pockets
          'OCCEHHHECCQ',
          'OCCEEEEECCQ',
          'OCCCCCCCCCC',
          'OCCHHCCCQO.',
          'OCCHHCCCO..',
          'OCCCCCCCO..',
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
        palette: HE_SANG_KHOAI_MALE_PALETTE,
        rows: [
          'OEEEEEEEEQE',
          'OCHHCCCCCCQ',
          'OCQHHCCCCQE',
          'OCCCCCCCCCQ',
          'OCHHHCCCQO.',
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
        palette: HE_SANG_KHOAI_MALE_PALETTE,
        rows: [
          'OEEEEEEEEEE',
          'OCCEEEEECCQ',
          'OCCEEEEECCQ',
          'OCCCCCCCCCC',
          'OCCHHCCCQO.',
          'OHHHHHHHO..',
          'OEQQQQQEO..',
          '.OOOOOOO...',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // Sky-blue & creamy-white beach slides
      { kind: 'rect', dx: 0, dy: -3, w: 7, h: 1, color: OUTLINE },
      { kind: 'rect', dx: 1, dy: -3, w: 5, h: 1, color: '#6EB6FA', backColor: '#4992E6' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#D4EBFF', onlyFront: true },
      { kind: 'rect', dx: 1, dy: -2, w: 5, h: 1, color: '#F8F4EA', backColor: '#C4B99F' },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};

const TIEU_NHI_DUONG_PHO_FEMALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  K: '#262831', // Matte charcoal-black crop tee base
  H: '#3C404E', // Subtle cotton highlight
  S: '#181A20', // Crop tee crease & hem shadow
  P: '#F9A8D4', // Pastel-pink 5-point chest star
  L: '#FBCFE8', // Bright star center highlight
  M: '#EC4899', // Star crisp edge accent
  D: '#354970', // Dark-blue denim cargo shorts base
  B: '#4B6394', // Denim thigh highlight
  N: '#22314F', // Denim pocket & cargo flap shadow
  Z: '#172138', // Deep seam & belt leather
  W: '#F8FAFC', // Bright silver-steel belt buckle highlight
  C: '#94A3B8', // Steel buckle frame
};

const TIEU_NHI_DUONG_PHO_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'tieu_nhi_duong_pho_female',
  setId: 'tieu_nhi_duong_pho_female',
  topId: 'tieu_nhi_duong_pho_female_top',
  bottomId: 'tieu_nhi_duong_pho_female_bottom',
  top: {
    sleeves: {
      outlineRadius: 3.65,
      outlineRatio: 0.45,
      outlineColor: OUTLINE,
      segments: [
        { ratio: 0.45, radius: 2.75, color: '#181A20' },
        {
          ratio: 0.43,
          radius: 2.7,
          color: '#262831',
          cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#181A20', glintDy: -1, glintColor: '#3C404E' },
        },
        { ratio: 0.4, radius: 1.35, color: '#3C404E', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
    },
    front: [
      {
        // Charcoal-black cropped tee (y=49..64, leaving y=65..68 bare belly!) w/ centered 5-point pastel-pink star over chest (y=56..61) (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: TIEU_NHI_DUONG_PHO_FEMALE_PALETTE,
        rows: [
          '...OOO....', // y=49: collar shoulder
          '..OHKSO...', // y=50: gentle crew neck
          '..OKKSOOOO', // y=51: neck outline
          '.OHKKKKKKK', // y=52: bare neck above, upper tee shoulder
          'OHHHKKKKKK', // y=53: upper highlight
          'OHKKKKKKKK', // y=54: clean upper chest (collarbone area clear)
          'OKKKKKKKKK', // y=55
          'KKKKKKKKKL', // y=56: 5-point star top tip right over chest
          'KKKKKKKPKL'.replace('PKL', 'KLP'), // y=57: upper cone (x=46..49)
          'KKKKKLLLLP', // y=58: wide star arms (x=43..52)
          'SKKKKKPPPL', // y=59: star center body
          'SKKKKKPPP.', // y=60: lower star waist w/ center notch at x=47..48 -> wait: 'SKKKKKPPP.' has col 9=P, col 10=. => gap at 47..48!
          'SSKKKPPKKK', // y=61: bottom twin star points (x=43..44 & x=51..52)!
          'SSKKKKKKKK', // y=62
          'SSSSSSSSSS', // y=63: cropped hem shadow
          'OOOOOOOOOO', // y=64: crisp cropped hem, bare midriff y=65..68!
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
    color: '#354970',
    shadeColor: '#22314F',
  },
  bottomSkirt: {
    front: [
      {
        // High-waisted dark denim cargo shorts w/ silver belt buckle & flared side cargo flap pockets (ox=36, oy=69, w=24 mirrored => x=36..59)
        ox: 36,
        oy: 69,
        mirrored: true,
        palette: TIEU_NHI_DUONG_PHO_FEMALE_PALETTE,
        rows: [
          '..OOOOOZZOOW', // y=69: belt + steel buckle top (x=38..57)
          '..OZZZZCZOCC', // y=70: belt loop + metallic buckle center
          '..ONNNNNNNNO', // y=71: high denim waistband
          '..ODBBBBDDNZ', // y=72: pocket stitch & fly seam
          '..ODBDBBDDDD', // y=73: front pocket opening
          '.OOZDDDDDDDD', // y=74: flared side cargo pocket top outline
          '.ONBBDDDDDDD', // y=75: cargo flap
          '.ONZZZZDDDDO', // y=76: cargo flap hem + thigh separation starts
          '.ONBBBDDDDZ.', // y=77: cargo pouch highlight
          '.ONNBBDDDDO.', // y=78
          '..OZZDDDDDO.', // y=79: cargo pocket bottom tuck
          '..ONBBBBBN..', // y=80: cuffed denim hem
          '..OZZZZZZO..', // y=81: crisp bottom edge
          '...OOOOOO...', // y=82
        ],
      },
    ],
    back: [
      {
        // High-waisted denim cargo shorts back w/ belt loops, side cargo pockets & twin rear pockets (ox=36, oy=69, w=24 mirrored)
        ox: 36,
        oy: 69,
        mirrored: true,
        palette: TIEU_NHI_DUONG_PHO_FEMALE_PALETTE,
        rows: [
          '..OOOOOZZOZZ', // y=69: belt back
          '..OZZZZCZZZZ', // y=70: belt loops
          '..ONNNNNNNNN', // y=71
          '..ODNZZZZZDD', // y=72: twin rear pockets top
          '..ODNZBBBZDD', // y=73
          '.OOZNZDDDZDD', // y=74: side cargo pocket flare
          '.ONBBNZZZZDD', // y=75
          '.ONZZZZDDDDO', // y=76
          '.ONBBBDDDDZ.', // y=77
          '.ONNBBDDDDO.', // y=78
          '..OZZDDDDDO.', // y=79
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
          '..OOOOOZZOOW',
          '..OZZZZCZOCC',
          '..ONNNNNNNNO',
          '..ODBBBBDDNZ',
          '.OOZDDDDDDDD',
          '.ONZZZZDDDDO',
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
          '..OOOOOZZOZZ',
          '..OZZZZCZZZZ',
          '..ONNNNNNNNN',
          '..ODNZZZZZDD',
          '.OOZNZDDDZDD',
          '.ONZZZZDDDDO',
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
      // Charcoal-black & white street sneakers
      { kind: 'rect', dx: 0, dy: -4, w: 7, h: 3, color: '#262831', backColor: '#181A20' },
      { kind: 'rect', dx: 1, dy: -4, w: 5, h: 1, color: '#475569', backColor: '#334155' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#F8FAFC', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -2, w: 7, h: 1, color: '#E2E8F0', backColor: '#94A3B8' },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};

const NU_SINH_TRUNG_HOC_FEMALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  W: '#FFFFFF', // Pure crisp white sailor blouse
  F: '#F1F5F9', // Soft blouse fold
  C: '#CBD5E1', // Blouse shade & skirt glint
  N: '#1E2D5C', // Classic sailor deep navy collar & skirt
  H: '#2D448A', // Navy collar & pleat highlight
  D: '#121C3D', // Deep navy shadow & pleat fold
  K: '#0B122A', // Deepest pleat crease
  R: '#E11D48', // Crimson red sailor bow ribbon
  P: '#FB7185', // Bow highlight
  M: '#9F1239', // Bow knot shadow
};

const NU_SINH_TRUNG_HOC_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'nu_sinh_trung_hoc_female',
  setId: 'nu_sinh_trung_hoc_female',
  topId: 'nu_sinh_trung_hoc_female_top',
  bottomId: 'nu_sinh_trung_hoc_female_bottom',
  top: {
    sleeves: {
      outlineRadius: 3.7,
      outlineRatio: 0.46,
      outlineColor: OUTLINE,
      segments: [
        // Crisp white short sleeves w/ signature navy sailor cuff band!
        { ratio: 0.36, radius: 2.75, color: '#CBD5E1' },
        { ratio: 0.34, radius: 2.7, color: '#FFFFFF' },
        {
          ratio: 0.46,
          radius: 2.8,
          color: '#1E2D5C',
          cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#FFFFFF', glintDy: -1, glintColor: '#2D448A' },
        },
        { ratio: 0.32, radius: 1.35, color: '#FFFFFF', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
    },
    front: [
      {
        // Crisp white sailor blouse w/ deep navy white-striped V-collar & centered red ribbon bow (y=55..60) (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: NU_SINH_TRUNG_HOC_FEMALE_PALETTE,
        rows: [
          '..OOOO....', // y=49: sailor collar top over shoulders
          '..ONHNO...', // y=50: navy lapel + crisp white stripe
          '..ONWNO...', // y=51: V-collar slopes inward
          '.ONNWNO...', // y=52: bare neck skin in center V
          '.ONNNWNO..', // y=53: navy lapel narrows toward chest
          'OWONNNWNO.', // y=54: white blouse shoulder + navy V-collar tip
          'OWWONNPRMR', // y=55: bright crimson sailor bow wings & knot (x=44..51)
          'OWWWORPRRO', // y=56: crisp red bow highlight + collar outline
          'OWWWWWWRRM', // y=57: twin red ribbon tails start
          'OWWWWWWRRO', // y=58: flared red ribbon tails
          'OWWWWWWRRO', // y=59: ribbon tail tips
          'OWWWWWWMMO', // y=60: crisp red bow shading
          'FWWWWWWWWW', // y=61: pure white blouse torso
          'FWWWWWWWWW', // y=62
          'FFWWWWWWWW', // y=63
          'FFWWWWWWWW', // y=64
          'CFFWWWWWFF', // y=65: subtle blouse folds
          'CCFFWWWWFF', // y=66
          'CCFFWWWWFF', // y=67
          'CCCFFFFFFF', // y=68: tucked neatly into navy pleated skirt
          'CCCCCCCCCC', // y=69
        ],
      },
    ],
    back: [
      {
        // White sailor blouse back w/ signature square deep-navy sailor collar flap & white border stripe (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: NU_SINH_TRUNG_HOC_FEMALE_PALETTE,
        rows: [
          '..OOOOOOOO', // y=49: back sailor collar top
          '..ONNNNNNN', // y=50: deep navy sailor flap
          '..ONHHHHHN', // y=51: navy flap highlight
          '.OONNNNNNN', // y=52: square sailor back collar covers y=49..58
          '.OWONNNNNN', // y=53
          'OWWONNNNNN', // y=54
          'OWWWONNNNN', // y=55
          'OWWWONWWWW', // y=56: signature crisp white stripe inside navy flap!
          'OWWWONDDDD', // y=57: navy bottom rim
          'OWWWOOOOOO', // y=58: clean square collar bottom outline
          'OWWWWWWWWW', // y=59: white blouse below collar flap
          'FWWWWWWWWW', // y=60
          'FWWWWWWWWW', // y=61
          'FFWWWWWWWW', // y=62
          'FFWWWWWWWW', // y=63
          'CFFWWWWWFF', // y=64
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
    color: '#121C3D',
    shadeColor: '#0B122A',
  },
  bottomSkirt: {
    front: [
      {
        // Deep navy flared pleated school mini skirt (ox=34, oy=69, w=28 mirrored => x=34..61)
        ox: 34,
        oy: 69,
        mirrored: true,
        palette: NU_SINH_TRUNG_HOC_FEMALE_PALETTE,
        rows: [
          '....OOOOOOOOOO', // y=69: fitted school waistband top (4+10=14 => x=38..57)
          '...ODDDDDDDDDD', // y=70: waistband
          '...ONHHHHHHHHN', // y=71: top pleat fold
          '..OOKNHDKNHDKN', // y=72: crisp vertical alternating pleats
          '..ONKNHNKNHDKN', // y=73
          '..ONKNHNKNHDKN', // y=74
          '.OONKNHNKNHDKN', // y=75: gentle school A-line flare
          '.ONNKNHNKNHDKN', // y=76
          '.ONNKNHNKNHDKN', // y=77
          '.ODNKNDNKNDDKN', // y=78
          '.ODDDDDKDDDDKD', // y=79: crisp pleat hem
          '.OKKKKKOKKKKOK', // y=80
          '..OOOOOOOOOOOO', // y=81: clean straight-pleated skirt outline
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
          '...ONHHHHHHHHN',
          '..OOKNHDKNHDKN',
          '..ONKNHNKNHDKN',
          '..ONKNHNKNHDKN',
          '.OONKNHNKNHDKN',
          '.ONNKNHNKNHDKN',
          '.ONNKNHNKNHDKN',
          '.ODNKNDNKNDDKN',
          '.ODDDDDKDDDDKD',
          '.OKKKKKOKKKKOK',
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
          '...ONHHHHHHHHN',
          '..OOKNHDKNHDKN',
          '.OONKNHNKNHDKN',
          '.ONNKNHNKNHDKN',
          '.ODDDDDKDDDDKD',
          '.OKKKKKOKKKKOK',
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
          '...ONHHHHHHHHN',
          '..OOKNHDKNHDKN',
          '.OONKNHNKNHDKN',
          '.ONNKNHNKNHDKN',
          '.ODDDDDKDDDDKD',
          '.OKKKKKOKKKKOK',
          '..OOOOOOOOOOOO',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // White ankle sock rim + classic dark navy/charcoal school loafers
      { kind: 'rect', dx: 1, dy: -5, w: 5, h: 1, color: '#FFFFFF', backColor: '#E2E8F0' },
      { kind: 'rect', dx: 0, dy: -4, w: 7, h: 3, color: '#1E2028', backColor: '#121318' },
      { kind: 'rect', dx: 1, dy: -4, w: 5, h: 1, color: '#334155', backColor: '#1E293B' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#475569', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
};

const LIEN_HOAN_LOP_FEMALE_PALETTE: Record<string, string> = {
  O: OUTLINE,
  W: '#FFFFFF', // Crisp snow-white blouse
  F: '#F1F5F9', // Soft blouse fold
  C: '#CBD5E1', // Collar crease & button seam
  N: '#1E2D5C', // Deep navy bow tie & pleated skirt
  H: '#2D448A', // Navy bow highlight & skirt pleat rib
  D: '#121C3D', // Deep navy crease
  K: '#0B122A', // Deepest fold
};

const LIEN_HOAN_LOP_FEMALE_DEF: UnifiedOutfitDefinition = {
  id: 'lien_hoan_lop_female',
  setId: 'lien_hoan_lop_female',
  topId: 'lien_hoan_lop_female_top',
  bottomId: 'lien_hoan_lop_female_bottom',
  top: {
    sleeves: {
      outlineRadius: 3.7,
      outlineRatio: 0.46,
      outlineColor: OUTLINE,
      segments: [
        { ratio: 0.46, radius: 2.8, color: '#CBD5E1' },
        {
          ratio: 0.44,
          radius: 2.75,
          color: '#FFFFFF',
          cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#CBD5E1', glintDy: -1, glintColor: '#FFFFFF' },
        },
        { ratio: 0.41, radius: 1.4, color: '#FFFFFF', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
    },
    front: [
      {
        // Crisp white dress-collar short-sleeve blouse w/ pointed collar & neat dark-navy ribbon bow tie (y=52..57) (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: LIEN_HOAN_LOP_FEMALE_PALETTE,
        rows: [
          '..OOOO....', // y=49: crisp white collar sides
          '..OWWOO...', // y=50: pointed shirt collar folds
          '.OWWCWO...', // y=51: pointed collar wing + center clasp
          '.OWWOWOONH', // y=52: pointed collar tips + dark-navy bow knot!
          'OWWOOOWONH', // y=53: navy bow loops
          'OWWWWWWNNO', // y=54: bow bottom knot
          'OWWWWWWNDO', // y=55: twin hanging dark-navy ribbon tails
          'OWWWWWWNDO', // y=56: ribbon tail tips
          'OWWWWWWMDO'.replace('M', 'C'), // y=57: subtle button placket center
          'OWWWWWWWWC', // y=58
          'OWWWWWWWWF', // y=59
          'FWWWWWWWWC', // y=60: center button
          'FWWWWWWWWF', // y=61
          'FFWWWWWWWC', // y=62
          'FFWWWWWWWF', // y=63
          'CFFWWWWFFC', // y=64: soft waist folds
          'CCFFWWWFFF', // y=65
          'CCFFWWWFFC', // y=66
          'CCFFWWWFFF', // y=67
          'CCCFFFFFFF', // y=68: tucked neatly into navy pleated skirt
          'CCCCCCCCCC', // y=69
        ],
      },
    ],
    back: [
      {
        // Crisp white blouse back w/ thin navy collar rim matching Row 3 #2 back view (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: LIEN_HOAN_LOP_FEMALE_PALETTE,
        rows: [
          '..OOOOOOOO', // y=49: neat navy collar rim
          '..ONNNNNNN', // y=50: navy trim edge on back collar
          '..OWWWWWWW', // y=51: crisp white blouse back
          '.OWWWWWWWW', // y=52
          'OWWWWWWWWW', // y=53
          'OWWWWWWWWW', // y=54
          'OWWWWWWWWW', // y=55
          'OWWWWWWWWW', // y=56
          'OWWWWWWWWW', // y=57
          'FWWWWWWWWW', // y=58
          'FWWWWWWWWW', // y=59
          'FFWWWWWWWW', // y=60
          'FFWWWWWWWW', // y=61
          'FFWWWWWWWW', // y=62
          'CFFWWWWWFF', // y=63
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
    color: '#121C3D',
    shadeColor: '#0B122A',
  },
  bottomSkirt: {
    front: [
      {
        // Deep navy pleated school mini skirt (ox=34, oy=69, w=28 mirrored => x=34..61)
        ox: 34,
        oy: 69,
        mirrored: true,
        palette: LIEN_HOAN_LOP_FEMALE_PALETTE,
        rows: [
          '....OOOOOOOOOO',
          '...ODDDDDDDDDD',
          '...ONHHHHHHHHN',
          '..OOKNHDKNHDKN',
          '..ONKNHNKNHDKN',
          '..ONKNHNKNHDKN',
          '.OONKNHNKNHDKN',
          '.ONNKNHNKNHDKN',
          '.ONNKNHNKNHDKN',
          '.ODNKNDNKNDDKN',
          '.ODDDDDKDDDDKD',
          '.OKKKKKOKKKKOK',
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
          '...ONHHHHHHHHN',
          '..OOKNHDKNHDKN',
          '..ONKNHNKNHDKN',
          '..ONKNHNKNHDKN',
          '.OONKNHNKNHDKN',
          '.ONNKNHNKNHDKN',
          '.ONNKNHNKNHDKN',
          '.ODNKNDNKNDDKN',
          '.ODDDDDKDDDDKD',
          '.OKKKKKOKKKKOK',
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
          '...ONHHHHHHHHN',
          '..OOKNHDKNHDKN',
          '.OONKNHNKNHDKN',
          '.ONNKNHNKNHDKN',
          '.ODDDDDKDDDDKD',
          '.OKKKKKOKKKKOK',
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
          '...ONHHHHHHHHN',
          '..OOKNHDKNHDKN',
          '.OONKNHNKNHDKN',
          '.ONNKNHNKNHDKN',
          '.ODDDDDKDDDDKD',
          '.OKKKKKOKKKKOK',
          '..OOOOOOOOOOOO',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // White ankle socks + dark school loafers
      { kind: 'rect', dx: 1, dy: -5, w: 5, h: 1, color: '#FFFFFF', backColor: '#E2E8F0' },
      { kind: 'rect', dx: 0, dy: -4, w: 7, h: 3, color: '#1E2028', backColor: '#121318' },
      { kind: 'rect', dx: 1, dy: -4, w: 5, h: 1, color: '#334155', backColor: '#1E293B' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#475569', onlyFront: true },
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
  K: '#262932', // Oversized charcoal-black hoodie base
  H: '#3C414F', // Matte charcoal highlight
  S: '#1C1E26', // Shadow & ribbed cuff/hem
  D: '#13151B', // Deep hood & pocket seam
  Z: '#4B5263', // Subtle center zip seam highlight
  P: '#2C303A', // Relaxed charcoal straight-leg pants base
  L: '#414756', // Pant thigh fold highlight
  N: '#1A1C23', // Pant shadow & cuffed hem
};

const HOODIE_RONG_DEN_MALE_DEF: UnifiedOutfitDefinition = {
  id: 'hoodie_rong_den_male',
  setId: 'hoodie_rong_den_male',
  topId: 'hoodie_rong_den_male_top',
  bottomId: 'hoodie_rong_den_male_bottom',
  top: {
    sleeves: {
      outlineRadius: 3.8,
      outlineRatio: 0.78,
      outlineColor: OUTLINE,
      segments: [
        { ratio: 0.78, radius: 2.85, color: '#1C1E26' },
        {
          ratio: 0.71,
          radius: 2.9,
          color: '#262932',
          cuffRect: { dx: -1, dy: 0, w: 3, h: 1, color: '#1C1E26', glintDy: -1, glintColor: '#3C414F' },
        },
        { ratio: 0.65, radius: 1.45, color: '#3C414F', offsetX: -0.25, endOffsetX: -0.1, offsetY: -0.45 },
      ],
    },
    front: [
      {
        // Oversized matte charcoal-black zip hoodie w/ draped collar, subtle zip seam & pocket flaps (NO white drawstrings!) (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: HOODIE_RONG_DEN_MALE_PALETTE,
        rows: [
          '..OOOOO...', // y=49: draped charcoal hood collar sides
          '.OHKKKDO..', // y=50: bulky matte hood folds
          '.OKKKHDOOO', // y=51: hood neckline closes
          'OHKKKDDKKZ', // y=52: subtle center zip line
          'OHHHKKKKKZ', // y=53: roomy shoulders
          'OHKKKKKKKZ', // y=54
          'OKKKKKKKKZ', // y=55
          'OKKKKKKKKZ', // y=56
          'OKKKKKKKKS', // y=57
          'OKKKKKKKKZ', // y=58
          'SKKKKKKKKZ', // y=59
          'SKKKKKKKKZ', // y=60
          'SSKKKKKKKS', // y=61
          'SSKKDDDDDZ', // y=62: kangaroo front pocket top seam
          'SSKDDKKKKZ', // y=63: roomy hoodie pocket
          'SSKDKHHKKZ', // y=64
          'SSKDKKKKKZ', // y=65: pocket lower fold
          'SSSDDDDDDS', // y=66
          'SSSSSSSSSS', // y=67: ribbed dark hoodie hem
          'DDDDDDDDDZ', // y=68
          'SSSSSSSSSS', // y=69: leads into relaxed overlay hem
        ],
      },
    ],
    back: [
      {
        // Oversized charcoal-black hoodie back w/ large rounded draped hood resting at y=49..58 (ox=38, oy=49, w=20 mirrored)
        ox: 38,
        oy: 49,
        mirrored: true,
        palette: HOODIE_RONG_DEN_MALE_PALETTE,
        rows: [
          '..OOOOOOOO', // y=49: draped hood crest
          '.OHHHHHHHH', // y=50: hood top fold highlight
          '.OKKKKKKKD', // y=51: subtle center hood seam
          'OHKKKKKKKK', // y=52: wide rounded hood shoulder drape
          'OKKKKKKKKK', // y=53
          'OKKHHHHKKD', // y=54: hood volume highlight
          'OKKKKKKKKS', // y=55
          'OKDDDDDDDS', // y=56: lower hood curve shadow
          'OKOOOOOOOO', // y=57: crisp curved bottom outline of resting hood!
          'OKKKKKKKKK', // y=58: back hoodie torso below hood
          'SKKKKKKKKK', // y=59
          'SKKKKKKKKS', // y=60
          'SSKKKKKKKK', // y=61
          'SSKKKKKKKS', // y=62
          'SSKKKKKKKK', // y=63
          'SSKKKKKKKS', // y=64
          'SSKKKKKKKK', // y=65
          'SSSSSSSSSS', // y=66: ribbed waist
          'SSSSSSSSSS', // y=67
          'DDDDDDDDDD', // y=68
          'SSSSSSSSSS', // y=69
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
        palette: HOODIE_RONG_DEN_MALE_PALETTE,
        rows: [
          'OSSSSSSSSSZ', // y=70: oversized ribbed hem + zip
          '.ODDDDDDDDZ', // y=71: shadow fold
          '..OOOOOOOOO', // y=72: hem bottom outline
        ],
      },
    ],
    frontSit: [
      {
        ox: 37,
        oy: 70,
        mirrored: true,
        palette: HOODIE_RONG_DEN_MALE_PALETTE,
        rows: [
          'OSSSSSSSSSZ',
          '.ODDDDDDDDZ',
          '..OOOOOOOOO',
        ],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 70,
        mirrored: true,
        palette: HOODIE_RONG_DEN_MALE_PALETTE,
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
        palette: HOODIE_RONG_DEN_MALE_PALETTE,
        rows: [
          'OSSSSSSSSSS',
          '.ODDDDDDDDD',
          '..OOOOOOOOO',
        ],
      },
    ],
  },
  bottomUnder: {
    color: '#2C303A',
    shadeColor: '#1A1C23',
    extendToCalf: true,
  },
  bottomSkirt: {
    front: [
      {
        // Relaxed dark charcoal straight-leg pants (ox=37, oy=71, w=22 mirrored => y=71..90)
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: HOODIE_RONG_DEN_MALE_PALETTE,
        rows: [
          'ONNNNNNNNNZ', // y=71: waistband
          'OPPPPPPPPPP', // y=72
          'OPPLLPPPPPN', // y=73: relaxed thigh highlight + pocket
          'OPNLLPPPPPN', // y=74
          'OPPPPPPPPPN', // y=75
          'OPPLLPPPPPO', // y=76
          '.OPPLLPPNO.', // y=77: straight legs separate cleanly at x=47..48
          '.OPPLLPPNO.', // y=78
          '.OPPPPLPNO.', // y=79
          '.OPPPPNPNO.', // y=80
          '.OPPLLPPNO.', // y=81
          '.OPPLLPPNO.', // y=82
          '.OPPPPPPNO.', // y=83
          '.OPPPPPPNO.', // y=84
          '.OPPLLPPNO.', // y=85
          '.OPPPPNPNO.', // y=86
          '.OPPPPNPNO.', // y=87
          '.OPNNNNNNO.', // y=88: cuff crease
          '.ONNNNNNNO.', // y=89: straight hem
          '..OOOOOOO..', // y=90: crisp hem right above street sneakers!
        ],
      },
    ],
    back: [
      {
        ox: 37,
        oy: 71,
        mirrored: true,
        palette: HOODIE_RONG_DEN_MALE_PALETTE,
        rows: [
          'ONNNNNNNNNN', // y=71
          'OPPPPPPPPPN', // y=72
          'OPPNNNNNPPN', // y=73: twin rear patch pockets
          'OPPNLLLNPPN', // y=74
          'OPPNNNNNPPN', // y=75
          'OPPPPPPPPPN', // y=76
          '.OPPLLPPNO.', // y=77
          '.OPPPPNPNO.', // y=78
          '.OPPPPNPNO.', // y=79
          '.OPPPPPPNO.', // y=80
          '.OPPLLPPNO.', // y=81
          '.OPPLLPPNO.', // y=82
          '.OPPPPPPNO.', // y=83
          '.OPPPPPPNO.', // y=84
          '.OPPLLPPNO.', // y=85
          '.OPPPPNPNO.', // y=86
          '.OPPPPNPNO.', // y=87
          '.OPNNNNNNO.', // y=88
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
        palette: HOODIE_RONG_DEN_MALE_PALETTE,
        rows: [
          'ONNNNNNNNNZ',
          'OPPLLPPPPPN',
          'OPNLLPPPPPN',
          'OPPPPPPPPPN',
          '.OPPLLPPNO.',
          '.OPPPPNPNO.',
          '.OPNNNNNNO.',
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
        palette: HOODIE_RONG_DEN_MALE_PALETTE,
        rows: [
          'ONNNNNNNNNN',
          'OPPNNNNNPPN',
          'OPPNNNNNPPN',
          'OPPPPPPPPPN',
          '.OPPLLPPNO.',
          '.OPPPPNPNO.',
          '.OPNNNNNNO.',
          '.ONNNNNNNO.',
          '..OOOOOOO..',
        ],
      },
    ],
  },
  boots: {
    ops: [
      // Dark charcoal & slate street sneakers starting at dy=-6 under y=90 hem
      { kind: 'rect', dx: 1, dy: -6, w: 5, h: 1, color: '#262932', backColor: '#13151B' },
      { kind: 'rect', dx: 0, dy: -5, w: 7, h: 4, color: '#1C1E26', backColor: '#13151B' },
      { kind: 'rect', dx: 1, dy: -4, w: 5, h: 1, color: '#3C414F', backColor: '#262932' },
      { kind: 'rect', dx: 2, dy: -3, w: 3, h: 1, color: '#64748B', onlyFront: true },
      { kind: 'rect', dx: 0, dy: -2, w: 7, h: 1, color: '#475569', backColor: '#334155' },
      { kind: 'rect', dx: 0, dy: -1, w: 7, h: 1, color: OUTLINE },
    ],
  },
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
];

export const BUILT_IN_HEADWEAR_PACKS: UnifiedHeadwearDefinition[] = [
  THAILAND_EARRINGS_DEF,
];

let initialized = false;

export function ensureBuiltInSetPacksRegistered(): void {
  if (initialized) return;
  initialized = true;
  registerUnifiedOutfitPack(BUILT_IN_SET_PACKS);
  registerUnifiedHeadwearPack(BUILT_IN_HEADWEAR_PACKS);
}

ensureBuiltInSetPacksRegistered();
