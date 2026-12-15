import { CHARACTERS, COLORS, HAIR_STYLES, RAINBOW, SHIRTS, SKINS } from '../data/catalog';
import { ClayStamp, EpisodeConfig, HairStyleId, SceneItem } from '../types/studio';

export interface Strand {
  kind?: 'ball';
  pts: [number, number][];
  w: number;
  col: string;
}

export interface TimingInfo {
  D: number;
  T0: number;
  tEnd: number;
  total: number;
}

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => {
  const c = clamp(x);
  return c * c * (3 - 2 * c);
};
const backOut = (x: number) => {
  const k = clamp(x);
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);
};

export function rng(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => clamp(c + amt, 0, 255) | 0;
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

export const mainCW = (W: number, H: number) =>
  Math.min(W * 0.78, H * (W > H ? 0.68 : 0.5));

export function computeTiming(strandCount: number, speed: number): TimingInfo {
  const D = 0.55 / speed;
  const T0 = 1.3;
  const tEnd = T0 + strandCount * D + 0.7;
  const total = tEnd + 2.4;
  return { D, T0, tEnd, total };
}

/* ---------- 12 modelos de cabelo de massinha ---------- */
export function buildStrands(cfg: EpisodeConfig): Strand[] {
  const r = rng(cfg.seed * 97 + cfg.count);
  const n = cfg.count;
  const out: Strand[] = [];
  const col = (i: number) =>
    cfg.style === 'rainbow' || cfg.color < 0
      ? RAINBOW[i % RAINBOW.length]
      : COLORS[cfg.color]?.[1] || COLORS[0][1];

  const fan = (
    i: number,
    m: number,
    len0: number,
    len1: number,
    wavy: boolean
  ): Strand => {
    const a = lerp(-Math.PI * 0.96, -Math.PI * 0.04, m < 2 ? 0.5 : i / (m - 1));
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    const px = -dy;
    const py = dx;
    const len = len0 + r() * (len1 - len0);
    const rx = dx * 0.97;
    const ry = dy * 0.97;
    const pts: [number, number][] = [];
    if (wavy) {
      const ph = r() * 6;
      for (let k = 0; k <= 18; k++) {
        const t = k / 18;
        const o = 0.17 * Math.sin(t * Math.PI * 5 + ph);
        pts.push([rx + dx * len * t + px * o, ry + dy * len * t + py * o]);
      }
    } else {
      const c = (r() - 0.5) * 0.25;
      pts.push(
        [rx, ry],
        [rx + dx * len * 0.5 + px * c, ry + dy * len * 0.5 + py * c],
        [rx + dx * len, ry + dy * len]
      );
    }
    return { pts, w: wavy ? 0.15 : 0.17, col: col(i) };
  };

  if (cfg.style === 'spiky') {
    for (let i = 0; i < n; i++) out.push(fan(i, n, 0.9, 1.6, false));
  } else if (cfg.style === 'rainbow') {
    for (let i = 0; i < n; i++) out.push(fan(i, n, 1.2, 1.9, false));
  } else if (cfg.style === 'curly') {
    for (let i = 0; i < n; i++) out.push(fan(i, n, 0.8, 1.25, true));
  } else if (cfg.style === 'mohawk') {
    for (let i = 0; i < n; i++) {
      const x = lerp(-0.5, 0.5, n < 2 ? 0.5 : i / (n - 1));
      const ry = -Math.sqrt(1 - x * x) * 0.98;
      const len = 0.8 + (1 - Math.abs(x) * 1.7) * 1.1;
      const a = -Math.PI / 2 + x * 0.6;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const c = (i % 2 ? 1 : -1) * 0.12;
      out.push({
        pts: [
          [x, ry],
          [x + dx * len * 0.55 - dy * c, ry + dy * len * 0.55 + dx * c],
          [x + dx * len, ry + dy * len],
        ],
        w: 0.2,
        col: col(i),
      });
    }
  } else if (cfg.style === 'balls') {
    const n1 = Math.ceil(n * 0.6);
    const n2 = n - n1;
    for (let i = 0; i < n1; i++) {
      const a = lerp(-Math.PI * 0.94, -Math.PI * 0.06, n1 < 2 ? 0.5 : i / (n1 - 1));
      out.push({
        kind: 'ball',
        pts: [[Math.cos(a) * 1.02, Math.sin(a) * 1.02]],
        w: 0.3,
        col: col(i),
      });
    }
    for (let i = 0; i < n2; i++) {
      const a = lerp(-Math.PI * 0.86, -Math.PI * 0.14, n2 < 2 ? 0.5 : i / (n2 - 1));
      out.push({
        kind: 'ball',
        pts: [[Math.cos(a) * 1.38, Math.sin(a) * 1.38]],
        w: 0.28,
        col: col(i + 3),
      });
    }
  } else if (cfg.style === 'pigtails') {
    for (let i = 0; i < 3; i++) {
      const pts: [number, number][] = [];
      for (let k = 0; k <= 8; k++) {
        const a = lerp(-2.7, -0.44, k / 8);
        const rr = 0.98 + i * 0.12;
        pts.push([Math.cos(a) * rr, Math.sin(a) * rr + 0.04]);
      }
      out.push({ pts, w: 0.22, col: col(i) });
    }
    const m = Math.max(3, Math.floor((n - 5) / 2));
    for (let j = 0; j < m; j++) {
      for (const s of [-1, 1]) {
        const cx = s * 1.12;
        const cy = -0.15 + j * 0.27;
        const d = j % 2 ? 1 : -1;
        out.push({
          pts: [
            [cx - d * 0.2, cy - 0.1],
            [cx + d * 0.2, cy + 0.13],
          ],
          w: 0.27,
          col: j % 2 ? shade(col(j), -28) : col(j),
        });
      }
    }
    for (const s of [-1, 1]) {
      out.push({
        kind: 'ball',
        pts: [[s * 1.12, -0.15 + m * 0.27 + 0.05]],
        w: 0.22,
        col: '#ff4a4a',
      });
    }
  } else if (cfg.style === 'buns') {
    // Franjinha na frente
    for (let i = 0; i < 3; i++) {
      const pts: [number, number][] = [];
      for (let k = 0; k <= 8; k++) {
        const a = lerp(-2.65, -0.49, k / 8);
        const rr = 0.97 + i * 0.12;
        pts.push([Math.cos(a) * rr, Math.sin(a) * rr + 0.04]);
      }
      out.push({ pts, w: 0.22, col: col(i) });
    }
    // Dois coques espirais no topo esquerdo e direito
    for (const s of [-1, 1]) {
      const cx = s * 0.95;
      const cy = -1.18;
      const spiral: [number, number][] = [];
      for (let k = 0; k <= 20; k++) {
        const t = k / 20;
        const ang = t * Math.PI * 4.5;
        const rad = 0.44 * (1 - t * 0.85);
        spiral.push([cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad]);
      }
      out.push({ pts: spiral, w: 0.24, col: col(s < 0 ? 0 : 1) });
      out.push({ kind: 'ball', pts: [[cx * 0.82, cy + 0.34]], w: 0.18, col: '#ffd21f' });
    }
  } else if (cfg.style === 'afro') {
    // Camadas fofinhas em arco grande
    const rings = [
      { rad: 1.05, count: Math.max(6, Math.round(n * 0.45)), size: 0.33 },
      { rad: 1.38, count: Math.max(5, Math.round(n * 0.55)), size: 0.34 },
    ];
    let idx = 0;
    rings.forEach((ring) => {
      for (let i = 0; i < ring.count; i++) {
        const a = lerp(-Math.PI * 1.05, Math.PI * 0.05, i / Math.max(1, ring.count - 1));
        out.push({
          kind: 'ball',
          pts: [[Math.cos(a) * ring.rad, Math.sin(a) * ring.rad - 0.05]],
          w: ring.size,
          col: col(idx++),
        });
      }
    });
  } else if (cfg.style === 'springs') {
    const m = Math.max(4, Math.min(12, Math.round(n * 0.65)));
    for (let i = 0; i < m; i++) {
      const a = lerp(-Math.PI * 0.9, -Math.PI * 0.1, m < 2 ? 0.5 : i / (m - 1));
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const px = -dy;
      const py = dx;
      const len = 1.2 + (i % 2) * 0.32;
      const pts: [number, number][] = [];
      for (let k = 0; k <= 26; k++) {
        const t = k / 26;
        const coil = t * Math.PI * 8;
        const amp = 0.18;
        pts.push([
          dx * (0.98 + len * t) + px * Math.sin(coil) * amp,
          dy * (0.98 + len * t) + py * Math.sin(coil) * amp - Math.cos(coil) * 0.05,
        ]);
      }
      out.push({ pts, w: 0.13, col: col(i) });
    }
  } else if (cfg.style === 'crown') {
    const spikes = Math.max(5, Math.min(9, Math.round(n * 0.5)));
    for (let i = 0; i < spikes; i++) {
      const a = lerp(-Math.PI * 0.85, -Math.PI * 0.15, spikes < 2 ? 0.5 : i / (spikes - 1));
      const rx = Math.cos(a) * 0.98;
      const ry = Math.sin(a) * 0.98;
      const len = i === Math.floor(spikes / 2) ? 1.45 : 1.05;
      const tx = Math.cos(a) * (0.98 + len);
      const ty = Math.sin(a) * (0.98 + len);
      out.push({
        pts: [
          [rx, ry],
          [tx, ty],
        ],
        w: 0.24,
        col: '#ffd21f',
      });
      out.push({
        kind: 'ball',
        pts: [[tx, ty]],
        w: 0.22,
        col: RAINBOW[i % RAINBOW.length],
      });
    }
  } else if (cfg.style === 'tentacles') {
    const m = Math.max(6, Math.min(12, Math.round(n * 0.7)));
    for (let i = 0; i < m; i++) {
      const a = lerp(-Math.PI * 1.1, Math.PI * 0.1, m < 2 ? 0.5 : i / (m - 1));
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const px = -dy;
      const py = dx;
      const len = 1.45 + (i % 2) * 0.25;
      const pts: [number, number][] = [];
      for (let k = 0; k <= 18; k++) {
        const t = k / 18;
        const curl = Math.sin(t * Math.PI * 2.5 + i) * 0.26 * t;
        pts.push([dx * (0.98 + len * t) + px * curl, dy * (0.98 + len * t) + py * curl]);
      }
      out.push({ pts, w: 0.2, col: col(i) });
      const tip = pts[pts.length - 1];
      out.push({ kind: 'ball', pts: [[tip[0], tip[1]]], w: 0.14, col: shade(col(i), 36) });
    }
  } else if (cfg.style === 'icecream') {
    const layers = [
      { y: -0.95, w: 1.05, c: 0 },
      { y: -1.25, w: 0.85, c: 1 },
      { y: -1.55, w: 0.62, c: 2 },
      { y: -1.82, w: 0.36, c: 3 },
    ];
    layers.forEach((lay, idx) => {
      const pts: [number, number][] = [];
      for (let k = 0; k <= 12; k++) {
        const t = k / 12;
        const x = lerp(-lay.w, lay.w, t);
        const y = lay.y + Math.sin(t * Math.PI) * -0.14;
        pts.push([x, y]);
      }
      out.push({ pts, w: 0.34, col: col(idx) });
    });
    out.push({ kind: 'ball', pts: [[0, -2.14]], w: 0.24, col: '#ff3b5c' });
  } else if (cfg.style === 'fire') {
    const m = Math.max(5, Math.min(11, Math.round(n * 0.6)));
    for (let i = 0; i < m; i++) {
      const a = lerp(-Math.PI * 0.88, -Math.PI * 0.12, m < 2 ? 0.5 : i / (m - 1));
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const px = -dy;
      const py = dx;
      const len = 1.15 + (1 - Math.abs(i / (m - 1) - 0.5) * 1.6) * 0.85;
      const pts: [number, number][] = [];
      for (let k = 0; k <= 14; k++) {
        const t = k / 14;
        const flick = Math.sin(t * Math.PI * 3 + i) * 0.22 * (1 - t * 0.3);
        pts.push([dx * (0.95 + len * t) + px * flick, dy * (0.95 + len * t) + py * flick]);
      }
      const fireCol =
        cfg.color < 0 || cfg.style === 'fire' && cfg.color === 0
          ? ['#ff4a4a', '#ff8a1f', '#ffd21f'][i % 3]
          : col(i);
      out.push({ pts, w: 0.22, col: fireCol });
    }
  } else if (cfg.style === 'mermaid') {
    // Franja em arco
    for (let i = 0; i < 3; i++) {
      const pts: [number, number][] = [];
      for (let k = 0; k <= 8; k++) {
        const a = lerp(-2.7, -0.44, k / 8);
        const rr = 0.98 + i * 0.12;
        pts.push([Math.cos(a) * rr, Math.sin(a) * rr + 0.04]);
      }
      out.push({ pts, w: 0.22, col: col(i) });
    }
    // Ondas longas dos dois lados
    const rows = Math.max(2, Math.min(4, Math.floor(n / 4)));
    for (let j = 0; j < rows; j++) {
      for (const s of [-1, 1]) {
        const pts: [number, number][] = [];
        const baseX = s * (1.06 + j * 0.18);
        for (let k = 0; k <= 14; k++) {
          const t = k / 14;
          pts.push([
            baseX + s * Math.sin(t * Math.PI * 3 + j) * 0.14,
            -0.35 + t * 1.65,
          ]);
        }
        out.push({ pts, w: 0.22, col: col(j) });
      }
    }
    out.push({ kind: 'ball', pts: [[-1.12, 0.35]], w: 0.16, col: '#fef08a' });
    out.push({ kind: 'ball', pts: [[1.12, 0.35]], w: 0.16, col: '#fef08a' });
  } else if (cfg.style === 'cactus') {
    const cactusCol = cfg.color === 0 ? '#5ccf4a' : col(0);
    // Tronco central
    out.push({
      pts: [
        [0, -0.95],
        [0, -2.15],
      ],
      w: 0.44,
      col: cactusCol,
    });
    // Bracinhos esquerdo e direito
    out.push({
      pts: [
        [0, -1.35],
        [-0.75, -1.35],
        [-0.75, -1.85],
      ],
      w: 0.3,
      col: cactusCol,
    });
    out.push({
      pts: [
        [0, -1.5],
        [0.75, -1.5],
        [0.75, -1.95],
      ],
      w: 0.3,
      col: cactusCol,
    });
    // Florzinhas coloridas nas pontas
    out.push({ kind: 'ball', pts: [[0, -2.3]], w: 0.22, col: '#ff6fae' });
    out.push({ kind: 'ball', pts: [[-0.75, -1.98]], w: 0.17, col: '#ffd21f' });
    out.push({ kind: 'ball', pts: [[0.75, -2.08]], w: 0.17, col: '#ff4a4a' });
  } else if (cfg.style === 'heart') {
    for (const s of [-1, 1]) {
      const pts: [number, number][] = [];
      for (let k = 0; k <= 16; k++) {
        const t = k / 16;
        const ang = lerp(Math.PI * 0.5, -Math.PI * 0.75, t);
        const hx = s * (0.55 + Math.cos(ang) * 0.52);
        const hy = -1.35 - Math.sin(ang) * 0.52;
        pts.push([hx, hy]);
      }
      pts.push([0, -0.95]);
      out.push({ pts, w: 0.28, col: cfg.color === 0 ? '#ff4a6e' : col(s < 0 ? 0 : 1) });
    }
    out.push({ kind: 'ball', pts: [[0, -1.45]], w: 0.22, col: '#ffd21f' });
  } else if (cfg.style === 'braid_crown') {
    const segs = Math.max(8, Math.min(14, n));
    for (let i = 0; i < segs; i++) {
      const a = lerp(-Math.PI * 0.96, -Math.PI * 0.04, i / (segs - 1));
      const rr = 1.06 + (i % 2) * 0.08;
      out.push({
        kind: 'ball',
        pts: [[Math.cos(a) * rr, Math.sin(a) * rr]],
        w: 0.25,
        col: i % 2 === 0 ? col(i) : shade(col(i), -24),
      });
    }
  } else if (cfg.style === 'donut') {
    for (const s of [-1, 1]) {
      const cx = s * 0.92;
      const cy = -1.16;
      const ring: [number, number][] = [];
      for (let k = 0; k <= 18; k++) {
        const a = (k / 18) * Math.PI * 2;
        ring.push([cx + Math.cos(a) * 0.36, cy + Math.sin(a) * 0.36]);
      }
      out.push({ pts: ring, w: 0.3, col: col(s < 0 ? 0 : 1) });
      // Granulados coloridos
      out.push({ kind: 'ball', pts: [[cx - 0.18, cy - 0.28]], w: 0.09, col: '#ffd21f' });
      out.push({ kind: 'ball', pts: [[cx + 0.22, cy - 0.22]], w: 0.09, col: '#3aa7ff' });
      out.push({ kind: 'ball', pts: [[cx, cy + 0.32]], w: 0.09, col: '#ff6fae' });
    }
  } else if (cfg.style === 'pineapple') {
    const bodyCol = cfg.color === 0 ? '#ffd21f' : col(0);
    // Corpo dourado do abacaxi
    const layers = [
      { y: -0.96, w: 0.88 },
      { y: -1.24, w: 0.72 },
      { y: -1.5, w: 0.52 },
    ];
    layers.forEach((lay, idx) => {
      const pts: [number, number][] = [];
      for (let k = 0; k <= 10; k++) {
        const t = k / 10;
        pts.push([lerp(-lay.w, lay.w, t), lay.y - Math.sin(t * Math.PI) * 0.1]);
      }
      out.push({ pts, w: 0.34, col: idx % 2 === 0 ? bodyCol : shade(bodyCol, -18) });
    });
    // Folhas verdes no topo
    const leaves = [-0.55, -0.25, 0, 0.25, 0.55];
    leaves.forEach((lx, i) => {
      const len = i === 2 ? 0.85 : 0.65;
      out.push({
        pts: [
          [lx * 0.35, -1.62],
          [lx * 0.9, -1.62 - len * 0.55],
          [lx * 1.25, -1.62 - len],
        ],
        w: 0.22,
        col: i % 2 === 0 ? '#5ccf4a' : '#2f9e44',
      });
    });
  } else if (cfg.style === 'tornado') {
    const loops = Math.max(5, Math.min(8, Math.round(n * 0.48)));
    for (let i = 0; i < loops; i++) {
      const t = i / (loops - 1);
      const y = lerp(-0.92, -2.18, t);
      const halfW = lerp(1.05, 0.25, t);
      const shift = Math.sin(i * 1.6) * 0.14;
      const pts: [number, number][] = [];
      for (let k = 0; k <= 12; k++) {
        const u = k / 12;
        pts.push([
          shift + lerp(-halfW, halfW, u),
          y + Math.sin(u * Math.PI) * -0.14,
        ]);
      }
      out.push({
        pts,
        w: lerp(0.28, 0.16, t),
        col: i % 2 === 0 ? col(i) : shade(col(i), 28),
      });
    }
    out.push({ kind: 'ball', pts: [[0, -2.35]], w: 0.16, col: '#ffd21f' });
  } else if (cfg.style === 'butterfly') {
    const c1 = cfg.color < 0 ? '#ff6fae' : col(0);
    const c2 = cfg.color < 0 ? '#3aa7ff' : shade(c1, 35);
    // Asas superiores e inferiores esquerda e direita
    for (const s of [-1, 1]) {
      out.push({
        pts: [
          [s * 0.12, -1.05],
          [s * 0.85, -1.95],
          [s * 1.38, -1.45],
          [s * 0.85, -0.95],
          [s * 0.14, -1.0],
        ],
        w: 0.28,
        col: c1,
      });
      out.push({
        kind: 'ball',
        pts: [[s * 0.92, -1.46]],
        w: 0.22,
        col: c2,
      });
      // Anteninhas da borboleta
      out.push({
        pts: [
          [s * 0.08, -1.05],
          [s * 0.28, -1.65],
        ],
        w: 0.11,
        col: '#222222',
      });
      out.push({
        kind: 'ball',
        pts: [[s * 0.3, -1.7]],
        w: 0.13,
        col: '#ffd21f',
      });
    }
  } else if (cfg.style === 'bob') {
    // Laterais arredondadas do corte tigelinha
    for (const s of [-1, 1]) {
      const pts: [number, number][] = [];
      for (let k = 0; k <= 12; k++) {
        const t = k / 12;
        const a = lerp(-Math.PI * 0.5, s > 0 ? 0.18 : -Math.PI - 0.18, t);
        pts.push([Math.cos(a) * 1.14, Math.sin(a) * 1.1]);
      }
      out.push({ pts, w: 0.34, col: col(0) });
    }
    // Franjinha reta em arco no topo
    const bangs = Math.max(5, Math.min(9, Math.round(n * 0.5)));
    for (let i = 0; i < bangs; i++) {
      const x = lerp(-0.78, 0.78, i / Math.max(1, bangs - 1));
      out.push({
        pts: [
          [x * 0.9, -1.05],
          [x, -0.58 - (i % 2) * 0.06],
        ],
        w: 0.25,
        col: col(i),
      });
    }
  } else if (cfg.style === 'pompadour') {
    // Base lateral estilosa
    for (const s of [-1, 1]) {
      out.push({
        pts: [
          [s * 0.95, -0.35],
          [s * 0.88, -0.95],
          [0, -1.15],
        ],
        w: 0.28,
        col: shade(col(0), -20),
      });
    }
    // Topetão gigante curvado
    const layers = [0, 1, 2];
    layers.forEach((lay) => {
      const pts: [number, number][] = [];
      for (let k = 0; k <= 14; k++) {
        const t = k / 14;
        const x = lerp(-0.85, 0.95, t);
        const y =
          -1.08 -
          Math.sin(t * Math.PI) * (0.68 + lay * 0.18) +
          (t > 0.7 ? (t - 0.7) * 0.65 : 0);
        pts.push([x, y]);
      }
      out.push({ pts, w: 0.34, col: col(lay) });
    });
  } else if (cfg.style === 'galaxy') {
    // Anel planetário inclinado ao redor do topo da cabeça
    const ringPts: [number, number][] = [];
    for (let k = 0; k <= 20; k++) {
      const t = k / 20;
      const a = lerp(Math.PI * 1.15, Math.PI * 1.85, t);
      ringPts.push([Math.cos(a) * 1.65, -0.95 + Math.sin(a) * 0.55]);
    }
    out.push({ pts: ringPts, w: 0.18, col: '#ffd21f' });
    // Arcos de nebulosa no topo
    const puffs = Math.max(4, Math.min(7, Math.round(n * 0.4)));
    for (let i = 0; i < puffs; i++) {
      const a = lerp(-Math.PI * 0.92, -Math.PI * 0.08, i / Math.max(1, puffs - 1));
      out.push({
        kind: 'ball',
        pts: [[Math.cos(a) * 1.15, Math.sin(a) * 1.15]],
        w: 0.27,
        col: col(i),
      });
    }
    // Planetinhas orbitando
    out.push({ kind: 'ball', pts: [[-1.38, -1.28]], w: 0.26, col: '#ff6fae' });
    out.push({ kind: 'ball', pts: [[1.35, -1.35]], w: 0.28, col: '#3aa7ff' });
    out.push({ kind: 'ball', pts: [[0, -1.85]], w: 0.32, col: '#a46bff' });
    out.push({ kind: 'ball', pts: [[-0.65, -1.75]], w: 0.16, col: '#5ccf4a' });
    out.push({ kind: 'ball', pts: [[0.72, -1.72]], w: 0.15, col: '#ffd21f' });
  }

  return out;
}

/* ---------- traço da massinha ---------- */
export function strokeStrand(
  c: CanvasRenderingContext2D,
  st: Strand,
  p: number,
  R: number,
  ox: number,
  oy: number
) {
  const P = st.pts.map((q) => [ox + q[0] * R, oy + q[1] * R]);
  if (st.kind === 'ball') {
    const rr = st.w * R * backOut(p);
    if (rr <= 0.5) return;
    const [x, y] = P[0];
    c.fillStyle = 'rgba(60,30,0,.28)';
    c.beginPath();
    c.arc(x + R * 0.05, y + R * 0.07, rr, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = st.col;
    c.beginPath();
    c.arc(x, y, rr, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.42)';
    c.beginPath();
    c.ellipse(x - rr * 0.3, y - rr * 0.35, rr * 0.35, rr * 0.22, -0.6, 0, Math.PI * 2);
    c.fill();
    return;
  }

  let tot = 0;
  const seg: number[] = [];
  for (let i = 1; i < P.length; i++) {
    const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    seg.push(d);
    tot += d;
  }
  let want = tot * clamp(p);
  const pts: number[][] = [P[0]];
  for (let i = 0; i < seg.length; i++) {
    if (want >= seg[i]) {
      pts.push(P[i + 1]);
      want -= seg[i];
    } else {
      const f = seg[i] > 0 ? want / seg[i] : 0;
      pts.push([lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]);
      break;
    }
  }
  if (pts.length < 2) return;

  const path = (dx: number, dy: number) => {
    c.beginPath();
    c.moveTo(pts[0][0] + dx, pts[0][1] + dy);
    for (let i = 1; i < pts.length - 1; i++) {
      const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2];
      c.quadraticCurveTo(pts[i][0] + dx, pts[i][1] + dy, m[0] + dx, m[1] + dy);
    }
    const l = pts[pts.length - 1];
    c.lineTo(l[0] + dx, l[1] + dy);
    c.stroke();
  };

  const w = st.w * R;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.strokeStyle = 'rgba(60,30,0,.28)';
  c.lineWidth = w;
  path(R * 0.05, R * 0.07);
  c.strokeStyle = st.col;
  c.lineWidth = w;
  path(0, 0);
  c.strokeStyle = 'rgba(255,255,255,.38)';
  c.lineWidth = w * 0.3;
  path(-w * 0.18, -w * 0.22);
}

/* ---------- 8 personagens + acessórios ---------- */
function drawAccessory(
  c: CanvasRenderingContext2D,
  cfg: EpisodeConfig,
  x: number,
  y: number,
  R: number
) {
  const ink = '#222';
  const lw = R * 0.042;
  if (cfg.accessory === 'bow') {
    const bx = x + R * 0.72;
    const by = y - R * 0.84;
    c.save();
    c.translate(bx, by);
    c.rotate(0.42);
    c.fillStyle = '#ff4d88';
    c.strokeStyle = ink;
    c.lineWidth = lw;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(s * R * 0.42, -R * 0.28, s * R * 0.44, 0);
      c.quadraticCurveTo(s * R * 0.42, R * 0.28, 0, 0);
      c.fill();
      c.stroke();
    }
    c.fillStyle = '#ffd21f';
    c.beginPath();
    c.arc(0, 0, R * 0.12, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.restore();
  } else if (cfg.accessory === 'crown') {
    c.save();
    c.translate(x, y - R * 1.02);
    c.fillStyle = '#ffd21f';
    c.strokeStyle = ink;
    c.lineWidth = lw;
    c.beginPath();
    c.moveTo(-R * 0.45, R * 0.08);
    c.lineTo(-R * 0.52, -R * 0.42);
    c.lineTo(-R * 0.2, -R * 0.16);
    c.lineTo(0, -R * 0.56);
    c.lineTo(R * 0.2, -R * 0.16);
    c.lineTo(R * 0.52, -R * 0.42);
    c.lineTo(R * 0.45, R * 0.08);
    c.closePath();
    c.fill();
    c.stroke();
    [-R * 0.25, 0, R * 0.25].forEach((gx, idx) => {
      c.fillStyle = idx === 1 ? '#ff4a4a' : '#3aa7ff';
      c.beginPath();
      c.arc(gx, -R * 0.08, R * 0.07, 0, Math.PI * 2);
      c.fill();
    });
    c.restore();
  } else if (cfg.accessory === 'party_hat') {
    c.save();
    c.translate(x - R * 0.35, y - R * 0.92);
    c.rotate(-0.28);
    c.fillStyle = '#3aa7ff';
    c.strokeStyle = ink;
    c.lineWidth = lw;
    c.beginPath();
    c.moveTo(-R * 0.36, 0);
    c.lineTo(0, -R * 0.82);
    c.lineTo(R * 0.36, 0);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#ffd21f';
    c.beginPath();
    c.arc(0, -R * 0.85, R * 0.13, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.restore();
  } else if (cfg.accessory === 'star_clip') {
    const sx = x - R * 0.72;
    const sy = y - R * 0.72;
    star(c, sx, sy, R * 0.24, -0.25, '#ffd21f');
  } else if (cfg.accessory === 'headphones') {
    c.save();
    c.strokeStyle = '#ff4a4a';
    c.lineWidth = R * 0.13;
    c.beginPath();
    c.arc(x, y, R * 1.12, Math.PI * 1.05, Math.PI * 1.95);
    c.stroke();
    for (const s of [-1, 1]) {
      c.fillStyle = '#222';
      c.strokeStyle = '#ffd21f';
      c.lineWidth = lw * 0.8;
      c.beginPath();
      c.roundRect(x + s * R * 0.96 - R * 0.14, y - R * 0.22, R * 0.28, R * 0.56, R * 0.12);
      c.fill();
      c.stroke();
    }
    c.restore();
  }
}

export function drawCharacterFace(
  c: CanvasRenderingContext2D,
  cfg: EpisodeConfig,
  x: number,
  y: number,
  R: number,
  look: { x: number; y: number },
  mood: boolean,
  isTickled: boolean
) {
  const skin = SKINS[cfg.skin] || SKINS[0];
  const shirt = SHIRTS[cfg.shirt] || SHIRTS[0];
  const ink = '#222';
  const lw = R * 0.045;
  c.lineCap = 'round';

  // Camiseta / corpo
  c.fillStyle = shirt;
  c.strokeStyle = ink;
  c.lineWidth = lw;
  c.beginPath();
  c.ellipse(x, y + R * 1.95, R * 1.25, R * 0.95, 0, Math.PI, 0);
  c.closePath();
  c.fill();
  c.stroke();

  // Detalhe da roupa por personagem
  if (cfg.character === 'robot') {
    c.fillStyle = '#e2e8f0';
    c.beginPath();
    c.roundRect(x - R * 0.45, y + R * 1.25, R * 0.9, R * 0.45, R * 0.12);
    c.fill();
    c.stroke();
    c.fillStyle = '#ffd21f';
    c.beginPath();
    c.arc(x - R * 0.2, y + R * 1.47, R * 0.08, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#5ccf4a';
    c.beginPath();
    c.arc(x + R * 0.2, y + R * 1.47, R * 0.08, 0, Math.PI * 2);
    c.fill();
  } else if (cfg.character === 'bibi') {
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.ellipse(x, y + R * 1.22, R * 0.55, R * 0.35, 0, 0, Math.PI);
    c.fill();
    c.stroke();
  } else if (cfg.character === 'superhero') {
    star(c, x, y + R * 1.48, R * 0.24, 0, '#ffd21f');
  } else if (cfg.character === 'chef') {
    // Lenço de chef branco com nozinho
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.moveTo(x - R * 0.45, y + R * 1.1);
    c.lineTo(x, y + R * 1.62);
    c.lineTo(x + R * 0.45, y + R * 1.1);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#ff4a4a';
    c.beginPath();
    c.arc(x, y + R * 1.24, R * 0.12, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  } else if (cfg.character === 'wizard') {
    star(c, x - R * 0.32, y + R * 1.45, R * 0.15, 0.2, '#ffd21f');
    star(c, x + R * 0.32, y + R * 1.45, R * 0.15, -0.2, '#ffd21f');
  } else if (cfg.character === 'detective') {
    // Gravata borboleta
    c.fillStyle = '#ff4a4a';
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(x, y + R * 1.22);
      c.lineTo(x + s * R * 0.32, y + R * 1.08);
      c.lineTo(x + s * R * 0.32, y + R * 1.36);
      c.closePath();
      c.fill();
      c.stroke();
    }
  } else if (cfg.character === 'mermaid_kid') {
    // Colar de pérolas
    [-0.36, -0.18, 0, 0.18, 0.36].forEach((px, idx) => {
      c.fillStyle = idx === 2 ? '#ffd21f' : '#ffffff';
      c.beginPath();
      c.arc(x + px * R, y + R * (1.26 + (idx === 2 ? 0.06 : 0)), R * 0.09, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    });
  }

  // Pescoço
  c.fillStyle = skin;
  c.fillRect(x - R * 0.22, y + R * 0.85, R * 0.44, R * 0.35);

  // Orelhas / características por personagem
  if (cfg.character === 'neko' || cfg.character === 'fox') {
    const isFox = cfg.character === 'fox';
    for (const s of [-1, 1]) {
      c.fillStyle = skin;
      c.strokeStyle = ink;
      c.lineWidth = lw;
      c.beginPath();
      c.moveTo(x + s * R * 0.45, y - R * 0.78);
      c.lineTo(x + s * R * (isFox ? 1.04 : 0.96), y - R * (isFox ? 1.28 : 1.18));
      c.lineTo(x + s * R * 0.95, y - R * 0.42);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = isFox ? '#fff7ed' : '#ff9ec7';
      c.beginPath();
      c.moveTo(x + s * R * 0.56, y - R * 0.74);
      c.lineTo(x + s * R * (isFox ? 0.94 : 0.87), y - R * (isFox ? 1.12 : 1.01));
      c.lineTo(x + s * R * 0.86, y - R * 0.54);
      c.closePath();
      c.fill();
    }
  } else if (cfg.character === 'panda' || cfg.character === 'bear') {
    const earCol = cfg.character === 'panda' ? '#1e293b' : skin;
    for (const s of [-1, 1]) {
      c.fillStyle = earCol;
      c.strokeStyle = ink;
      c.lineWidth = lw;
      c.beginPath();
      c.arc(x + s * R * 0.76, y - R * 0.74, R * 0.34, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      if (cfg.character === 'bear') {
        c.fillStyle = '#fde68a';
        c.beginPath();
        c.arc(x + s * R * 0.76, y - R * 0.74, R * 0.17, 0, Math.PI * 2);
        c.fill();
      }
    }
  } else if (cfg.character === 'bunny') {
    for (const s of [-1, 1]) {
      c.fillStyle = skin;
      c.strokeStyle = ink;
      c.lineWidth = lw;
      c.beginPath();
      c.ellipse(x + s * R * 0.52, y - R * 1.25, R * 0.24, R * 0.62, s * 0.16, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.fillStyle = '#ff9ec7';
      c.beginPath();
      c.ellipse(x + s * R * 0.52, y - R * 1.24, R * 0.12, R * 0.42, s * 0.16, 0, Math.PI * 2);
      c.fill();
    }
  } else if (cfg.character === 'unicorn') {
    for (const s of [-1, 1]) {
      c.fillStyle = skin;
      c.strokeStyle = ink;
      c.lineWidth = lw;
      c.beginPath();
      c.ellipse(x + s * R * 0.82, y - R * 0.65, R * 0.2, R * 0.38, s * 0.55, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
  } else if (cfg.character === 'alien') {
    for (const s of [-1, 1]) {
      c.strokeStyle = ink;
      c.lineWidth = lw;
      c.beginPath();
      c.moveTo(x + s * R * 0.85, y - R * 0.45);
      c.quadraticCurveTo(x + s * R * 1.25, y - R * 0.85, x + s * R * 1.15, y - R * 1.1);
      c.stroke();
      c.fillStyle = '#ffd21f';
      c.beginPath();
      c.arc(x + s * R * 1.15, y - R * 1.1, R * 0.16, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
  } else if (cfg.character === 'robot') {
    for (const s of [-1, 1]) {
      c.fillStyle = '#94a3b8';
      c.strokeStyle = ink;
      c.lineWidth = lw;
      c.beginPath();
      c.roundRect(x + s * R * 0.96 - R * 0.12, y - R * 0.16, R * 0.24, R * 0.44, R * 0.08);
      c.fill();
      c.stroke();
    }
  } else if (cfg.character === 'mermaid_kid') {
    for (const s of [-1, 1]) {
      c.fillStyle = '#26d0ce';
      c.strokeStyle = ink;
      c.lineWidth = lw;
      c.beginPath();
      c.ellipse(x + s * R * 1.02, y + R * 0.06, R * 0.22, R * 0.32, s * 0.35, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
  } else {
    for (const s of [-1, 1]) {
      c.fillStyle = skin;
      c.strokeStyle = ink;
      c.lineWidth = lw;
      c.beginPath();
      c.arc(x + s * R * 1.0, y + R * 0.12, R * 0.2, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
  }

  // Cabeça
  c.fillStyle = skin;
  c.strokeStyle = ink;
  c.lineWidth = lw;
  if (cfg.character === 'robot') {
    c.beginPath();
    c.roundRect(x - R * 0.96, y - R * 0.92, R * 1.92, R * 1.84, R * 0.42);
    c.fill();
    c.stroke();
  } else {
    c.beginPath();
    c.arc(x, y, R, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }

  // Visor transparente do Astro Teo
  if (cfg.character === 'astronaut') {
    c.save();
    c.strokeStyle = '#94a3b8';
    c.lineWidth = R * 0.12;
    c.beginPath();
    c.arc(x, y, R * 1.12, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.65)';
    c.lineWidth = R * 0.05;
    c.beginPath();
    c.arc(x, y, R * 0.94, Math.PI * 1.15, Math.PI * 1.55);
    c.stroke();
    c.restore();
  }

  // Máscara do Super Max
  if (cfg.character === 'superhero') {
    c.save();
    c.fillStyle = '#ff4a4a';
    c.strokeStyle = ink;
    c.lineWidth = lw * 0.8;
    c.beginPath();
    c.roundRect(x - R * 0.84, y - R * 0.24, R * 1.68, R * 0.5, R * 0.24);
    c.fill();
    c.stroke();
    c.restore();
  }

  // Manchinhas do Panda ao redor dos olhos
  if (cfg.character === 'panda') {
    c.fillStyle = '#1e293b';
    for (const s of [-1, 1]) {
      c.beginPath();
      c.ellipse(x + s * R * 0.42, y + R * 0.04, R * 0.28, R * 0.34, s * -0.25, 0, Math.PI * 2);
      c.fill();
    }
  }

  // Olhinhos elevados do Sapo Cururu
  if (cfg.character === 'frog') {
    for (const s of [-1, 1]) {
      c.fillStyle = skin;
      c.strokeStyle = ink;
      c.lineWidth = lw;
      c.beginPath();
      c.arc(x + s * R * 0.5, y - R * 0.72, R * 0.32, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
  }

  // Chifre de Unicórnio na testa
  if (cfg.character === 'unicorn') {
    c.fillStyle = '#ffd21f';
    c.strokeStyle = ink;
    c.lineWidth = lw * 0.9;
    c.beginPath();
    c.moveTo(x - R * 0.16, y - R * 0.72);
    c.lineTo(x, y - R * 1.38);
    c.lineTo(x + R * 0.16, y - R * 0.72);
    c.closePath();
    c.fill();
    c.stroke();
  }

  // Bochechas brancas da Raposa Luli / focinho do Urso Mel
  if (cfg.character === 'fox') {
    c.fillStyle = '#fff7ed';
    for (const s of [-1, 1]) {
      c.beginPath();
      c.ellipse(x + s * R * 0.56, y + R * 0.45, R * 0.36, R * 0.26, s * -0.25, 0, Math.PI * 2);
      c.fill();
    }
  } else if (cfg.character === 'bear') {
    c.fillStyle = '#fef3c7';
    c.beginPath();
    c.ellipse(x, y + R * 0.48, R * 0.42, R * 0.32, 0, 0, Math.PI * 2);
    c.fill();
  }

  // Bochechas rosadas
  c.fillStyle =
    cfg.character === 'mila' || cfg.character === 'bibi' || cfg.character === 'mermaid_kid'
      ? 'rgba(255,90,120,.45)'
      : 'rgba(255,90,110,.32)';
  for (const s of [-1, 1]) {
    c.beginPath();
    c.arc(x + s * R * 0.62, y + R * 0.42, R * 0.15, 0, Math.PI * 2);
    c.fill();
  }

  // Sardas do Léo ou escamas do Dino ou sobrancelhas do Mago Merlin
  if (cfg.character === 'leo') {
    c.fillStyle = '#b45309';
    for (const s of [-1, 1]) {
      [-0.08, 0, 0.08].forEach((dx, idx) => {
        c.beginPath();
        c.arc(x + s * R * (0.56 + dx), y + R * (0.34 + (idx % 2) * 0.05), R * 0.025, 0, Math.PI * 2);
        c.fill();
      });
    }
  } else if (cfg.character === 'dino') {
    c.fillStyle = '#2f9e44';
    for (const s of [-1, 1]) {
      c.beginPath();
      c.arc(x + s * R * 0.74, y - R * 0.12, R * 0.08, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.arc(x + s * R * 0.66, y - R * 0.3, R * 0.055, 0, Math.PI * 2);
      c.fill();
    }
  } else if (cfg.character === 'wizard') {
    c.strokeStyle = '#ffffff';
    c.lineWidth = lw * 1.4;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(x + s * R * 0.2, y - R * 0.28);
      c.quadraticCurveTo(x + s * R * 0.44, y - R * 0.45, x + s * R * 0.68, y - R * 0.26);
      c.stroke();
    }
  }

  // Olhos (se estiver fazendo cócegas, olhinhos fechados rindo ^ ^)
  const er = cfg.glasses ? R * 0.32 : R * 0.22;
  if (isTickled) {
    c.strokeStyle = ink;
    c.lineWidth = lw * 1.1;
    for (const s of [-1, 1]) {
      const ex = x + s * R * 0.42;
      const ey = y + R * 0.06;
      c.beginPath();
      c.arc(ex, ey, R * 0.18, Math.PI * 1.1, Math.PI * 1.9);
      c.stroke();
    }
  } else {
    for (const s of [-1, 1]) {
      const ex = x + s * R * 0.42;
      const ey = y + R * 0.02;
      c.fillStyle = cfg.character === 'robot' ? '#0f172a' : '#fff';
      c.strokeStyle = ink;
      c.lineWidth = cfg.glasses ? R * 0.065 : lw * 0.8;
      c.beginPath();
      c.arc(ex, ey, er, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      let dx = look.x - ex;
      let dy = look.y - ey;
      const d = Math.hypot(dx, dy) || 1;
      const m = er * 0.42;
      dx = (dx / d) * Math.min(m, d);
      dy = (dy / d) * Math.min(m, d);

      c.fillStyle = cfg.character === 'robot' ? '#38bdf8' : ink;
      c.beginPath();
      c.arc(ex + dx, ey + dy, R * 0.1, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(ex + dx - R * 0.03, ey + dy - R * 0.035, R * 0.032, 0, Math.PI * 2);
      c.fill();

      // Cílios para Mila/Uni/Sereia/Raposa
      if (
        cfg.character === 'mila' ||
        cfg.character === 'unicorn' ||
        cfg.character === 'mermaid_kid' ||
        cfg.character === 'fox'
      ) {
        c.strokeStyle = ink;
        c.lineWidth = lw * 0.65;
        c.beginPath();
        c.moveTo(ex + s * er * 0.85, ey - er * 0.45);
        c.lineTo(ex + s * er * 1.15, ey - er * 0.65);
        c.stroke();
      }
    }
  }

  if (cfg.glasses) {
    c.strokeStyle = ink;
    c.lineWidth = R * 0.06;
    c.beginPath();
    c.moveTo(x - R * 0.1, y + R * 0.02);
    c.lineTo(x + R * 0.1, y + R * 0.02);
    c.stroke();
  } else if (cfg.character === 'detective') {
    // Monóculo dourado do Detetive Bento
    c.save();
    c.strokeStyle = '#ffd21f';
    c.lineWidth = R * 0.055;
    c.beginPath();
    c.arc(x + R * 0.42, y + R * 0.02, R * 0.3, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.moveTo(x + R * 0.72, y + R * 0.08);
    c.quadraticCurveTo(x + R * 0.82, y + R * 0.55, x + R * 0.64, y + R * 0.9);
    c.stroke();
    c.restore();
  }

  // Tapa-olho divertido do Pirata Pipo
  if (cfg.character === 'pirate') {
    c.save();
    c.strokeStyle = '#1e293b';
    c.lineWidth = R * 0.07;
    c.beginPath();
    c.moveTo(x - R * 0.95, y - R * 0.35);
    c.lineTo(x + R * 0.85, y + R * 0.25);
    c.stroke();
    c.fillStyle = '#0f172a';
    c.beginPath();
    c.arc(x - R * 0.42, y + R * 0.02, R * 0.27, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.restore();
  }

  // Bigodinhos do Neko ou da Raposa
  if (cfg.character === 'neko' || cfg.character === 'fox') {
    c.strokeStyle = ink;
    c.lineWidth = lw * 0.6;
    for (const s of [-1, 1]) {
      [-0.08, 0.08].forEach((dy) => {
        c.beginPath();
        c.moveTo(x + s * R * 0.45, y + R * (0.34 + dy));
        c.lineTo(x + s * R * 0.88, y + R * (0.3 + dy * 1.6));
        c.stroke();
      });
    }
  }

  // Barba de massinha (atrás da boca para o sorriso aparecer)
  const facialCol =
    cfg.color < 0
      ? RAINBOW[(cfg.seed + 2) % RAINBOW.length]
      : COLORS[cfg.color]?.[1] || '#9a6236';
  if (cfg.facialHair === 'beard' || cfg.facialHair === 'beard_mustache') {
    c.save();
    // Sombra suave da barba
    c.fillStyle = 'rgba(40,20,0,0.22)';
    c.beginPath();
    c.arc(x + R * 0.03, y + R * 0.54, R * 0.68, 0.05 * Math.PI, 0.95 * Math.PI);
    c.fill();

    // Puffs fofinhos de barba de massinha cobrindo queixo e mandíbula
    const beardPuffs: [number, number, number][] = [
      [-0.72, 0.42, 0.25],
      [-0.54, 0.68, 0.27],
      [-0.28, 0.86, 0.29],
      [0, 0.94, 0.31],
      [0.28, 0.86, 0.29],
      [0.54, 0.68, 0.27],
      [0.72, 0.42, 0.25],
    ];
    c.strokeStyle = ink;
    c.lineWidth = lw * 0.9;
    c.fillStyle = facialCol;
    beardPuffs.forEach(([px, py, pr]) => {
      c.beginPath();
      c.arc(x + px * R, y + py * R, pr * R, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    });
    // Centro preenchido sem borda interna
    c.beginPath();
    c.ellipse(x, y + R * 0.68, R * 0.62, R * 0.42, 0, 0, Math.PI);
    c.fill();
    // Brilho de massinha
    c.fillStyle = 'rgba(255,255,255,0.28)';
    c.beginPath();
    c.ellipse(x - R * 0.18, y + R * 0.92, R * 0.18, R * 0.07, -0.2, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  // Nariz
  c.fillStyle =
    cfg.character === 'neko'
      ? '#ff6fae'
      : cfg.character === 'fox' || cfg.character === 'bear'
      ? '#1e293b'
      : '#e9967a';
  c.lineWidth = lw * 0.7;
  c.strokeStyle = ink;
  c.beginPath();
  c.arc(x, y + R * 0.34, cfg.character === 'bear' ? R * 0.11 : R * 0.085, 0, Math.PI * 2);
  c.fill();
  c.stroke();

  // Boca
  c.lineWidth = lw;
  c.strokeStyle = ink;
  if (mood || isTickled) {
    c.fillStyle = '#7a1f2b';
    c.beginPath();
    c.arc(x, y + R * 0.5, R * 0.31, 0, Math.PI);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#ff7a8a';
    c.beginPath();
    c.ellipse(x, y + R * 0.72, R * 0.15, R * 0.08, 0, 0, Math.PI * 2);
    c.fill();
  } else {
    c.beginPath();
    c.arc(x, y + R * 0.42, R * 0.28, Math.PI * 0.2, Math.PI * 0.8);
    c.stroke();
  }

  // Bigode de massinha (enroladinho acima da boca!)
  if (cfg.facialHair === 'mustache' || cfg.facialHair === 'beard_mustache') {
    c.save();
    const mustCol = cfg.facialHair === 'beard_mustache' ? shade(facialCol, -24) : facialCol;
    c.fillStyle = mustCol;
    c.strokeStyle = ink;
    c.lineWidth = lw * 0.85;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(x, y + R * 0.42);
      c.bezierCurveTo(
        x + s * R * 0.18,
        y + R * 0.32,
        x + s * R * 0.45,
        y + R * 0.54,
        x + s * R * 0.58,
        y + R * 0.36
      );
      c.bezierCurveTo(
        x + s * R * 0.62,
        y + R * 0.58,
        x + s * R * 0.24,
        y + R * 0.62,
        x,
        y + R * 0.48
      );
      c.closePath();
      c.fill();
      c.stroke();

      // Brilho de massinha no bigode
      c.fillStyle = 'rgba(255,255,255,0.35)';
      c.beginPath();
      c.ellipse(x + s * R * 0.24, y + R * 0.44, R * 0.11, R * 0.035, s * 0.15, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = mustCol;
    }
    c.restore();
  }

  // Acessório extra
  drawAccessory(c, cfg, x, y, R);
}

const EXIT: [number, number] = [4.6, 2.2];
const tipOf = (s: Strand) => s.pts[s.pts.length - 1];

function handPos(t: number, sts: Strand[], T0: number, d: number) {
  const n = sts.length;
  if (!n) return { x: EXIT[0], y: EXIT[1], g: 0 };
  const r0 = sts[0].pts[0];
  if (t < T0 - 0.45) return { x: EXIT[0], y: EXIT[1], g: 0 };
  if (t < T0) {
    const u = ease((t - T0 + 0.45) / 0.45);
    return { x: lerp(EXIT[0], r0[0], u), y: lerp(EXIT[1], r0[1], u), g: 0 };
  }
  if (t >= T0 + n * d) {
    const l = tipOf(sts[n - 1]);
    const u = ease((t - T0 - n * d) / 0.7);
    return { x: lerp(l[0], EXIT[0], u), y: lerp(l[1], EXIT[1], u), g: 0 };
  }
  const i = Math.min(n - 1, Math.floor((t - T0) / d));
  const u = (t - T0) / d - i;
  const s = sts[i];
  const a = s.pts[0];
  const b = tipOf(s);
  if (u < 0.2) {
    const pv = i > 0 ? tipOf(sts[i - 1]) : a;
    const k = ease(u / 0.2);
    return { x: lerp(pv[0], a[0], k), y: lerp(pv[1], a[1], k), g: 0 };
  }
  const k = ease(clamp((u - 0.2) / 0.6));
  return { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), g: u < 0.8 ? 1 : 0 };
}

function drawHand(
  c: CanvasRenderingContext2D,
  cfg: EpisodeConfig,
  x: number,
  y: number,
  R: number,
  g: number
) {
  const u = R * 0.38;
  const skin = SKINS[cfg.skin] || SKINS[0];
  const edge = shade(skin, -38);
  c.save();
  c.translate(x, y);
  c.rotate(0.3 + (g ? Math.sin(performance.now() / 90) * 0.03 : 0));
  const cap = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    w: number,
    fill: string
  ) => {
    c.lineCap = 'round';
    c.strokeStyle = edge;
    c.lineWidth = w + u * 0.1;
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.stroke();
    c.strokeStyle = fill;
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.stroke();
  };
  c.globalAlpha = 0.25;
  cap(5.2 * u + 0.15 * u, 0.25 * u, 2.2 * u, 0.25 * u, 2.2 * u, '#000');
  cap(2.4 * u, 0.4 * u, 0.3 * u, 0.2 * u, 0.6 * u, '#000');
  c.globalAlpha = 1;
  cap(8 * u, 0, 3.3 * u, 0, 1.7 * u, '#ff8a5b');
  cap(2.2 * u, 0, 1.8 * u, 0, 2.3 * u, skin);
  cap(1.3 * u, -0.55 * u, 0.12 * u, -0.14 * u, 0.62 * u, skin);
  cap(1.5 * u, 0.55 * u, 0.15 * u, 0.14 * u, 0.56 * u, skin);
  c.restore();
}

function star(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
  col: string
) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.fillStyle = col;
  c.strokeStyle = '#2a1b00';
  c.lineWidth = r * 0.12;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  c.closePath();
  c.fill();
  c.stroke();
  c.restore();
}

export function drawCard(
  c: CanvasRenderingContext2D,
  cfg: EpisodeConfig,
  strands: Strand[],
  cw: number,
  t: number,
  T0: number,
  d: number,
  tEnd: number,
  hand: boolean,
  isTickled = false,
  stamps: ClayStamp[] = []
) {
  const ch = cw * 1.12;
  const R = cw * 0.21;
  const hx = 0;
  const hy = ch * 0.14;

  // Sombra da plaquinha
  c.fillStyle = 'rgba(20,25,40,.28)';
  c.beginPath();
  c.roundRect(-cw / 2 + cw * 0.03, -ch / 2 + cw * 0.04, cw, ch, cw * 0.04);
  c.fill();

  // Moldura azul/colorida da plaquinha
  c.fillStyle = '#2fa6c9';
  c.beginPath();
  c.roundRect(-cw / 2, -ch / 2, cw, ch, cw * 0.04);
  c.fill();

  c.fillStyle = '#fbfcfd';
  c.beginPath();
  c.roundRect(-cw / 2 + cw * 0.03, -ch / 2 + cw * 0.03, cw * 0.94, ch - cw * 0.06, cw * 0.025);
  c.fill();

  let look = { x: hx + R * 3, y: hy + R * 2 };
  let hp: { x: number; y: number; g: number } | null = null;
  if (hand) {
    hp = handPos(t, strands, T0, d);
    look = { x: hx + hp.x * R, y: hy + hp.y * R };
  }

  drawCharacterFace(c, cfg, hx, hy, R, look, (hand && t >= tEnd) || isTickled, isTickled);

  strands.forEach((st, i) => {
    const p = hand ? (t - T0 - i * d - 0.2 * d) / (0.6 * d) : 1;
    if (p > 0) strokeStrand(c, st, clamp(p), R, hx, hy);
  });

  // Carimbos extras de massinha colocados pela criança
  stamps.forEach((st) => {
    const sx = hx + st.nx * R;
    const sy = hy + st.ny * R;
    if (st.kind === 'ball') {
      const rr = st.size * R;
      c.fillStyle = 'rgba(60,30,0,.25)';
      c.beginPath();
      c.arc(sx + R * 0.04, sy + R * 0.06, rr, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = st.color;
      c.beginPath();
      c.arc(sx, sy, rr, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.45)';
      c.beginPath();
      c.ellipse(sx - rr * 0.3, sy - rr * 0.35, rr * 0.35, rr * 0.22, -0.6, 0, Math.PI * 2);
      c.fill();
    } else {
      star(c, sx, sy, st.size * R * 1.15, 0.2, st.color);
    }
  });

  if (hand && hp) {
    drawHand(c, cfg, hx + hp.x * R, hy + hp.y * R, R, hp.g);
  }
}

/* ---------- 6 cenários ilustrados ---------- */
export function buildScenarioStaticBg(
  cfg: EpisodeConfig,
  W: number,
  H: number
): HTMLCanvasElement {
  const o = document.createElement('canvas');
  o.width = W;
  o.height = H;
  const c = o.getContext('2d')!;
  const r = rng(cfg.seed * 13 + 5);

  if (cfg.scenario === 'wood') {
    const ph = H / 5;
    const tones = ['#d9a869', '#cf9d5f', '#dcae72', '#d2a264', '#d8a66a', '#cf9d5f'];
    for (let i = 0; i < 6; i++) {
      c.fillStyle = tones[i];
      c.fillRect(0, i * ph, W, ph);
      c.strokeStyle = 'rgba(90,50,10,.35)';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(0, i * ph);
      c.lineTo(W, i * ph);
      c.stroke();
      for (let k = 0; k < 24; k++) {
        const y = i * ph + r() * ph;
        c.strokeStyle = `rgba(120,70,20,${0.06 + r() * 0.1})`;
        c.lineWidth = 1 + r() * 2;
        c.beginPath();
        c.moveTo(r() * W * 0.4, y);
        c.bezierCurveTo(
          W * 0.3,
          y + r() * 8 - 4,
          W * 0.6,
          y + r() * 8 - 4,
          W * 0.6 + r() * W * 0.4,
          y
        );
        c.stroke();
      }
    }
  } else if (cfg.scenario === 'space') {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0f123b');
    g.addColorStop(0.55, '#1d1b5c');
    g.addColorStop(1, '#31256b');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    // Estrelinhas de fundo
    for (let i = 0; i < 65; i++) {
      c.fillStyle = i % 4 === 0 ? '#ffd21f' : 'rgba(255,255,255,0.82)';
      c.beginPath();
      c.arc(r() * W, r() * H, 1 + r() * 2.5, 0, Math.PI * 2);
      c.fill();
    }
    // Planeta Saturno no canto superior esquerdo
    c.save();
    c.translate(W * 0.14, H * 0.24);
    c.fillStyle = '#ff8a1f';
    c.beginPath();
    c.arc(0, 0, Math.min(W, H) * 0.08, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#ffd21f';
    c.lineWidth = Math.min(W, H) * 0.02;
    c.beginPath();
    c.ellipse(0, 0, Math.min(W, H) * 0.15, Math.min(W, H) * 0.035, -0.35, 0, Math.PI * 2);
    c.stroke();
    c.restore();
    // Lua sorridente no canto direito
    c.fillStyle = '#fef08a';
    c.beginPath();
    c.arc(W * 0.87, H * 0.22, Math.min(W, H) * 0.07, 0, Math.PI * 2);
    c.fill();
  } else if (cfg.scenario === 'ocean') {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#38bdf8');
    g.addColorStop(0.6, '#0284c7');
    g.addColorStop(1, '#075985');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    // Raios de sol
    c.fillStyle = 'rgba(255,255,255,0.08)';
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.moveTo(W * (0.15 + i * 0.22), 0);
      c.lineTo(W * (0.28 + i * 0.22), 0);
      c.lineTo(W * (0.4 + i * 0.22), H);
      c.lineTo(W * (0.12 + i * 0.22), H);
      c.closePath();
      c.fill();
    }
    // Areia no fundo
    c.fillStyle = '#f6d28b';
    c.beginPath();
    c.moveTo(0, H * 0.86);
    c.quadraticCurveTo(W * 0.3, H * 0.8, W * 0.65, H * 0.87);
    c.quadraticCurveTo(W * 0.85, H * 0.9, W, H * 0.84);
    c.lineTo(W, H);
    c.lineTo(0, H);
    c.closePath();
    c.fill();
    // Algas marinhas
    ['#22c55e', '#10b981'].forEach((col, idx) => {
      c.strokeStyle = col;
      c.lineWidth = Math.min(W, H) * 0.03;
      c.lineCap = 'round';
      const bx = idx === 0 ? W * 0.1 : W * 0.9;
      c.beginPath();
      c.moveTo(bx, H * 0.92);
      c.quadraticCurveTo(bx - 24, H * 0.72, bx + 12, H * 0.56);
      c.stroke();
    });
  } else if (cfg.scenario === 'forest') {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#7dd3fc');
    g.addColorStop(0.65, '#bae6fd');
    g.addColorStop(1, '#dcfce7');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    // Sol alegre
    c.fillStyle = '#ffd21f';
    c.beginPath();
    c.arc(W * 0.12, H * 0.18, Math.min(W, H) * 0.08, 0, Math.PI * 2);
    c.fill();
    // Colinas verdes
    c.fillStyle = '#86efac';
    c.beginPath();
    c.ellipse(W * 0.25, H * 0.95, W * 0.5, H * 0.28, 0, Math.PI, 0);
    c.fill();
    c.fillStyle = '#4ade80';
    c.beginPath();
    c.ellipse(W * 0.78, H * 0.98, W * 0.52, H * 0.3, 0, Math.PI, 0);
    c.fill();
    // Florzinhas
    [W * 0.1, W * 0.88].forEach((fx, idx) => {
      const fy = H * 0.84;
      c.fillStyle = idx === 0 ? '#ff6fae' : '#ffd21f';
      for (let a = 0; a < 5; a++) {
        const ang = (a * Math.PI * 2) / 5;
        c.beginPath();
        c.arc(fx + Math.cos(ang) * 12, fy + Math.sin(ang) * 12, 8, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(fx, fy, 6, 0, Math.PI * 2);
      c.fill();
    });
  } else if (cfg.scenario === 'party') {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#ffe4f2');
    g.addColorStop(1, '#fff7cc');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    // Bandeirinhas de festa no topo
    const flagCount = 12;
    const fw = W / flagCount;
    for (let i = 0; i < flagCount; i++) {
      c.fillStyle = RAINBOW[i % RAINBOW.length];
      c.beginPath();
      c.moveTo(i * fw, 0);
      c.lineTo((i + 1) * fw, 0);
      c.lineTo((i + 0.5) * fw, H * 0.09);
      c.closePath();
      c.fill();
    }
    // Confetes suaves
    for (let i = 0; i < 45; i++) {
      c.fillStyle = RAINBOW[i % RAINBOW.length];
      c.globalAlpha = 0.45;
      c.beginPath();
      c.arc(r() * W, r() * H, 4 + r() * 5, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
  } else if (cfg.scenario === 'rainbow_room') {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#93c5fd');
    g.addColorStop(0.6, '#e0f2fe');
    g.addColorStop(1, '#fce7f3');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    // Arco-íris gigante no fundo
    const cx = W / 2;
    const cy = H * 0.92;
    const baseR = Math.max(W, H) * 0.58;
    RAINBOW.forEach((col, i) => {
      c.strokeStyle = col;
      c.globalAlpha = 0.55;
      c.lineWidth = Math.min(W, H) * 0.036;
      c.beginPath();
      c.arc(cx, cy, baseR - i * Math.min(W, H) * 0.034, Math.PI, 0);
      c.stroke();
    });
    c.globalAlpha = 1;
  } else if (cfg.scenario === 'candy') {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#fbcfe8');
    g.addColorStop(0.65, '#fdf2f8');
    g.addColorStop(1, '#fef08a');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    // Colinas de algodão doce
    c.fillStyle = '#f9a8d4';
    c.beginPath();
    c.ellipse(W * 0.25, H * 0.96, W * 0.48, H * 0.25, 0, Math.PI, 0);
    c.fill();
    c.fillStyle = '#a5f3fc';
    c.beginPath();
    c.ellipse(W * 0.78, H * 0.98, W * 0.5, H * 0.28, 0, Math.PI, 0);
    c.fill();
    // Pirulitos gigantes nas laterais
    [
      [W * 0.11, H * 0.56, '#ff4a6e'],
      [W * 0.89, H * 0.52, '#a46bff'],
    ].forEach(([lx, ly, lcol]) => {
      const lr = Math.min(W, H) * 0.075;
      c.strokeStyle = '#ffffff';
      c.lineWidth = lr * 0.22;
      c.beginPath();
      c.moveTo(lx as number, (ly as number) + lr);
      c.lineTo(lx as number, H * 0.92);
      c.stroke();
      c.fillStyle = lcol as string;
      c.beginPath();
      c.arc(lx as number, ly as number, lr, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#ffffff';
      c.lineWidth = lr * 0.18;
      c.beginPath();
      c.arc(lx as number, ly as number, lr * 0.55, 0, Math.PI * 1.4);
      c.stroke();
    });
  } else if (cfg.scenario === 'circus') {
    const stripeCount = 10;
    const sw = W / stripeCount;
    for (let i = 0; i < stripeCount; i++) {
      c.fillStyle = i % 2 === 0 ? '#ef4444' : '#fef3c7';
      c.fillRect(i * sw, 0, sw + 1, H);
    }
    // Palco circular inferior
    c.fillStyle = '#fde047';
    c.beginPath();
    c.ellipse(W / 2, H * 0.95, W * 0.58, H * 0.2, 0, Math.PI, 0);
    c.fill();
  } else if (cfg.scenario === 'dino_park') {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#fb923c');
    g.addColorStop(0.55, '#fde047');
    g.addColorStop(1, '#86efac');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    // Vulcão simpático à esquerda
    c.fillStyle = '#78350f';
    c.beginPath();
    c.moveTo(W * 0.02, H * 0.88);
    c.lineTo(W * 0.11, H * 0.45);
    c.lineTo(W * 0.17, H * 0.45);
    c.lineTo(W * 0.26, H * 0.88);
    c.closePath();
    c.fill();
    // Chão verde pré-histórico
    c.fillStyle = '#22c55e';
    c.fillRect(0, H * 0.84, W, H * 0.16);
  } else if (cfg.scenario === 'snow') {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#38bdf8');
    g.addColorStop(0.65, '#bae6fd');
    g.addColorStop(1, '#f8fafc');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.ellipse(W * 0.28, H * 0.96, W * 0.52, H * 0.26, 0, Math.PI, 0);
    c.fill();
    c.fillStyle = '#e0f2fe';
    c.beginPath();
    c.ellipse(W * 0.78, H * 0.98, W * 0.5, H * 0.28, 0, Math.PI, 0);
    c.fill();
  }

  // Mini cartõezinhos decorativos nos cantos (no ateliê de madeira)
  const cw = mainCW(W, H) * 0.54;
  if (cfg.scenario === 'wood') {
    const cornerStyles: HairStyleId[] = ['spiky', 'curly', 'buns', 'rainbow'];
    [
      [0.08, 0.12, -0.25],
      [0.93, 0.16, 0.3],
      [0.07, 0.9, 0.22],
      [0.94, 0.88, -0.2],
    ].forEach((s, i) => {
      const miniCfg: EpisodeConfig = {
        ...cfg,
        style: cornerStyles[(i + cfg.seed) % cornerStyles.length],
        color: (i * 3 + cfg.seed) % 8,
        skin: (i + cfg.seed) % 5,
        shirt: (i * 2 + cfg.seed) % 5,
        glasses: i % 2 === 0,
        count: 10,
        seed: cfg.seed + i * 11,
      };
      c.save();
      c.translate(s[0] * W, s[1] * H);
      c.rotate(s[2]);
      drawCard(c, miniCfg, buildStrands(miniCfg), cw, 0, 0, 1, 0, false);
      c.restore();
    });
  }

  // Pote de massinha e tesourinha colorida nas bordas (assinatura do estúdio)
  const lidR = mainCW(W, H) * 0.16;
  const clay = cfg.color < 0 ? '#ff6fae' : COLORS[cfg.color]?.[1] || '#ffd21f';
  c.fillStyle = 'rgba(40,20,0,.25)';
  c.beginPath();
  c.arc(W * 0.02 + 5, H * 0.52 + 6, lidR, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#4fc22f';
  c.beginPath();
  c.arc(W * 0.02, H * 0.52, lidR, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#7be05a';
  c.beginPath();
  c.arc(W * 0.02, H * 0.52, lidR * 0.78, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = clay;
  c.beginPath();
  c.arc(W * 0.02, H * 0.52, lidR * 0.42, 0, Math.PI * 2);
  c.fill();

  return o;
}

function drawScenarioAnimatedProps(
  c: CanvasRenderingContext2D,
  cfg: EpisodeConfig,
  W: number,
  H: number,
  t: number
) {
  const s = Math.min(W, H) / 540;
  if (cfg.scenario === 'ocean') {
    for (let i = 0; i < 8; i++) {
      const bx = W * (0.08 + ((i * 0.13) % 0.85));
      const by = H - ((t * 48 * s + i * 95 * s) % (H + 40 * s));
      c.strokeStyle = 'rgba(255,255,255,0.65)';
      c.fillStyle = 'rgba(255,255,255,0.22)';
      c.lineWidth = 2 * s;
      c.beginPath();
      c.arc(bx + Math.sin(t * 2 + i) * 8 * s, by, (7 + (i % 3) * 4) * s, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
  } else if (cfg.scenario === 'space') {
    for (let i = 0; i < 6; i++) {
      const sx = W * (0.12 + i * 0.15);
      const sy = H * (0.16 + ((i * 29) % 70) / 100);
      const pulse = 0.65 + 0.35 * Math.sin(t * 3.5 + i);
      star(c, sx, sy, Math.min(W, H) * 0.022 * pulse, t * 0.6 + i, '#ffd21f');
    }
  } else if (cfg.scenario === 'party') {
    for (let i = 0; i < 4; i++) {
      const bx = W * (i < 2 ? 0.08 + i * 0.07 : 0.84 + (i - 2) * 0.08);
      const by = H * 0.72 - Math.sin(t * 1.8 + i) * 18 * s;
      c.strokeStyle = 'rgba(80,40,60,0.4)';
      c.lineWidth = 2 * s;
      c.beginPath();
      c.moveTo(bx, by + 26 * s);
      c.lineTo(bx, by + 68 * s);
      c.stroke();
      c.fillStyle = RAINBOW[(i * 2) % RAINBOW.length];
      c.beginPath();
      c.ellipse(bx, by, 20 * s, 26 * s, 0, 0, Math.PI * 2);
      c.fill();
    }
  } else if (cfg.scenario === 'forest') {
    for (let i = 0; i < 2; i++) {
      const bx = W * (i === 0 ? 0.14 : 0.86) + Math.sin(t * 1.6 + i * 2) * 18 * s;
      const by = H * 0.36 + Math.cos(t * 2.2 + i) * 14 * s;
      const flap = 0.5 + 0.5 * Math.sin(t * 10 + i);
      c.fillStyle = i === 0 ? '#ff6fae' : '#ffd21f';
      c.beginPath();
      c.ellipse(bx - 8 * s, by, (10 * flap + 3) * s, 12 * s, -0.4, 0, Math.PI * 2);
      c.ellipse(bx + 8 * s, by, (10 * flap + 3) * s, 12 * s, 0.4, 0, Math.PI * 2);
      c.fill();
    }
  } else if (cfg.scenario === 'snow') {
    for (let i = 0; i < 16; i++) {
      const fx = W * ((i * 0.067 + Math.sin(t + i) * 0.02) % 1);
      const fy = ((t * 55 * s + i * 70 * s) % (H + 20 * s)) - 10 * s;
      c.fillStyle = 'rgba(255, 255, 255, 0.85)';
      c.beginPath();
      c.arc(fx, fy, (4 + (i % 3) * 2.5) * s, 0, Math.PI * 2);
      c.fill();
    }
  } else if (cfg.scenario === 'candy') {
    for (let i = 0; i < 10; i++) {
      const cx = W * (0.06 + (i * 0.1) % 0.9);
      const cy = H * (0.2 + ((i * 0.17) % 0.65)) + Math.sin(t * 2 + i) * 10 * s;
      c.fillStyle = RAINBOW[i % RAINBOW.length];
      c.beginPath();
      c.roundRect(cx, cy, 14 * s, 6 * s, 3 * s);
      c.fill();
    }
  } else if (cfg.scenario === 'circus') {
    c.save();
    c.globalAlpha = 0.18;
    c.fillStyle = '#fef08a';
    const sway = Math.sin(t * 2) * W * 0.08;
    c.beginPath();
    c.moveTo(W * 0.15, 0);
    c.lineTo(W * 0.45 + sway, H);
    c.lineTo(W * 0.25 + sway, H);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(W * 0.85, 0);
    c.lineTo(W * 0.75 - sway, H);
    c.lineTo(W * 0.55 - sway, H);
    c.closePath();
    c.fill();
    c.restore();
  } else if (cfg.scenario === 'dino_park') {
    for (let i = 0; i < 4; i++) {
      const px = W * 0.14 + Math.sin(t * 2 + i) * 10 * s;
      const py = H * 0.43 - ((t * 36 * s + i * 40 * s) % (120 * s));
      c.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.65)' : 'rgba(255, 138, 31, 0.75)';
      c.beginPath();
      c.arc(px, py, (8 + i * 2) * s, 0, Math.PI * 2);
      c.fill();
    }
  }
}

function banner(
  c: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  maxW: number,
  fs: number,
  col: string,
  pop: number
) {
  if (!text.trim()) return;
  c.save();
  c.translate(cx, cy);
  c.scale(pop, pop);
  let f = fs;
  const font = (s: number) =>
    `800 ${s}px "Baloo 2","Trebuchet MS",system-ui,sans-serif`;
  c.font = font(f);
  while (c.measureText(text).width > maxW - f * 1.2 && f > 12) {
    f -= 2;
    c.font = font(f);
  }
  const w = c.measureText(text).width + f * 1.2;
  const h = f * 1.5;
  c.fillStyle = 'rgba(40,20,0,.3)';
  c.beginPath();
  c.roundRect(-w / 2 + 4, -h / 2 + 6, w, h, h / 2);
  c.fill();
  c.fillStyle = col;
  c.strokeStyle = '#2a1b00';
  c.lineWidth = f * 0.12;
  c.beginPath();
  c.roundRect(-w / 2, -h / 2, w, h, h / 2);
  c.fill();
  c.stroke();
  c.fillStyle = '#2a1b00';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(text, 0, f * 0.06);
  c.restore();
}

export function renderFrame(
  ctx: CanvasRenderingContext2D,
  staticBg: HTMLCanvasElement,
  cfg: EpisodeConfig,
  strands: Strand[],
  timing: TimingInfo,
  W: number,
  H: number,
  t: number,
  isTickled: boolean,
  stamps: ClayStamp[],
  sceneIndex?: number,
  sceneTotal?: number
) {
  ctx.drawImage(staticBg, 0, 0);
  drawScenarioAnimatedProps(ctx, cfg, W, H, t);

  const cw = mainCW(W, H);
  const zoom = 1 + 0.06 * clamp(t / timing.total);
  const pop = Math.max(0.001, backOut((t - 0.1) / 0.7));
  const wiggle = isTickled ? Math.sin(performance.now() / 45) * 0.04 : 0;

  ctx.save();
  ctx.translate(W / 2, H * 0.56);
  ctx.rotate(wiggle);
  ctx.scale(zoom * pop, zoom * pop);
  drawCard(
    ctx,
    cfg,
    strands,
    cw,
    t,
    timing.T0,
    timing.D,
    timing.tEnd,
    true,
    isTickled,
    stamps
  );
  ctx.restore();

  const m = Math.min(W, H);
  const bt = backOut((t - 0.25) / 0.6);
  if (bt > 0) {
    banner(
      ctx,
      cfg.title || ' ',
      W / 2,
      H * 0.09,
      W * 0.92,
      Math.round(m * 0.072),
      '#ffd21f',
      Math.max(0.001, bt)
    );
  }

  // Discreto marcador de cena quando há múltiplas cenas (até 30 cenas)
  if (sceneTotal && sceneTotal > 1 && sceneIndex !== undefined) {
    ctx.save();
    const label = `${sceneIndex + 1}/${sceneTotal}`;
    const fs = Math.max(16, Math.round(m * 0.036));
    ctx.font = `800 ${fs}px "Baloo 2","Trebuchet MS",system-ui,sans-serif`;
    const bw = ctx.measureText(label).width + fs * 1.1;
    const bh = fs * 1.45;
    const bx = W - bw - 16;
    const by = 16;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, bh / 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + bw / 2, by + bh / 2 + 1);
    ctx.restore();
  }

  if (t >= timing.tEnd) {
    const e = Math.max(0.001, backOut((t - timing.tEnd) / 0.5));
    const r = rng(cfg.seed + 3);
    banner(
      ctx,
      cfg.endText || ' ',
      W / 2,
      H * 0.91,
      W * 0.9,
      Math.round(m * 0.068),
      '#ff9ec7',
      e
    );
    for (let i = 0; i < 9; i++) {
      const a = r() * 6.28;
      const rad = cw * (0.55 + r() * 0.35);
      const sz = m * (0.03 + r() * 0.03) * (1 + 0.25 * Math.sin(t * 6 + i));
      const k = clamp((t - timing.tEnd - i * 0.08) / 0.3);
      if (k > 0) {
        star(
          ctx,
          W / 2 + Math.cos(a) * rad * 1.1,
          H * 0.56 + Math.sin(a) * rad * 0.9,
          sz * k,
          t * 1.5 + i,
          RAINBOW[i % 7]
        );
      }
    }
  }
}

/* ---------- roteiro infantil automático (1 até 30 cenas) ---------- */
export function buildNarrationScript(
  scenes: SceneItem[],
  activeStrandCount: number
): string {
  if (scenes.length <= 1) {
    const cfg = scenes[0]?.config;
    if (!cfg) return '';
    const styleInfo = HAIR_STYLES.find((s) => s.id === cfg.style) || HAIR_STYLES[0];
    const colorName =
      cfg.color < 0
        ? 'super colorida'
        : (COLORS[cfg.color]?.[0] || 'amarela').toLowerCase();
    return [
      `TÍTULO: ${cfg.title}`,
      '',
      `[Abertura] Oi, turminha! Hoje vamos criar um cabelo MALUCO de massinha ${colorName}!`,
      `[Penteado] ${styleInfo.scriptLine}`,
      `[Durante] Vamos enrolar um fio de massinha... e colar aqui! Vamos contar juntos até ${activeStrandCount}: 1, 2, 3...`,
      `[Final] ${cfg.endText} Olha só como ficou lindo o nosso penteado ${styleInfo.name.toLowerCase()}!`,
      `[Chamada] Deixa o like e conta nos comentários qual cor e cenário você quer no próximo vídeo!`,
      `[Encerramento] Tchau, tchau! Até o próximo Cabelo Maluco!`,
    ].join('\n');
  }

  const lines = [
    `ESPECIAL COM ${scenes.length} CABELOS MALUCOS DE MASSINHA!`,
    '',
    `[Abertura] Oi, turminha! Hoje preparamos uma maratona incrível com ${scenes.length} penteados super divertidos!`,
    '',
  ];

  scenes.forEach((sc, idx) => {
    const cfg = sc.config;
    const charInfo =
      CHARACTERS.find((c) => c.id === cfg.character) || CHARACTERS[0];
    const styleInfo =
      HAIR_STYLES.find((s) => s.id === cfg.style) || HAIR_STYLES[0];
    const colorName =
      cfg.color < 0
        ? 'colorida'
        : (COLORS[cfg.color]?.[0] || 'amarela').toLowerCase();
    const facialTxt =
      cfg.facialHair === 'beard_mustache'
        ? ' com barba e bigode de massinha'
        : cfg.facialHair === 'beard'
        ? ' com uma barbona de massinha'
        : cfg.facialHair === 'mustache'
        ? ' com um bigode engraçado'
        : '';
    lines.push(
      `[Cena ${idx + 1}] Agora é a vez de ${charInfo.name}! Vamos fazer o penteado ${styleInfo.name} com massinha ${colorName} (${cfg.count} fios)${facialTxt}! ${cfg.endText}`
    );
  });

  lines.push(
    '',
    `[Encerramento] Uau, quantos cabelos malucos! Qual dos ${scenes.length} foi o seu favorito? Conta nos comentários e se inscreve no canal!`
  );

  return lines.join('\n');
}
