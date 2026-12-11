/**
 * Sharp-bilinear / bandlimited viewport blit for pixel-art & illustrated 2D worlds.
 *
 * Prevents both zoom-out aliasing ("vỡ nét" from dropping 1px rows/cols with
 * nearest-neighbor downscaling) and subpixel camera-pan shimmer ("nhiễu động")
 * while keeping zoomed-in pixel art crisp inside each texel.
 *
 * When `fastMode` is enabled (Low Quality / 2GB RAM / auto-throttled devices),
 * bypasses the intermediate upsample buffer completely for zero extra VRAM and
 * ultra-fast 1-pass hardware blitting.
 */
export function blitViewportSmooth(
  dispCtx: CanvasRenderingContext2D,
  dstW: number,
  dstH: number,
  srcCanvas: HTMLCanvasElement,
  srcX: number,
  srcY: number,
  srcW: number,
  srcH: number,
  upBuf: HTMLCanvasElement,
  fastMode = false
): void {
  dispCtx.clearRect(0, 0, dstW, dstH);
  if (dstW <= 0 || dstH <= 0 || srcW <= 0 || srcH <= 0) return;

  const safeX = Math.max(0, srcX);
  const safeY = Math.max(0, srcY);
  const safeW = Math.max(1, Math.min(srcW, srcCanvas.width - safeX));
  const safeH = Math.max(1, Math.min(srcH, srcCanvas.height - safeY));

  if (fastMode) {
    if (upBuf.width !== 0 || upBuf.height !== 0) {
      upBuf.width = 0;
      upBuf.height = 0;
    }
    dispCtx.imageSmoothingEnabled = false;
    dispCtx.drawImage(srcCanvas, safeX, safeY, safeW, safeH, 0, 0, dstW, dstH);
    return;
  }

  const displayScale = dstW / safeW;

  // Zoomed out or ~1:1: direct medium-quality filtering prevents line breakup without stalling old GPUs
  if (displayScale <= 1.25) {
    if (upBuf.width !== 0 || upBuf.height !== 0) {
      upBuf.width = 0;
      upBuf.height = 0;
    }
    dispCtx.imageSmoothingEnabled = true;
    dispCtx.imageSmoothingQuality = 'medium';
    dispCtx.drawImage(srcCanvas, safeX, safeY, safeW, safeH, 0, 0, dstW, dstH);
    return;
  }

  // Zoomed in: cap intermediate upsample buffer to <= 1920x1200 so 2x HD world buffers
  // (such as HouseGameplayCanvas) never blow up to 4K/6K textures on low-RAM GPUs.
  const desiredScale = displayScale > 2.25 ? 3 : 2;
  const ix = Math.floor(safeX);
  const iy = Math.floor(safeY);
  const sliceW = Math.max(1, Math.min(srcCanvas.width - ix, Math.ceil(safeX - ix + safeW) + 1));
  const sliceH = Math.max(1, Math.min(srcCanvas.height - iy, Math.ceil(safeY - iy + safeH) + 1));

  let upScale = desiredScale;
  while (upScale > 1 && (sliceW * upScale > 1920 || sliceH * upScale > 1200)) {
    upScale--;
  }

  if (upScale <= 1) {
    if (upBuf.width !== 0 || upBuf.height !== 0) {
      upBuf.width = 0;
      upBuf.height = 0;
    }
    dispCtx.imageSmoothingEnabled = true;
    dispCtx.imageSmoothingQuality = 'medium';
    dispCtx.drawImage(srcCanvas, safeX, safeY, safeW, safeH, 0, 0, dstW, dstH);
    return;
  }

  const targetUpW = sliceW * upScale;
  const targetUpH = sliceH * upScale;
  if (upBuf.width !== targetUpW || upBuf.height !== targetUpH) {
    upBuf.width = targetUpW;
    upBuf.height = targetUpH;
  }

  const uCtx = upBuf.getContext('2d');
  if (!uCtx) {
    dispCtx.imageSmoothingEnabled = true;
    dispCtx.imageSmoothingQuality = 'medium';
    dispCtx.drawImage(srcCanvas, safeX, safeY, safeW, safeH, 0, 0, dstW, dstH);
    return;
  }

  uCtx.imageSmoothingEnabled = false;
  uCtx.clearRect(0, 0, targetUpW, targetUpH);
  uCtx.drawImage(srcCanvas, ix, iy, sliceW, sliceH, 0, 0, targetUpW, targetUpH);

  const subX = (safeX - ix) * upScale;
  const subY = (safeY - iy) * upScale;
  const subW = Math.min(safeW * upScale, targetUpW - subX);
  const subH = Math.min(safeH * upScale, targetUpH - subY);

  dispCtx.imageSmoothingEnabled = true;
  dispCtx.imageSmoothingQuality = 'medium';
  dispCtx.drawImage(upBuf, subX, subY, subW, subH, 0, 0, dstW, dstH);
}
