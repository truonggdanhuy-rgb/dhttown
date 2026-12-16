import { CharacterAction, MountId } from '../types/avatar';
import {
  ExternalMountEntry,
  getExternalMountEntry,
  getLoadedMountSpriteImage,
  resolveMountAssetUrl,
} from './packLoader';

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

export function isActionSuspendingHandItem(
  action: CharacterAction,
  mountId?: MountId
): boolean {
  if (mountId && mountId !== 'none' && !isActionSuspendingMount(action)) {
    return true;
  }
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
    const phase = (((tick % periodMs) + periodMs) % periodMs) / periodMs;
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

  if (mountId === 'lung_nguyet_toa') {
    // Lung Nguyệt Tọa (Rank S+) — vầng trăng khuyết S+ đại cảnh êm ái (không lắc sóng chóng mặt), ngồi dáng chổi bay
    const isMoving = action === 'walk' || action === 'serve_cloche';
    const periodMs = isMoving ? 800 : 1600;
    const phase = (((tick % periodMs) + periodMs) % periodMs) / periodMs;
    const angle = phase * Math.PI * 2;
    const floatWave = Math.sin(angle);
    const bodyLift = Math.round((isMoving ? 19 : 18) + floatWave * 1.1);
    const swingA = Math.round(Math.sin(angle) * (isMoving ? 0.9 : 0.4));
    const swingB = Math.round(Math.sin(angle + Math.PI) * (isMoving ? 0.9 : 0.4));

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
      boardTiltPx: 0,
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
    // Hoa Thủy Tinh (Rank S+) — lầu hoa pha lê lơ lửng nhún nhẹ êm ái, chân thả tự nhiên qua mép đĩa
    const isMoving = action === 'walk' || action === 'serve_cloche';
    const periodMs = isMoving ? 560 : 960;
    const phase = (((tick % periodMs) + periodMs) % periodMs) / periodMs;
    const angle = phase * Math.PI * 2;
    const floatWave = Math.sin(angle);
    const bodyLift = isMoving
      ? Math.round(19 + floatWave * 1.5)
      : Math.round(19 + floatWave * 1.6);
    const legSwayA = Math.round(Math.sin(angle - 0.35) * (isMoving ? 0.9 : 0.7));
    const legSwayB = Math.round(Math.sin(angle + 0.35) * (isMoving ? 0.9 : 0.7));

    return {
      active: true,
      mountId,
      bodyYOffset: -bodyLift,
      headYOffset: -bodyLift,
      leftLegDx: 0,
      rightLegDx: 0,
      leftLegDyOverride: -1 + legSwayA,
      rightLegDyOverride: -1 + legSwayB,
      boardLiftPx: bodyLift,
      boardTiltPx: Math.round(floatWave * 0.8),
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

  if (mountId !== 'jet_hoverboard') {
    const ext = getExternalMountEntry(mountId);
    if (ext) {
      const isMoving = action === 'walk' || action === 'serve_cloche';
      const periodMs = Math.max(240, ext.sprite.periodMs ?? (isMoving ? 560 : 960));
      const phase = (((tick % periodMs) + periodMs) % periodMs) / periodMs;
      const angle = phase * Math.PI * 2;
      const floatWave = Math.sin(angle);
      const liftBase = ext.sprite.bobLiftPx ?? 14;
      const amp = ext.sprite.bobAmpPx ?? 1.5;
      const bodyLift = Math.round(liftBase + floatWave * amp);
      const pose = ext.sprite.pose ?? 'sit';
      return {
        active: true,
        mountId,
        bodyYOffset: -bodyLift,
        headYOffset: -bodyLift,
        leftLegDx: 0,
        rightLegDx: 0,
        leftLegDyOverride: pose === 'sit' ? -2 + Math.round(floatWave * 0.6) : 0,
        rightLegDyOverride: pose === 'sit' ? -2 - Math.round(floatWave * 0.6) : 0,
        boardLiftPx: bodyLift,
        boardTiltPx: Math.round(floatWave * 0.8),
        wheelFrame: Math.floor(phase * 4) % 4,
        pulsePhase: phase,
        useHoverStanceArms: pose === 'hover',
        useSkatingStanceArms: false,
        useDandelionGripPose: false,
        useSeatedMountPose: pose === 'sit',
        useBroomGripPose: false,
        useCrystalPillarGripPose: false,
        useSwordMasterIdlePose: false,
      };
    }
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
  _leftHandX?: number,
  _leftHandY?: number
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
  }
}

// ============================================================================
// HOA THỦY TINH (RANK S+) — ĐẠI LẦU HOA PHA LÊ TRONG SUỐT FULL HD (2x NATIVE)
// ============================================================================

const CF_TEX_W = 280; // 140 logical units @ 2x Full HD
const CF_TEX_H = 370; // 185 logical units @ 2x Full HD
const CF_ANCHOR_X = 140; // logical cx -> 70
const CF_ANCHOR_Y = 304; // logical seatY -> 152 (domeY = seatY - 190 in 2x = 114, top reaches ~12)

let crystalFlowerUnderFrontCache: HTMLCanvasElement | null = null;
let crystalFlowerUnderBackCache: HTMLCanvasElement | null = null;
let crystalFlowerTopFrontCache: HTMLCanvasElement | null = null;
let crystalFlowerTopBackCache: HTMLCanvasElement | null = null;

function drawFullHdCrystalLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angleDeg: number,
  len: number,
  width: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((angleDeg * Math.PI) / 180);

  const grad = ctx.createLinearGradient(0, 0, len, 0);
  grad.addColorStop(0, 'rgba(67, 56, 202, 0.85)');
  grad.addColorStop(0.42, 'rgba(99, 102, 241, 0.72)');
  grad.addColorStop(0.78, 'rgba(186, 230, 253, 0.88)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0.96)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -width, len, 0);
  ctx.quadraticCurveTo(len * 0.45, width, 0, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(1, 0);
  ctx.lineTo(len - 1, 0);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(79, 70, 229, 0.65)';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -width, len, 0);
  ctx.quadraticCurveTo(len * 0.45, width, 0, 0);
  ctx.stroke();

  ctx.restore();
}

function drawFullHdCrystalRose(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number
) {
  ctx.save();
  ctx.translate(cx, cy);

  // Soft icy glow behind flower
  const glow = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 1.45);
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.82)');
  glow.addColorStop(0.55, 'rgba(186, 230, 253, 0.45)');
  glow.addColorStop(1, 'rgba(165, 180, 252, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
  ctx.fill();

  // Outer ring of 6 cupped translucent crystal petals
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 - 0.3;
    ctx.save();
    ctx.rotate(a);
    const pGrad = ctx.createRadialGradient(0, r * 0.3, r * 0.1, 0, r * 0.5, r * 0.72);
    pGrad.addColorStop(0, 'rgba(199, 210, 254, 0.88)');
    pGrad.addColorStop(0.55, 'rgba(240, 249, 255, 0.94)');
    pGrad.addColorStop(1, '#FFFFFF');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.56, r * 0.48, r * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.52)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(0, r * 0.58, r * 0.34, 0.25, Math.PI - 0.25);
    ctx.stroke();
    ctx.restore();
  }

  // Middle ring of 5 cupped pearl petals
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.2;
    ctx.save();
    ctx.rotate(a);
    const mGrad = ctx.createLinearGradient(0, 0, 0, r * 0.65);
    mGrad.addColorStop(0, 'rgba(165, 180, 252, 0.82)');
    mGrad.addColorStop(0.5, '#FFFFFF');
    mGrad.addColorStop(1, '#E0F2FE');
    ctx.fillStyle = mGrad;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.36, r * 0.34, r * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(129, 140, 248, 0.55)';
    ctx.lineWidth = 0.75;
    ctx.stroke();
    ctx.restore();
  }

  // Inner rosebud spiral & luminous diamond core
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(129, 140, 248, 0.75)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.19, 0.2, Math.PI * 1.45);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(r * 0.04, -r * 0.03, r * 0.1, Math.PI, Math.PI * 2.2);
  ctx.stroke();

  ctx.restore();
}

function drawFullHdCrystalLotusBlossom(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scaleFactor = 1
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scaleFactor, scaleFactor);

  // Soft prism aura
  const aura = ctx.createRadialGradient(0, 0, 3, 0, 0, 38);
  aura.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  aura.addColorStop(0.4, 'rgba(186, 230, 253, 0.55)');
  aura.addColorStop(1, 'rgba(165, 180, 252, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 2);
  ctx.fill();

  const petals: Array<{ angle: number; len: number; w: number }> = [
    { angle: -95, len: 34, w: 9.5 },
    { angle: -52, len: 32, w: 9 },
    { angle: -15, len: 35, w: 9.5 },
    { angle: 28, len: 30, w: 8.5 },
    { angle: 74, len: 28, w: 8.5 },
    { angle: 122, len: 29, w: 8.5 },
    { angle: 168, len: 32, w: 9 },
    { angle: -140, len: 30, w: 8.5 },
  ];

  for (const pt of petals) {
    ctx.save();
    ctx.rotate((pt.angle * Math.PI) / 180);
    const pGrad = ctx.createLinearGradient(0, 0, pt.len, 0);
    pGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    pGrad.addColorStop(0.5, 'rgba(224, 242, 254, 0.78)');
    pGrad.addColorStop(1, 'rgba(199, 210, 254, 0.55)');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(pt.len * 0.52, -pt.w, pt.len, 0);
    ctx.quadraticCurveTo(pt.len * 0.52, pt.w, 0, 0);
    ctx.closePath();
    ctx.fill();

    // Crisp translucent white rim + crystal vein
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(129, 140, 248, 0.6)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(pt.len * 0.88, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Blazing star gem center
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#818CF8';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

function drawFullHdSpiralPillar(
  ctx: CanvasRenderingContext2D,
  x: number,
  yTop: number,
  yBot: number,
  variant: 'front' | 'back' | 'midBack'
) {
  const alpha = variant === 'midBack' ? 0.52 : variant === 'back' ? 0.84 : 0.95;
  const halfW = variant === 'midBack' ? 1.8 : 2.2; // ~4px in 2x = 2px logical (thin!)

  ctx.save();
  ctx.globalAlpha = alpha;

  // Glossy translucent glass column body
  const colGrad = ctx.createLinearGradient(x - halfW, 0, x + halfW, 0);
  colGrad.addColorStop(0, '#4F46E5');
  colGrad.addColorStop(0.28, '#BAE6FD');
  colGrad.addColorStop(0.58, '#FFFFFF');
  colGrad.addColorStop(0.82, '#DDD6FE');
  colGrad.addColorStop(1, '#4338CA');
  ctx.fillStyle = colGrad;
  ctx.fillRect(Math.round(x - halfW), Math.round(yTop), Math.round(halfW * 2), Math.round(yBot - yTop));

  // Diagonal twisted crystal pearl ribbon along column
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.4;
  for (let y = yTop + 6; y < yBot - 6; y += 14) {
    ctx.beginPath();
    ctx.moveTo(x - halfW + 0.5, y);
    ctx.lineTo(x + halfW - 0.5, y + 6);
    ctx.stroke();
  }

  // Ornate crystal pearl collars at top & bottom joints
  for (const cy of [yTop + 1, yBot - 2]) {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(x, cy, halfW + 1.8, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6366F1';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
  ctx.restore();
}

function drawFullHdCrystalDome(
  ctx: CanvasRenderingContext2D,
  cx: number,
  domeY: number
) {
  const rx = 104; // 208px wide in 2x (104 logical!)
  const domeH = 62; // 62px cupola height in 2x (31 logical!)

  // 1. Giant sculpted Crystal Crescent Moon rising behind/beside upper-right dome
  ctx.save();
  const moonGrad = ctx.createLinearGradient(cx + 30, domeY - 76, cx + 124, domeY - 4);
  moonGrad.addColorStop(0, 'rgba(255, 255, 255, 0.94)');
  moonGrad.addColorStop(0.45, 'rgba(224, 242, 254, 0.82)');
  moonGrad.addColorStop(1, 'rgba(165, 180, 252, 0.65)');
  ctx.fillStyle = moonGrad;
  ctx.beginPath();
  ctx.moveTo(cx + 24, domeY - 76);
  ctx.quadraticCurveTo(cx + 128, domeY - 62, cx + 106, domeY + 2);
  ctx.quadraticCurveTo(cx + 102, domeY - 44, cx + 24, domeY - 76);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(99, 102, 241, 0.68)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(cx + 24, domeY - 76);
  ctx.quadraticCurveTo(cx + 128, domeY - 62, cx + 106, domeY + 2);
  ctx.stroke();
  ctx.restore();

  // 2. Interior back-wall dome ceiling (3D hollow crystal vault visible inside ring)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, domeY, rx, 16, 0, 0, Math.PI * 2);
  const innerGrad = ctx.createRadialGradient(cx, domeY - 6, 8, cx, domeY, rx);
  innerGrad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
  innerGrad.addColorStop(0.55, 'rgba(186, 230, 253, 0.45)');
  innerGrad.addColorStop(1, 'rgba(129, 140, 248, 0.56)');
  ctx.fillStyle = innerGrad;
  ctx.fill();
  ctx.restore();

  // 3. Outer vaulted cupola dome shell with crisp geodesic diamond prism facets!
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - rx, domeY);
  ctx.bezierCurveTo(
    cx - rx + 4,
    domeY - domeH * 0.85,
    cx - rx * 0.42,
    domeY - domeH,
    cx,
    domeY - domeH
  );
  ctx.bezierCurveTo(
    cx + rx * 0.42,
    domeY - domeH,
    cx + rx - 4,
    domeY - domeH * 0.85,
    cx + rx,
    domeY
  );
  ctx.quadraticCurveTo(cx, domeY - 12, cx - rx, domeY);
  ctx.closePath();

  const shellGrad = ctx.createLinearGradient(cx - rx, domeY - domeH, cx + rx, domeY);
  shellGrad.addColorStop(0, 'rgba(224, 242, 254, 0.82)');
  shellGrad.addColorStop(0.28, 'rgba(255, 255, 255, 0.88)');
  shellGrad.addColorStop(0.52, 'rgba(196, 181, 253, 0.72)');
  shellGrad.addColorStop(0.76, 'rgba(147, 197, 253, 0.76)');
  shellGrad.addColorStop(1, 'rgba(245, 208, 254, 0.78)');
  ctx.fillStyle = shellGrad;
  ctx.fill();
  ctx.clip();

  // Geodesic cut-crystal diamond polygon grid across the cupola
  const rings = [0, 0.34, 0.68, 1.0];
  const cols = 10;
  const getRingPt = (ringFrac: number, colFrac: number): [number, number] => {
    const theta = (colFrac - 0.5) * Math.PI; // -pi/2 .. +pi/2
    const rScale = Math.sin((ringFrac * Math.PI) / 2);
    const px = cx + Math.sin(theta) * rx * rScale;
    const py = domeY - domeH * Math.cos((ringFrac * Math.PI) / 2) - Math.cos(theta) * 8 * ringFrac;
    return [px, py];
  };

  const facetColors = [
    'rgba(255, 255, 255, 0.52)',
    'rgba(186, 230, 253, 0.48)',
    'rgba(196, 181, 253, 0.44)',
    'rgba(96, 165, 250, 0.38)',
    'rgba(252, 231, 243, 0.42)',
  ];

  for (let r = 0; r < rings.length - 1; r++) {
    for (let c = 0; c < cols; c++) {
      const p00 = getRingPt(rings[r], c / cols);
      const p01 = getRingPt(rings[r], (c + 1) / cols);
      const p11 = getRingPt(rings[r + 1], (c + 1) / cols);
      const p10 = getRingPt(rings[r + 1], c / cols);
      const mid: [number, number] = [
        (p00[0] + p01[0] + p11[0] + p10[0]) / 4,
        (p00[1] + p01[1] + p11[1] + p10[1]) / 4,
      ];

      // Split quad into crystal triangles for dazzling diamond refraction
      const tris: Array<[[number, number], [number, number], [number, number]]> = [
        [p00, p01, mid],
        [p01, p11, mid],
        [p11, p10, mid],
        [p10, p00, mid],
      ];
      tris.forEach((tri, ti) => {
        ctx.fillStyle = facetColors[(r * 3 + c * 2 + ti) % facetColors.length];
        ctx.beginPath();
        ctx.moveTo(tri[0][0], tri[0][1]);
        ctx.lineTo(tri[1][0], tri[1][1]);
        ctx.lineTo(tri[2][0], tri[2][1]);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = ti % 2 === 0 ? 'rgba(255, 255, 255, 0.78)' : 'rgba(99, 102, 241, 0.42)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      });
    }
  }
  ctx.restore();

  // Crisp outer cupola contour
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - rx, domeY);
  ctx.bezierCurveTo(
    cx - rx + 4,
    domeY - domeH * 0.85,
    cx - rx * 0.42,
    domeY - domeH,
    cx,
    domeY - domeH
  );
  ctx.bezierCurveTo(
    cx + rx * 0.42,
    domeY - domeH,
    cx + rx - 4,
    domeY - domeH * 0.85,
    cx + rx,
    domeY
  );
  ctx.strokeStyle = 'rgba(67, 56, 202, 0.78)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.restore();

  // 4. Beveled jeweled crown hoop rim (upper arch)
  ctx.save();
  const rimGrad = ctx.createLinearGradient(cx - rx, domeY - 12, cx + rx, domeY + 4);
  rimGrad.addColorStop(0, '#93C5FD');
  rimGrad.addColorStop(0.28, '#FFFFFF');
  rimGrad.addColorStop(0.55, '#DDD6FE');
  rimGrad.addColorStop(0.8, '#BAE6FD');
  rimGrad.addColorStop(1, '#818CF8');
  ctx.strokeStyle = 'rgba(67, 56, 202, 0.76)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(cx, domeY, rx, 14, 0, Math.PI, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = rimGrad;
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.ellipse(cx, domeY, rx, 14, 0, Math.PI, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(cx, domeY - 1, rx - 1, 13.5, 0, Math.PI + 0.08, Math.PI * 2 - 0.08);
  ctx.stroke();

  // Jeweled baguette gems studded along the front arch rim
  for (let a = Math.PI + 0.14; a <= Math.PI * 2 - 0.14; a += 0.24) {
    const gx = cx + Math.cos(a) * rx;
    const gy = domeY + Math.sin(a) * 14;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(gx - 2, gy - 1.5, 4, 3);
    ctx.fillStyle = '#818CF8';
    ctx.fillRect(gx - 1, gy - 0.5, 2, 1.5);
  }
  ctx.restore();

  // 5. Apex Diamond Finial Spire on top of dome
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(cx, domeY - domeH - 13);
  ctx.lineTo(cx + 5.5, domeY - domeH - 3);
  ctx.lineTo(cx, domeY - domeH + 3);
  ctx.lineTo(cx - 5.5, domeY - domeH - 3);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4F46E5';
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.restore();

  // 6. Crystal calyx socket on top-right of dome (animated blooming flower renders dynamically on top)
  ctx.save();
  ctx.translate(cx + 62, domeY - 26);
  const calyxGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, 11);
  calyxGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  calyxGrad.addColorStop(0.55, 'rgba(186, 230, 253, 0.7)');
  calyxGrad.addColorStop(1, 'rgba(129, 140, 248, 0)');
  ctx.fillStyle = calyxGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E0F2FE';
  ctx.beginPath();
  ctx.ellipse(0, 3, 6.5, 3.2, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(99, 102, 241, 0.65)';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.restore();
}

function drawFullHdCrystalSaucerNearBowl(
  ctx: CanvasRenderingContext2D,
  cx: number,
  seatY: number,
  includeNearRimLip = false
) {
  const rx = 100; // 200px wide in 2x (100 logical!)
  const ry = 14;
  const bowlDepth = 22;
  const rows = [
    { yOff: 3, w: rx, h: 7 },
    { yOff: 10, w: rx * 0.84, h: 7 },
    { yOff: 17, w: rx * 0.58, h: 6 },
  ];

  const traceBowlOutline = () => {
    ctx.beginPath();
    ctx.moveTo(cx - rx, seatY + (includeNearRimLip ? 0 : 2));
    ctx.quadraticCurveTo(cx - rx * 0.85, seatY + bowlDepth + 1, cx, seatY + bowlDepth + 5);
    ctx.quadraticCurveTo(cx + rx * 0.85, seatY + bowlDepth + 1, cx + rx, seatY + (includeNearRimLip ? 0 : 2));
    if (includeNearRimLip) {
      // Trace strictly along the near-camera lower rim arc so the flat top cushion & rider hips above stay unoccluded
      ctx.ellipse(cx, seatY, rx, ry, 0, 0, Math.PI, false);
    }
    ctx.closePath();
  };

  // Solid base bowl silhouette under facets
  ctx.save();
  traceBowlOutline();
  const bowlBaseGrad = ctx.createLinearGradient(cx - rx, seatY, cx + rx, seatY + bowlDepth);
  bowlBaseGrad.addColorStop(0, 'rgba(147, 197, 253, 0.96)');
  bowlBaseGrad.addColorStop(0.35, 'rgba(224, 242, 254, 0.98)');
  bowlBaseGrad.addColorStop(0.65, 'rgba(196, 181, 253, 0.96)');
  bowlBaseGrad.addColorStop(1, 'rgba(99, 102, 241, 0.95)');
  ctx.fillStyle = bowlBaseGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(49, 46, 129, 0.78)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  if (includeNearRimLip) {
    traceBowlOutline();
    ctx.clip();
  }

  // Crisp cut-diamond prism facets on the bowl tiers
  const prismPalette = [
    '#FFFFFF',
    '#BAE6FD',
    '#E0F2FE',
    '#C4B5FD',
    '#F5D0FE',
    '#93C5FD',
  ];
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    const nextW = r + 1 < rows.length ? rows[r + 1].w : 12;
    const segs = 12 - r * 2;
    for (let s = 0; s < segs; s++) {
      const f0 = (s / segs) * 2 - 1;
      const f1 = ((s + 1) / segs) * 2 - 1;
      const x0Top = cx + f0 * row.w;
      const x1Top = cx + f1 * row.w;
      const x0Bot = cx + f0 * nextW;
      const x1Bot = cx + f1 * nextW;
      const yTop = seatY + row.yOff + (1 - Math.abs((f0 + f1) * 0.5)) * 5;
      const yBot = seatY + row.yOff + row.h + (1 - Math.abs((f0 + f1) * 0.5)) * 4;

      ctx.fillStyle = prismPalette[(r * 3 + s) % prismPalette.length];
      ctx.globalAlpha = 0.82;
      ctx.beginPath();
      ctx.moveTo(x0Top, yTop);
      ctx.lineTo(x1Top, yTop);
      ctx.lineTo(x1Bot, yBot);
      ctx.lineTo(x0Bot, yBot);
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = 0.88;
      ctx.strokeStyle = s % 2 === 0 ? '#FFFFFF' : 'rgba(79, 70, 229, 0.68)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }
  }
  ctx.restore();

  // Suspended faceted crystal icicle drop beneath bowl center
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(cx, seatY + bowlDepth + 11);
  ctx.lineTo(cx + 4.5, seatY + bowlDepth + 4);
  ctx.lineTo(cx, seatY + bowlDepth + 1);
  ctx.lineTo(cx - 4.5, seatY + bowlDepth + 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6366F1';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // Near-camera beveled saucer rim lip arc (only draws the crisp curved border, never covers cushion/hips above)
  if (includeNearRimLip) {
    ctx.save();
    ctx.strokeStyle = 'rgba(79, 70, 229, 0.82)';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.ellipse(cx, seatY, rx, ry, 0, 0.02, Math.PI - 0.02);
    ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(cx, seatY, rx - 0.5, ry - 0.5, 0, 0.03, Math.PI - 0.03);
    ctx.stroke();
    ctx.restore();
  }
}

function drawFullHdCrystalSaucerSeatOnly(
  ctx: CanvasRenderingContext2D,
  cx: number,
  seatY: number
) {
  const rx = 100; // 200px wide in 2x (100 logical!)
  const ry = 14;

  // Top glowing pearl-aurora oval seat surface
  ctx.save();
  const topGrad = ctx.createRadialGradient(cx - 14, seatY - 3, 10, cx, seatY, rx);
  topGrad.addColorStop(0, '#FFFFFF');
  topGrad.addColorStop(0.55, 'rgba(224, 242, 254, 0.95)');
  topGrad.addColorStop(0.85, 'rgba(221, 214, 254, 0.92)');
  topGrad.addColorStop(1, 'rgba(147, 197, 253, 0.94)');
  ctx.fillStyle = topGrad;
  ctx.beginPath();
  ctx.ellipse(cx, seatY, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  // Double jeweled bevel border around seat cushion
  ctx.strokeStyle = 'rgba(79, 70, 229, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.ellipse(cx, seatY, rx - 2, ry - 1.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawFullHdCrystalSaucer(
  ctx: CanvasRenderingContext2D,
  cx: number,
  seatY: number
) {
  drawFullHdCrystalSaucerNearBowl(ctx, cx, seatY, false);
  drawFullHdCrystalSaucerSeatOnly(ctx, cx, seatY);
}

function getCrystalFlowerTemplates(): {
  underFront: HTMLCanvasElement;
  underBack: HTMLCanvasElement;
  topFront: HTMLCanvasElement;
  topBack: HTMLCanvasElement;
} {
  if (
    crystalFlowerUnderFrontCache &&
    crystalFlowerUnderBackCache &&
    crystalFlowerTopFrontCache &&
    crystalFlowerTopBackCache
  ) {
    return {
      underFront: crystalFlowerUnderFrontCache,
      underBack: crystalFlowerUnderBackCache,
      topFront: crystalFlowerTopFrontCache,
      topBack: crystalFlowerTopBackCache,
    };
  }

  const cx = CF_ANCHOR_X;
  const seatY = CF_ANCHOR_Y;
  const domeY = seatY - 180; // 124 -> cupola reaches 62, crescent reaches ~48

  const buildUnder = (isBack: boolean) => {
    const c = document.createElement('canvas');
    c.width = CF_TEX_W;
    c.height = CF_TEX_H;
    const ctx = c.getContext('2d');
    if (!ctx) return c;

    // 1. Canopy dome, crescent & lotus calyx
    drawFullHdCrystalDome(ctx, cx, domeY);

    // 2. Far-side thin spiral crystal pillars (2px logical = 4px in 2x!)
    drawFullHdSpiralPillar(ctx, cx - 100, domeY + 4, seatY + 2, 'back');
    drawFullHdSpiralPillar(ctx, cx + 4, domeY - 4, seatY - 4, 'midBack');
    if (!isBack) {
      drawFullHdSpiralPillar(ctx, cx + 56, domeY + 2, seatY + 2, 'back');
    }
    drawFullHdSpiralPillar(ctx, cx + 100, domeY + 4, seatY + 2, 'back');

    // 3. Climbing botanical crystal vine & roses along far-left & right pillars
    drawFullHdCrystalLeaf(ctx, cx - 100, seatY - 18, -140, 22, 6);
    drawFullHdCrystalLeaf(ctx, cx - 100, seatY - 22, -40, 20, 5.5);
    drawFullHdCrystalLeaf(ctx, cx - 100, seatY - 48, -150, 20, 5.5);
    drawFullHdCrystalLeaf(ctx, cx - 100, seatY - 56, -35, 18, 5);
    drawFullHdCrystalLeaf(ctx, cx - 100, seatY - 82, -135, 16, 4.5);
    drawFullHdCrystalRose(ctx, cx - 101, seatY - 22, 13.5);
    drawFullHdCrystalRose(ctx, cx - 98, seatY - 58, 11.5);
    drawFullHdCrystalRose(ctx, cx - 98, seatY - 94, 8.5);

    drawFullHdCrystalLeaf(ctx, cx + 96, seatY - 24, -45, 20, 5.5);
    drawFullHdCrystalLeaf(ctx, cx + 96, seatY - 26, 25, 18, 5);
    drawFullHdCrystalLeaf(ctx, cx + 96, seatY - 34, -120, 17, 4.8);
    drawFullHdCrystalRose(ctx, cx + 94, seatY - 28, 10.5);

    // 4. Giant jewel-cut crystal saucer: in back view, only seat cushion stays behind rider;
    //    the near-side beveled rim & faceted bowl move to topBack so rider sits INSIDE the dish!
    if (isBack) {
      drawFullHdCrystalSaucerSeatOnly(ctx, cx, seatY);
    } else {
      drawFullHdCrystalSaucer(ctx, cx, seatY);
    }
    return c;
  };

  const drawForegroundRoses = (ctx: CanvasRenderingContext2D) => {
    // Upper-left canopy rim crystal rose + inner pillar rose
    drawFullHdCrystalLeaf(ctx, cx - 64, domeY + 10, -155, 16, 4.5);
    drawFullHdCrystalRose(ctx, cx - 64, domeY + 10, 11);
    drawFullHdCrystalRose(ctx, cx - 52, domeY + 50, 9.5);

    // Signature huge front-left saucer rim white crystal rose + crystal leaf spray
    drawFullHdCrystalLeaf(ctx, cx - 66, seatY + 9, -155, 22, 6);
    drawFullHdCrystalLeaf(ctx, cx - 62, seatY + 11, -22, 20, 5.5);
    drawFullHdCrystalLeaf(ctx, cx - 66, seatY + 15, 155, 18, 5);
    drawFullHdCrystalRose(ctx, cx - 64, seatY + 10, 15.5);
  };

  const buildTopFront = () => {
    const c = document.createElement('canvas');
    c.width = CF_TEX_W;
    c.height = CF_TEX_H;
    const ctx = c.getContext('2d');
    if (!ctx) return c;

    drawForegroundRoses(ctx);
    return c;
  };

  const buildTopBack = () => {
    const c = document.createElement('canvas');
    c.width = CF_TEX_W;
    c.height = CF_TEX_H;
    const ctx = c.getContext('2d');
    if (!ctx) return c;

    // 1. Near-camera spiral pillar on right side (framing rider inside the crystal cage)
    drawFullHdSpiralPillar(ctx, cx + 56, domeY + 2, seatY + 2, 'front');

    // 2. Near-camera faceted crystal bowl & saucer rim cradling rider inside the seat
    drawFullHdCrystalSaucerNearBowl(ctx, cx, seatY, true);

    // 3. Foreground sculpted crystal roses & leaves on rim
    drawForegroundRoses(ctx);
    return c;
  };

  crystalFlowerUnderFrontCache = buildUnder(false);
  crystalFlowerUnderBackCache = buildUnder(true);
  crystalFlowerTopFrontCache = buildTopFront();
  crystalFlowerTopBackCache = buildTopBack();
  return {
    underFront: crystalFlowerUnderFrontCache,
    underBack: crystalFlowerUnderBackCache,
    topFront: crystalFlowerTopFrontCache,
    topBack: crystalFlowerTopBackCache,
  };
}

function drawDynamicBellGarland(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  anchorY: number,
  tick: number,
  unitScale: number
) {
  const sway = Math.sin((((tick % 960) + 960) % 960) / 960 * Math.PI * 2) * 2.2;
  const bells = [
    { dx: 0, len: 28, r: 6.5 },
    { dx: 14, len: 46, r: 7.5 },
    { dx: -10, len: 58, r: 5.8 },
  ];
  ctx.save();
  for (let i = 0; i < bells.length; i++) {
    const b = bells[i];
    const bx = anchorX + (b.dx + sway * (0.7 + i * 0.25)) * unitScale;
    const by = anchorY + b.len * unitScale;
    const r = b.r * unitScale;

    // Slender glowing crystal filament
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.lineWidth = Math.max(1, 0.9 * unitScale);
    ctx.beginPath();
    ctx.moveTo(anchorX + b.dx * unitScale, anchorY);
    ctx.lineTo(bx, by);
    ctx.stroke();

    // Flared translucent white crystal lily-bell flower
    const bellGrad = ctx.createLinearGradient(bx, by, bx, by + r * 1.4);
    bellGrad.addColorStop(0, 'rgba(199, 210, 254, 0.92)');
    bellGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.96)');
    bellGrad.addColorStop(1, 'rgba(224, 242, 254, 0.9)');
    ctx.fillStyle = bellGrad;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx - r * 0.95, by + r * 0.7, bx - r * 0.85, by + r * 1.35);
    ctx.lineTo(bx - r * 0.25, by + r * 1.1);
    ctx.lineTo(bx, by + r * 1.48);
    ctx.lineTo(bx + r * 0.25, by + r * 1.1);
    ctx.lineTo(bx + r * 0.85, by + r * 1.35);
    ctx.quadraticCurveTo(bx + r * 0.95, by + r * 0.7, bx, by);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.52)';
    ctx.lineWidth = Math.max(0.7, 0.75 * unitScale);
    ctx.stroke();
  }
  ctx.restore();
}

function drawExternalMountSprite(
  ctx: CanvasRenderingContext2D,
  scale: number,
  sidePad: number,
  topPad: number,
  metrics: MountMotionMetrics,
  ext: ExternalMountEntry,
  isBack: boolean
): void {
  const file = isBack && ext.sprite.backImage ? ext.sprite.backImage : ext.sprite.image;
  const img = getLoadedMountSpriteImage(file);
  if (!img) return;
  const drawW = (ext.sprite.drawW ?? 96) * scale;
  const drawH = (ext.sprite.drawH ?? 96) * scale;
  const cx = (48 + (ext.sprite.anchorDx ?? 0) + sidePad) * scale;
  const cy = (74 + metrics.bodyYOffset + (ext.sprite.anchorDy ?? 6) + topPad) * scale;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, cx - drawW * 0.5, cy - drawH * 0.5, drawW, drawH);
  ctx.restore();
}

export function drawMountHiResUnderRider(
  ctx: CanvasRenderingContext2D,
  scale: number,
  sidePad: number,
  topPad: number,
  metrics: MountMotionMetrics,
  tick: number,
  isBack: boolean
): void {
  if (!metrics.active) return;
  if (metrics.mountId === 'lung_nguyet_toa') {
    drawLungNguyetToaUnderLayer(ctx, scale, sidePad, topPad, metrics, tick, isBack);
    return;
  }
  if (metrics.mountId !== 'crystal_flower') {
    const ext = getExternalMountEntry(metrics.mountId);
    if (ext && (ext.sprite.renderLayer ?? 'under') === 'under') {
      drawExternalMountSprite(ctx, scale, sidePad, topPad, metrics, ext, isBack);
    }
    return;
  }
  const templates = getCrystalFlowerTemplates();
  const src = isBack ? templates.underBack : templates.underFront;

  const cx = (48 + sidePad) * scale;
  const seatY = (74 + metrics.bodyYOffset + topPad) * scale;
  const drawX = cx - (CF_ANCHOR_X / 2) * scale;
  const drawY = seatY - (CF_ANCHOR_Y / 2) * scale;
  const drawW = (CF_TEX_W / 2) * scale;
  const drawH = (CF_TEX_H / 2) * scale;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, 0, 0, CF_TEX_W, CF_TEX_H, drawX, drawY, drawW, drawH);

  // Cascading crystal bell-flowers hanging from right canopy rim
  const domeY = seatY - 90 * scale;
  drawDynamicBellGarland(ctx, cx + 42 * scale, domeY + 4 * scale, tick, scale * 0.5);
  ctx.restore();
}

export function drawMountHiResTopLayer(
  ctx: CanvasRenderingContext2D,
  scale: number,
  sidePad: number,
  topPad: number,
  metrics: MountMotionMetrics,
  leftHandX: number,
  leftHandY: number,
  tick: number,
  isBack: boolean
): void {
  if (!metrics.active) return;
  if (metrics.mountId === 'lung_nguyet_toa') {
    drawLungNguyetToaTopLayer(ctx, scale, sidePad, topPad, metrics, tick, isBack);
    return;
  }
  if (metrics.mountId !== 'crystal_flower') {
    const ext = getExternalMountEntry(metrics.mountId);
    if (ext && ext.sprite.renderLayer === 'over') {
      drawExternalMountSprite(ctx, scale, sidePad, topPad, metrics, ext, isBack);
    }
    return;
  }

  const cx = (48 + sidePad) * scale;
  const seatY = (74 + metrics.bodyYOffset + topPad) * scale;
  const domeY = seatY - 90 * scale;

  ctx.save();
  // 1. Foreground thin gripped crystal pillar at cx - 26 (aligned cleanly with leftHandX = 22)
  void leftHandX;
  const gapHalf2 = 7;

  ctx.save();
  ctx.scale(scale * 0.5, scale * 0.5);
  const px2 = (cx / scale - 26) * 2;
  const top2 = (domeY / scale + 4) * 2;
  const bot2 = (seatY / scale + 2) * 2;
  const handY2 = (leftHandY + topPad) * 2;

  if (handY2 - gapHalf2 > top2 + 4) {
    drawFullHdSpiralPillar(ctx, px2, top2, handY2 - gapHalf2, 'front');
  }
  if (bot2 > handY2 + gapHalf2 + 4) {
    drawFullHdSpiralPillar(ctx, px2, handY2 + gapHalf2, bot2, 'front');
  }
  ctx.restore();

  // 2. Signature foreground layer:
  //    - Front view: sculpted white crystal roses & leaves on rim
  //    - Back view: near-camera crystal saucer rim & bowl + near-right pillar + rim roses
  const templates = getCrystalFlowerTemplates();
  const drawX = cx - (CF_ANCHOR_X / 2) * scale;
  const drawY = seatY - (CF_ANCHOR_Y / 2) * scale;
  const drawW = (CF_TEX_W / 2) * scale;
  const drawH = (CF_TEX_H / 2) * scale;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    isBack ? templates.topBack : templates.topFront,
    0,
    0,
    CF_TEX_W,
    CF_TEX_H,
    drawX,
    drawY,
    drawW,
    drawH
  );

  // Steady 4-point prism facet starlight accents (smooth animated twinkles are handled at 60fps in mountEffects/premiumEffects)
  void tick;
  const starPts: Array<[number, number, number]> = [
    [cx - 32 * scale, domeY - 22 * scale, 3.2],
    [cx + 31 * scale, domeY - 13 * scale, 3.8],
    [cx - 32 * scale, seatY + 7 * scale, 3.2],
    [cx + 38 * scale, seatY + 3 * scale, 2.8],
  ];
  for (let i = 0; i < starPts.length; i++) {
    const [sx, sy, r] = starPts[i];
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(Math.round(sx - r * scale), Math.round(sy - 0.5 * scale), Math.round(r * 2 * scale), Math.max(1, Math.round(scale)));
    ctx.fillRect(Math.round(sx - 0.5 * scale), Math.round(sy - r * scale), Math.max(1, Math.round(scale)), Math.round(r * 2 * scale));
  }
  ctx.restore();
}

export function getCrystalFlowerQuantizedTick(
  action: CharacterAction,
  tick: number
): number {
  if (action === 'walk' || action === 'serve_cloche') {
    const f = Math.floor(((((tick % 560) + 560) % 560) / 560) * 8);
    return f * 70 + 20;
  }
  if (action === 'idle') {
    const f = Math.floor(((((tick % 960) + 960) % 960) / 960) * 8);
    return f * 120 + 20;
  }
  return tick;
}

/**
 * Animated blooming & sparkling crystal lotus blossom attached to the top-right roof of Hoa Thủy Tinh.
 * Cycles smoothly from a luminous crystal bud -> full wide-open glowing flower -> radiant sparkle burst -> gentle bud.
 */
export function drawCrystalFlowerRoofBloom(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  tick: number,
  unitScale = 1
): void {
  const periodMs = 2600;
  const cycle = (((tick % periodMs) + periodMs) % periodMs) / periodMs;

  let openness = 0.28;
  let burstSparkle = 0;
  if (cycle < 0.44) {
    const p = cycle / 0.44;
    // Smooth ease-out bloom opening with subtle overshoot
    const c1 = 1.25;
    const c3 = c1 + 1;
    const ease = 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
    openness = 0.28 + ease * 0.78;
    burstSparkle = Math.max(0, (p - 0.55) / 0.45);
  } else if (cycle < 0.72) {
    const p = (cycle - 0.44) / 0.28;
    openness = 1.06 + Math.sin(p * Math.PI * 2) * 0.04;
    burstSparkle = 1 - p * 0.25;
  } else {
    const p = (cycle - 0.72) / 0.28;
    const ease = p * p * (3 - 2 * p);
    openness = 1.06 - ease * 0.78;
    burstSparkle = Math.max(0, 0.75 * (1 - p * 1.4));
  }

  const spread = Math.max(0.18, Math.min(1.12, openness));
  const petalScale = 0.54 + spread * 0.48;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(unitScale, unitScale);

  // 1. Expanding prism halo behind the blooming flower
  const auraRadius = 11 + spread * 12;
  const aura = ctx.createRadialGradient(0, 0, 1.5, 0, 0, auraRadius);
  aura.addColorStop(0, `rgba(255, 255, 255, ${0.72 + burstSparkle * 0.25})`);
  aura.addColorStop(0.45, `rgba(186, 230, 253, ${0.38 + burstSparkle * 0.34})`);
  aura.addColorStop(0.78, `rgba(221, 214, 254, ${0.18 + burstSparkle * 0.2})`);
  aura.addColorStop(1, 'rgba(165, 180, 252, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, auraRadius, 0, Math.PI * 2);
  ctx.fill();

  // Radiant prism flash ring when flower blooms open at peak
  if (burstSparkle > 0.12) {
    ctx.save();
    ctx.globalAlpha = burstSparkle * 0.55;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(0, 0, 9 + (1 - burstSparkle) * 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 2. Outer ring of 8 crystal petals that physically unfurl from bud angle (-68 deg) outward
  const outerPetals: Array<{ angle: number; len: number; w: number }> = [
    { angle: -95, len: 18.5, w: 5.2 },
    { angle: -52, len: 17.5, w: 4.9 },
    { angle: -15, len: 19.0, w: 5.2 },
    { angle: 28, len: 16.5, w: 4.6 },
    { angle: 74, len: 15.5, w: 4.6 },
    { angle: 122, len: 16.0, w: 4.6 },
    { angle: 168, len: 17.5, w: 4.9 },
    { angle: -140, len: 16.5, w: 4.6 },
  ];

  const budTargetAngle = -68;
  const fanRatio = Math.min(1, Math.max(0, (spread - 0.18) / 0.88));
  for (let i = 0; i < outerPetals.length; i++) {
    const pt = outerPetals[i];
    // Shortest angular interpolation from bud angle to full open angle
    let diff = ((pt.angle - budTargetAngle + 540) % 360) - 180;
    const curAngle = budTargetAngle + diff * fanRatio;
    const len = pt.len * petalScale;
    const w = pt.w * (0.62 + spread * 0.38);

    ctx.save();
    ctx.rotate((curAngle * Math.PI) / 180);
    const pGrad = ctx.createLinearGradient(0, 0, len, 0);
    pGrad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
    pGrad.addColorStop(0.5, 'rgba(224, 242, 254, 0.84)');
    pGrad.addColorStop(1, 'rgba(199, 210, 254, 0.62)');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.52, -w, len, 0);
    ctx.quadraticCurveTo(len * 0.52, w, 0, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.lineWidth = 0.75;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(129, 140, 248, 0.58)';
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(1.5, 0);
    ctx.lineTo(len * 0.86, 0);
    ctx.stroke();
    ctx.restore();
  }

  // 3. Inner ring of 5 pearlescent petals blooming slightly staggered
  const innerSpread = Math.max(0.15, Math.min(1, (spread - 0.25) / 0.78));
  for (let i = 0; i < 5; i++) {
    const targetAng = -110 + i * 72;
    const diff = ((targetAng - budTargetAngle + 540) % 360) - 180;
    const curAng = budTargetAngle + diff * (0.25 + innerSpread * 0.75);
    const len = (7.2 + innerSpread * 4.8);
    const w = 2.4 + innerSpread * 1.4;

    ctx.save();
    ctx.rotate((curAng * Math.PI) / 180);
    const inGrad = ctx.createLinearGradient(0, 0, len, 0);
    inGrad.addColorStop(0, '#FFFFFF');
    inGrad.addColorStop(0.6, 'rgba(245, 208, 254, 0.85)');
    inGrad.addColorStop(1, 'rgba(186, 230, 253, 0.72)');
    ctx.fillStyle = inGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.52, -w, len, 0);
    ctx.quadraticCurveTo(len * 0.52, w, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 0.6;
    ctx.stroke();
    ctx.restore();
  }

  // 4. Blazing diamond star gem core
  const coreR = 2.8 + spread * 0.9;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(0, 0, coreR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#818CF8';
  ctx.lineWidth = 0.7;
  ctx.stroke();

  // 5. Sparkling 4-point diamond stars & drifting prism motes ("lấp lánh")
  const twinkleSpots = [
    { x: 0, y: 0, speed: 620, phase: 0.0, maxArm: 6.5 + burstSparkle * 3.5, color: '#FFFFFF' },
    { x: -11 * spread, y: -12 * spread, speed: 780, phase: 0.18, maxArm: 4.5, color: '#BAE6FD' },
    { x: 13 * spread, y: -9 * spread, speed: 690, phase: 0.42, maxArm: 5.0, color: '#E9D5FF' },
    { x: 14 * spread, y: 8 * spread, speed: 840, phase: 0.65, maxArm: 4.2, color: '#BAE6FD' },
    { x: -12 * spread, y: 9 * spread, speed: 740, phase: 0.82, maxArm: 4.2, color: '#FFFFFF' },
    { x: 3 * spread, y: -16 * spread, speed: 650, phase: 0.31, maxArm: 4.8, color: '#F5D0FE' },
  ];

  for (let i = 0; i < twinkleSpots.length; i++) {
    const sp = twinkleSpots[i];
    const tp = (((tick / sp.speed) + sp.phase) % 1 + 1) % 1;
    const alpha = Math.pow(Math.sin(tp * Math.PI), 1.4) * (0.55 + burstSparkle * 0.45);
    if (alpha < 0.14) continue;
    const arm = sp.maxArm * (0.45 + 0.55 * Math.sin(tp * Math.PI));

    ctx.save();
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.fillStyle = sp.color;
    ctx.fillRect(sp.x - arm, sp.y - 0.55, arm * 2, 1.1);
    ctx.fillRect(sp.x - 0.55, sp.y - arm, 1.1, arm * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(sp.x - 0.8, sp.y - 0.8, 1.6, 1.6);
    ctx.restore();
  }

  // Rising iridescent crystal dust sparkles during bloom peak
  for (let i = 0; i < 4; i++) {
    const dp = (((tick / 1450) + i * 0.25) % 1 + 1) % 1;
    const da = Math.sin(dp * Math.PI) * (0.45 + spread * 0.5);
    if (da < 0.12) continue;
    const mx = Math.sin(dp * Math.PI * 2 + i * 1.9) * (9 * spread) + (i - 1.5) * 4;
    const my = -4 - dp * 18;
    ctx.save();
    ctx.globalAlpha = Math.min(0.95, da);
    ctx.fillStyle = i % 2 === 0 ? '#BAE6FD' : '#FFFFFF';
    ctx.fillRect(mx - 0.7, my - 0.7, 1.4, 1.4);
    ctx.restore();
  }

  ctx.restore();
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

function drawCrystalFlowerThumb(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const templates = getCrystalFlowerTemplates();
  const rad = ctx.createRadialGradient(w * 0.5, h * 0.48, 8, w * 0.5, h * 0.48, w * 0.56);
  rad.addColorStop(0, 'rgba(186, 230, 253, 0.34)');
  rad.addColorStop(0.6, 'rgba(129, 140, 248, 0.14)');
  rad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);

  const drawScale = 0.36;
  const dw = CF_TEX_W * drawScale;
  const dh = CF_TEX_H * drawScale;
  const ox = (w - dw) * 0.5;
  const oy = (h - dh) * 0.5 + 3;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(templates.underFront, 0, 0, CF_TEX_W, CF_TEX_H, ox, oy, dw, dh);
  drawFullHdSpiralPillar(
    ctx,
    ox + (CF_ANCHOR_X - 52) * drawScale,
    oy + (CF_ANCHOR_Y - 176) * drawScale,
    oy + (CF_ANCHOR_Y + 4) * drawScale,
    'front'
  );
  drawDynamicBellGarland(
    ctx,
    ox + (CF_ANCHOR_X + 84) * drawScale,
    oy + (CF_ANCHOR_Y - 172) * drawScale,
    180,
    drawScale
  );
  ctx.drawImage(templates.topFront, 0, 0, CF_TEX_W, CF_TEX_H, ox, oy, dw, dh);
  drawFullHdCrystalLotusBlossom(
    ctx,
    ox + (CF_ANCHOR_X + 62) * drawScale,
    oy + (CF_ANCHOR_Y - 180 - 26) * drawScale,
    1.08 * drawScale
  );

  // Twinkling 4-point diamond stars around the S+ showroom card
  const stars: Array<[number, number, number]> = [
    [28, 28, 5],
    [164, 34, 6],
    [172, 92, 4.5],
    [24, 102, 5],
    [122, 14, 5.5],
    [66, 126, 4],
  ];
  for (const [sx, sy, sr] of stars) {
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(sx - sr, sy - 0.7, sr * 2, 1.4);
    ctx.fillRect(sx - 0.7, sy - sr, 1.4, sr * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(sx - sr * 0.55, sy - 0.5, sr * 1.1, 1);
    ctx.fillRect(sx - 0.5, sy - sr * 0.55, 1, sr * 1.1);
  }
}

// ============================================================================
// LUNG NGUYỆT TỌA (RANK S+) — VẦNG TRĂNG KHUYẾT NGỌC BÍCH CHẠM VÀNG & MÂY TRỜI FULL HD
// ============================================================================

const LNT_TEX_W = 380; // 190 logical units @ 2x Full HD (grand S+ sanctuary scale)
const LNT_TEX_H = 380; // 190 logical units @ 2x Full HD
const LNT_ANCHOR_X = 190;
const LNT_ANCHOR_Y = 276;

let lntUnderFrontCache: HTMLCanvasElement | null = null;
let lntUnderBackCache: HTMLCanvasElement | null = null;
let lntTopFrontCache: HTMLCanvasElement | null = null;
let lntTopBackCache: HTMLCanvasElement | null = null;

function computeMoonCircleIntersections(
  x1: number,
  y1: number,
  r1: number,
  x2: number,
  y2: number,
  r2: number
): { top: { x: number; y: number }; bot: { x: number; y: number } } {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const d = Math.hypot(dx, dy) || 1;
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const xm = x1 + (a * dx) / d;
  const ym = y1 + (a * dy) / d;
  const p1 = { x: xm + (h * dy) / d, y: ym - (h * dx) / d };
  const p2 = { x: xm - (h * dy) / d, y: ym + (h * dx) / d };
  return p1.y < p2.y ? { top: p1, bot: p2 } : { top: p2, bot: p1 };
}

function traceCrescentPath(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  r1: number,
  x2: number,
  y2: number,
  r2: number
): { top: { x: number; y: number }; bot: { x: number; y: number } } {
  const { top, bot } = computeMoonCircleIntersections(x1, y1, r1, x2, y2, r2);
  const a1Top = Math.atan2(top.y - y1, top.x - x1);
  const a1Bot = Math.atan2(bot.y - y1, bot.x - x1);
  const a2Bot = Math.atan2(bot.y - y2, bot.x - x2);
  const a2Top = Math.atan2(top.y - y2, top.x - x2);

  ctx.beginPath();
  ctx.arc(x1, y1, r1, a1Top, a1Bot, true);
  ctx.arc(x2, y2, r2, a2Bot, a2Top, false);
  ctx.closePath();
  return { top, bot };
}

function drawEmeraldFourStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  palette: 'emerald' | 'gold' = 'emerald'
): void {
  ctx.save();
  ctx.translate(cx, cy);

  const auraGrad = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 1.55);
  if (palette === 'emerald') {
    auraGrad.addColorStop(0, 'rgba(236, 253, 245, 0.96)');
    auraGrad.addColorStop(0.45, 'rgba(110, 231, 183, 0.52)');
    auraGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
  } else {
    auraGrad.addColorStop(0, 'rgba(255, 251, 235, 0.96)');
    auraGrad.addColorStop(0.45, 'rgba(253, 224, 71, 0.52)');
    auraGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
  }
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
  ctx.fill();

  const innerR = r * 0.34;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = (i * Math.PI) / 4 - Math.PI / 2;
    const radLen = i % 2 === 0 ? r : innerR;
    const px = Math.cos(rad) * radLen;
    const py = Math.sin(rad) * radLen;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();

  const fillGrad = ctx.createLinearGradient(-r * 0.5, -r, r * 0.6, r);
  if (palette === 'emerald') {
    fillGrad.addColorStop(0, '#FFFFFF');
    fillGrad.addColorStop(0.32, '#A7F3D0');
    fillGrad.addColorStop(0.68, '#10B981');
    fillGrad.addColorStop(1, '#047857');
  } else {
    fillGrad.addColorStop(0, '#FFFFFF');
    fillGrad.addColorStop(0.35, '#FEF08A');
    fillGrad.addColorStop(0.7, '#F59E0B');
    fillGrad.addColorStop(1, '#B45309');
  }
  ctx.fillStyle = fillGrad;
  ctx.fill();
  ctx.strokeStyle = palette === 'emerald' ? '#FDE047' : '#78350F';
  ctx.lineWidth = Math.max(0.85, r * 0.09);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.62);
  ctx.lineTo(r * 0.15, 0);
  ctx.lineTo(0, r * 0.45);
  ctx.lineTo(-r * 0.15, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFullHdCloudPuff(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1,
  warmSide: 'left' | 'right' | 'top' = 'top',
  hangingThreads: Array<{ dx: number; len: number; hasStar?: boolean }> = []
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Soft outer moonlight glow
  const glow = ctx.createRadialGradient(0, 0, 10, 0, 2, 42);
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
  glow.addColorStop(0.6, 'rgba(254, 249, 195, 0.32)');
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.ellipse(0, 2, 42, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cascading delicate golden threads & hanging emerald/gold stars
  for (const th of hangingThreads) {
    const grad = ctx.createLinearGradient(th.dx, 7, th.dx, 7 + th.len);
    grad.addColorStop(0, 'rgba(253, 224, 71, 0.94)');
    grad.addColorStop(0.7, 'rgba(254, 240, 138, 0.85)');
    grad.addColorStop(1, 'rgba(167, 243, 208, 0.45)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(th.dx, 6);
    ctx.lineTo(th.dx, 7 + th.len);
    ctx.stroke();

    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.arc(th.dx, 7 + th.len * 0.42, 1.5, 0, Math.PI * 2);
    ctx.fill();

    if (th.hasStar) {
      drawEmeraldFourStar(ctx, th.dx, 7 + th.len, 4.0, 'emerald');
    } else {
      drawEmeraldFourStar(ctx, th.dx, 7 + th.len, 3.0, 'gold');
    }
  }

  // Sculpted 6-lobe palace dream-cloud
  const traceCloud = () => {
    ctx.beginPath();
    ctx.moveTo(-29, 8);
    ctx.bezierCurveTo(-36, 8, -36, -5, -24, -5);
    ctx.bezierCurveTo(-22, -16, -9, -20, -1, -13);
    ctx.bezierCurveTo(6, -19, 20, -15, 23, -5);
    ctx.bezierCurveTo(35, -5, 36, 9, 27, 10);
    ctx.quadraticCurveTo(0, 14, -29, 8);
    ctx.closePath();
  };

  traceCloud();
  const cGrad = ctx.createLinearGradient(
    warmSide === 'left' ? -30 : warmSide === 'right' ? 30 : 0,
    -17,
    0,
    14
  );
  cGrad.addColorStop(0, '#FFFBEB');
  cGrad.addColorStop(0.35, '#FFFFFF');
  cGrad.addColorStop(0.82, '#F0FDF4');
  cGrad.addColorStop(1, '#CBD5E1');
  ctx.fillStyle = cGrad;
  ctx.fill();

  ctx.strokeStyle = 'rgba(253, 224, 71, 0.88)';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Inner pillow fluff highlights
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.beginPath();
  ctx.ellipse(-9, -6, 12, 6, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(10, -4, 9.5, 5, 0.08, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawOrbitalEmeraldNode(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r = 9.5
): void {
  ctx.save();
  ctx.translate(cx, cy);

  // Subtle flowing golden silk ribbon fluttering outward beside the orbital node
  ctx.save();
  const sideSign = cx < LNT_ANCHOR_X ? -1 : 1;
  const ribGrad = ctx.createLinearGradient(0, 0, sideSign * 26, -6);
  ribGrad.addColorStop(0, 'rgba(253, 224, 71, 0.92)');
  ribGrad.addColorStop(0.55, 'rgba(254, 240, 138, 0.65)');
  ribGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.strokeStyle = ribGrad;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(sideSign * 11, -7, sideSign * 17, 5, sideSign * 27, -4);
  ctx.stroke();
  ctx.restore();

  // Twin tilted 3D gold orbital rings
  for (const ang of [-0.52, 0.52]) {
    ctx.save();
    ctx.rotate(ang);
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.55, r * 0.48, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.55, r * 0.48, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#FFFBEB';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.ellipse(0, -0.4, r * 1.55, r * 0.48, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Faceted emerald core gem
  const gGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 1, 0, 0, r);
  gGrad.addColorStop(0, '#FFFFFF');
  gGrad.addColorStop(0.32, '#A7F3D0');
  gGrad.addColorStop(0.68, '#10B981');
  gGrad.addColorStop(1, '#065F46');
  ctx.fillStyle = gGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-r * 0.22, -r * 0.22, r * 0.19, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawJadeBellTassel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number
): void {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = '#78350F';
  ctx.beginPath();
  ctx.arc(0, -1, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.arc(0, -1, 3.2, 0, Math.PI * 2);
  ctx.fill();

  const bellGrad = ctx.createLinearGradient(-8, 0, 8, 17);
  bellGrad.addColorStop(0, '#CCFBF1');
  bellGrad.addColorStop(0.42, '#34D399');
  bellGrad.addColorStop(1, '#0F766E');
  ctx.fillStyle = bellGrad;
  ctx.beginPath();
  ctx.moveTo(-3.2, 0);
  ctx.lineTo(3.2, 0);
  ctx.quadraticCurveTo(7.2, 9, 8.2, 15.5);
  ctx.quadraticCurveTo(0, 17.8, -8.2, 15.5);
  ctx.quadraticCurveTo(-7.2, 9, -3.2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#FDE047';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Ribbed bell sheen + golden clapper pearl
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-1.5, 2);
  ctx.quadraticCurveTo(-3.5, 9, -4, 14);
  ctx.stroke();

  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(0, 17.8, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBaroqueMoonFiligree(
  ctx: CanvasRenderingContext2D,
  mx: number,
  my: number,
  rMid: number
): void {
  ctx.save();
  ctx.lineCap = 'round';

  // Paired embossed golden filigree vine rails curving along the broad crescent arch
  for (const rOff of [-6.5, 6.5]) {
    ctx.strokeStyle = 'rgba(120, 53, 15, 0.72)';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(mx, my, rMid + rOff, Math.PI * 0.62, Math.PI * 1.42);
    ctx.stroke();

    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.arc(mx, my, rMid + rOff, Math.PI * 0.62, Math.PI * 1.42);
    ctx.stroke();
  }

  // Thick 3D sculpted baroque acanthus curls, spiral medallions & pearl cabochons
  const curlAngles = [
    Math.PI * 0.68,
    Math.PI * 0.81,
    Math.PI * 0.94,
    Math.PI * 1.07,
    Math.PI * 1.2,
    Math.PI * 1.33,
  ];
  for (let i = 0; i < curlAngles.length; i++) {
    const a = curlAngles[i];
    const px = mx + Math.cos(a) * rMid;
    const py = my + Math.sin(a) * rMid;
    const sign = i % 2 === 0 ? 1 : -1;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(a + Math.PI / 2);

    // Sculpted bronze shadow -> bright gold S-volute scroll
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.bezierCurveTo(6 * sign, -9, 15 * sign, 5, 6 * sign, 11);
    ctx.stroke();

    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.bezierCurveTo(6 * sign, -9, 15 * sign, 5, 6 * sign, 11);
    ctx.stroke();

    ctx.strokeStyle = '#FFFBEB';
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(-3, -0.5);
    ctx.bezierCurveTo(5 * sign, -8, 13 * sign, 4, 6 * sign, 10);
    ctx.stroke();

    // Glowing pearl-emerald cabochon studio jewel inside every alternate scroll
    if (i % 2 === 1) {
      ctx.fillStyle = '#065F46';
      ctx.beginPath();
      ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6EE7B7';
      ctx.beginPath();
      ctx.arc(-0.6, -0.6, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-1.2, -1.2, 1.1, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#FFFBEB';
      ctx.beginPath();
      ctx.arc(5.5 * sign, 9.8, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

function getLungNguyetToaTemplates(): {
  underFront: HTMLCanvasElement;
  underBack: HTMLCanvasElement;
  topFront: HTMLCanvasElement;
  topBack: HTMLCanvasElement;
} {
  if (lntUnderFrontCache && lntUnderBackCache && lntTopFrontCache && lntTopBackCache) {
    return {
      underFront: lntUnderFrontCache,
      underBack: lntUnderBackCache,
      topFront: lntTopFrontCache,
      topBack: lntTopBackCache,
    };
  }

  const cx = LNT_ANCHOR_X; // 190
  const seatY = LNT_ANCHOR_Y; // 276
  const mx = cx + 6; // 196
  const my = seatY - 94; // 182
  const rOut = 142; // Monumental S+ Crescent Moon (71 logical radius!)
  const ix = mx + 30; // 226
  const iy = my - 4; // 178
  const rIn = 126;

  // Wide suspension cords cleanly OUTSIDE rider shoulders, arms & hands (cx ± 44 in 2x = ±22 logical px!)
  const cordLeftX = cx - 44; // 146
  const cordRightX = cx + 44; // 234
  const cordLeftTopY = iy - Math.sqrt(Math.max(1, rIn * rIn - (cordLeftX - ix) ** 2)) - 2;
  const cordRightTopY = iy - Math.sqrt(Math.max(1, rIn * rIn - (cordRightX - ix) ** 2)) - 2;

  const drawMainMoonBody = (ctx: CanvasRenderingContext2D) => {
    // 1. Grand S+ Celestial Aquamarine & Moonlight Aura
    const moonAura = ctx.createRadialGradient(mx - 18, my, 24, mx, my, 166);
    moonAura.addColorStop(0, 'rgba(153, 246, 228, 0.28)');
    moonAura.addColorStop(0.5, 'rgba(254, 240, 138, 0.16)');
    moonAura.addColorStop(1, 'rgba(15, 118, 110, 0)');
    ctx.fillStyle = moonAura;
    ctx.beginPath();
    ctx.arc(mx, my, 166, 0, Math.PI * 2);
    ctx.fill();

    // Sweeping golden silk mist ribbons behind crescent horns
    ctx.save();
    const ribGrad = ctx.createLinearGradient(mx + 30, my - 134, mx + 120, my - 72);
    ribGrad.addColorStop(0, 'rgba(254, 240, 138, 0.68)');
    ribGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.78)');
    ribGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.strokeStyle = ribGrad;
    ctx.lineCap = 'round';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(mx + 42, my - 118);
    ctx.bezierCurveTo(mx + 82, my - 142, mx + 102, my - 98, mx + 128, my - 114);
    ctx.stroke();
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(mx + 58, my - 90);
    ctx.bezierCurveTo(mx + 92, my - 104, mx + 106, my - 74, mx + 132, my - 84);
    ctx.stroke();
    ctx.restore();

    // Soft upper-right mist cloud wisp behind moon horns
    drawFullHdCloudPuff(ctx, mx + 84, my - 64, 0.78, 'left');

    // 2. Sculpted Thick Beveled Gold Crescent Frame
    traceCrescentPath(ctx, mx, my, rOut, ix, iy, rIn);
    const goldFrameGrad = ctx.createLinearGradient(mx - rOut, my - rOut, mx + 70, my + rOut);
    goldFrameGrad.addColorStop(0, '#FFFBEB');
    goldFrameGrad.addColorStop(0.24, '#FDE047');
    goldFrameGrad.addColorStop(0.52, '#F59E0B');
    goldFrameGrad.addColorStop(0.78, '#FDE047');
    goldFrameGrad.addColorStop(1, '#B45309');
    ctx.fillStyle = goldFrameGrad;
    ctx.fill();
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // 3. Recessed Luminous Jade-Teal Interior Crescent + Ornate Baroque Gold Scrollwork
    ctx.save();
    traceCrescentPath(ctx, mx, my, rOut - 6.2, ix, iy, rIn + 6.2);
    ctx.clip();

    const jadeGrad = ctx.createLinearGradient(mx - rOut, my - rOut * 0.7, mx + 36, my + rOut * 0.8);
    jadeGrad.addColorStop(0, '#CCFBF1');
    jadeGrad.addColorStop(0.25, '#5EEAD4');
    jadeGrad.addColorStop(0.58, '#0D9488');
    jadeGrad.addColorStop(1, '#115E59');
    ctx.fillStyle = jadeGrad;
    ctx.fillRect(mx - rOut - 14, my - rOut - 14, rOut * 2 + 60, rOut * 2 + 28);

    const sheen = ctx.createRadialGradient(mx - 88, my - 14, 6, mx - 74, my, 98);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.58)');
    sheen.addColorStop(0.55, 'rgba(153, 246, 228, 0.22)');
    sheen.addColorStop(1, 'rgba(13, 148, 136, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(mx - rOut - 14, my - rOut - 14, rOut * 2 + 60, rOut * 2 + 28);

    drawBaroqueMoonFiligree(ctx, mx + 11, my, (rOut + rIn) * 0.5 - 8);
    ctx.restore();

    // Sharp beveled inner gold rim highlight
    ctx.save();
    traceCrescentPath(ctx, mx, my, rOut - 6.2, ix, iy, rIn + 6.2);
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 1.65;
    ctx.stroke();
    ctx.restore();

    // 4. Grand Top Lunar Crown Finial ("Vương miện Trăng Sao")
    const crownX = mx - 8;
    const crownY = my - rOut + 1;
    ctx.save();
    // Twin side filigree scroll brackets
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.arc(crownX, crownY - 5, 22, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(crownX, crownY - 5, 22, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();

    // Sculpted fluted gold chalice pedestal
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(crownX - 8, crownY + 2);
    ctx.lineTo(crownX + 8, crownY + 2);
    ctx.lineTo(crownX + 4.5, crownY - 11);
    ctx.lineTo(crownX - 4.5, crownY - 11);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // Glowing pearls studded along crown arch
    for (const ang of [Math.PI * 1.16, Math.PI * 1.32, Math.PI * 1.68, Math.PI * 1.84]) {
      const px = crownX + Math.cos(ang) * 22;
      const py = crownY - 5 + Math.sin(ang) * 22;
      ctx.fillStyle = '#78350F';
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFBEB';
      ctx.beginPath();
      ctx.arc(px, py, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    drawEmeraldFourStar(ctx, crownX, crownY - 22, 15.5, 'emerald');
    ctx.restore();

    // 5. Ornate Bottom Filigree Lace Garland & Emerald Star Chandelier
    const botCrownX = mx + 8;
    const botCrownY = my + rOut - 1;
    ctx.save();
    for (let i = -4; i <= 4; i++) {
      const lx = botCrownX + i * 11;
      const ly = botCrownY - Math.abs(i) * 1.6;
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.arc(lx, ly + 1, 6.2, 0, Math.PI);
      ctx.stroke();
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(lx, ly + 1, 6.2, 0, Math.PI);
      ctx.stroke();
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath();
      ctx.arc(lx, ly + 8.5, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
    drawEmeraldFourStar(ctx, botCrownX - 24, botCrownY + 8, 5.2, 'gold');
    drawEmeraldFourStar(ctx, botCrownX + 24, botCrownY + 8, 5.2, 'gold');
    drawEmeraldFourStar(ctx, botCrownX, botCrownY + 12, 12.0, 'emerald');
    ctx.restore();

    // 6. Inner-Right Dream Cloud cushioning behind rider
    drawFullHdCloudPuff(ctx, cx + 60, seatY - 38, 0.92, 'left');
  };

  const drawSuspensionCordsAndSeatBehindRider = (ctx: CanvasRenderingContext2D) => {
    // Wide golden suspension cords descending from upper crescent arch down to outer seat tips (ZERO hand obstruction!)
    for (const [cxCoord, topY] of [
      [cordLeftX, cordLeftTopY],
      [cordRightX, cordRightTopY],
    ]) {
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(cxCoord, topY);
      ctx.lineTo(cxCoord, seatY - 4);
      ctx.stroke();

      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cxCoord, topY);
      ctx.lineTo(cxCoord, seatY - 4);
      ctx.stroke();

      drawEmeraldFourStar(ctx, cxCoord, topY + 18, 6.0, 'gold');
      drawOrbitalEmeraldNode(ctx, cxCoord, seatY - 64, 9.5);
    }

    // Jade tassel bells flanking outer boat tips
    drawJadeBellTassel(ctx, cordLeftX - 5, seatY - 2);
    drawJadeBellTassel(ctx, cordRightX + 5, seatY - 2);

    // Sculpted upturned golden crescent-boat saddle cradle + plush silk pillow (100% BEHIND rider so hands stay completely free!)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - 50, seatY - 12);
    ctx.quadraticCurveTo(cx - 38, seatY + 21, cx, seatY + 23);
    ctx.quadraticCurveTo(cx + 38, seatY + 21, cx + 50, seatY - 12);
    ctx.quadraticCurveTo(cx + 32, seatY + 6, cx, seatY + 5);
    ctx.quadraticCurveTo(cx - 32, seatY + 6, cx - 50, seatY - 12);
    ctx.closePath();

    const hullGrad = ctx.createLinearGradient(cx - 50, seatY, cx + 50, seatY + 22);
    hullGrad.addColorStop(0, '#FFFBEB');
    hullGrad.addColorStop(0.25, '#FDE047');
    hullGrad.addColorStop(0.55, '#D97706');
    hullGrad.addColorStop(0.85, '#FDE047');
    hullGrad.addColorStop(1, '#FFFBEB');
    ctx.fillStyle = hullGrad;
    ctx.fill();
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Beveled inner gold trim highlight on underside keel
    ctx.strokeStyle = '#FFFBEB';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(cx - 38, seatY + 11);
    ctx.quadraticCurveTo(cx, seatY + 21, cx + 38, seatY + 11);
    ctx.stroke();

    // Plush billowing pearl-white & soft mint cushion pillow
    const cushGrad = ctx.createRadialGradient(cx - 5, seatY - 2, 5, cx, seatY + 2, 38);
    cushGrad.addColorStop(0, '#FFFFFF');
    cushGrad.addColorStop(0.62, '#ECFDF5');
    cushGrad.addColorStop(1, '#A7F3D0');
    ctx.fillStyle = cushGrad;
    ctx.beginPath();
    ctx.ellipse(cx, seatY + 1, 35, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.restore();
  };

  const drawForegroundMoonCloudsAndAccents = (ctx: CanvasRenderingContext2D, isBack: boolean) => {
    // 1. In back view ONLY: subtle lower keel tip framing under rider feet; in front view: ZERO wire in front of hands/arms!
    if (isBack) {
      ctx.save();
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(cx - 38, seatY + 7);
      ctx.quadraticCurveTo(cx, seatY + 20, cx + 38, seatY + 7);
      ctx.stroke();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }

    // 2. Signature Lush Sculpted Clouds with Dangling Golden Star Chimes ("vầng mây điểm xuyến như hình")
    // Left outer belly cloud cradling the moon's gold scroll arch
    drawFullHdCloudPuff(ctx, mx - 122, my + 24, 1.05, 'right', [
      { dx: -12, len: 30, hasStar: true },
      { dx: 3, len: 20, hasStar: false },
      { dx: 14, len: 26, hasStar: true },
    ]);

    // Lower-left billowing cloud wrapping crescent belly bottom-left
    drawFullHdCloudPuff(ctx, mx - 74, seatY + 14, 1.1, 'top', [
      { dx: -16, len: 22, hasStar: false },
      { dx: -3, len: 32, hasStar: true },
      { dx: 12, len: 20, hasStar: false },
    ]);

    // Lower-right cloud nestled gracefully at the sweeping lower moon tip
    drawFullHdCloudPuff(ctx, mx + 82, seatY + 10, 0.98, 'left', [
      { dx: -8, len: 26, hasStar: true },
      { dx: 8, len: 19, hasStar: false },
    ]);

    // Sweeping translucent golden silk wind ribbon gliding beneath lower clouds
    ctx.save();
    const trailGrad = ctx.createLinearGradient(mx - 128, seatY + 20, mx + 24, seatY + 38);
    trailGrad.addColorStop(0, 'rgba(254, 240, 138, 0)');
    trailGrad.addColorStop(0.45, 'rgba(254, 240, 138, 0.62)');
    trailGrad.addColorStop(0.85, 'rgba(255, 255, 255, 0.78)');
    trailGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.strokeStyle = trailGrad;
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mx - 124, seatY + 30);
    ctx.bezierCurveTo(mx - 74, seatY + 42, mx - 34, seatY + 22, mx + 18, seatY + 32);
    ctx.stroke();
    ctx.restore();
  };

  const buildUnder = () => {
    const c = document.createElement('canvas');
    c.width = LNT_TEX_W;
    c.height = LNT_TEX_H;
    const ctx = c.getContext('2d');
    if (!ctx) return c;
    drawMainMoonBody(ctx);
    drawSuspensionCordsAndSeatBehindRider(ctx);
    return c;
  };

  const buildTop = (isBack: boolean) => {
    const c = document.createElement('canvas');
    c.width = LNT_TEX_W;
    c.height = LNT_TEX_H;
    const ctx = c.getContext('2d');
    if (!ctx) return c;
    drawForegroundMoonCloudsAndAccents(ctx, isBack);
    return c;
  };

  lntUnderFrontCache = buildUnder();
  lntUnderBackCache = buildUnder();
  lntTopFrontCache = buildTop(false);
  lntTopBackCache = buildTop(true);
  return {
    underFront: lntUnderFrontCache,
    underBack: lntUnderBackCache,
    topFront: lntTopFrontCache,
    topBack: lntTopBackCache,
  };
}

function drawLungNguyetToaUnderLayer(
  ctx: CanvasRenderingContext2D,
  scale: number,
  sidePad: number,
  topPad: number,
  metrics: MountMotionMetrics,
  _tick: number,
  isBack: boolean
): void {
  const templates = getLungNguyetToaTemplates();
  const src = isBack ? templates.underBack : templates.underFront;

  const cx = (48 + sidePad) * scale;
  const seatY = (79 + metrics.bodyYOffset + topPad) * scale;
  const drawX = cx - (LNT_ANCHOR_X / 2) * scale;
  const drawY = seatY - (LNT_ANCHOR_Y / 2) * scale;
  const drawW = (LNT_TEX_W / 2) * scale;
  const drawH = (LNT_TEX_H / 2) * scale;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, 0, 0, LNT_TEX_W, LNT_TEX_H, drawX, drawY, drawW, drawH);
  ctx.restore();
}

function drawLungNguyetToaTopLayer(
  ctx: CanvasRenderingContext2D,
  scale: number,
  sidePad: number,
  topPad: number,
  metrics: MountMotionMetrics,
  tick: number,
  isBack: boolean
): void {
  const templates = getLungNguyetToaTemplates();
  const src = isBack ? templates.topBack : templates.topFront;

  const cx = (48 + sidePad) * scale;
  const seatY = (79 + metrics.bodyYOffset + topPad) * scale;
  const drawX = cx - (LNT_ANCHOR_X / 2) * scale;
  const drawY = seatY - (LNT_ANCHOR_Y / 2) * scale;
  const drawW = (LNT_TEX_W / 2) * scale;
  const drawH = (LNT_TEX_H / 2) * scale;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, 0, 0, LNT_TEX_W, LNT_TEX_H, drawX, drawY, drawW, drawH);

  // Calm, serene 60fps starlight glints (gentle breathing cadence, never harsh strobing!)
  const flareSpots: Array<{ dx: number; dy: number; maxR: number; phase: number; speed: number; col: string }> = [
    { dx: -1, dy: -129, maxR: 5.5, phase: 0.0, speed: 1450, col: '#A7F3D0' },
    { dx: 36, dy: -108, maxR: 4.2, phase: 0.31, speed: 1620, col: '#FEF08A' },
    { dx: -62, dy: -52, maxR: 4.6, phase: 0.57, speed: 1520, col: '#99F6E4' },
    { dx: -22, dy: -32, maxR: 3.6, phase: 0.19, speed: 1400, col: '#A7F3D0' },
    { dx: 22, dy: -32, maxR: 3.6, phase: 0.69, speed: 1400, col: '#A7F3D0' },
    { dx: 7, dy: 28, maxR: 4.8, phase: 0.44, speed: 1680, col: '#A7F3D0' },
    { dx: -38, dy: 16, maxR: 3.6, phase: 0.85, speed: 1580, col: '#FEF08A' },
    { dx: 45, dy: 4, maxR: 3.8, phase: 0.49, speed: 1500, col: '#FEF9C3' },
  ];
  for (const sp of flareSpots) {
    const tp = (((tick / sp.speed) + sp.phase) % 1 + 1) % 1;
    const alpha = Math.pow(Math.sin(tp * Math.PI), 1.4);
    if (alpha < 0.16) continue;
    const arm = sp.maxR * (0.45 + 0.55 * Math.sin(tp * Math.PI)) * scale;
    const sx = cx + sp.dx * scale;
    const sy = seatY + sp.dy * scale;
    ctx.globalAlpha = Math.min(0.95, alpha);
    ctx.fillStyle = sp.col;
    ctx.fillRect(sx - arm, sy - 0.55 * scale, arm * 2, 1.1 * scale);
    ctx.fillRect(sx - 0.55 * scale, sy - arm, 1.1 * scale, arm * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(sx - 0.85 * scale, sy - 0.85 * scale, 1.7 * scale, 1.7 * scale);
  }
  ctx.restore();
}

function drawLungNguyetToaThumb(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const templates = getLungNguyetToaTemplates();
  const rad = ctx.createRadialGradient(w * 0.5, h * 0.5, 6, w * 0.5, h * 0.5, w * 0.58);
  rad.addColorStop(0, 'rgba(94, 234, 212, 0.34)');
  rad.addColorStop(0.55, 'rgba(253, 224, 71, 0.18)');
  rad.addColorStop(1, 'rgba(6, 36, 31, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);

  const drawScale = 0.35;
  const dw = LNT_TEX_W * drawScale;
  const dh = LNT_TEX_H * drawScale;
  const ox = (w - dw) * 0.5;
  const oy = (h - dh) * 0.5 + 3;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(templates.underFront, 0, 0, LNT_TEX_W, LNT_TEX_H, ox, oy, dw, dh);
  ctx.drawImage(templates.topFront, 0, 0, LNT_TEX_W, LNT_TEX_H, ox, oy, dw, dh);

  const stars: Array<[number, number, number, string]> = [
    [28, 26, 4.5, '#FEF08A'],
    [162, 30, 5.2, '#A7F3D0'],
    [168, 86, 4.0, '#FEF08A'],
    [22, 96, 4.6, '#99F6E4'],
    [108, 12, 5.2, '#FFFFFF'],
    [72, 128, 4.2, '#A7F3D0'],
  ];
  for (const [sx, sy, sr, col] of stars) {
    ctx.fillStyle = col;
    ctx.fillRect(sx - sr, sy - 0.7, sr * 2, 1.4);
    ctx.fillRect(sx - 0.7, sy - sr, 1.4, sr * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(sx - sr * 0.55, sy - 0.5, sr * 1.1, 1);
    ctx.fillRect(sx - 0.5, sy - sr * 0.55, 1, sr * 1.1);
  }
}

export function getMountThumbUrl(id: string): string {
  const cached = thumbCache.get(id);
  if (cached) return cached;

  if (
    id === 'cuu_kiem_hoang_kim' ||
    id === 'crystal_flower' ||
    id === 'lung_nguyet_toa'
  ) {
    const out = document.createElement('canvas');
    out.width = 192;
    out.height = 144;
    const oCtx = out.getContext('2d');
    if (oCtx) {
      oCtx.imageSmoothingEnabled = true;
      oCtx.imageSmoothingQuality = 'high';
      if (id === 'lung_nguyet_toa') {
        drawLungNguyetToaThumb(oCtx, out.width, out.height);
      } else if (id === 'crystal_flower') {
        drawCrystalFlowerThumb(oCtx, out.width, out.height);
      } else {
        drawCuuKiemHoangKimThumb(oCtx, out.width, out.height);
      }
    }
    const url = out.toDataURL('image/png');
    thumbCache.set(id, url);
    return url;
  }

  const ext = getExternalMountEntry(id);
  if (ext) {
    return resolveMountAssetUrl(ext.sprite.thumbImage || ext.sprite.image);
  }

  const isHiResBroom = id === 'spring_broom';
  const w = isHiResBroom ? 128 : 64;
  const h = isHiResBroom ? 72 : 36;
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
    } else {
      drawComingSoonThumb(rCtx, id);
    }
  }

  const scale = isHiResBroom ? 2 : 3;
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
