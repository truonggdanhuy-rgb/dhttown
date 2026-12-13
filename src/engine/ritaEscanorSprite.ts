/**
 * Season 2 Relic: Rìu Rita Escanor (Divine Axe Rhitta — Base Version)
 * Faithful Full-HD Pixel Art analytical sampler used identically for both
 * in-world character rendering and Quầy Nâng Cấp / Túi đồ thumbnails.
 *
 * Local weapon coordinate system (origin = hand grip center):
 *  - v: shaft axis (bottom pommel v = -14 .. sun disc v = +31 .. axial spear tip v = +53)
 *  - u: perpendicular axis (u > 0 = crescent blade & D-guard side, u < 0 = rear spear side)
 */

export const RITA_ESCANOR_BOUNDS = {
  uMin: -21,
  uMax: 29,
  vMin: -15,
  vMax: 55,
} as const;

const OUT_GOLD = '#451A03';
const OUT_STEEL = '#1E293B';
const OUT_LEATHER = '#1E1035';

function distToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): { dist: number; t: number } {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const wx = px - x1;
  const wy = py - y1;
  const lenSq = vx * vx + vy * vy;
  const t = lenSq > 0 ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / lenSq)) : 0;
  const cx = x1 + t * vx;
  const cy = y1 + t * vy;
  return { dist: Math.hypot(px - cx, py - cy), t };
}

/**
 * Sample exact pixel color for Rìu Rita Escanor at weapon-local (u, v).
 * Returns null when transparent.
 */
export function sampleRitaEscanorPixel(
  u: number,
  v: number,
  isBackView = false,
  level: 1 | 2 | 3 = 1
): string | null {
  const hubV = 31.0;
  const dv = v - hubV;

  // -------------------------------------------------------------------------
  // 1. MASSIVE CRESCENT AXE BLADE (Gold inner + 5-wave scalloped Silver outer edge)
  // -------------------------------------------------------------------------
  const dOut = Math.hypot(u - 2.0, dv);
  const dIn = Math.hypot(u + 18.0, dv);
  const rOut = 24.5;
  const rIn = 35.5;

  if (u > 7.4 && dOut <= rOut + 0.9 && dIn >= rIn - 0.9) {
    const insideBlade = dOut <= rOut && dIn >= rIn;
    if (!insideBlade) {
      const onOuterTip = dOut <= rOut + 0.9 && dIn >= rIn - 0.25;
      return onOuterTip && u > 12 ? OUT_STEEL : OUT_GOLD;
    }

    const rSpan = Math.max(0.4, (rOut - dOut) + (dIn - rIn));
    const ratio = (dIn - rIn) / rSpan; // 0 = inner gold spine, 1 = outer silver edge
    const bladeAng = Math.atan2(dv, u - 2.0);
    // Authentic scalloped golden wave junction between gold body & steel edge
    const waveBoundary = 0.50 + 0.095 * Math.cos(bladeAng * 13.5);

    if (ratio < waveBoundary) {
      // Inner polished royal gold blade body (brighter imperial solar gold on Lv2/Lv3)
      if (dIn < rIn + 0.95) return level === 3 ? '#C2410C' : '#B45309';
      if (ratio > waveBoundary - 0.08) return level >= 2 ? '#EA580C' : '#D97706';
      if (dv < -4) return level === 3 ? '#FEF9C3' : '#FEF08A';
      if (u > 19.5) return level >= 2 ? '#FDE047' : '#FACC15';
      return level === 3 ? '#FACC15' : '#F59E0B';
    } else {
      // Razor-sharp silver-steel outer cutting bevel
      if (dOut > rOut - 0.95) return level >= 2 ? '#FFFFFF' : '#F8FAFC';
      if (ratio < waveBoundary + 0.075) return level === 3 ? '#94A3B8' : '#64748B';
      if (dv < 0) return level === 3 ? '#F8FAFC' : '#E2E8F0';
      return level === 3 ? '#E2E8F0' : '#CBD5E1';
    }
  }

  // -------------------------------------------------------------------------
  // 2. SCULPTED GOLDEN MAIDEN & OUTSTRETCHED RIBBED WINGS (with sky cutouts)
  // -------------------------------------------------------------------------
  if (u >= 3.8 && u <= 18.2 && Math.abs(dv) <= 18.8) {
    // 2A. Maiden head, shoulders, slender waist & flared gown along u = 5.4..17.6
    const headDist = Math.hypot(u - 6.9, dv);
    if (headDist <= 2.35) {
      if (headDist > 1.72) return OUT_GOLD;
      return dv < -0.3 || u < 6.7 ? (level === 3 ? '#FEF9C3' : '#FEF08A') : '#FACC15';
    }

    let bodyHalfW = 0;
    if (u >= 8.3 && u <= 17.6) {
      if (u < 10.6) {
        bodyHalfW = 2.15 - (u - 8.3) * 0.35;
      } else if (u < 12.8) {
        bodyHalfW = 1.32;
      } else {
        bodyHalfW = 1.32 + (u - 12.8) * 0.42;
      }
      if (Math.abs(dv) <= bodyHalfW + 0.72) {
        if (Math.abs(dv) > bodyHalfW) return OUT_GOLD;
        if (Math.abs(dv) > bodyHalfW - 0.55) return '#B45309';
        if (isBackView && u < 11.4 && Math.abs(dv) < 0.75) return '#D97706';
        if (u > 12.8 && Math.abs(Math.abs(dv) - bodyHalfW * 0.45) < 0.38) {
          return '#B45309';
        }
        return dv < 0 ? (level === 3 ? '#FEF9C3' : '#FEF08A') : '#FACC15';
      }
    }

    // 2B. Twin sweeping ribbed golden wings (connecting maiden shoulders to crescent inner curve)
    const absDv = Math.abs(dv);
    if (absDv >= 1.4 && absDv <= 17.5) {
      const wingT = (absDv - 1.4) / 15.8;
      const wingCenterU = 8.4 + 6.1 * Math.pow(wingT, 0.74);
      const wingThick = wingT < 0.35 ? 1.7 : wingT < 0.75 ? 1.45 : 1.2;
      const wingDist = Math.abs(u - wingCenterU);
      if (wingDist <= wingThick + 0.68) {
        if (wingDist > wingThick) return OUT_GOLD;
        const ribPhase = (absDv * 0.85) % 2.1;
        if (u < wingCenterU - 0.2 && ribPhase < 0.75) return level >= 2 ? '#C2410C' : '#B45309';
        return u >= wingCenterU ? (level === 3 ? '#FEF9C3' : '#FEF08A') : '#F59E0B';
      }
    }
  }

  // -------------------------------------------------------------------------
  // 3. TWO KEEN SPEAR POINTS (Axial top + Rear perpendicular, gold rib + silver blade)
  // -------------------------------------------------------------------------
  // 3A. Axial Spear Point along shaft (v = 36.8 .. 53.5)
  if (v >= 36.8 && v <= 53.5 && Math.abs(u) <= 3.9) {
    if (v <= 39.4) {
      const collarW = 2.0 + Math.sin(((v - 36.8) / 2.6) * Math.PI) * 0.85;
      if (Math.abs(u) <= collarW + 0.7) {
        if (Math.abs(u) > collarW) return OUT_GOLD;
        return u < 0 ? '#FEF08A' : '#D97706';
      }
    } else {
      const sT = (v - 39.4) / 13.4;
      const spearW = Math.max(0, (1 - Math.pow(sT, 0.92)) * 2.95);
      if (Math.abs(u) <= spearW + 0.72) {
        if (Math.abs(u) > spearW) return sT > 0.35 ? OUT_STEEL : OUT_GOLD;
        const innerGoldW = spearW * 0.42;
        if (Math.abs(u) <= innerGoldW) {
          return level === 3 && sT < 0.45 ? '#F97316' : u < 0 ? '#FEF08A' : '#D97706';
        }
        if (sT > 0.82) return '#FFFFFF';
        return u < 0 ? '#F8FAFC' : level >= 2 ? '#E2E8F0' : '#CBD5E1';
      }
    }
  }

  // 3B. Rear Perpendicular Spear Point (u = -5.8 .. -19.8, v around 31)
  if (u <= -5.8 && u >= -19.8 && Math.abs(dv) <= 3.7) {
    if (u >= -8.1) {
      const collarW = 1.9 + Math.sin(((-5.8 - u) / 2.3) * Math.PI) * 0.8;
      if (Math.abs(dv) <= collarW + 0.7) {
        if (Math.abs(dv) > collarW) return OUT_GOLD;
        return dv < 0 ? '#FEF08A' : '#D97706';
      }
    } else {
      const sT = (-8.1 - u) / 11.1;
      const spearW = Math.max(0, (1 - Math.pow(sT, 0.92)) * 2.85);
      if (Math.abs(dv) <= spearW + 0.72) {
        if (Math.abs(dv) > spearW) return sT > 0.35 ? OUT_STEEL : OUT_GOLD;
        const innerGoldW = spearW * 0.42;
        if (Math.abs(dv) <= innerGoldW) {
          return level === 3 && sT < 0.45 ? '#F97316' : dv < 0 ? '#FEF08A' : '#D97706';
        }
        if (sT > 0.82) return '#FFFFFF';
        return dv < 0 ? '#F8FAFC' : level >= 2 ? '#E2E8F0' : '#CBD5E1';
      }
    }
  }

  // -------------------------------------------------------------------------
  // 4. CIRCULAR SUN MEDALLION HUB (engraved starburst rays at u = 0, v = 31)
  // -------------------------------------------------------------------------
  const discR = Math.hypot(u, dv);
  if (discR <= 6.25) {
    if (discR > 5.35) return OUT_GOLD;
    if (discR > 4.55) return u + dv < 0 ? (level === 3 ? '#FEF9C3' : '#FEF08A') : '#FACC15';
    if (discR < 1.35) return level === 3 ? '#FFFFFF' : level === 2 ? '#FEF9C3' : '#FEF08A';
    const ang = Math.atan2(dv, u);
    const rayWave = Math.abs(Math.sin(ang * 4.0));
    const rayThreshold = (discR - 1.35) / 3.2;
    if (rayWave < 0.24 + rayThreshold * 0.32 && discR > 1.7 && discR < 4.35) {
      return level === 3 ? '#DC2626' : level === 2 ? '#C2410C' : '#92400E';
    }
    return u + dv < 0 ? '#FDE047' : level >= 2 ? '#FB923C' : '#F59E0B';
  }

  // -------------------------------------------------------------------------
  // 5. SPIKED GOLDEN D-GUARD & 4 CONICAL SPIKES (u = 0 .. 14.5, v = -11 .. +6)
  // -------------------------------------------------------------------------
  const guardCenterU = 0.2;
  const guardCenterV = -2.8;
  const guardRu = 9.4;
  const guardRv = 7.4;

  // 5A. Semi-circular golden knuckle-guard bow checked first for seamless base join
  const inGuardBody =
    u >= 0.4 &&
    (() => {
      const ellD = Math.hypot(
        (u - guardCenterU) / guardRu,
        (v - guardCenterV) / guardRv
      );
      return ellD >= 0.91 && ellD <= 1.09;
    })();

  // 5B. 4 Sharp Conical Golden Spikes radiating evenly along the D-guard curve
  const spikeAngles = [-0.94, -0.32, 0.32, 0.94];
  for (let i = 0; i < spikeAngles.length; i++) {
    const a = spikeAngles[i];
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    const baseU = guardCenterU + cosA * (guardRu + 0.15);
    const baseV = guardCenterV + sinA * (guardRv + 0.15);
    const nx = cosA / guardRu;
    const ny = sinA / guardRv;
    const nLen = Math.hypot(nx, ny) || 1;
    const dirU = nx / nLen;
    const dirV = ny / nLen;
    const tipU = baseU + dirU * 4.9;
    const tipV = baseV + dirV * 4.9;

    const { dist, t } = distToSegment(u, v, baseU, baseV, tipU, tipV);
    const spikeR = (1 - t) * 1.32;
    if (dist <= spikeR) {
      if (t > 0.78) return '#FEF9C3';
      return (u - baseU) * dirV - (v - baseV) * dirU < 0 ? '#FEF08A' : '#D97706';
    }
    if (dist <= spikeR + 0.65 && t > 0.14 && !inGuardBody) {
      return OUT_GOLD;
    }
  }

  if (u >= 0.4) {
    const ellD = Math.hypot((u - guardCenterU) / guardRu, (v - guardCenterV) / guardRv);
    if (ellD >= 0.86 && ellD <= 1.15) {
      if (ellD < 0.93 || ellD > 1.08) return OUT_GOLD;
      return ellD < 1.0 ? '#FDE047' : '#D97706';
    }
  }

  // -------------------------------------------------------------------------
  // 6. LONG RIBBED GOLDEN SHAFT, FLARED GUARD COLLAR, PURPLE GRIP & POMMEL KNOB
  // -------------------------------------------------------------------------
  // 6A. Long ribbed golden shaft (v = +7.5 .. +25.5)
  if (v >= 7.5 && v <= 25.5) {
    const shaftHalfW = 1.15;
    if (Math.abs(u) <= shaftHalfW + 0.72) {
      if (Math.abs(u) > shaftHalfW) return OUT_GOLD;
      const rib = ((v - 7.5) % 2.2) < 0.72;
      if (rib) return '#B45309';
      return u < 0 ? '#FEF08A' : '#F59E0B';
    }
  }

  // 6B. Flared golden conical collar above purple grip (v = +3.5 .. +7.8)
  if (v >= 3.5 && v < 7.8) {
    const t = (v - 3.5) / 4.3;
    const collarHalfW = 2.45 - Math.pow(t, 0.75) * 1.25;
    if (Math.abs(u) <= collarHalfW + 0.72) {
      if (Math.abs(u) > collarHalfW) return OUT_GOLD;
      if (v < 4.5) return '#B45309';
      return u < -0.2 ? '#FEF08A' : u > 0.6 ? '#D97706' : '#FACC15';
    }
  }

  // 6C. Royal purple leather-wrapped grip (v = -9.6 .. +3.5)
  if (v >= -9.6 && v < 3.5) {
    const gripHalfW = 1.45;
    if (Math.abs(u) <= gripHalfW + 0.72) {
      if (Math.abs(u) > gripHalfW) return OUT_LEATHER;
      const wrapGroove = ((v + 9.6) % 2.1) < 0.68;
      if (wrapGroove) return '#2E1065';
      return u < 0 ? '#7C3AED' : '#5B21B6';
    }
  }

  // 6D. Bottom gold pommel collar & rounded knob (v = -13.6 .. -9.6)
  if (v >= -13.6 && v < -9.6) {
    const pomHalfW = v >= -10.8 ? 2.15 : Math.max(0.7, 1.75 - (-10.8 - v) * 0.35);
    if (Math.abs(u) <= pomHalfW + 0.72) {
      if (Math.abs(u) > pomHalfW) return OUT_GOLD;
      return u < 0 ? '#FEF08A' : '#D97706';
    }
  }

  return null;
}
