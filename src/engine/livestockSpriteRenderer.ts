import { FarmStationId, LivestockSpecies } from '../data/farmCatalog';
import { FARM_STATIONS } from './gardenWorld';

export type LivestockWalkFrame = 0 | 1 | 2;

function createCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function paintPixelGrid(
  grid: string[],
  palette: Record<string, string>,
  scale = 2
): HTMLCanvasElement {
  const rows = grid.length;
  const cols = Math.max(...grid.map((r) => r.length));
  const c = createCanvas(cols * scale, rows * scale);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < rows; y++) {
    const row = grid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  return c;
}

/**
 * Stamps a sturdy, cute straight pixel-art leg directly onto the belly socket (hipX, hipY).
 * Walking raises/lowers the leg cleanly with a subtle 1px stride at the hoof — zero bending or detachment.
 */
function stampLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  widthPx: number,
  lengthPx: number,
  strideDx: number,
  lifted: boolean,
  colors: { outline: string; body: string; shade: string; hoof: string },
  scale = 2
) {
  const px = (gx: number, gy: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(gx * scale, gy * scale, scale, scale);
  };
  const h = lifted ? Math.max(2, lengthPx - 1) : lengthPx;

  // Socket row anchored right into the belly outline
  px(hipX - 1, hipY, colors.outline);
  for (let i = 0; i < widthPx; i++) {
    px(hipX + i, hipY, colors.body);
  }
  px(hipX + widthPx, hipY, colors.outline);

  // Leg shaft (vertical & sturdy, shifts by strideDx only when lifted/stepping)
  const sx = lifted ? strideDx : 0;
  for (let row = 1; row < h; row++) {
    px(hipX + sx - 1, hipY + row, colors.outline);
    for (let i = 0; i < widthPx; i++) {
      px(
        hipX + sx + i,
        hipY + row,
        i === widthPx - 1 ? colors.shade : colors.body
      );
    }
    px(hipX + sx + widthPx, hipY + row, colors.outline);
  }

  // Dark hoof row
  px(hipX + sx - 1, hipY + h, colors.outline);
  for (let i = 0; i < widthPx; i++) {
    px(hipX + sx + i, hipY + h, colors.hoof);
  }
  px(hipX + sx + widthPx, hipY + h, colors.outline);

  // Bottom outline under hoof
  for (let i = 0; i < widthPx; i++) {
    px(hipX + sx + i, hipY + h + 1, colors.outline);
  }
}

function stampChickenFoot(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  stepDx: number,
  lifted: boolean,
  colors: { outline: string; leg: string; foot: string },
  scale = 2
) {
  const px = (gx: number, gy: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(gx * scale, gy * scale, scale, scale);
  };
  const len = lifted ? 1 : 2;
  for (let r = 0; r < len; r++) {
    px(hipX - 1, hipY + r, colors.outline);
    px(hipX, hipY + r, colors.leg);
    px(hipX + 1, hipY + r, colors.outline);
  }
  const fy = hipY + len;
  const fx = hipX + (lifted ? stepDx : 0);
  px(fx - 1, fy, colors.outline);
  px(fx, fy, colors.foot);
  px(fx + 1, fy, colors.foot);
  px(fx + 2, fy, colors.outline);
  px(fx, fy + 1, colors.outline);
  px(fx + 1, fy + 1, colors.outline);
}

function addSoftGroundShadow(
  c: HTMLCanvasElement,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  px = 2
) {
  const out = createCanvas(c.width, c.height);
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(24, 52, 18, 0.24)';
  for (let y = -ry; y <= ry; y += px) {
    for (let x = -rx; x <= rx; x += px) {
      if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) {
        ctx.fillRect(Math.round(cx + x), Math.round(cy + y), px, px);
      }
    }
  }
  ctx.drawImage(c, 0, 0);
  return out;
}

export interface LivestockSpriteBounds {
  w: number;
  h: number;
  footY: number;
}

export function getLivestockBounds(
  species: LivestockSpecies,
  stage: 'baby' | 'adult'
): LivestockSpriteBounds {
  if (species === 'chicken') {
    return stage === 'baby'
      ? { w: 32, h: 30, footY: 28 }
      : { w: 54, h: 48, footY: 45 };
  }
  if (species === 'duck') {
    return stage === 'baby'
      ? { w: 36, h: 32, footY: 28 }
      : { w: 56, h: 44, footY: 38 };
  }
  if (species === 'pig') {
    return stage === 'baby'
      ? { w: 54, h: 44, footY: 41 }
      : { w: 66, h: 52, footY: 49 };
  }
  return stage === 'baby'
    ? { w: 54, h: 44, footY: 41 }
    : { w: 82, h: 60, footY: 56 };
}

// =========================================================================
// 1. CUTE 3/4-VIEW PIXEL ART LIVESTOCK (Big expressive eyes + crisp stride)
// =========================================================================

function buildChickenBabyFrame(walkFrame: LivestockWalkFrame): HTMLCanvasElement {
  // 16 x 15 * 2 = 32 x 30 — Petite, round, fluffy baby chick with soft outline
  const grid = [
    '.....ooo........',
    '....oHHYo.......',
    '...oYYYYYo......',
    '..oHYYYYYYo.....',
    '.oHYYYYYWEYo....',
    '.oYYYYYYEEYo....',
    '.oYYYYYRYYBB....',
    '.oYYDDDYYYYo....',
    '.oYDDDDDYYYo....',
    '..oYDDDDDYo.....',
    '..oYYYYYYYo.....',
    '...ooooooo......',
    '................',
    '................',
    '................',
  ];
  const base = paintPixelGrid(
    grid,
    {
      o: '#6B3410',
      H: '#FEF9C3',
      Y: '#FDE047',
      D: '#F59E0B',
      W: '#FFFFFF',
      E: '#1E293B',
      R: '#FDA4AF',
      B: '#F97316',
    },
    2
  );
  const ctx = base.getContext('2d')!;
  const legColors = { outline: '#6B3410', leg: '#EA580C', foot: '#F97316' };
  if (walkFrame === 0) {
    stampChickenFoot(ctx, 5, 11, 0, false, legColors, 2);
    stampChickenFoot(ctx, 8, 11, 0, false, legColors, 2);
  } else if (walkFrame === 1) {
    stampChickenFoot(ctx, 5, 11, -1, true, legColors, 2);
    stampChickenFoot(ctx, 8, 11, 0, false, legColors, 2);
  } else {
    stampChickenFoot(ctx, 5, 11, 0, false, legColors, 2);
    stampChickenFoot(ctx, 8, 11, 1, true, legColors, 2);
  }
  return addSoftGroundShadow(base, 15, 27, 9, 2);
}

function buildChickenAdultFrame(walkFrame: LivestockWalkFrame): HTMLCanvasElement {
  // 27 x 24 * 2 = 54 x 48 — Detailed plump white hen with 3-lobe comb, feathered wing & tail plume
  const grid = [
    '............oo.oo.oo.......',
    '...........oRCoCCoRCo......',
    '..........oCCCCCCCCCoo.....',
    '...........oWWKKKKCCCCo....',
    '..........oWWWWWWWWWEWo....',
    '.ooo......oWWWWWWWWEEWo....',
    'oWWGo.....oWWWWWWWWWWoo....',
    'oWGGWo....oWWWWWPPWWBBB....',
    'oWWGWWo..oWWWWWWKWWWCCo....',
    '.oWWGWWooWWWWWWWWKWWCCo....',
    '.oWWGGWWWWWWSSSSSWWWKo.....',
    '..oWWWWWWWSGGGGGGSWWKo.....',
    '..oWWWWWWWSGGWWGGSWWKo.....',
    '..oWWWGWWWSSGGGGSSWWKo.....',
    '...oWWGGGGWSSSSSSWWKo......',
    '...oWWWGGGGGGGGWWKKo.......',
    '....oWWWWGGGGWWKKKo........',
    '.....oWWWWWWWWWWKo.........',
    '......ooooooooooo..........',
    '...........................',
    '...........................',
    '...........................',
    '...........................',
    '...........................',
  ];
  const base = paintPixelGrid(
    grid,
    {
      o: '#334155',
      C: '#EF4444',
      R: '#F87171',
      W: '#FFFFFF',
      K: '#FEF3C7',
      G: '#CBD5E1',
      S: '#94A3B8',
      E: '#0F172A',
      P: '#FDA4AF',
      B: '#F59E0B',
    },
    2
  );
  const ctx = base.getContext('2d')!;
  const legColors = { outline: '#334155', leg: '#EA580C', foot: '#F59E0B' };
  if (walkFrame === 0) {
    stampChickenFoot(ctx, 9, 19, 0, false, legColors, 2);
    stampChickenFoot(ctx, 14, 19, 0, false, legColors, 2);
  } else if (walkFrame === 1) {
    stampChickenFoot(ctx, 9, 19, -1, true, legColors, 2);
    stampChickenFoot(ctx, 14, 19, 0, false, legColors, 2);
  } else {
    stampChickenFoot(ctx, 9, 19, 0, false, legColors, 2);
    stampChickenFoot(ctx, 14, 19, 1, true, legColors, 2);
  }
  return addSoftGroundShadow(base, 25, 44, 17, 4);
}

function addWaterRippleShadow(
  c: HTMLCanvasElement,
  cx: number,
  cy: number,
  rx: number,
  walkFrame: LivestockWalkFrame
): HTMLCanvasElement {
  const out = createCanvas(c.width, c.height);
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(22, 82, 108, 0.28)';
  ctx.fillRect(cx - rx, cy, rx * 2, 4);
  ctx.drawImage(c, 0, 0);
  // Crisp animated white-aqua pond wake lines on water surface
  const shift = walkFrame === 1 ? -2 : walkFrame === 2 ? 2 : 0;
  ctx.fillStyle = 'rgba(236, 253, 255, 0.85)';
  ctx.fillRect(cx - rx + 2 + shift, cy + 2, rx - 2, 2);
  ctx.fillRect(cx + 2 - shift, cy + 3, rx - 3, 2);
  return out;
}

function buildDuckBabyFrame(walkFrame: LivestockWalkFrame): HTMLCanvasElement {
  // 18 x 16 * 2 = 36 x 32 — Cute fluffy golden-cream duckling swimming on the pond
  const grid = [
    '.......ooooo......',
    '......oHHYYYo.....',
    '.....oHYYYYYYo....',
    '.....oYYYYWEYo....',
    '.....oYYYYEEYoo...',
    '.....oYYYRYYYBBBo.',
    '.oo..oYYYYYYooo...',
    'oYYooYYYYYYYoo....',
    'oHYYYYYYDDDYYYo...',
    '.oYYYYDDDDDDYYo...',
    '..oYYYDDDDDDYo....',
    '...oYYYYYYYYo.....',
    '....oooooooo......',
    '..................',
    '..................',
    '..................',
  ];
  const base = paintPixelGrid(
    grid,
    {
      o: '#5C3410',
      H: '#FEF9C3',
      Y: '#FDE047',
      D: '#F59E0B',
      W: '#FFFFFF',
      E: '#0F172A',
      R: '#FDA4AF',
      B: '#FB923C',
    },
    2
  );
  return addWaterRippleShadow(base, 17, 25, 11, walkFrame);
}

function buildDuckAdultFrame(walkFrame: LivestockWalkFrame): HTMLCanvasElement {
  // 28 x 22 * 2 = 56 x 44 — Plump white pond duck with smooth flat golden bill & tucked wing
  const grid = [
    '..............oooooo........',
    '.............oWWWWWWo.......',
    '............oWWWWWWWWo......',
    '............oWWWWWWWEWo.....',
    '............oWWWWWWWEEo.....',
    '............oWWWWWPWBBBB....',
    '............oWWWWWWWBBBB....',
    '..oo........oWWWWWWoooo.....',
    '.oWWoo.....oWWWWWWKo........',
    'oWGGWWooooWWWWWWWWKo........',
    '.oWWGGWWWWWWSSSSSWWWo.......',
    '..oWWWWWWWSGGGGGGSWWWo......',
    '..oWWWWWWWSGGWWGGSWWWo......',
    '..oWWWWWWWSSGGGGSSWWWo......',
    '...oWWWWGGGGSSSSSWWWo.......',
    '...oWWWWGGGGGGGGWWKo........',
    '....oWWWWWWWWWWWWKo.........',
    '.....ooooooooooooo..........',
    '............................',
    '............................',
    '............................',
    '............................',
  ];
  const base = paintPixelGrid(
    grid,
    {
      o: '#1E293B',
      W: '#FFFFFF',
      K: '#F1F5F9',
      G: '#BAE6FD',
      S: '#7DD3FC',
      E: '#0F172A',
      P: '#FDA4AF',
      B: '#F59E0B',
    },
    2
  );
  return addWaterRippleShadow(base, 26, 35, 17, walkFrame);
}

function buildPigBabyFrame(walkFrame: LivestockWalkFrame): HTMLCanvasElement {
  // 27 x 22 * 2 = 54 x 44 — Adorable 3/4 baby piglet with wide-set eyes & compact snout
  const grid = [
    '..........oooo....oooo.....',
    '.........oHHHHo..oHHHHo....',
    '........oHPPPPooooPPPPHo...',
    '...oo...oHPoPPPPPPPoPPPo...',
    '..o..ooooWPPPoPPPPPoPPPo...',
    '..o.oWWPPPPPPPPPPPPPPPPo...',
    '...ooWPPPPPPWEPPPPWEPPPo...',
    '....oPPPPPPPoEPPPPoEPPPo...',
    '....oPPPPPPPPPPPPPPPPPPo...',
    '....oPPPPPPPPPPoooooPPPo...',
    '....oPPPPPPPPPoSNSNSoPPo...',
    '....oPPPPPPPPPoSDDDSoPPo...',
    '....oPPPDDDDDPooooooPPo....',
    '....oPPPDDDDPPPPPPPPPo.....',
    '.....oPPDDDDDDDDDDPPo......',
    '......oooooooooooooo.......',
    '...........................',
    '...........................',
    '...........................',
    '...........................',
    '...........................',
    '...........................',
  ];
  const base = paintPixelGrid(
    grid,
    {
      o: '#2E0718',
      H: '#FFF1F2',
      P: '#FBCFE8',
      D: '#F472B6',
      W: '#FFFFFF',
      E: '#1E0812',
      S: '#FB7185',
      N: '#3D081E',
    },
    2
  );
  const ctx = base.getContext('2d')!;
  const legCols = {
    outline: '#2E0718',
    body: '#FBCFE8',
    shade: '#F472B6',
    hoof: '#831843',
  };
  if (walkFrame === 0) {
    stampLeg(ctx, 7, 15, 2, 3, 0, false, legCols, 2);
    stampLeg(ctx, 13, 15, 2, 3, 0, false, legCols, 2);
    stampLeg(ctx, 18, 14, 2, 3, 0, false, legCols, 2);
  } else if (walkFrame === 1) {
    stampLeg(ctx, 7, 15, 2, 3, 1, true, legCols, 2);
    stampLeg(ctx, 13, 15, 2, 3, 0, false, legCols, 2);
    stampLeg(ctx, 18, 14, 2, 3, 0, true, legCols, 2);
  } else {
    stampLeg(ctx, 7, 15, 2, 3, 0, false, legCols, 2);
    stampLeg(ctx, 13, 15, 2, 3, 1, true, legCols, 2);
    stampLeg(ctx, 18, 14, 2, 3, 0, false, legCols, 2);
  }
  return addSoftGroundShadow(base, 27, 40, 18, 4);
}

function buildPigAdultFrame(walkFrame: LivestockWalkFrame): HTMLCanvasElement {
  // 33 x 26 * 2 = 66 x 52 — Modeled faithfully on reference image_3d2dbd07.png!
  const grid = [
    '.............ooooo.....ooooo.....',
    '............oHHHHHo...oHHHHHo....',
    '..oo.......oHPPPPPo...oPPPPPHo...',
    '.o..oo..ooooHPoPPPooooPPPPoPPo...',
    '.o...oooWWWWPPoPPPPPPPPPPoPPPo...',
    '..oo.oWWPPPPPPPPPPPPPPPPPPPPPo...',
    '....oWPPPPPPPPPPWEPPPPPPWEPPPo...',
    '....oPPPPPPPPPPPoEPPPPPPoEPPPo...',
    '....oPPPPPPPPPPPPPPPPPPPPPPPPo...',
    '....oPPPPPPPPPPPPPooooooPPPPPo...',
    '....oPPPPPPPPPPPPoSNSSNSoPPPPo...',
    '....oPPPPPPPPPPPPoSDDDSSoPPPPo...',
    '....oPPPPDDDDDDDDPooooooPPPPo....',
    '....oPPPPDDDDDPPPPPPPPPPPPPo.....',
    '.....oPPPPDDDPPPPPPPPPPPPPo......',
    '.....oPPPPPPPPPPPPPPPPPPPo.......',
    '......oPPDDDDDDDDDDDDPPPo........',
    '.......ooooooooooooooooo.........',
    '.................................',
    '.................................',
    '.................................',
    '.................................',
    '.................................',
    '.................................',
    '.................................',
    '.................................',
  ];
  const base = paintPixelGrid(
    grid,
    {
      o: '#2E0718',
      H: '#FFF1F2',
      P: '#FBCFE8',
      D: '#F472B6',
      W: '#FFFFFF',
      E: '#1E0812',
      S: '#FB7185',
      N: '#3D081E',
    },
    2
  );
  const ctx = base.getContext('2d')!;
  const legCols = {
    outline: '#2E0718',
    body: '#FBCFE8',
    shade: '#F472B6',
    hoof: '#831843',
  };
  if (walkFrame === 0) {
    stampLeg(ctx, 7, 17, 3, 4, 0, false, legCols, 2);
    stampLeg(ctx, 14, 17, 3, 4, 0, false, legCols, 2);
    stampLeg(ctx, 20, 16, 2, 4, 0, false, legCols, 2);
  } else if (walkFrame === 1) {
    stampLeg(ctx, 7, 17, 3, 4, 1, true, legCols, 2);
    stampLeg(ctx, 14, 17, 3, 4, 0, false, legCols, 2);
    stampLeg(ctx, 20, 16, 2, 4, 0, true, legCols, 2);
  } else {
    stampLeg(ctx, 7, 17, 3, 4, 0, false, legCols, 2);
    stampLeg(ctx, 14, 17, 3, 4, 1, true, legCols, 2);
    stampLeg(ctx, 20, 16, 2, 4, 0, false, legCols, 2);
  }
  return addSoftGroundShadow(base, 31, 47, 22, 5);
}

function buildCowBabyFrame(walkFrame: LivestockWalkFrame): HTMLCanvasElement {
  // 27 x 22 * 2 = 54 x 44 — Cute spotted dairy calf with 2 clear 2x2 eyes & round pink muzzle
  const grid = [
    '............oo.......oo....',
    '...........oHHo.....oHHo...',
    '..........ooWWoooooooWWoo..',
    '...ooooooo.oWWBBBWWWWWWBBo.',
    '.ooWWWWWWWoWWBBBBWWWWWWWBo.',
    'oWWWWWBBBWWWWWWWWWEWoWWEWo.',
    'oBBWWWBBBBWWWWWWWWEEoWWEEo.',
    'o.oWWWWWWWWWWWWWWWooooooo..',
    '..oWWWWWWBBWWWWWWoMMNMMNMo.',
    '..oWWWWWBBBBWWWWoMMMMMMMMo.',
    '..oWWWWWWBBWWWWWoMDDDDDDMo.',
    '..oWWWWGGGGGGGGWWoooooooo..',
    '...oWWWGGGGGGWWWWWWo.......',
    '...oWWWWWWWWWWWWWWo........',
    '....oooooooooooooo.........',
    '...........................',
    '...........................',
    '...........................',
    '...........................',
    '...........................',
    '...........................',
    '...........................',
  ];
  const base = paintPixelGrid(
    grid,
    {
      o: '#1E293B',
      H: '#FDE68A',
      W: '#FFFBEB',
      G: '#CBD5E1',
      B: '#334155',
      E: '#0F172A',
      M: '#FBCFE8',
      D: '#F472B6',
      N: '#9D174D',
    },
    2
  );
  const ctx = base.getContext('2d')!;
  const whiteLeg = {
    outline: '#1E293B',
    body: '#FFFBEB',
    shade: '#CBD5E1',
    hoof: '#475569',
  };
  const spotLeg = {
    outline: '#1E293B',
    body: '#334155',
    shade: '#1E293B',
    hoof: '#475569',
  };
  if (walkFrame === 0) {
    stampLeg(ctx, 5, 14, 2, 3, 0, false, whiteLeg, 2);
    stampLeg(ctx, 9, 14, 2, 3, 0, false, spotLeg, 2);
    stampLeg(ctx, 14, 14, 2, 3, 0, false, whiteLeg, 2);
    stampLeg(ctx, 18, 13, 2, 3, 0, false, spotLeg, 2);
  } else if (walkFrame === 1) {
    stampLeg(ctx, 5, 14, 2, 3, 1, true, whiteLeg, 2);
    stampLeg(ctx, 9, 14, 2, 3, 0, false, spotLeg, 2);
    stampLeg(ctx, 14, 14, 2, 3, 0, false, whiteLeg, 2);
    stampLeg(ctx, 18, 13, 2, 3, 0, true, spotLeg, 2);
  } else {
    stampLeg(ctx, 5, 14, 2, 3, 0, false, whiteLeg, 2);
    stampLeg(ctx, 9, 14, 2, 3, 1, true, spotLeg, 2);
    stampLeg(ctx, 14, 14, 2, 3, 1, true, whiteLeg, 2);
    stampLeg(ctx, 18, 13, 2, 3, 0, false, spotLeg, 2);
  }
  return addSoftGroundShadow(base, 26, 40, 18, 4);
}

function buildCowAdultFrame(walkFrame: LivestockWalkFrame): HTMLCanvasElement {
  // 41 x 30 * 2 = 82 x 60 — Larger plump 3/4 dairy cow with big expressive eyes, muzzle & cowbell
  const grid = [
    '....................ooo.........ooo......',
    '...................oHHHo.......oHHHo.....',
    '..................oHHWWooooooooWWHHo.....',
    '.................ooWWWWBBBBBBWWWWWWoo....',
    '.....ooooooooooooWWWWWWBBBBBBBBWWWWBBo...',
    '..oooWWWWWWWWWWWWWWWWWWWBBBBBBWWWWWBBo...',
    '.oWWWWWWWBBBBBWWWWWWWWWWWWWWWWWWWWWWWo...',
    'oBBWWWWWBBBBBBBWWWWWWWWWWWEWoWWWWEWWo....',
    'oBBBoWWWBBBBBBBWWWWWWWWWWWEEoWWWWEEWo....',
    'oBBo.oWWWWWWWWWWWWWWWWWWWooooooooooo.....',
    '.oo..oWWWWWWWWBBBBWWWWWWoMMNMMMMMNMMo....',
    '.....oWWWWWWWBBBBBBBWWWWoMMMMMMMMMMMo....',
    '.....oWWWWWWWBBBBBBBWWWWooMDDDDDDDDMoo...',
    '.....oWWWWWWWWBBBBWWWWWWWRoooooooooo.....',
    '.....oWWWWWWGGGGGGGGGGGGWRYYo............',
    '.....oWWWWWWGGMMMMMMGGGGWWYYo............',
    '......oWWWWWWGMMMMMMGWWWWWWo.............',
    '.......oWWWWWWGGGGGGWWWWWWo..............',
    '........oWWWWWWWWWWWWWWWWo...............',
    '.........oooooooooooooooo................',
    '.........................................',
    '.........................................',
    '.........................................',
    '.........................................',
    '.........................................',
    '.........................................',
    '.........................................',
    '.........................................',
    '.........................................',
    '.........................................',
  ];
  const base = paintPixelGrid(
    grid,
    {
      o: '#1E293B',
      H: '#FDE68A',
      W: '#FFFDF7',
      G: '#CBD5E1',
      B: '#334155',
      E: '#0F172A',
      M: '#FBCFE8',
      D: '#F472B6',
      N: '#9D174D',
      R: '#EF4444',
      Y: '#FACC15',
    },
    2
  );
  const ctx = base.getContext('2d')!;
  const whiteLeg = {
    outline: '#1E293B',
    body: '#FFFDF7',
    shade: '#CBD5E1',
    hoof: '#475569',
  };
  const spotLeg = {
    outline: '#1E293B',
    body: '#334155',
    shade: '#1E293B',
    hoof: '#475569',
  };
  if (walkFrame === 0) {
    stampLeg(ctx, 8, 19, 3, 5, 0, false, whiteLeg, 2);
    stampLeg(ctx, 13, 19, 3, 5, 0, false, spotLeg, 2);
    stampLeg(ctx, 19, 19, 3, 5, 0, false, whiteLeg, 2);
    stampLeg(ctx, 24, 18, 3, 5, 0, false, spotLeg, 2);
  } else if (walkFrame === 1) {
    stampLeg(ctx, 8, 19, 3, 5, 1, true, whiteLeg, 2);
    stampLeg(ctx, 13, 19, 3, 5, 0, false, spotLeg, 2);
    stampLeg(ctx, 19, 19, 3, 5, 0, false, whiteLeg, 2);
    stampLeg(ctx, 24, 18, 3, 5, 0, true, spotLeg, 2);
  } else {
    stampLeg(ctx, 8, 19, 3, 5, 0, false, whiteLeg, 2);
    stampLeg(ctx, 13, 19, 3, 5, 1, true, spotLeg, 2);
    stampLeg(ctx, 19, 19, 3, 5, 1, true, whiteLeg, 2);
    stampLeg(ctx, 24, 18, 3, 5, 0, false, spotLeg, 2);
  }
  return addSoftGroundShadow(base, 36, 54, 27, 5);
}

const spriteCache = new Map<string, HTMLCanvasElement>();
const thumbCache = new Map<string, string>();

export function getLivestockSprite(
  species: LivestockSpecies,
  stage: 'baby' | 'adult',
  walkFrame: LivestockWalkFrame = 0
): HTMLCanvasElement {
  const key = `${species}|${stage}|${walkFrame}`;
  const hit = spriteCache.get(key);
  if (hit) return hit;

  let c: HTMLCanvasElement;
  if (species === 'chicken') {
    c =
      stage === 'baby'
        ? buildChickenBabyFrame(walkFrame)
        : buildChickenAdultFrame(walkFrame);
  } else if (species === 'duck') {
    c =
      stage === 'baby'
        ? buildDuckBabyFrame(walkFrame)
        : buildDuckAdultFrame(walkFrame);
  } else if (species === 'pig') {
    c =
      stage === 'baby'
        ? buildPigBabyFrame(walkFrame)
        : buildPigAdultFrame(walkFrame);
  } else {
    c =
      stage === 'baby'
        ? buildCowBabyFrame(walkFrame)
        : buildCowAdultFrame(walkFrame);
  }
  spriteCache.set(key, c);
  return c;
}

export function getLivestockThumbUrl(
  species: LivestockSpecies,
  stage: 'baby' | 'adult'
): string {
  const key = `${species}|${stage}`;
  const hit = thumbCache.get(key);
  if (hit) return hit;

  const sprite = getLivestockSprite(species, stage, 0);
  const out = createCanvas(64, 64);
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  const scale = Math.min(58 / sprite.width, 58 / sprite.height);
  const dw = Math.round(sprite.width * scale);
  const dh = Math.round(sprite.height * scale);
  ctx.drawImage(
    sprite,
    Math.round((64 - dw) / 2),
    Math.round((64 - dh) / 2),
    dw,
    dh
  );
  const url = out.toDataURL('image/png');
  thumbCache.set(key, url);
  return url;
}

// =========================================================================
// 2. CRISP PIXEL-ART STATUS BUBBLES ABOVE LIVESTOCK
// =========================================================================

let hungryBubbleCache: HTMLCanvasElement | null = null;
let sickBubbleCache: HTMLCanvasElement | null = null;

function getHungryBubbleSprite(): HTMLCanvasElement {
  if (hungryBubbleCache) return hungryBubbleCache;
  const grid = [
    '...ooooooo...',
    '..oCCCCCCCoo.',
    '.oCCCCCCCCCCo',
    'oCCCooCCooCCo',
    'oCCCooCCooCCo',
    'oCCCCCCCCCCCo',
    'oCCCCooooCCCo',
    'oCCCoCCCCoCCo',
    '.oCCCCCCCCCo.',
    '..oCCCCCCCo..',
    '...ooCCooo...',
    '.....oCo.....',
    '......o......',
  ];
  hungryBubbleCache = paintPixelGrid(
    grid,
    {
      o: '#5C320E',
      C: '#FEF3C7',
    },
    2
  );
  return hungryBubbleCache;
}

function getSickBubbleSprite(): HTMLCanvasElement {
  if (sickBubbleCache) return sickBubbleCache;
  const grid = [
    '...ooooooo...',
    '..oLLLLLLLo..',
    '.oLLLLLLLLLo.',
    'oLLooLLLooLLo',
    'oLLoLLLLLoLLo',
    'oLRRLLLLLRRLo',
    'oLLLLoooLLLLo',
    'oLLLLoRTTTTTo',
    '.oLLLoWWWWWTo',
    '..oLLooooooo.',
    '...ooLLooo...',
    '.....oLo.....',
    '......o......',
  ];
  sickBubbleCache = paintPixelGrid(
    grid,
    {
      o: '#365314',
      L: '#D9F99D',
      R: '#FB7185',
      T: '#334155',
      W: '#FFFFFF',
    },
    2
  );
  return sickBubbleCache;
}

export function drawLivestockStatusIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  isSick: boolean,
  isHungry: boolean,
  tick: number
) {
  if (!isSick && !isHungry) return;
  const bob = Math.round(Math.sin(tick * 0.005) * 2);
  const sprite = isSick ? getSickBubbleSprite() : getHungryBubbleSprite();
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    sprite,
    Math.round(cx - sprite.width / 2),
    Math.round(topY - sprite.height - 2 + bob)
  );
  ctx.restore();
}

// =========================================================================
// 3. DETAILED PIXEL-ART STATIONS (Egg Nests, Big Meat Freezer, Big Milk Fridge)
// =========================================================================

const stationCache = new Map<string, HTMLCanvasElement>();

function buildPixelEggNest(eggCount: number): HTMLCanvasElement {
  const grid = [
    '..oooooooooooooooooooooooo..',
    '.oRRRRRRRRRRRRRRRRRRRRRRRRo.',
    'oRRRRRRRRRRRRRRRRRRRRRRRRRRo',
    'oDDDDDDDDDDDDDDDDDDDDDDDDDDo',
    '.oWWWWWWWWWWWWWWWWWWWWWWWWo.',
    '.oWLLLLLLLLLLLLLLLLLLLLLLWo.',
    '.oWLLGGGGGGGGGGGGGGGGGGLLWo.',
    '.oWLGSSSSYYYYYYYYYYSSSSGLWo.',
    '.oWLGSSYYYYHYYYYHYYYYSSGLWo.',
    '.oWLSYYYHYYYYHYYYYHYYYYSLWo.',
    '.oWLSYYHYYYYYYYYYYYYHYYSLWo.',
    '.oWLSSYYYYSSYYYYSSYYYYSSLWo.',
    '.oWLDDSSSYYYYYYYYYYSSSDDLWo.',
    '.oWWWWDDDDDDDDDDDDDDDDWWWWo.',
    '.oWLLLLLLLLLLLLLLLLLLLLLLWo.',
    '.oWDDDDDDDDDDDDDDDDDDDDDDWo.',
    '.oWWWWWWWWWWWWWWWWWWWWWWWWo.',
    '..oooooooooooooooooooooooo..',
    '..oWWo................oWWo..',
    '..oDDo................oDDo..',
    '..oooo................oooo..',
    '............................',
  ];
  const base = paintPixelGrid(
    grid,
    {
      o: '#3F200E',
      R: '#C27438',
      D: '#7C451C',
      W: '#B46930',
      L: '#D99B58',
      G: '#5E3415',
      S: '#CA8A04',
      Y: '#FACC15',
      H: '#FEF08A',
    },
    3
  );

  if (eggCount > 0) {
    const ctx = base.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    const eggSprite = paintPixelGrid(
      ['.ooo.', 'oWWCo', 'oWWYo', 'oCYYo', '.ooo.'],
      {
        o: '#5C3A16',
        W: '#FFFFFF',
        C: '#FEF3C7',
        Y: '#FDE68A',
      },
      3
    );
    const positions = [
      [21, 24],
      [35, 22],
      [48, 25],
      [28, 29],
      [42, 29],
    ];
    const n = Math.min(positions.length, eggCount);
    for (let i = 0; i < n; i++) {
      ctx.drawImage(eggSprite, positions[i][0], positions[i][1]);
    }
  }

  return addSoftGroundShadow(base, 42, 62, 34, 4, 3);
}

function buildPixelMeatFreezer(): HTMLCanvasElement {
  const grid = [
    '........................................',
    '..oooooooooooooooooooooooooooooooooooo..',
    '.oCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCo.',
    '.oCBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCo.',
    'oBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBo',
    'oBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBo',
    'oBIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIBo',
    'oooooooooooooooooooooooooooooooooooooooo',
    '.oSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSo.',
    '.oSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWo.',
    '.oSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWo.',
    '.oSWWWWWWWWWWWWWWooooooWWWWWWWWWWWWWWSo.',
    '.oSWWWWWWWWWWWWWoLLLLLLoWWWWWWWWWWWWWSo.',
    '.oSWWWWWWWWWWWWWoDDDDDDoWWWWWWWWWWWWWSo.',
    '.oSWWWWWWWWWWWWWWooooooWWWWWWWWWWWWWWSo.',
    '.oSWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSo.',
    '.oSWCWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSo.',
    '.oSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSo.',
    '.oSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWWSo.',
    '.oSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWCWSo.',
    '.oSWWWooooooooooWWWWWWWWWWWWWWWWWWWWWSo.',
    '.oSWWWoDDDDDDDDoWWWWWWWWWWWWWWWWWWWWWSo.',
    '.oSWWWoLLLLLLLLoWWWWWWWWWWWWWWWWWWWWWSo.',
    '.oSWWWoDDDDDDDDoWWWWWWWWWWWWWWWWWWWWWSo.',
    '.oSWWWooooooooooWWWWWWWWWWWWWWWWWWWWWSo.',
    '.oSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSo.',
    '.oDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDo.',
    '..oooooooooooooooooooooooooooooooooooo..',
    '...oKKKo........................oKKKo...',
    '...oKKKo........................oKKKo...',
    '...ooooo........................ooooo...',
    '........................................',
  ];
  const raw = paintPixelGrid(
    grid,
    {
      o: '#1E293B',
      C: '#E0F2FE',
      B: '#7DD3FC',
      I: '#38BDF8',
      S: '#CBD5E1',
      W: '#F8FAFC',
      L: '#94A3B8',
      D: '#475569',
      K: '#78350F',
    },
    3
  );
  return addSoftGroundShadow(raw, 60, 91, 52, 5, 3);
}

function buildPixelMilkFridge(): HTMLCanvasElement {
  const grid = [
    '...........ooooooooooo.............',
    '..........oWWWWWWWWWWWo............',
    '.........oWBBBBBBBBBBBWoo..........',
    '.........oWBWWooWBWWoBWWo..........',
    '..ooooooooooBBBBBBBBBBBBoooooooo...',
    '.oDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDo..',
    '.oDLLLLLLLLLLLLLLLLLLLLLLLLLLLLDo..',
    '.oDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDo..',
    '.oSWWWWWWWWWWWWWWWWWWWWWWWWWWWWSo..',
    '.oSWWWoooooooooooooooooooooooWWSo..',
    '.oSWWoGGGGGGGGGGGGGGGGGGGGGGGoWSo..',
    '.oSWWoGGooGGGGooGGGGooGGGGooGoWSo..',
    '.oSWWoGGBBGGGGBBGGGGBBGGGGBBGoWSo..',
    '.oSWWoGoWWoGGoWWoGGoWWoGGoWWooWSo..',
    '.oSWWoGoWCoGGoWCoGGoWCoGGoWCooWSo..',
    '.oSWWoGDDDDDDDDDDDDDDDDDDDDDDoWSo..',
    '.oSWWoGGGGGGGGGGGGGGGGGGGGGGGoWSo..',
    '.oSWWoGGooGGGGooGGGGooGGGGooGoWSo..',
    '.oSWWoGGBBGGGGBBGGGGBBGGGGBBGoWSo..',
    '.oSWWoGoWWoGGoWWoGGoWWoGGoWWooWSo..',
    '.oSWWoGoWCoGGoWCoGGoWCoGGoWCooWSo..',
    '.oSWWoGDDDDDDDDDDDDDDDDDDDDDDoWSo..',
    '.oSWWoGGGGGGCCGGGGGGGGCCGGGGGoWSo..',
    '.oSWWoGGooGGGGooGGGGooGGGGooGoWSo..',
    '.oSWWoGGBBGGGGBBGGGGBBGGGGBBGoWSo..',
    '.oSWWoGoWWoGGoWWoGGoWWoGGoWWooWSo..',
    '.oSWWoGoWCoGGoWCoGGoWCoGGoWCooWSo..',
    '.oSWWoGDDDDDDDDDDDDDDDDDDDDDDoWSo..',
    '.oSWWWoooooooooooooooooooooooWWSo..',
    '.oSWWWWWWWWWWWWWWWWWWWWWWWWWWWWSo..',
    '.oSWWWWWWWWWWWWWWWWWWWWWWWWWWWWSo..',
    '.oSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSo..',
    '..oooooooooooooooooooooooooooooo...',
    '...oKKo..................oKKo......',
    '...oKKo..................oKKo......',
    '...oooo..................oooo......',
    '...................................',
    '...................................',
    '...................................',
  ];
  const base = paintPixelGrid(
    grid,
    {
      o: '#1E293B',
      W: '#FFFFFF',
      B: '#38BDF8',
      D: '#0284C7',
      L: '#7DD3FC',
      S: '#CBD5E1',
      G: '#BAE6FD',
      C: '#E0F2FE',
      K: '#475569',
    },
    3
  );

  const crate = paintPixelGrid(
    [
      '..oo..oo..',
      '.oBBoBBo..',
      '.oWWoWWo..',
      'oooooooooo',
      'oMMMMMMMMo',
      'oKKKKKKKKo',
      'oMMMMMMMMo',
      'oooooooooo',
    ],
    {
      o: '#3F200E',
      B: '#38BDF8',
      W: '#FFFFFF',
      M: '#C68642',
      K: '#8D5524',
    },
    3
  );
  const ctx = base.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(crate, 75, 90);

  return addSoftGroundShadow(base, 52, 113, 48, 5, 3);
}

function buildPixelFeatherTray(featherCount: number): HTMLCanvasElement {
  // 26 x 21 * 3 = 78 x 63 — Cozy lakeside wooden tray with soft aqua cushion & fluffy white duck feathers
  const grid = [
    '..........................',
    '..oooooooooooooooooooooo..',
    '.oRRRRRRRRRRRRRRRRRRRRRRo.',
    'oRRRRRRRRRRRRRRRRRRRRRRRRo',
    'oDDDDDDDDDDDDDDDDDDDDDDDDo',
    '.oWWWWBBBBBBBBBBBBBBWWWWo.',
    '.oWBBBCCCCCCCCCCCCCCBBBWoo',
    '.oWBCCLLLLLLLLLLLLLLCCBWoo',
    '.oWBCLCCCCCCCCCCCCCCLCBWo.',
    '.oWBCCLLLLLLLLLLLLLLCCBWoo',
    '.oWBBBBCCCCCCCCCCCCBBBBWo.',
    '.oWWWWDDDDDDDDDDDDDDWWWWo.',
    '.oWLLLLLLLLLLLLLLLLLLLLWo.',
    '.oWDDDDDDDDDDDDDDDDDDDDWo.',
    '.oWWWWWWWWWWWWWWWWWWWWWWo.',
    '..oooooooooooooooooooooo..',
    '..oWWo..............oWWo..',
    '..oDDo..............oDDo..',
    '..oooo..............oooo..',
    '..........................',
    '..........................',
  ];
  const base = paintPixelGrid(
    grid,
    {
      o: '#3F200E',
      R: '#C27438',
      D: '#7C451C',
      W: '#B46930',
      L: '#E0F2FE',
      B: '#0284C7',
      C: '#7DD3FC',
    },
    3
  );

  if (featherCount > 0) {
    const ctx = base.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    const featherSprite = paintPixelGrid(
      [
        '..ooo.',
        '.oWWWo',
        'oWWCKo',
        'oWCo..',
        'oRo...',
      ],
      {
        o: '#334155',
        W: '#FFFFFF',
        C: '#E0F2FE',
        K: '#BAE6FD',
        R: '#CBD5E1',
      },
      3
    );
    const positions = [
      [18, 17],
      [31, 15],
      [44, 18],
      [25, 22],
      [38, 22],
    ];
    const n = Math.min(positions.length, featherCount);
    for (let i = 0; i < n; i++) {
      ctx.drawImage(featherSprite, positions[i][0], positions[i][1]);
    }
  }

  return addSoftGroundShadow(base, 39, 58, 32, 4, 3);
}

function getStationCanvas(
  stationId: FarmStationId,
  stockCount: number
): HTMLCanvasElement {
  const visualBucket =
    stationId === 'egg_nest_1' ||
    stationId === 'egg_nest_2' ||
    stationId === 'feather_tray'
      ? Math.min(5, Math.max(0, stockCount))
      : 0;
  const key = `${stationId}|${visualBucket}`;
  const hit = stationCache.get(key);
  if (hit) return hit;

  let c: HTMLCanvasElement;
  if (stationId === 'egg_nest_1' || stationId === 'egg_nest_2') {
    c = buildPixelEggNest(visualBucket);
  } else if (stationId === 'feather_tray') {
    c = buildPixelFeatherTray(visualBucket);
  } else if (stationId === 'meat_freezer') {
    c = buildPixelMeatFreezer();
  } else {
    c = buildPixelMilkFridge();
  }
  stationCache.set(key, c);
  return c;
}

export function drawFarmStation(
  ctx: CanvasRenderingContext2D,
  stationId: FarmStationId,
  stockCount: number,
  isHovered: boolean,
  tick: number
) {
  const spec = FARM_STATIONS[stationId];
  const sprite = getStationCanvas(stationId, stockCount);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite, spec.x, spec.y);
  ctx.restore();

  if (isHovered) {
    ctx.save();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.95)';
    ctx.lineWidth = 2;
    ctx.strokeRect(
      spec.hitRect.x1,
      spec.hitRect.y1,
      spec.hitRect.x2 - spec.hitRect.x1,
      spec.hitRect.y2 - spec.hitRect.y1
    );
    ctx.restore();
  }

  if (stockCount > 0) {
    const bob = Math.round(Math.sin(tick * 0.005) * 2.5);
    const bx = Math.round(spec.x + spec.w / 2);
    const by = Math.round(spec.y - 12 + bob);
    ctx.save();
    ctx.fillStyle = '#78350F';
    ctx.fillRect(bx - 18, by - 10, 36, 18);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(bx - 16, by - 8, 32, 14);
    ctx.font = 'bold 11px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillStyle = '#451A03';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`+${stockCount}`, bx, by - 1);
    ctx.restore();
  }
}
