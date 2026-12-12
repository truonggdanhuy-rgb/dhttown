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
  worldX: number,
  headTopY: number,
  rawName: string,
  isLocal: boolean
): void {
  const name = rawName.trim();
  if (!name) return;

  ctx.save();
  ctx.font = '700 10px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const metrics = ctx.measureText(name);
  const padX = 6;
  const boxW = Math.ceil(metrics.width) + padX * 2;
  const boxH = 16;
  const cx = Math.round(worldX);
  const cy = Math.round(headTopY);
  const rx = Math.round(cx - boxW / 2);
  const ry = Math.round(cy - boxH / 2);

  // Subtle drop shadow + dark readable backing (zero-pill crisp 4px rounded plate)
  ctx.fillStyle = isLocal ? 'rgba(15, 23, 42, 0.84)' : 'rgba(15, 23, 42, 0.76)';
  ctx.beginPath();
  ctx.roundRect(rx, ry, boxW, boxH, 4);
  ctx.fill();

  ctx.lineWidth = 1;
  ctx.strokeStyle = isLocal
    ? 'rgba(253, 224, 71, 0.65)'
    : 'rgba(255, 255, 255, 0.28)';
  ctx.stroke();

  // Crisp dark text outline + bright foreground fill
  ctx.fillStyle = '#0F172A';
  ctx.fillText(name, cx, cy + 1);
  ctx.fillStyle = isLocal ? '#FEF08A' : '#FFFFFF';
  ctx.fillText(name, cx, cy);
  ctx.restore();
}

export function drawAllOverheadNameplates(
  ctx: CanvasRenderingContext2D,
  items: NameplateDrawItem[]
): void {
  if (items.length === 0) return;
  // Draw remote nameplates first so local player's nameplate stays cleanest on overlap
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
