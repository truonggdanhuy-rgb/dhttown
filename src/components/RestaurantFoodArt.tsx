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
    g.outlinedEllipse(16, 18, 13, 8, '#CBD5E1');
    g.ellipse(16, 17, 12.2, 7.2, '#FFFFFF');
    g.ellipse(16, 17, 9, 4.8, '#FFF7ED');
    g.ellipse(16, 17, 8, 4, '#F8FAFC');
    g.rect(9, 12, 4, 1, '#FDBA74');
    g.rect(19, 12, 4, 1, '#FDBA74');
    g.px(8, 15, '#FFFFFF');
  } else if (id === 'dia_dai') {
    g.outlinedRect(2, 10, 28, 13, '#CBD5E1');
    g.rect(3, 11, 26, 10, '#FFFFFF');
    g.rect(5, 13, 22, 6, '#ECFDF5');
    g.rect(6, 14, 20, 4, '#FFFFFF');
    g.rect(4, 21, 24, 1, '#94A3B8');
    g.px(5, 12, '#6EE7B7');
    g.px(26, 12, '#6EE7B7');
  } else if (id === 'khuon_banh') {
    g.outlinedRect(13, 22, 6, 4, '#BE185D');
    g.outlinedEllipse(16, 25, 8, 2, '#F472B6');
    g.outlinedRect(5, 12, 22, 10, '#FCE7F3');
    for (let x = 7; x <= 23; x += 4) {
      g.rect(x, 14, 2, 7, '#F9A8D4');
    }
    g.outlinedEllipse(16, 12, 11, 3.6, '#FFF1F2');
    g.ellipse(16, 12, 8.5, 2.2, '#FBCFE8');
  } else if (id === 'ly_thuy_tinh') {
    // Tall clear iced-tea / soda glass with straw & glass sheen
    g.outlinedEllipse(16, 26, 7, 2, '#94A3B8');
    g.outlinedRect(9, 8, 14, 18, '#E0F2FE');
    g.rect(10, 9, 12, 16, '#F0F9FF');
    g.outlinedEllipse(16, 8, 7.5, 2.2, '#FFFFFF');
    g.ellipse(16, 8, 5.5, 1.4, '#BAE6FD');
    // Glass shine streak
    g.rect(11, 11, 2, 12, '#FFFFFF');
    g.px(19, 13, '#BAE6FD');
    // Accent striped straw
    g.rect(19, 3, 2, 7, '#0284C7');
    g.px(19, 5, '#FFFFFF');
  } else if (id === 'tach_su_nong') {
    // Warm ceramic latte/cappuccino cup + saucer + steam wisps
    g.outlinedEllipse(16, 25, 10, 3, '#FDE68A');
    g.ellipse(16, 24.5, 8, 2, '#FFFBEB');
    g.outlinedRect(22, 14, 4, 6, '#FFFFFF');
    g.rect(22, 15, 3, 4, '#E2E8F0');
    g.outlinedRect(8, 12, 15, 11, '#FFFFFF');
    g.outlinedEllipse(15.5, 12, 7.5, 2.5, '#FEF3C7');
    g.rect(11, 16, 9, 2, '#D97706');
    // Steam wisps
    g.rect(13, 5, 1, 3, '#CBD5E1');
    g.rect(17, 4, 1, 4, '#CBD5E1');
  } else if (id === 'ly_kem_cheese') {
    // Trendy bubble-tea dome-lid cup for Kem Cheese & Brown Sugar
    g.outlinedEllipse(16, 26, 6.5, 2, '#C4B5FD');
    g.outlinedRect(9, 12, 14, 14, '#FAF5FF');
    g.outlinedEllipse(16, 12, 7.5, 4.5, '#E0F2FE');
    g.ellipse(16, 11, 5.5, 2.8, '#FFFFFF');
    g.rect(15, 4, 2, 6, '#7C3AED');
    g.rect(10, 15, 12, 2, '#DDD6FE');
    g.rect(11, 18, 2, 6, '#FFFFFF');
  } else {
    // to_bingsu: Deep Korean Bingsu dessert bowl with wooden spoon
    g.outlinedEllipse(16, 25, 8, 2.2, '#F472B6');
    g.outlinedEllipse(16, 17, 12, 7, '#FCE7F3');
    g.rect(4, 12, 24, 6, '#FFF1F2');
    g.outlinedEllipse(16, 12, 12, 4, '#FFFFFF');
    g.ellipse(16, 12, 9.5, 2.6, '#FBCFE8');
    // Pastel wooden spoon resting at edge
    g.rect(22, 6, 2, 8, '#D97706');
    g.px(23, 5, '#FBBF24');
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

function drawSyrupBottle(
  g: PixelHD,
  liquidHex: string,
  highlightHex: string,
  capHex: string
) {
  // Tall glass syrup pump bottle with colorful label
  g.outlinedRect(12, 2, 4, 3, capHex);
  g.rect(15, 2, 4, 2, capHex);
  g.outlinedRect(11, 5, 6, 4, '#F8FAFC');
  g.outlinedRect(8, 9, 12, 16, liquidHex);
  g.rect(10, 11, 2, 12, highlightHex);
  g.rect(9, 14, 10, 6, '#FFFFFF');
  g.rect(11, 16, 6, 2, liquidHex);
}

export function getIngredientSpriteCanvas(id: IngredientId): HTMLCanvasElement {
  const cached = ingredientCanvasCache.get(id);
  if (cached) return cached;

  const c = createCanvas(28, 28);
  const g = new PixelHD(c);
  const ing = INGREDIENT_BY_ID[id];

  switch (id) {
    case 'tom_tuoi': {
      g.outlinedEllipse(14, 14, 8, 7, '#FB7185');
      g.ellipse(15, 16, 4, 3.5, '#1E1B18');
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
      g.outlinedEllipse(14, 15, 10, 7, '#DC2626');
      g.ellipse(14, 14, 9, 5.5, '#EF4444');
      g.rect(7, 13, 14, 2, '#FCA5A5');
      g.rect(10, 11, 3, 2, '#FEE2E2');
      g.rect(16, 15, 4, 2, '#FEE2E2');
      g.rect(8, 18, 12, 2, '#991B1B');
      break;
    }
    case 'ca_hoi': {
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
      g.outlinedEllipse(14, 14, 9, 6, '#FDBA74');
      g.ellipse(13, 13, 7, 4, '#FFEDD5');
      g.rect(10, 17, 9, 2, '#EA580C');
      g.px(10, 11, '#FFFFFF');
      g.px(11, 11, '#FFFFFF');
      break;
    }
    case 'thit_xay': {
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
      g.outlinedRect(5, 8, 18, 12, '#DC2626');
      g.rect(6, 9, 16, 3, '#FEF2F2');
      g.rect(6, 12, 16, 3, '#EF4444');
      g.rect(6, 15, 16, 2, '#FECACA');
      g.rect(6, 17, 16, 2, '#991B1B');
      g.outlinedRect(3, 11, 4, 4, '#FEF3C7');
      break;
    }
    case 'muc_tuoi': {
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
      g.outlinedEllipse(10, 15, 5, 6, '#FDE68A');
      g.ellipse(9, 13, 2, 3, '#FEF9C3');
      g.outlinedEllipse(18, 16, 5, 6, '#FCD34D');
      g.ellipse(17, 14, 2, 3, '#FEF3C7');
      break;
    }
    case 'nam_huong': {
      g.outlinedRect(11, 14, 6, 8, '#FEF3C7');
      g.outlinedEllipse(14, 11, 9, 5, '#92400E');
      g.ellipse(14, 10, 7, 3, '#B45309');
      g.rect(10, 9, 2, 2, '#FEF3C7');
      g.rect(16, 8, 2, 2, '#FEF3C7');
      break;
    }
    case 'ca_chua': {
      g.outlinedEllipse(14, 15, 8, 7, '#EF4444');
      g.ellipse(12, 13, 4, 3, '#F87171');
      g.px(10, 12, '#FFFFFF');
      g.rect(12, 7, 4, 3, '#16A34A');
      g.rect(10, 9, 8, 2, '#22C55E');
      break;
    }
    case 'hanh_tay': {
      g.outlinedEllipse(14, 16, 7, 6.5, '#C084FC');
      g.ellipse(14, 15, 5, 4.5, '#E9D5FF');
      g.rect(13, 6, 2, 4, '#22C55E');
      g.rect(13, 12, 1, 7, '#9333EA');
      g.rect(16, 12, 1, 7, '#9333EA');
      break;
    }
    case 'bong_cai': {
      g.outlinedRect(12, 15, 4, 7, '#86EFAC');
      g.outlinedEllipse(10, 12, 4, 4, '#22C55E');
      g.outlinedEllipse(18, 12, 4, 4, '#16A34A');
      g.outlinedEllipse(14, 9, 5, 4, '#4ADE80');
      g.px(12, 8, '#BBF7D0');
      g.px(15, 8, '#BBF7D0');
      break;
    }
    case 'khoai_tay': {
      g.outlinedEllipse(12, 16, 7, 5, '#CA8A04');
      g.ellipse(12, 15, 5, 3, '#EAB308');
      g.outlinedEllipse(17, 13, 5, 4, '#FACC15');
      g.px(10, 15, '#78350F');
      g.px(18, 13, '#78350F');
      break;
    }
    case 'pho_mai': {
      g.outlinedRect(5, 13, 18, 8, '#FACC15');
      g.rect(8, 10, 14, 4, '#FDE047');
      g.rect(11, 8, 10, 3, '#FEF08A');
      g.rect(8, 16, 3, 3, '#CA8A04');
      g.rect(15, 14, 2, 2, '#CA8A04');
      g.rect(19, 17, 2, 2, '#CA8A04');
      break;
    }
    case 'bot_mi': {
      g.outlinedRect(7, 6, 14, 16, '#FEF3C7');
      g.rect(8, 7, 12, 3, '#FDE68A');
      g.rect(8, 12, 12, 6, '#38BDF8');
      g.rect(11, 14, 6, 2, '#FFFFFF');
      break;
    }
    case 'sua_tuoi': {
      g.outlinedRect(8, 9, 12, 14, '#F8FAFC');
      g.outlinedRect(9, 5, 10, 5, '#E0F2FE');
      g.rect(9, 13, 10, 6, '#0EA5E9');
      g.rect(12, 15, 4, 2, '#FFFFFF');
      break;
    }
    case 'kem_beo': {
      g.outlinedRect(7, 15, 14, 8, '#F472B6');
      g.outlinedEllipse(14, 13, 6, 3, '#FFF1F2');
      g.outlinedEllipse(14, 10, 4, 2.5, '#FFFFFF');
      g.rect(13, 6, 2, 3, '#F43F5E');
      break;
    }
    case 'dau_tay': {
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
      g.outlinedRect(6, 7, 16, 15, '#78350F');
      g.rect(8, 9, 5, 4, '#92400E');
      g.rect(15, 9, 5, 4, '#92400E');
      g.rect(8, 15, 5, 4, '#92400E');
      g.rect(15, 15, 5, 4, '#92400E');
      g.rect(6, 17, 16, 5, '#F59E0B');
      break;
    }
    case 'tra_xanh': {
      g.outlinedRect(7, 9, 14, 13, '#166534');
      g.rect(8, 10, 12, 3, '#86EFAC');
      g.outlinedEllipse(14, 9, 6, 2.5, '#4ADE80');
      g.rect(10, 15, 8, 4, '#DCFCE7');
      break;
    }
    case 'banh_mi_burger': {
      g.outlinedEllipse(14, 16, 9, 4, '#D97706');
      g.outlinedEllipse(14, 12, 9, 5, '#F59E0B');
      g.ellipse(14, 11, 7, 3, '#FBBF24');
      g.px(11, 9, '#FEF3C7');
      g.px(15, 10, '#FEF3C7');
      g.px(18, 9, '#FEF3C7');
      break;
    }
    case 'mi_y': {
      g.outlinedRect(7, 7, 14, 15, '#FDE047');
      for (let x = 9; x <= 19; x += 2) {
        g.rect(x, 8, 1, 13, '#CA8A04');
      }
      g.rect(7, 13, 14, 3, '#DC2626');
      break;
    }
    case 'com_trang': {
      g.outlinedEllipse(14, 17, 9, 5, '#38BDF8');
      g.outlinedEllipse(14, 13, 8, 4.5, '#FFFFFF');
      g.px(11, 11, '#E2E8F0');
      g.px(16, 12, '#E2E8F0');
      g.px(14, 10, '#E2E8F0');
      break;
    }
    case 'banh_pho': {
      g.outlinedEllipse(14, 15, 9, 6, '#F8FAFC');
      g.rect(8, 12, 12, 1, '#CBD5E1');
      g.rect(7, 15, 14, 1, '#CBD5E1');
      g.rect(9, 18, 10, 1, '#CBD5E1');
      break;
    }
    case 'muoi':
    case 'duong':
    case 'tieu': {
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
      g.outlinedRect(8, 9, 12, 14, '#FEF9C3');
      g.outlinedRect(9, 6, 10, 3, '#D97706');
      for (let y = 12; y < 20; y += 3) {
        g.px(11, y, '#CA8A04');
        g.px(15, y + 1, '#EAB308');
      }
      break;
    }

    // ======================== DRINK BASES & SYRUPS ========================
    case 'ca_phe_phin': {
      // Vietnamese traditional coffee phin filter + dark roast jar
      g.outlinedRect(8, 12, 12, 11, '#78350F');
      g.rect(9, 13, 10, 3, '#451A03');
      g.outlinedRect(7, 9, 14, 3, '#CBD5E1');
      g.outlinedRect(12, 6, 4, 3, '#94A3B8');
      g.rect(10, 17, 8, 4, '#FDE68A');
      break;
    }
    case 'hong_tra': {
      // Amber-red black tea canister with tea leaf emblem
      g.outlinedRect(7, 8, 14, 15, '#B45309');
      g.outlinedRect(9, 5, 10, 4, '#78350F');
      g.rect(10, 13, 8, 6, '#FEF3C7');
      g.rect(12, 15, 4, 2, '#DC2626');
      break;
    }
    case 'tra_o_long': {
      // Jade-gold oolong tea tin
      g.outlinedRect(7, 8, 14, 15, '#15803D');
      g.outlinedRect(9, 5, 10, 4, '#F59E0B');
      g.rect(10, 13, 8, 6, '#DCFCE7');
      g.rect(12, 15, 4, 2, '#D97706');
      break;
    }
    case 'sua_dac': {
      // Classic condensed milk tin can
      g.outlinedRect(8, 7, 12, 16, '#F8FAFC');
      g.rect(9, 8, 10, 3, '#E2E8F0');
      g.rect(9, 12, 10, 7, '#FACC15');
      g.rect(11, 14, 6, 3, '#FEF9C3');
      break;
    }
    case 'soda_tuoi': {
      // Fizzy blue sparkling soda bottle
      g.outlinedRect(11, 3, 6, 4, '#0284C7');
      g.outlinedRect(9, 7, 10, 17, '#38BDF8');
      g.rect(10, 12, 8, 6, '#FFFFFF');
      g.rect(12, 14, 4, 2, '#0284C7');
      g.px(11, 9, '#FFFFFF');
      g.px(16, 10, '#FFFFFF');
      break;
    }
    case 'syrup_dau': {
      drawSyrupBottle(g, '#F43F5E', '#FDA4AF', '#E11D48');
      break;
    }
    case 'syrup_viet_quat': {
      drawSyrupBottle(g, '#6366F1', '#A5B4FC', '#3730A3');
      break;
    }
    case 'syrup_khoai_mon': {
      drawSyrupBottle(g, '#C084FC', '#F3E8FF', '#7E22CE');
      break;
    }
    case 'syrup_duong_den': {
      drawSyrupBottle(g, '#78350F', '#D97706', '#451A03');
      break;
    }
    case 'syrup_dao': {
      drawSyrupBottle(g, '#FB923C', '#FED7AA', '#EA580C');
      break;
    }
    case 'syrup_xoai': {
      drawSyrupBottle(g, '#EAB308', '#FEF08A', '#CA8A04');
      break;
    }

    // ======================== ICE, SUGAR & CREAM TRAYS ========================
    case 'da_vien': {
      // Sparkling stainless ice cube tray
      g.outlinedRect(4, 8, 20, 13, '#CBD5E1');
      g.rect(6, 10, 7, 4, '#BAE6FD');
      g.rect(15, 10, 7, 4, '#7DD3FC');
      g.rect(6, 15, 7, 4, '#7DD3FC');
      g.rect(15, 15, 7, 4, '#BAE6FD');
      g.px(7, 11, '#FFFFFF');
      g.px(16, 11, '#FFFFFF');
      g.px(7, 16, '#FFFFFF');
      break;
    }
    case 'da_bao': {
      // Fluffy snow shaved ice mound in chilled tray
      g.outlinedRect(5, 15, 18, 7, '#0284C7');
      g.outlinedEllipse(14, 13, 8, 5, '#F0F9FF');
      g.ellipse(14, 11, 6, 3, '#FFFFFF');
      g.px(10, 12, '#BAE6FD');
      g.px(17, 13, '#BAE6FD');
      break;
    }
    case 'duong_nau': {
      // Open caramelized brown sugar tray with scoop
      g.outlinedRect(5, 10, 18, 12, '#78350F');
      g.rect(6, 11, 16, 8, '#D97706');
      g.rect(8, 12, 12, 4, '#F59E0B');
      g.rect(18, 6, 3, 6, '#E2E8F0');
      break;
    }
    case 'kem_cheese': {
      // Salted cream cheese tub + whisk
      g.outlinedRect(6, 13, 16, 9, '#F59E0B');
      g.outlinedEllipse(14, 12, 8, 3.5, '#FEF3C7');
      g.ellipse(14, 11, 6, 2, '#FFFDF7');
      g.px(19, 8, '#94A3B8');
      break;
    }
    case 'bot_sua': {
      // Fluffy milk foam pitcher
      g.outlinedRect(8, 11, 12, 12, '#CBD5E1');
      g.rect(20, 13, 3, 6, '#94A3B8');
      g.outlinedEllipse(14, 10, 6, 3, '#FFFFFF');
      g.px(12, 9, '#E2E8F0');
      break;
    }

    // ======================== TOPPINGS & FRUITS ========================
    case 'tran_chau_den': {
      g.outlinedRect(5, 11, 18, 11, '#CBD5E1');
      g.rect(6, 12, 16, 9, '#78350F');
      for (const [bx, by] of [
        [9, 14],
        [13, 13],
        [17, 14],
        [11, 17],
        [15, 18],
        [18, 17],
      ]) {
        g.rect(bx, by, 3, 3, '#0F172A');
        g.px(bx, by, '#64748B');
      }
      break;
    }
    case 'tran_chau_trang': {
      g.outlinedRect(5, 11, 18, 11, '#94A3B8');
      g.rect(6, 12, 16, 9, '#E0F2FE');
      for (const [bx, by] of [
        [9, 14],
        [13, 13],
        [17, 14],
        [11, 17],
        [15, 18],
        [18, 17],
      ]) {
        g.rect(bx, by, 3, 3, '#FFFFFF');
        g.px(bx + 2, by + 2, '#BAE6FD');
      }
      break;
    }
    case 'khuc_bach': {
      // Almond tofu cubes in chilled tray
      g.outlinedRect(5, 11, 18, 11, '#CBD5E1');
      g.rect(6, 12, 16, 9, '#FEF9C3');
      g.outlinedRect(7, 13, 5, 4, '#FFFFFF', '#E2E8F0');
      g.outlinedRect(13, 12, 5, 4, '#FFFDF7', '#E2E8F0');
      g.outlinedRect(10, 16, 5, 4, '#FFFFFF', '#E2E8F0');
      g.outlinedRect(16, 16, 5, 4, '#BBF7D0', '#86EFAC');
      break;
    }
    case 'thach_cu_nang': {
      // Ruby red & crystal water chestnut pearls
      g.outlinedRect(5, 11, 18, 11, '#CBD5E1');
      g.rect(6, 12, 16, 9, '#FFE4E6');
      for (const [bx, by] of [
        [8, 13],
        [13, 14],
        [17, 13],
        [10, 17],
        [15, 17],
      ]) {
        g.rect(bx, by, 3, 3, '#F43F5E');
        g.px(bx + 1, by + 1, '#FFFFFF');
      }
      break;
    }
    case 'pudding_trung_top': {
      g.outlinedRect(5, 11, 18, 11, '#CBD5E1');
      g.outlinedRect(8, 12, 12, 7, '#FDE047');
      g.rect(8, 11, 12, 3, '#92400E');
      break;
    }
    case 'dau_do': {
      g.outlinedRect(5, 11, 18, 11, '#CBD5E1');
      g.rect(6, 12, 16, 9, '#7F1D1D');
      for (const [bx, by] of [
        [8, 13],
        [13, 14],
        [17, 13],
        [10, 17],
        [15, 17],
      ]) {
        g.rect(bx, by, 3, 2, '#DC2626');
        g.px(bx, by, '#FCA5A5');
      }
      break;
    }
    case 'viet_quat_tuoi': {
      g.outlinedEllipse(10, 16, 4.5, 4.5, '#4F46E5');
      g.outlinedEllipse(17, 15, 4.5, 4.5, '#4338CA');
      g.outlinedEllipse(14, 11, 4.5, 4.5, '#6366F1');
      g.px(12, 10, '#C7D2FE');
      g.px(9, 15, '#C7D2FE');
      break;
    }
    case 'banh_oreo': {
      g.outlinedEllipse(12, 16, 6, 4, '#1E293B');
      g.rect(7, 15, 10, 2, '#FFFFFF');
      g.outlinedEllipse(18, 12, 5, 3.5, '#334155');
      g.rect(14, 11, 8, 1, '#FFFFFF');
      break;
    }
    default: {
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

function drawTallDrink(
  g: PixelHD,
  bodyHex: string,
  topHex: string,
  strawHex: string,
  opts?: {
    pearls?: string;
    ice?: boolean;
    creamCap?: string;
    swirlHex?: string;
  }
) {
  // Straw
  g.rect(20, 4, 2, 7, strawHex);
  // Glass body
  g.outlinedRect(10, 10, 16, 21, bodyHex);
  g.rect(11, 11, 14, 5, topHex);
  if (opts?.swirlHex) {
    g.rect(11, 21, 14, 2, opts.swirlHex);
    g.rect(13, 25, 10, 2, opts.swirlHex);
  }
  if (opts?.ice) {
    g.rect(13, 13, 4, 4, '#E0F2FE');
    g.rect(19, 14, 4, 3, '#BAE6FD');
  }
  if (opts?.pearls) {
    for (let px = 12; px <= 22; px += 3) {
      g.rect(px, 27, 2, 2, opts.pearls);
      g.rect(px + 1, 25, 2, 2, opts.pearls);
    }
  }
  if (opts?.creamCap) {
    g.outlinedEllipse(18, 10, 8, 3, opts.creamCap);
    g.rect(12, 11, 12, 3, opts.creamCap);
  }
  // Glass gleam
  g.rect(12, 14, 1, 11, '#FFFFFF');
}

function drawHotCup(g: PixelHD, liquidHex: string, foamHex: string, artHex?: string) {
  // Saucer
  g.outlinedEllipse(18, 28, 12, 3.5, '#F8FAFC');
  // Handle
  g.outlinedRect(24, 16, 5, 7, '#FFFFFF');
  g.rect(24, 18, 3, 3, '#CBD5E1');
  // Cup body
  g.outlinedRect(9, 14, 16, 13, '#FFFFFF');
  g.rect(10, 22, 14, 4, '#F1F5F9');
  // Liquid top
  g.outlinedEllipse(17, 14, 8, 3, liquidHex);
  g.ellipse(17, 14, 6, 2, foamHex);
  if (artHex) {
    g.px(16, 14, artHex);
    g.px(18, 14, artHex);
    g.px(17, 15, artHex);
  }
  // Steam
  g.rect(14, 7, 1, 3, '#CBD5E1');
  g.rect(19, 6, 1, 4, '#CBD5E1');
}

function drawBingsuBowl(
  g: PixelHD,
  snowHex: string,
  syrupHex: string,
  toppingHex: string,
  accentHex: string
) {
  // Bowl base
  g.outlinedEllipse(18, 29, 8, 2, '#E2E8F0');
  g.outlinedEllipse(18, 23, 12, 6, '#FFF1F2');
  g.rect(6, 18, 24, 6, '#FFFFFF');
  // Fluffy snow mountain
  g.outlinedEllipse(18, 15, 11, 7, snowHex);
  g.ellipse(18, 12, 8, 5, '#FFFFFF');
  // Syrup drizzle
  g.rect(12, 10, 12, 3, syrupHex);
  g.rect(10, 13, 4, 3, syrupHex);
  g.rect(22, 13, 4, 3, syrupHex);
  // Toppings
  g.outlinedEllipse(14, 15, 3, 2, toppingHex);
  g.outlinedEllipse(22, 15, 3, 2, toppingHex);
  g.outlinedEllipse(18, 8, 3, 2.5, accentHex);
}

export function getDishSpriteCanvas(dishId: DishId): HTMLCanvasElement {
  const cached = dishCanvasCache.get(dishId);
  if (cached) return cached;

  const c = createCanvas(36, 36);
  const g = new PixelHD(c);
  const dish = DISH_BY_ID[dishId];

  // Base vessel (for food only; drinks draw full glass/cup/bingsu)
  if (dish.station === 'food') {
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
  }

  switch (dishId) {
    // ======================== FOOD (24) ========================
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
    case 'sup_ga_nam_kem': {
      g.ellipse(18, 15, 10, 3.5, '#FFFDF7');
      g.outlinedEllipse(14, 14, 3, 2, '#FDBA74');
      g.outlinedEllipse(21, 15, 3, 2, '#92400E');
      g.px(17, 13, '#22C55E');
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
    case 'pizza_bo_pho_mai': {
      g.outlinedEllipse(18, 19, 11, 5, '#D97706');
      g.ellipse(18, 18, 9, 4, '#FDE047');
      g.rect(13, 17, 3, 2, '#DC2626');
      g.rect(20, 16, 3, 2, '#DC2626');
      g.rect(17, 19, 3, 2, '#78350F');
      break;
    }
    case 'banh_crepe_socola': {
      g.outlinedEllipse(18, 19, 10, 4.5, '#FDE68A');
      g.rect(12, 16, 12, 3, '#78350F');
      g.outlinedEllipse(15, 14, 2.5, 2, '#F43F5E');
      g.outlinedEllipse(21, 14, 2.5, 2, '#FFFFFF');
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
    case 'ca_hoi_ap_chao':
    case 'ca_hoi_sot_bo': {
      g.outlinedEllipse(15, 19, 8, 4, '#FB923C');
      g.rect(12, 17, 1, 4, '#FFF7ED');
      g.rect(16, 17, 1, 4, '#FFF7ED');
      g.outlinedEllipse(25, 19, 3, 2.5, dishId === 'ca_hoi_sot_bo' ? '#FEF3C7' : '#22C55E');
      break;
    }
    case 'ga_nuong_pho_mai': {
      g.outlinedEllipse(15, 19, 8, 4, '#F59E0B');
      g.rect(10, 17, 10, 2, '#FDE047');
      g.outlinedEllipse(25, 19, 3, 2.5, '#FACC15');
      break;
    }
    case 'com_chien_hai_san': {
      g.outlinedEllipse(18, 19, 9, 5, '#FEF08A');
      g.outlinedEllipse(14, 17, 2.5, 2, '#FB7185');
      g.outlinedEllipse(22, 18, 2.5, 2, '#FB7185');
      g.px(18, 16, '#22C55E');
      break;
    }
    case 'com_bo_xao_toi': {
      g.outlinedEllipse(13, 19, 6, 4, '#FFFFFF');
      g.outlinedEllipse(22, 18, 5, 3.5, '#991B1B');
      g.px(21, 17, '#EF4444');
      g.px(24, 18, '#22C55E');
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

    // ======================== DRINKS & BINGSU (28) ========================
    case 'ca_phe_den_da': {
      drawTallDrink(g, '#451A03', '#78350F', '#94A3B8', { ice: true });
      break;
    }
    case 'ca_phe_sua_da': {
      drawTallDrink(g, '#92400E', '#D97706', '#FFFFFF', {
        ice: true,
        swirlHex: '#FEF3C7',
      });
      break;
    }
    case 'ca_phe_truyen_thong_nong': {
      drawHotCup(g, '#78350F', '#D97706');
      break;
    }
    case 'bac_xiu_da': {
      drawTallDrink(g, '#FFFDF7', '#D97706', '#92400E', {
        ice: true,
        swirlHex: '#B45309',
      });
      break;
    }
    case 'matcha_latte_nong': {
      drawHotCup(g, '#16A34A', '#FFFFFF', '#22C55E');
      break;
    }
    case 'matcha_latte_da': {
      drawTallDrink(g, '#4ADE80', '#FFFFFF', '#16A34A', {
        ice: true,
        swirlHex: '#DCFCE7',
      });
      break;
    }
    case 'cacao_sua_nong': {
      drawHotCup(g, '#78350F', '#FFF1F2', '#451A03');
      break;
    }
    case 'cappuccino': {
      drawHotCup(g, '#92400E', '#FFFFFF', '#F43F5E');
      break;
    }
    case 'ca_phe_muoi_kem': {
      drawTallDrink(g, '#78350F', '#B45309', '#F59E0B', {
        ice: true,
        creamCap: '#FEF3C7',
      });
      break;
    }
    case 'matcha_kem_man': {
      drawTallDrink(g, '#22C55E', '#4ADE80', '#166534', {
        pearls: '#FFFFFF',
        creamCap: '#FEF3C7',
      });
      break;
    }
    case 'tra_sua_truyen_thong': {
      drawTallDrink(g, '#E7C29A', '#F5E1C8', '#78350F', {
        ice: true,
        pearls: '#0F172A',
      });
      break;
    }
    case 'tra_sua_dau': {
      drawTallDrink(g, '#FDA4AF', '#FFE4E6', '#F43F5E', {
        ice: true,
        pearls: '#FFFFFF',
      });
      break;
    }
    case 'tra_sua_viet_quat': {
      drawTallDrink(g, '#A5B4FC', '#E0E7FF', '#4F46E5', {
        ice: true,
        pearls: '#F43F5E',
      });
      break;
    }
    case 'tra_sua_khoai_mon': {
      drawTallDrink(g, '#D8B4FE', '#F3E8FF', '#7E22CE', {
        pearls: '#FDE047',
        creamCap: '#FEF3C7',
      });
      break;
    }
    case 'tra_sua_o_long_khuc_bach': {
      drawTallDrink(g, '#FDE68A', '#FFFBEB', '#D97706', {
        ice: true,
        pearls: '#FFFFFF',
      });
      break;
    }
    case 'tra_dao_thach_cu_nang': {
      drawTallDrink(g, '#FDBA74', '#FFEDD5', '#EA580C', {
        ice: true,
        pearls: '#F43F5E',
      });
      break;
    }
    case 'tra_xoai_tran_chau_trang': {
      drawTallDrink(g, '#FDE047', '#FEF9C3', '#CA8A04', {
        ice: true,
        pearls: '#FFFFFF',
      });
      break;
    }
    case 'soda_dau_tay': {
      drawTallDrink(g, '#FB7185', '#BAE6FD', '#E11D48', {
        ice: true,
        pearls: '#FFE4E6',
      });
      break;
    }
    case 'soda_viet_quat': {
      drawTallDrink(g, '#818CF8', '#BAE6FD', '#4338CA', {
        ice: true,
        swirlHex: '#C7D2FE',
      });
      break;
    }
    case 'soda_dao_xoai': {
      drawTallDrink(g, '#FACC15', '#FDBA74', '#EA580C', {
        ice: true,
        pearls: '#FFFFFF',
      });
      break;
    }
    case 'sua_tuoi_tran_chau_duong_den': {
      drawTallDrink(g, '#FFFFFF', '#FFFDF7', '#451A03', {
        pearls: '#0F172A',
        swirlHex: '#78350F',
        creamCap: '#FEF3C7',
      });
      break;
    }
    case 'sua_tuoi_kem_cheese': {
      drawTallDrink(g, '#FFFDF7', '#FFFFFF', '#D97706', {
        pearls: '#FEF9C3',
        swirlHex: '#F59E0B',
        creamCap: '#FDE68A',
      });
      break;
    }
    case 'cacao_kem_cheese_oreo': {
      drawTallDrink(g, '#78350F', '#92400E', '#1E293B', {
        pearls: '#1E293B',
        creamCap: '#FEF3C7',
      });
      g.px(15, 9, '#1E293B');
      g.px(20, 9, '#1E293B');
      break;
    }
    case 'bingsu_dau_tay': {
      drawBingsuBowl(g, '#FFF1F2', '#F43F5E', '#FFFFFF', '#E11D48');
      break;
    }
    case 'bingsu_matcha_dau_do': {
      drawBingsuBowl(g, '#DCFCE7', '#16A34A', '#991B1B', '#FFFFFF');
      break;
    }
    case 'bingsu_viet_quat': {
      drawBingsuBowl(g, '#EEF2FF', '#6366F1', '#4338CA', '#FEF3C7');
      break;
    }
    case 'bingsu_socola_oreo': {
      drawBingsuBowl(g, '#FEF3C7', '#78350F', '#1E293B', '#FDE047');
      break;
    }
    case 'bingsu_xoai_khuc_bach': {
      drawBingsuBowl(g, '#FEF9C3', '#EAB308', '#FFFFFF', '#F59E0B');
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
