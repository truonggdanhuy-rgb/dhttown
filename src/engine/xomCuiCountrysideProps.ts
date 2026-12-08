// Authentic Vietnamese countryside pixel-art props for Xóm Củi:
// Giá treo cá khô, Dây phơi quần áo, Cây rơm vàng, Đống củi khô, Lu nước mưa,
// Nong phơi thóc/ớt, Xe đạp Phượng Hoàng, Bụi hoa dâm bụt & Khóm lau sậy ven sông.

function createCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function outlineRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  outline = '#3B2214'
) {
  ctx.fillStyle = outline;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x + 1, y + 1, Math.max(0, w - 2), Math.max(0, h - 2));
}

function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  rx: number,
  ry: number
) {
  ctx.save();
  ctx.fillStyle = 'rgba(26, 44, 22, 0.24)';
  ctx.beginPath();
  ctx.ellipse(cx, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * 1. GIÁ TREO CÁ KHÔ ("Giàn phơi cá ven sông / trước nhà") — 122 x 92
 * Forked bamboo A-frame posts, two crossbars, split sun-dried fish hanging in rows,
 * plus a tilted woven bamboo tray ("mẹt cá") & fish basket underneath.
 */
export function buildFishDryingRackProp(variant: 'river' | 'yard' = 'river'): HTMLCanvasElement {
  const w = 122;
  const h = 92;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  drawGroundShadow(ctx, w / 2, h - 8, 52, 7);

  // Back angled support legs of the bamboo A-frame
  for (const lx of [16, w - 22]) {
    ctx.fillStyle = '#4B3219';
    ctx.fillRect(lx + 4, 18, 5, h - 26);
    ctx.fillStyle = '#9D7B43';
    ctx.fillRect(lx + 5, 19, 3, h - 28);
  }

  // Front upright bamboo posts with node rings
  for (const lx of [14, w - 20]) {
    outlineRect(ctx, lx, 14, 7, h - 22, '#C7A25E', '#4A3117');
    ctx.fillStyle = '#E0BF7B';
    ctx.fillRect(lx + 1, 15, 2, h - 24);
    // Bamboo joints
    ctx.fillStyle = '#6E4B23';
    ctx.fillRect(lx, 32, 7, 2);
    ctx.fillRect(lx, 54, 7, 2);
    ctx.fillRect(lx, 72, 7, 2);
  }

  // Upper & lower horizontal bamboo drying poles
  outlineRect(ctx, 8, 22, w - 16, 6, '#C9A460', '#4A3117');
  ctx.fillStyle = '#E3C582';
  ctx.fillRect(9, 23, w - 18, 2);

  outlineRect(ctx, 10, 48, w - 20, 5, '#B89352', '#4A3117');
  ctx.fillStyle = '#D5B26E';
  ctx.fillRect(11, 49, w - 22, 2);

  // Twine loops + sun-dried split fish hanging along top bar ("cá khô")
  const topFishXs = [26, 40, 54, 68, 82, 95];
  topFishXs.forEach((fx, idx) => {
    // Twine string
    ctx.fillStyle = '#523B24';
    ctx.fillRect(fx, 27, 1, 4);
    // Split butterfly-dried fish silhouette (golden-amber dried flesh + silver skin edge)
    const fishLen = idx % 2 === 0 ? 15 : 13;
    ctx.fillStyle = '#3D2212';
    ctx.fillRect(fx - 4, 31, 9, fishLen);
    ctx.fillRect(fx - 2, 30, 5, fishLen + 2);
    // Tail fin
    ctx.fillRect(fx - 3, 30 + fishLen, 7, 3);
    // Dried fish body fill
    ctx.fillStyle = idx % 3 === 0 ? '#D89652' : '#C88446';
    ctx.fillRect(fx - 3, 32, 7, fishLen - 2);
    // Backbone spine highlight & butterflied ribs
    ctx.fillStyle = '#F2D29B';
    ctx.fillRect(fx, 32, 1, fishLen - 2);
    ctx.fillStyle = '#9D5B2C';
    ctx.fillRect(fx - 2, 35, 2, 1);
    ctx.fillRect(fx + 1, 35, 2, 1);
    ctx.fillRect(fx - 2, 39, 2, 1);
    ctx.fillRect(fx + 1, 39, 2, 1);
    // Tail fill
    ctx.fillStyle = '#B8763C';
    ctx.fillRect(fx - 2, 31 + fishLen, 5, 2);
  });

  // Lower pole: smaller dried fish + woven bamboo drying basket/tray
  const lowFishXs = [28, 43, 58];
  lowFishXs.forEach((fx) => {
    ctx.fillStyle = '#523B24';
    ctx.fillRect(fx, 52, 1, 3);
    ctx.fillStyle = '#3D2212';
    ctx.fillRect(fx - 3, 55, 7, 12);
    ctx.fillStyle = '#CE8F52';
    ctx.fillRect(fx - 2, 56, 5, 10);
    ctx.fillStyle = '#EFE0C4';
    ctx.fillRect(fx, 57, 1, 8);
  });

  // Round flat bamboo tray ("mẹt phơi cá") resting on lower rack right side
  ctx.fillStyle = '#523318';
  ctx.beginPath();
  ctx.ellipse(86, 59, 17, 9, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#CFA562';
  ctx.beginPath();
  ctx.ellipse(86, 59, 15, 7, -0.1, 0, Math.PI * 2);
  ctx.fill();
  // Tiny silver-dried fish laid flat on tray
  for (const [dx, dy] of [
    [-7, -2],
    [1, -3],
    [-4, 2],
    [5, 1],
  ]) {
    ctx.fillStyle = '#6C7D87';
    ctx.fillRect(86 + dx, 59 + dy, 7, 3);
    ctx.fillStyle = '#CBD6DC';
    ctx.fillRect(86 + dx + 1, 59 + dy + 1, 5, 1);
  }

  // Ground woven bamboo fish basket ("thúng cá") & wooden bucket below
  if (variant === 'river') {
    outlineRect(ctx, 22, h - 22, 22, 14, '#BA8E4B', '#4A3117');
    ctx.fillStyle = '#8F642B';
    ctx.fillRect(24, h - 18, 18, 2);
    ctx.fillRect(24, h - 13, 18, 2);
    // Salt jar next to basket
    outlineRect(ctx, 50, h - 20, 12, 12, '#A8623B', '#422212');
    outlineRect(ctx, 52, h - 22, 8, 3, '#DFCCA8', '#422212');
  } else {
    outlineRect(ctx, 74, h - 21, 20, 13, '#BA8E4B', '#4A3117');
    ctx.fillStyle = '#8F642B';
    ctx.fillRect(76, h - 16, 16, 2);
  }

  return c;
}

/**
 * 2. DÂY PHƠI QUẦN ÁO NÔNG THÔN ("Sào phơi đồ") — 114 x 86
 * Bamboo poles with sagging rope, wooden clothespins, pastel áo bà ba,
 * checkered khăn rằn scarf, indigo trousers & bamboo laundry basket below.
 */
export function buildClotheslineProp(): HTMLCanvasElement {
  const w = 114;
  const h = 86;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  drawGroundShadow(ctx, w / 2, h - 7, 46, 6);

  // Left & right rustic bamboo forked poles
  for (const px of [10, w - 16]) {
    outlineRect(ctx, px, 10, 6, h - 16, '#BF9A56', '#4A3117');
    ctx.fillStyle = '#DEC07C';
    ctx.fillRect(px + 1, 11, 2, h - 18);
    // Support peg
    ctx.fillStyle = '#6E4B23';
    ctx.fillRect(px, 28, 6, 2);
    ctx.fillRect(px, 52, 6, 2);
  }

  // Gently sagging rope line
  for (let rx = 15; rx <= w - 16; rx++) {
    const t = (rx - 15) / (w - 31);
    const sag = Math.round(Math.sin(t * Math.PI) * 5);
    ctx.fillStyle = '#4A3520';
    ctx.fillRect(rx, 17 + sag, 1, 2);
  }

  // Helper for clothespin on line
  const drawPin = (x: number, y: number) => {
    ctx.fillStyle = '#7A4E28';
    ctx.fillRect(x, y - 3, 2, 5);
  };

  // Item 1: Pastel pink Áo Bà Ba shirt
  const s1y = 19;
  drawPin(25, s1y);
  drawPin(35, s1y);
  outlineRect(ctx, 21, s1y + 1, 18, 19, '#DF8B99', '#5A2A34');
  // Sleeves
  outlineRect(ctx, 17, s1y + 2, 5, 9, '#DF8B99', '#5A2A34');
  outlineRect(ctx, 38, s1y + 2, 5, 9, '#DF8B99', '#5A2A34');
  ctx.fillStyle = '#F2B8C2';
  ctx.fillRect(24, s1y + 3, 10, 4);
  ctx.fillStyle = '#B86472';
  ctx.fillRect(29, s1y + 4, 2, 13);

  // Item 2: Black/indigo countryside trousers ("Quần bà ba đen/chàm")
  const s2y = 21;
  drawPin(49, s2y);
  drawPin(58, s2y);
  outlineRect(ctx, 47, s2y + 1, 14, 9, '#3D4F63', '#1E2733');
  outlineRect(ctx, 47, s2y + 9, 6, 17, '#3D4F63', '#1E2733');
  outlineRect(ctx, 55, s2y + 9, 6, 17, '#3D4F63', '#1E2733');
  ctx.fillStyle = '#586E87';
  ctx.fillRect(49, s2y + 10, 2, 13);
  ctx.fillRect(57, s2y + 10, 2, 13);

  // Item 3: Checkered Southern Khăn Rằn towel
  const s3y = 20;
  drawPin(68, s3y);
  drawPin(77, s3y);
  outlineRect(ctx, 66, s3y + 1, 13, 18, '#EFE9DB', '#3D2E24');
  for (let cy = s3y + 3; cy < s3y + 17; cy += 4) {
    for (let cx = 68; cx < 77; cx += 4) {
      ctx.fillStyle = '#4A3A31';
      ctx.fillRect(cx, cy, 2, 2);
    }
  }

  // Item 4: Soft sky-blue cotton shirt
  const s4y = 19;
  drawPin(86, s4y);
  drawPin(95, s4y);
  outlineRect(ctx, 83, s4y + 1, 15, 17, '#7EAEC7', '#2D4859');
  outlineRect(ctx, 80, s4y + 2, 4, 8, '#7EAEC7', '#2D4859');
  outlineRect(ctx, 97, s4y + 2, 4, 8, '#7EAEC7', '#2D4859');
  ctx.fillStyle = '#A8CFE3';
  ctx.fillRect(85, s4y + 3, 9, 4);

  // Woven bamboo laundry basket ("thúng đồ") on ground
  outlineRect(ctx, 44, h - 22, 26, 15, '#C49854', '#4A3117');
  ctx.fillStyle = '#8F652A';
  ctx.fillRect(46, h - 17, 22, 2);
  ctx.fillRect(46, h - 12, 22, 2);
  // Folded cloth peeking out
  outlineRect(ctx, 48, h - 26, 16, 6, '#E8DFC8', '#6E5A3E');
  ctx.fillStyle = '#D98989';
  ctx.fillRect(52, h - 25, 8, 3);

  return c;
}

/**
 * 3. CÂY RƠM VÀNG & GÀ MỔ THÓC ("Đống rơm quê") — 96 x 84
 */
export function buildHaystackProp(): HTMLCanvasElement {
  const w = 96;
  const h = 84;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  drawGroundShadow(ctx, 46, h - 7, 36, 7);

  // Central bamboo pole tip at top
  outlineRect(ctx, 43, 6, 6, 14, '#A88246', '#4A3117');

  // Conical stacked rice straw ("cây rơm")
  const cx = 46;
  for (let y = 16; y <= h - 10; y++) {
    const t = (y - 16) / (h - 26);
    const halfW = Math.round(9 + Math.sin(t * Math.PI * 0.72) * 26);
    ctx.fillStyle = '#5E421B';
    ctx.fillRect(cx - halfW - 1, y, halfW * 2 + 2, 1);
    const col =
      y % 5 === 0 ? '#B88D3D' : y % 3 === 0 ? '#CFA44E' : '#DFB962';
    ctx.fillStyle = col;
    ctx.fillRect(cx - halfW, y, halfW * 2, 1);
    // Sunlit left side
    ctx.fillStyle = '#EDD07E';
    ctx.fillRect(cx - halfW + 1, y, Math.max(3, Math.round(halfW * 0.55)), 1);
    // Shaded right side
    ctx.fillStyle = '#A87D32';
    ctx.fillRect(cx + Math.round(halfW * 0.45), y, Math.max(2, Math.round(halfW * 0.48)), 1);
  }

  // Straw tufts at base
  for (const sx of [16, 26, 60, 72]) {
    ctx.fillStyle = '#DFB962';
    ctx.fillRect(sx, h - 12, 8, 3);
    ctx.fillStyle = '#B88D3D';
    ctx.fillRect(sx + 2, h - 10, 6, 2);
  }

  // Wooden pitchfork / broom leaning on right
  ctx.fillStyle = '#52341A';
  ctx.fillRect(74, 34, 3, 40);
  ctx.fillStyle = '#B8864B';
  ctx.fillRect(75, 35, 1, 38);
  ctx.fillStyle = '#7E8791';
  ctx.fillRect(71, 30, 9, 5);
  ctx.fillStyle = '#3B424A';
  ctx.fillRect(72, 26, 2, 5);
  ctx.fillRect(75, 25, 2, 6);
  ctx.fillRect(78, 26, 2, 5);

  // Cute tiny white/brown hen pecking near haystack base
  outlineRect(ctx, 72, h - 19, 11, 8, '#F4EFE4', '#4A311E');
  outlineRect(ctx, 80, h - 23, 6, 6, '#F4EFE4', '#4A311E');
  ctx.fillStyle = '#D95448';
  ctx.fillRect(82, h - 25, 3, 2);
  ctx.fillStyle = '#E6A832';
  ctx.fillRect(85, h - 21, 3, 2);

  return c;
}

/**
 * 4. ĐỐNG CỦI KHÔ & THỚT CHẺ CỦI ("Góc củi Xóm Củi") — 82 x 60
 */
export function buildFirewoodStackProp(): HTMLCanvasElement {
  const w = 82;
  const h = 60;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  drawGroundShadow(ctx, w / 2, h - 6, 36, 5);

  // Small leaning bamboo/thatch firewood shelter posts
  outlineRect(ctx, 8, 12, 5, h - 16, '#6E4626', '#361E0D');
  outlineRect(ctx, 48, 12, 5, h - 16, '#6E4626', '#361E0D');

  // Stacked firewood logs (3 staggered rows)
  const rows = [
    { y: h - 17, count: 4, startX: 13 },
    { y: h - 25, count: 4, startX: 14 },
    { y: h - 33, count: 3, startX: 18 },
  ];
  for (const row of rows) {
    for (let i = 0; i < row.count; i++) {
      const lx = row.startX + i * 9;
      outlineRect(ctx, lx, row.y, 9, 9, '#8C5932', '#3B2010');
      ctx.fillStyle = '#E2BA7D';
      ctx.fillRect(lx + 2, row.y + 2, 5, 5);
      ctx.fillStyle = '#B8864D';
      ctx.fillRect(lx + 4, row.y + 4, 2, 2);
    }
  }

  // Little slanted thatch roof protecting the firewood from rain
  outlineRect(ctx, 4, 10, 53, 8, '#C29A52', '#523819');
  ctx.fillStyle = '#DAB770';
  ctx.fillRect(6, 11, 49, 3);

  // Tree stump chopping block + wedged hatchet on right
  outlineRect(ctx, 58, h - 24, 16, 17, '#8E5A34', '#3B2010');
  ctx.fillStyle = '#DFBA7E';
  ctx.fillRect(60, h - 23, 12, 4);
  // Hatchet blade + handle
  outlineRect(ctx, 63, h - 32, 7, 9, '#7A8694', '#27303A');
  outlineRect(ctx, 68, h - 39, 9, 4, '#B87E4B', '#3B2010');

  return c;
}

/**
 * 5. CỤM LU NƯỚC SÀNH & GÁO DỪA ("Lu nước mưa trước hiên") — 56 x 46
 */
export function buildWaterJarClusterProp(): HTMLCanvasElement {
  const w = 56;
  const h = 46;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  drawGroundShadow(ctx, 28, h - 5, 22, 4);

  const drawJar = (cx: number, botY: number, jw: number, jh: number, withDipper: boolean) => {
    const x = Math.round(cx - jw / 2);
    const y = botY - jh;
    ctx.fillStyle = '#381C10';
    ctx.fillRect(x, y + 4, jw, jh - 6);
    ctx.fillRect(x + 2, y + 2, jw - 4, jh - 2);
    ctx.fillStyle = '#7E4226';
    ctx.fillRect(x + 1, y + 5, jw - 2, jh - 8);
    ctx.fillRect(x + 3, y + 3, jw - 6, jh - 4);
    // Glazed highlight
    ctx.fillStyle = '#A8623D';
    ctx.fillRect(x + 3, y + 6, 4, jh - 11);
    // Raised dragon-embossed band & lid
    ctx.fillStyle = '#592B16';
    ctx.fillRect(x + 2, y + Math.round(jh * 0.45), jw - 4, 2);
    outlineRect(ctx, x + 3, y - 1, jw - 6, 4, '#A86B43', '#381C10');
    if (withDipper) {
      // Coconut shell dipper ("gáo dừa")
      outlineRect(ctx, cx + 2, y - 4, 6, 4, '#6E4626', '#2E180B');
      ctx.fillStyle = '#A87D4B';
      ctx.fillRect(cx + 7, y - 6, 6, 2);
    }
  };

  drawJar(20, h - 5, 22, 26, true);
  drawJar(40, h - 4, 16, 20, false);
  return c;
}

/**
 * 6. CHÕNG TRE PHƠI NÔNG SẢN ("Nong phơi thóc & ớt đỏ") — 76 x 46
 */
export function buildDryingMatProp(cropType: 'rice' | 'chili' = 'rice'): HTMLCanvasElement {
  const w = 76;
  const h = 46;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  drawGroundShadow(ctx, w / 2, h - 5, 32, 5);

  // Bamboo trestle legs ("chõng tre")
  for (const lx of [12, w - 16]) {
    outlineRect(ctx, lx, 22, 4, h - 26, '#9B753D', '#4A3117');
  }
  outlineRect(ctx, 8, 22, w - 16, 6, '#BA9150', '#4A3117');

  // Round woven bamboo winnowing trays ("nong / mẹt") resting on trestle
  for (const [tx, colA, colB] of [
    [25, '#DFB958', '#C89E3C'] as const,
    [52, cropType === 'chili' ? '#C94B3E' : '#E3C26B', cropType === 'chili' ? '#DF6B5A' : '#CCA244'] as const,
  ]) {
    ctx.fillStyle = '#4A3117';
    ctx.beginPath();
    ctx.ellipse(tx, 20, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#CFA562';
    ctx.beginPath();
    ctx.ellipse(tx, 20, 14, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colA;
    ctx.beginPath();
    ctx.ellipse(tx, 20, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colB;
    ctx.fillRect(tx - 6, 19, 4, 2);
    ctx.fillRect(tx + 2, 18, 5, 2);
    ctx.fillRect(tx - 2, 21, 5, 2);
  }

  return c;
}

/**
 * 7. XE ĐẠP CỔ NÔNG THÔN ("Xe đạp Phượng Hoàng có giỏ mây") — 60 x 44
 */
export function buildVintageBicycleProp(): HTMLCanvasElement {
  const w = 60;
  const h = 44;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  drawGroundShadow(ctx, w / 2, h - 4, 24, 3);

  const drawWheel = (cx: number, cy: number) => {
    ctx.strokeStyle = '#2B333B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#64748B';
    ctx.fillRect(cx - 1, cy - 7, 2, 14);
    ctx.fillRect(cx - 7, cy - 1, 14, 2);
  };

  drawWheel(15, h - 13);
  drawWheel(45, h - 13);

  // Dark forest-green vintage steel frame
  ctx.fillStyle = '#2D5A47';
  ctx.fillRect(15, h - 14, 15, 2); // chainstay
  ctx.fillRect(24, h - 26, 17, 2); // top tube
  ctx.fillRect(22, h - 27, 2, 14); // seat tube
  ctx.fillRect(29, h - 14, 12, 2);
  ctx.fillRect(39, h - 30, 3, 17); // fork
  // Handlebar & woven front basket
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(37, h - 32, 7, 2);
  outlineRect(ctx, 43, h - 30, 9, 8, '#C89B58', '#4A3117');
  // Leather saddle & rear rack
  outlineRect(ctx, 19, h - 30, 8, 4, '#6E3B22', '#2E160B');
  ctx.fillStyle = '#475569';
  ctx.fillRect(11, h - 22, 11, 2);

  return c;
}

/**
 * 8. BỤI HOA DÂM BỤT & CHUỐI CẢNH ("Bụi hoa dâm bụt đỏ hàng rào") — 56 x 40
 */
export function buildHibiscusShrubProp(): HTMLCanvasElement {
  const w = 56;
  const h = 40;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  drawGroundShadow(ctx, w / 2, h - 5, 22, 4);

  for (const [bx, by, rx, ry] of [
    [18, 26, 12, 9],
    [38, 27, 11, 8],
    [28, 21, 14, 11],
  ]) {
    ctx.fillStyle = '#2B5B2B';
    ctx.beginPath();
    ctx.ellipse(bx, by, rx + 1, ry + 1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4F8C46';
    ctx.beginPath();
    ctx.ellipse(bx, by - 1, rx - 1, ry - 1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6AA85E';
    ctx.beginPath();
    ctx.ellipse(bx - 2, by - 3, Math.round(rx * 0.6), Math.round(ry * 0.55), 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft warm hibiscus blossoms
  for (const [fx, fy] of [
    [16, 22],
    [28, 16],
    [39, 23],
    [25, 26],
  ]) {
    ctx.fillStyle = '#D15B56';
    ctx.fillRect(fx - 2, fy - 2, 5, 5);
    ctx.fillStyle = '#E8837E';
    ctx.fillRect(fx - 1, fy - 2, 3, 3);
    ctx.fillStyle = '#F5DC7A';
    ctx.fillRect(fx, fy, 2, 2);
  }

  return c;
}

/**
 * 9. CỌC BUỘC THUYỀN & ĐÓ CÁ VEN SÔNG ("Bờ sông quê") — 68 x 52
 */
export function buildRiverMooringProp(): HTMLCanvasElement {
  const w = 68;
  const h = 52;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  drawGroundShadow(ctx, w / 2, h - 5, 24, 4);

  // Cattails / riverside reeds
  for (const rx of [10, 15, 20, 54, 59]) {
    ctx.fillStyle = '#477D42';
    ctx.fillRect(rx, 14, 2, h - 18);
  }
  ctx.fillStyle = '#784A26';
  ctx.fillRect(14, 12, 4, 7);
  ctx.fillRect(54, 15, 4, 6);

  // Wooden mooring post + coiled rope
  outlineRect(ctx, 27, 16, 8, h - 20, '#8A5630', '#381E0E');
  ctx.fillStyle = '#DFCCA4';
  ctx.fillRect(26, 28, 10, 3);
  ctx.fillRect(26, 32, 10, 2);

  // Woven bamboo fish trap ("đó bắt cá") lying beside post
  outlineRect(ctx, 37, h - 18, 18, 11, '#B88D4B', '#4A3117');
  ctx.fillStyle = '#8F642B';
  ctx.fillRect(42, h - 17, 2, 9);
  ctx.fillRect(48, h - 17, 2, 9);

  return c;
}
