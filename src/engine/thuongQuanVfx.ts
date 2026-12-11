export const THUONG_QUAN_CAST_DURATION_MS = 3400;

export interface ThuongQuanCastState {
  active: boolean;
  startedAt: number;
  slamTriggered: boolean;
}

export interface ThuongQuanPoseMetrics {
  bodyY: number;
  headY: number;
  rightHandX: number;
  rightHandY: number;
  leftHandX: number;
  leftHandY: number;
  leftLegDy: number;
  rightLegDy: number;
}

/**
 * Magistrate action pose timeline (0..3400ms):
 *  - 0..420ms: Raise right arm proudly with red-gold decree tally stick (Hỏa Thiêm)
 *  - 420..760ms: Crisp snap downward throw onto the court floor
 *  - 760..3150ms: Dignified Bao Công magistrate stance behind the courtroom desk
 *  - 3150..3400ms: Ease smoothly back to neutral standing pose
 */
export function getThuongQuanPoseMetrics(elapsedMs: number): ThuongQuanPoseMetrics {
  const e = Math.max(0, Math.min(THUONG_QUAN_CAST_DURATION_MS, elapsedMs));

  if (e < 420) {
    const t = e / 420;
    const ease = 1 - Math.pow(1 - t, 2);
    return {
      bodyY: -Math.round(ease * 2),
      headY: -Math.round(ease * 2),
      rightHandX: Math.round(64 + ease * 2),
      rightHandY: Math.round(70 - ease * 31),
      leftHandX: 31,
      leftHandY: Math.round(70 - ease * 2),
      leftLegDy: 0,
      rightLegDy: 0,
    };
  }

  if (e < 760) {
    const t = (e - 420) / 340;
    const ease = t * t * (3 - 2 * t);
    return {
      bodyY: Math.round(-2 + ease * 4),
      headY: Math.round(-2 + ease * 4),
      rightHandX: Math.round(66 - ease * 3),
      rightHandY: Math.round(39 + ease * 34),
      leftHandX: 31,
      leftHandY: Math.round(68 + ease * 3),
      leftLegDy: 0,
      rightLegDy: 0,
    };
  }

  if (e < 3120) {
    const settle = Math.min(1, (e - 760) / 220);
    const bodyY = Math.round(2 * (1 - settle));
    // Subtle solemn authority breath
    const breath = Math.floor(e / 550) % 2;
    return {
      bodyY,
      headY: bodyY + (breath === 1 ? 1 : 0),
      rightHandX: 62,
      rightHandY: 66 + bodyY,
      leftHandX: 32,
      leftHandY: 68 + bodyY,
      leftLegDy: 0,
      rightLegDy: 0,
    };
  }

  const outT = (e - 3120) / (THUONG_QUAN_CAST_DURATION_MS - 3120);
  const easeOut = 1 - outT;
  return {
    bodyY: 0,
    headY: 0,
    rightHandX: Math.round(61 + easeOut),
    rightHandY: Math.round(71 - easeOut * 5),
    leftHandX: 32,
    leftHandY: Math.round(71 - easeOut * 3),
    leftLegDy: 0,
    rightLegDy: 0,
  };
}

/**
 * Compute discrete cache-friendly frame index for renderBase2ToCanvas
 * so cached maps (Town, Restaurant, Store, Desert) never leak canvases.
 */
export function computeThuongQuanCastFrame(elapsedMs: number): {
  pFrame: number;
  pSampleTick: number;
} {
  const e = Math.max(0, Math.min(THUONG_QUAN_CAST_DURATION_MS - 1, elapsedMs));
  if (e < 420) {
    const idx = Math.min(3, Math.floor((e / 420) * 4));
    return { pFrame: idx, pSampleTick: idx * 105 + 50 };
  }
  if (e < 760) {
    const idx = Math.min(3, Math.floor(((e - 420) / 340) * 4));
    return { pFrame: 4 + idx, pSampleTick: 420 + idx * 85 + 40 };
  }
  if (e < 3120) {
    const pulse = Math.floor((e - 760) / 550) % 2;
    return { pFrame: 8 + pulse, pSampleTick: 1000 + pulse * 550 };
  }
  return { pFrame: 10, pSampleTick: 3250 };
}

/**
 * Play crisp ceremonial courtroom sound: wooden judgment gavel/tally clack + deep brass gong chime.
 */
export function playThuongQuanJudgeSound(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // 1. Sharp bamboo tally / gavel slap at throw impact (+0.48s)
    const impactTime = now + 0.48;
    const clackOsc = ctx.createOscillator();
    const clackGain = ctx.createGain();
    clackOsc.type = 'triangle';
    clackOsc.frequency.setValueAtTime(620, impactTime);
    clackOsc.frequency.exponentialRampToValueAtTime(140, impactTime + 0.11);
    clackGain.gain.setValueAtTime(0.001, impactTime);
    clackGain.gain.linearRampToValueAtTime(0.24, impactTime + 0.01);
    clackGain.gain.exponentialRampToValueAtTime(0.001, impactTime + 0.16);
    clackOsc.connect(clackGain);
    clackGain.connect(ctx.destination);
    clackOsc.start(impactTime);
    clackOsc.stop(impactTime + 0.18);

    // 2. Resonant Khai Phong brass chime on scroll unfurl (+0.62s)
    const chimeTime = now + 0.62;
    const chimeOsc = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chimeOsc.type = 'sine';
    chimeOsc.frequency.setValueAtTime(293.66, chimeTime);
    chimeOsc.frequency.exponentialRampToValueAtTime(220, chimeTime + 0.85);
    chimeGain.gain.setValueAtTime(0.001, chimeTime);
    chimeGain.gain.linearRampToValueAtTime(0.14, chimeTime + 0.03);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, chimeTime + 0.9);
    chimeOsc.connect(chimeGain);
    chimeGain.connect(ctx.destination);
    chimeOsc.start(chimeTime);
    chimeOsc.stop(chimeTime + 0.95);

    window.setTimeout(() => {
      void ctx.close();
    }, 1800);
  } catch {
    // Audio optional
  }
}

function getAppearAlpha(elapsedMs: number): number {
  if (elapsedMs < 180) return Math.max(0, elapsedMs / 180);
  if (elapsedMs > THUONG_QUAN_CAST_DURATION_MS - 300) {
    return Math.max(0, (THUONG_QUAN_CAST_DURATION_MS - elapsedMs) / 300);
  }
  return 1;
}

/**
 * Draw Pixel Full HD Khai Phong Magistrate Court Desk (Bàn Công Đường Bao Thanh Thiên)
 * with carved dark rosewood frame, crimson gold-embroidered front silk drape, brush rack, inkstone, and imperial seal box.
 */
export function drawThuongQuanCourtDesk(
  ctx: CanvasRenderingContext2D,
  charX: number,
  charY: number,
  view: 'front' | 'back',
  elapsedMs: number
): void {
  const alpha = getAppearAlpha(elapsedMs);
  if (alpha <= 0.04) return;

  // Materialize slightly up -> slam settle
  const dropProgress = Math.min(1, elapsedMs / 240);
  const dropOffset = Math.round((1 - dropProgress) * -5);
  const impactShake =
    elapsedMs >= 640 && elapsedMs < 820
      ? Math.round(Math.sin((elapsedMs - 640) * 0.09) * 1)
      : 0;

  // Place table directly in front of the character (so when front view, table sits over lower legs like Khai Phong magistrate desk)
  const dx = Math.round(charX - 24 + impactShake);
  const dy = Math.round(
    (view === 'back' ? charY - 34 : charY - 19) + dropOffset
  );

  ctx.save();
  ctx.globalAlpha = alpha;

  // Ground shadow under desk
  ctx.globalAlpha = alpha * 0.28;
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(dx + 2, dy + 23, 44, 3);
  ctx.globalAlpha = alpha;

  // Dark rosewood tabletop frame (48x23px footprint)
  ctx.fillStyle = '#1B120E';
  ctx.fillRect(dx, dy, 48, 24);

  // Polished rosewood top surface
  ctx.fillStyle = '#5C2C16';
  ctx.fillRect(dx + 1, dy + 1, 46, 5);
  ctx.fillStyle = '#854322';
  ctx.fillRect(dx + 2, dy + 1, 44, 2);
  ctx.fillStyle = '#A85B32';
  ctx.fillRect(dx + 4, dy + 1, 40, 1);

  // Carved wood apron beam beneath tabletop
  ctx.fillStyle = '#3B1A0D';
  ctx.fillRect(dx + 1, dy + 6, 46, 2);

  // Desk legs left & right
  ctx.fillStyle = '#4A2211';
  ctx.fillRect(dx + 2, dy + 8, 3, 15);
  ctx.fillRect(dx + 43, dy + 8, 3, 15);
  ctx.fillStyle = '#6E361B';
  ctx.fillRect(dx + 2, dy + 8, 1, 14);
  ctx.fillRect(dx + 43, dy + 8, 1, 14);

  // Crimson silk embroidered court table drape (Khăn phủ công đường thêu vàng)
  ctx.fillStyle = '#7F1D1D';
  ctx.fillRect(dx + 5, dy + 8, 38, 15);
  ctx.fillStyle = '#B91C1C';
  ctx.fillRect(dx + 6, dy + 8, 36, 13);
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(dx + 8, dy + 9, 32, 10);

  // Golden border & cloud emblem on drape
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(dx + 6, dy + 8, 36, 1);
  ctx.fillRect(dx + 6, dy + 20, 36, 1);
  ctx.fillRect(dx + 6, dy + 8, 1, 13);
  ctx.fillRect(dx + 41, dy + 8, 1, 13);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(dx + 7, dy + 8, 34, 1);
  // Central gold sun/justice medallion
  ctx.fillStyle = '#D97706';
  ctx.fillRect(dx + 20, dy + 11, 8, 7);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(dx + 21, dy + 12, 6, 5);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(dx + 22, dy + 13, 4, 3);
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(dx + 23, dy + 14, 2, 1);

  // Corner gold embroidery curls
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(dx + 9, dy + 11, 2, 2);
  ctx.fillRect(dx + 37, dy + 11, 2, 2);
  ctx.fillRect(dx + 9, dy + 17, 2, 2);
  ctx.fillRect(dx + 37, dy + 17, 2, 2);

  // Court desk props on tabletop:
  // 1) Left: Wooden tally holder barrel (Ống lệnh bài đỏ-vàng)
  ctx.fillStyle = '#1B120E';
  ctx.fillRect(dx + 5, dy - 6, 6, 8);
  ctx.fillStyle = '#991B1B';
  ctx.fillRect(dx + 6, dy - 5, 4, 6);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(dx + 6, dy - 3, 4, 1);
  ctx.fillStyle = '#D97706';
  ctx.fillRect(dx + 7, dy - 7, 1, 2);
  ctx.fillRect(dx + 9, dy - 7, 1, 2);

  // 2) Center-left: Inkstone & white paper sheet
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(dx + 14, dy + 2, 5, 3);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(dx + 15, dy + 2, 3, 2);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(dx + 21, dy + 2, 8, 3);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(dx + 21, dy + 4, 8, 1);

  // 3) Right: Imperial Gold Seal box (Ấn đường) + wooden gavel (Kinh đường mộc)
  ctx.fillStyle = '#1B120E';
  ctx.fillRect(dx + 32, dy - 2, 6, 5);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(dx + 33, dy - 1, 4, 3);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(dx + 34, dy - 1, 2, 1);
  ctx.fillStyle = '#5C2C16';
  ctx.fillRect(dx + 40, dy + 2, 5, 2);
  ctx.fillStyle = '#D97706';
  ctx.fillRect(dx + 41, dy + 2, 3, 1);

  ctx.restore();
}

/**
 * Draw crisp Pixel HD Thrown Judgment Tally Stick (Hỏa Thiêm / Lệnh Bài Phán Quyết),
 * unrolling Hanging Decree Scroll (Quyển Trục Thư) beside the official,
 * and crisp mini decree characters rising & floating out from the open scroll!
 */
export function drawThuongQuanScrollAndTally(
  ctx: CanvasRenderingContext2D,
  charX: number,
  charY: number,
  view: 'front' | 'back',
  elapsedMs: number
): void {
  const alpha = getAppearAlpha(elapsedMs);
  if (alpha <= 0.04) return;

  ctx.save();
  ctx.globalAlpha = alpha;

  // --- 1. HỎA THIÊM / LỆNH BÀI PHÁN QUYẾT (Judgment Tally Stick) ---
  // Raised hand holds it 0..420ms -> flips along arc 420..760ms -> lands firmly on courtroom floor 760..3400ms
  if (elapsedMs < 420) {
    const raiseEase = 1 - Math.pow(1 - elapsedMs / 420, 2);
    const tx = Math.round(charX + 16);
    const ty = Math.round(charY - 29 - raiseEase * 30);
    // Vertical crimson-and-gold bamboo decree tally
    ctx.fillStyle = '#1B120E';
    ctx.fillRect(tx - 2, ty - 9, 4, 11);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(tx - 1, ty - 8, 2, 9);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(tx - 1, ty - 8, 2, 2);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(tx - 1, ty - 4, 2, 1);
  } else if (elapsedMs < 760) {
    const p = (elapsedMs - 420) / 340;
    const startX = charX + 16;
    const startY = charY - 58;
    const endX = charX + 14;
    const endY = view === 'back' ? charY - 12 : charY + 10;
    const arc = Math.sin(p * Math.PI) * 14;
    const fx = Math.round(startX + (endX - startX) * p);
    const fy = Math.round(startY + (endY - startY) * p - arc);

    // Crisp horizontal/tilted tumbling tally pixel sprite (no ctx.rotate!)
    const spinPhase = Math.floor(p * 6) % 2;
    if (spinPhase === 0) {
      ctx.fillStyle = '#1B120E';
      ctx.fillRect(fx - 4, fy - 2, 9, 4);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(fx - 3, fy - 1, 7, 2);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(fx + 2, fy - 1, 2, 2);
    } else {
      ctx.fillStyle = '#1B120E';
      ctx.fillRect(fx - 2, fy - 4, 4, 9);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(fx - 1, fy - 3, 2, 7);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(fx - 1, fy - 3, 2, 2);
    }
  } else {
    // Landed on floor in front of magistrate desk with brief golden impact burst
    const landX = Math.round(charX + 11);
    const landY = Math.round(view === 'back' ? charY - 11 : charY + 9);

    if (elapsedMs < 1040) {
      const sp = (elapsedMs - 760) / 280;
      const spread = Math.round(sp * 8);
      ctx.globalAlpha = alpha * (1 - sp);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(landX - 4 - spread, landY, 2, 2);
      ctx.fillRect(landX + 10 + spread, landY, 2, 2);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(landX + 2, landY - 3 - Math.round(sp * 5), 3, 1);
      ctx.globalAlpha = alpha;
    }

    // Shadow under landed tally stick
    ctx.globalAlpha = alpha * 0.35;
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(landX - 1, landY + 2, 11, 2);
    ctx.globalAlpha = alpha;

    // Landed horizontal decree stick
    ctx.fillStyle = '#1B120E';
    ctx.fillRect(landX - 1, landY - 1, 11, 4);
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(landX, landY, 9, 2);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(landX + 1, landY, 6, 1);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(landX + 7, landY, 2, 2);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(landX + 3, landY, 2, 1);
  }

  // --- 2. QUYỂN TRỤC THƯ (Imperial Hanging Scroll) beside the official ---
  if (elapsedMs >= 680) {
    const unfurlT = Math.min(1, (elapsedMs - 680) / 380);
    const easeUnfurl = 1 - Math.pow(1 - unfurlT, 2);
    const bob = Math.round(Math.sin(elapsedMs * 0.0055) * 1.2);

    const sx = Math.round(charX + 22);
    const sy = Math.round(charY - 62 + bob);
    const bodyH = Math.max(4, Math.round(easeUnfurl * 20));

    // Soft bright gold aura pixel sparkle around scroll right when opening
    if (elapsedMs < 1150) {
      const burstA = Math.sin(((elapsedMs - 680) / 470) * Math.PI);
      if (burstA > 0.1) {
        ctx.globalAlpha = alpha * burstA * 0.85;
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(sx - 3, sy + 5, 2, 1);
        ctx.fillRect(sx + 23, sy + 6, 2, 1);
        ctx.fillRect(sx + 10, sy - 4, 1, 2);
        ctx.globalAlpha = alpha;
      }
    }

    // Left & right crimson silk tassels hanging from top roller ends
    const tasselH = Math.min(10, Math.round(3 + easeUnfurl * 7));
    ctx.fillStyle = '#1B120E';
    ctx.fillRect(sx - 2, sy + 2, 3, tasselH + 1);
    ctx.fillRect(sx + 21, sy + 2, 3, tasselH + 1);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(sx - 1, sy + 2, 2, tasselH);
    ctx.fillRect(sx + 21, sy + 2, 2, tasselH);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(sx - 1, sy + 2, 2, 1);
    ctx.fillRect(sx + 21, sy + 2, 2, 1);

    // Top wooden/golden scroll roller bar (22px wide)
    ctx.fillStyle = '#1B120E';
    ctx.fillRect(sx - 1, sy - 1, 24, 4);
    ctx.fillStyle = '#92400E';
    ctx.fillRect(sx, sy, 22, 2);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(sx, sy, 3, 2);
    ctx.fillRect(sx + 19, sy, 3, 2);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(sx + 3, sy, 16, 1);

    // Parchment scroll body unfurling downward
    ctx.fillStyle = '#1B120E';
    ctx.fillRect(sx + 2, sy + 3, 18, bodyH);
    // Red-gold brocade side borders
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(sx + 3, sy + 3, 1, bodyH - 1);
    ctx.fillRect(sx + 18, sy + 3, 1, bodyH - 1);
    // Warm cream parchment center
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(sx + 4, sy + 3, 14, bodyH - 1);
    ctx.fillStyle = '#FFFBEB';
    ctx.fillRect(sx + 5, sy + 4, 12, Math.max(1, bodyH - 3));

    // Tiny calligraphic strokes & cinnabar seal visible inside scroll once unfurled
    if (bodyH >= 12) {
      ctx.fillStyle = '#451A03';
      // Column 1 right brush strokes
      ctx.fillRect(sx + 14, sy + 5, 2, 1);
      ctx.fillRect(sx + 15, sy + 6, 1, 3);
      ctx.fillRect(sx + 13, sy + 10, 3, 1);
      // Column 2 middle strokes
      ctx.fillRect(sx + 10, sy + 5, 2, 1);
      ctx.fillRect(sx + 10, sy + 7, 2, 2);
      ctx.fillRect(sx + 9, sy + 11, 3, 1);
      // Column 3 left strokes + imperial crimson stamp
      ctx.fillRect(sx + 6, sy + 6, 2, 1);
      ctx.fillRect(sx + 6, sy + 8, 2, 2);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(sx + 6, sy + 12, 3, 3);
      ctx.fillStyle = '#FCA5A5';
      ctx.fillRect(sx + 7, sy + 13, 1, 1);
    }

    // Bottom wooden/golden scroll roller bar moving down with unfurl
    const botY = sy + 2 + bodyH;
    ctx.fillStyle = '#1B120E';
    ctx.fillRect(sx - 1, botY, 24, 4);
    ctx.fillStyle = '#92400E';
    ctx.fillRect(sx, botY + 1, 22, 2);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(sx, botY + 1, 3, 2);
    ctx.fillRect(sx + 19, botY + 1, 3, 2);

    // --- 3. VÀI CHỮ NHỎ BAY RA TỪ TRỤC (Small Calligraphy Glyphs Floating Out) ---
    if (elapsedMs >= 960) {
      const GLYPHS = [
        // Miniature 3x4 pixel Seal-Script / Han-Nom decree glyphs
        [
          '###',
          '.#.',
          '###',
          '.#.',
        ],
        [
          '.#.',
          '###',
          '#.#',
          '.#.',
        ],
        [
          '##.',
          '.#.',
          '###',
          '.#.',
        ],
        [
          '###',
          '#.#',
          '###',
          '#.#',
        ],
        [
          '.#.',
          '##.',
          '.#.',
          '###',
        ],
      ];

      const SPAWN_SPECS = [
        { delay: 960, life: 1350, ox: 12, oy: 10, vx: 11, vy: -18, gold: true },
        { delay: 1180, life: 1450, ox: 8, oy: 12, vx: -7, vy: -16, gold: false },
        { delay: 1420, life: 1400, ox: 15, oy: 11, vx: 15, vy: -14, gold: true },
        { delay: 1700, life: 1350, ox: 10, oy: 13, vx: 6, vy: -20, gold: false },
        { delay: 1980, life: 1300, ox: 14, oy: 9, vx: 13, vy: -15, gold: true },
      ];

      for (let i = 0; i < SPAWN_SPECS.length; i++) {
        const sp = SPAWN_SPECS[i];
        const age = elapsedMs - sp.delay;
        if (age <= 0 || age >= sp.life) continue;
        const p = age / sp.life;
        const gx = Math.round(sx + sp.ox + sp.vx * p + Math.sin(p * Math.PI * 2 + i) * 1.6);
        const gy = Math.round(sy + sp.oy + sp.vy * p);
        const gAlpha = Math.sin(p * Math.PI) * alpha;
        if (gAlpha <= 0.08) continue;

        ctx.globalAlpha = gAlpha;
        const glyph = GLYPHS[i % GLYPHS.length];
        // Subtle crisp dark contrast edge behind bright character glyph
        ctx.fillStyle = sp.gold ? '#FEF08A' : '#EF4444';
        for (let r = 0; r < glyph.length; r++) {
          const row = glyph[r];
          for (let c = 0; c < row.length; c++) {
            if (row[c] === '#') {
              ctx.fillRect(gx + c, gy + r, 1, 1);
            }
          }
        }
        // Highlight dot on top pixel of character
        ctx.fillStyle = sp.gold ? '#FFFFFF' : '#FACC15';
        ctx.fillRect(gx + 1, gy, 1, 1);
      }
    }
  }

  ctx.restore();
}
