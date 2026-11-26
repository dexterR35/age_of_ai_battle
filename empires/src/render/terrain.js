// Terrain colours: per-tile ground colour with hill shading, roads and moats.
// The 3D renderer turns these into the ground texture; the HUD uses minimap().
import { T } from '../map.js';
import { fbm } from '../util.js';

export class TerrainRenderer {
  constructor(map, seed) {
    this.m = map; this.seed = seed;
    this.colors();
  }
  colors() {
    const m = this.m, N = m.size, col = new Float32Array(N * N * 3), S = this.seed % 997;
    const base = {
      [T.DEEP]: [26, 70, 118], [T.SHALLOW]: [58, 132, 160], [T.SAND]: [214, 196, 140], [T.GRASS]: [86, 136, 56], [T.DRY]: [156, 150, 84],
      [T.FOREST]: [56, 90, 42], [T.HILL]: [116, 126, 78], [T.MOUNTAIN]: [122, 114, 104], [T.SNOW]: [232, 236, 240], [T.DIRT]: [146, 116, 78],
    };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, t = m.terrain[i], h = m.height[i];
      let [r, g, b] = base[t];
      const v = (fbm(x * 0.045, y * 0.045, S, 3) - 0.5) * 0.22;
      if (t === T.GRASS) { const w = m.moist[i] - 0.5; r += -w * 40; g += w * 18; b += -w * 6; }
      if (t === T.DEEP) { const d = Math.max(0, Math.min(1, (0.12 - h) * 6)); r -= d * 10; g -= d * 22; b -= d * 20; }
      if (t === T.HILL) { const k = (h - 0.66) * 1.6; r += k * 40; g += k * 30; b += k * 26; }
      if (t === T.MOUNTAIN) { const k = (h - 0.84) * 2; r += k * 50; g += k * 50; b += k * 50; }
      // hill shading, light from the upper-left of the screen (-x)
      const hl = x > 0 ? m.height[i - 1] : h, hr = x < N - 1 ? m.height[i + 1] : h, hu = y > 0 ? m.height[i - N] : h, hd = y < N - 1 ? m.height[i + N] : h;
      const water = t === T.DEEP || t === T.SHALLOW;
      const sh = water ? 0 : ((hl - hr) * 2.2 + (hu - hd) * 1.1);
      const f = 1 + Math.max(-0.35, Math.min(0.35, sh)) + (water ? v * 0.3 : v);
      col[i * 3] = r * f; col[i * 3 + 1] = g * f; col[i * 3 + 2] = b * f;
    }
    this.col = col;
    this.baseCol = col.slice();
  }
  // a tile changed (a road was laid, a moat dug): recompute its colour from scratch
  recolor(i) {
    const m = this.m, col = this.col, t = m.terrain[i];
    if (t === T.SHALLOW && !(this.baseCol[i * 3 + 2] > this.baseCol[i * 3] * 1.6)) { col[i * 3] = 62; col[i * 3 + 1] = 128; col[i * 3 + 2] = 150; return; }
    const r0 = this.baseCol[i * 3], g0 = this.baseCol[i * 3 + 1], b0 = this.baseCol[i * 3 + 2];
    if (m.road[i] === 1) { col[i * 3] = r0 * 0.35 + 148 * 0.65; col[i * 3 + 1] = g0 * 0.35 + 118 * 0.65; col[i * 3 + 2] = b0 * 0.35 + 80 * 0.65; }
    else if (m.road[i] === 2) { col[i * 3] = r0 * 0.2 + 152 * 0.8; col[i * 3 + 1] = g0 * 0.2 + 146 * 0.8; col[i * 3 + 2] = b0 * 0.2 + 136 * 0.8; }
    else { col[i * 3] = r0; col[i * 3 + 1] = g0; col[i * 3 + 2] = b0; }
  }
  minimap(size) {
    const m = this.m, N = m.size, W = size * 2, H = size;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'), img = c.createImageData(W, H), d = img.data;
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const X = (px / W - 0.5) * 2, Y = py / H * 2; // iso unit square
      const wx = (X + Y) / 2 * N, wy = (Y - X) / 2 * N;
      if (wx < 0 || wy < 0 || wx >= N || wy >= N) continue;
      const i = (wy | 0) * N + (wx | 0), o = (py * W + px) * 4;
      let r = this.col[i * 3], g = this.col[i * 3 + 1], b = this.col[i * 3 + 2];
      if (m.tree[i]) { r *= 0.6; g *= 0.78; b *= 0.6; }
      d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    return cv;
  }
}
