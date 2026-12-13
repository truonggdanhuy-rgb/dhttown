import {
  AvatarConfig,
  BASE2_CENTER_X,
  BASE2_TOP_PAD,
  CharacterAction,
} from '../types/avatar';
import { renderBase2ToCanvas } from './base2Renderer';
import { drawMountGroundVfx, getMountWorldTransform } from './mountEffects';
import { getPlayerSpriteCacheLimit, releaseCanvasMemory } from './performanceSettings';
import { drawPremiumAvatarEffects } from './premiumEffects';
import {
  RemotePlayerEntity,
  toRemoteAvatarConfig,
} from './multiplayerClient';
import {
  drawHoaThanGroundShadow,
  drawHoaThanLv3GroundCircle,
  drawHoaThanLv3Spirit,
  drawHoaThanSpiritFirePedestal,
  drawHoaThanSpiritMistAura,
} from './upgradeVfx';

export interface NameplateDrawItem {
  x: number;
  topY: number;
  name: string;
  isLocal: boolean;
}

const TALL_HEADWEAR = new Set<string>([
  'reindeer_antlers',
  'reindeer_antlers_bow',
  'santa_hat',
  'gold_crown',
  'academy_cap',
  'academy_brim_hat',
  'cat_headband',
]);

const TALL_HAIR = new Set<string>([
  'quy_ong_truyen_thong_v2_hair',
  'quy_co_truyen_thong_hair',
  'quy_co_truyen_thong_v2_hair',
  'quy_co_truyen_thong_v3_hair',
  'thuong_quan_hair',
  'phuc_than_hair',
  'ba_ba_non_la_male',
  'ba_ba_non_la_female',
  'tay_bac_hair_female',
]);

export function getAvatarNameplateOffsetY(
  config: Pick<AvatarConfig, 'headwearId' | 'hairStyle' | 'handId'>,
  action: CharacterAction
): number {
  let offset = 114;
  if (TALL_HEADWEAR.has(config.headwearId)) {
    offset = 124;
  } else if (TALL_HAIR.has(config.hairStyle)) {
    offset = 122;
  }
  if (
    action === 'phuc_than_cast' ||
    action === 'thuong_quan_cast' ||
    action === 'hoa_than_cast' ||
    action === 'jump'
  ) {
    offset += 6;
  }
  return offset;
}

export function drawOverheadPlayerNameplate(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  rawName: string,
  isLocal: boolean,
  dpr = 1,
  zoomBoost = 1
): void {
  const name = rawName.trim();
  if (!name) return;

  ctx.save();
  const fontPx = Math.max(11, Math.round(13.5 * dpr * zoomBoost));
  ctx.font = `800 ${fontPx}px "Nunito", "Plus Jakarta Sans", system-ui, -apple-system, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;

  const cx = Math.round(screenX);
  const cy = Math.round(screenY);

  // Crisp dark outline + subtle depth shadow, zero background box
  ctx.shadowColor = 'rgba(15, 23, 42, 0.52)';
  ctx.shadowBlur = Math.max(1.5, 2 * dpr);
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = Math.max(1, 1.2 * dpr);

  ctx.lineWidth = Math.max(2.8, fontPx * 0.24);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.94)';
  ctx.strokeText(name, cx, cy);

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = isLocal ? '#FEF08A' : '#FFFFFF';
  ctx.fillText(name, cx, cy);
  ctx.restore();
}

export function drawAllOverheadNameplates(
  ctx: CanvasRenderingContext2D,
  items: NameplateDrawItem[]
): void {
  if (items.length === 0) return;
  for (const item of items) {
    if (!item.isLocal) {
      drawOverheadPlayerNameplate(ctx, item.x, item.topY, item.name, false);
    }
  }
  for (const item of items) {
    if (item.isLocal) {
      drawOverheadPlayerNameplate(ctx, item.x, item.topY, item.name, true);
    }
  }
}

export function drawAllOverheadNameplatesOnScreen(
  dispCtx: CanvasRenderingContext2D,
  items: NameplateDrawItem[],
  camX: number,
  camY: number,
  viewW: number,
  viewH: number,
  canvasWidth: number,
  canvasHeight: number
): void {
  if (items.length === 0 || viewW <= 0 || viewH <= 0) return;

  const cssW = dispCtx.canvas.clientWidth;
  const dpr =
    cssW > 0
      ? Math.max(1, Math.min(3.5, canvasWidth / cssW))
      : typeof window !== 'undefined'
        ? Math.max(1, Math.min(3.5, window.devicePixelRatio || 1))
        : 1;
  const worldToScreenScale = canvasWidth / viewW;
  const zoomBoost = Math.max(
    0.94,
    Math.min(1.16, worldToScreenScale / (3.1 * dpr))
  );

  // Remote players first, local player last so local name stays cleanest on overlap
  for (let pass = 0; pass < 2; pass++) {
    const wantLocal = pass === 1;
    for (const item of items) {
      if (item.isLocal !== wantLocal) continue;
      const sx = ((item.x - camX) / viewW) * canvasWidth;
      const sy = ((item.topY - camY) / viewH) * canvasHeight + 4 * dpr;
      drawOverheadPlayerNameplate(
        dispCtx,
        sx,
        sy,
        item.name,
        item.isLocal,
        dpr,
        zoomBoost
      );
    }
  }
}

const remoteSpriteCache = new Map<string, HTMLCanvasElement>();

export function clearRemotePlayerSpriteCache(): void {
  remoteSpriteCache.forEach((c) => releaseCanvasMemory(c));
  remoteSpriteCache.clear();
}

export function drawRemoteMultiplayerPlayer(
  ctx: CanvasRenderingContext2D,
  remote: RemotePlayerEntity,
  now: number,
  tick: number,
  nameplates: NameplateDrawItem[]
): void {
  const liveCfg = toRemoteAvatarConfig(
    remote.appearance,
    remote.view,
    remote.characterName
  );
  const charLift = Math.round(remote.liftY);
  const isMountHover = liveCfg.mountId === 'jet_hoverboard';
  const isMountSkate = liveCfg.mountId === 'roller_skates';
  const act = remote.action;

  const pFrame =
    act === 'walk'
      ? isMountHover
        ? Math.floor(((tick % 560) / 560) * 8)
        : isMountSkate
          ? Math.floor(((tick % 640) / 640) * 8)
          : Math.floor(((tick % 640) / 640) * 6)
      : isMountHover && act === 'idle'
        ? Math.floor(((tick % 880) / 880) * 8)
        : act === 'wave'
          ? Math.floor(((tick % 942) / 942) * 4)
          : act === 'jump'
            ? Math.floor(((tick % 680) / 680) * 5)
            : act === 'cry'
              ? Math.floor(((tick % 840) / 840) * 4)
              : act === 'fish_bite'
                ? Math.floor(tick / 120) % 2
                : Math.floor(tick / 350) % 2;

  const pSampleTick =
    act === 'walk'
      ? isMountHover
        ? pFrame * 70 + 20
        : isMountSkate
          ? pFrame * 80 + 20
          : pFrame * 107 + 30
      : isMountHover && act === 'idle'
        ? pFrame * 110 + 20
        : act === 'wave'
          ? pFrame * 235 + 40
          : act === 'jump'
            ? pFrame * 136 + 20
            : act === 'cry'
              ? pFrame * 210 + 20
              : act === 'fish_bite'
                ? pFrame * 120 + 20
                : pFrame * 650 + 20;

  const hideShadow = remote.liftY > 0.5;
  const cacheKey = `${remote.appearanceKey}|${remote.view}|${act}|${hideShadow ? 1 : 0}|${pFrame}`;
  let frameCanvas = remoteSpriteCache.get(cacheKey);
  if (!frameCanvas) {
    frameCanvas = document.createElement('canvas');
    renderBase2ToCanvas(frameCanvas, liveCfg, 1, {
      action: act,
      tick: pSampleTick,
      skipEffects: true,
      hideShadow,
    });
    const maxSize = Math.max(48, getPlayerSpriteCacheLimit() * 3);
    if (remoteSpriteCache.size >= maxSize) {
      remoteSpriteCache.forEach((c) => releaseCanvasMemory(c));
      remoteSpriteCache.clear();
    }
    remoteSpriteCache.set(cacheKey, frameCanvas);
  }

  const scepterLv: 2 | 3 = liveCfg.handId === 'hoa_than_lv3' ? 3 : 2;
  if (remote.hoaThanIdleAura.alpha > 0.03) {
    drawHoaThanLv3GroundCircle(
      ctx,
      remote.x,
      remote.y,
      tick,
      remote.hoaThanIdleAura.alpha,
      'back',
      scepterLv
    );
  }
  if (remote.liftY > 0.5) {
    drawHoaThanGroundShadow(ctx, remote.x, remote.y, remote.liftY);
  }
  if (remote.liftY > 0.8) {
    drawHoaThanSpiritMistAura(
      ctx,
      remote.x,
      remote.y,
      remote.liftY,
      tick,
      Math.min(1, remote.liftY / 16),
      'back'
    );
    drawHoaThanSpiritFirePedestal(
      ctx,
      remote.x,
      remote.y,
      remote.liftY,
      tick,
      'back'
    );
  }

  drawMountGroundVfx(
    ctx,
    remote.mountVfx,
    liveCfg,
    remote.x,
    remote.y,
    act,
    tick,
    remote.liftY
  );

  const mt = getMountWorldTransform(liveCfg.mountId, act, tick, remote.liftY);
  const drawX = Math.round(remote.x + mt.offsetX - BASE2_CENTER_X);
  const drawY = Math.round(
    remote.y - charLift + mt.offsetY - (98 + BASE2_TOP_PAD)
  );
  ctx.drawImage(frameCanvas, drawX, drawY);

  const castElapsed =
    act === 'hoa_than_cast' ||
    act === 'thuong_quan_cast' ||
    act === 'phuc_than_cast'
      ? Math.max(0, now - remote.actionStartedAt)
      : undefined;

  drawPremiumAvatarEffects(
    ctx,
    liveCfg,
    drawX,
    drawY,
    tick,
    1,
    act,
    castElapsed
  );

  if (remote.liftY > 0.8) {
    drawHoaThanSpiritFirePedestal(
      ctx,
      remote.x,
      remote.y,
      remote.liftY,
      tick,
      'front'
    );
    drawHoaThanSpiritMistAura(
      ctx,
      remote.x,
      remote.y,
      remote.liftY,
      tick,
      Math.min(1, remote.liftY / 16),
      'front'
    );
  }
  if (remote.hoaThanIdleAura.alpha > 0.03) {
    drawHoaThanLv3GroundCircle(
      ctx,
      remote.x,
      remote.y,
      tick,
      remote.hoaThanIdleAura.alpha,
      'front',
      scepterLv
    );
  }
  if (remote.hoaThanSpirit.alpha > 0.04) {
    drawHoaThanLv3Spirit(ctx, remote.hoaThanSpirit, tick);
  }

  nameplates.push({
    x: remote.x + mt.offsetX,
    topY:
      remote.y -
      charLift +
      mt.offsetY -
      getAvatarNameplateOffsetY(liveCfg, act),
    name: remote.characterName,
    isLocal: false,
  });
}
