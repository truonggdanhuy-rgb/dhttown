import { JewelryId, OreId } from '../data/miningCatalog';
import type { UpgradeItemId } from '../data/upgradeCatalog';
import { sampleRitaEscanorPixel } from './ritaEscanorSprite';

const OUTLINE = '#1E1B18';

function createCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

class PixelBuilder {
  ctx: CanvasRenderingContext2D;
  constructor(canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false;
  }
  rect(x: number, y: number, w: number, h: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(
      Math.round(x),
      Math.round(y),
      Math.round(w),
      Math.round(h)
    );
  }
  px(x: number, y: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
}

const oreThumbCache = new Map<OreId, string>();
const jewelryThumbCache = new Map<JewelryId, string>();
let pickaxeThumbUrl: string | null = null;

function upscale3x(src: HTMLCanvasElement): string {
  const out = createCanvas(src.width * 3, src.height * 3);
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 0, 0, out.width, out.height);
  return out.toDataURL('image/png');
}

export function getPickaxeThumbUrl(): string {
  if (pickaxeThumbUrl) return pickaxeThumbUrl;
  const c = createCanvas(48, 48);
  const g = new PixelBuilder(c);

  // Diagonal sturdy wooden handle (bottom-left to top-right)
  for (let i = 0; i <= 26; i++) {
    const x = 10 + i;
    const y = 38 - i;
    g.rect(x - 1, y - 1, 4, 4, OUTLINE);
  }
  for (let i = 0; i <= 26; i++) {
    const x = 10 + i;
    const y = 38 - i;
    g.rect(x, y, 2, 2, i % 5 === 0 ? '#78350F' : '#B45309');
    g.px(x, y, '#D97706');
  }

  // Curved iron/oak pickaxe head across top-right
  const headPts: Array<[number, number, string]> = [
    [22, 6, '#94A3B8'],
    [24, 6, '#CBD5E1'],
    [26, 7, '#E2E8F0'],
    [28, 8, '#CBD5E1'],
    [30, 9, '#94A3B8'],
    [32, 10, '#64748B'],
    [34, 12, '#94A3B8'],
    [36, 14, '#CBD5E1'],
    [38, 17, '#E2E8F0'],
    [40, 20, '#F8FAFC'],
    [41, 22, '#CBD5E1'],
    [19, 8, '#F8FAFC'],
  ];
  for (const [px, py] of headPts) {
    g.rect(px - 2, py - 2, 6, 6, OUTLINE);
  }
  for (const [px, py, col] of headPts) {
    g.rect(px - 1, py - 1, 4, 4, col);
  }
  // Collar wood block at joint
  g.rect(31, 10, 6, 6, OUTLINE);
  g.rect(32, 11, 4, 4, '#92400E');
  g.px(33, 12, '#F59E0B');

  pickaxeThumbUrl = c.toDataURL('image/png');
  return pickaxeThumbUrl;
}

export function getOreThumbUrl(oreId: OreId): string {
  const existing = oreThumbCache.get(oreId);
  if (existing) return existing;

  const c = createCanvas(26, 26);
  const g = new PixelBuilder(c);

  const palettes: Record<
    OreId,
    { out: string; deep: string; dark: string; mid: string; light: string; hi: string }
  > = {
    manh_dong: {
      out: '#2A1208',
      deep: '#7C2D12',
      dark: '#9A3412',
      mid: '#EA580C',
      light: '#FB923C',
      hi: '#FED7AA',
    },
    manh_vang: {
      out: '#2B1B04',
      deep: '#854D0E',
      dark: '#CA8A04',
      mid: '#EAB308',
      light: '#FDE047',
      hi: '#FEF9C3',
    },
    manh_thach_anh: {
      out: '#240B3B',
      deep: '#581C87',
      dark: '#7E22CE',
      mid: '#A855F7',
      light: '#D8B4FE',
      hi: '#FAF5FF',
    },
    manh_kim_cuong: {
      out: '#082F49',
      deep: '#0369A1',
      dark: '#0284C7',
      mid: '#38BDF8',
      light: '#BAE6FD',
      hi: '#FFFFFF',
    },
  };
  const p = palettes[oreId];

  const SHARD_ROWS = [
    '............kk............',
    '...........khhk...........',
    '..........khlldk..........',
    '.........khllmdDk.........',
    '........khlmmmdDDk........',
    '.......khlmmmmddDk...k....',
    '......kklmmmmmddDkk.k*k...',
    '....kkhlmmmmmdddDlkk.k....',
    '...khllmmmmmmddDllmk......',
    '..khlmmmmmmmdddDmmmk......',
    '..khlmmhhmmmddDlmmmdk.....',
    '..klmmh**mmddDllmmmDk.....',
    '...klmmhhmmmddllmmDDk.....',
    '...kklmmmmmdDDlmmDDDk.....',
    '....kdlmmmmDDDlmmDDk......',
    '....kddmmmmDDDlmmDk.......',
    '...k.kddmmDDDDlDDk........',
    '..k*k.kddDDDDDDDkk........',
    '...k...kDDDDDDDkk.........',
    '........kDDDDDkk..........',
    '.........kDDDkk...........',
    '..........kdkk............',
    '...........kk.............',
  ];

  const pal: Record<string, string> = {
    k: p.out,
    D: p.deep,
    d: p.dark,
    m: p.mid,
    l: p.light,
    h: p.hi,
    '*': '#FFFFFF',
  };

  for (let r = 0; r < SHARD_ROWS.length; r++) {
    const row = SHARD_ROWS[r];
    for (let col = 0; col < row.length; col++) {
      const ch = row[col];
      if (ch === '.') continue;
      const colHex = pal[ch];
      if (colHex) g.px(col, r + 1, colHex);
    }
  }

  const url = upscale3x(c);
  oreThumbCache.set(oreId, url);
  return url;
}

const JEWELRY_PAL: Record<string, string> = {
  // Outlines & Neutrals
  k: '#1C1410',
  w: '#FFFFFF',
  i: '#FFFBEB',
  s: '#CBD5E1',
  S: '#64748B',
  // Copper / Bronze
  C: '#6B240C',
  c: '#9A3412',
  o: '#D97736',
  O: '#FB923C',
  a: '#FED7AA',
  // Gold
  B: '#713F12',
  b: '#A16207',
  g: '#CA8A04',
  G: '#EAB308',
  y: '#FACC15',
  Y: '#FEF08A',
  h: '#FEF9C3',
  // Crimson Silk / Ruby / Pink cheeks
  R: '#7F1D1D',
  r: '#DC2626',
  m: '#F87171',
  p: '#FDA4AF',
  // Emerald
  E: '#065F46',
  e: '#10B981',
  // Amethyst Purple Quartz
  Q: '#3B0764',
  q: '#6B21A8',
  v: '#9333EA',
  V: '#C084FC',
  l: '#E9D5FF',
  L: '#FAF5FF',
  // Diamond Ice Cyan
  D: '#0369A1',
  d: '#0EA5E9',
  z: '#38BDF8',
  Z: '#7DD3FC',
  f: '#E0F2FE',
};

const JEWELRY_GRIDS: Record<JewelryId, string[]> = {
  nhan_dong_co: [
    '............................',
    '............................',
    '............kkkk............',
    '.........kkkaOOakkk.........',
    '........kaOOOrrmOOak........',
    '.......kOOrRRmmmrOOOk.......',
    '......kOOrRRrrmrrrOOok......',
    '......kOorRRRRrrrrroOk......',
    '.......koorrrrrrrrook.......',
    '.....kkkcOOOOOOOOOOckkk.....',
    '....kaOOooccccccccoOOoak....',
    '...kOOockkkkkkkkkkkkcOOok...',
    '..kOOokkk..........kkkoOOk..',
    '..kOockk............kkcoOk..',
    '..kOock..............kcoOk..',
    '..kOock..............kcoOk..',
    '..kOockk............kkcoOk..',
    '..kOoockk..........kkcooOk..',
    '...kOOockkkkkkkkkkkkcOOok...',
    '....kOOOockkkkkkkkcOOOok....',
    '.....kCOOOOOooOOOOOOOCk.....',
    '......kkccOOOOOOoocckk......',
    '........kkkkcccccckk........',
    '............kkkkkk..........',
    '............................',
    '............................',
    '............................',
    '............................',
  ],
  ho_lo_dong: [
    '............................',
    '.............kkk............',
    '............kyyyk...........',
    '............kGGgk...........',
    '............kbbbk...........',
    '..........kkkOOokkk.........',
    '.........kaOOOOoOOck........',
    '........kaOOooooOock........',
    '........kOOooooooock........',
    '........kOooooooocck........',
    '.........koooocccck.........',
    '.........krrrrrrrRk.........',
    '........krrrrrrrrRRk........',
    '........krmrrrrrRmRk........',
    '.......kkrooooooccmk........',
    '......kaOOOOooooockrk.......',
    '.....kaOOOoooocccckrk.......',
    '.....kOOoooooccccRkk........',
    '.....kOoooooccccck..........',
    '.....kOoooooccccck..........',
    '......kooooccccck...........',
    '.......kccocccck............',
    '........kCCCCck.............',
    '.........kkkkk..............',
    '............................',
    '............................',
    '............................',
    '............................',
  ],
  vong_tay_dong: [
    '............................',
    '............................',
    '............................',
    '........kkkkkkkkkkkk........',
    '.....kkkaOOOOOOOOOOakkk.....',
    '....kaOOyOOyOOyOOyOOyOOk....',
    '...kOOooOOOOOOOOOOOOooOOk...',
    '..kOOoccccccccccccccccoOOk..',
    '..kOockkCCCCCCCCCCCCkkcoOk..',
    '.kOOckk..............kkcOOk.',
    '.kOock................kcoOk.',
    '.kOOckk..............kkcOOk.',
    '..kOOockk..........kkcooOk..',
    '..kOOOockkkkkkkkkkkkcOOOok..',
    '..kOyyOOooccccccccoOOyyOOk..',
    '...kOOOOOOooooooooOOOOOOk...',
    '...kOOyyOOOOooooOOOOyyOOk...',
    '....kOOOOyOOOooOOOyOOOOk....',
    '.....kcoOOOOOOOOOOOOock.....',
    '......kkccooooooooocckk.....',
    '........kkkkcccccckk........',
    '............kkkkkk..........',
    '............................',
    '............................',
    '............................',
    '............................',
    '............................',
    '............................',
  ],
  ghim_hoa_cuc_dong: [
    '............................',
    '...........kk..kk...........',
    '..........kOOkkoOk..........',
    '.......kkkOaoOkOookkk.......',
    '......kaOOaoOOoOOooOok......',
    '.....kOaooOkkkkooOoOook.....',
    '...kkkaooOkYyyykkooooOkkk...',
    '..kaOOoooOkYYYYykkooooOOak..',
    '..kOaoooOkYYwwYyykkoooooOk..',
    '...koooOkkYyyyyyGkkoooOok...',
    '..kkkooOkGyGyyGGGgkkoOokkk..',
    '.kOaoooOkGGGGGGGGgkkooooOok.',
    '.kOaoooOkbGGGGGGgbkkoooOOak.',
    '..koooOkkbbGGGGbbkkkoooOok..',
    '..kkoooOkkbbbbbbkkkoooOokk..',
    '...kOOOooOkkkkkkkoooOOOk....',
    '..kaOoooOOooookoooooOook....',
    '..kOooooOoOOokOoooooooOk....',
    '...kkOoooOookkkooooOkkk.....',
    '.....koooOok..koooOk........',
    '......kOOok....kOOok........',
    '.......kkk.kssskkkk.........',
    '.........kssssssk...........',
    '........kSSkkkk.............',
    '............................',
    '............................',
    '............................',
    '............................',
  ],
  day_chuyen_vang_la: [
    '............................',
    '......kkk..........kkk......',
    '.....kYyyk........kyyyk.....',
    '.....kyGyk........kyGyk.....',
    '......kyGyk......kyGyk......',
    '.......kyGyk....kyGyk.......',
    '........kyGyk..kyGyk........',
    '.........kyGykkGyGk.........',
    '..........kGGyyGGk..........',
    '...........kkGGkk...........',
    '...........keeeeek..........',
    '..........keEEwEEek.........',
    '...........keeeeek..........',
    '............kYYk............',
    '...........kYyyyk...........',
    '..........kYYbyyyk..........',
    '.........kYYbGyyyyk.........',
    '........kYYybGGyyyyk........',
    '........kYYbGGGyyyyk........',
    '........kYybGGGyyyGk........',
    '.........kybGGyyyGk.........',
    '..........kbGGyyGk..........',
    '...........kbGGyk...........',
    '............kGGk............',
    '.............kk.............',
    '............................',
    '............................',
    '............................',
  ],
  meo_than_tai_vang: [
    '............................',
    '.....kkk..........kkk.......',
    '....kYyyk........kYyGk......',
    '...kYYpYYk......kYYpGGk.....',
    '...kYYppYYkkkkkkYYppGGk.....',
    '...kYYYYYYYYYYYYYYGGGGk.....',
    '..kYYhYYYYYYYYYYYYGGGGYk....',
    '..kYYkYYYYYYYYYYkYGGGGYk....',
    '..kYYkYYkYYYYkYYkGGGGGGk....',
    '..kYpYYYYYYYYYYYYpGGGGpk....',
    '...kYYYYYkYYkYYYYGGGGgk.....',
    '....kYYYYYYYYYYYGGGGgk......',
    '..kkkrrrrrrrrrrrrrrkkk......',
    '.kYYkrrryyywyyyrryrrk.......',
    '.kYYkrryYYyyyYYryrrrGk......',
    '.kYykrrrrrrrrrrryyGGGk......',
    '.kYykYYYYyyYYYYYYYYGGk......',
    '..kkYYYYyykYYkYYYYYYGk......',
    '...kYYYYkYYYYYYkYYYYGk......',
    '...kYYYykYYbbYYkYYGGGk......',
    '...kYYYykYbbbbYkYYGGGk......',
    '...kYYYYkYYYYYYkYYGGGk......',
    '....kYYYYYYYYYYYYGGGk.......',
    '....kYYbbYYYYYYbbGGGk.......',
    '....kbbbbGGGGGGbbbbGk.......',
    '.....kkkkkkkkkkkkkkk........',
    '............................',
    '............................',
  ],
  dong_ho_vang: [
    '............................',
    '...........kkkkkk...........',
    '..........kYYYYYYk..........',
    '.........kYYkkkkYYk.........',
    '.........kyk....kyk.........',
    '..........kkGGGGkk..........',
    '...........kYYYYk...........',
    '...........kGGGGk...........',
    '........kkkkYYYYkkkk........',
    '......kkYYYYYYYYYYYYkk......',
    '.....kYYGiiiiiiiiiiGYYk.....',
    '....kYGiissiiiiiisiiGYGk....',
    '...kYGiikiiissiiikiiiGYGk...',
    '...kYGiikiiiiiiikiiiiGYGk...',
    '..kYGiisiiikkriiksiiiGYGGk..',
    '..kYGiiiiiiikRkiiiiiiGYGGk..',
    '..kYGiiiiiiiikiiiiiiiGYGGk..',
    '..kYGiiiiiiiiiiiiiiiiGYGGk..',
    '...kYGiiisiiiiiiisiiGYGGk...',
    '...kYGiissiiiiiiissGYGGk....',
    '....kYGiiiiiiiiiiiGYGGk.....',
    '.....kYYGGGGGGGGGGYGGk......',
    '......kkGGGGGGGGGGbbkk......',
    '........kkkkbbbbkkkk........',
    '............kkkk............',
    '............................',
    '............................',
    '............................',
  ],
  vang_phi_long: [
    '............................',
    '........kkkkkkkkkkkk........',
    '......kkYYYYYYYYYYYYkk......',
    '.....kYYYYGGGGGGGGYYYYk.....',
    '....kYYGbbbbbbbbbbbbGYYk....',
    '...kYYGbbYYYYYYYYYYbbGYYk...',
    '...kYGbbYYbbbbbbYYYYbbGYk...',
    '..kYYGbYYbbGGGGbbYYrrbbGYk..',
    '..kYGbYYbbGYYYYGbYYwRrbGYk..',
    '..kYGbYYbGYYbbbbbYYrrbbGYk..',
    '..kYGbYYbGYYbbbbbbbbbbGYGk..',
    '..kYGbYYYbGGYYYYYYYYbbGYGk..',
    '..kYGbYYYYbbbGGGGGGYbGYGGk..',
    '..kYGbbYYYYbbbbbbbYYbGYGGk..',
    '..kYYGbbbYYYYYYYYYYbbGYGGk..',
    '...kYGbbGGbbbbbbbbbbGYGGk...',
    '...kYYGbbbGGGGGGGGGGYGGYk...',
    '....kYYGbbbbbbbbbbbbGGYk....',
    '.....kYYYYGGGGGGGGGGYYk.....',
    '......kkYYYYGGGGGGYYkk......',
    '........kkkkkkkkkkkk........',
    '............................',
    '............................',
    '............................',
    '............................',
    '............................',
    '............................',
    '............................',
  ],
  ho_ly_thach_anh: [
    '............................',
    '............kkkk............',
    '...........kYYYYk...........',
    '............kGGk............',
    '.....kkk....kqqk....kkk.....',
    '....kLLvk..........kvLLk....',
    '....kLllvk..kkkk..kvllLk....',
    '....kLlvvvkkVVVVkkvvvlLk....',
    '.....klVVVVVVVVVVVVVVlk.....',
    '.....kVVVLlVVVVVVlLVVVk.....',
    '....kVVVVkkVVVVVVkkVVVVk....',
    '....kVVVVVVVVwwVVVVVVVVk....',
    '.....kVVVVvvVVVVvvVVVVk.....',
    '......kVVvvVvvvvVvvVVk......',
    '..kkkk.kYYYYvvvvYYYYk.kkkk..',
    '.kLLlvk.kVVVVVVVVVVk.kvlLLk.',
    '.kLllVvk.kVVlLLlVVk.kvVllLk.',
    '..klVVVvk.kVVllVVk.kvVVVlk..',
    '..kVVvvvqk.kVVVVk.kqvvvVVk..',
    '...kqvvqqk.kVVVVk.kqqvvqk...',
    '....kqqqqkkVVVVVVkkqqqqk....',
    '.....kqqkVVVVVVVVVVkqqk.....',
    '......kkqVVVVvvVVVVqkk......',
    '.......kqqVVvvvvVVqqk.......',
    '........kqqqqqqqqqqk........',
    '.........kkkkkkkkkk.........',
    '............................',
    '............................',
  ],
  hoa_tai_thach_anh: [
    '............................',
    '.....kkkk..........kkkk.....',
    '....kYYYYk........kYYYYk....',
    '....kywyyk........kywyyk....',
    '.....kGGk..........kGGk.....',
    '.....kqqk..........kqqk.....',
    '....kvVVvk........kvVVvk....',
    '...kvLLVVvk......kvLLVVvk...',
    '..kvLllVVVvk....kvLllVVVvk..',
    '..kvLlwVVVvk....kvLlwVVVvk..',
    '..kvLllVVVvk....kvLllVVVvk..',
    '..kvVVVVvvqk....kvVVVVvvqk..',
    '...kVVVvvqk......kVVVvvqk...',
    '...kVVvvqqk......kVVvvqqk...',
    '....kVvqqk........kVvqqk....',
    '....kqqqqk........kqqqqk....',
    '.....kqqk..........kqqk.....',
    '......kk............kk......',
    '............................',
    '............................',
    '............................',
    '............................',
    '............................',
    '............................',
    '............................',
    '............................',
    '............................',
    '............................',
  ],
  tram_thach_anh: [
    '............................',
    '................kkkk..kkkk..',
    '...............kvLLVkkVLLvk.',
    '.............kkkLllVVVVllLk.',
    '............kvLVLLwwVVVVVLk.',
    '...........kvLllVVVVVvvVVk..',
    '..........kvVVVVVVvvvvqqk...',
    '..........kVVvvVkkkkqqqk....',
    '...........kqqkYYYYk........',
    '..........kYYkYGGGGk........',
    '.........kYYkGkkGGk.........',
    '........kYYkGk.kyyk.........',
    '.......kYYkGk..kiik.........',
    '......kYYkGk...kyyk.........',
    '.....kYYkGk....kGGk.........',
    '....kYYkGk.....kyyk.........',
    '...kYYkGk......kwwk.........',
    '..kYYkGk.......kYYk.........',
    '.kYYkGk.........kk..........',
    '.kGkGk......................',
    '.kkk........................',
    '............................',
    '............................',
    '............................',
    '............................',
    '............................',
    '............................',
    '............................',
  ],
  nhan_kim_cuong_victoria: [
    '............................',
    '..k.....................k...',
    '.kwk......kkkkkkk......kwk..',
    '..k.....kkfwwwwwfkk.....k...',
    '.......kffwwZZZZZffk........',
    '......kfwwZZzzzzzzZfk.......',
    '.....kfwwZzzddddzzZzfk......',
    '.....kZZZZzddDDddzZZZk......',
    '......kzzzzdDDDDdzZzk.......',
    '.......kzzzdDDDDdzzk........',
    '........kzzddDDddzk.........',
    '.....kkkkZZzdDDdzZZkkkk.....',
    '...kkYYYYYkkzzzzkkYYYYYkk...',
    '..kYYffYYkk..kk..kkYYffYYk..',
    '..kYssYYkk........kkYYssYk..',
    '..kGGGGkk..........kkGGGGk..',
    '..kGGYkk............kkYGGk..',
    '..kGGYk..............kYGGk..',
    '..kGGYkk............kkYGGk..',
    '...kGGYkk..........kkYGGk...',
    '...kYYGGkkkkkkkkkkkkGGYYk...',
    '....kYYYYYGGGGGGGGYYYYYk....',
    '.....kkGGGGGGGGGGGGGGkk.....',
    '.......kkkkbbbbbbkkkk.......',
    '...........kkkkkk...........',
    '............................',
    '............................',
    '............................',
  ],
};

export function getJewelryThumbUrl(jewelryId: JewelryId): string {
  const existing = jewelryThumbCache.get(jewelryId);
  if (existing) return existing;

  const c = createCanvas(28, 28);
  const g = new PixelBuilder(c);

  const rows = JEWELRY_GRIDS[jewelryId];
  if (rows) {
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let col = 0; col < row.length; col++) {
        const ch = row[col];
        if (ch === '.') continue;
        const hex = JEWELRY_PAL[ch];
        if (hex) g.px(col, r, hex);
      }
    }
  }

  const url = upscale3x(c);
  jewelryThumbCache.set(jewelryId, url);
  return url;
}

const scepterThumbCache = new Map<string, string>();

export function getScepterThumbUrl(level: 1 | 2 | 3): string {
  const key = `hoa_than_homa_${level}`;
  const cached = scepterThumbCache.get(key);
  if (cached) return cached;

  const size = level === 3 ? 44 : 38;
  const c = createCanvas(size, size);
  const g = new PixelBuilder(c);

  const cx = Math.floor(size / 2);
  const HOMA_PAL: Record<string, string> = {
    k: '#090709',
    s: '#18141C',
    h: '#352E3D',
    o: '#450A0A',
    d: '#991B1B',
    r: '#DC2626',
    b: '#EF4444',
    p: '#FCA5A5',
    w: '#FECDD3',
    '*': '#FFFFFF',
    e: '#0B090E',
    G: '#423321',
    g: '#8C744E',
    m: '#C8B07C',
    l: '#EAD9A8',
    c: '#FFF6DC',
  };

  // Subtle decorative pixel stars for Lv2/Lv3 (clean, zero shaft blobs!)
  if (level >= 2) {
    const starColor = '#FECDD3';
    for (const [sx, sy] of [
      [7, 7],
      [size - 7, 9],
      [6, Math.round(size * 0.56)],
      [size - 6, Math.round(size * 0.66)],
    ] as const) {
      g.px(sx - 1, sy, starColor);
      g.px(sx + 1, sy, starColor);
      g.px(sx, sy - 1, starColor);
      g.px(sx, sy + 1, starColor);
      g.px(sx, sy, '#FFFFFF');
    }
  }

  const headRows =
    level === 3
      ? [
          '........o........',
          '........w........',
          '.......obo.......',
          '.......opo.......',
          '......odrdo......',
          '......opwpo......',
          '.....odpbpdo.....',
          '.....orpbpro.....',
          '....odpbobpdo....',
          '...oborpbprobo...',
          '....odpbebpdo....',
          '...odrpbeeprdo...',
          '..odprbeeebrpdo..',
          '..odrpbewebrpdo..',
          '..odpbew*webpdo..',
          '..odrpbewebrpdo..',
          '..odprbeeebrpdo..',
          '...odrpbeeprdo...',
          '...odrpbcbprdo...',
          '....odpblbpdo....',
          '....odmGmGmdo....',
          '..GmlGddmddGlmG..',
          '.GclmGmclcGmGlcG.',
          'GcmG.GmlclmG.GmcG',
          'GgG..GmlclmG..GgG',
          'GG....GmlmG....GG',
          '......GkckG......',
          '......GlklG......',
          '......GkckG......',
          '......GlklG......',
          '.....GmlclmG.....',
          '......GmcmG......',
        ]
      : [
          '........o........',
          '........w........',
          '.......obo.......',
          '......odrdo......',
          '......opwpo......',
          '.....odpbpdo.....',
          '....odpbobpdo....',
          '...oborpbprobo...',
          '....odpbebpdo....',
          '...odrpbeeprdo...',
          '...odpbewebpdo...',
          '..odpbew*webpdo..',
          '...odpbewebpdo...',
          '...odrpbeeprdo...',
          '....odpbcbpdo....',
          '....odmGmGmdo....',
          '..GmlGddmddGlmG..',
          '.GclmGmclcGmGlcG.',
          '.GcmGGmlclmGGmcG.',
          '.GgG..GmlmG..GgG.',
          '......GkckG......',
          '......GlklG......',
          '......GkckG......',
          '.....GmlclmG.....',
          '......GmcmG......',
        ];

  const pommelRows = [
    '......GmlmG......',
    '.....GclmlcG.....',
    '......GmcmG......',
    '.......GlG.......',
    '.......GmG.......',
    '........G........',
  ];

  const startY = 2;
  const shaftRows = level === 3 ? 6 : 6;
  const drawGrid = (rows: string[], y0: number) => {
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let col = 0; col < row.length; col++) {
        const ch = row[col];
        if (ch === '.') continue;
        const colHex = HOMA_PAL[ch];
        if (colHex) g.px(cx + (col - 8), y0 + r, colHex);
      }
    }
  };

  drawGrid(headRows, startY);
  const shaftY = startY + headRows.length;
  for (let sy = 0; sy < shaftRows; sy++) {
    g.px(cx - 1, shaftY + sy, HOMA_PAL.k);
    g.px(cx, shaftY + sy, sy % 2 === 0 ? HOMA_PAL.h : HOMA_PAL.s);
    g.px(cx + 1, shaftY + sy, HOMA_PAL.k);
  }
  if (level === 3) {
    g.px(cx - 1, shaftY + 3, HOMA_PAL.m);
    g.px(cx, shaftY + 3, HOMA_PAL.b);
    g.px(cx + 1, shaftY + 3, HOMA_PAL.m);
  }
  drawGrid(pommelRows, shaftY + shaftRows);

  const url = upscale3x(c);
  scepterThumbCache.set(key, url);
  return url;
}

export function getRitaEscanorThumbUrl(level: 1 | 2 | 3): string {
  const key = `rita_escanor_lv${level}`;
  const cached = scepterThumbCache.get(key);
  if (cached) return cached;

  const size = 64;
  const c = createCanvas(size, size);
  const g = new PixelBuilder(c);

  // Diagonal heroic pose matching the reference illustration (41° clockwise, crescent up-left)
  const angle = 0.72;
  const shaftDx = Math.sin(angle);
  const shaftDy = -Math.cos(angle);
  const perpX = Math.cos(angle);
  const perpY = Math.sin(angle);
  const cx = 33;
  const cy = 33;
  const centerU = 3.5;
  const centerV = 19.5;

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const dx = px - cx;
      const dy = py - cy;
      // Mirror u with -1 so crescent faces upper-left & rear spear points lower-right
      const u = -(dx * perpX + dy * perpY) + centerU;
      const v = dx * shaftDx + dy * shaftDy + centerV;
      const col = sampleRitaEscanorPixel(u, v, false, level);
      if (col) {
        g.px(px, py, col);
      }
    }
  }

  // Tier-distinct pixel accents around Rhitta thumbnail
  if (level === 1) {
    for (const [sx, sy] of [
      [11, 13],
      [52, 52],
    ] as const) {
      g.px(sx, sy, '#FFFFFF');
      g.px(sx - 1, sy, '#FEF08A');
      g.px(sx + 1, sy, '#FEF08A');
      g.px(sx, sy - 1, '#FEF08A');
      g.px(sx, sy + 1, '#FEF08A');
    }
  } else if (level === 2) {
    for (const [sx, sy] of [
      [10, 12],
      [52, 13],
      [12, 48],
      [52, 51],
    ] as const) {
      g.px(sx, sy, '#FFFFFF');
      g.px(sx - 1, sy, '#FACC15');
      g.px(sx + 1, sy, '#FACC15');
      g.px(sx, sy - 1, '#FB923C');
      g.px(sx, sy + 1, '#FB923C');
    }
  } else {
    // Lv3 Divine Solar burst accents
    for (const [sx, sy] of [
      [10, 11],
      [53, 12],
      [11, 49],
      [53, 52],
    ] as const) {
      g.px(sx - 2, sy, '#F97316');
      g.px(sx + 2, sy, '#F97316');
      g.px(sx, sy - 2, '#F97316');
      g.px(sx, sy + 2, '#F97316');
      g.px(sx - 1, sy, '#FEF08A');
      g.px(sx + 1, sy, '#FEF08A');
      g.px(sx, sy - 1, '#FEF08A');
      g.px(sx, sy + 1, '#FEF08A');
      g.px(sx, sy, '#FFFFFF');
    }
  }

  const url = upscale3x(c);
  scepterThumbCache.set(key, url);
  return url;
}

export function getUpgradeItemThumbUrl(
  itemId: UpgradeItemId,
  level: 1 | 2 | 3
): string {
  if (itemId === 'rita_escanor_axe') {
    return getRitaEscanorThumbUrl(level);
  }
  return getScepterThumbUrl(level);
}



