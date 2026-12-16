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
  useDandelionGripPose: boolean;
  useSeatedMountPose: boolean;
  useBroomGripPose: boolean;
  useCrystalPillarGripPose: boolean;
  useSwordMasterIdlePose: boolean;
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
  useDandelionGripPose: false,
  useSeatedMountPose: false,
  useBroomGripPose: false,
  useCrystalPillarGripPose: false,
  useSwordMasterIdlePose: false,
};

export function isActionSuspendingMount(action: CharacterAction): boolean {
  return action !== 'idle' && action !== 'walk';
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
        useDandelionGripPose: false,
        useSeatedMountPose: false,
        useBroomGripPose: false,
        useCrystalPillarGripPose: false,
        useSwordMasterIdlePose: false,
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
      useDandelionGripPose: false,
      useSeatedMountPose: false,
      useBroomGripPose: false,
      useCrystalPillarGripPose: false,
      useSwordMasterIdlePose: false,
    };
  }

  if (mountId === 'dandelion_mount') {
    // Bồ Công Anh (Rank S) — high airborne float, umbrella-like high grip, sweeping flight kick + forward lean
    const isMoving = action === 'walk' || action === 'serve_cloche';
    const periodMs = isMoving ? 560 : 1120;
    const phase = (tick % periodMs) / periodMs;
    const angle = phase * Math.PI * 2;
    const floatWave = Math.sin(angle);
    const bodyLift = isMoving
      ? Math.round(16 + floatWave * 1.3)
      : Math.round(14 + floatWave * 1.4);

    if (isMoving) {
      const kickA = Math.round(Math.sin(angle) * 1.4);
      const kickB = Math.round(Math.sin(angle + Math.PI) * 1.4);
      return {
        active: true,
        mountId,
        bodyYOffset: -bodyLift,
        headYOffset: -bodyLift + 1,
        leftLegDx: -3,
        rightLegDx: -1,
        leftLegDyOverride: -5 + kickA,
        rightLegDyOverride: -3 + kickB,
        boardLiftPx: bodyLift,
        boardTiltPx: Math.round(floatWave * 1.0),
        wheelFrame: Math.floor(phase * 4) % 4,
        pulsePhase: phase,
        useHoverStanceArms: false,
        useSkatingStanceArms: false,
        useDandelionGripPose: true,
        useSeatedMountPose: false,
        useBroomGripPose: false,
        useCrystalPillarGripPose: false,
        useSwordMasterIdlePose: false,
      };
    }

    const kneeTuck = Math.round(floatWave * 0.6);
    return {
      active: true,
      mountId,
      bodyYOffset: -bodyLift,
      headYOffset: -bodyLift,
      leftLegDx: -2,
      rightLegDx: 1,
      leftLegDyOverride: -4 + kneeTuck,
      rightLegDyOverride: 0,
      boardLiftPx: bodyLift,
      boardTiltPx: Math.round(floatWave * 0.7),
      wheelFrame: Math.floor(phase * 4) % 4,
      pulsePhase: phase,
      useHoverStanceArms: false,
      useSkatingStanceArms: false,
      useDandelionGripPose: true,
      useSeatedMountPose: false,
      useBroomGripPose: false,
      useCrystalPillarGripPose: false,
      useSwordMasterIdlePose: false,
    };
  }

  if (mountId === 'spring_broom') {
    // Chổi Bay Mùa Xuân (Rank S) — nhân vật ngồi ngang (front/back) trên cán chổi mảnh, chân đung đưa nhẹ
    const isMoving = action === 'walk' || action === 'serve_cloche';
    const periodMs = isMoving ? 560 : 1040;
    const phase = (tick % periodMs) / periodMs;
    const angle = phase * Math.PI * 2;
    const floatWave = Math.sin(angle);
    const bodyLift = isMoving
      ? Math.round(13 + floatWave * 1.3)
      : Math.round(11 + floatWave * 1.4);
    const swingA = Math.round(Math.sin(angle) * (isMoving ? 1.2 : 0.8));
    const swingB = Math.round(Math.sin(angle + Math.PI) * (isMoving ? 1.2 : 0.8));

    return {
      active: true,
      mountId,
      bodyYOffset: -bodyLift,
      headYOffset: isMoving ? -bodyLift + 1 : -bodyLift,
      leftLegDx: 0,
      rightLegDx: 0,
      leftLegDyOverride: -5 + swingA,
      rightLegDyOverride: -5 + swingB,
      boardLiftPx: bodyLift,
      boardTiltPx: Math.round(floatWave * 0.8),
      wheelFrame: Math.floor(phase * 4) % 4,
      pulsePhase: phase,
      useHoverStanceArms: false,
      useSkatingStanceArms: false,
      useDandelionGripPose: false,
      useSeatedMountPose: true,
      useBroomGripPose: true,
      useCrystalPillarGripPose: false,
      useSwordMasterIdlePose: false,
    };
  }

  if (mountId === 'cuu_kiem_hoang_kim') {
    // Thất Kiếm Hoàng Kim (Rank S+) — bay cao lơ lửng (~22-24px), 7 thanh đại kiếm luôn hiện rõ sau lưng
    const isMoving = action === 'walk' || action === 'serve_cloche';
    const periodMs = isMoving ? 560 : 1100;
    const phase = (tick % periodMs) / periodMs;
    const angle = phase * Math.PI * 2;
    const floatWave = Math.sin(angle);
    const bodyLift = isMoving
      ? Math.round(24 + floatWave * 1.2)
      : Math.round(22 + floatWave * 1.3);

    if (isMoving) {
      const kickA = Math.round(floatWave * 1.0);
      const kickB = Math.round(-floatWave * 0.8);
      return {
        active: true,
        mountId,
        bodyYOffset: -bodyLift,
        headYOffset: -bodyLift + 1,
        leftLegDx: -2,
        rightLegDx: 1,
        leftLegDyOverride: -5 + kickA,
        rightLegDyOverride: -2 + kickB,
        boardLiftPx: bodyLift,
        boardTiltPx: Math.round(floatWave * 1.0),
        wheelFrame: Math.floor(phase * 4) % 4,
        pulsePhase: phase,
        useHoverStanceArms: true,
        useSkatingStanceArms: false,
        useDandelionGripPose: false,
        useSeatedMountPose: false,
        useBroomGripPose: false,
        useCrystalPillarGripPose: false,
        useSwordMasterIdlePose: false,
      };
    }

    return {
      active: true,
      mountId,
      bodyYOffset: -bodyLift,
      headYOffset: -bodyLift,
      leftLegDx: -1,
      rightLegDx: 1,
      leftLegDyOverride: -4 + Math.round(floatWave * 0.5),
      rightLegDyOverride: 0,
      boardLiftPx: bodyLift,
      boardTiltPx: Math.round(floatWave * 0.6),
      wheelFrame: Math.floor(phase * 4) % 4,
      pulsePhase: phase,
      useHoverStanceArms: false,
      useSkatingStanceArms: false,
      useDandelionGripPose: false,
      useSeatedMountPose: false,
      useBroomGripPose: false,
      useCrystalPillarGripPose: false,
      useSwordMasterIdlePose: action === 'idle',
    };
  }

  if (mountId === 'crystal_flower') {
    // Hoa Thủy Tinh (Rank S++) — lầu hoa pha lê lơ lửng rộng lớn, nhân vật ngồi lên và 1 tay bám cột pha lê mỏng
    const isMoving = action === 'walk' || action === 'serve_cloche';
    const periodMs = isMoving ? 620 : 1280;
    const phase = (tick % periodMs) / periodMs;
    const angle = phase * Math.PI * 2;
    const floatWave = Math.sin(angle);
    const bodyLift = isMoving
      ? Math.round(15 + floatWave * 1.1)
      : Math.round(14 + floatWave * 1.2);
    const swingA = Math.round(Math.sin(angle) * (isMoving ? 0.9 : 0.5));
    const swingB = Math.round(Math.sin(angle + Math.PI) * (isMoving ? 0.9 : 0.5));

    return {
      active: true,
      mountId,
      bodyYOffset: -bodyLift,
      headYOffset: -bodyLift,
      leftLegDx: 0,
      rightLegDx: 0,
      leftLegDyOverride: -5 + swingA,
      rightLegDyOverride: -5 + swingB,
      boardLiftPx: bodyLift,
      boardTiltPx: Math.round(floatWave * 0.5),
      wheelFrame: Math.floor(phase * 4) % 4,
      pulsePhase: phase,
      useHoverStanceArms: false,
      useSkatingStanceArms: false,
      useDandelionGripPose: false,
      useSeatedMountPose: true,
      useBroomGripPose: false,
      useCrystalPillarGripPose: true,
      useSwordMasterIdlePose: false,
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
    useDandelionGripPose: false,
    useSeatedMountPose: false,
    useBroomGripPose: false,
    useCrystalPillarGripPose: false,
    useSwordMasterIdlePose: false,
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

function drawFloretStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  brightColor: string,
  tipColor: string
) {
  const x = Math.round(cx);
  const y = Math.round(cy);
  ctx.fillStyle = tipColor;
  ctx.fillRect(x - 2, y - 1, 1, 1);
  ctx.fillRect(x + 2, y - 1, 1, 1);
  ctx.fillRect(x, y - 2, 1, 1);
  ctx.fillRect(x - 1, y + 2, 1, 1);
  ctx.fillRect(x + 1, y + 2, 1, 1);
  ctx.fillStyle = brightColor;
  ctx.fillRect(x, y - 1, 1, 2);
  ctx.fillRect(x - 1, y, 3, 1);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, y, 1, 1);
}

function drawDandelionHeadAndStem(
  ctx: CanvasRenderingContext2D,
  handAbsX: number,
  handAbsY: number,
  tick: number,
  isBack: boolean,
  gripSkin?: { base: string; shade: string; light: string }
) {
  const px = (x: number, y: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  };
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const plotDisc = (cx: number, cy: number, rx: number, ry: number, c: string) => {
    ctx.fillStyle = c;
    const minY = Math.ceil(-ry);
    const maxY = Math.floor(ry);
    for (let dy = minY; dy <= maxY; dy++) {
      const span = rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry)));
      const x0 = Math.round(cx - span);
      const x1 = Math.round(cx + span);
      if (x1 > x0) {
        ctx.fillRect(x0, Math.round(cy + dy), x1 - x0, 1);
      }
    }
  };
  const drawSlimStem = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    thickness: number,
    color: string
  ) => {
    ctx.fillStyle = color;
    const steps = Math.max(12, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = x0 + (x1 - x0) * t;
      const sy = y0 + (y1 - y0) * t;
      ctx.fillRect(
        Math.round(sx - thickness * 0.5),
        Math.round(sy - thickness * 0.5),
        Math.max(1, Math.round(thickness)),
        1
      );
    }
  };

  const hx = Math.round(handAbsX);
  const hy = Math.round(handAbsY);
  const breeze = Math.sin(((tick % 1400) / 1400) * Math.PI * 2);
  const swayPx = Math.round(breeze * 0.6);

  // Umbrella-like high grip near bottom of slender stem (never crosses torso/chest)
  const calyxX = hx + 4 + swayPx;
  const calyxY = hy - 30;
  const tailX = hx - 1;
  const tailY = hy + 6;
  const domeCx = calyxX + 1;
  const domeCy = calyxY - 16;

  // 1. Giant luminous puffball aura + silky multi-layer cream sphere (rx = 23.5, ry = 20.5)
  ctx.save();
  ctx.globalAlpha = 0.2;
  plotDisc(domeCx, domeCy, 25.8, 22.8, '#FFFFFF');
  ctx.globalAlpha = 0.36;
  plotDisc(domeCx, domeCy, 24.4, 21.4, '#FFFDF7');
  ctx.restore();

  // Silky rounded scalloped perimeter lobes (no blocky squares!)
  const lobeAngles = 18;
  for (let i = 0; i < lobeAngles; i++) {
    const a = (i / lobeAngles) * Math.PI * 2;
    const lx = domeCx + Math.cos(a) * 21.6;
    const ly = domeCy + Math.sin(a) * 18.6;
    plotDisc(lx, ly, 2.8, 2.5, Math.sin(a) < 0.25 ? '#FAF7EC' : '#EFEAD9');
  }

  plotDisc(domeCx, domeCy, 22.8, 19.8, '#DDD6C1'); // warm soft perimeter shadow
  plotDisc(domeCx - 0.4, domeCy - 0.5, 21.8, 18.8, '#ECE6D4');
  plotDisc(domeCx - 0.8, domeCy - 1.0, 20.6, 17.6, '#F5F1E6'); // main soft cream sphere
  plotDisc(domeCx - 1.8, domeCy - 2.6, 17.2, 14.2, '#FAF7EC');
  plotDisc(domeCx - 3.6, domeCy - 6.0, 11.4, 7.6, '#FFFFFF'); // luminous sky specular cushion

  // Delicate radial pappus silk rays inside the puffball
  ctx.save();
  ctx.globalAlpha = 0.34;
  const rayDirs = [
    [-16, -8], [-11, -14], [-3, -16], [6, -15], [14, -10],
    [17, -2], [15, 7], [7, 13], [-5, 13], [-14, 7],
  ];
  for (const [rx, ry] of rayDirs) {
    drawSlimStem(calyxX, calyxY - 6, domeCx + rx, domeCy + ry, 1, '#FFFFFF');
  }
  ctx.restore();

  // Soft wavy inner cloud-fluff arc near lower dome
  for (let wx = -15; wx <= 14; wx += 3) {
    const wy = Math.round(13 - Math.abs(wx) * 0.26 + (Math.abs(wx) % 2));
    plotDisc(domeCx + wx, domeCy + wy, 2.1, 1.3, '#FAF7EC');
  }

  // 2. Slim, elegant spring-green stem (2px crisp width, short neat handle below hand)
  drawSlimStem(tailX, tailY, calyxX, calyxY + 1, 2.2, '#3F6212');
  drawSlimStem(tailX, tailY, calyxX, calyxY + 1, 1.4, '#84CC16');
  drawSlimStem(tailX - 0.4, tailY, calyxX - 0.4, calyxY + 1, 0.7, '#BEF264');
  // Small rounded green handle end cap just 6px below fingers
  rect(tailX - 1, tailY, 2, 2, '#4D7C0F');
  px(tailX, tailY, '#A3E635');

  // Delicate serrated dandelion leaf sprouting gracefully to the right above the hand
  const leafBaseX = hx + 2;
  const leafBaseY = hy - 12;
  rect(leafBaseX, leafBaseY, 13, 2, '#4D7C0F');
  rect(leafBaseX + 1, leafBaseY - 1, 10, 3, '#65A30D');
  rect(leafBaseX + 2, leafBaseY, 9, 1, '#84CC16');
  px(leafBaseX + 4, leafBaseY - 2, '#84CC16');
  px(leafBaseX + 8, leafBaseY - 2, '#A3E635');
  rect(leafBaseX + 12, leafBaseY + 1, 3, 1, '#4D7C0F');
  px(leafBaseX + 14, leafBaseY + 2, '#3F6212');

  // 3. Nested Golden-Yellow Dandelion Flower + Delicate Green Calyx inside translucent mist
  ctx.save();
  ctx.globalAlpha = 0.65;
  drawSlimStem(hx + 2, hy - 15, calyxX, calyxY, 1.2, '#84CC16');
  ctx.restore();

  // Layered radiant golden petals with graceful tapered silhouettes
  ctx.save();
  ctx.globalAlpha = 0.82;
  plotDisc(calyxX, calyxY - 6, 7.2, 4.4, '#EAB308');
  plotDisc(calyxX, calyxY - 7, 6.2, 3.8, '#FACC15');
  // Soft tapered golden petal tips fanning around upper crown
  const petalTips = [
    [-7, -7, 3, '#FDE047'],
    [-5, -10, 4, '#FEF08A'],
    [-2, -12, 5, '#FEF9C3'],
    [1, -12, 5, '#FDE047'],
    [4, -10, 4, '#FEF08A'],
    [6, -7, 3, '#FDE047'],
  ] as const;
  for (const [ox, oy, h, col] of petalTips) {
    rect(calyxX + ox, calyxY + oy, 2, h, col);
    px(calyxX + ox, calyxY + oy - 1, '#FEF9C3');
  }
  ctx.restore();

  // Delicate cupped green sepal calyx
  rect(calyxX - 4, calyxY - 2, 8, 2, '#65A30D');
  rect(calyxX - 3, calyxY - 3, 6, 2, '#84CC16');
  rect(calyxX - 5, calyxY, 2, 2, '#4D7C0F');
  px(calyxX - 6, calyxY + 2, '#3F6212');
  rect(calyxX - 1, calyxY, 2, 3, '#65A30D');
  px(calyxX, calyxY + 3, '#3F6212');
  rect(calyxX + 3, calyxY, 2, 2, '#65A30D');
  px(calyxX + 5, calyxY + 2, '#4D7C0F');

  // 4. Translucent creamy dome veil over inner flower + crisp 5-spoke white pappus stars
  ctx.save();
  ctx.globalAlpha = 0.42;
  plotDisc(domeCx - 0.5, domeCy - 1.5, 19.5, 16.5, '#FAF7EC');
  ctx.restore();

  const twinkle = Math.floor(tick / 300) % 2 === 0;
  drawFloretStar(ctx, domeCx - 4, domeCy - 11, '#FAF7EC', '#FFFFFF');
  drawFloretStar(ctx, domeCx + 7, domeCy - 8, twinkle ? '#FFFFFF' : '#FAF7EC', '#FFFFFF');
  drawFloretStar(ctx, domeCx + 14, domeCy + 1, '#FAF7EC', '#FFFFFF');
  drawFloretStar(ctx, domeCx - 13, domeCy + 2, '#FAF7EC', '#FEFDF8');
  drawFloretStar(ctx, domeCx - 1, domeCy + 11, twinkle ? '#FFFFFF' : '#FAF7EC', '#FFFFFF');

  // 5. Character's hand fingers visibly wrapping OVER the slender green handle
  if (!isBack && gripSkin) {
    rect(hx - 1, hy - 2, 4, 4, '#1B120E');
    rect(hx - 1, hy - 1, 4, 3, gripSkin.base);
    rect(hx, hy - 1, 2, 1, gripSkin.light);
    px(hx + 2, hy + 1, gripSkin.shade);
    px(hx + 1, hy, gripSkin.shade);
  }
}

function drawSakuraBlossomPixel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: 'sm' | 'md' | 'lg'
) {
  const x = Math.round(cx);
  const y = Math.round(cy);
  const px = (dx: number, dy: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x + dx, y + dy, 1, 1);
  };
  const rect = (dx: number, dy: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x + dx, y + dy, w, h);
  };

  if (size === 'sm') {
    rect(-1, -2, 3, 1, '#FFFFFF');
    rect(-2, -1, 5, 2, '#FBCFE8');
    rect(-1, 1, 3, 1, '#F9A8D4');
    px(-2, 0, '#FFFFFF');
    px(2, 0, '#FFFFFF');
    px(0, -2, '#FCE7F3');
    px(0, 0, '#DB2777');
    return;
  }

  if (size === 'md') {
    rect(-1, -3, 3, 2, '#FFFFFF');
    rect(-3, -1, 2, 2, '#FCE7F3');
    rect(2, -1, 2, 2, '#FCE7F3');
    rect(-2, 1, 2, 2, '#FBCFE8');
    rect(1, 1, 2, 2, '#FBCFE8');
    rect(-2, -2, 5, 4, '#FBCFE8');
    px(0, -3, '#FFFFFF');
    px(-3, 0, '#FFFFFF');
    px(3, 0, '#FFFFFF');
    px(-2, 2, '#F472B6');
    px(2, 2, '#F472B6');
    rect(-1, -1, 3, 2, '#F472B6');
    px(0, 0, '#BE185D');
    px(-1, 0, '#FB7185');
    px(1, 0, '#FB7185');
    return;
  }

  // Large 7x7 iconic 5-petal sakura blossom matching reference
  rect(-1, -4, 3, 2, '#FFFFFF');
  rect(-4, -1, 2, 2, '#FFFFFF');
  rect(3, -1, 2, 2, '#FFFFFF');
  rect(-3, 2, 2, 2, '#FCE7F3');
  rect(2, 2, 2, 2, '#FCE7F3');
  rect(-3, -2, 7, 4, '#FCE7F3');
  rect(-2, -3, 5, 6, '#FBCFE8');
  rect(-1, -1, 3, 3, '#F9A8D4');
  px(0, -1, '#E11D48');
  px(-1, 0, '#BE185D');
  px(1, 0, '#BE185D');
  px(0, 1, '#FB7185');
  px(0, 0, '#9F1239');
}

function drawSpringBroomPixelArt(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  seatY: number,
  tick: number,
  _isBack: boolean
) {
  const px = (x: number, y: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  };
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };

  // Ultra-sleek, slender woody curve plotter (never bloats into thick outline blocks)
  const plotSlimWood = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    coreThick: 1 | 2,
    shadeCol: string,
    midCol: string,
    hiCol?: string
  ) => {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = Math.round(x0 + (x1 - x0) * t);
      const sy = Math.round(y0 + (y1 - y0) * t);
      if (coreThick === 2) {
        px(sx, sy + 1, shadeCol);
        px(sx, sy, midCol);
        if (hiCol && i % 2 === 0) px(sx, sy - 1, hiCol);
      } else {
        px(sx, sy, midCol);
        if (hiCol && i % 3 === 0) px(sx, sy - 1, hiCol);
      }
    }
  };

  const cx = Math.round(centerX);
  const sy = Math.round(seatY);
  const breeze = Math.sin(((tick % 1300) / 1300) * Math.PI * 2);
  const tasselSway = Math.round(breeze * 1.0);
  const ribbonWave = Math.sin(((tick % 960) / 960) * Math.PI * 2);

  // 1. Flowing translucent white & pastel-blush wind ribbons beneath neck & straw tail
  ctx.save();
  ctx.globalAlpha = 0.45;
  for (let i = 0; i <= 36; i++) {
    const t = i / 36;
    const rx = cx + 18 + t * 40;
    const ry = sy + 3 + Math.sin(t * 5.0 + ribbonWave) * 3.5 + t * 6;
    rect(rx, ry, 2, 1, i % 3 === 0 ? '#FFFFFF' : '#FCE7F3');
    rect(rx - 3, ry + 3, 2, 1, '#F8FAFC');
  }
  ctx.restore();

  // 2. Long, Slender Wooden Branch + Wide Graceful Left Spiral Crook ("thân mảnh, dài ngang")
  // Wide left spiral loop extending out to cx - 56
  plotSlimWood(cx - 28, sy - 2, cx - 39, sy - 7, 2, '#5C2E0E', '#B45309', '#F59E0B');
  plotSlimWood(cx - 39, sy - 7, cx - 49, sy - 12, 2, '#5C2E0E', '#B45309', '#F59E0B');
  plotSlimWood(cx - 49, sy - 12, cx - 56, sy - 19, 1, '#78350F', '#B45309', '#F59E0B');
  plotSlimWood(cx - 56, sy - 19, cx - 49, sy - 27, 1, '#78350F', '#D97706', '#FBBF24');
  plotSlimWood(cx - 49, sy - 27, cx - 39, sy - 27, 1, '#78350F', '#D97706', '#FBBF24');
  plotSlimWood(cx - 39, sy - 27, cx - 34, sy - 21, 1, '#78350F', '#B45309', '#F59E0B');
  plotSlimWood(cx - 34, sy - 21, cx - 38, sy - 15, 1, '#78350F', '#D97706');
  plotSlimWood(cx - 38, sy - 15, cx - 44, sy - 17, 1, '#78350F', '#D97706', '#FBBF24');
  plotSlimWood(cx - 44, sy - 17, cx - 42, sy - 21, 1, '#78350F', '#F59E0B');
  // Delicate wispy top tendril sprout above spiral loop
  plotSlimWood(cx - 46, sy - 27, cx - 48, sy - 33, 1, '#78350F', '#B45309');
  px(cx - 47, sy - 34, '#D97706');

  // Long slender main shaft spanning smoothly under seated rider out to right collar (cx + 26)
  plotSlimWood(cx - 28, sy - 2, cx - 14, sy + 1, 2, '#5C2E0E', '#B45309', '#F59E0B');
  plotSlimWood(cx - 14, sy + 1, cx + 2, sy + 1, 2, '#5C2E0E', '#B45309', '#F59E0B');
  plotSlimWood(cx + 2, sy + 1, cx + 16, sy + 0, 2, '#5C2E0E', '#B45309', '#F59E0B');
  plotSlimWood(cx + 16, sy + 0, cx + 26, sy - 1, 2, '#5C2E0E', '#B45309', '#F59E0B');

  // Ultra-fine 1px intertwined spring vine weaving gently along the slender shaft
  plotSlimWood(cx - 34, sy - 5, cx - 22, sy + 2, 1, '#92400E', '#F59E0B');
  plotSlimWood(cx - 22, sy + 2, cx - 8, sy - 1, 1, '#92400E', '#D97706');
  plotSlimWood(cx - 8, sy - 1, cx + 7, sy + 2, 1, '#92400E', '#F59E0B');
  plotSlimWood(cx + 7, sy + 2, cx + 24, sy - 2, 1, '#92400E', '#D97706');

  // 3. Double Pink Silk Tassels hanging cleanly beneath left bend (tx = cx - 40)
  const tx = cx - 40;
  const ty = sy - 6;
  // Silk knot bead
  rect(tx - 1, ty + 1, 3, 3, '#BE185D');
  rect(tx, ty + 1, 2, 2, '#FBCFE8');
  px(tx, ty + 1, '#FFFFFF');
  // Upper flared silk tassel cone (12px tall with vertical satin pleats)
  for (let row = 0; row <= 11; row++) {
    const halfSpan = Math.round(1 + row * 0.27);
    const rowSway = row > 5 ? tasselSway : 0;
    const xStart = tx - halfSpan + rowSway;
    const width = halfSpan * 2 + 1;
    rect(xStart, ty + 4 + row, width, 1, row % 2 === 0 ? '#F9A8D4' : '#FBCFE8');
    px(xStart, ty + 4 + row, '#DB2777');
    px(xStart + 1, ty + 4 + row, '#FCE7F3');
    px(tx + rowSway, ty + 4 + row, '#FFFFFF');
    if (width >= 5) px(xStart + width - 1, ty + 4 + row, '#F472B6');
  }
  // Fringed silk tips + cord + lower teardrop tassel
  px(tx - 3 + tasselSway, ty + 16, '#F472B6');
  px(tx - 1 + tasselSway, ty + 16, '#FCE7F3');
  px(tx + 1 + tasselSway, ty + 16, '#F9A8D4');
  px(tx + 3 + tasselSway, ty + 16, '#DB2777');
  rect(tx + tasselSway, ty + 16, 1, 2, '#EC4899');
  rect(tx - 1 + tasselSway, ty + 18, 3, 2, '#F472B6');
  rect(tx - 2 + tasselSway, ty + 20, 5, 3, '#FBCFE8');
  rect(tx - 1 + tasselSway, ty + 20, 2, 3, '#FCE7F3');
  px(tx + tasselSway, ty + 21, '#FFFFFF');
  rect(tx - 1 + tasselSway, ty + 23, 3, 1, '#F472B6');
  px(tx + tasselSway, ty + 24, '#DB2777');

  // 4. Long, Realistic Flared Straw Broom Tail on RIGHT ("đuôi chổi giống thật")
  const neckX = cx + 26;
  const neckY = sy - 1;
  // Sleek bound twig collar
  rect(neckX - 1, neckY - 3, 4, 6, '#5C2E0E');
  rect(neckX, neckY - 2, 3, 4, '#B45309');
  rect(neckX + 1, neckY - 2, 1, 4, '#F59E0B');

  // 15 individual diverging golden-wheat straw strands fanning 34px rightward
  const bristleSpecs = [
    { dy0: -2, dy1: -12, len: 29, col: '#B45309', tip: '#D97706' },
    { dy0: -2, dy1: -10, len: 32, col: '#D97706', tip: '#FBBF24' },
    { dy0: -2, dy1: -8, len: 34, col: '#F59E0B', tip: '#FDE68A' },
    { dy0: -1, dy1: -6, len: 32, col: '#FBBF24', tip: '#FEF3C7' },
    { dy0: -1, dy1: -4, len: 35, col: '#FDE68A', tip: '#FFFBEB' },
    { dy0: -1, dy1: -2, len: 33, col: '#F59E0B', tip: '#FDE68A' },
    { dy0: 0, dy1: -1, len: 36, col: '#FBBF24', tip: '#FFFBEB' },
    { dy0: 0, dy1: 0, len: 34, col: '#F59E0B', tip: '#FDE68A' },
    { dy0: 0, dy1: 1, len: 36, col: '#FDE68A', tip: '#FFFBEB' },
    { dy0: 0, dy1: 3, len: 33, col: '#FBBF24', tip: '#FEF3C7' },
    { dy0: 1, dy1: 5, len: 35, col: '#D97706', tip: '#FBBF24' },
    { dy0: 1, dy1: 7, len: 32, col: '#F59E0B', tip: '#FDE68A' },
    { dy0: 2, dy1: 9, len: 30, col: '#B45309', tip: '#D97706' },
    { dy0: 2, dy1: 11, len: 27, col: '#92400E', tip: '#B45309' },
  ];
  for (const b of bristleSpecs) {
    const x0 = neckX + 2;
    const y0 = neckY + b.dy0;
    const x1 = neckX + 2 + b.len;
    const y1 = neckY + b.dy1;
    const steps = b.len;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const bx = Math.round(x0 + (x1 - x0) * t);
      const by = Math.round(y0 + (y1 - y0) * t);
      if (i > steps - 5 && i % 2 === 1 && b.len % 2 === 0) continue; // natural separated ragged tips
      ctx.fillStyle = i < 5 ? '#92400E' : i > steps - 7 ? b.tip : b.col;
      ctx.fillRect(bx, by, 1, 1);
    }
  }

  // 5. Crisp 5-Petal Cherry Blossoms & Buds along wide spiral, slender branch, collar & straw tail
  drawSakuraBlossomPixel(ctx, cx - 54, sy - 17, 'md');
  drawSakuraBlossomPixel(ctx, cx - 44, sy - 27, 'sm');
  drawSakuraBlossomPixel(ctx, cx - 37, sy - 18, 'sm');
  drawSakuraBlossomPixel(ctx, cx - 40, sy - 8, 'lg');
  drawSakuraBlossomPixel(ctx, cx - 28, sy - 3, 'sm');
  drawSakuraBlossomPixel(ctx, cx - 19, sy + 1, 'sm');
  drawSakuraBlossomPixel(ctx, cx + 25, sy - 4, 'sm');
  drawSakuraBlossomPixel(ctx, cx + 27, sy + 2, 'sm');
  drawSakuraBlossomPixel(ctx, cx + 41, sy - 1, 'lg');
  drawSakuraBlossomPixel(ctx, cx + 49, sy - 5, 'sm');
  drawSakuraBlossomPixel(ctx, cx + 37, sy + 5, 'sm');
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
    return;
  }

  if (metrics.mountId === 'spring_broom') {
    const centerX = 48 + sidePad;
    const seatY = 81 + metrics.bodyYOffset + topPad;
    drawSpringBroomPixelArt(ctx, centerX, seatY, tick, isBack);
    return;
  }

  if (metrics.mountId === 'dandelion_mount' && isBack) {
    const handAbsX = 72 + sidePad;
    const handAbsY = 47 + metrics.bodyYOffset + topPad;
    drawDandelionHeadAndStem(ctx, handAbsX, handAbsY, tick, true);
    return;
  }

  if (metrics.mountId === 'crystal_flower') {
    const centerX = 48 + sidePad;
    const seatY = 78 + metrics.bodyYOffset + topPad;
    drawCrystalFlowerUnderRider(ctx, centerX, seatY, tick, isBack);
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

export function drawMountTopLayer(
  ctx: CanvasRenderingContext2D,
  sidePad: number,
  topPad: number,
  metrics: MountMotionMetrics,
  rightHandX: number,
  rightHandY: number,
  tick: number,
  isBack: boolean,
  gripSkin?: { base: string; shade: string; light: string },
  leftHandX?: number,
  leftHandY?: number
) {
  if (!metrics.active) return;
  if (metrics.mountId === 'dandelion_mount' && !isBack) {
    drawDandelionHeadAndStem(
      ctx,
      rightHandX + sidePad,
      rightHandY + topPad,
      tick,
      false,
      gripSkin
    );
    return;
  }
  if (metrics.mountId === 'crystal_flower') {
    const centerX = 48 + sidePad;
    const seatY = 78 + metrics.bodyYOffset + topPad;
    drawCrystalFlowerTopLayer(
      ctx,
      centerX,
      seatY,
      (leftHandX ?? 31) + sidePad,
      (leftHandY ?? 60 + metrics.bodyYOffset) + topPad,
      tick,
      isBack,
      gripSkin
    );
  }
}

// ============================================================================
// HOA THỦY TINH (RANK S++) — LẦU HOA PHA LÊ TRONG SUỐT PIXEL FULL HD
// ============================================================================

function drawCrystalPixelRose(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: 'lg' | 'md' | 'sm'
) {
  const px = (x: number, y: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(cx + x), Math.round(cy + y), 1, 1);
  };
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(cx + x), Math.round(cy + y), w, h);
  };

  if (size === 'sm') {
    rect(-2, -2, 5, 5, 'rgba(199, 210, 254, 0.82)');
    rect(-3, -1, 7, 3, 'rgba(224, 242, 254, 0.88)');
    rect(-1, -3, 3, 7, 'rgba(224, 242, 254, 0.88)');
    rect(-2, -1, 5, 3, 'rgba(255, 255, 255, 0.94)');
    rect(-1, -2, 3, 5, 'rgba(255, 255, 255, 0.94)');
    px(0, 0, '#DDD6FE');
    px(-1, -1, '#FFFFFF');
    px(1, 0, '#93C5FD');
    px(0, 1, '#C4B5FD');
    return;
  }

  if (size === 'md') {
    rect(-4, -3, 9, 7, 'rgba(165, 180, 252, 0.65)');
    rect(-3, -4, 7, 9, 'rgba(191, 219, 254, 0.72)');
    rect(-3, -2, 7, 5, 'rgba(224, 242, 254, 0.88)');
    rect(-2, -3, 5, 7, 'rgba(240, 249, 255, 0.92)');
    rect(-2, -1, 5, 3, '#FFFFFF');
    rect(-1, -2, 3, 5, '#FFFFFF');
    px(-2, -2, '#C4B5FD');
    px(2, -2, '#BAE6FD');
    px(-2, 2, '#93C5FD');
    px(2, 2, '#DDD6FE');
    px(0, 0, '#C7D2FE');
    px(-1, 0, '#FFFFFF');
    px(0, -1, '#FFFFFF');
    px(1, 1, '#93C5FD');
    return;
  }

  // 'lg' — lush layered translucent white crystal rose
  rect(-5, -4, 11, 9, 'rgba(129, 140, 248, 0.56)');
  rect(-4, -5, 9, 11, 'rgba(147, 197, 253, 0.64)');
  rect(-4, -3, 9, 7, 'rgba(224, 242, 254, 0.84)');
  rect(-3, -4, 7, 9, 'rgba(238, 242, 255, 0.88)');
  rect(-3, -2, 7, 5, 'rgba(255, 255, 255, 0.95)');
  rect(-2, -3, 5, 7, 'rgba(255, 255, 255, 0.95)');
  // Inner spiral petal ridges (violet-ice crystal shading)
  rect(-2, -1, 4, 1, '#C4B5FD');
  rect(-2, 1, 5, 1, '#93C5FD');
  px(-3, -1, '#A5B4FC');
  px(3, -1, '#BAE6FD');
  px(-1, -3, '#DDD6FE');
  px(1, 2, '#A5B4FC');
  px(0, 0, '#FFFFFF');
  px(-1, 0, '#E0F2FE');
  px(1, 0, '#FFFFFF');
  // Bright edge specular glints
  px(-4, -2, '#FFFFFF');
  px(4, -2, '#FFFFFF');
  px(0, -5, '#FFFFFF');
}

function drawCrystalLeavesSprig(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: -1 | 1
) {
  const px = (dx: number, dy: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x + dx * dir), Math.round(y + dy), 1, 1);
  };
  // Crisp translucent crystal-blue botanical leaf cluster
  px(0, 0, '#6366F1');
  px(1, -1, '#818CF8');
  px(2, -2, '#93C5FD');
  px(3, -3, '#BAE6FD');
  px(4, -4, '#FFFFFF');
  px(2, -1, '#E0F2FE');
  px(3, -2, '#FFFFFF');
  px(1, 1, '#818CF8');
  px(2, 2, '#93C5FD');
  px(3, 2, '#E0F2FE');
  px(4, 3, '#FFFFFF');
}

function drawThinSpiralCrystalPillar(
  ctx: CanvasRenderingContext2D,
  x: number,
  yStart: number,
  yEnd: number,
  variant: 'front' | 'back' | 'midBack',
  gripGapY?: number
) {
  const y0 = Math.round(yStart);
  const y1 = Math.round(yEnd);
  const pxBase = variant === 'midBack' ? 0.54 : variant === 'back' ? 0.78 : 0.9;

  for (let y = y0; y <= y1; y++) {
    if (gripGapY !== undefined && Math.abs(y - Math.round(gripGapY)) <= 2) {
      continue;
    }
    const phase = ((y - y0) % 6 + 6) % 6;
    // Ultra-slender 2px glass column with twisting diagonal crystal highlight
    if (variant === 'midBack') {
      ctx.fillStyle = phase < 2 ? 'rgba(255,255,255,0.62)' : 'rgba(191,219,254,0.48)';
      ctx.fillRect(Math.round(x), y, 1, 1);
      ctx.fillStyle = phase === 3 ? 'rgba(221,214,254,0.6)' : 'rgba(147,197,253,0.44)';
      ctx.fillRect(Math.round(x) + 1, y, 1, 1);
      continue;
    }

    ctx.fillStyle =
      phase === 0 || phase === 1
        ? `rgba(255, 255, 255, ${pxBase})`
        : phase === 2 || phase === 3
          ? `rgba(224, 242, 254, ${pxBase * 0.9})`
          : `rgba(147, 197, 253, ${pxBase * 0.84})`;
    ctx.fillRect(Math.round(x), y, 1, 1);

    ctx.fillStyle =
      phase === 2 || phase === 3
        ? `rgba(255, 255, 255, ${pxBase})`
        : phase === 4
          ? `rgba(221, 214, 254, ${pxBase * 0.92})`
          : `rgba(129, 140, 248, ${pxBase * 0.76})`;
    ctx.fillRect(Math.round(x) + 1, y, 1, 1);
  }

  // Crisp tiny pearl collar rings where pillar joins dome & saucer
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.fillRect(Math.round(x) - 1, y0, 4, 1);
  ctx.fillRect(Math.round(x) - 1, y1, 4, 1);
  ctx.fillStyle = 'rgba(165,180,252,0.85)';
  ctx.fillRect(Math.round(x), y0 + 1, 2, 1);
  ctx.fillRect(Math.round(x), y1 - 1, 2, 1);
}

function drawCrystalBellFlowerCluster(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  anchorY: number,
  tick: number
) {
  const sway = Math.round(Math.sin(tick * 0.0038) * 0.8);
  const drawBell = (bx: number, by: number, len: number) => {
    // 1px slender crystal filament
    ctx.fillStyle = 'rgba(224, 242, 254, 0.78)';
    ctx.fillRect(Math.round(bx), Math.round(anchorY), 1, len);
    const fy = Math.round(anchorY + len);
    const fx = Math.round(bx);
    // Translucent flared white lily-bell flower
    ctx.fillStyle = 'rgba(165, 180, 252, 0.75)';
    ctx.fillRect(fx - 1, fy, 3, 2);
    ctx.fillStyle = 'rgba(224, 242, 254, 0.9)';
    ctx.fillRect(fx - 2, fy + 2, 5, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(fx - 1, fy + 1, 3, 2);
    ctx.fillRect(fx - 2, fy + 3, 1, 1);
    ctx.fillRect(fx + 2, fy + 3, 1, 1);
    ctx.fillRect(fx, fy + 4, 1, 1);
  };
  drawBell(anchorX + sway, anchorY, 13);
  drawBell(anchorX + 6 + sway, anchorY + 2, 21);
  drawBell(anchorX - 4 + Math.round(sway * 0.5), anchorY + 1, 27);
}

function drawCrystalPixelLine(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  thickness: number,
  color: string
) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
  const half = Math.floor(thickness / 2);
  ctx.fillStyle = color;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.round(x0 + dx * t);
    const y = Math.round(y0 + dy * t);
    ctx.fillRect(x - half, y - half, thickness, thickness);
  }
}

function drawCrystalCanopyDome(
  ctx: CanvasRenderingContext2D,
  cx: number,
  domeY: number,
  tick: number
) {
  // 1. Giant translucent crystal crescent moon behind/beside upper-right dome
  const moonRows: Array<[number, number, number]> = [
    [13, -24, 3],
    [15, -23, 5],
    [18, -22, 6],
    [21, -21, 6],
    [24, -20, 5],
    [26, -19, 5],
    [28, -17, 4],
    [29, -15, 4],
    [30, -13, 4],
    [30, -11, 3],
    [29, -9, 3],
    [27, -7, 3],
    [25, -5, 2],
  ];
  for (let i = 0; i < moonRows.length; i++) {
    const [dx, dy, w] = moonRows[i];
    ctx.fillStyle = i % 2 === 0 ? 'rgba(224, 242, 254, 0.65)' : 'rgba(199, 210, 254, 0.62)';
    ctx.fillRect(Math.round(cx + dx), Math.round(domeY + dy), w, 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fillRect(Math.round(cx + dx + Math.max(0, w - 1)), Math.round(domeY + dy), 1, 2);
  }

  // 2. Faceted translucent crystal dome cupola (cx - 35 .. cx + 35, domeY - 21 .. domeY + 2)
  const domeH = 21;
  for (let dy = -domeH; dy <= 0; dy++) {
    const t = (dy + domeH) / domeH; // 0 at apex -> 1 at rim
    const halfW = Math.max(2, Math.round(Math.sin((t * Math.PI) / 2) * 35));
    const y = Math.round(domeY + dy);
    const facetBand = Math.floor((dy + domeH) / 5);

    // Translucent crystal base wash
    ctx.fillStyle =
      facetBand % 3 === 0
        ? 'rgba(224, 242, 254, 0.56)'
        : facetBand % 3 === 1
          ? 'rgba(221, 214, 254, 0.52)'
          : 'rgba(252, 231, 243, 0.48)';
    ctx.fillRect(Math.round(cx - halfW), y, halfW * 2 + 1, 1);

    // Alternating prism facet blocks across the curved vault
    const segW = Math.max(3, Math.round(halfW / 3));
    for (let s = -3; s <= 2; s++) {
      const fx0 = Math.round(cx + s * segW);
      const isLit = (s + facetBand) % 2 === 0;
      ctx.fillStyle = isLit
        ? 'rgba(255, 255, 255, 0.42)'
        : 'rgba(125, 211, 252, 0.34)';
      ctx.fillRect(Math.max(Math.round(cx - halfW + 1), fx0), y, Math.min(segW, Math.round(cx + halfW - 1 - fx0)), 1);
    }

    // Crisp outer glass contour
    ctx.fillStyle = 'rgba(129, 140, 248, 0.85)';
    ctx.fillRect(Math.round(cx - halfW), y, 1, 1);
    ctx.fillRect(Math.round(cx + halfW), y, 1, 1);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.fillRect(Math.round(cx - halfW + 1), y, 1, 1);
  }

  // Diagonal crystal dome ribs from apex to rim
  const ribOffsets = [-26, -15, -4, 7, 18, 29];
  for (const rOff of ribOffsets) {
    drawCrystalPixelLine(
      ctx,
      cx,
      domeY - domeH + 1,
      cx + rOff,
      domeY,
      1,
      'rgba(255, 255, 255, 0.68)'
    );
  }

  // Faceted double-crown bezel ring along the dome rim
  ctx.fillStyle = 'rgba(147, 197, 253, 0.72)';
  ctx.fillRect(Math.round(cx - 35), Math.round(domeY), 71, 3);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.fillRect(Math.round(cx - 34), Math.round(domeY), 69, 1);
  for (let gx = -32; gx <= 32; gx += 6) {
    ctx.fillStyle = gx % 12 === 0 ? 'rgba(221, 214, 254, 0.88)' : 'rgba(255, 255, 255, 0.94)';
    ctx.fillRect(Math.round(cx + gx), Math.round(domeY + 1), 3, 2);
  }
  ctx.fillStyle = 'rgba(129, 140, 248, 0.78)';
  ctx.fillRect(Math.round(cx - 34), Math.round(domeY + 3), 69, 1);

  // Crown apex crystal spire jewel
  ctx.fillStyle = 'rgba(165, 180, 252, 0.9)';
  ctx.fillRect(Math.round(cx - 2), Math.round(domeY - domeH - 2), 5, 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(Math.round(cx - 1), Math.round(domeY - domeH - 3), 3, 2);
  ctx.fillRect(Math.round(cx), Math.round(domeY - domeH - 4), 1, 1);

  // Giant faceted translucent crystal blossom on upper-right of canopy (like poster)
  const fx = cx + 19;
  const fy = domeY - 12;
  const petalDirs: Array<[number, number]> = [
    [0, -9],
    [8, -5],
    [9, 4],
    [3, 8],
    [-7, 5],
    [-8, -4],
  ];
  for (const [pdx, pdy] of petalDirs) {
    drawCrystalPixelLine(ctx, fx, fy, fx + pdx, fy + pdy, 3, 'rgba(224, 242, 254, 0.72)');
    drawCrystalPixelLine(ctx, fx, fy, fx + pdx, fy + pdy, 1, 'rgba(255, 255, 255, 0.92)');
  }
  ctx.fillStyle = 'rgba(196, 181, 253, 0.88)';
  ctx.fillRect(Math.round(fx - 2), Math.round(fy - 2), 5, 5);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(Math.round(fx - 1), Math.round(fy - 1), 3, 3);

  // Subtle shimmer pulse on the dome top facet
  const shimmerX = Math.round(cx - 16 + (((tick / 220) % 4) * 9));
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fillRect(shimmerX - 1, Math.round(domeY - 11), 3, 1);
  ctx.fillRect(shimmerX, Math.round(domeY - 12), 1, 3);
}

function drawCrystalSaucerSeat(
  ctx: CanvasRenderingContext2D,
  cx: number,
  seatY: number
) {
  // 1. Flat glowing pearl-crystal oval cushion surface
  for (let dy = -3; dy <= 3; dy++) {
    const t = Math.abs(dy) / 3.5;
    const hw = Math.round(Math.sqrt(Math.max(0, 1 - t * t)) * 33);
    const y = Math.round(seatY + dy);
    ctx.fillStyle =
      dy < 0
        ? 'rgba(240, 249, 255, 0.86)'
        : dy === 0
          ? 'rgba(255, 255, 255, 0.92)'
          : 'rgba(224, 231, 255, 0.86)';
    ctx.fillRect(Math.round(cx - hw), y, hw * 2 + 1, 1);
    ctx.fillStyle = 'rgba(147, 197, 253, 0.82)';
    ctx.fillRect(Math.round(cx - hw), y, 1, 1);
    ctx.fillRect(Math.round(cx + hw), y, 1, 1);
  }
  // Cushion specular pearl rim line
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(Math.round(cx - 31), Math.round(seatY + 3), 63, 1);

  // 2. Faceted diamond crystal saucer underside bowl (seatY + 4 .. seatY + 13)
  const bowlWidths = [33, 31, 29, 26, 23, 19, 15, 10, 5, 2];
  for (let i = 0; i < bowlWidths.length; i++) {
    const hw = bowlWidths[i];
    const y = Math.round(seatY + 4 + i);
    // Base faceted fill
    ctx.fillStyle =
      i < 3
        ? 'rgba(186, 230, 253, 0.88)'
        : i < 6
          ? 'rgba(196, 181, 253, 0.84)'
          : 'rgba(147, 197, 253, 0.86)';
    ctx.fillRect(Math.round(cx - hw), y, hw * 2 + 1, 1);

    // Alternating prism diamond facets
    const segW = Math.max(3, Math.round(hw / 3));
    for (let s = -3; s <= 2; s++) {
      const x0 = Math.round(cx + s * segW);
      const xStart = Math.max(Math.round(cx - hw + 1), x0);
      const wClip = Math.min(segW - 1, Math.round(cx + hw - 1 - xStart));
      if (wClip <= 0) continue;
      const checker = (s + Math.floor(i / 2)) % 3;
      ctx.fillStyle =
        checker === 0
          ? 'rgba(255, 255, 255, 0.72)'
          : checker === 1
            ? 'rgba(245, 208, 254, 0.56)'
            : 'rgba(125, 211, 252, 0.55)';
      ctx.fillRect(xStart, y, wClip, 1);
    }

    // Crisp outer crystal bevel border
    ctx.fillStyle = 'rgba(99, 102, 241, 0.86)';
    ctx.fillRect(Math.round(cx - hw), y, 1, 1);
    ctx.fillRect(Math.round(cx + hw), y, 1, 1);
    if (i < 6) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.fillRect(Math.round(cx - hw + 1), y, 1, 1);
    }
  }
  // Bottom crystal jewel apex sparkle
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(Math.round(cx - 1), Math.round(seatY + 13), 3, 1);
  ctx.fillRect(Math.round(cx), Math.round(seatY + 14), 1, 1);
}

function drawCrystalFlowerUnderRider(
  ctx: CanvasRenderingContext2D,
  cx: number,
  seatY: number,
  tick: number,
  isBack: boolean
) {
  const domeY = seatY - 83;

  // 1. Back dome + crescent moon + top giant crystal flower
  drawCrystalCanopyDome(ctx, cx, domeY, tick);

  // 2. Hanging translucent crystal bell-flowers on the right canopy edge
  drawCrystalBellFlowerCluster(ctx, cx + 27, domeY + 4, tick);

  // 3. Rear thin spiral crystal pillars (2px thin)
  drawThinSpiralCrystalPillar(ctx, cx - 32, domeY + 2, seatY + 1, 'back');
  drawThinSpiralCrystalPillar(ctx, cx + 2, domeY - 2, seatY - 2, 'midBack');
  drawThinSpiralCrystalPillar(ctx, cx + 19, domeY + 1, seatY + 1, 'back');
  drawThinSpiralCrystalPillar(ctx, cx + 32, domeY + 2, seatY + 1, 'back');
  if (isBack) {
    // When facing away, rider covers front pillar -> render behind back
    drawThinSpiralCrystalPillar(ctx, cx - 17, domeY + 3, seatY + 2, 'back');
  }

  // 4. Climbing translucent crystal roses & glass leaves along far-left pillar
  drawCrystalLeavesSprig(ctx, cx - 32, seatY - 12, 1);
  drawCrystalLeavesSprig(ctx, cx - 32, seatY - 24, -1);
  drawCrystalLeavesSprig(ctx, cx - 32, seatY - 36, 1);
  drawCrystalPixelRose(ctx, cx - 31, seatY - 20, 'md');
  drawCrystalPixelRose(ctx, cx - 31, seatY - 40, 'sm');
  drawCrystalLeavesSprig(ctx, cx + 29, seatY - 8, -1);
  drawCrystalPixelRose(ctx, cx + 29, seatY - 11, 'sm');

  // 5. Faceted diamond crystal saucer seat below rider
  drawCrystalSaucerSeat(ctx, cx, seatY);
}

function drawCrystalFlowerTopLayer(
  ctx: CanvasRenderingContext2D,
  cx: number,
  seatY: number,
  leftHandX: number,
  leftHandY: number,
  tick: number,
  isBack: boolean,
  gripSkin?: { base: string; shade: string; light: string }
) {
  const domeY = seatY - 83;

  // Foreground gripped pillar (left-inner pole aligned directly with rider's left hand)
  if (!isBack) {
    drawThinSpiralCrystalPillar(
      ctx,
      cx - 18,
      domeY + 3,
      seatY + 2,
      'front',
      leftHandY
    );
    // Tiny knuckle accent so gripping hand sits naturally over the crystal column
    if (gripSkin) {
      ctx.fillStyle = gripSkin.light;
      ctx.fillRect(Math.round(leftHandX) - 1, Math.round(leftHandY) - 1, 2, 1);
      ctx.fillStyle = gripSkin.shade;
      ctx.fillRect(Math.round(leftHandX) - 1, Math.round(leftHandY) + 1, 2, 1);
    }

    // Lush foreground white crystal rose + crystal leaves on front-left saucer rim & canopy rim
    drawCrystalLeavesSprig(ctx, cx - 26, seatY + 2, 1);
    drawCrystalLeavesSprig(ctx, cx - 18, seatY + 3, -1);
    drawCrystalPixelRose(ctx, cx - 22, seatY + 4, 'lg');
    drawCrystalPixelRose(ctx, cx - 21, domeY + 2, 'md');
  } else {
    // When turned around, keep outer edge flower glints subtle without blocking back silhouette
    drawCrystalPixelRose(ctx, cx - 27, seatY + 3, 'md');
  }

  // Crisp twinkling crystal prism highlights around the canopy rim
  const twinklePhase = Math.floor(tick / 220) % 3;
  const pts: Array<[number, number]> = [
    [cx - 29, domeY + 2],
    [cx + 18, domeY - 11],
    [cx - 17, seatY + 4],
  ];
  for (let i = 0; i < pts.length; i++) {
    if ((i + twinklePhase) % 2 !== 0) continue;
    const [sx, sy] = pts[i];
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(Math.round(sx) - 1, Math.round(sy), 3, 1);
    ctx.fillRect(Math.round(sx), Math.round(sy) - 1, 1, 3);
  }
}

// ============================================================================
// THẤT KIẾM HOÀNG KIM (RANK S+) — 1 MASTER SWORD TEMPLATE + 7x MASSIVE HALO
// ============================================================================

let goldenSwordMasterCache: HTMLCanvasElement | null = null;

/**
 * Draws ONE sleek, imperial high-detail celestial golden greatsword (pointing UP, pommel at bottom)
 * with barbed ricasso shoulders, etched spirit-rune fuller, winged baroque crossguard, and jade-gold core.
 */
export function getGoldenSwordMasterCanvas(): HTMLCanvasElement {
  if (goldenSwordMasterCache) return goldenSwordMasterCache;

  const w = 112;
  const h = 280;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) {
    goldenSwordMasterCache = c;
    return c;
  }

  const cx = w / 2; // 56

  // 1. Radiant golden halo glow & vertical sword-qi spire behind blade
  const auraGrad = ctx.createRadialGradient(cx, 198, 4, cx, 196, 48);
  auraGrad.addColorStop(0, 'rgba(255, 251, 235, 0.85)');
  auraGrad.addColorStop(0.38, 'rgba(253, 224, 71, 0.45)');
  auraGrad.addColorStop(0.75, 'rgba(245, 158, 11, 0.16)');
  auraGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.ellipse(cx, 194, 46, 54, 0, 0, Math.PI * 2);
  ctx.fill();

  const beamGrad = ctx.createLinearGradient(cx - 20, 0, cx + 20, 0);
  beamGrad.addColorStop(0, 'rgba(245, 158, 11, 0)');
  beamGrad.addColorStop(0.28, 'rgba(251, 191, 36, 0.30)');
  beamGrad.addColorStop(0.5, 'rgba(255, 251, 235, 0.72)');
  beamGrad.addColorStop(0.72, 'rgba(251, 191, 36, 0.30)');
  beamGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(cx, 2);
  ctx.lineTo(cx + 20, 194);
  ctx.lineTo(cx - 20, 194);
  ctx.closePath();
  ctx.fill();

  // 2. Sculpted Celestial Blade with twin ricasso wing-fangs (tip y=4 -> hilt collar y=194)
  ctx.fillStyle = '#7C2D12';
  ctx.beginPath();
  ctx.moveTo(cx, 4);
  ctx.lineTo(cx + 9.2, 36);
  ctx.lineTo(cx + 12.6, 128);
  ctx.lineTo(cx + 16.4, 144); // subtle upper blade barb flare
  ctx.lineTo(cx + 12.8, 154);
  ctx.lineTo(cx + 17.5, 178); // ricasso wing-shoulder
  ctx.lineTo(cx + 13.5, 190);
  ctx.lineTo(cx, 196);
  ctx.lineTo(cx - 13.5, 190);
  ctx.lineTo(cx - 17.5, 178);
  ctx.lineTo(cx - 12.8, 154);
  ctx.lineTo(cx - 16.4, 144);
  ctx.lineTo(cx - 12.6, 128);
  ctx.lineTo(cx - 9.2, 36);
  ctx.closePath();
  ctx.fill();

  // Left bright sunlit gold bevel
  const leftBevel = ctx.createLinearGradient(cx - 16, 8, cx, 194);
  leftBevel.addColorStop(0, '#FFFBEB');
  leftBevel.addColorStop(0.25, '#FEF08A');
  leftBevel.addColorStop(0.68, '#FACC15');
  leftBevel.addColorStop(1, '#F59E0B');
  ctx.fillStyle = leftBevel;
  ctx.beginPath();
  ctx.moveTo(cx, 7);
  ctx.lineTo(cx, 194);
  ctx.lineTo(cx - 11.8, 188);
  ctx.lineTo(cx - 15.0, 177);
  ctx.lineTo(cx - 10.6, 153);
  ctx.lineTo(cx - 13.8, 143);
  ctx.lineTo(cx - 10.4, 127);
  ctx.lineTo(cx - 7.4, 38);
  ctx.closePath();
  ctx.fill();

  // Right rich imperial amber-gold bevel
  const rightBevel = ctx.createLinearGradient(cx, 8, cx + 16, 194);
  rightBevel.addColorStop(0, '#FEF08A');
  rightBevel.addColorStop(0.45, '#EAB308');
  rightBevel.addColorStop(0.85, '#D97706');
  rightBevel.addColorStop(1, '#92400E');
  ctx.fillStyle = rightBevel;
  ctx.beginPath();
  ctx.moveTo(cx, 7);
  ctx.lineTo(cx + 7.4, 38);
  ctx.lineTo(cx + 10.4, 127);
  ctx.lineTo(cx + 13.8, 143);
  ctx.lineTo(cx + 10.6, 153);
  ctx.lineTo(cx + 15.0, 177);
  ctx.lineTo(cx + 11.8, 188);
  ctx.lineTo(cx, 194);
  ctx.closePath();
  ctx.fill();

  // Inner luminous white-gold diamond ridge
  const ridgeGrad = ctx.createLinearGradient(cx, 9, cx, 188);
  ridgeGrad.addColorStop(0, '#FFFFFF');
  ridgeGrad.addColorStop(0.65, '#FEF9C3');
  ridgeGrad.addColorStop(1, '#FDE047');
  ctx.fillStyle = ridgeGrad;
  ctx.beginPath();
  ctx.moveTo(cx, 9);
  ctx.lineTo(cx + 4.4, 42);
  ctx.lineTo(cx + 5.6, 174);
  ctx.lineTo(cx, 186);
  ctx.lineTo(cx - 5.6, 174);
  ctx.lineTo(cx - 4.4, 42);
  ctx.closePath();
  ctx.fill();

  // Glowing imperial spirit-rune fuller channel down blade core
  ctx.fillStyle = '#92400E';
  ctx.fillRect(cx - 2.0, 120, 4.0, 56);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(cx - 1.1, 122, 2.2, 52);
  for (const ry of [130, 146, 162]) {
    ctx.fillStyle = '#ECFCCB';
    ctx.beginPath();
    ctx.moveTo(cx, ry - 3.2);
    ctx.lineTo(cx + 2.4, ry);
    ctx.lineTo(cx, ry + 3.2);
    ctx.lineTo(cx - 2.4, ry);
    ctx.closePath();
    ctx.fill();
  }
  // Razor white center edge
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(cx - 0.9, 10, 1.8, 108);

  // 3. Fluted Imperial Golden Grip (y=208..252) + Sun-Orb Pommel (y=261)
  ctx.fillStyle = '#78350F';
  ctx.fillRect(cx - 4.4, 208, 8.8, 44);
  const gripGrad = ctx.createLinearGradient(cx - 3.5, 208, cx + 3.5, 208);
  gripGrad.addColorStop(0, '#CA8A04');
  gripGrad.addColorStop(0.4, '#FEF9C3');
  gripGrad.addColorStop(0.72, '#F59E0B');
  gripGrad.addColorStop(1, '#92400E');
  ctx.fillStyle = gripGrad;
  ctx.fillRect(cx - 3.1, 209, 6.2, 42);
  ctx.fillStyle = '#92400E';
  for (const gy of [216, 224, 232, 240, 247]) {
    ctx.fillRect(cx - 3.1, gy, 6.2, 1.5);
  }

  // Winged Collar above Pommel
  ctx.fillStyle = '#78350F';
  ctx.beginPath();
  ctx.moveTo(cx - 10, 251);
  ctx.lineTo(cx + 10, 251);
  ctx.lineTo(cx + 6.5, 256);
  ctx.lineTo(cx - 6.5, 256);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.ellipse(cx, 252.5, 7.2, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Radiant Pommel Crown Orb
  ctx.fillStyle = '#78350F';
  ctx.beginPath();
  ctx.arc(cx, 261.5, 8.2, 0, Math.PI * 2);
  ctx.fill();
  const pommelGrad = ctx.createRadialGradient(cx - 2.2, 259, 1, cx, 261.5, 7.0);
  pommelGrad.addColorStop(0, '#FFFFFF');
  pommelGrad.addColorStop(0.32, '#FEF08A');
  pommelGrad.addColorStop(0.74, '#F59E0B');
  pommelGrad.addColorStop(1, '#B45309');
  ctx.fillStyle = pommelGrad;
  ctx.beginPath();
  ctx.arc(cx, 261.5, 6.8, 0, Math.PI * 2);
  ctx.fill();

  // 4. Razor-Winged Celestial Crossguard (multi-plume swept golden phoenix wings)
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(cx, 198);
    ctx.scale(side, 1);

    ctx.fillStyle = '#78350F';
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.quadraticCurveTo(12, -20, 19, -40);
    ctx.quadraticCurveTo(23, -24, 17, -13);
    ctx.quadraticCurveTo(29, -21, 39, -35);
    ctx.quadraticCurveTo(36, -15, 23, -4);
    ctx.quadraticCurveTo(37, -5, 45, -15);
    ctx.quadraticCurveTo(34, 4, 21, 6.5);
    ctx.quadraticCurveTo(30, 14, 34, 23);
    ctx.quadraticCurveTo(20, 18, 12, 9.5);
    ctx.quadraticCurveTo(16, 22, 11, 28);
    ctx.quadraticCurveTo(5.5, 18, 3.2, 10.5);
    ctx.lineTo(0, 11.5);
    ctx.closePath();
    ctx.fill();

    const wingGrad = ctx.createLinearGradient(2, -36, 42, 22);
    wingGrad.addColorStop(0, '#FFFBEB');
    wingGrad.addColorStop(0.28, '#FDE047');
    wingGrad.addColorStop(0.65, '#F59E0B');
    wingGrad.addColorStop(1, '#B45309');
    ctx.fillStyle = wingGrad;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.quadraticCurveTo(11, -18, 17.6, -34.5);
    ctx.quadraticCurveTo(20.5, -21, 15.2, -10.5);
    ctx.quadraticCurveTo(27, -18, 35.5, -30);
    ctx.quadraticCurveTo(32, -12.5, 20.5, -2.5);
    ctx.quadraticCurveTo(33.5, -2.5, 40.5, -11.5);
    ctx.quadraticCurveTo(30.5, 3, 18.5, 4.6);
    ctx.quadraticCurveTo(26.5, 11.5, 29.5, 19);
    ctx.quadraticCurveTo(17.5, 15, 10.5, 7.6);
    ctx.quadraticCurveTo(13, 18.5, 9.8, 23.2);
    ctx.quadraticCurveTo(5, 15.5, 3, 9.2);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#FFFBEB';
    ctx.lineWidth = 1.65;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(6.5, -9);
    ctx.quadraticCurveTo(13, -16, 16.8, -30);
    ctx.moveTo(10.5, -2.8);
    ctx.quadraticCurveTo(23.5, -11, 32.5, -25.5);
    ctx.moveTo(11, 2.2);
    ctx.quadraticCurveTo(24.5, 0, 36.5, -8.2);
    ctx.stroke();

    ctx.restore();
  }

  // Central octagonal gold collar bezel + glowing Emerald-Jade Core Gem
  ctx.fillStyle = '#78350F';
  ctx.beginPath();
  ctx.moveTo(cx, 179);
  ctx.lineTo(cx + 11.8, 194);
  ctx.lineTo(cx + 8.8, 209);
  ctx.lineTo(cx, 214.5);
  ctx.lineTo(cx - 8.8, 209);
  ctx.lineTo(cx - 11.8, 194);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.moveTo(cx, 181.8);
  ctx.lineTo(cx + 9.6, 194.5);
  ctx.lineTo(cx + 7.0, 207);
  ctx.lineTo(cx, 211.5);
  ctx.lineTo(cx - 7.0, 207);
  ctx.lineTo(cx - 9.6, 194.5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#365314';
  ctx.beginPath();
  ctx.ellipse(cx, 196.5, 6.2, 9.0, 0, 0, Math.PI * 2);
  ctx.fill();
  const gemGrad = ctx.createRadialGradient(cx - 1.6, 193, 0.8, cx, 196.5, 8.2);
  gemGrad.addColorStop(0, '#FFFFFF');
  gemGrad.addColorStop(0.28, '#ECFCCB');
  gemGrad.addColorStop(0.62, '#A3E635');
  gemGrad.addColorStop(1, '#4D7C0F');
  ctx.fillStyle = gemGrad;
  ctx.beginPath();
  ctx.ellipse(cx, 196.5, 5.0, 7.6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx - 1.5, 193, 1.5, 0, Math.PI * 2);
  ctx.fill();

  goldenSwordMasterCache = c;
  return c;
}

/**
 * Draws a crisp, razor-thin jagged golden electric lightning bolt between two points.
 */
function drawThinGoldLightningBolt(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  seed: number,
  scale: number,
  alpha: number,
  jitterAmp = 5.5,
  segs = 5
): void {
  if (alpha <= 0.04) return;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const pts: Array<{ x: number; y: number }> = [{ x: x1, y: y1 }];
  for (let s = 1; s < segs; s++) {
    const t = s / segs;
    const h = Math.sin(seed * 12.9898 + s * 78.233) * 43758.5453;
    const frac = h - Math.floor(h);
    const offset = (frac - 0.5) * 2 * jitterAmp * scale;
    pts.push({
      x: x1 + dx * t + nx * offset,
      y: y1 + dy * t + ny * offset,
    });
  }
  pts.push({ x: x2, y: y2 });

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Outer golden electric glow
  ctx.globalAlpha = Math.min(1, alpha * 0.72);
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = Math.max(1.05, 1.85 * scale);
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.stroke();

  // Razor-thin white-gold electric core
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.strokeStyle = '#FFFFF0';
  ctx.lineWidth = Math.max(0.55, 0.85 * scale);
  ctx.stroke();

  // Tiny electric micro-fork branch off midpoint
  if (pts.length >= 4) {
    const mid = pts[Math.floor(pts.length / 2)];
    const forkSign = seed % 2 === 0 ? 1 : -1;
    ctx.globalAlpha = Math.min(1, alpha * 0.85);
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = Math.max(0.5, 0.7 * scale);
    ctx.beginPath();
    ctx.moveTo(mid.x, mid.y);
    ctx.lineTo(
      mid.x + nx * forkSign * 4.5 * scale + dx * 0.08,
      mid.y + ny * forkSign * 4.5 * scale + dy * 0.08
    );
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Stamps 7 MASSIVE, wide-spaced copies of the master celestial golden sword around (cx, cy).
 * Features rotating sacred formation halo, thin crackling golden lightning arcs on blades,
 * smooth gather contraction (`fan` 1 -> 0), and explosive burst flash (`burst` 1 -> 0).
 */
export function drawCuuKiemHoangKimCluster(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  fan = 1,
  scale = 1,
  burst = 0,
  tick = 0
): void {
  const sword = getGoldenSwordMasterCanvas();
  const safeFan = Math.max(0, Math.min(1.15, fan));
  const safeBurst = Math.max(0, Math.min(1.2, burst));
  const swordW = 36 * scale;
  const swordH = 96 * scale;
  const pivotXRatio = 0.5;
  const pivotYRatio = 261 / 280;

  // 7 symmetrical celestial swords: 1 top + 3 left + 3 right
  const targetAnglesDeg = [0, 48, -48, 94, -94, 138, -138];
  const baseRingRadius = 21 * scale;
  const burstRecoil =
    safeBurst > 0.45 ? Math.sin(((safeBurst - 0.45) / 0.55) * Math.PI) * 7 * scale : 0;
  const ringRadius = baseRingRadius * (0.14 + 0.86 * Math.min(1, safeFan)) + burstRecoil;
  const pulse = (Math.sin((tick / 380) * Math.PI) + 1) * 0.5;
  const lightningTick = Math.floor(tick / 55);

  ctx.save();

  // 1. Imperial Golden Radial Halo & Sacred Magic Formation ("Pháp trận Hoàng Kim")
  const haloAlpha = 0.25 + safeBurst * 0.48 + pulse * 0.09;
  const haloR = (38 + safeBurst * 26) * scale;
  const haloGrad = ctx.createRadialGradient(cx, cy, 3 * scale, cx, cy, haloR + 38 * scale);
  haloGrad.addColorStop(0, `rgba(255, 251, 235, ${Math.min(0.88, haloAlpha + safeBurst * 0.35)})`);
  haloGrad.addColorStop(0.45, `rgba(253, 224, 71, ${Math.min(0.6, haloAlpha * 0.85)})`);
  haloGrad.addColorStop(0.78, `rgba(245, 158, 11, ${haloAlpha * 0.36})`);
  haloGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, haloR + 38 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Double concentric rotating sacred rune rings (scale smoothly with fan!)
  const ringScale = 0.38 + 0.62 * Math.min(1, safeFan);
  const innerCircleR = 22 * scale * ringScale;
  const outerCircleR = 31 * scale * ringScale;
  const rotAngle = tick * 0.0012;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotAngle);
  ctx.strokeStyle = `rgba(253, 224, 71, ${0.38 + pulse * 0.18 + safeBurst * 0.32})`;
  ctx.lineWidth = Math.max(1, 1.45 * scale);
  ctx.beginPath();
  ctx.arc(0, 0, innerCircleR, 0, Math.PI * 2);
  ctx.stroke();

  if (safeFan > 0.22) {
    ctx.setLineDash([4.5 * scale, 4 * scale]);
    ctx.strokeStyle = `rgba(254, 249, 195, ${(0.28 + pulse * 0.15) * Math.min(1, safeFan)})`;
    ctx.lineWidth = Math.max(0.85, 1.15 * scale);
    ctx.beginPath();
    ctx.arc(0, 0, outerCircleR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();

  // Tightening golden charge vortex ring when swords gather (`fan < 0.78`)
  if (safeFan < 0.78) {
    const chargeStrength = 1 - safeFan / 0.78;
    const chargeR = (10 + safeFan * 36) * scale;
    ctx.strokeStyle = `rgba(255, 255, 240, ${0.45 + chargeStrength * 0.45})`;
    ctx.lineWidth = Math.max(1.1, 2.0 * scale);
    ctx.beginPath();
    ctx.arc(cx, cy, chargeR, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 2. Thin electric arcs jumping between adjacent sword guards on the halo ring
  if (safeFan > 0.5) {
    const arcRingR = ringRadius + 18 * scale;
    for (let i = 0; i < targetAnglesDeg.length; i++) {
      const activeArc =
        safeBurst > 0.12 || ((lightningTick + i * 3) % 7 === 0);
      if (!activeArc) continue;
      const nextIdx = (i + 1) % targetAnglesDeg.length;
      const a1 = ((targetAnglesDeg[i] * safeFan - 90) * Math.PI) / 180;
      const a2 = ((targetAnglesDeg[nextIdx] * safeFan - 90) * Math.PI) / 180;
      if (Math.abs(targetAnglesDeg[i] - targetAnglesDeg[nextIdx]) > 95) continue;
      drawThinGoldLightningBolt(
        ctx,
        cx + Math.cos(a1) * arcRingR,
        cy + Math.sin(a1) * arcRingR,
        cx + Math.cos(a2) * arcRingR,
        cy + Math.sin(a2) * arcRingR,
        lightningTick + i * 17,
        scale,
        safeBurst > 0.12 ? 0.92 : 0.72,
        4.2,
        4
      );
    }
  }

  // 3. Stamp all 7 identical giant swords + thin golden lightning crackling along the blades!
  for (let i = targetAnglesDeg.length - 1; i >= 0; i--) {
    const angRad = ((targetAnglesDeg[i] * safeFan) * Math.PI) / 180;
    const breathR =
      ringRadius + Math.sin(tick * 0.0045 + i * 0.9) * 1.15 * scale * Math.min(1, safeFan);
    const swordScaleBoost =
      i === 0 && safeFan < 0.35 ? 1 + (0.35 - safeFan) * 0.48 : 1;
    const drawW = swordW * swordScaleBoost;
    const drawH = swordH * swordScaleBoost;
    const bladeAlpha =
      i === 0 ? 1 : Math.min(1, 0.25 + safeFan * 0.95) * (0.97 + pulse * 0.03);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angRad);
    ctx.translate(0, -breathR);
    ctx.globalAlpha = bladeAlpha;
    ctx.drawImage(
      sword,
      -drawW * pivotXRatio,
      -drawH * pivotYRatio,
      drawW,
      drawH
    );

    // Thin golden electric lightning crackling along the blade!
    const hasBladeLightning =
      safeBurst > 0.08 ||
      safeFan < 0.35 ||
      ((lightningTick + i * 2) % 3 === 0);
    if (hasBladeLightning && (i === 0 || safeFan > 0.18)) {
      const boltSeed = lightningTick * 13 + i * 31;
      const sideSign = (lightningTick + i) % 2 === 0 ? 1 : -1;
      const hiltGemY = -drawH * (pivotYRatio - 196 / 280);
      const bladeTipY = -drawH * (pivotYRatio - 10 / 280);
      const boltIntensity =
        safeBurst > 0.08
          ? 0.98
          : safeFan < 0.35
            ? 0.94
            : 0.84;

      drawThinGoldLightningBolt(
        ctx,
        sideSign * 2.2 * scale,
        hiltGemY - 2 * scale,
        sideSign * 0.6 * scale,
        bladeTipY + 4 * scale,
        boltSeed,
        scale,
        boltIntensity,
        3.6,
        5
      );

      // Extra twin counter-bolt during gather charge or explosive burst
      if (safeBurst > 0.16 || safeFan < 0.25) {
        drawThinGoldLightningBolt(
          ctx,
          -sideSign * 2.4 * scale,
          hiltGemY - 4 * scale,
          -sideSign * 0.5 * scale,
          bladeTipY + 10 * scale,
          boltSeed + 97,
          scale,
          boltIntensity * 0.88,
          4.2,
          5
        );
      }
    }

    ctx.restore();
  }

  // 4. Explosive Burst Flash ("Lóe sáng khi bung ra") + Expanding Shockwave Ring + Star Flare
  if (safeBurst > 0.03) {
    const progress = Math.max(0, Math.min(1, 1 - safeBurst));
    const shockR = (18 + progress * 66) * scale;

    // Blinding central flash glow
    const flashGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, (48 + progress * 24) * scale);
    flashGrad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.98, safeBurst * 1.15)})`);
    flashGrad.addColorStop(0.32, `rgba(254, 240, 138, ${Math.min(0.82, safeBurst * 0.95)})`);
    flashGrad.addColorStop(0.68, `rgba(245, 158, 11, ${safeBurst * 0.42})`);
    flashGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = flashGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, (48 + progress * 24) * scale, 0, Math.PI * 2);
    ctx.fill();

    // Expanding golden-white shockwave ring
    ctx.strokeStyle = `rgba(255, 251, 235, ${safeBurst * 0.92})`;
    ctx.lineWidth = Math.max(1.2, (3.2 * safeBurst + 0.8) * scale);
    ctx.beginPath();
    ctx.arc(cx, cy, shockR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(250, 204, 21, ${safeBurst * 0.65})`;
    ctx.lineWidth = Math.max(1, 1.8 * scale);
    ctx.beginPath();
    ctx.arc(cx, cy, shockR * 0.78, 0, Math.PI * 2);
    ctx.stroke();

    // Sharp 4-point + diagonal celestial star lens flare
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(progress * 0.35);
    const rayLen = (34 + safeBurst * 30) * scale;
    const rayThick = Math.max(1.5, 4.2 * safeBurst * scale);
    ctx.globalAlpha = Math.min(1, safeBurst * 1.1);
    ctx.fillStyle = '#FFFFFF';
    for (const rot of [0, Math.PI / 2]) {
      ctx.save();
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(0, -rayLen);
      ctx.lineTo(rayThick, 0);
      ctx.lineTo(0, rayLen);
      ctx.lineTo(-rayThick, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = Math.min(1, safeBurst * 0.8);
    ctx.fillStyle = '#FEF08A';
    for (const rot of [Math.PI / 4, (Math.PI * 3) / 4]) {
      ctx.save();
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(0, -rayLen * 0.68);
      ctx.lineTo(rayThick * 0.72, 0);
      ctx.lineTo(0, rayLen * 0.68);
      ctx.lineTo(-rayThick * 0.72, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 7 outward radial light rays shooting along the 7 swords
    ctx.save();
    ctx.globalAlpha = Math.min(1, safeBurst * 0.85);
    ctx.strokeStyle = '#FFFBEB';
    ctx.lineWidth = Math.max(1, 1.5 * scale);
    for (const deg of targetAnglesDeg) {
      const a = ((deg - 90) * Math.PI) / 180;
      const r1 = (24 + progress * 22) * scale;
      const r2 = r1 + (22 + safeBurst * 18) * scale;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// CRISP PIXEL HD & SHOWCASE THUMBNAILS
// ============================================================================

const thumbCache = new Map<string, string>();

function drawCuuKiemHoangKimThumb(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const cx = w / 2;
  const cy = h * 0.57;
  drawCuuKiemHoangKimCluster(ctx, cx, cy, 1, 0.64, 0.38, 165);

  // Crisp golden imperial sparkles around the 7-sword wheel
  const sparks = [
    [cx - 64, cy - 42],
    [cx + 62, cy - 40],
    [cx - 72, cy + 28],
    [cx + 70, cy + 26],
    [cx, cy - 66],
  ];
  for (const [sx, sy] of sparks) {
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(Math.round(sx - 4), Math.round(sy - 1), 9, 2);
    ctx.fillRect(Math.round(sx - 1), Math.round(sy - 4), 2, 9);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(Math.round(sx - 1), Math.round(sy - 1), 2, 2);
  }
}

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

function drawDandelionMountThumb(ctx: CanvasRenderingContext2D) {
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  const px = (x: number, y: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  };
  const plotDisc = (cx: number, cy: number, rx: number, ry: number, c: string) => {
    ctx.fillStyle = c;
    for (let dy = Math.ceil(-ry); dy <= Math.floor(ry); dy++) {
      const span = rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry)));
      const x0 = Math.round(cx - span);
      const x1 = Math.round(cx + span);
      if (x1 > x0) ctx.fillRect(x0, Math.round(cy + dy), x1 - x0, 1);
    }
  };

  // Soft sky-breeze aura behind giant puffball
  ctx.save();
  ctx.globalAlpha = 0.35;
  plotDisc(35, 13, 15.2, 12.6, '#FFFFFF');
  ctx.restore();

  // Huge silky cream dandelion puffball
  plotDisc(35, 13, 13.8, 11.4, '#DDD6C1');
  plotDisc(34.5, 12.6, 12.8, 10.6, '#ECE6D4');
  plotDisc(34, 12.2, 11.8, 9.6, '#F5F1E6');
  plotDisc(33, 10.4, 8.8, 6.8, '#FAF7EC');
  plotDisc(31, 8.0, 5.2, 3.2, '#FFFFFF');

  // Slim green stem from bottom (27, 34) up into calyx (34, 18)
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const sx = Math.round(27 + (34 - 27) * t);
    const sy = Math.round(34 + (18 - 34) * t);
    rect(sx - 1, sy, 2, 1, '#4D7C0F');
    px(sx, sy, '#84CC16');
  }

  // Delicate serrated leaf
  rect(31, 25, 9, 2, '#65A30D');
  rect(32, 25, 7, 1, '#84CC16');
  px(34, 24, '#84CC16');
  px(37, 24, '#A3E635');
  px(40, 26, '#4D7C0F');

  // Nested golden flower + delicate calyx inside puffball
  ctx.save();
  ctx.globalAlpha = 0.85;
  plotDisc(34, 13, 4.4, 2.8, '#FACC15');
  rect(31, 9, 2, 4, '#FDE047');
  rect(33, 8, 2, 5, '#FEF08A');
  rect(35, 9, 2, 4, '#FDE047');
  ctx.restore();
  rect(31, 15, 6, 2, '#65A30D');
  px(31, 17, '#4D7C0F');
  px(34, 17, '#65A30D');
  px(36, 17, '#4D7C0F');

  ctx.save();
  ctx.globalAlpha = 0.36;
  plotDisc(35, 12, 11.4, 9.2, '#FAF7EC');
  ctx.restore();
  drawFloretStar(ctx, 33, 7, '#FAF7EC', '#FFFFFF');
  drawFloretStar(ctx, 43, 12, '#FFFFFF', '#FAF7EC');
  drawFloretStar(ctx, 13, 11, '#E0F2FE', '#FFFFFF');
  drawFloretStar(ctx, 54, 9, '#E0F2FE', '#FFFFFF');
  px(13, 13, '#FDE047');
  px(54, 11, '#FDE047');
}

function drawSpringBroomThumb(ctx: CanvasRenderingContext2D) {
  // High-detail 128x72 pixel showcase rendering of the long sleek Chổi Bay Mùa Xuân
  drawSpringBroomPixelArt(ctx, 61, 41, 180, false);

  // Floating sakura petals & lavender-pink sparkles matching Showroom card backdrop
  const px = (x: number, y: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  };
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  rect(29, 7, 2, 1, '#FCE7F3');
  px(30, 8, '#F472B6');
  rect(74, 12, 2, 1, '#FBCFE8');
  px(75, 13, '#F472B6');
  rect(108, 15, 2, 1, '#FFFFFF');
  px(109, 16, '#FBCFE8');
  // Lavender-pink sparkles
  for (const [sx, sy] of [
    [18, 12],
    [104, 34],
    [54, 18],
  ]) {
    rect(sx - 1, sy, 3, 1, '#F0ABFC');
    rect(sx, sy - 1, 1, 3, '#F0ABFC');
    px(sx, sy, '#FFFFFF');
  }
}

function drawCrystalFlowerThumb(ctx: CanvasRenderingContext2D) {
  // High-detail 128x96 Pixel Full HD showcase rendering of Hoa Thủy Tinh (scaled 2x -> 256x192)
  const cx = 60;
  const seatY = 80;
  const domeY = seatY - 56; // Compact showcase proportions for crisp full canopy + saucer in 4:3 card

  // Crescent + canopy dome + hanging crystal bell-flowers
  drawCrystalCanopyDome(ctx, cx, domeY, 180);
  drawCrystalBellFlowerCluster(ctx, cx + 27, domeY + 4, 180);

  // 5 slender spiral crystal pillars
  drawThinSpiralCrystalPillar(ctx, cx - 32, domeY + 2, seatY + 1, 'back');
  drawThinSpiralCrystalPillar(ctx, cx - 18, domeY + 3, seatY + 2, 'front');
  drawThinSpiralCrystalPillar(ctx, cx + 2, domeY - 2, seatY - 2, 'midBack');
  drawThinSpiralCrystalPillar(ctx, cx + 19, domeY + 1, seatY + 1, 'back');
  drawThinSpiralCrystalPillar(ctx, cx + 32, domeY + 2, seatY + 1, 'back');

  // Crystal roses & glass botanical sprigs
  drawCrystalLeavesSprig(ctx, cx - 32, seatY - 12, 1);
  drawCrystalLeavesSprig(ctx, cx - 32, seatY - 26, -1);
  drawCrystalPixelRose(ctx, cx - 31, seatY - 18, 'md');
  drawCrystalPixelRose(ctx, cx - 31, seatY - 34, 'sm');
  drawCrystalLeavesSprig(ctx, cx + 29, seatY - 8, -1);
  drawCrystalPixelRose(ctx, cx + 29, seatY - 11, 'sm');

  // Faceted diamond crystal saucer base + front crystal roses
  drawCrystalSaucerSeat(ctx, cx, seatY);
  drawCrystalLeavesSprig(ctx, cx - 26, seatY + 2, 1);
  drawCrystalPixelRose(ctx, cx - 21, seatY + 4, 'lg');
  drawCrystalPixelRose(ctx, cx - 21, domeY + 2, 'md');

  // Twinkling 4-point diamond stars around the crystal pavilion
  const stars = [
    [16, 18],
    [104, 24],
    [111, 56],
    [14, 62],
    [76, 8],
  ];
  for (const [sx, sy] of stars) {
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(sx - 2, sy, 5, 1);
    ctx.fillRect(sx, sy - 2, 1, 5);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(sx - 1, sy, 3, 1);
    ctx.fillRect(sx, sy - 1, 1, 3);
  }
}

export function getMountThumbUrl(id: string): string {
  const cached = thumbCache.get(id);
  if (cached) return cached;

  if (id === 'cuu_kiem_hoang_kim') {
    const out = document.createElement('canvas');
    out.width = 192;
    out.height = 144;
    const oCtx = out.getContext('2d');
    if (oCtx) {
      oCtx.imageSmoothingEnabled = true;
      oCtx.imageSmoothingQuality = 'high';
      drawCuuKiemHoangKimThumb(oCtx, out.width, out.height);
    }
    const url = out.toDataURL('image/png');
    thumbCache.set(id, url);
    return url;
  }

  const isHiResBroom = id === 'spring_broom';
  const isHiResCrystal = id === 'crystal_flower';
  const w = isHiResCrystal ? 128 : isHiResBroom ? 128 : 64;
  const h = isHiResCrystal ? 96 : isHiResBroom ? 72 : 36;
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
    } else if (id === 'dandelion_mount') {
      drawDandelionMountThumb(rCtx);
    } else if (id === 'spring_broom') {
      drawSpringBroomThumb(rCtx);
    } else if (id === 'crystal_flower') {
      drawCrystalFlowerThumb(rCtx);
    } else {
      drawComingSoonThumb(rCtx, id);
    }
  }

  const scale = isHiResCrystal || isHiResBroom ? 2 : 3;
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
