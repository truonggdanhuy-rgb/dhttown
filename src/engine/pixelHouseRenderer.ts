import { HouseLayout, RoomRect } from './houseWorld';
import { HouseThemeMap } from '../types/avatar';

type RGB = readonly [number, number, number];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function shadeRgb(rgb: RGB, delta: number): [number, number, number] {
  return [
    Math.max(0, Math.min(255, rgb[0] + delta)),
    Math.max(0, Math.min(255, rgb[1] + delta)),
    Math.max(0, Math.min(255, rgb[2] + delta)),
  ];
}

const WALL_CAP_DARK: RGB = [74, 52, 35]; // #4A3423
const WALL_CAP_FILL: RGB = [96, 68, 46]; // #60442E
const WALL_CAP_HI: RGB = [110, 79, 55];

class CrispLayerSurface {
  width: number;
  height: number;
  imgData: ImageData;
  data: Uint8ClampedArray;

  constructor(width: number, height: number) {
    this.width = Math.max(1, Math.round(width));
    this.height = Math.max(1, Math.round(height));
    this.imgData = new ImageData(this.width, this.height);
    this.data = this.imgData.data;
  }

  px(x: number, y: number, rgb: RGB) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const idx = (y * this.width + x) * 4;
    this.data[idx] = rgb[0];
    this.data[idx + 1] = rgb[1];
    this.data[idx + 2] = rgb[2];
    this.data[idx + 3] = 255;
  }

  fillRect(x: number, y: number, w: number, h: number, rgb: RGB) {
    const x0 = Math.max(0, Math.round(x));
    const y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(this.width, Math.round(x + w));
    const y1 = Math.min(this.height, Math.round(y + h));
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        this.px(px, py, rgb);
      }
    }
  }

  drawWallCapBox(x: number, y: number, w: number, h: number) {
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const w0 = Math.round(w);
    const h0 = Math.round(h);
    for (let py = y0; py < y0 + h0; py++) {
      for (let px = x0; px < x0 + w0; px++) {
        if (
          px === x0 ||
          px === x0 + w0 - 1 ||
          py === y0 ||
          py === y0 + h0 - 1
        ) {
          this.px(px, py, WALL_CAP_DARK);
        } else if (py === y0 + 1) {
          this.px(px, py, WALL_CAP_HI);
        } else {
          this.px(px, py, WALL_CAP_FILL);
        }
      }
    }
  }

  drawRoomWallFace(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    wallHex: string,
    wainscotHex: string
  ) {
    const baseRgb = hexToRgb(wallHex);
    const topShadow = shadeRgb(baseRgb, -24);
    const stripeRgb = shadeRgb(baseRgb, 5);
    const trimRgb = hexToRgb(wainscotHex);
    const trimEdge = shadeRgb(trimRgb, -22);

    for (let py = y1; py < y2; py++) {
      const dy = py - y1;
      const fromBot = y2 - 1 - py;
      for (let px = x1; px < x2; px++) {
        if (dy < 2) {
          this.px(px, py, topShadow);
        } else if (fromBot === 0) {
          this.px(px, py, WALL_CAP_DARK);
        } else if (fromBot <= 5) {
          this.px(px, py, fromBot === 5 ? trimEdge : trimRgb);
        } else {
          this.px(px, py, px % 14 === 0 ? stripeRgb : baseRgb);
        }
      }
    }
  }

  drawWoodFloor(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    floorHex: string,
    originY = y1,
    withTopShadow = true
  ) {
    const baseRgb = hexToRgb(floorHex);
    const seamRgb = shadeRgb(baseRgb, -20);
    const jointRgb = shadeRgb(baseRgb, -13);
    const hiRgb = shadeRgb(baseRgb, 8);
    const alt1 = shadeRgb(baseRgb, -5);
    const alt2 = shadeRgb(baseRgb, 4);

    const plankH = 8;
    const plankW = 56;

    for (let py = y1; py < y2; py++) {
      const dyTop = py - y1;
      const dyOrigin = py - originY;
      const row = Math.floor(dyOrigin / plankH);
      const inRow = ((dyOrigin % plankH) + plankH) % plankH;
      // Progressive row offset prevents vertical joints from aligning into columns
      const stagger = (((row * 23) % plankW) + plankW) % plankW;

      for (let px = x1; px < x2; px++) {
        // Ambient shadow line directly under baseboard
        if (withTopShadow && dyTop < 2) {
          this.px(px, py, seamRgb);
          continue;
        }
        const shiftedX = px + stagger;
        const col = Math.floor(shiftedX / plankW);
        const inCol = ((shiftedX % plankW) + plankW) % plankW;

        if (inRow === plankH - 1) {
          this.px(px, py, seamRgb);
        } else if (inCol === 0) {
          this.px(px, py, jointRgb);
        } else if (inRow === 0) {
          this.px(px, py, hiRgb);
        } else {
          const hash = (((col * 17 + row * 31) % 3) + 3) % 3;
          this.px(
            px,
            py,
            hash === 0 ? baseRgb : hash === 1 ? alt1 : alt2
          );
        }
      }
    }
  }

  drawTileFloor(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    floorHex: string,
    withTopShadow = true
  ) {
    const baseRgb = hexToRgb(floorHex);
    const lightRgb = shadeRgb(baseRgb, 16);
    const shadowRgb = shadeRgb(baseRgb, -16);
    const tileSize = 12;

    for (let py = y1; py < y2; py++) {
      const dyTop = py - y1;
      const tz = Math.floor(py / tileSize);
      for (let px = x1; px < x2; px++) {
        const tx = Math.floor(px / tileSize);
        if (withTopShadow && dyTop < 2) {
          this.px(px, py, shadowRgb);
          continue;
        }
        const isLight = (tx + tz) % 2 === 0;
        this.px(px, py, isLight ? lightRgb : baseRgb);
      }
    }
  }

  drawVietnameseTileFloor(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    withTopShadow = true
  ) {
    // Soothing, airy Vietnamese ceramic tile (Gạch men Việt Nam dịu mắt)
    const grout: RGB = [226, 220, 208]; // #E2DCD0
    const ivory: RGB = [245, 241, 231]; // #F5F1E7
    const ivoryAlt: RGB = [241, 236, 224]; // #F1ECE0
    const softJade: RGB = [194, 214, 205]; // #C2D6CD
    const softJadeLight: RGB = [214, 227, 221];
    const warmOchre: RGB = [219, 193, 146]; // #DBC192
    const shadowGrout: RGB = [204, 198, 186];

    const tileSize = 24;
    for (let py = y1; py < y2; py++) {
      const dyTop = py - y1;
      const ty = ((py % tileSize) + tileSize) % tileSize;
      const cellY = Math.floor(py / tileSize);
      const cy = ty - 12;

      for (let px = x1; px < x2; px++) {
        if (withTopShadow && dyTop < 2) {
          this.px(px, py, shadowGrout);
          continue;
        }
        const tx = ((px % tileSize) + tileSize) % tileSize;
        const cellX = Math.floor(px / tileSize);
        const cx = tx - 12;
        const acx = Math.abs(cx);
        const acy = Math.abs(cy);
        const manhattan = acx + acy;

        if (tx === 0 || ty === 0) {
          this.px(px, py, grout);
        } else if (acx <= 1 && acy <= 1) {
          this.px(px, py, warmOchre);
        } else if (manhattan === 4 || manhattan === 5) {
          this.px(px, py, softJade);
        } else if (
          (tx <= 2 || tx >= tileSize - 1) &&
          (ty <= 2 || ty >= tileSize - 1)
        ) {
          this.px(px, py, softJadeLight);
        } else {
          this.px(px, py, (cellX + cellY) % 2 === 0 ? ivory : ivoryAlt);
        }
      }
    }
  }

  drawTatamiFloor(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    withTopShadow = true
  ) {
    // Japanese calm woven tatami mats (Á Đông / Nhật Bản)
    const strawA: RGB = [216, 223, 194]; // #D8DFC2
    const strawB: RGB = [212, 219, 189];
    const weaveLight: RGB = [221, 227, 199];
    const borderCloth: RGB = [110, 127, 107]; // #6E7F6B
    const seam: RGB = [152, 162, 134];
    const shadowEdge: RGB = [174, 182, 154];

    const matW = 48;
    const matH = 24;
    for (let py = y1; py < y2; py++) {
      const dyTop = py - y1;
      const my = ((py % matH) + matH) % matH;
      const row = Math.floor(py / matH);
      const stagger = row % 2 === 1 ? 24 : 0;

      for (let px = x1; px < x2; px++) {
        if (withTopShadow && dyTop < 2) {
          this.px(px, py, shadowEdge);
          continue;
        }
        const mx = (((px + stagger) % matW) + matW) % matW;
        if (mx === 0 || my === 0) {
          this.px(px, py, seam);
        } else if (my <= 2 || my >= matH - 2) {
          this.px(px, py, borderCloth);
        } else {
          const weave = (px + py) % 3 === 0 ? weaveLight : (px + row) % 2 === 0 ? strawA : strawB;
          this.px(px, py, weave);
        }
      }
    }
  }

  drawHerringboneFloor(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    withTopShadow = true
  ) {
    // European soft Scandinavian oak herringbone (Châu Âu tối giản)
    const oakBase: RGB = [223, 203, 178]; // #DFCBB2
    const oakAlt: RGB = [214, 192, 165]; // #D6C0A5
    const oakHi: RGB = [230, 212, 188];
    const seam: RGB = [194, 170, 144];
    const shadowEdge: RGB = [182, 158, 132];

    const stripW = 24;
    for (let py = y1; py < y2; py++) {
      const dyTop = py - y1;
      for (let px = x1; px < x2; px++) {
        if (withTopShadow && dyTop < 2) {
          this.px(px, py, shadowEdge);
          continue;
        }
        const col = Math.floor(px / stripW);
        const inCol = ((px % stripW) + stripW) % stripW;
        const slope = col % 2 === 0 ? py + inCol : py + (stripW - 1 - inCol);
        const plankIdx = Math.floor(slope / 9);
        const inPlank = ((slope % 9) + 9) % 9;

        if (inCol === 0 || inPlank === 0) {
          this.px(px, py, seam);
        } else if (inPlank === 1) {
          this.px(px, py, oakHi);
        } else {
          this.px(px, py, (plankIdx + col) % 2 === 0 ? oakBase : oakAlt);
        }
      }
    }
  }

  drawTerracottaFloor(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    withTopShadow = true
  ) {
    // Mediterranean warm muted sun-baked clay tiles (Địa Trung Hải)
    const clayA: RGB = [222, 193, 168]; // #DEC1A8
    const clayB: RGB = [216, 185, 159]; // #D8B99F
    const clayWarm: RGB = [228, 201, 178];
    const mortar: RGB = [237, 226, 211]; // #EDE2D3
    const shadowEdge: RGB = [190, 162, 138];

    const tileSize = 22;
    for (let py = y1; py < y2; py++) {
      const dyTop = py - y1;
      const ty = ((py % tileSize) + tileSize) % tileSize;
      const cy = Math.floor(py / tileSize);
      for (let px = x1; px < x2; px++) {
        if (withTopShadow && dyTop < 2) {
          this.px(px, py, shadowEdge);
          continue;
        }
        const tx = ((px % tileSize) + tileSize) % tileSize;
        const cx = Math.floor(px / tileSize);
        if (tx === 0 || ty === 0) {
          this.px(px, py, mortar);
        } else if (tx === 1 || ty === 1) {
          this.px(px, py, clayWarm);
        } else {
          const hash = (((cx * 13 + cy * 7) % 3) + 3) % 3;
          this.px(px, py, hash === 0 ? clayA : hash === 1 ? clayB : clayWarm);
        }
      }
    }
  }

  drawNordicCreamFloor(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    withTopShadow = true
  ) {
    // Nordic matte cream stone slabs (Bắc Âu tối giản)
    const stoneA: RGB = [235, 230, 220]; // #EBE6DC
    const stoneB: RGB = [229, 223, 211]; // #E5DFD3
    const grout: RGB = [216, 209, 196]; // #D8D1C4
    const shadowEdge: RGB = [196, 189, 176];

    const slabW = 32;
    const slabH = 20;
    for (let py = y1; py < y2; py++) {
      const dyTop = py - y1;
      const row = Math.floor(py / slabH);
      const ty = ((py % slabH) + slabH) % slabH;
      const stagger = row % 2 === 1 ? 16 : 0;

      for (let px = x1; px < x2; px++) {
        if (withTopShadow && dyTop < 2) {
          this.px(px, py, shadowEdge);
          continue;
        }
        const sx = px + stagger;
        const col = Math.floor(sx / slabW);
        const tx = ((sx % slabW) + slabW) % slabW;

        if (tx === 0 || ty === 0) {
          this.px(px, py, grout);
        } else {
          this.px(px, py, (col + row) % 2 === 0 ? stoneA : stoneB);
        }
      }
    }
  }

  drawDaisyWallFace(x1: number, y1: number, x2: number, y2: number) {
    // White-pastel soothing wall with tiny pixel daisies (Tường hoa cúc)
    const wallBase: RGB = [250, 248, 241]; // #FAF8F1
    const wallStripe: RGB = [242, 245, 236]; // #F2F5EC
    const topShadow: RGB = [222, 218, 206];
    const trimRgb: RGB = [234, 228, 213]; // #EAE4D5
    const trimEdge: RGB = [212, 205, 189];
    const petalWhite: RGB = [255, 255, 255];
    const petalShade: RGB = [235, 238, 232];
    const centerGold: RGB = [250, 204, 21]; // #FACC15
    const leafSage: RGB = [134, 214, 165]; // #86D6A5

    for (let py = y1; py < y2; py++) {
      const dy = py - y1;
      const fromBot = y2 - 1 - py;
      for (let px = x1; px < x2; px++) {
        if (dy < 2) {
          this.px(px, py, topShadow);
        } else if (fromBot === 0) {
          this.px(px, py, WALL_CAP_DARK);
        } else if (fromBot <= 5) {
          this.px(px, py, fromBot === 5 ? trimEdge : trimRgb);
        } else {
          this.px(px, py, px % 14 === 0 ? wallStripe : wallBase);
        }
      }
    }

    // Stamp gentle spaced pixel daisies across the upper wall face
    const spacingX = 28;
    const spacingY = 18;
    for (let row = 0; row < 3; row++) {
      const cy = y1 + 11 + row * spacingY;
      if (cy >= y2 - 9) continue;
      const offsetX = row % 2 === 1 ? 14 : 4;
      for (let cx = x1 + 12 + offsetX; cx < x2 - 10; cx += spacingX) {
        this.px(cx - 2, cy + 2, leafSage);
        this.px(cx + 2, cy + 2, leafSage);
        this.px(cx, cy + 3, leafSage);
        this.px(cx - 2, cy + 1, petalShade);
        this.px(cx + 2, cy + 1, petalShade);
        this.px(cx, cy - 2, petalWhite);
        this.px(cx, cy - 1, petalWhite);
        this.px(cx, cy + 1, petalWhite);
        this.px(cx, cy + 2, petalWhite);
        this.px(cx - 2, cy, petalWhite);
        this.px(cx - 1, cy, petalWhite);
        this.px(cx + 1, cy, petalWhite);
        this.px(cx + 2, cy, petalWhite);
        this.px(cx - 1, cy - 1, petalWhite);
        this.px(cx + 1, cy - 1, petalWhite);
        this.px(cx, cy, centerGold);
      }
    }
  }

  stampHelloKittyPixelFace(cx: number, cy: number) {
    const white: RGB = [255, 255, 255];
    const pearl: RGB = [245, 232, 240];
    const rim: RGB = [219, 140, 178];
    const eye: RGB = [28, 25, 23];
    const nose: RGB = [250, 204, 21];
    const bow: RGB = [225, 29, 72];
    const bowHi: RGB = [251, 113, 133];

    // Ears
    for (const ex of [-3, 3]) {
      this.px(cx + ex, cy - 3, white);
      this.px(cx + ex, cy - 2, white);
      this.px(cx + ex - 1, cy - 2, white);
      this.px(cx + ex + 1, cy - 2, white);
      this.px(cx + ex, cy - 4, rim);
    }
    // Rounded white head oval (9x5)
    for (let dy = -1; dy <= 2; dy++) {
      const halfW = dy === 2 ? 3 : 4;
      for (let dx = -halfW; dx <= halfW; dx++) {
        this.px(cx + dx, cy + dy, dy === 2 ? pearl : white);
      }
    }
    this.px(cx - 3, cy + 3, rim);
    this.px(cx - 2, cy + 3, rim);
    this.px(cx - 1, cy + 3, rim);
    this.px(cx, cy + 3, rim);
    this.px(cx + 1, cy + 3, rim);
    this.px(cx + 2, cy + 3, rim);
    this.px(cx + 3, cy + 3, rim);

    // Signature bright red bow on right ear
    this.px(cx + 2, cy - 3, bow);
    this.px(cx + 3, cy - 3, bowHi);
    this.px(cx + 4, cy - 3, bow);
    this.px(cx + 3, cy - 2, bow);
    this.px(cx + 4, cy - 2, bow);

    // Eyes, golden nose & whiskers
    this.px(cx - 2, cy, eye);
    this.px(cx - 2, cy + 1, eye);
    this.px(cx + 2, cy, eye);
    this.px(cx + 2, cy + 1, eye);
    this.px(cx, cy + 1, nose);
    this.px(cx - 5, cy, rim);
    this.px(cx - 5, cy + 2, rim);
    this.px(cx + 5, cy, rim);
    this.px(cx + 5, cy + 2, rim);
  }

  drawHelloKittyWallFace(x1: number, y1: number, x2: number, y2: number) {
    // Pastel pink wall with super cute repeating Hello Kitty faces!
    const wallBase: RGB = [253, 224, 238]; // #FDE0EE
    const wallStripe: RGB = [250, 210, 229];
    const topShadow: RGB = [232, 184, 208];
    const trimRgb: RGB = [255, 245, 250];
    const trimEdge: RGB = [244, 152, 194];
    const heart: RGB = [244, 114, 182];

    for (let py = y1; py < y2; py++) {
      const dy = py - y1;
      const fromBot = y2 - 1 - py;
      for (let px = x1; px < x2; px++) {
        if (dy < 2) {
          this.px(px, py, topShadow);
        } else if (fromBot === 0) {
          this.px(px, py, WALL_CAP_DARK);
        } else if (fromBot <= 5) {
          this.px(px, py, fromBot === 5 ? trimEdge : trimRgb);
        } else {
          this.px(px, py, px % 14 === 0 ? wallStripe : wallBase);
        }
      }
    }

    const spacingX = 30;
    const spacingY = 18;
    for (let row = 0; row < 3; row++) {
      const cy = y1 + 11 + row * spacingY;
      if (cy >= y2 - 10) continue;
      const offsetX = row % 2 === 1 ? 15 : 4;
      for (let cx = x1 + 14 + offsetX; cx < x2 - 12; cx += spacingX) {
        this.stampHelloKittyPixelFace(cx, cy);
        if (cx + 15 < x2 - 6) {
          this.px(cx + 14, cy - 1, heart);
          this.px(cx + 16, cy - 1, heart);
          this.px(cx + 15, cy, heart);
        }
      }
    }
  }

  drawHelloKittyFloor(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    withTopShadow = true
  ) {
    // Pastel pink checkered tile floor featuring super cute Hello Kitty faces!
    const tileA: RGB = [252, 226, 239]; // #FCE2EF
    const tileB: RGB = [255, 241, 248]; // #FFF1F8
    const grout: RGB = [244, 186, 214];
    const shadowGrout: RGB = [224, 160, 192];
    const ribbon: RGB = [244, 114, 182];

    const tileSize = 24;
    for (let py = y1; py < y2; py++) {
      const dyTop = py - y1;
      const ty = ((py % tileSize) + tileSize) % tileSize;
      const cellY = Math.floor(py / tileSize);
      for (let px = x1; px < x2; px++) {
        if (withTopShadow && dyTop < 2) {
          this.px(px, py, shadowGrout);
          continue;
        }
        const tx = ((px % tileSize) + tileSize) % tileSize;
        const cellX = Math.floor(px / tileSize);
        if (tx === 0 || ty === 0) {
          this.px(px, py, grout);
        } else {
          this.px(px, py, (cellX + cellY) % 2 === 0 ? tileA : tileB);
        }
      }
    }

    // Stamp cute Hello Kitty faces on alternating floor tiles & dainty ribbons in between!
    const startCol = Math.floor(x1 / tileSize);
    const endCol = Math.floor((x2 - 1) / tileSize);
    const startRow = Math.floor(y1 / tileSize);
    const endRow = Math.floor((y2 - 1) / tileSize);
    for (let r = startRow; r <= endRow; r++) {
      for (let c = startCol; c <= endCol; c++) {
        const cx = c * tileSize + 12;
        const cy = r * tileSize + 12;
        if (cx - 6 < x1 || cx + 6 >= x2 || cy - 5 < y1 + 2 || cy + 4 >= y2) {
          continue;
        }
        if ((r + c) % 2 === 0) {
          this.stampHelloKittyPixelFace(cx, cy);
        } else {
          this.px(cx - 2, cy, ribbon);
          this.px(cx + 2, cy, ribbon);
          this.px(cx - 1, cy, ribbon);
          this.px(cx + 1, cy, ribbon);
          this.px(cx, cy, [225, 29, 72]);
        }
      }
    }
  }

  drawNordicSageWallFace(x1: number, y1: number, x2: number, y2: number) {
    // Scandinavian soothing sage wall with clean off-white wainscot
    const wallBase: RGB = [226, 236, 228]; // #E2ECE4
    const wallAlt: RGB = [221, 232, 223];
    const topShadow: RGB = [196, 210, 199];
    const trimRgb: RGB = [242, 239, 233]; // #F2EFE9
    const trimEdge: RGB = [212, 216, 210];

    for (let py = y1; py < y2; py++) {
      const dy = py - y1;
      const fromBot = y2 - 1 - py;
      for (let px = x1; px < x2; px++) {
        if (dy < 2) {
          this.px(px, py, topShadow);
        } else if (fromBot === 0) {
          this.px(px, py, WALL_CAP_DARK);
        } else if (fromBot <= 6) {
          this.px(px, py, fromBot === 6 ? trimEdge : trimRgb);
        } else {
          this.px(px, py, px % 18 === 0 ? wallAlt : wallBase);
        }
      }
    }
  }

  drawShojiWallFace(x1: number, y1: number, x2: number, y2: number) {
    // Japanese rice paper shoji screen wall with warm cedar wood lattice
    const paper: RGB = [245, 240, 226]; // #F5F0E2
    const paperWarm: RGB = [240, 234, 218];
    const cedar: RGB = [182, 137, 91]; // #B6895B
    const cedarDark: RGB = [152, 110, 70];
    const topShadow: RGB = [170, 135, 96];

    for (let py = y1; py < y2; py++) {
      const dy = py - y1;
      const fromBot = y2 - 1 - py;
      const inPanelY = ((dy % 14) + 14) % 14;
      for (let px = x1; px < x2; px++) {
        const rx = px - x1;
        const inPanelX = rx % 28;
        if (dy < 2) {
          this.px(px, py, topShadow);
        } else if (fromBot === 0) {
          this.px(px, py, WALL_CAP_DARK);
        } else if (fromBot <= 7) {
          this.px(px, py, fromBot === 7 ? cedarDark : cedar);
        } else if (inPanelX === 0 || inPanelY === 0) {
          this.px(px, py, cedar);
        } else {
          this.px(px, py, (px + py) % 5 === 0 ? paperWarm : paper);
        }
      }
    }
  }

  drawEuWainscotWallFace(x1: number, y1: number, x2: number, y2: number) {
    // European soft misty powder-blue wall + classic cream wainscot panels
    const wallBlue: RGB = [230, 238, 246]; // #E6EEF6
    const wallStripe: RGB = [224, 233, 242];
    const topShadow: RGB = [198, 210, 224];
    const wainscot: RGB = [244, 242, 236]; // #F4F2EC
    const molding: RGB = [214, 216, 218];

    for (let py = y1; py < y2; py++) {
      const dy = py - y1;
      const fromBot = y2 - 1 - py;
      for (let px = x1; px < x2; px++) {
        const rx = px - x1;
        const inFrameX = rx % 24;
        if (dy < 2) {
          this.px(px, py, topShadow);
        } else if (fromBot === 0) {
          this.px(px, py, WALL_CAP_DARK);
        } else if (fromBot <= 18) {
          if (
            fromBot === 18 ||
            fromBot === 4 ||
            fromBot === 14 ||
            (fromBot >= 4 && fromBot <= 14 && (inFrameX === 3 || inFrameX === 20))
          ) {
            this.px(px, py, molding);
          } else {
            this.px(px, py, wainscot);
          }
        } else {
          this.px(px, py, px % 16 === 0 ? wallStripe : wallBlue);
        }
      }
    }
  }

  drawMedLimeWallFace(x1: number, y1: number, x2: number, y2: number) {
    // Mediterranean warm ivory limewash plaster + coastal soft aqua trim
    const limeBase: RGB = [246, 237, 224]; // #F6EDE0
    const limeSoft: RGB = [241, 231, 216];
    const topShadow: RGB = [214, 202, 186];
    const aquaDado: RGB = [207, 225, 229]; // #CFE1E5
    const aquaEdge: RGB = [180, 204, 210];

    for (let py = y1; py < y2; py++) {
      const dy = py - y1;
      const fromBot = y2 - 1 - py;
      for (let px = x1; px < x2; px++) {
        if (dy < 2) {
          this.px(px, py, topShadow);
        } else if (fromBot === 0) {
          this.px(px, py, WALL_CAP_DARK);
        } else if (fromBot <= 8) {
          this.px(px, py, fromBot === 8 ? aquaEdge : aquaDado);
        } else {
          const mottling = ((px * 7 + py * 13) % 11) === 0;
          this.px(px, py, mottling ? limeSoft : limeBase);
        }
      }
    }
  }

  toCanvas(): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = this.width;
    canvas.height = this.height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = false;
      ctx.putImageData(this.imgData, 0, 0);
    }
    return canvas;
  }
}

export interface BakedOrthogonalHouse {
  layerBase: HTMLCanvasElement;
  layerMidCaps: HTMLCanvasElement;
  layerBottomCaps: HTMLCanvasElement;
}

export function drawPixelTargetRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string
) {
  ctx.fillStyle = color;
  const ix = Math.round(cx);
  const iy = Math.round(cy);
  const steps = 28;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    ctx.fillRect(
      Math.round(ix + Math.cos(a) * rx),
      Math.round(iy + Math.sin(a) * ry),
      1,
      1
    );
  }
}

export function buildOrthogonalPixelHouse(
  layout: HouseLayout,
  themes: HouseThemeMap
): BakedOrthogonalHouse {
  const { bufW, bufH } = layout;
  const base = new CrispLayerSurface(bufW, bufH);
  const midCaps = new CrispLayerSurface(bufW, bufH);
  const botCaps = new CrispLayerSurface(bufW, bufH);

  const styleOf = (r: RoomRect) =>
    themes[r.id] ?? {
      wallColor: '#FAF3DC',
      wainscotColor: '#E5D5C3',
      floorColor: '#C89B6E',
    };

  const drawFloorSegment = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    room: RoomRect,
    withTopShadow: boolean
  ) => {
    const st = styleOf(room);
    if (st.floorPattern === 'vn_tile') {
      base.drawVietnameseTileFloor(x1, y1, x2, y2, withTopShadow);
    } else if (st.floorPattern === 'jp_tatami') {
      base.drawTatamiFloor(x1, y1, x2, y2, withTopShadow);
    } else if (st.floorPattern === 'eu_herringbone') {
      base.drawHerringboneFloor(x1, y1, x2, y2, withTopShadow);
    } else if (st.floorPattern === 'med_terracotta') {
      base.drawTerracottaFloor(x1, y1, x2, y2, withTopShadow);
    } else if (st.floorPattern === 'nordic_cream') {
      base.drawNordicCreamFloor(x1, y1, x2, y2, withTopShadow);
    } else if (st.floorPattern === 'hellokitty') {
      base.drawHelloKittyFloor(x1, y1, x2, y2, withTopShadow);
    } else if (room.isTiled) {
      base.drawTileFloor(x1, y1, x2, y2, st.floorColor, withTopShadow);
    } else {
      base.drawWoodFloor(
        x1,
        y1,
        x2,
        y2,
        st.floorColor,
        room.floorTopY,
        withTopShadow
      );
    }
  };

  // 1. Render all 5 room tall wall faces + pixel floors
  for (const room of layout.rooms) {
    const st = styleOf(room);
    if (st.wallPattern === 'daisy') {
      base.drawDaisyWallFace(room.x1, room.wallTopY, room.x2, room.floorTopY);
    } else if (st.wallPattern === 'nordic_sage') {
      base.drawNordicSageWallFace(
        room.x1,
        room.wallTopY,
        room.x2,
        room.floorTopY
      );
    } else if (st.wallPattern === 'jp_shoji') {
      base.drawShojiWallFace(room.x1, room.wallTopY, room.x2, room.floorTopY);
    } else if (st.wallPattern === 'eu_wainscot') {
      base.drawEuWainscotWallFace(
        room.x1,
        room.wallTopY,
        room.x2,
        room.floorTopY
      );
    } else if (st.wallPattern === 'med_lime') {
      base.drawMedLimeWallFace(room.x1, room.wallTopY, room.x2, room.floorTopY);
    } else if (st.wallPattern === 'hellokitty') {
      base.drawHelloKittyWallFace(room.x1, room.wallTopY, room.x2, room.floorTopY);
    } else {
      base.drawRoomWallFace(
        room.x1,
        room.wallTopY,
        room.x2,
        room.floorTopY,
        st.wallColor,
        st.wainscotColor
      );
    }

    drawFloorSegment(
      room.x1,
      room.floorTopY,
      room.x2,
      room.floorBottomY,
      room,
      true
    );
  }

  // 2. Render horizontal cutout doorways:
  // Upper cutout reveals the TOP room's floor behind the cut wall.
  // Wall-base threshold (16px at floorTopY) uses default warm wood floor (#C89B6E).
  for (const d of layout.hDoors) {
    const thresholdH = layout.wallCapThick; // 16px threshold right at wall base
    const thresholdY1 = d.floorTopY - thresholdH;

    const topRoom = layout.rooms.find((r) => r.id === d.roomTop)!;
    drawFloorSegment(d.x1, d.wallCapY1, d.x2, thresholdY1, topRoom, false);

    // Default wood floor threshold at the foot of the wall
    const botRoom = layout.rooms.find((r) => r.id === d.roomBottom)!;
    base.drawWoodFloor(
      d.x1,
      thresholdY1,
      d.x2,
      d.floorTopY,
      '#C89B6E',
      botRoom.floorTopY,
      false
    );

    // Seamless transition onto bottom room floor (clear wall baseboard shadow under open doorway)
    drawFloorSegment(d.x1, d.floorTopY, d.x2, d.floorTopY + 2, botRoom, false);

    // Crisp 1px cut-wall edge aligned with the adjacent wall cap border
    base.fillRect(
      d.x1 - 1,
      d.wallCapY2,
      1,
      d.floorTopY - d.wallCapY2,
      WALL_CAP_DARK
    );
    base.fillRect(
      d.x2,
      d.wallCapY2,
      1,
      d.floorTopY - d.wallCapY2,
      WALL_CAP_DARK
    );
  }

  // 3. Render ALL vertical cutout doorways with default warm wood floor (#C89B6E)
  for (const vd of layout.vDoors) {
    const leftRoom = layout.rooms.find((r) => r.id === vd.roomLeft)!;
    base.drawWoodFloor(
      vd.wallX1,
      vd.y1,
      vd.wallX2,
      vd.y2,
      '#C89B6E',
      leftRoom.floorTopY,
      false
    );
  }

  // 4. Outer Left, Right, Top brown wall caps on base layer
  base.drawWallCapBox(0, 0, bufW, layout.outerBorder);
  base.drawWallCapBox(0, 0, layout.outerBorder, bufH);
  base.drawWallCapBox(bufW - layout.outerBorder, 0, layout.outerBorder, bufH);

  // Top-row vertical divider upper caps (above vDoors)
  for (const vd of layout.vDoors) {
    const isTopRow = vd.y2 <= layout.midCapY1;
    if (isTopRow) {
      base.drawWallCapBox(
        vd.wallX1,
        layout.outerBorder,
        vd.wallX2 - vd.wallX1,
        vd.y1 - layout.outerBorder
      );
      // Lower stub below vertical doorway goes on midCaps so Y-sorting covers feet neatly
      midCaps.drawWallCapBox(
        vd.wallX1,
        vd.y2,
        vd.wallX2 - vd.wallX1,
        layout.midCapY1 - vd.y2
      );
    } else {
      // Bottom row vertical divider upper cap (between midCapY2 and vDoor.y1)
      base.drawWallCapBox(
        vd.wallX1,
        layout.midCapY2,
        vd.wallX2 - vd.wallX1,
        vd.y1 - layout.midCapY2
      );
      // Lower stub below bottom-row vertical doorway goes on botCaps
      botCaps.drawWallCapBox(
        vd.wallX1,
        vd.y2,
        vd.wallX2 - vd.wallX1,
        layout.bottomCapY1 - vd.y2
      );
    }
  }

  // 5. Middle horizontal divider brown cap (split strictly around horizontal cutout doorways!)
  const sortedHDoors = [...layout.hDoors].sort((a, b) => a.x1 - b.x1);
  let cursorX = layout.outerBorder;
  for (const hd of sortedHDoors) {
    if (hd.x1 > cursorX) {
      midCaps.drawWallCapBox(
        cursorX,
        layout.midCapY1,
        hd.x1 - cursorX,
        layout.wallCapThick
      );
    }
    cursorX = hd.x2;
  }
  if (cursorX < bufW - layout.outerBorder) {
    midCaps.drawWallCapBox(
      cursorX,
      layout.midCapY1,
      bufW - layout.outerBorder - cursorX,
      layout.wallCapThick
    );
  }

  // 6. Bottom outer brown border cap on foreground layer
  botCaps.drawWallCapBox(0, layout.bottomCapY1, bufW, layout.outerBorder);

  return {
    layerBase: base.toCanvas(),
    layerMidCaps: midCaps.toCanvas(),
    layerBottomCaps: botCaps.toCanvas(),
  };
}

export function releaseOrthogonalPixelHouse(
  baked: BakedOrthogonalHouse | null | undefined
): void {
  if (!baked) return;
  baked.layerBase.width = 0;
  baked.layerBase.height = 0;
  baked.layerMidCaps.width = 0;
  baked.layerMidCaps.height = 0;
  baked.layerBottomCaps.width = 0;
  baked.layerBottomCaps.height = 0;
}
