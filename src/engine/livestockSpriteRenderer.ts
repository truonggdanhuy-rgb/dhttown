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
      ? { w: 40, h: 38, footY: 36 }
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
  // 20 x 19 * 2 = 40 x 38 — Fluffy, round-headed & plump-bodied Pixel HD baby chick (not an egg!)
  const grid = [
    '.......oooo.........',
    '......oHYYHo........',
    '.....oHYYYYYo.......',
    '....oHYYYYYYYo......',
    '....oYYYYYWEYo......',
    '....oYYYYYEEYo......',
    '....oYYYYRYYYBB.....',
    '.....oYYYYYYYbo.....',
    '..oo..oYYYYYoo......',
    '.oHHooHYYYYYYo......',
    '.oYYYYYHHYYYYYo.....',
    '..oYYYHAAAYYYYo.....',
    '..oYYYAAAAADYYo.....',
    '...oYYDDDDDYYo......',
    '....ooYYYYYoo.......',
    '.....ooooooo........',
    '....................',
    '....................',
    '....................',
  ];
  const base = paintPixelGrid(
    grid,
    {
      o: '#5C2E0E',
      H: '#FEF9C3',
      Y: '#FDE047',
      A: '#FBBF24',
      D: '#D97706',
      W: '#FFFFFF',
      E: '#1E293B',
      R: '#FDA4AF',
      B: '#F97316',
      b: '#EA580C',
    },
    2
  );
  const ctx = base.getContext('2d')!;
  const legColors = { outline: '#5C2E0E', leg: '#EA580C', foot: '#F97316' };
  if (walkFrame === 0) {
    stampChickenFoot(ctx, 6, 15, 0, false, legColors, 2);
    stampChickenFoot(ctx, 10, 15, 0, false, legColors, 2);
  } else if (walkFrame === 1) {
    stampChickenFoot(ctx, 6, 15, -1, true, legColors, 2);
    stampChickenFoot(ctx, 10, 15, 0, false, legColors, 2);
  } else {
    stampChickenFoot(ctx, 6, 15, 0, false, legColors, 2);
    stampChickenFoot(ctx, 10, 15, 1, true, legColors, 2);
  }
  return addSoftGroundShadow(base, 19, 35, 11, 3);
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
// 3. PIXEL HD FARM STATIONS (Shingled Egg Nests, Oak-Trim Butcher Chest,
//    Creamery Milk Cooler, Woven Lakeside Feather Basket)
// =========================================================================

const stationCache = new Map<string, HTMLCanvasElement>();

function pxBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  outline = '#3A1E0F'
) {
  ctx.fillStyle = outline;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x + 2, y + 2, Math.max(0, w - 4), Math.max(0, h - 4));
}

function buildPixelEggNest(eggCount: number): HTMLCanvasElement {
  // Exact footprint 84 x 66 — Warm terracotta-shingled timber nesting coop hutch
  const c = createCanvas(84, 66);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 1. Sturdy oak legs
  pxBox(ctx, 8, 52, 10, 12, '#8D5524', '#3A1E0F');
  pxBox(ctx, 66, 52, 10, 12, '#8D5524', '#3A1E0F');
  ctx.fillStyle = '#B87A42';
  ctx.fillRect(10, 54, 4, 8);
  ctx.fillRect(68, 54, 4, 8);

  // 2. Main honey-oak nesting trough body
  pxBox(ctx, 6, 18, 72, 38, '#A66A36', '#3A1E0F');
  // Recessed dark warm coop cavity
  pxBox(ctx, 12, 20, 60, 22, '#4A2613', '#3A1E0F');
  ctx.fillStyle = '#5D321B';
  ctx.fillRect(14, 22, 56, 8);

  // Front oak wooden planks & grain seams
  ctx.fillStyle = '#C4864D';
  ctx.fillRect(10, 40, 64, 5);
  ctx.fillStyle = '#D99E64';
  ctx.fillRect(10, 40, 64, 2);
  ctx.fillStyle = '#7C4920';
  ctx.fillRect(8, 45, 68, 2);
  ctx.fillStyle = '#B4763E';
  ctx.fillRect(10, 47, 64, 7);
  // Corner timber posts with brass nails
  pxBox(ctx, 6, 18, 8, 38, '#915726', '#3A1E0F');
  pxBox(ctx, 70, 18, 8, 38, '#915726', '#3A1E0F');
  ctx.fillStyle = '#F3C76B';
  ctx.fillRect(9, 42, 2, 2);
  ctx.fillRect(9, 50, 2, 2);
  ctx.fillRect(73, 42, 2, 2);
  ctx.fillRect(73, 50, 2, 2);

  // Small decorative wooden egg crest plaque on front plank
  pxBox(ctx, 35, 42, 14, 11, '#E6C288', '#3A1E0F');
  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(40, 44, 4, 7);
  ctx.fillRect(39, 46, 6, 4);

  // 3. Shingled terracotta roof eaves (matching Nhà Bếp roof tiles!)
  ctx.fillStyle = '#3A1E0F';
  ctx.fillRect(6, 4, 72, 16);
  ctx.fillRect(2, 10, 80, 10);
  // Sloped tile rows
  for (let tx = 4; tx < 76; tx += 9) {
    ctx.fillStyle = '#C9543B';
    ctx.fillRect(tx, 6, 7, 11);
    ctx.fillStyle = '#E67A5C';
    ctx.fillRect(tx, 6, 7, 3);
    ctx.fillStyle = '#923422';
    ctx.fillRect(tx, 15, 7, 3);
    // Scalloped tile ridge notch
    ctx.fillStyle = '#3A1E0F';
    ctx.fillRect(tx + 7, 6, 2, 13);
  }
  // Timber ridge beam along roof top
  pxBox(ctx, 10, 2, 64, 5, '#D49556', '#3A1E0F');

  // 4. Lush woven golden straw nest bed inside cavity
  const strawCols = ['#CA8A04', '#EAB308', '#FACC15', '#FEF08A'];
  for (let sx = 14; sx < 68; sx += 2) {
    const hVar = ((sx * 7) % 5) + 8;
    ctx.fillStyle = strawCols[(sx >> 1) % strawCols.length];
    ctx.fillRect(sx, 40 - hVar, 2, hVar);
  }
  ctx.fillStyle = '#EAB308';
  ctx.fillRect(14, 34, 56, 6);
  ctx.fillStyle = '#FEF08A';
  for (const wx of [18, 26, 36, 48, 58, 63]) {
    ctx.fillRect(wx, 33, 4, 2);
  }

  // 5. Crisp Pixel HD speckled eggs nestled in straw
  if (eggCount > 0) {
    const eggSprite = paintPixelGrid(
      [
        '..ooo..',
        '.oWWCo.',
        'oWWWCYo',
        'oWCYYYo',
        '.oYYYo.',
        '..ooo..',
      ],
      {
        o: '#5C3A16',
        W: '#FFFFFF',
        C: '#FEF3C7',
        Y: '#FDE68A',
      },
      2
    );
    const positions = [
      [16, 25],
      [35, 24],
      [53, 25],
      [25, 28],
      [44, 28],
    ];
    const n = Math.min(positions.length, eggCount);
    for (let i = 0; i < n; i++) {
      ctx.drawImage(eggSprite, positions[i][0], positions[i][1]);
    }
  }

  return addSoftGroundShadow(c, 42, 62, 35, 4, 2);
}

function buildPixelMeatFreezer(): HTMLCanvasElement {
  // Exact footprint 120 x 96 — Rustic oak-framed butcher's frosted cold chest
  const c = createCanvas(120, 96);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 1. Sturdy dark iron & oak feet
  pxBox(ctx, 12, 82, 12, 10, '#6B4222', '#261710');
  pxBox(ctx, 96, 82, 12, 10, '#6B4222', '#261710');
  ctx.fillStyle = '#475569';
  ctx.fillRect(14, 88, 8, 2);
  ctx.fillRect(98, 88, 8, 2);

  // 2. Main insulated cream-enamel chest body
  pxBox(ctx, 8, 24, 104, 60, '#E6EEF4', '#261710');
  // Soft cool enamel bevel shading
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(12, 27, 96, 6);
  ctx.fillStyle = '#CBD9E6';
  ctx.fillRect(12, 74, 96, 8);
  ctx.fillRect(100, 27, 8, 54);

  // Warm honey-oak side pillars & lower plinth (ties into Warehouse & Kitchen wood!)
  pxBox(ctx, 6, 24, 10, 60, '#9E6434', '#261710');
  pxBox(ctx, 104, 24, 10, 60, '#9E6434', '#261710');
  pxBox(ctx, 6, 76, 108, 8, '#8B5428', '#261710');
  ctx.fillStyle = '#C4864E';
  ctx.fillRect(8, 27, 4, 48);
  ctx.fillRect(106, 27, 4, 48);
  ctx.fillRect(8, 78, 104, 2);

  // 3. Thick insulated hinged cold lid
  pxBox(ctx, 4, 6, 112, 22, '#BFDDEC', '#261710');
  ctx.fillStyle = '#EDF7FC';
  ctx.fillRect(8, 8, 104, 7);
  ctx.fillStyle = '#7EB6D4';
  ctx.fillRect(8, 21, 104, 5);
  // Subtle frost glints on top edge
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(14, 9, 26, 2);
  ctx.fillRect(72, 9, 18, 2);

  // Dark iron strap hinges across lid seam
  for (const hx of [24, 88]) {
    pxBox(ctx, hx, 16, 8, 14, '#475569', '#1E293B');
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(hx + 2, 18, 4, 2);
    ctx.fillRect(hx + 2, 26, 4, 2);
  }

  // Polished brass center handle clasp
  pxBox(ctx, 46, 24, 28, 11, '#D99B38', '#3A1E0F');
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(49, 26, 22, 3);
  ctx.fillStyle = '#78350F';
  ctx.fillRect(56, 30, 8, 3);

  // 4. Frosty ice-mist droplets & wood-carved butcher emblem plaque
  pxBox(ctx, 46, 44, 28, 22, '#BA7D45', '#3A1E0F');
  ctx.fillStyle = '#E5B278';
  ctx.fillRect(48, 46, 24, 2);
  // Little roast meat icon inside plaque
  ctx.fillStyle = '#3A1E0F';
  ctx.fillRect(52, 50, 14, 10);
  ctx.fillStyle = '#D95B50';
  ctx.fillRect(53, 51, 10, 8);
  ctx.fillStyle = '#FFFBEB';
  ctx.fillRect(63, 53, 4, 4);
  ctx.fillRect(56, 53, 3, 2);

  // 5. Analog round temperature dial gauge on right side
  ctx.fillStyle = '#334155';
  ctx.fillRect(82, 42, 16, 16);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(84, 44, 12, 12);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(85, 45, 5, 4);
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(90, 45, 5, 4);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(89, 49, 2, 5);
  ctx.fillRect(87, 47, 2, 2);

  // 6. Cooling vent louver grille on bottom-left
  pxBox(ctx, 20, 52, 20, 18, '#64748B', '#1E293B');
  for (let vy = 55; vy <= 65; vy += 4) {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(22, vy, 16, 2);
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(23, vy - 1, 12, 1);
  }

  return addSoftGroundShadow(c, 60, 91, 52, 5, 2);
}

function buildPixelMilkFridge(): HTMLCanvasElement {
  // Exact footprint 105 x 120 — Cozy timber-framed creamery dairy glass cooler + side crate
  const c = createCanvas(105, 120);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 1. Sturdy dark oak feet
  pxBox(ctx, 12, 105, 10, 10, '#6B4222', '#2B170C');
  pxBox(ctx, 76, 105, 10, 10, '#6B4222', '#2B170C');

  // 2. Decorative creamery topper header with sky-blue scalloped trim & milk sign
  ctx.fillStyle = '#2B170C';
  ctx.fillRect(24, 2, 50, 18);
  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(26, 4, 46, 14);
  // Tiny sky-blue milk bottle badge on topper
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(36, 7, 26, 8);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(46, 6, 6, 9);
  ctx.fillStyle = '#0284C7';
  ctx.fillRect(47, 5, 4, 2);

  // Cream-and-azure scalloped awning bar above cooler door
  pxBox(ctx, 6, 18, 86, 12, '#4BA6D4', '#2B170C');
  for (let sx = 8; sx < 88; sx += 10) {
    ctx.fillStyle = ((sx >> 1) % 2 === 0) ? '#7DD3FC' : '#F8FAFC';
    ctx.fillRect(sx, 20, 8, 8);
  }

  // 3. Warm honey-oak outer cabinet housing (ties harmoniously to Warehouse & Kitchen!)
  pxBox(ctx, 8, 28, 82, 78, '#A96D3B', '#2B170C');
  ctx.fillStyle = '#CC8E56';
  ctx.fillRect(10, 30, 78, 4);
  ctx.fillStyle = '#7C4B23';
  ctx.fillRect(10, 99, 78, 5);

  // Recessed frosted-glass showcase door frame
  pxBox(ctx, 16, 36, 66, 62, '#2B170C', '#1E293B');
  ctx.fillStyle = '#BEE3F4';
  ctx.fillRect(18, 38, 62, 58);
  // Cooler interior top sky glow & vertical glass shading
  ctx.fillStyle = '#DDF3FC';
  ctx.fillRect(20, 40, 58, 12);
  ctx.fillStyle = '#97CDE4';
  ctx.fillRect(20, 84, 58, 10);

  // 3 oak interior shelves stocked with 4 detailed glass milk bottles each
  for (const sy of [53, 71, 89]) {
    ctx.fillStyle = '#5E3417';
    ctx.fillRect(19, sy, 60, 4);
    ctx.fillStyle = '#A86E3B';
    ctx.fillRect(19, sy, 60, 2);

    for (let bi = 0; bi < 4; bi++) {
      const bx = 23 + bi * 14;
      const by = sy - 13;
      // Glass bottle outline
      ctx.fillStyle = '#1E3A5F';
      ctx.fillRect(bx + 2, by, 6, 3);
      ctx.fillRect(bx + 1, by + 3, 8, 10);
      // Creamy milk fill
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(bx + 2, by + 4, 6, 8);
      // Sky-blue foil cap & label band
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(bx + 3, by + 1, 4, 2);
      ctx.fillStyle = '#7DD3FC';
      ctx.fillRect(bx + 2, by + 7, 6, 2);
      // Bottle highlight
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(bx + 6, by + 4, 1, 7);
    }
  }

  // Crisp diagonal glass glare streak across showcase door
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  for (let d = 0; d < 24; d += 2) {
    ctx.fillRect(22 + d, 62 - d, 4, 3);
    ctx.fillRect(46 + d, 86 - d, 3, 2);
  }

  // Polished steel door handle on right stile
  pxBox(ctx, 77, 56, 6, 20, '#E2E8F0', '#1E293B');
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(79, 59, 2, 14);

  // 4. Side wooden milk crate with 2 milk bottles (right bottom corner)
  pxBox(ctx, 78, 92, 24, 21, '#BA7D45', '#2B170C');
  // 2 bottles peeking out top of crate
  for (const mx of [82, 92]) {
    ctx.fillStyle = '#1E3A5F';
    ctx.fillRect(mx, 83, 6, 10);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(mx + 1, 86, 4, 6);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(mx + 1, 84, 4, 2);
  }
  ctx.fillStyle = '#D99E64';
  ctx.fillRect(80, 94, 20, 4);
  ctx.fillStyle = '#8B5428';
  ctx.fillRect(80, 99, 20, 3);
  ctx.fillStyle = '#D99E64';
  ctx.fillRect(80, 103, 20, 6);

  return addSoftGroundShadow(c, 52, 113, 47, 5, 2);
}

function buildPixelFeatherTray(featherCount: number): HTMLCanvasElement {
  // Exact footprint 80 x 64 — Cozy woven cedar & willow lakeside feather basket
  const c = createCanvas(80, 64);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 1. Sturdy turned wooden legs
  pxBox(ctx, 10, 48, 9, 11, '#8D5524', '#3A1E0F');
  pxBox(ctx, 61, 48, 9, 11, '#8D5524', '#3A1E0F');

  // 2. Woven willow-oak basket box
  pxBox(ctx, 6, 16, 68, 35, '#B6773E', '#3A1E0F');
  // Basket weave texture on front wall
  for (let wy = 34; wy < 47; wy += 4) {
    for (let wx = 10; wx < 68; wx += 8) {
      const shift = (wy % 8 === 0) ? 0 : 4;
      ctx.fillStyle = '#D4985E';
      ctx.fillRect(wx + (shift % 4), wy, 5, 2);
      ctx.fillStyle = '#7C4920';
      ctx.fillRect(wx + 5, wy, 2, 3);
    }
  }
  // Curved oak handles on left & right ends
  pxBox(ctx, 2, 22, 6, 14, '#965B29', '#3A1E0F');
  pxBox(ctx, 72, 22, 6, 14, '#965B29', '#3A1E0F');

  // Top rim molding
  pxBox(ctx, 4, 10, 72, 9, '#C98A4E', '#3A1E0F');
  ctx.fillStyle = '#E6B278';
  ctx.fillRect(6, 12, 68, 3);

  // 3. Soft quilted lakeside sky-linen bed inside the basket
  pxBox(ctx, 11, 15, 58, 19, '#88C4DE', '#2E4C5E');
  ctx.fillStyle = '#DDF2FA';
  ctx.fillRect(14, 17, 52, 13);
  ctx.fillStyle = '#B5DFEE';
  for (let qx = 16; qx < 64; qx += 8) {
    ctx.fillRect(qx, 19, 2, 2);
    ctx.fillRect(qx + 4, 24, 2, 2);
  }

  // Cute duck-feather emblem badge on front weave
  pxBox(ctx, 33, 37, 14, 10, '#E6C288', '#3A1E0F');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(37, 39, 6, 5);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(38, 41, 4, 2);

  // 4. Curved Pixel HD duck feathers tucked inside when stockCount > 0
  if (featherCount > 0) {
    const featherSprite = paintPixelGrid(
      [
        '...ooo.',
        '..oWWWo',
        '.oWWCKo',
        'oWWCo..',
        'oCKo...',
        'oRo....',
      ],
      {
        o: '#2E4C5E',
        W: '#FFFFFF',
        C: '#E0F2FE',
        K: '#93D5EE',
        R: '#CBD5E1',
      },
      2
    );
    const positions = [
      [15, 17],
      [30, 15],
      [46, 17],
      [23, 21],
      [39, 21],
    ];
    const n = Math.min(positions.length, featherCount);
    for (let i = 0; i < n; i++) {
      ctx.drawImage(featherSprite, positions[i][0], positions[i][1]);
    }
  }

  return addSoftGroundShadow(c, 40, 59, 33, 4, 2);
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
