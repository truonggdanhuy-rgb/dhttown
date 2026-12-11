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

export const BUILT_IN_SET_PACKS: UnifiedOutfitDefinition[] = [
  THUONG_QUAN_DEF,
  PHUC_THAN_DEF,
  THO_DAN_FEMALE_DEF,
  THO_DAN_MALE_DEF,
  TAY_BAC_FEMALE_DEF,
  TAY_BAC_MALE_DEF,
  THAILAND_MALE_DEF,
  THAILAND_FEMALE_DEF,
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
