import { FurnitureItemId } from '../types/avatar';

const OUTLINE = '#3B2414';

class FurniturePixelSurface {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.canvas = document.createElement('canvas');
    this.canvas.width = w;
    this.canvas.height = h;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    ctx.imageSmoothingEnabled = false;
    this.ctx = ctx;
  }

  px(x: number, y: number, color: string) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
    this.ctx.fillStyle = color;
    this.ctx.fillRect(ix, iy, 1, 1);
  }

  rect(x: number, y: number, w: number, h: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(
      Math.round(x),
      Math.round(y),
      Math.round(w),
      Math.round(h)
    );
  }
}

function drawWallClockSprite(): HTMLCanvasElement {
  const s = new FurniturePixelSurface(24, 24);
  const cx = 11.5;
  const cy = 11.5;

  for (let y = 0; y < 24; y++) {
    for (let x = 0; x < 24; x++) {
      const d = Math.hypot(x - cx, y - (cy + 1.5));
      if (d <= 10.2) s.px(x, y, 'rgba(60,40,20,0.18)');
    }
  }

  for (let y = 0; y < 24; y++) {
    for (let x = 0; x < 24; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= 10.2 && d > 9.1) {
        s.px(x, y, OUTLINE);
      } else if (d <= 9.1 && d > 6.8) {
        s.px(x, y, y < cy ? '#9C6B43' : '#7A4E2D');
      } else if (d <= 6.8 && d > 6.0) {
        s.px(x, y, '#CBBBA4');
      } else if (d <= 6.0) {
        s.px(x, y, '#FFFDF6');
      }
    }
  }

  s.rect(10, 0, 4, 2, '#92400E');
  s.rect(11, 1, 2, 1, '#FACC15');

  s.rect(11, 6, 2, 2, '#475569');
  s.rect(11, 16, 2, 2, '#475569');
  s.rect(6, 11, 2, 2, '#475569');
  s.rect(16, 11, 2, 2, '#475569');

  s.rect(11, 8, 1, 4, '#1E293B');
  s.rect(12, 11, 4, 1, '#DC2626');
  s.rect(11, 11, 2, 2, '#D97706');

  return s.canvas;
}

function drawWoodenChairSprite(): HTMLCanvasElement {
  // Larger backless wooden stool/chair (Ghế gỗ không tựa), 32x28 px
  const s = new FurniturePixelSurface(32, 28);

  // Floor shadow
  s.rect(4, 25, 24, 2, 'rgba(30,20,10,0.22)');

  // Back legs
  s.rect(5, 13, 4, 11, OUTLINE);
  s.rect(6, 14, 2, 9, '#7C4D2B');
  s.rect(23, 13, 4, 11, OUTLINE);
  s.rect(24, 14, 2, 9, '#7C4D2B');

  // Front legs
  s.rect(4, 13, 5, 14, OUTLINE);
  s.rect(5, 14, 3, 12, '#A26D42');
  s.rect(5, 14, 1, 11, '#BD8658');

  s.rect(23, 13, 5, 14, OUTLINE);
  s.rect(24, 14, 3, 12, '#A26D42');
  s.rect(24, 14, 1, 11, '#BD8658');

  // Horizontal stretcher bar
  s.rect(8, 20, 16, 2, OUTLINE);
  s.rect(9, 20, 14, 1, '#8D5B34');

  // Seat apron
  s.rect(2, 11, 28, 4, OUTLINE);
  s.rect(3, 12, 26, 2, '#8D5B34');

  // Rounded oak seat top (30x11)
  s.rect(2, 1, 28, 11, OUTLINE);
  s.rect(1, 2, 30, 9, OUTLINE);
  s.rect(2, 2, 28, 9, '#D6A170');
  s.rect(2, 2, 28, 2, '#EAC096');
  s.rect(2, 6, 28, 1, '#B88253');
  s.rect(2, 10, 28, 1, '#B37B4C');

  return s.canvas;
}

function drawWoodenTableSprite(): HTMLCanvasElement {
  // Larger 2x1 solid oak table (Bàn gỗ cỡ 2x1), 76x40 px
  const s = new FurniturePixelSurface(76, 40);

  // Subtle floor shadow
  s.rect(5, 36, 66, 3, 'rgba(30,20,10,0.22)');

  // Back legs
  s.rect(6, 22, 5, 14, OUTLINE);
  s.rect(7, 23, 3, 12, '#7A4C29');
  s.rect(65, 22, 5, 14, OUTLINE);
  s.rect(66, 23, 3, 12, '#7A4C29');

  // Front legs
  s.rect(4, 21, 6, 17, OUTLINE);
  s.rect(5, 22, 4, 15, '#A26D42');
  s.rect(5, 22, 1, 14, '#BD8658');

  s.rect(66, 21, 6, 17, OUTLINE);
  s.rect(67, 22, 4, 15, '#A26D42');
  s.rect(67, 22, 1, 14, '#BD8658');

  // Front structural apron
  s.rect(2, 18, 72, 5, OUTLINE);
  s.rect(3, 19, 70, 3, '#8B5932');

  // Spacious 2x1 oak tabletop (76x19)
  s.rect(2, 0, 72, 19, OUTLINE);
  s.rect(0, 2, 76, 15, OUTLINE);
  s.rect(1, 1, 74, 17, OUTLINE);

  s.rect(2, 2, 72, 15, '#D6A170');
  s.rect(2, 2, 72, 2, '#EAC096');
  s.rect(2, 7, 72, 1, '#B98354');
  s.rect(2, 12, 72, 1, '#B98354');
  s.rect(2, 15, 72, 2, '#B37B4C');

  // Staggered wood grain joints
  s.rect(26, 2, 1, 5, '#B98354');
  s.rect(51, 8, 1, 4, '#B98354');
  s.rect(20, 13, 1, 2, '#B98354');

  return s.canvas;
}

function drawWoodenWardrobeSprite(): HTMLCanvasElement {
  // Ceiling-height wooden glass wardrobe (Tủ quần áo gỗ tủ kính trong suốt), 54x58 px
  const s = new FurniturePixelSurface(54, 58);

  // Soft floor shadow
  s.rect(3, 55, 48, 2, 'rgba(30,20,10,0.24)');

  // Outer wood cabinet frame
  s.rect(2, 0, 50, 56, OUTLINE);
  s.rect(3, 1, 48, 54, '#9B683E');

  // Top crown molding
  s.rect(1, 0, 52, 5, OUTLINE);
  s.rect(2, 1, 50, 3, '#B88050');
  s.rect(2, 1, 50, 1, '#D39C6D');

  // Bottom plinth & short corner feet
  s.rect(3, 51, 48, 4, '#7E512E');
  s.rect(5, 55, 5, 2, OUTLINE);
  s.rect(44, 55, 5, 2, OUTLINE);

  // Dark warm interior recess behind glass doors (left & right bays)
  s.rect(6, 7, 19, 43, OUTLINE);
  s.rect(29, 7, 19, 43, OUTLINE);
  s.rect(7, 8, 17, 41, '#5B3B24');
  s.rect(30, 8, 17, 41, '#5B3B24');

  // Hanging rod across both bays
  s.rect(7, 11, 17, 2, '#CBD5E1');
  s.rect(30, 11, 17, 2, '#CBD5E1');

  // Left bay hanging clothes (sky sweater + cream shirt)
  // Hangers
  s.rect(10, 13, 3, 1, '#94A3B8');
  s.rect(18, 13, 3, 1, '#94A3B8');
  // Sky blue jacket
  s.rect(8, 14, 7, 17, '#38BDF8');
  s.rect(11, 14, 1, 17, '#0284C7');
  s.rect(9, 14, 5, 2, '#BAE6FD');
  // Cream hoodie/coat
  s.rect(16, 14, 7, 20, '#F5EFE6');
  s.rect(19, 14, 1, 20, '#CBD5E1');
  s.rect(17, 14, 5, 2, '#FFFFFF');

  // Right bay hanging clothes (coral coat + mustard knit + folded box at base)
  s.rect(33, 13, 3, 1, '#94A3B8');
  s.rect(40, 13, 3, 1, '#94A3B8');
  // Rose/terracotta dress/coat
  s.rect(31, 14, 7, 23, '#E11D48');
  s.rect(31, 28, 7, 9, '#BE123C');
  // Warm amber sweater
  s.rect(39, 14, 7, 16, '#F59E0B');
  s.rect(40, 14, 5, 2, '#FDE68A');

  // Bottom shelf & folded clothes inside
  s.rect(7, 41, 17, 2, '#8D5B34');
  s.rect(9, 37, 11, 4, '#64748B');
  s.rect(30, 41, 17, 2, '#8D5B34');
  s.rect(33, 38, 12, 3, '#E2E8F0');

  // Transparent glass overlay tint + diagonal sheen streaks
  s.rect(7, 8, 17, 41, 'rgba(186, 230, 253, 0.22)');
  s.rect(30, 8, 17, 41, 'rgba(186, 230, 253, 0.22)');
  for (let i = 0; i < 8; i++) {
    s.px(9 + i, 18 - i, 'rgba(255, 255, 255, 0.55)');
    s.px(10 + i, 18 - i, 'rgba(255, 255, 255, 0.35)');
    s.px(32 + i, 24 - i, 'rgba(255, 255, 255, 0.55)');
    s.px(33 + i, 24 - i, 'rgba(255, 255, 255, 0.35)');
  }
  for (let i = 0; i < 6; i++) {
    s.px(15 + i, 37 - i, 'rgba(255, 255, 255, 0.45)');
    s.px(38 + i, 40 - i, 'rgba(255, 255, 255, 0.45)');
  }

  // Door wood stiles & brass knobs
  s.rect(25, 6, 4, 45, '#9B683E');
  s.rect(26, 6, 2, 45, '#7E512E');
  s.rect(23, 27, 2, 4, '#FACC15');
  s.rect(29, 27, 2, 4, '#FACC15');

  return s.canvas;
}

function drawSmallBookshelfSprite(): HTMLCanvasElement {
  // Half-wall-height 3x1 wooden bookshelf (Kệ sách nhỏ 3x1), 96x32 px
  // Flat wide top accepts 1x1, 2x1, 3x1 stacked decor
  const s = new FurniturePixelSurface(96, 32);

  // Floor shadow
  s.rect(3, 29, 90, 2, 'rgba(30,20,10,0.22)');

  // Body frame
  s.rect(2, 2, 92, 27, OUTLINE);
  s.rect(3, 3, 90, 25, '#8E5C35');

  // Wide flat top plank (surface for stacking!)
  s.rect(1, 0, 94, 11, OUTLINE);
  s.rect(2, 1, 92, 9, '#D6A170');
  s.rect(2, 1, 92, 2, '#EAC096');
  s.rect(2, 5, 92, 1, '#B88253');
  s.rect(2, 9, 92, 1, '#B37B4C');

  // 3 wide open shelf cubbies beneath top plank
  const cubbies = [
    { x: 5, w: 27 },
    { x: 35, w: 26 },
    { x: 64, w: 27 },
  ];
  const bookPalette = [
    '#E11D48',
    '#0284C7',
    '#059669',
    '#D97706',
    '#7C3AED',
    '#64748B',
    '#0F766E',
  ];

  cubbies.forEach((cb, idx) => {
    s.rect(cb.x, 12, cb.w, 13, OUTLINE);
    s.rect(cb.x + 1, 13, cb.w - 2, 11, '#583822');

    // Fill cubby neatly with pixel books
    let bx = cb.x + 2;
    let bi = idx * 3;
    while (bx + 3 <= cb.x + cb.w - 2) {
      if (idx === 1 && bx > cb.x + 15) break; // Leave tiny cozy breathing space
      const bw = bi % 3 === 0 ? 4 : 3;
      const bh = 8 + (bi % 3);
      const by = 24 - bh;
      const color = bookPalette[bi % bookPalette.length];
      s.rect(bx, by, bw, bh, color);
      s.rect(bx, by + 2, bw, 1, 'rgba(255,255,255,0.4)');
      bx += bw + 1;
      bi++;
    }
  });

  // Feet
  s.rect(4, 29, 5, 2, OUTLINE);
  s.rect(87, 29, 5, 2, OUTLINE);

  return s.canvas;
}

function drawFruitPlateSprite(): HTMLCanvasElement {
  // Stackable 1x1 fruit plate (Đĩa trái cây), 22x16 px
  const s = new FurniturePixelSurface(22, 16);

  // Subtle shadow under plate
  s.rect(3, 13, 16, 2, 'rgba(30,20,10,0.2)');

  // White ceramic oval plate
  s.rect(2, 8, 18, 6, OUTLINE);
  s.rect(1, 9, 20, 4, OUTLINE);
  s.rect(3, 9, 16, 4, '#F8FAFC');
  s.rect(4, 12, 14, 1, '#CBD5E1');

  // Red apple (left)
  s.rect(4, 5, 6, 5, OUTLINE);
  s.rect(5, 6, 4, 3, '#EF4444');
  s.px(6, 6, '#FCA5A5');
  s.px(7, 4, '#16A34A');

  // Sunny orange (center)
  s.rect(9, 4, 6, 6, OUTLINE);
  s.rect(10, 5, 4, 4, '#F97316');
  s.px(11, 5, '#FDBA74');

  // Purple grapes & yellow banana (right)
  s.rect(13, 6, 5, 4, OUTLINE);
  s.rect(14, 7, 3, 2, '#9333EA');
  s.px(15, 7, '#C084FC');
  s.rect(7, 8, 6, 2, '#FACC15');
  s.px(13, 7, '#FACC15');

  return s.canvas;
}

function drawSmallVaseSprite(): HTMLCanvasElement {
  // Stackable 1x1 small flower vase (Bình hoa nhỏ), 16x20 px
  const s = new FurniturePixelSurface(16, 20);

  s.rect(4, 17, 8, 2, 'rgba(30,20,10,0.18)');

  // Ceramic celadon vase body
  s.rect(5, 10, 6, 8, OUTLINE);
  s.rect(4, 12, 8, 5, OUTLINE);
  s.rect(5, 12, 6, 5, '#99D5C9');
  s.rect(6, 11, 4, 6, '#B8E5DC');
  s.px(6, 13, '#FFFFFF');
  // Vase neck rim
  s.rect(5, 9, 6, 2, OUTLINE);
  s.rect(6, 9, 4, 1, '#D1F0EA');

  // Green stems & leaves
  s.rect(7, 4, 2, 5, '#15803D');
  s.rect(4, 6, 3, 2, '#22C55E');
  s.rect(9, 6, 3, 2, '#22C55E');

  // Pastel pink & cream blossoms
  s.rect(5, 1, 5, 5, '#F472B6');
  s.px(7, 3, '#FDE047');
  s.rect(2, 3, 3, 3, '#FBCFE8');
  s.px(3, 4, '#FACC15');
  s.rect(10, 3, 3, 3, '#FFFDF7');
  s.px(11, 4, '#FACC15');

  return s.canvas;
}

function drawTeaSetSprite(): HTMLCanvasElement {
  // Stackable 2x1 white porcelain tea set (Bộ ấm trà sứ trắng), 30x18 px
  const s = new FurniturePixelSurface(30, 18);

  s.rect(2, 15, 26, 2, 'rgba(30,20,10,0.2)');

  // Bamboo serving tray
  s.rect(2, 11, 26, 5, OUTLINE);
  s.rect(3, 12, 24, 3, '#D6A170');
  s.rect(3, 12, 24, 1, '#EAC096');

  // White porcelain teapot (left-center)
  s.rect(7, 4, 9, 8, OUTLINE);
  s.rect(6, 6, 11, 5, OUTLINE);
  // Spout & handle
  s.rect(4, 6, 2, 3, OUTLINE);
  s.px(5, 7, '#FFFFFF');
  s.rect(16, 6, 3, 4, OUTLINE);
  s.px(17, 7, '#F1F5F9');
  // Teapot fill
  s.rect(7, 6, 9, 5, '#FFFFFF');
  s.rect(8, 5, 7, 1, '#F8FAFC');
  s.rect(8, 9, 7, 2, '#E2E8F0');
  // Lid & knob
  s.rect(9, 3, 5, 2, OUTLINE);
  s.rect(10, 4, 3, 1, '#FFFFFF');
  s.px(11, 2, '#94A3B8');

  // Two tiny white teacups with amber tea
  for (const cx of [20, 24]) {
    s.rect(cx, 8, 4, 4, OUTLINE);
    s.rect(cx + 1, 9, 2, 2, '#FFFFFF');
    s.rect(cx + 1, 9, 2, 1, '#B45309');
  }

  return s.canvas;
}

function drawFlowerPotSprite(): HTMLCanvasElement {
  // Stackable 1x1 terracotta flower pot (Chậu hoa), 20x24 px
  const s = new FurniturePixelSurface(20, 24);

  s.rect(4, 21, 12, 2, 'rgba(30,20,10,0.2)');

  // Terracotta pot
  s.rect(5, 13, 10, 9, OUTLINE);
  s.rect(4, 12, 12, 3, OUTLINE);
  s.rect(5, 13, 10, 2, '#D97757');
  s.rect(6, 15, 8, 6, '#C26344');
  s.rect(6, 15, 2, 6, '#DF896B');

  // Soil & foliage
  s.rect(5, 11, 10, 2, '#5C3A21');
  s.rect(4, 7, 12, 5, '#15803D');
  s.rect(6, 5, 8, 5, '#22C55E');
  s.rect(3, 8, 3, 3, '#22C55E');
  s.rect(14, 8, 3, 3, '#22C55E');

  // Cheerful pixel blossoms
  s.rect(5, 2, 4, 4, '#FDE047');
  s.px(6, 3, '#F97316');
  s.rect(11, 3, 4, 4, '#F472B6');
  s.px(12, 4, '#FFFDF7');
  s.rect(8, 6, 3, 3, '#FFFFFF');
  s.px(9, 7, '#FACC15');

  return s.canvas;
}

function drawDecorSet3x1Sprite(): HTMLCanvasElement {
  // 3x1 decor set (Khay sách & cây 3x1) specifically matching 3x1 bookshelf top, 72x18 px
  const s = new FurniturePixelSurface(72, 18);

  s.rect(2, 15, 68, 2, 'rgba(30,20,10,0.18)');

  // Long oak display tray base
  s.rect(2, 12, 68, 4, OUTLINE);
  s.rect(3, 13, 66, 2, '#D6A170');

  // Left: stacked horizontal & upright books
  s.rect(5, 8, 18, 4, OUTLINE);
  s.rect(6, 9, 16, 2, '#0284C7');
  s.rect(7, 4, 14, 4, OUTLINE);
  s.rect(8, 5, 12, 2, '#F59E0B');

  // Center: warm candle & ceramic tray
  s.rect(31, 6, 8, 6, OUTLINE);
  s.rect(32, 7, 6, 4, '#FFFDF7');
  s.rect(34, 3, 2, 3, '#FACC15');
  s.px(34, 2, '#FEF08A');

  // Right: twin mini succulents in cream pots
  for (const px of [49, 59]) {
    s.rect(px, 7, 7, 5, OUTLINE);
    s.rect(px + 1, 8, 5, 3, '#F8FAFC');
    s.rect(px + 1, 3, 5, 4, '#16A34A');
    s.rect(px + 2, 2, 3, 3, '#4ADE80');
  }

  return s.canvas;
}

function drawPaintBucketSprite(itemId: FurnitureItemId): HTMLCanvasElement {
  const s = new FurniturePixelSurface(20, 22);

  s.rect(3, 19, 14, 2, 'rgba(30,20,10,0.22)');

  s.rect(5, 1, 10, 1, '#475569');
  s.rect(4, 2, 1, 5, '#475569');
  s.rect(15, 2, 1, 5, '#475569');

  s.rect(3, 5, 14, 15, '#1E293B');
  s.rect(4, 6, 12, 13, '#E2E8F0');
  s.rect(13, 6, 3, 13, '#CBD5E1');

  s.rect(3, 5, 14, 3, '#1E293B');
  s.rect(4, 6, 12, 1, '#F8FAFC');

  const styleMap: Record<
    string,
    { drip: string; shade: string; badgeBg: string; accent: string }
  > = {
    paint_floor_vn_tile: {
      drip: '#94B8AE',
      shade: '#B7D1C9',
      badgeBg: '#F3EFE4',
      accent: '#C9A875',
    },
    paint_floor_jp_tatami: {
      drip: '#CFD7B9',
      shade: '#B9C3A0',
      badgeBg: '#D8DFC2',
      accent: '#6E7F6B',
    },
    paint_floor_eu_herringbone: {
      drip: '#DFCBB2',
      shade: '#CBB192',
      badgeBg: '#EADBC8',
      accent: '#A98765',
    },
    paint_floor_med_terracotta: {
      drip: '#DEC1A8',
      shade: '#CA9E7C',
      badgeBg: '#EDE2D3',
      accent: '#C78A68',
    },
    paint_floor_nordic_cream: {
      drip: '#EBE6DC',
      shade: '#D8D1C4',
      badgeBg: '#F7F4EE',
      accent: '#B5ADA0',
    },
    paint_wall_daisy: {
      drip: '#FFFDF7',
      shade: '#E8EEE2',
      badgeBg: '#D1FAE5',
      accent: '#FACC15',
    },
    paint_wall_nordic_sage: {
      drip: '#D8E6DA',
      shade: '#BDD2C0',
      badgeBg: '#E4ECE5',
      accent: '#648870',
    },
    paint_wall_jp_shoji: {
      drip: '#F5F0E2',
      shade: '#DFD6C0',
      badgeBg: '#FAF6EB',
      accent: '#B6895B',
    },
    paint_wall_eu_wainscot: {
      drip: '#DCE7F3',
      shade: '#C3D3E5',
      badgeBg: '#EDF3F9',
      accent: '#7D95B3',
    },
    paint_wall_med_lime: {
      drip: '#F6EDE0',
      shade: '#E4D5C0',
      badgeBg: '#FAF4EB',
      accent: '#8EB5C2',
    },
  };

  const st = styleMap[itemId] ?? styleMap.paint_floor_vn_tile;
  s.rect(5, 6, 9, 3, st.drip);
  s.rect(6, 9, 2, 3, st.drip);
  s.rect(10, 9, 2, 2, st.shade);

  s.rect(6, 12, 8, 6, st.badgeBg);
  if (itemId === 'paint_wall_daisy') {
    s.px(10, 13, '#FFFFFF');
    s.px(10, 16, '#FFFFFF');
    s.px(8, 15, '#FFFFFF');
    s.px(11, 15, '#FFFFFF');
    s.px(9, 14, '#FFFFFF');
    s.px(10, 14, st.accent);
    s.px(9, 15, st.accent);
  } else if (itemId === 'paint_wall_jp_shoji') {
    s.rect(9, 12, 2, 6, st.accent);
    s.rect(6, 14, 8, 1, st.accent);
  } else {
    s.rect(8, 13, 4, 4, st.accent);
    s.rect(9, 14, 2, 2, st.badgeBg);
  }

  return s.canvas;
}

const spriteCache = new Map<FurnitureItemId, HTMLCanvasElement>();
const thumbCache = new Map<FurnitureItemId, string>();

export function getFurnitureSprite(id: FurnitureItemId): HTMLCanvasElement {
  const cached = spriteCache.get(id);
  if (cached) return cached;

  let canvas: HTMLCanvasElement;
  switch (id) {
    case 'clock_wall':
      canvas = drawWallClockSprite();
      break;
    case 'wooden_chair':
      canvas = drawWoodenChairSprite();
      break;
    case 'wooden_table':
      canvas = drawWoodenTableSprite();
      break;
    case 'wooden_wardrobe':
      canvas = drawWoodenWardrobeSprite();
      break;
    case 'small_bookshelf':
      canvas = drawSmallBookshelfSprite();
      break;
    case 'fruit_plate':
      canvas = drawFruitPlateSprite();
      break;
    case 'small_vase':
      canvas = drawSmallVaseSprite();
      break;
    case 'tea_set':
      canvas = drawTeaSetSprite();
      break;
    case 'flower_pot':
      canvas = drawFlowerPotSprite();
      break;
    case 'decor_set_3x1':
      canvas = drawDecorSet3x1Sprite();
      break;
    default:
      canvas = drawPaintBucketSprite(id);
      break;
  }
  spriteCache.set(id, canvas);
  return canvas;
}

export function renderFurnitureThumbDataUrl(id: FurnitureItemId): string {
  const cached = thumbCache.get(id);
  if (cached) return cached;

  const sprite = getFurnitureSprite(id);
  const maxDim = Math.max(sprite.width, sprite.height);
  const scale = maxDim >= 70 ? 1 : maxDim >= 44 ? 2 : 3;
  const c = document.createElement('canvas');
  c.width = sprite.width * scale;
  c.height = sprite.height * scale;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprite, 0, 0, c.width, c.height);
  }
  const url = c.toDataURL('image/png');
  thumbCache.set(id, url);
  return url;
}
