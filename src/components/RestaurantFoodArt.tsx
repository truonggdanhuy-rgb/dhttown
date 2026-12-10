import React from 'react';
import {
  DISH_BY_ID,
  DishId,
  INGREDIENT_BY_ID,
  IngredientId,
  VesselId,
} from '../data/restaurantCatalog';

const OL = '#1E1B18';

function createCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

class PixelHD {
  ctx: CanvasRenderingContext2D;
  constructor(canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false;
  }
  rect(x: number, y: number, w: number, h: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  px(x: number, y: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  ellipse(cx: number, cy: number, rx: number, ry: number, color: string) {
    this.ctx.fillStyle = color;
    const x0 = Math.floor(cx - rx);
    const x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry);
    const y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) {
          this.ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }
  outlinedRect(x: number, y: number, w: number, h: number, fill: string, outline = OL) {
    this.rect(x, y, w, h, outline);
    this.rect(x + 1, y + 1, Math.max(0, w - 2), Math.max(0, h - 2), fill);
  }
  outlinedEllipse(cx: number, cy: number, rx: number, ry: number, fill: string, outline = OL) {
    this.ellipse(cx, cy, rx + 1, ry + 1, outline);
    this.ellipse(cx, cy, rx, ry, fill);
  }
}

const vesselCanvasCache = new Map<VesselId, HTMLCanvasElement>();
const vesselUrlCache = new Map<VesselId, string>();
const ingredientCanvasCache = new Map<IngredientId, HTMLCanvasElement>();
const ingredientUrlCache = new Map<IngredientId, string>();
const dishCanvasCache = new Map<DishId, HTMLCanvasElement>();
const dishUrlCache = new Map<DishId, string>();

export function getVesselSpriteCanvas(id: VesselId): HTMLCanvasElement {
  const cached = vesselCanvasCache.get(id);
  if (cached) return cached;

  const c = createCanvas(32, 32);
  const g = new PixelHD(c);

  if (id === 'to_su') {
    // Deep ceramic porcelain bowl with blue wave trim
    g.outlinedEllipse(16, 23, 7, 2.2, '#CBD5E1');
    g.outlinedEllipse(16, 16, 11, 7.5, '#E2E8F0');
    g.rect(5, 11, 22, 6, '#FFFFFF');
    g.outlinedEllipse(16, 12, 11.5, 4, '#FFFFFF');
    g.ellipse(16, 12, 9.5, 2.8, '#BAE6FD');
    g.ellipse(16, 12.6, 7.5, 1.8, '#E0F2FE');
    g.rect(10, 19, 12, 1, '#38BDF8');
    g.rect(12, 20, 8, 1, '#0284C7');
    g.px(9, 14, '#FFFFFF');
    g.px(10, 14, '#FFFFFF');
  } else if (id === 'dia_tron') {
    // Large round ceramic dinner plate with warm rim
    g.outlinedEllipse(16, 18, 13, 8, '#CBD5E1');
    g.ellipse(16, 17, 12.2, 7.2, '#FFFFFF');
    g.ellipse(16, 17, 9, 4.8, '#FFF7ED');
    g.ellipse(16, 17, 8, 4, '#F8FAFC');
    g.rect(9, 12, 4, 1, '#FDBA74');
    g.rect(19, 12, 4, 1, '#FDBA74');
    g.px(8, 15, '#FFFFFF');
  } else if (id === 'dia_dai') {
    // Long rectangular gourmet platter with mint rim
    g.outlinedRect(2, 10, 28, 13, '#CBD5E1');
    g.rect(3, 11, 26, 10, '#FFFFFF');
    g.rect(5, 13, 22, 6, '#ECFDF5');
    g.rect(6, 14, 20, 4, '#FFFFFF');
    g.rect(4, 21, 24, 1, '#94A3B8');
    g.px(5, 12, '#6EE7B7');
    g.px(26, 12, '#6EE7B7');
  } else {
    // Fluted pastry cake mold & pastel stand
    g.outlinedRect(13, 22, 6, 4, '#BE185D');
    g.outlinedEllipse(16, 25, 8, 2, '#F472B6');
    g.outlinedRect(5, 12, 22, 10, '#FCE7F3');
    for (let x = 7; x <= 23; x += 4) {
      g.rect(x, 14, 2, 7, '#F9A8D4');
    }
    g.outlinedEllipse(16, 12, 11, 3.6, '#FFF1F2');
    g.ellipse(16, 12, 8.5, 2.2, '#FBCFE8');
  }

  vesselCanvasCache.set(id, c);
  return c;
}

export function getVesselSpriteUrl(id: VesselId): string {
  const hit = vesselUrlCache.get(id);
  if (hit) return hit;
  const url = getVesselSpriteCanvas(id).toDataURL();
  vesselUrlCache.set(id, url);
  return url;
}

export function getIngredientSpriteCanvas(id: IngredientId): HTMLCanvasElement {
  const cached = ingredientCanvasCache.get(id);
  if (cached) return cached;

  const c = createCanvas(28, 28);
  const g = new PixelHD(c);
  const ing = INGREDIENT_BY_ID[id];

  switch (id) {
    case 'tom_tuoi': {
      // Curved coral-pink pixel shrimp
      g.outlinedEllipse(14, 14, 8, 7, '#FB7185');
      g.ellipse(15, 16, 4, 3.5, '#1E1B18'); // inner cutout base
      g.rect(11, 14, 6, 5, '#00000000');
      g.ctx.clearRect(12, 14, 6, 5);
      g.outlinedEllipse(17, 10, 4, 3, '#F43F5E');
      g.rect(8, 12, 3, 6, '#FDA4AF');
      g.rect(9, 17, 4, 3, '#FB7185');
      g.rect(12, 19, 5, 3, '#E11D48');
      g.px(18, 9, '#0F172A');
      g.px(22, 8, '#FB7185');
      g.px(23, 7, '#FB7185');
      g.px(22, 11, '#F43F5E');
      g.rect(11, 10, 4, 1, '#FFE4E6');
      break;
    }
    case 'thit_bo': {
      // Marbled beef ribeye steak
      g.outlinedEllipse(14, 15, 10, 7, '#DC2626');
      g.ellipse(14, 14, 9, 5.5, '#EF4444');
      g.rect(7, 13, 14, 2, '#FCA5A5');
      g.rect(10, 11, 3, 2, '#FEE2E2');
      g.rect(16, 15, 4, 2, '#FEE2E2');
      g.rect(8, 18, 12, 2, '#991B1B');
      break;
    }
    case 'ca_hoi': {
      // Orange salmon fillet with crisp white marbling lines
      g.outlinedEllipse(14, 14, 10, 6, '#FB923C');
      g.ellipse(14, 13, 9, 4.5, '#FDBA74');
      g.rect(7, 16, 14, 2, '#EA580C');
      for (let sx = 8; sx <= 18; sx += 3) {
        g.rect(sx, 11, 1, 5, '#FFF7ED');
      }
      g.rect(6, 18, 16, 1, '#334155');
      break;
    }
    case 'uc_ga': {
      // Plump golden-peach chicken breast
      g.outlinedEllipse(14, 14, 9, 6, '#FDBA74');
      g.ellipse(13, 13, 7, 4, '#FFEDD5');
      g.rect(10, 17, 9, 2, '#EA580C');
      g.px(10, 11, '#FFFFFF');
      g.px(11, 11, '#FFFFFF');
      break;
    }
    case 'thit_xay': {
      // Tray of minced meat
      g.outlinedRect(4, 9, 20, 12, '#E2E8F0');
      g.rect(6, 11, 16, 8, '#DC2626');
      for (let x = 7; x < 21; x += 3) {
        g.px(x, 12, '#FCA5A5');
        g.px(x + 1, 15, '#991B1B');
        g.px(x, 17, '#EF4444');
      }
      break;
    }
    case 'thit_ba_roi': {
      // Layered pork belly / chop with bone & fat strip
      g.outlinedRect(5, 8, 18, 12, '#DC2626');
      g.rect(6, 9, 16, 3, '#FEF2F2');
      g.rect(6, 12, 16, 3, '#EF4444');
      g.rect(6, 15, 16, 2, '#FECACA');
      g.rect(6, 17, 16, 2, '#991B1B');
      g.outlinedRect(3, 11, 4, 4, '#FEF3C7');
      break;
    }
    case 'muc_tuoi': {
      // Fresh pixel squid with fins & tentacles
      g.outlinedEllipse(14, 10, 6, 5, '#F8FAFC');
      g.rect(11, 5, 6, 2, '#FDA4AF');
      g.rect(10, 11, 8, 5, '#FCE7F3');
      g.rect(10, 16, 2, 6, '#F472B6');
      g.rect(13, 16, 2, 7, '#F472B6');
      g.rect(16, 16, 2, 6, '#F472B6');
      g.px(12, 12, OL);
      g.px(15, 12, OL);
      break;
    }
    case 'trung_ga': {
      // Twin golden eggs in pixel style
      g.outlinedEllipse(10, 15, 5, 6, '#FDE68A');
      g.ellipse(9, 13, 2, 3, '#FEF9C3');
      g.outlinedEllipse(18, 16, 5, 6, '#FCD34D');
      g.ellipse(17, 14, 2, 3, '#FEF3C7');
      break;
    }
    case 'nam_huong': {
      // Shiitake mushroom with cream stem & spotted brown cap
      g.outlinedRect(11, 14, 6, 8, '#FEF3C7');
      g.outlinedEllipse(14, 11, 9, 5, '#92400E');
      g.ellipse(14, 10, 7, 3, '#B45309');
      g.rect(10, 9, 2, 2, '#FEF3C7');
      g.rect(16, 8, 2, 2, '#FEF3C7');
      break;
    }
    case 'ca_chua': {
      // Glossy red tomato with green star calyx
      g.outlinedEllipse(14, 15, 8, 7, '#EF4444');
      g.ellipse(12, 13, 4, 3, '#F87171');
      g.px(10, 12, '#FFFFFF');
      g.rect(12, 7, 4, 3, '#16A34A');
      g.rect(10, 9, 8, 2, '#22C55E');
      break;
    }
    case 'hanh_tay': {
      // Purple onion bulb with sprout tip
      g.outlinedEllipse(14, 16, 7, 6.5, '#C084FC');
      g.ellipse(14, 15, 5, 4.5, '#E9D5FF');
      g.rect(13, 6, 2, 4, '#22C55E');
      g.rect(13, 12, 1, 7, '#9333EA');
      g.rect(16, 12, 1, 7, '#9333EA');
      break;
    }
    case 'bong_cai': {
      // Fresh green broccoli florets
      g.outlinedRect(12, 15, 4, 7, '#86EFAC');
      g.outlinedEllipse(10, 12, 4, 4, '#22C55E');
      g.outlinedEllipse(18, 12, 4, 4, '#16A34A');
      g.outlinedEllipse(14, 9, 5, 4, '#4ADE80');
      g.px(12, 8, '#BBF7D0');
      g.px(15, 8, '#BBF7D0');
      break;
    }
    case 'khoai_tay': {
      // Twin golden potatoes
      g.outlinedEllipse(12, 16, 7, 5, '#CA8A04');
      g.ellipse(12, 15, 5, 3, '#EAB308');
      g.outlinedEllipse(17, 13, 5, 4, '#FACC15');
      g.px(10, 15, '#78350F');
      g.px(18, 13, '#78350F');
      break;
    }
    case 'pho_mai': {
      // Wedge of Swiss cheese with pixel holes
      g.outlinedRect(5, 13, 18, 8, '#FACC15');
      g.rect(8, 10, 14, 4, '#FDE047');
      g.rect(11, 8, 10, 3, '#FEF08A');
      g.rect(8, 16, 3, 3, '#CA8A04');
      g.rect(15, 14, 2, 2, '#CA8A04');
      g.rect(19, 17, 2, 2, '#CA8A04');
      break;
    }
    case 'bot_mi': {
      // Paper bag of baking flour
      g.outlinedRect(7, 6, 14, 16, '#FEF3C7');
      g.rect(8, 7, 12, 3, '#FDE68A');
      g.rect(8, 12, 12, 6, '#38BDF8');
      g.rect(11, 14, 6, 2, '#FFFFFF');
      break;
    }
    case 'sua_tuoi': {
      // Blue & white milk carton
      g.outlinedRect(8, 9, 12, 14, '#F8FAFC');
      g.outlinedRect(9, 5, 10, 5, '#E0F2FE');
      g.rect(9, 13, 10, 6, '#0EA5E9');
      g.rect(12, 15, 4, 2, '#FFFFFF');
      break;
    }
    case 'kem_beo': {
      // Bowl/cup of whipped heavy cream
      g.outlinedRect(7, 15, 14, 8, '#F472B6');
      g.outlinedEllipse(14, 13, 6, 3, '#FFF1F2');
      g.outlinedEllipse(14, 10, 4, 2.5, '#FFFFFF');
      g.rect(13, 6, 2, 3, '#F43F5E');
      break;
    }
    case 'dau_tay': {
      // Juicy red strawberry with leaves & seeds
      g.outlinedEllipse(14, 15, 6.5, 7, '#F43F5E');
      g.rect(10, 7, 8, 3, '#22C55E');
      g.rect(13, 5, 2, 3, '#16A34A');
      g.px(11, 13, '#FEF08A');
      g.px(16, 14, '#FEF08A');
      g.px(13, 18, '#FEF08A');
      g.px(11, 11, '#FFFFFF');
      break;
    }
    case 'socola': {
      // Segmented dark chocolate bar with wrapper
      g.outlinedRect(6, 7, 16, 15, '#78350F');
      g.rect(8, 9, 5, 4, '#92400E');
      g.rect(15, 9, 5, 4, '#92400E');
      g.rect(8, 15, 5, 4, '#92400E');
      g.rect(15, 15, 5, 4, '#92400E');
      g.rect(6, 17, 16, 5, '#F59E0B');
      break;
    }
    case 'tra_xanh': {
      // Matcha green tea powder tin & scoop
      g.outlinedRect(7, 9, 14, 13, '#166534');
      g.rect(8, 10, 12, 3, '#86EFAC');
      g.outlinedEllipse(14, 9, 6, 2.5, '#4ADE80');
      g.rect(10, 15, 8, 4, '#DCFCE7');
      break;
    }
    case 'banh_mi_burger': {
      // Sesame-topped golden brioche burger bun
      g.outlinedEllipse(14, 16, 9, 4, '#D97706');
      g.outlinedEllipse(14, 12, 9, 5, '#F59E0B');
      g.ellipse(14, 11, 7, 3, '#FBBF24');
      g.px(11, 9, '#FEF3C7');
      g.px(15, 10, '#FEF3C7');
      g.px(18, 9, '#FEF3C7');
      break;
    }
    case 'mi_y': {
      // Golden spaghetti noodle bundle with red band
      g.outlinedRect(7, 7, 14, 15, '#FDE047');
      for (let x = 9; x <= 19; x += 2) {
        g.rect(x, 8, 1, 13, '#CA8A04');
      }
      g.rect(7, 13, 14, 3, '#DC2626');
      break;
    }
    case 'com_trang': {
      // Steaming bowl of fluffy white rice
      g.outlinedEllipse(14, 17, 9, 5, '#38BDF8');
      g.outlinedEllipse(14, 13, 8, 4.5, '#FFFFFF');
      g.px(11, 11, '#E2E8F0');
      g.px(16, 12, '#E2E8F0');
      g.px(14, 10, '#E2E8F0');
      break;
    }
    case 'banh_pho': {
      // Folded rice noodle strands
      g.outlinedEllipse(14, 15, 9, 6, '#F8FAFC');
      g.rect(8, 12, 12, 1, '#CBD5E1');
      g.rect(7, 15, 14, 1, '#CBD5E1');
      g.rect(9, 18, 10, 1, '#CBD5E1');
      break;
    }
    case 'muoi':
    case 'duong':
    case 'tieu': {
      // Pixel glass spice shaker with perforated cap
      g.outlinedRect(8, 10, 12, 13, ing.colorHex);
      g.outlinedRect(9, 6, 10, 4, ing.accentHex);
      g.px(11, 7, '#FFFFFF');
      g.px(14, 7, '#FFFFFF');
      g.px(17, 7, '#FFFFFF');
      g.rect(10, 14, 8, 5, '#FFFFFF');
      g.rect(11, 16, 6, 1, ing.accentHex);
      break;
    }
    case 'toi_bam': {
      // Jar of golden minced garlic
      g.outlinedRect(8, 9, 12, 14, '#FEF9C3');
      g.outlinedRect(9, 6, 10, 3, '#D97706');
      for (let y = 12; y < 20; y += 3) {
        g.px(11, y, '#CA8A04');
        g.px(15, y + 1, '#EAB308');
      }
      break;
    }
    default: {
      // Oil, soy sauce, ketchup, chili sauce bottles
      g.outlinedRect(11, 4, 6, 5, '#E2E8F0');
      g.outlinedRect(8, 9, 12, 14, ing?.colorHex ?? '#FACC15');
      g.rect(10, 13, 8, 6, '#FFFFFF');
      g.rect(12, 15, 4, 2, ing?.accentHex ?? '#B45309');
      break;
    }
  }

  ingredientCanvasCache.set(id, c);
  return c;
}

export function getIngredientSpriteUrl(id: IngredientId): string {
  const hit = ingredientUrlCache.get(id);
  if (hit) return hit;
  const url = getIngredientSpriteCanvas(id).toDataURL();
  ingredientUrlCache.set(id, url);
  return url;
}

export function getDishSpriteCanvas(dishId: DishId): HTMLCanvasElement {
  const cached = dishCanvasCache.get(dishId);
  if (cached) return cached;

  const c = createCanvas(36, 36);
  const g = new PixelHD(c);
  const dish = DISH_BY_ID[dishId];

  // Base vessel
  if (dish.vesselId === 'to_su') {
    g.outlinedEllipse(18, 22, 12, 8, '#E2E8F0');
    g.rect(6, 14, 24, 8, '#FFFFFF');
    g.outlinedEllipse(18, 15, 12, 5, '#FFFFFF');
  } else if (dish.vesselId === 'dia_dai') {
    g.outlinedRect(3, 14, 30, 13, '#FFFFFF');
    g.rect(5, 16, 26, 9, '#F8FAFC');
  } else if (dish.vesselId === 'khuon_banh') {
    g.outlinedRect(15, 25, 6, 4, '#94A3B8');
    g.outlinedEllipse(18, 28, 9, 2, '#CBD5E1');
    g.outlinedEllipse(18, 22, 13, 5, '#FFF1F2');
  } else {
    g.outlinedEllipse(18, 21, 14, 8.5, '#FFFFFF');
    g.ellipse(18, 20, 11, 6, '#F8FAFC');
  }

  // Bespoke dish pixel food top
  switch (dishId) {
    case 'sup_tom_nam': {
      g.ellipse(18, 15, 10, 3.5, '#FEF3C7');
      g.outlinedEllipse(14, 14, 3, 2, '#FB7185');
      g.outlinedEllipse(22, 15, 3, 2, '#92400E');
      g.px(18, 13, '#22C55E');
      break;
    }
    case 'sup_bong_cai_pho_mai': {
      g.ellipse(18, 15, 10, 3.5, '#BBF7D0');
      g.outlinedEllipse(15, 14, 3, 2, '#16A34A');
      g.rect(20, 13, 4, 2, '#FACC15');
      break;
    }
    case 'pho_bo_tai': {
      g.ellipse(18, 15, 10, 3.5, '#FDE68A');
      g.rect(10, 14, 16, 2, '#FFFFFF');
      g.outlinedEllipse(15, 13, 4, 2, '#991B1B');
      g.outlinedEllipse(22, 14, 3, 2, '#B91C1C');
      g.px(13, 12, '#22C55E');
      g.px(19, 12, '#22C55E');
      g.px(24, 12, '#22C55E');
      break;
    }
    case 'pudding_trung_caramen': {
      g.outlinedRect(11, 11, 14, 7, '#FDE68A');
      g.rect(11, 9, 14, 3, '#78350F');
      g.rect(13, 12, 2, 3, '#92400E');
      break;
    }
    case 'banh_kem_dau': {
      g.outlinedRect(9, 12, 18, 10, '#FFF1F2');
      g.rect(9, 16, 18, 2, '#F472B6');
      g.outlinedEllipse(14, 10, 2.5, 2.5, '#F43F5E');
      g.outlinedEllipse(22, 10, 2.5, 2.5, '#F43F5E');
      g.px(14, 7, '#22C55E');
      g.px(22, 7, '#22C55E');
      break;
    }
    case 'banh_tart_socola_dau': {
      g.outlinedRect(9, 14, 18, 8, '#D97706');
      g.rect(10, 12, 16, 4, '#451A03');
      g.outlinedEllipse(18, 11, 3, 2.5, '#F43F5E');
      g.px(18, 8, '#22C55E');
      break;
    }
    case 'matcha_tiramisu': {
      g.outlinedRect(9, 12, 18, 10, '#BBF7D0');
      g.rect(9, 12, 18, 3, '#166534');
      g.rect(10, 16, 16, 2, '#FFFFFF');
      g.px(18, 9, '#22C55E');
      break;
    }
    case 'burger_bo_pho_mai': {
      g.outlinedEllipse(18, 21, 8, 3, '#D97706');
      g.rect(10, 18, 16, 3, '#78350F');
      g.rect(10, 17, 16, 2, '#FACC15');
      g.rect(10, 15, 16, 2, '#22C55E');
      g.outlinedEllipse(18, 13, 8, 4, '#F59E0B');
      break;
    }
    case 'mi_y_bo_bam': {
      g.outlinedEllipse(18, 19, 9, 5, '#FDE047');
      g.ellipse(18, 18, 6, 3, '#DC2626');
      g.px(16, 17, '#78350F');
      g.px(20, 18, '#78350F');
      g.px(18, 15, '#22C55E');
      break;
    }
    case 'bit_tet_khoai_tay': {
      g.outlinedEllipse(13, 19, 7, 4, '#991B1B');
      g.rect(21, 16, 6, 5, '#FACC15');
      g.outlinedEllipse(24, 21, 3, 2.5, '#22C55E');
      break;
    }
    case 'ca_hoi_ap_chao': {
      g.outlinedEllipse(15, 19, 8, 4, '#FB923C');
      g.rect(12, 17, 1, 4, '#FFF7ED');
      g.rect(16, 17, 1, 4, '#FFF7ED');
      g.outlinedEllipse(25, 19, 3, 2.5, '#22C55E');
      break;
    }
    case 'com_chien_hai_san': {
      g.outlinedEllipse(18, 19, 9, 5, '#FEF08A');
      g.outlinedEllipse(14, 17, 2.5, 2, '#FB7185');
      g.outlinedEllipse(22, 18, 2.5, 2, '#FB7185');
      g.px(18, 16, '#22C55E');
      break;
    }
    case 'ga_chien_sot_cay': {
      g.outlinedEllipse(14, 19, 5, 3.5, '#D97706');
      g.outlinedEllipse(22, 19, 5, 3.5, '#EA580C');
      g.rect(15, 17, 6, 2, '#DC2626');
      break;
    }
    case 'muc_chien_gion': {
      g.outlinedEllipse(13, 19, 4, 3, '#FDE047');
      g.outlinedEllipse(22, 19, 4, 3, '#FACC15');
      g.outlinedEllipse(18, 17, 3, 2, '#DC2626');
      break;
    }
    case 'com_suon_nuong': {
      g.outlinedEllipse(13, 19, 6, 4, '#FFFFFF');
      g.outlinedEllipse(22, 19, 5, 3.5, '#B45309');
      g.outlinedEllipse(17, 16, 4, 3, '#FEF9C3');
      g.ellipse(17, 16, 2, 1.5, '#F59E0B');
      break;
    }
    case 'banh_mi_chao': {
      g.outlinedRect(7, 15, 22, 9, '#334155');
      g.outlinedEllipse(14, 19, 4, 2.5, '#991B1B');
      g.outlinedEllipse(23, 19, 3.5, 2.5, '#FFFFFF');
      g.ellipse(23, 19, 1.5, 1.2, '#FACC15');
      break;
    }
    case 'mi_xao_hai_san': {
      g.outlinedRect(7, 16, 22, 7, '#FDE047');
      g.outlinedEllipse(13, 18, 2.5, 2, '#FB7185');
      g.outlinedEllipse(21, 18, 2.5, 2, '#FCE7F3');
      g.px(17, 16, '#22C55E');
      break;
    }
    default: {
      g.outlinedEllipse(16, 19, 7, 4, dish.platePrimaryHex);
      g.outlinedEllipse(22, 19, 4, 3, dish.plateSecondaryHex);
      break;
    }
  }

  dishCanvasCache.set(dishId, c);
  return c;
}

export function getDishSpriteUrl(dishId: DishId): string {
  const hit = dishUrlCache.get(dishId);
  if (hit) return hit;
  const url = getDishSpriteCanvas(dishId).toDataURL();
  dishUrlCache.set(dishId, url);
  return url;
}

export const VesselIcon: React.FC<{ id: VesselId; size?: number }> = ({
  id,
  size = 34,
}) => (
  <img
    src={getVesselSpriteUrl(id)}
    alt={id}
    width={size}
    height={size}
    draggable={false}
    className="pixelated object-contain pointer-events-none select-none"
    style={{ width: size, height: size, imageRendering: 'pixelated' }}
  />
);

export const IngredientIcon: React.FC<{
  id: IngredientId;
  size?: number;
}> = ({ id, size = 30 }) => (
  <img
    src={getIngredientSpriteUrl(id)}
    alt={INGREDIENT_BY_ID[id]?.name ?? id}
    width={size}
    height={size}
    draggable={false}
    className="pixelated object-contain pointer-events-none select-none"
    style={{ width: size, height: size, imageRendering: 'pixelated' }}
  />
);

export const DishPlateArt: React.FC<{ dishId: DishId; size?: number }> = ({
  dishId,
  size = 52,
}) => (
  <img
    src={getDishSpriteUrl(dishId)}
    alt={DISH_BY_ID[dishId]?.name ?? dishId}
    width={size}
    height={size}
    draggable={false}
    className="pixelated object-contain pointer-events-none select-none"
    style={{ width: size, height: size, imageRendering: 'pixelated' }}
  />
);
