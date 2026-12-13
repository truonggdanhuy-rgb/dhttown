import { CharacterAction, MountId } from '../types/avatar';

export interface MountMotionMetrics {
  active: boolean;
  mountId: MountId;
  bodyYOffset: number;
  headYOffset: number;
  leftLegDx: number;
  rightLegDx: number;
  leftLegDyOverride: number | null;
  rightLegDyOverride: number | null;
  boardLiftPx: number;
  boardTiltPx: number;
  wheelFrame: number;
  pulsePhase: number;
  useHoverStanceArms: boolean;
  useSkatingStanceArms: boolean;
}

const INACTIVE_METRICS: MountMotionMetrics = {
  active: false,
  mountId: 'none',
  bodyYOffset: 0,
  headYOffset: 0,
  leftLegDx: 0,
  rightLegDx: 0,
  leftLegDyOverride: null,
  rightLegDyOverride: null,
  boardLiftPx: 0,
  boardTiltPx: 0,
  wheelFrame: 0,
  pulsePhase: 0,
  useHoverStanceArms: false,
  useSkatingStanceArms: false,
};

export function isActionSuspendingMount(action: CharacterAction): boolean {
  return (
    action === 'jump' ||
    action === 'cheer' ||
    action === 'wave' ||
    action === 'cry' ||
    action === 'sit' ||
    action === 'feed' ||
    action === 'hoa_than_cast' ||
    action === 'hoa_than_spirit_fly' ||
    action === 'thuong_quan_cast' ||
    action === 'phuc_than_cast' ||
    action === 'akatsuki_cast' ||
    action === 'rita_escanor_cast'
  );
}

export function isActionSuspendingHandItem(action: CharacterAction): boolean {
  return (
    action === 'jump' ||
    action === 'cheer' ||
    action === 'wave' ||
    action === 'cry' ||
    action === 'thuong_quan_cast' ||
    action === 'phuc_than_cast' ||
    action === 'akatsuki_cast' ||
    action === 'feed' ||
    action === 'serve_cloche'
  );
}

export function isMountVisibleForAction(
  mountId: MountId | undefined,
  action: CharacterAction
): boolean {
  if (!mountId || mountId === 'none') return false;
  if (isActionSuspendingMount(action)) {
    return false;
  }
  return true;
}

export function getMountMotionMetrics(
  mountId: MountId | undefined,
  action: CharacterAction,
  tick: number
): MountMotionMetrics {
  if (!mountId || mountId === 'none' || !isMountVisibleForAction(mountId, action)) {
    return INACTIVE_METRICS;
  }

  if (mountId === 'roller_skates') {
    const isMoving = action === 'walk' || action === 'serve_cloche';
    if (isMoving) {
      // Smooth two-foot carving glide: zero vertical leg lifting/stepping, continuous rolling S-carve
      const skatePhase = (tick % 640) / 640;
      const carve = Math.sin(skatePhase * Math.PI * 2);
      const kneeDip = Math.round((1 - Math.cos(skatePhase * Math.PI * 4)) * 0.5);
      const swayShift = Math.round(carve * 1.2);
      return {
        active: true,
        mountId,
        bodyYOffset: -8 + kneeDip,
        headYOffset: -8 + kneeDip,
        leftLegDx: -2 + swayShift,
        rightLegDx: 2 + swayShift,
        leftLegDyOverride: 0,
        rightLegDyOverride: 0,
        boardLiftPx: 8,
        boardTiltPx: 0,
        wheelFrame: Math.floor(skatePhase * 4) % 4,
        pulsePhase: skatePhase,
        useHoverStanceArms: false,
        useSkatingStanceArms: true,
      };
    }

    return {
      active: true,
      mountId,
      bodyYOffset: -8,
      headYOffset: -8,
      leftLegDx: -2,
      rightLegDx: 2,
      leftLegDyOverride: action === 'idle' ? 0 : null,
      rightLegDyOverride: action === 'idle' ? 0 : null,
      boardLiftPx: 8,
      boardTiltPx: 0,
      wheelFrame: 0,
      pulsePhase: (tick % 1200) / 1200,
      useHoverStanceArms: false,
      useSkatingStanceArms: false,
    };
  }

  // Ván Phản Lực (Rank S) — air-cushion hover + rhythmic knee pump ("nhún nhẹ") + smooth deck carve
  const isMoving = action === 'walk' || action === 'serve_cloche';
  const periodMs = isMoving ? 560 : 880;
  const phase = (tick % periodMs) / periodMs;
  const angle = phase * Math.PI * 2;

  const boardFloat = Math.sin(angle) * (isMoving ? 1.8 : 1.5);
  const boardLiftPx = Math.round(8 + boardFloat);

  const pumpWave = Math.sin(angle - 0.85);
  const riderPump = Math.round(((pumpWave + 1) * 0.5) * (isMoving ? 2.2 : 1.8));

  const bodyLift = boardLiftPx - riderPump;
  const boardTiltPx = Math.round(Math.sin(angle) * (isMoving ? 0.9 : 0.7));

  return {
    active: true,
    mountId: 'jet_hoverboard',
    bodyYOffset: -bodyLift,
    headYOffset: -bodyLift,
    leftLegDx: -3,
    rightLegDx: 3,
    leftLegDyOverride: -1 - riderPump,
    rightLegDyOverride: boardTiltPx - riderPump,
    boardLiftPx,
    boardTiltPx,
    wheelFrame: Math.floor(((tick % 480) / 480) * 4) % 4,
    pulsePhase: (tick % 720) / 720,
    useHoverStanceArms:
      action === 'idle' || action === 'walk' || action === 'jump',
    useSkatingStanceArms: false,
  };
}

function drawDetailedRedWhiteWheel(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  wheelFrame: number
) {
  const px = (x: number, y: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(wx + x), Math.round(wy + y), 1, 1);
  };
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(wx + x), Math.round(wy + y), w, h);
  };

  // Detailed 6x6 Pixel HD circular Red & White roller wheel with steel hub & rotating spoke highlight
  rect(1, 0, 4, 1, '#1B120E');
  rect(0, 1, 6, 4, '#1B120E');
  rect(1, 5, 4, 1, '#1B120E');

  // Deep & bright red urethane tire ring
  rect(1, 1, 4, 4, '#DC2626');
  rect(2, 0, 2, 1, '#B91C1C'); // upper arch fullness inside rounded edge
  rect(1, 1, 2, 1, '#F87171'); // glossy upper-left highlight
  px(1, 1, '#FCA5A5');
  rect(1, 4, 4, 1, '#991B1B'); // lower tire shade

  // Prominent crisp white wheel rim + metallic ball bearing core (2x2 center)
  rect(2, 2, 2, 2, '#FFFFFF');
  px(2, 1, '#F8FAFC');
  px(2, 4, '#E2E8F0');
  px(1, 2, '#F1F5F9');
  px(4, 3, '#E2E8F0');
  // Steel axle bearing glint rotating smoothly across frames
  if (wheelFrame === 0) {
    px(2, 2, '#94A3B8');
    px(3, 3, '#FFFFFF');
    px(4, 2, '#FCA5A5');
  } else if (wheelFrame === 1) {
    px(3, 2, '#94A3B8');
    px(2, 3, '#FFFFFF');
    px(3, 4, '#FFFFFF');
  } else if (wheelFrame === 2) {
    px(3, 3, '#94A3B8');
    px(2, 2, '#FFFFFF');
    px(1, 3, '#FCA5A5');
  } else {
    px(2, 3, '#94A3B8');
    px(3, 2, '#FFFFFF');
    px(2, 1, '#FFFFFF');
  }
}

function drawRollerSkateUnderUnit(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  wheelFrame: number,
  isBack: boolean
) {
  const px = (x: number, y: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(ox + x), Math.round(oy + y), 1, 1);
  };
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(ox + x), Math.round(oy + y), w, h);
  };

  // 13 x 10 Pixel HD Red & White roller skate undercarriage (big, detailed quad/inline profile)
  // Upper white/red chassis sole & metallic axle truck plate (y = 0..3)
  rect(0, 0, 13, 4, '#1B120E');
  rect(1, 0, 11, 1, '#FFFFFF');
  rect(2, 0, 9, 1, '#F8FAFC');
  rect(1, 1, 11, 2, '#DC2626');
  rect(2, 1, 9, 1, '#EF4444');
  // Steel wheel trucks & mounting bolts
  rect(2, 2, 2, 2, '#CBD5E1');
  rect(9, 2, 2, 2, '#CBD5E1');
  px(2, 2, '#FFFFFF');
  px(9, 2, '#FFFFFF');
  px(6, 2, '#94A3B8'); // center bridge rivet

  // Rubber toe brake bumper (bright red-white contrast on front/outer end)
  const brakeX = isBack ? 11 : 0;
  rect(brakeX, 2, 2, 2, '#FFFFFF');
  px(brakeX, 3, '#E2E8F0');

  // Pair of large 6x6 Pixel HD Red & White wheels (y = 3..8)
  drawDetailedRedWhiteWheel(ctx, ox + 0, oy + 3, wheelFrame);
  drawDetailedRedWhiteWheel(ctx, ox + 7, oy + 3, (wheelFrame + 1) % 4);
}

function drawRollerSkateOverShoe(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  isBack: boolean
) {
  const px = (x: number, y: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(ox + x), Math.round(oy + y), 1, 1);
  };
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(ox + x), Math.round(oy + y), w, h);
  };

  // Crisp Red & White Pixel HD skate shell / buckle strap wrapping cleanly onto the lower shoe
  // Covers y = -4..0 relative to lLegBottom (ox = lLegX - 6.5, width 13)
  rect(1, -4, 11, 5, '#1B120E');
  // Crisp white upper skate cuff & side panel
  rect(2, -3, 9, 3, '#FFFFFF');
  rect(3, -3, 7, 1, '#F8FAFC');
  // Bold red racing stripe, toe guard & ankle buckle strap
  rect(2, -2, 3, 2, '#DC2626');
  rect(8, -2, 3, 2, '#DC2626');
  px(9, -2, '#F87171');
  rect(4, -3, 5, 1, '#EF4444'); // white-bordered red speed strap across instep
  px(6, -3, '#FDE047'); // tiny metallic buckle clasp
  // Crisp white sole lip joining seamlessly to undercarriage
  rect(1, 0, 11, 1, '#FFFFFF');
  px(isBack ? 10 : 2, -1, '#E2E8F0');
}

function drawJetHoverboardPixelArt(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  deckBaseY: number,
  tick: number,
  isBack: boolean,
  tiltPx: number
) {
  const px = (x: number, y: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  };
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };

  const pulseStep = Math.floor(tick / 110) % 8;
  const flashFast = Math.floor(tick / 90) % 2 === 0;
  const rotorSpin = Math.floor(tick / 80) % 4;

  const yL = deckBaseY + tiltPx;
  const yR = deckBaseY - tiltPx;
  const yM = deckBaseY;

  const OUT = '#090D16';
  const DARK = '#111827';
  const DECK = '#1E293B';
  const HI = '#334155';
  const CYAN_DARK = '#0284C7';
  const CYAN = '#22D3EE';
  const BLUE_NEON = '#38BDF8';
  const CYAN_BRIGHT = '#A5F3FC';
  const WHITE = '#FFFFFF';

  const drawRepulsorDisc = (dx: number, dy: number, phaseOffset: number) => {
    const activeGlow = (pulseStep + phaseOffset) % 4 < 2;
    const ringCol = activeGlow ? CYAN : BLUE_NEON;
    const glintCol = activeGlow && flashFast ? WHITE : CYAN_BRIGHT;

    rect(dx + 2, dy, 7, 1, OUT);
    rect(dx + 1, dy + 1, 9, 1, OUT);
    rect(dx, dy + 2, 11, 3, OUT);
    rect(dx + 1, dy + 5, 9, 1, OUT);
    rect(dx + 2, dy + 6, 7, 1, OUT);

    rect(dx + 2, dy + 1, 7, 1, ringCol);
    rect(dx + 1, dy + 2, 9, 3, ringCol);
    rect(dx + 2, dy + 5, 7, 1, CYAN_DARK);

    rect(dx + 3, dy + 2, 5, 3, DARK);
    rect(dx + 2, dy + 3, 7, 1, DARK);

    rect(dx + 4, dy + 3, 3, 1, CYAN);
    px(dx + 5, dy + 3, glintCol);

    if (rotorSpin === 0) {
      rect(dx + 3, dy + 1, 2, 1, WHITE);
      px(dx + 7, dy + 5, CYAN_BRIGHT);
    } else if (rotorSpin === 1) {
      rect(dx + 8, dy + 2, 2, 1, WHITE);
      px(dx + 2, dy + 4, CYAN_BRIGHT);
    } else if (rotorSpin === 2) {
      rect(dx + 6, dy + 5, 2, 1, WHITE);
      px(dx + 3, dy + 1, CYAN_BRIGHT);
    } else {
      rect(dx + 1, dy + 3, 2, 1, WHITE);
      px(dx + 7, dy + 1, CYAN_BRIGHT);
    }
  };

  drawRepulsorDisc(centerX - 23, yL - 6, 0);
  drawRepulsorDisc(centerX + 12, yR - 6, 2);

  for (const nx of [centerX - 11, centerX + 7]) {
    rect(nx, yM - 5, 4, 3, OUT);
    rect(nx + 1, yM - 4, 2, 2, isBack ? '#F97316' : '#475569');
    px(nx + 1, yM - 4, isBack ? '#FEF08A' : '#94A3B8');
  }

  rect(centerX - 18, yL - 2, 6, 2, OUT);
  rect(centerX - 17, yL - 1, 5, 1, CYAN_DARK);
  rect(centerX + 12, yR - 2, 6, 2, OUT);
  rect(centerX + 12, yR - 1, 5, 1, CYAN_DARK);

  const dx = centerX - 19;
  const dy = yM - 5;

  rect(dx + 3, dy, 32, 1, OUT);
  rect(dx + 1, dy + 1, 36, 1, OUT);
  rect(dx, dy + 2, 38, 6, OUT);
  rect(dx + 1, dy + 8, 36, 2, OUT);
  rect(dx + 3, dy + 10, 32, 1, OUT);

  rect(dx + 2, dy + 7, 34, 2, DARK);
  rect(dx + 4, dy + 9, 30, 1, '#0F172A');

  rect(dx + 3, dy + 1, 32, 1, CYAN_DARK);
  rect(dx + 1, dy + 2, 36, 5, CYAN);
  rect(dx + 2, dy + 7, 34, 1, CYAN_DARK);

  rect(dx + 4, dy + 2, 30, 1, HI);
  rect(dx + 3, dy + 3, 32, 3, DECK);
  rect(dx + 4, dy + 6, 30, 1, DARK);

  rect(dx + 13, dy + 4, 12, 1, CYAN_DARK);
  rect(dx + 17, dy + 3, 4, 3, CYAN);
  rect(dx + 18, dy + 4, 2, 1, flashFast ? WHITE : CYAN_BRIGHT);

  for (const padX of [dx + 5, dx + 26]) {
    rect(padX + 1, dy + 2, 5, 1, CYAN);
    rect(padX, dy + 3, 7, 3, CYAN);
    rect(padX + 1, dy + 6, 5, 1, CYAN_DARK);
    rect(padX + 1, dy + 3, 5, 3, DARK);
    rect(padX + 2, dy + 4, 3, 1, flashFast ? CYAN_BRIGHT : CYAN);
  }

  const chaseX = dx + 4 + ((pulseStep * 4) % 28);
  rect(chaseX, dy + 7, 3, 1, WHITE);
  px(chaseX + 1, dy + 6, CYAN_BRIGHT);
  const chaseX2 = dx + 31 - ((pulseStep * 4) % 28);
  rect(chaseX2, dy + 1, 2, 1, CYAN_BRIGHT);

  drawRepulsorDisc(centerX - 26, yL + 1, 1);
  drawRepulsorDisc(centerX + 15, yR + 1, 3);

  rect(centerX - 18, yL + 2, 5, 2, OUT);
  rect(centerX - 17, yL + 2, 4, 1, CYAN);
  rect(centerX + 13, yR + 2, 5, 2, OUT);
  rect(centerX + 13, yR + 2, 4, 1, CYAN);
}

export function drawMountUnderRider(
  ctx: CanvasRenderingContext2D,
  sidePad: number,
  topPad: number,
  metrics: MountMotionMetrics,
  lLegX: number,
  rLegX: number,
  lLegBottom: number,
  rLegBottom: number,
  tick: number,
  isBack: boolean
) {
  if (!metrics.active) return;

  if (metrics.mountId === 'roller_skates') {
    const lOx = Math.round(lLegX - 6.5 + sidePad);
    const lOy = Math.round(lLegBottom + topPad);
    const rOx = Math.round(rLegX - 6.5 + sidePad);
    const rOy = Math.round(rLegBottom + topPad);

    drawRollerSkateUnderUnit(ctx, lOx, lOy, metrics.wheelFrame, isBack);
    drawRollerSkateUnderUnit(ctx, rOx, rOy, metrics.wheelFrame, isBack);
    return;
  }

  if (metrics.mountId === 'jet_hoverboard') {
    const centerX = 48 + sidePad;
    const deckBaseY = 98 - metrics.boardLiftPx + topPad;
    drawJetHoverboardPixelArt(
      ctx,
      centerX,
      deckBaseY,
      tick,
      isBack,
      metrics.boardTiltPx
    );
  }
}

export function drawMountOverRider(
  ctx: CanvasRenderingContext2D,
  sidePad: number,
  topPad: number,
  metrics: MountMotionMetrics,
  lLegX: number,
  rLegX: number,
  lLegBottom: number,
  rLegBottom: number,
  isBack: boolean
) {
  if (!metrics.active) return;
  if (metrics.mountId === 'roller_skates') {
    const lOx = Math.round(lLegX - 6.5 + sidePad);
    const lOy = Math.round(lLegBottom + topPad);
    const rOx = Math.round(rLegX - 6.5 + sidePad);
    const rOy = Math.round(rLegBottom + topPad);
    drawRollerSkateOverShoe(ctx, lOx, lOy, isBack);
    drawRollerSkateOverShoe(ctx, rOx, rOy, isBack);
  }
}

// ============================================================================
// CRISP PIXEL HD SHOP & PHONE THUMBNAILS (6 SLOTS)
// ============================================================================

const thumbCache = new Map<string, string>();

function drawRollerSkatesThumb(ctx: CanvasRenderingContext2D) {
  const px = (x: number, y: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  };
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };

  const drawSingleSkate = (ox: number, oy: number) => {
    rect(ox + 2, oy + 20, 20, 2, 'rgba(15, 23, 42, 0.16)');

    rect(ox + 4, oy + 1, 10, 1, '#1B120E');
    rect(ox + 3, oy + 2, 11, 9, '#1B120E');
    rect(ox + 3, oy + 9, 17, 6, '#1B120E');
    rect(ox + 18, oy + 11, 4, 4, '#1B120E');

    rect(ox + 5, oy + 2, 8, 2, '#FFFFFF');
    rect(ox + 4, oy + 4, 8, 5, '#FFFFFF');
    rect(ox + 4, oy + 9, 12, 4, '#F8FAFC');
    rect(ox + 4, oy + 4, 2, 9, '#DC2626');
    rect(ox + 15, oy + 10, 5, 3, '#DC2626');
    rect(ox + 18, oy + 11, 3, 2, '#EF4444');
    rect(ox + 7, oy + 6, 4, 2, '#DC2626');
    px(ox + 8, oy + 6, '#FCA5A5');
    rect(ox + 12, oy + 4, 1, 1, '#1B120E');
    rect(ox + 12, oy + 6, 1, 1, '#1B120E');
    rect(ox + 13, oy + 8, 1, 1, '#1B120E');

    rect(ox + 3, oy + 13, 18, 2, '#1B120E');
    rect(ox + 4, oy + 13, 16, 1, '#CBD5E1');
    rect(ox + 4, oy + 14, 16, 1, '#DC2626');

    for (const wx of [4, 10, 16]) {
      rect(ox + wx + 1, oy + 15, 3, 5, '#1B120E');
      rect(ox + wx, oy + 16, 5, 3, '#1B120E');
      rect(ox + wx + 1, oy + 16, 3, 3, '#DC2626');
      px(ox + wx + 1, oy + 16, '#F87171');
      px(ox + wx + 2, oy + 18, '#991B1B');
      px(ox + wx + 2, oy + 17, '#FFFFFF');
      px(ox + wx + 1, oy + 17, '#F1F5F9');
      px(ox + wx + 3, oy + 17, '#F1F5F9');
    }
  };

  drawSingleSkate(11, 5);
  drawSingleSkate(29, 10);

  rect(4, 18, 5, 1, '#7DD3FC');
  rect(7, 21, 6, 1, '#BAE6FD');
  px(55, 8, '#EF4444');
  px(54, 8, '#FCA5A5');
  px(56, 8, '#FCA5A5');
  px(55, 7, '#FCA5A5');
  px(55, 9, '#FCA5A5');
}

function drawJetHoverboardThumb(ctx: CanvasRenderingContext2D) {
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  const px = (x: number, y: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  };

  rect(10, 29, 44, 3, 'rgba(34, 211, 238, 0.25)');
  rect(16, 30, 32, 2, 'rgba(56, 189, 248, 0.4)');

  drawJetHoverboardPixelArt(ctx, 32, 21, 120, false, 0);

  rect(10, 25, 4, 2, '#F97316');
  rect(9, 26, 2, 2, '#FDE047');
  px(8, 27, '#FFFFFF');
  rect(12, 27, 3, 2, '#EF4444');

  rect(46, 25, 4, 2, '#F97316');
  rect(49, 26, 2, 2, '#FDE047');
  px(51, 27, '#FFFFFF');

  rect(6, 23, 2, 2, '#CBD5E1');
  px(4, 21, '#E2E8F0');
  px(15, 10, '#22D3EE');
  px(48, 9, '#A5F3FC');
  rect(29, 7, 3, 1, '#67E8F9');
  rect(30, 6, 1, 3, '#67E8F9');
  px(30, 7, '#FFFFFF');
}

function drawComingSoonThumb(ctx: CanvasRenderingContext2D, id: string) {
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };

  const isBike = id.includes('xe_dap');
  if (isBike) {
    for (const cx of [18, 44]) {
      rect(cx - 5, 19, 11, 1, '#64748B');
      rect(cx - 6, 20, 13, 7, '#64748B');
      rect(cx - 5, 27, 11, 1, '#64748B');
      rect(cx - 4, 20, 9, 7, '#E2E8F0');
      rect(cx - 2, 22, 5, 3, '#94A3B8');
    }
    rect(18, 22, 13, 2, '#475569');
    rect(26, 14, 14, 2, '#475569');
    rect(38, 12, 3, 11, '#475569');
    rect(24, 12, 5, 2, '#334155');
    if (id === 'xe_dap_dao_pho') {
      rect(42, 13, 6, 5, '#94A3B8');
    }
  } else {
    for (const cx of [18, 45]) {
      rect(cx - 4, 20, 9, 7, '#475569');
      rect(cx - 2, 22, 5, 3, '#CBD5E1');
    }
    rect(16, 15, 28, 6, '#64748B');
    rect(20, 12, 14, 3, '#334155');
    rect(40, 10, 5, 10, '#475569');
    rect(45, 11, 3, 3, '#94A3B8');
  }
}

export function getMountThumbUrl(id: string): string {
  const cached = thumbCache.get(id);
  if (cached) return cached;

  const w = 64;
  const h = 36;
  const raw = document.createElement('canvas');
  raw.width = w;
  raw.height = h;
  const rCtx = raw.getContext('2d');
  if (rCtx) {
    rCtx.imageSmoothingEnabled = false;
    if (id === 'roller_skates') {
      drawRollerSkatesThumb(rCtx);
    } else if (id === 'jet_hoverboard') {
      drawJetHoverboardThumb(rCtx);
    } else {
      drawComingSoonThumb(rCtx, id);
    }
  }

  const scale = 3;
  const out = document.createElement('canvas');
  out.width = w * scale;
  out.height = h * scale;
  const oCtx = out.getContext('2d');
  if (oCtx) {
    oCtx.imageSmoothingEnabled = false;
    oCtx.drawImage(raw, 0, 0, w * scale, h * scale);
  }
  const url = out.toDataURL('image/png');
  thumbCache.set(id, url);
  return url;
}
