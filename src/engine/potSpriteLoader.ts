import { POT_BY_ID, POT_CATALOG, POT_SHEET_URL, PotId } from '../data/potCatalog';

export const POT_WORLD_W = 60;
export const POT_WORLD_H = 58;

let sheetImg: HTMLImageElement | null = null;
let sheetLoaded = false;
const worldCanvases = new Map<PotId, HTMLCanvasElement>();
const thumbDataUrls = new Map<PotId, string>();
const listeners = new Set<() => void>();

function ensureSheetLoading() {
  if (sheetImg) return;
  sheetImg = new Image();
  sheetImg.onload = () => {
    sheetLoaded = true;
    worldCanvases.clear();
    thumbDataUrls.clear();
    for (const pot of POT_CATALOG) {
      buildWorldCanvas(pot.id);
      buildThumbDataUrl(pot.id);
    }
    for (const cb of listeners) {
      cb();
    }
  };
  sheetImg.src = POT_SHEET_URL;
}

function buildWorldCanvas(potId: PotId): HTMLCanvasElement {
  const existing = worldCanvases.get(potId);
  if (existing) return existing;

  const c = document.createElement('canvas');
  c.width = POT_WORLD_W;
  c.height = POT_WORLD_H;
  const ctx = c.getContext('2d');

  if (ctx && sheetImg && sheetLoaded) {
    const meta = POT_BY_ID[potId];
    const { sx, sy, sw, sh } = meta.crop;
    const scale = Math.min((POT_WORLD_W - 2) / sw, (POT_WORLD_H - 2) / sh);
    const dw = Math.round(sw * scale);
    const dh = Math.round(sh * scale);
    const dx = Math.round((POT_WORLD_W - dw) / 2);
    const dy = POT_WORLD_H - dh;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(sheetImg, sx, sy, sw, sh, dx, dy, dw, dh);
    worldCanvases.set(potId, c);
  }
  return c;
}

function buildThumbDataUrl(potId: PotId): string {
  const existing = thumbDataUrls.get(potId);
  if (existing) return existing;

  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 96;
  const ctx = c.getContext('2d');

  if (ctx && sheetImg && sheetLoaded) {
    const meta = POT_BY_ID[potId];
    const { sx, sy, sw, sh } = meta.crop;
    const scale = Math.min(84 / sw, 84 / sh);
    const dw = Math.round(sw * scale);
    const dh = Math.round(sh * scale);
    const dx = Math.round((96 - dw) / 2);
    const dy = Math.round((96 - dh) / 2);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(sheetImg, sx, sy, sw, sh, dx, dy, dw, dh);
    const url = c.toDataURL('image/png');
    thumbDataUrls.set(potId, url);
    return url;
  }

  return '';
}

export function getPotWorldSprite(potId: PotId): HTMLCanvasElement | null {
  ensureSheetLoading();
  if (!sheetLoaded) return null;
  return buildWorldCanvas(potId);
}

export function getPotThumbUrl(potId: PotId): string {
  ensureSheetLoading();
  if (!sheetLoaded) return '';
  return buildThumbDataUrl(potId);
}

export function isPotSheetReady(): boolean {
  ensureSheetLoading();
  return sheetLoaded;
}

export function subscribePotSheetReady(cb: () => void): () => void {
  ensureSheetLoading();
  if (sheetLoaded) {
    cb();
  }
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
