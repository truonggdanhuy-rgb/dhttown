import {
  AvatarConfig,
  BASE2_CENTER_X,
  BASE2_TOP_PAD,
  CharacterAction,
} from '../types/avatar';
import { renderBase2ToCanvas } from './base2Renderer';
import {
  drawMountGroundVfx,
  getMountFlightLeanAngle,
  getMountWorldTransform,
} from './mountEffects';
import { isActionSuspendingMount } from './mountRenderer';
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
import {
  AKATSUKI_CAST_DURATION_MS,
  computeAkatsukiCastFrame,
  drawAkatsukiBackEffects,
  drawAkatsukiFrontEffects,
} from './akatsukiVfx';
import {
  computeRitaEscanorCastFrame,
  drawRitaEscanorBackEffects,
  drawRitaEscanorFrontEffects,
  getRitaEscanorCastDurationMs,
  getRitaEscanorLevelFromHandId,
} from './ritaEscanorVfx';

import {
  getNameStickerSrc,
  NAME_STICKERS,
  NameStickerId,
} from '../data/nameStickers';

export interface NameplateDrawItem {
  x: number;
  topY: number;
  name: string;
  isLocal: boolean;
  stickerId?: NameStickerId | string;
}

const stickerImgCache = new Map<string, HTMLImageElement>();
let stickersPreloaded = false;

function ensureStickerPreloaded(): void {
  if (stickersPreloaded || typeof Image === 'undefined') return;
  stickersPreloaded = true;
  for (const s of NAME_STICKERS) {
    const img = new Image();
    img.src = s.src;
    stickerImgCache.set(s.id, img);
  }
}

function getLoadedStickerImage(stickerId?: string): HTMLImageElement | null {
  if (!stickerId || stickerId === 'none') return null;
  ensureStickerPreloaded();
  let img = stickerImgCache.get(stickerId);
  if (!img) {
    const src = getNameStickerSrc(stickerId);
    if (!src || typeof Image === 'undefined') return null;
    img = new Image();
    img.src = src;
    stickerImgCache.set(stickerId, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

if (typeof window !== 'undefined') {
  ensureStickerPreloaded();
}

const TALL_HEADWEAR = new Set<string>([
  'reindeer_antlers',
  'reindeer_antlers_bow',
  'santa_hat',
  'gold_crown',
  'academy_cap',
  'academy_brim_hat',
  'cat_headband',
  'pompurin_hat',
  'hellokitty_ears',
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
  'pompurin_hair_male',
  'pompurin_hair_female',
  'pompurin_bow_hair_female',
  'akatsuki_hair_male',
  'akatsuki_hair_female',
  'ninja_bun_hair',
  'kakashi_hair',
  'bunnies_hair_male',
  'cun_cookies_hair_male',
  'cun_cookies_hair_female',
  'pinkboy_hair',
  'icewinter_hair',
  'op_luffy_hair',
  'op_zoro_hair',
  'op_nami_hair',
  'op_hancock_hair',
  'op_shanks_hair',
  'snowman_hair_female',
  'snowman_hair_male',
  'snowman_v2_hair_male',
  'snowman_v2_hair_female',
  'nh_chom_dua_nau',
  'startea_hair_female',
  'nau_ngot_ngao_v1_hair',
  'nau_ngot_ngao_v2_hair',
  'giai_nhan_v1_hair',
  'giai_nhan_v2_hair',
  'thien_menh_hair',
  'cao_boi_hair',
]);

export function getAvatarNameplateOffsetY(
  config: Pick<AvatarConfig, 'headwearId' | 'hairStyle' | 'handId'> & {
    mountId?: AvatarConfig['mountId'];
  },
  action: CharacterAction
): number {
  let offset = 114;
  if (TALL_HEADWEAR.has(config.headwearId)) {
    offset = 124;
  } else if (TALL_HAIR.has(config.hairStyle)) {
    offset = 122;
  }
  if (!isActionSuspendingMount(action)) {
    if (config.mountId === 'dandelion_mount') {
      offset = Math.max(offset + 28, 146);
    } else if (config.mountId === 'spring_broom') {
      offset += 14;
    } else if (config.mountId === 'cuu_kiem_hoang_kim') {
      offset = Math.max(offset + 56, 188);
    } else if (config.mountId === 'crystal_flower') {
      offset = Math.max(offset + 72, 196);
    } else if (config.mountId === 'lung_nguyet_toa') {
      offset = Math.max(offset + 52, 168);
    }
  }
  if (
    action === 'phuc_than_cast' ||
    action === 'thuong_quan_cast' ||
    action === 'akatsuki_cast' ||
    action === 'rita_escanor_cast' ||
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
  _zoomBoost = 1,
  stickerId?: string
): void {
  const name = rawName.trim();
  if (!name) return;

  ctx.save();
  const fontPx = Math.max(10, Math.round(11.5 * dpr));
  ctx.font = `700 ${fontPx}px "Nunito", "Plus Jakarta Sans", system-ui, -apple-system, sans-serif`;
  ctx.textBaseline = 'bottom';

  const cx = Math.round(screenX);
  const cy = Math.round(screenY);
  const stickerImg = getLoadedStickerImage(stickerId);

  if (stickerImg) {
    const stickerPx = Math.max(14, Math.round(15.5 * dpr));
    const gap = Math.max(2, Math.round(3 * dpr));
    const textWidth = ctx.measureText(name).width;
    const totalWidth = stickerPx + gap + textWidth;
    const leftX = Math.round(cx - totalWidth / 2);
    const stickerY = Math.round(cy - stickerPx + Math.round(1.5 * dpr));

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.shadowColor = 'rgba(15, 23, 42, 0.28)';
    ctx.shadowBlur = Math.max(1, 1.5 * dpr);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = Math.max(0.5, 0.8 * dpr);
    ctx.drawImage(stickerImg, leftX, stickerY, stickerPx, stickerPx);
    ctx.restore();

    ctx.shadowColor = 'rgba(15, 23, 42, 0.36)';
    ctx.shadowBlur = Math.max(1, 1.5 * dpr);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = Math.max(0.8, 1 * dpr);
    ctx.textAlign = 'left';
    ctx.fillStyle = isLocal ? '#FEF08A' : '#FFFFFF';
    ctx.fillText(name, leftX + stickerPx + gap, cy);
  } else {
    // Subtle soft drop shadow only (no dark outline/border), crisp fixed-size text
    ctx.shadowColor = 'rgba(15, 23, 42, 0.36)';
    ctx.shadowBlur = Math.max(1, 1.5 * dpr);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = Math.max(0.8, 1 * dpr);
    ctx.textAlign = 'center';
    ctx.fillStyle = isLocal ? '#FEF08A' : '#FFFFFF';
    ctx.fillText(name, cx, cy);
  }

  ctx.restore();
}

export function drawAllOverheadNameplates(
  ctx: CanvasRenderingContext2D,
  items: NameplateDrawItem[]
): void {
  if (items.length === 0) return;
  for (const item of items) {
    if (!item.isLocal) {
      drawOverheadPlayerNameplate(
        ctx,
        item.x,
        item.topY,
        item.name,
        false,
        1,
        1,
        item.stickerId
      );
    }
  }
  for (const item of items) {
    if (item.isLocal) {
      drawOverheadPlayerNameplate(
        ctx,
        item.x,
        item.topY,
        item.name,
        true,
        1,
        1,
        item.stickerId
      );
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
      ? Math.max(0.5, Math.min(3.5, canvasWidth / cssW))
      : typeof window !== 'undefined'
        ? Math.max(0.5, Math.min(3.5, window.devicePixelRatio || 1))
        : 1;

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
        1,
        item.stickerId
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
  nameplates: NameplateDrawItem[],
  isSelected = false
): void {
  const liveCfg = toRemoteAvatarConfig(
    remote.appearance,
    remote.view,
    remote.characterName
  );
  const charLift = Math.round(remote.liftY);
  const isMountHover =
    liveCfg.mountId === 'jet_hoverboard' ||
    liveCfg.mountId === 'dandelion_mount' ||
    liveCfg.mountId === 'spring_broom' ||
    liveCfg.mountId === 'cuu_kiem_hoang_kim' ||
    liveCfg.mountId === 'crystal_flower' ||
    liveCfg.mountId === 'lung_nguyet_toa';
  const isMountSkate = liveCfg.mountId === 'roller_skates';
  const act = remote.action;

  const akatsukiRemoteElapsed =
    act === 'akatsuki_cast'
      ? Math.max(0, Math.min(AKATSUKI_CAST_DURATION_MS - 1, now - remote.actionStartedAt))
      : undefined;
  const akatsukiRemoteFrame =
    akatsukiRemoteElapsed !== undefined
      ? computeAkatsukiCastFrame(akatsukiRemoteElapsed)
      : null;

  const ritaRemoteTier = getRitaEscanorLevelFromHandId(liveCfg.handId);
  const ritaRemoteElapsed =
    act === 'rita_escanor_cast'
      ? Math.max(
          0,
          Math.min(
            getRitaEscanorCastDurationMs(ritaRemoteTier) - 1,
            now - remote.actionStartedAt
          )
        )
      : undefined;
  const ritaRemoteFrame =
    ritaRemoteElapsed !== undefined
      ? computeRitaEscanorCastFrame(ritaRemoteElapsed, ritaRemoteTier)
      : null;

  const pFrame =
    akatsukiRemoteFrame
      ? akatsukiRemoteFrame.pFrame
      : ritaRemoteFrame
        ? ritaRemoteFrame.pFrame
      : act === 'walk'
        ? isMountHover
          ? Math.floor(((tick % 560) / 560) * 8)
          : isMountSkate
            ? Math.floor(((tick % 640) / 640) * 8)
            : Math.floor(((tick % 640) / 640) * 6)
        : (isMountHover || liveCfg.backId === 'spider_legs' || liveCfg.backId === 'spider_legs_white') && act === 'idle'
          ? Math.floor(((tick % 960) / 960) * 8)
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
    akatsukiRemoteFrame
      ? akatsukiRemoteFrame.pSampleTick
      : ritaRemoteFrame
        ? ritaRemoteFrame.pSampleTick
      : act === 'walk'
        ? isMountHover
          ? pFrame * 70 + 20
          : isMountSkate
            ? pFrame * 80 + 20
            : pFrame * 107 + 30
        : (isMountHover || liveCfg.backId === 'spider_legs' || liveCfg.backId === 'spider_legs_white') && act === 'idle'
          ? pFrame * 120 + 20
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
  if (isSelected) {
    const pulse = (Math.sin((tick / 260) * Math.PI) + 1) * 0.5;
    ctx.save();
    ctx.globalAlpha = 0.55 + pulse * 0.3;
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(remote.x, remote.y + 1, 18 + pulse * 2, 7 + pulse * 0.8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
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
  if (akatsukiRemoteElapsed !== undefined) {
    drawAkatsukiBackEffects(ctx, remote.x, remote.y, akatsukiRemoteElapsed);
  }
  if (ritaRemoteElapsed !== undefined) {
    drawRitaEscanorBackEffects(
      ctx,
      remote.x,
      remote.y,
      remote.view,
      ritaRemoteElapsed,
      ritaRemoteTier
    );
  }
  const castElapsed =
    act === 'hoa_than_cast' ||
    act === 'thuong_quan_cast' ||
    act === 'phuc_than_cast' ||
    act === 'akatsuki_cast' ||
    act === 'rita_escanor_cast'
      ? Math.max(0, now - remote.actionStartedAt)
      : undefined;

  const flightLean =
    remote.liftY <= 1.5
      ? getMountFlightLeanAngle(liveCfg.mountId, act, remote.dirX, tick)
      : 0;
  if (flightLean !== 0) {
    const pivotX = Math.round(remote.x + mt.offsetX);
    const pivotY = Math.round(remote.y - charLift + mt.offsetY - 36);
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(flightLean);
    ctx.translate(-pivotX, -pivotY);
  }
  ctx.drawImage(frameCanvas, drawX, drawY);
  drawPremiumAvatarEffects(
    ctx,
    liveCfg,
    drawX,
    drawY,
    tick,
    1,
    act,
    castElapsed,
    false,
    remote.mountVfx
  );
  if (flightLean !== 0) {
    ctx.restore();
  }
  if (akatsukiRemoteElapsed !== undefined) {
    drawAkatsukiFrontEffects(ctx, remote.x, remote.y, akatsukiRemoteElapsed);
  }
  if (ritaRemoteElapsed !== undefined) {
    drawRitaEscanorFrontEffects(
      ctx,
      remote.x,
      remote.y,
      remote.view,
      ritaRemoteElapsed,
      ritaRemoteTier
    );
  }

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
    stickerId: liveCfg.nameStickerId,
  });
}
