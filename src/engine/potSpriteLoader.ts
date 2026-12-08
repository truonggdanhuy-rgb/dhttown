import {
  POT_BY_ID,
  POT_CATALOG,
  POT_SHEET_URLS,
  PotId,
  PotRank,
} from '../data/potCatalog';

export const POT_WORLD_W = 74;
export const POT_WORLD_H = 66;

interface SheetState {
  img: HTMLImageElement | null;
  loaded: boolean;
}

const sheets: Record<PotRank, SheetState> = {
  B: { img: null, loaded: false },
  A: { img: null, loaded: false },
  S: { img: null, loaded: false },
};

const worldCanvases = new Map<PotId, HTMLCanvasElement>();
const thumbDataUrls = new Map<PotId, string>();
const listeners = new Set<() => void>();

function ensureSheetLoading(rank: PotRank) {
  const st = sheets[rank];
  if (st.img) return;
  const img = new Image();
  st.img = img;
  img.onload = () => {
    st.loaded = true;
    for (const pot of POT_CATALOG) {
      if (pot.rank !== rank) continue;
      worldCanvases.delete(pot.id);
      thumbDataUrls.delete(pot.id);
      buildWorldCanvas(pot.id);
      buildThumbDataUrl(pot.id);
    }
    for (const cb of listeners) {
      cb();
    }
  };
  img.src = POT_SHEET_URLS[rank];
}

function ensureAllSheetsLoading() {
  ensureSheetLoading('B');
  ensureSheetLoading('A');
  ensureSheetLoading('S');
}

/**
 * Safety border flood-fill to ensure zero faint white/gray fog remains
 * connected to the outer edges of any pot sprite.
 */
function stripExteriorWhiteFog(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
) {
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const visited = new Uint8Array(w * h);
  const queue: number[] = [];

  const isBgFog = (idx: number) => {
    const p = idx * 4;
    const a = d[p + 3];
    if (a < 110) return true;
    const r = d[p];
    const g = d[p + 1];
    const b = d[p + 2];
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    return a < 235 && luma > 218 && sat < 38;
  };

  for (let x = 0; x < w; x++) {
    if (isBgFog(x)) {
      visited[x] = 1;
      queue.push(x);
    }
    const bot = (h - 1) * w + x;
    if (!visited[bot] && isBgFog(bot)) {
      visited[bot] = 1;
      queue.push(bot);
    }
  }
  for (let y = 0; y < h; y++) {
    const left = y * w;
    if (!visited[left] && isBgFog(left)) {
      visited[left] = 1;
      queue.push(left);
    }
    const right = y * w + (w - 1);
    if (!visited[right] && isBgFog(right)) {
      visited[right] = 1;
      queue.push(right);
    }
  }

  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    const cx = cur % w;
    const cy = Math.floor(cur / w);
    const nbs = [
      cx > 0 ? cur - 1 : -1,
      cx < w - 1 ? cur + 1 : -1,
      cy > 0 ? cur - w : -1,
      cy < h - 1 ? cur + w : -1,
    ];
    for (const ni of nbs) {
      if (ni >= 0 && !visited[ni] && isBgFog(ni)) {
        visited[ni] = 1;
        queue.push(ni);
      }
    }
  }

  for (let i = 0; i < visited.length; i++) {
    if (visited[i]) {
      d[i * 4 + 3] = 0;
    }
  }
  ctx.putImageData(imgData, 0, 0);
}

export function getPotDrawRect(potId: PotId): {
  dx: number;
  dy: number;
  dw: number;
  dh: number;
  soilY: number;
} {
  const meta = POT_BY_ID[potId];
  const { sw, sh } = meta.crop;
  const targetRimBot = meta.rank === 'S' ? 47 : meta.rank === 'A' ? 45 : 43;
  const maxScale = Math.min((POT_WORLD_W - 2) / sw, (POT_WORLD_H - 2) / sh);
  const scale = Math.min(maxScale, targetRimBot / meta.rimFromBottom);
  const dw = Math.round(sw * scale);
  const dh = Math.round(sh * scale);
  const dx = Math.round((POT_WORLD_W - dw) / 2);
  const dy = POT_WORLD_H - dh;
  const soilY = Math.round(dy + meta.rimOffsetFromTop * scale);
  return { dx, dy, dw, dh, soilY };
}

function buildWorldCanvas(potId: PotId): HTMLCanvasElement {
  const existing = worldCanvases.get(potId);
  if (existing) return existing;

  const meta = POT_BY_ID[potId];
  const st = sheets[meta.rank];

  const c = document.createElement('canvas');
  c.width = POT_WORLD_W;
  c.height = POT_WORLD_H;
  const ctx = c.getContext('2d');

  if (ctx && st.img && st.loaded) {
    const { sx, sy, sw, sh } = meta.crop;
    const { dx, dy, dw, dh } = getPotDrawRect(potId);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(st.img, sx, sy, sw, sh, dx, dy, dw, dh);
    if (meta.rank === 'A') {
      stripExteriorWhiteFog(ctx, POT_WORLD_W, POT_WORLD_H);
    }
    worldCanvases.set(potId, c);
  }
  return c;
}

function buildThumbDataUrl(potId: PotId): string {
  const existing = thumbDataUrls.get(potId);
  if (existing) return existing;

  const meta = POT_BY_ID[potId];
  const st = sheets[meta.rank];

  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 96;
  const ctx = c.getContext('2d');

  if (ctx && st.img && st.loaded) {
    const { sx, sy, sw, sh } = meta.crop;
    const targetRimBot = meta.rank === 'S' ? 66 : meta.rank === 'A' ? 63 : 60;
    const scale = Math.min(86 / sw, 86 / sh, targetRimBot / meta.rimFromBottom);
    const dw = Math.round(sw * scale);
    const dh = Math.round(sh * scale);
    const dx = Math.round((96 - dw) / 2);
    const dy = Math.round((96 - dh) / 2);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(st.img, sx, sy, sw, sh, dx, dy, dw, dh);
    if (meta.rank === 'A') {
      stripExteriorWhiteFog(ctx, 96, 96);
    }
    const url = c.toDataURL('image/png');
    thumbDataUrls.set(potId, url);
    return url;
  }

  return '';
}

export function getPotWorldSprite(potId: PotId): HTMLCanvasElement | null {
  const meta = POT_BY_ID[potId];
  ensureSheetLoading(meta.rank);
  if (!sheets[meta.rank].loaded) return null;
  return buildWorldCanvas(potId);
}

export function getPotThumbUrl(potId: PotId): string {
  const meta = POT_BY_ID[potId];
  ensureSheetLoading(meta.rank);
  if (!sheets[meta.rank].loaded) return '';
  return buildThumbDataUrl(potId);
}

export function isPotSheetReady(rank?: PotRank): boolean {
  if (rank) {
    ensureSheetLoading(rank);
    return sheets[rank].loaded;
  }
  ensureAllSheetsLoading();
  return sheets.B.loaded && sheets.A.loaded && sheets.S.loaded;
}

export function subscribePotSheetReady(cb: () => void): () => void {
  ensureAllSheetsLoading();
  if (sheets.B.loaded || sheets.A.loaded || sheets.S.loaded) {
    cb();
  }
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
