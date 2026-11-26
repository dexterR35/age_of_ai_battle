// Dominion's 3D world, built with three.js from Polyfork models (see assets.js).
// The WebGL canvas shows terrain, trees, deposits, buildings, people, ships and engines; a 2D overlay
// canvas on top carries projectiles, smoke, weather, labels and health bars.
// The camera keeps the classic isometric maths ({x, y, zoom} in iso pixels), so the HUD, minimap and
// director camera work unchanged: the y=0 ground plane maps to the screen exactly as the 2D view did.
import * as THREE from 'three';
import { AssetLibrary, sharedMaterial } from './polyfork/library.js';
import { setupRenderer, makeLights, fitShadow, terrainMaterial, waterMaterial } from './polyfork/look.js';
import { TerrainRenderer } from './terrain.js';
import { HW, HH } from './iso.js';
import * as A from './assets.js';
import { T } from '../map.js';
import { BUILDINGS, UNITS, HERO_LEVELS, TOWN_RANKS } from '../config.js';
import { clamp, hash2 } from '../util.js';
export const treeJit = (x, y, k) => (hash2(x, y, 90 + k) - 0.5) * 0.55;

// graphics presets: sharpness (device pixel ratio), particles, smoke and the day/weather layer
export const QUALITY = {
  high: { name: 'High', dpr: 2, parts: true, smoke: true, atmo: true },
  balanced: { name: 'Balanced', dpr: 1.5, parts: true, smoke: false, atmo: true },
  fast: { name: 'Fast', dpr: 1, parts: false, smoke: false, atmo: false },
};

const library = new AssetLibrary({ ids: A.allModelIds(), url: A.modelUrl, attachments: A.ATTACHMENTS });
const DEG = Math.PI / 180, PPT1 = HW * Math.SQRT2, ELEV = 30 * DEG, YAW = 45 * DEG, ZPX = Math.cos(ELEV) * PPT1; // iso px of height per world unit
const WATER_Y = -0.05, WALK_FRAMES = 6, UNIT_SCALE = 1.3;
const elevOf = h => h < 0.26 ? (h - 0.26) * 1.6 : (h - 0.26) * 3.0;
const UP = new THREE.Vector3(0, 1, 0), WHITE = new THREE.Color(1, 1, 1);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), _v = new THREE.Vector3();
const isWater = t => t === T.DEEP || t === T.SHALLOW;

class Pool {
  constructor(parent, geometry, tint, cull) { Object.assign(this, { parent, geometry, tint, cull, capacity: 0, count: 0, mesh: null }); this.grow(16); }
  grow(cap) {
    const old = this.mesh, m = new THREE.InstancedMesh(this.geometry, sharedMaterial, cap); m.frustumCulled = this.cull; m.count = 0; m.castShadow = m.receiveShadow = true;
    if (this.tint) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3);
    if (old) { m.instanceMatrix.array.set(old.instanceMatrix.array); if (this.tint) m.instanceColor.array.set(old.instanceColor.array); this.parent.remove(old); old.dispose(); }
    this.parent.add(m); this.mesh = m; this.capacity = cap;
  }
  push(matrix, color) { if (this.count >= this.capacity) this.grow(this.capacity * 2); matrix.toArray(this.mesh.instanceMatrix.array, this.count * 16); if (this.tint) (color || WHITE).toArray(this.mesh.instanceColor.array, this.count * 3); this.count++; }
  end() { const m = this.mesh; m.count = this.count; m.visible = this.count > 0; m.instanceMatrix.needsUpdate = true; if (this.tint) m.instanceColor.needsUpdate = true; if (this.cull && this.count) m.computeBoundingSphere(); }
  dispose() { this.parent.remove(this.mesh); this.mesh.dispose(); }
}
class Layer {
  constructor(scene, cull) { this.group = new THREE.Group(); scene.add(this.group); this.cull = cull; this.pools = new Map(); }
  begin() { for (const p of this.pools.values()) p.count = 0; }
  pool(key, geo, tint) { let p = this.pools.get(key); if (!p) { p = new Pool(this.group, geo, tint, this.cull); this.pools.set(key, p); } return p; }
  prefab(key, parts, matrix, team, prefix = '') { const pf = library.prefab(key, parts); if (!pf) return false; if (pf.base) this.pool(prefix + key, pf.base, false).push(matrix); if (pf.team) this.pool(prefix + key + '|t', pf.team, true).push(matrix, team); return true; }
  end() { for (const p of this.pools.values()) p.end(); }
  clear() { for (const p of this.pools.values()) p.dispose(); this.pools.clear(); }
}

// One WebGL context per canvas, reused by every Renderer (menu backdrop, battles, replays).
const contexts = new WeakMap();

export class Renderer {
  constructor(canvas, game, quality = QUALITY.high, warm = true) {
    this.quality = quality; this.cv = canvas; this.g = game;
    let ctx = contexts.get(canvas);
    if (!ctx) {
      const overlay = document.createElement('canvas'); overlay.id = 'world-overlay';
      overlay.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;display:block';
      canvas.after(overlay);
      ctx = { gl: new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }), overlay, current: null }; setupRenderer(ctx.gl);
      contexts.set(canvas, ctx);
    }
    ctx.current?.dispose(); ctx.current = this; this.ctx = ctx;
    this.gl = ctx.gl; this.overlay = ctx.overlay; this.c = this.overlay.getContext('2d');
    this.terrain = new TerrainRenderer(game.map, game.seed);
    const p0 = game.players[0].home;
    this.cam = { x: (p0.x - p0.y) * HW, y: (p0.x + p0.y) * HH, zoom: 0.8 };
    this.target = null; this.selected = null; this.hover = null;
    this.showLabels = true; this.atmosphere = true; this.parts = [];
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#0d1418');
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 4000);
    ({ hemi: this.hemi, sun: this.sun } = makeLights(this.scene));
    this.ground = new THREE.Group(); this.scene.add(this.ground);
    this.nature = new Layer(this.scene, true); this.buildings = new Layer(this.scene, false); this.units = new Layer(this.scene, false);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(.82, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: .95, depthTest: false })); this.ring.renderOrder = 10; this.ring.visible = false; this.scene.add(this.ring);
    this.raycaster = new THREE.Raycaster();
    this.loading = { loaded: library.loaded, total: library.total || A.allModelIds().length };
    this.ready = library.preload((loaded, total) => { this.loading = { loaded, total }; }).then(() => { this.natureDirty = true; this.bldT = 0; });
    this.buildGround();
    this.resize();
  }
  dispose() {
    this.disposed = true;
    this.nature.clear(); this.buildings.clear(); this.units.clear();
    for (const o of [...this.ground.children]) { this.ground.remove(o); o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }
    this.ring.geometry.dispose(); this.ring.material.dispose();
  }
  // wait for the models (the loading screen shows progress)
  async warmup(onProgress) {
    const timer = setInterval(() => onProgress?.(this.loading.total ? this.loading.loaded / this.loading.total : 0), 120);
    await this.ready; clearInterval(timer); onProgress?.(1);
  }
  setQuality(q) { this.quality = q; this.resize(); }
  resize() {
    const dpr = Math.min(this.quality?.dpr || 2, window.devicePixelRatio || 1);
    this.dpr = dpr;
    const r = this.cv.getBoundingClientRect();
    this.w = r.width; this.h = r.height;
    this.gl.setPixelRatio(dpr); this.gl.setSize(this.w, this.h, false);
    this.overlay.width = Math.round(this.w * dpr); this.overlay.height = Math.round(this.h * dpr);
  }

  // ------------------------------------------------------------ camera (classic iso maths)
  updateCamera() {
    const c = this.camera, cam = this.cam, ppt = PPT1 * cam.zoom, hw = this.w / 2 / ppt, hh = this.h / 2 / ppt;
    c.left = -hw; c.right = hw; c.top = hh; c.bottom = -hh;
    const tx = (cam.x / HW + cam.y / HH) / 2, ty = (cam.y / HH - cam.x / HW) / 2, D = 1500;
    c.position.set(tx + Math.sin(YAW) * Math.cos(ELEV) * D, Math.sin(ELEV) * D, ty + Math.cos(YAW) * Math.cos(ELEV) * D);
    c.up.set(0, 1, 0); c.lookAt(tx, 0, ty); c.near = 1; c.far = D * 2; c.updateProjectionMatrix(); c.updateMatrixWorld();
    fitShadow(this.sun, _v.set(tx, 0, ty), Math.hypot(hw, hh / Math.sin(ELEV)) * 1.05);
  }
  // world point (tile x, tile y, height in iso px above the ground) -> screen px
  toScreen(x, y, z = 0) { _v.set(x, this.heightAt(x, y) + z / ZPX, y).project(this.camera); return [(_v.x + 1) / 2 * this.w, (1 - _v.y) / 2 * this.h]; }
  // screen -> tile on the y=0 plane (exactly the 2D mapping; used for panning and zooming)
  toWorld0(sx, sy) { const c = this.cam, X = (sx - this.w / 2) / c.zoom + c.x, Y = (sy - this.h / 2) / c.zoom + c.y; return [(X / HW + Y / HH) / 2, (Y / HH - X / HW) / 2]; }
  ray(sx, sy) { this.raycaster.setFromCamera(new THREE.Vector2(sx / this.w * 2 - 1, -(sy / this.h) * 2 + 1), this.camera); return this.raycaster.ray; }
  // screen -> tile on the terrain surface
  toWorld(sx, sy) {
    const ray = this.ray(sx, sy); let y = 0, p = null;
    for (let i = 0; i < 4; i++) { const t = (y - ray.origin.y) / ray.direction.y; p = ray.origin.clone().addScaledVector(ray.direction, t); y = this.heightAt(p.x, p.z); }
    return [p.x, p.z];
  }
  focus(x, y, zoom) { this.target = { x: (x - y) * HW, y: (x + y) * HH, zoom: zoom ?? this.cam.zoom }; }
  pan(dx, dy) { this.cam.x += dx / this.cam.zoom; this.cam.y += dy / this.cam.zoom; this.target = null; this.clampCam(); }
  zoomAt(f, sx, sy) {
    const [wx, wy] = this.toWorld0(sx, sy);
    this.cam.zoom = clamp(this.cam.zoom * f, 0.07, 3);
    const [nx, ny] = this.toWorld0(sx, sy);
    this.cam.x += ((wx - wy) - (nx - ny)) * HW; this.cam.y += ((wx + wy) - (nx + ny)) * HH;
    this.target = null; this.clampCam();
  }
  clampCam() { const N = this.g.N; this.cam.x = clamp(this.cam.x, -N * HW, N * HW); this.cam.y = clamp(this.cam.y, 0, N * 2 * HH); }
  get ppt() { return PPT1 * this.cam.zoom; }

  // ------------------------------------------------------------ ground
  buildGround() {
    const m = this.g.map, N = m.size, col = this.terrain.col;
    this.elev = new Float32Array(N * N);
    for (let i = 0; i < N * N; i++) this.elev[i] = isWater(m.terrain[i]) ? Math.min(elevOf(m.height[i]), WATER_Y - 0.12) : Math.max(elevOf(m.height[i]), WATER_Y + 0.02);
    this.corners = new Float32Array((N + 1) * (N + 1));
    for (let cz = 0; cz <= N; cz++) for (let cx = 0; cx <= N; cx++) this.corner(cx, cz);
    const geo = new THREE.PlaneGeometry(N, N, N, N).rotateX(-Math.PI / 2).translate(N / 2, 0, N / 2), pos = geo.getAttribute('position');
    for (let i = 0; i < pos.count; i++) pos.setY(i, this.corners[i]);
    geo.computeVertexNormals(); this.groundGeo = geo;
    // ground texture: two texels per tile, bilinear tile colours plus fine grain (as the 2D painter did)
    const k = N <= 512 ? 2 : 1, R = N * k; this.texK = k;
    this.texData = new Uint8Array(R * R * 4);
    for (let py = 0; py < R; py++) for (let px = 0; px < R; px++) this.texel(px, py);
    this.tex = new THREE.DataTexture(this.texData, R, R); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.magFilter = THREE.LinearFilter; this.tex.minFilter = THREE.LinearMipmapLinearFilter; this.tex.generateMipmaps = true; this.tex.flipY = false; this.tex.needsUpdate = true;
    // PlaneGeometry's v runs bottom-up; flip it so texel rows follow tile y
    const uv = geo.getAttribute('uv'); for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
    { const ground = new THREE.Mesh(geo, terrainMaterial({ map: this.tex })); ground.receiveShadow = true; this.ground.add(ground); }
    this.ground.add(new THREE.Mesh(new THREE.BoxGeometry(N, 4, N).translate(N / 2, -2.65, N / 2), new THREE.MeshLambertMaterial({ color: '#23301f' })));
    const water = new THREE.Mesh(new THREE.PlaneGeometry(N, N).rotateX(-Math.PI / 2).translate(N / 2, WATER_Y, N / 2), waterMaterial('#2c6a96')); water.receiveShadow = true;
    this.ground.add(water);
    this.decor = this.makeDecor();
  }
  corner(cx, cz) {
    const N = this.g.N, m = this.g.map; let sum = 0, wet = false;
    for (const [dx, dz] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) { const x = clamp(cx + dx, 0, N - 1), z = clamp(cz + dz, 0, N - 1), i = z * N + x; sum += this.elev[i]; if (isWater(m.terrain[i])) wet = true; }
    const v = sum / 4; this.corners[cz * (N + 1) + cx] = wet ? Math.min(v, WATER_Y - 0.08) : v;
  }
  texel(px, py) {
    const N = this.g.N, k = this.texK, col = this.terrain.col, m = this.g.map, S = this.g.seed;
    const wx = (px + 0.5) / k, wy = (py + 0.5) / k;
    let fx = wx - 0.5, fy = wy - 0.5, ix = Math.floor(fx), iy = Math.floor(fy); const tx = fx - ix, ty = fy - iy;
    ix = clamp(ix, 0, N - 2); iy = clamp(iy, 0, N - 2);
    const i00 = (iy * N + ix) * 3, i10 = i00 + 3, i01 = i00 + N * 3, i11 = i01 + 3;
    const a = (1 - tx) * (1 - ty), b = tx * (1 - ty), c = (1 - tx) * ty, d = tx * ty;
    const n = (hash2(px, py, S) - 0.5) * 12, t = m.terrain[(wy | 0) * N + (wx | 0)];
    const o = (py * N * k + px) * 4, g = t === T.SAND || t === T.SNOW ? 0.9 : 1.1;
    this.texData[o] = clamp(col[i00] * a + col[i10] * b + col[i01] * c + col[i11] * d + n, 0, 255);
    this.texData[o + 1] = clamp(col[i00 + 1] * a + col[i10 + 1] * b + col[i01 + 1] * c + col[i11 + 1] * d + n * g, 0, 255);
    this.texData[o + 2] = clamp(col[i00 + 2] * a + col[i10 + 2] * b + col[i01 + 2] * c + col[i11 + 2] * d + n * 0.7, 0, 255);
    this.texData[o + 3] = 255;
  }
  // a tile changed colour (road, moat): refresh its texels, and its height if it became water
  repaint(i) {
    const N = this.g.N, x = i % N, y = (i / N) | 0, k = this.texK, m = this.g.map;
    this.terrain.recolor(i);
    for (let py = Math.max(0, (y - 1) * k); py < Math.min(N * k, (y + 2) * k); py++) for (let px = Math.max(0, (x - 1) * k); px < Math.min(N * k, (x + 2) * k); px++) this.texel(px, py);
    this.tex.needsUpdate = true;
    if (isWater(m.terrain[i]) && this.elev[i] > WATER_Y - 0.12) {
      this.elev[i] = WATER_Y - 0.15; const pos = this.groundGeo.getAttribute('position');
      for (const [cx, cz] of [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]]) { this.corner(cx, cz); pos.setY(cz * (N + 1) + cx, this.corners[cz * (N + 1) + cx]); }
      pos.needsUpdate = true; this.groundGeo.computeVertexNormals();
    }
  }
  heightAt(x, z) {
    const N = this.g.N, c = this.corners; if (!c) return 0; x = clamp(x, 0, N); z = clamp(z, 0, N);
    const x0 = Math.min(N - 1, Math.floor(x)), z0 = Math.min(N - 1, Math.floor(z)), fx = x - x0, fz = z - z0, r = N + 1;
    return (c[z0 * r + x0] * (1 - fx) + c[z0 * r + x0 + 1] * fx) * (1 - fz) + (c[(z0 + 1) * r + x0] * (1 - fx) + c[(z0 + 1) * r + x0 + 1] * fx) * fz;
  }
  makeDecor() {
    const m = this.g.map, N = m.size, S = this.g.seed, out = [], density = N >= 384 ? 0.03 : 0.05;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x, t = m.terrain[i], r = hash2(x, y, S + 7);
      if (isWater(t) || m.tree[i] || r > (t === T.MOUNTAIN ? 0.2 : density)) continue;
      const shore = isWater(m.terrain[i - 1]) || isWater(m.terrain[i + 1]) || isWater(m.terrain[i - N]) || isWater(m.terrain[i + N]);
      const cat = shore ? 'shore' : t === T.MOUNTAIN ? 'mountain' : t === T.SNOW ? 'snow' : t === T.HILL ? 'hill' : t === T.DRY || t === T.SAND ? 'dry' : 'grass';
      const list = A.DECOR[cat], idx = Math.floor(hash2(y, x, S + 13) * list.length);
      if (cat === 'dry' && idx === 1 && r > density * 0.3) continue;
      out.push({ key: `decor:${cat}:${idx}`, parts: [list[idx]], x: x + 0.2 + hash2(x + 3, y, 9) * 0.6, z: y + 0.2 + hash2(x, y + 3, 9) * 0.6, yaw: r * 400, s: 0.8 + hash2(x, y, 5) * 0.5, small: cat !== 'mountain' });
    }
    const herds = Math.round(N / 5);
    for (let k = 0; k < herds; k++) {
      const x = 2 + hash2(k, 1, S) * (N - 4), z = 2 + hash2(1, k, S) * (N - 4), i = (z | 0) * N + (x | 0);
      if (isWater(m.terrain[i]) || m.terrain[i] === T.MOUNTAIN) continue;
      const idx = Math.floor(hash2(k, k, S) * A.DECOR.wildlife.length); out.push({ key: `decor:wild:${idx}`, parts: [A.DECOR.wildlife[idx]], x, z, yaw: hash2(k, 2, 3) * 6.28, s: 1 });
    }
    return out;
  }

  // ------------------------------------------------------------ nature: trees, stumps, deposits, scenery
  rebuildNature() {
    const g = this.g, m = g.map, N = m.size, L = this.nature, chunk = Math.max(32, Math.ceil(N / 6)), ppt = this.ppt;
    const thin = ppt >= 14 ? 1 : ppt >= 7 ? 2 : ppt >= 3.5 ? 4 : 8; this.lod = thin;
    L.begin();
    const ck = (x, z) => `${Math.floor(x / chunk)},${Math.floor(z / chunk)}|`;
    const put = (key, parts, x, z, yaw, s, y) => { _m.compose(_p.set(x, y ?? this.heightAt(x, z), z), _q.setFromAxisAngle(UP, yaw), _s.setScalar(s)); L.prefab(key, parts, _m, null, ck(x, z)); };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x;
      if (m.tree[i] > 0) {
        const h = hash2(x, y, 91); if (thin > 1 && Math.floor(h * 997) % thin) continue;
        const list = A.TREES[m.treeKind[i]] || A.TREES[1], v = Math.floor(hash2(x, y, 33) * list.length);
        put(`tree:${m.treeKind[i] || 1}:${v}`, list[v], x + 0.5 + treeJit(x, y, 1), y + 0.5 + treeJit(x, y, 2), h * 6.28, (0.85 + hash2(x, y, 7) * 0.3) * Math.pow(thin, 0.35));
      } else if (m.stump?.[i] && thin < 4) put('stump', A.STUMP, x + 0.5, y + 0.5, hash2(x, y, 4) * 6.28, 1);
    }
    for (const n of g.nodes) {
      if (n.amount <= 0 || n.dead) continue;
      const v = (n.var ?? Math.floor(hash2(n.x, n.y, 3) * 9)) | 0, yaw = hash2(n.x, n.y, 8) * 6.28, x = n.x + 0.5, z = n.y + 0.5;
      if (n.res === 'lux') { const parts = A.LUX[n.good] || A.LUX.salt; put(`lux:${n.good}`, parts, x, z, yaw, 1); continue; }
      const list = n.fish ? A.NODES.fish : A.NODES[n.res]; if (!list) continue;
      const k = v % list.length, s = n.fish ? 1 : 0.7 + 0.3 * Math.sqrt(clamp(n.amount / (n.max || n.amount), 0, 1));
      put(`node:${n.fish ? 'fish' : n.res}:${k}`, list[k], x, z, yaw, s, n.fish ? WATER_Y : undefined);
    }
    if (thin < 4) for (const d of this.decor) { if (d.small && thin > 2) continue; put(d.key, d.parts, d.x, d.z, d.yaw, d.s); }
    L.end();
    this.natureVer = m.version; this.natureNodes = g.nodes.length; this.natureT = performance.now();
  }

  // ------------------------------------------------------------ buildings, sacred sites, rubble, camps
  buildingLook(b, owner) {
    const spec = A.BUILDINGS[b.type] || A.BUILDINGS.default, age = clamp((owner ? owner.age : 3) - 1, 0, 4), tier = A.tierIndex(spec, age);
    const dress = A.NO_DRESSING.has(b.type) || !b.done || b.size < 2 ? 0 : age;
    return { key: `d:${b.type}:${tier}:${dress}`, parts: dress ? [...A.tierParts(spec, age), ...A.dressing(dress, b.size * 0.5 - 0.08, b.type)] : A.tierParts(spec, age), wall: !Array.isArray(spec) && spec.wall };
  }
  wallYaw(b) {
    const m = this.g.map, N = m.size, wall = (x, y) => { if (x < 0 || y < 0 || x >= N || y >= N) return false; const e = this.g.ents.get(m.occ[y * N + x]); return e && !e.dead && BUILDINGS[e.type]?.wall; };
    return wall(b.x, b.y - 1) || wall(b.x, b.y + 1) ? (wall(b.x - 1, b.y) || wall(b.x + 1, b.y) ? 0 : Math.PI / 2) : 0;
  }
  rebuildBuildings() {
    const g = this.g, L = this.buildings, team = new THREE.Color(); L.begin();
    for (const b of g.buildings) {
      if (b.dead) continue;
      const owner = g.players[b.owner], { key, parts, wall } = this.buildingLook(b, owner), cx = b.x + b.size / 2, cz = b.y + b.size / 2, y = this.heightAt(cx, cz);
      team.set(owner ? owner.color : '#c9a540');
      const yaw = wall ? this.wallYaw(b) : YAW;
      _q.setFromAxisAngle(UP, yaw);
      if (!b.done) {
        _m.compose(_p.set(cx, y, cz), _q, _s.set(1, Math.max(0.06, b.progress), 1)); L.prefab(key, parts, _m, team);
        if (b.size > 1) { _m.compose(_p.set(cx, y, cz), _q, _s.setScalar(b.size / 3)); L.prefab('construction', A.CONSTRUCTION, _m, team); }
      } else {
        // badly damaged buildings sag a little
        const sag = b.hp < b.maxHp * 0.35 ? 0.9 : 1;
        _m.compose(_p.set(cx, y, cz), _q, _s.set(1, sag, 1)); L.prefab(key, parts, _m, team);
      }
    }
    for (const s of g.sacred) {
      _m.compose(_p.set(s.x, this.heightAt(s.x, s.y), s.y), _q.identity(), _s.setScalar(1)); L.prefab('sacred', A.SACRED, _m, null);
      if (s.owner >= 0) { team.set(g.players[s.owner].color); L.prefab('sacred:banner', [A.SACRED_BANNER], _m, team); }
    }
    const now = g.time;
    for (const f of g.fx) {
      const age = now - f.t0; if (age < 0 || age > f.life) continue;
      if (f.kind === 'rubble') { const x = f.x + f.size / 2, z = f.y + f.size / 2; _m.compose(_p.set(x, this.heightAt(x, z), z), _q.setFromAxisAngle(UP, (f.x * 7 + f.y) % 6), _s.setScalar(Math.max(0.8, f.size / 2))); L.prefab('rubble', A.RUBBLE, _m, null); }
      else if (f.kind === 'camp') {
        team.set(g.players[f.owner]?.color || '#888');
        for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, x = f.x + Math.cos(a) * 4, z = f.y + Math.sin(a) * 4; _m.compose(_p.set(x, this.heightAt(x, z), z), _q.setFromAxisAngle(UP, -a), _s.setScalar(1)); L.prefab('camp:tent', [{ m: 'canvas-ridge-tent-f0df0d', fit: 1.3 }], _m, null); }
        _m.compose(_p.set(f.x, this.heightAt(f.x, f.y), f.y), _q.identity(), _s.setScalar(1)); L.prefab('camp:fire', [{ m: 'campfire-cook-tripod-d95a1e', fit: .8 }, { m: 'faction-banner-pole-39835b', h: 1.3, x: .7, z: .7, team: true }], _m, team);
      }
    }
    L.end();
  }

  // ------------------------------------------------------------ units, ships, engines, corpses
  unitLook(u, p) {
    const def = A.UNITS[u.type] || A.UNITS.militia; if (def.static) return { static: def.static, naval: def.naval };
    let char = def.m, gear = [...(def.gear || [])];
    if (u.type === 'villager') {
      const t = u.task, res = t?.res, building = t?.type === 'build' || u.anim === 'build';
      char = res === 'food' && !building ? def.variants.food : building ? def.variants.build : def.m;
      if (u.anim === 'walk' && u.carry > 0.5 && u.carryRes) gear = [p?.techs?.has('wheelbarrow') ? 'wheelbarrow' : A.ATTACHMENTS[u.carryRes] ? u.carryRes : 'food'];
      else { const line = A.TOOLS[building ? 'build' : res]; gear = line ? [line.find(([tech]) => !tech || p?.techs?.has(tech))[1]] : []; }
    } else if (def.shield === 'auto' && p?.techs) {
      const best = A.MAIL_SHIELDS.find(([tech]) => p.techs.has(tech)); if (best) gear = [...gear.filter(x => !/shield/i.test(x)), best[1]];
    }
    return { char, h: def.h, mount: def.mount, gear };
  }
  drawUnits(alpha, view) {
    const g = this.g, L = this.units, team = new THREE.Color(); L.begin(); this.visibleUnits = [];
    const detail = this.ppt >= 6;
    for (const u of g.units) {
      if (u.dead || u.inside) continue;
      const x = u.px + (u.x - u.px) * alpha, y = u.py + (u.y - u.py) * alpha;
      if (x < view.x0 || x > view.x1 || y < view.z0 || y > view.z1) continue;
      const p = g.players[u.owner], naval = UNITS[u.type]?.naval, gy = naval ? WATER_Y : this.heightAt(x, y);
      this.visibleUnits.push({ u, x, y, gy });
      if (!detail) continue;
      team.set(p?.color || '#888'); const tint = _c.setRGB(1, 1, 1).lerp(team, 0.38);
      const yaw = Math.atan2(Math.cos(u.facing || 0), Math.sin(u.facing || 0));
      _m.compose(_p.set(x, gy, y), _q.setFromAxisAngle(UP, yaw), _s.setScalar(naval ? 1 : UNIT_SCALE));
      const look = this.unitLook(u, p);
      if (look.static) {
        // animated statics (a horse pulling a cart) step through walk frames while moving
        let key = 'u:' + u.type, parts = look.static;
        if (parts.some(q => q.clip)) { const moving = u.anim === 'walk', f = moving ? Math.floor((u.animT || 0) * 6) % WALK_FRAMES : 0; key += moving ? ':w' + f : ':idle'; parts = parts.map(q => q.clip ? { ...q, clip: moving ? q.clip : 'Idle', t: moving ? f / WALK_FRAMES : 0 } : q); }
        const pf = library.prefab(key, parts); if (pf?.base) L.pool(key, pf.base, true).push(_m, tint); continue;
      }
      const walking = u.anim === 'walk' || u.anim === 'attack', fast = UNITS[u.type]?.speed > 2;
      const frame = walking ? Math.floor((u.animT || 0) * (fast ? 8 : 6)) % WALK_FRAMES : 0, clip = u.anim === 'attack' ? 'Run' : walking ? 'Walk' : 'Idle';
      const key = `${look.char}|${look.mount?.m || ''}|${look.gear.join('+')}|${clip}|${frame}`;
      const geo = library.unit(key, { char: look.char, h: look.h, mount: look.mount, gear: look.gear, clip, t: walking ? frame / WALK_FRAMES : 0 });
      if (geo) L.pool(key, geo, true).push(_m, tint);
    }
    // the fallen lie where they fell
    if (detail) for (const f of g.fx) {
      if (f.kind !== 'corpse') continue; const age = g.time - f.t0; if (age < 0 || age > f.life || f.x < view.x0 || f.x > view.x1 || f.y < view.z0 || f.y > view.z1) continue;
      const look = this.unitLook({ type: f.type, anim: 'idle' }, null); if (look.static) continue;
      const key = `${look.char}|${look.mount?.m || ''}|${look.gear.join('+')}|Idle|0`, geo = library.unit(key, { char: look.char, h: look.h, mount: look.mount, gear: look.gear, clip: 'Idle', t: 0 }); if (!geo) continue;
      team.set(g.players[f.owner]?.color || '#888');
      _q.setFromAxisAngle(UP, (f.x * 13 + f.y * 7) % 6.28).multiply(_q2.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2));
      _m.compose(_p.set(f.x, this.heightAt(f.x, f.y) + 0.08, f.y), _q, _s.setScalar(UNIT_SCALE)); L.pool(key, geo, true).push(_m, _c.setRGB(0.7, 0.7, 0.7).lerp(team, 0.3));
    }
    L.end();
  }
  viewBounds(pad) {
    const pts = [[-80, -160], [this.w + 80, -160], [-80, this.h + 120], [this.w + 80, this.h + 120]].map(([x, y]) => this.toWorld0(x, y));
    return { x0: Math.min(...pts.map(p => p[0])) - pad, x1: Math.max(...pts.map(p => p[0])) + pad, z0: Math.min(...pts.map(p => p[1])) - pad, z1: Math.max(...pts.map(p => p[1])) + pad };
  }

  pick(sx, sy) {
    const g = this.g, ray = this.ray(sx, sy), at = yy => { const t = (yy - ray.origin.y) / ray.direction.y; return [ray.origin.x + ray.direction.x * t, ray.origin.z + ray.direction.z * t]; };
    const [wx, wy] = this.toWorld(sx, sy);
    let best = null, bd = 0.9;
    g.grid.query(wx, wy, 2.5, u => {
      if (u.dead || u.inside) return; const gy = this.heightAt(u.x, u.y), [mx, my] = at(gy + 0.4 * UNIT_SCALE);
      const d = Math.min(Math.hypot(u.x - wx, u.y - wy), Math.hypot(u.x - mx, u.y - my)); if (d < bd) { bd = d; best = u; }
    });
    if (best) return best;
    // walk down the click ray: tall buildings are hit above their footprint
    for (const yy of [2.2, 1.6, 1, 0.5]) { const [x, y] = at(this.heightAt(wx, wy) + yy), i = g.map.idx(clamp(x | 0, 0, g.N - 1), clamp(y | 0, 0, g.N - 1)), e = g.ents.get(g.map.occ[i]); if (e && e.kind === 'building' && !e.dead) return e; }
    const i = g.map.idx(clamp(wx | 0, 0, g.N - 1), clamp(wy | 0, 0, g.N - 1)), id = g.map.occ[i];
    if (id) return g.ents.get(id);
    for (const s of g.sacred) if (Math.hypot(s.x - wx, s.y - wy) < 2.2) return { kind: 'sacred', ...s, ref: s };
    return null;
  }

  // ------------------------------------------------------------ frame
  draw(alpha, realT) {
    if (this.disposed) return;
    const g = this.g, c = this.c, cam = this.cam, dpr = this.dpr, z = cam.zoom;
    this.realT = realT; this.frameN = (this.frameN || 0) + 1;
    if (this.target) {
      const t = this.target, k = 0.12;
      cam.x += (t.x - cam.x) * k; cam.y += (t.y - cam.y) * k; cam.zoom += (t.zoom - cam.zoom) * k;
      if (Math.abs(t.x - cam.x) < 1 && Math.abs(t.y - cam.y) < 1 && Math.abs(t.zoom - cam.zoom) < 0.002) this.target = null;
    }
    let painted = 0; while (g.map.paintQ.length && painted++ < 400) this.repaint(g.map.paintQ.pop());
    this.updateCamera();
    const N = g.N, view = this.viewBounds(2), now = performance.now();
    const tx0 = clamp(Math.floor(view.x0), 0, N - 1), tx1 = clamp(Math.ceil(view.x1), 0, N - 1), ty0 = clamp(Math.floor(view.z0), 0, N - 1), ty1 = clamp(Math.ceil(view.z1), 0, N - 1);
    this.daylightLights(g.time);
    if (library.ready) {
      const ppt = this.ppt, thin = ppt >= 14 ? 1 : ppt >= 7 ? 2 : ppt >= 3.5 ? 4 : 8;
      if (this.natureDirty || thin !== this.lod || ((g.map.version !== this.natureVer || g.nodes.length !== this.natureNodes) && now - (this.natureT || 0) > 800)) { this.natureDirty = false; this.rebuildNature(); }
      if (now - (this.bldT || 0) > 300) { this.bldT = now; this.rebuildBuildings(); }
      this.drawUnits(alpha, view);
      this.updateRing();
    } else this.visibleUnits = [];
    this.gl.render(this.scene, this.camera);

    // ---- overlay
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, this.w, this.h);
    if (!library.ready) { this.drawLoading(); return; }
    const far = this.ppt < 6;
    if (far) for (const v of this.visibleUnits) { const u = v.u, [sx, sy] = this.toScreen(v.x, v.y), r = Math.max(1.2, (u.cls === 'cavalry' || u.cls === 'siege' ? 3 : 2) * z * 3); c.fillStyle = g.players[u.owner]?.color || '#888'; c.fillRect(sx - r / 2, sy - r, r, r); }
    const nowT = g.time;
    // stuck arrows
    if (z > 0.6) for (const f of g.fx) if (f.kind === 'stuck' && f.x >= tx0 && f.x <= tx1 && f.y >= ty0 && f.y <= ty1) { const age = nowT - f.t0; if (age < 0) continue; const [sx, sy] = this.toScreen(f.x, f.y); c.globalAlpha = clamp((f.life - age) / 2, 0, 1); c.strokeStyle = '#4a3420'; c.lineWidth = 1.2 * z; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(f.a) * 5 * z, sy - 6 * z); c.stroke(); c.globalAlpha = 1; }
    // smoke over fresh rubble
    if (z > 0.25 && this.quality.smoke) for (const f of g.fx) if (f.kind === 'rubble') { const age = nowT - f.t0; if (age >= 0 && age < 45) this.smokeColumn(f.x + f.size / 2, f.y + f.size / 2, f.size, realT, 1 - age / 45, f.x * 13 + f.y); }

    // ---- projectiles
    for (const p of g.projectiles) {
      if (p.t < 0 || p.x < tx0 - 2 || p.x > tx1 + 2 || p.y < ty0 - 2 || p.y > ty1 + 2) continue;
      const k = clamp((p.t + alpha * 0.1) / p.dur, 0, 1);
      const x = p.sx + (p.tx - p.sx) * k, y = p.sy + (p.ty - p.sy) * k;
      const hz = Math.sin(Math.PI * k) * p.h * 26 + (p.sz || 0.6) * 18 * (1 - k);
      const [sx, sy] = this.toScreen(x, y, hz);
      if (p.kind === 'stone' || p.kind === 'boulder') {
        const [gx, gy] = this.toScreen(x, y);
        c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(gx, gy, 3 * z, 1.5 * z, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#4a4440'; c.beginPath(); c.arc(sx, sy, (p.kind === 'boulder' ? 4.5 : 3) * z, 0, Math.PI * 2); c.fill();
      } else {
        const k2 = clamp(k + 0.04, 0, 1), x2 = p.sx + (p.tx - p.sx) * k2, y2 = p.sy + (p.ty - p.sy) * k2, hz2 = Math.sin(Math.PI * k2) * p.h * 26 + (p.sz || 0.6) * 18 * (1 - k2);
        const [ex, ey] = this.toScreen(x2, y2, hz2);
        const dx = ex - sx, dy = ey - sy, l = Math.hypot(dx, dy) || 1, len = (p.kind === 'bolt' ? 5 : 7) * Math.max(0.6, z);
        c.strokeStyle = '#2c2218'; c.lineWidth = Math.max(0.8, 1.1 * z); c.beginPath(); c.moveTo(sx - dx / l * len, sy - dy / l * len); c.lineTo(sx, sy); c.stroke();
        if (z > 0.5) { c.strokeStyle = '#e8e0d0'; c.lineWidth = 1; c.beginPath(); c.moveTo(sx - dx / l * len, sy - dy / l * len); c.lineTo(sx - dx / l * (len - 2), sy - dy / l * (len - 2)); c.stroke(); }
      }
    }

    // ---- effects in the air
    for (const f of g.fx) {
      if (f.x < tx0 - 3 || f.x > tx1 + 3 || f.y < ty0 - 3 || f.y > ty1 + 3) continue;
      const age = nowT - f.t0; if (age < 0) continue; const p = age / f.life;
      if (f.kind === 'smoke') { const [sx, sy] = this.toScreen(f.x, f.y, 10 + p * 70); c.fillStyle = `rgba(70,66,62,${0.35 * (1 - p)})`; c.beginPath(); c.arc(sx, sy, (6 + p * 18) * z, 0, Math.PI * 2); c.fill(); }
      else if (f.kind === 'fire') { const [sx, sy] = this.toScreen(f.x, f.y, 12 + p * 20); const fl = Math.sin(realT * 0.03 + f.x * 9) * 0.3 + 0.7; c.fillStyle = `rgba(255,${120 + fl * 80 | 0},40,${0.8 * (1 - p)})`; c.beginPath(); c.ellipse(sx, sy, 4 * z * fl, 8 * z * fl, 0, 0, Math.PI * 2); c.fill(); }
      else if (f.kind === 'dust') { const [sx, sy] = this.toScreen(f.x, f.y, 4); c.fillStyle = `rgba(160,140,100,${0.4 * (1 - p)})`; c.beginPath(); c.arc(sx, sy, (4 + p * 10) * z, 0, Math.PI * 2); c.fill(); }
      else if (f.kind === 'impact') { const [sx, sy] = this.toScreen(f.x, f.y); c.strokeStyle = `rgba(90,70,50,${1 - p})`; c.lineWidth = 2 * z; c.beginPath(); c.ellipse(sx, sy, (6 + p * (f.big ? 30 : 16)) * z, (3 + p * (f.big ? 15 : 8)) * z, 0, 0, Math.PI * 2); c.stroke(); }
      else if (f.kind === 'ring') { const [sx, sy] = this.toScreen(f.x, f.y); c.strokeStyle = f.color; c.globalAlpha = 1 - p; c.lineWidth = 3 * z; c.beginPath(); c.ellipse(sx, sy, (30 + p * 120) * z, (15 + p * 60) * z, 0, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1; }
      else if (f.kind === 'text') { const [sx, sy] = this.toScreen(f.x, f.y, 30 + p * 30); c.globalAlpha = 1 - p; c.font = `600 ${Math.max(10, 12 * z)}px system-ui, sans-serif`; c.textAlign = 'center'; c.fillStyle = '#000'; c.fillText(f.text, sx + 1, sy + 1); c.fillStyle = f.color; c.fillText(f.text, sx, sy); c.globalAlpha = 1; }
    }

    // ---- smoke over damaged buildings, visual particles, weather
    if (z > 0.22 && this.quality.smoke) for (const b of g.buildings) {
      if (b.dead || !b.done || b.owner < 0 || b.hp > b.maxHp * 0.6 || BUILDINGS[b.type]?.wall) continue;
      if (b.x + b.size < tx0 || b.x > tx1 || b.y + b.size < ty0 || b.y > ty1) continue;
      this.smokeColumn(b.x + b.size / 2, b.y + b.size / 2, b.size, realT, 1 - b.hp / b.maxHp, b.id);
    }
    if (this.quality.parts) this.drawParts(realT, tx0, tx1, ty0, ty1);
    if (this.atmosphere && this.quality.atmo) this.drawAtmosphere(realT, tx0, tx1, ty0, ty1);

    // ---- building bars
    if (z > 0.3) for (const b of g.buildings) {
      if (b.dead || b.owner < 0 || b.x + b.size < tx0 || b.x > tx1 || b.y + b.size < ty0 || b.y > ty1) continue;
      if (b.done && b.hp >= b.maxHp && !(b.queue.length && z > 0.55)) continue;
      const owner = g.players[b.owner], [bx, by] = this.toScreen(b.x + b.size / 2, b.y + b.size / 2, b.size * 14 + 22);
      if (!b.done) bar(c, bx, by, 34 * Math.sqrt(b.size) * z, '#e9d26a', b.progress);
      else if (b.hp < b.maxHp) bar(c, bx, by, 34 * Math.sqrt(b.size) * z, owner.color, b.hp / b.maxHp);
      if (b.queue.length && z > 0.55 && b.done) { const q = b.queue[0]; bar(c, bx, by + 6, 24 * Math.sqrt(b.size) * z, '#9fd0ff', q.t / q.total); }
    }
    // ---- unit bars, hero titles, status marks
    if (z > 0.45) for (const v of this.visibleUnits) this.unitMarks(v.u, v.x, v.y);

    // ---- labels
    if (this.showLabels) {
      c.textAlign = 'center';
      for (const p of g.players) {
        if (!p.alive || !p.tc || p.tc.dead) continue;
        const b = p.tc, [sx, sy] = this.toScreen(b.x + 2, b.y + 2, 130);
        if (sx < -100 || sx > this.w + 100 || sy < -40 || sy > this.h + 100) continue;
        const txt = `${p.name} · ${b.townName || p.civ.name}${p.townRank ? ' (' + TOWN_RANKS[p.townRank].name + ')' : ''}`;
        c.font = `700 ${clamp(13 * Math.sqrt(z) + 3, 11, 16)}px system-ui, sans-serif`;
        const w = c.measureText(txt).width + 18;
        c.fillStyle = 'rgba(12,16,20,0.78)'; roundRect(c, sx - w / 2, sy - 12, w, 22, 6); c.fill();
        c.fillStyle = p.color; c.fillRect(sx - w / 2, sy - 12, 4, 22);
        c.fillStyle = '#f3efe4'; c.fillText(txt, sx + 2, sy + 4);
      }
      if (z > 0.15 && g.bazaar) { const b = g.bazaar, [sx, sy] = this.toScreen(b.x + 2.5, b.y + 2.5, 110); c.font = '600 12px system-ui'; c.fillStyle = 'rgba(12,16,20,0.7)'; roundRect(c, sx - 62, sy - 11, 124, 20, 6); c.fill(); c.fillStyle = '#e8cf7a'; c.fillText('⚖ Great Bazaar', sx, sy + 4); }
    }
  }
  updateRing() {
    const sel = this.selected; if (!sel || sel.dead) { this.ring.visible = false; return; }
    let x, y, r;
    if (sel.kind === 'unit') { x = sel.x; y = sel.y; r = UNITS[sel.type]?.naval ? 1.2 : 0.5; }
    else if (sel.kind === 'building' || sel.kind === 'node') { const s = sel.size || 1; x = sel.x + s / 2; y = sel.y + s / 2; r = s * 0.75 + 0.2; }
    else if (sel.kind === 'sacred') { x = sel.x; y = sel.y; r = 2; }
    else { this.ring.visible = false; return; }
    this.ring.position.set(x, this.heightAt(x, y) + 0.06, y); this.ring.scale.setScalar(r); this.ring.visible = true;
  }
  unitMarks(u, x, y) {
    const c = this.c, z = this.cam.zoom, p = this.g.players[u.owner], [sx, sy] = this.toScreen(x, y);
    const top = UNITS[u.type].naval ? 64 : UNITS[u.type].cls === 'cavalry' || UNITS[u.type].mounted ? 44 : 34;
    if (u.hp < u.maxHp - 0.5 || u === this.selected) bar(c, sx, sy - top * z, 16 * z, p.color, u.hp / u.maxHp);
    if (u.hero && this.showLabels) { const t = `⭐ ${u.hero.name} · ${HERO_LEVELS[u.hero.level].title}`; c.font = `700 ${Math.max(10, 11 * z)}px system-ui, sans-serif`; c.textAlign = 'center'; c.fillStyle = 'rgba(10,12,16,0.75)'; const w = c.measureText(t).width + 10; c.fillRect(sx - w / 2, sy - (top + 18) * z - 9, w, 14); c.fillStyle = '#ffd95a'; c.fillText(t, sx, sy - (top + 18) * z + 2); }
    if (u.wounded && z > 0.6) { c.fillStyle = '#ff5a5a'; c.font = `700 ${10 * z + 4}px system-ui`; c.textAlign = 'center'; c.fillText('✚', sx, sy - (top + 4) * z); }
    if (u.routing && z > 0.6) { c.fillStyle = '#ffffff'; c.font = `700 ${9 * z + 4}px system-ui`; c.textAlign = 'center'; c.fillText('⚑', sx, sy - (top + 5) * z); }
    if (u.hero) { c.strokeStyle = `rgba(255,215,90,${0.25 + 0.1 * Math.sin(this.realT * 0.004)})`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(sx, sy, (15 + u.hero.level * 2) * z, (7.5 + u.hero.level) * z, 0, 0, Math.PI * 2); c.stroke(); }
    if (this.quality.parts && u.anim === 'walk' && (u.cls === 'cavalry' || u.cls === 'siege' || UNITS[u.type].mounted) && z > 0.35 && this.parts.length < 500 && ((u.id + this.frameN) % 5 === 0)) this.parts.push({ k: 'dust', x: x - Math.cos(u.facing) * 0.4, y: y - Math.sin(u.facing) * 0.4, t0: this.realT, life: 900 + (u.id % 5) * 100, r: 1 });
    if (this.quality.parts && u.naval && u.anim === 'walk' && z > 0.35 && this.parts.length < 500 && ((u.id + this.frameN) % 6 === 0)) this.parts.push({ k: 'wake', x: x - Math.cos(u.facing) * 0.6, y: y - Math.sin(u.facing) * 0.6, t0: this.realT, life: 1400, r: 1 });
  }
  drawLoading() {
    const c = this.c, { loaded, total } = this.loading, w = 260, x = this.w / 2 - w / 2, y = this.h / 2 + 60;
    c.fillStyle = 'rgba(16,28,36,0.9)'; c.fillRect(x - 14, y - 34, w + 28, 62); c.fillStyle = '#e1e4ce'; c.font = '600 12px system-ui, sans-serif'; c.textAlign = 'center';
    c.fillText(`Loading 3D models · ${loaded}/${total || '…'}`, this.w / 2, y - 12); c.fillStyle = '#2a3a3a'; c.fillRect(x, y, w, 6); c.fillStyle = '#d8b65c'; c.fillRect(x, y, w * (total ? loaded / total : 0), 6);
  }

  smokeColumn(x, y, size, realT, k, seed) {
    const c = this.c, z = this.cam.zoom, n = 2 + Math.round(k * 4);
    for (let i = 0; i < n; i++) {
      const ph = ((realT / 2600 + i / n + (seed % 7) * 0.13) % 1);
      const [sx, sy] = this.toScreen(x + Math.sin(seed + i * 1.7) * size * 0.25 + ph * 0.8, y + Math.cos(seed + i) * size * 0.25 - ph * 0.8, size * 12 + 10 + ph * 90);
      c.fillStyle = `rgba(${55 + i * 4},${52 + i * 3},${50 + i * 3},${(0.42 * k + 0.12) * (1 - ph)})`;
      c.beginPath(); c.arc(sx, sy, (5 + ph * 20) * z * (0.7 + size * 0.15), 0, Math.PI * 2); c.fill();
    }
  }
  drawParts(realT, tx0, tx1, ty0, ty1) {
    const c = this.c, z = this.cam.zoom, keep = [];
    for (const p of this.parts) {
      const a = (realT - p.t0) / p.life; if (a >= 1 || a < 0) continue; keep.push(p);
      if (p.x < tx0 || p.x > tx1 || p.y < ty0 || p.y > ty1) continue;
      if (p.k === 'dust') { const [sx, sy] = this.toScreen(p.x, p.y, 3 + a * 8); c.fillStyle = `rgba(165,145,105,${0.32 * (1 - a)})`; c.beginPath(); c.arc(sx, sy, (3 + a * 9) * z * p.r, 0, Math.PI * 2); c.fill(); }
      else if (p.k === 'wake') { const [sx, sy] = this.toScreen(p.x, p.y); c.strokeStyle = `rgba(235,245,255,${0.35 * (1 - a)})`; c.lineWidth = 1; c.beginPath(); c.ellipse(sx, sy, (4 + a * 14) * z, (2 + a * 7) * z, 0, 0, Math.PI * 2); c.stroke(); }
    }
    this.parts = keep;
  }
  // Day and night, clouds, rain, snow and fog. Decoration only: derived from game time and seed.
  weatherAt(t) {
    const g = this.g, slot = Math.floor(t / 360), r = hash2(slot, g.seed & 0xffff, 77);
    const cold = g.map.type === 'highlands', dry = g.map.type === 'steppe';
    return r < 0.5 ? 'clear' : r < 0.68 ? 'cloudy' : r < (dry ? 0.76 : 0.86) ? (cold ? 'snow' : 'rain') : r < 0.94 ? 'fog' : 'storm';
  }
  daylight(t) { const ph = (t / 1200 + 0.28) % 1; const s = Math.sin(ph * Math.PI * 2); return { ph, light: clamp(0.75 + s * 0.9, 0, 1), dusk: clamp(1 - Math.abs(s + 0.25) * 3.2, 0, 1) }; }
  // the sun and sky follow the day: dim blue nights, warm dusks
  daylightLights(t) {
    if (!(this.atmosphere && this.quality.atmo)) { this.hemi.intensity = 1.25; this.sun.intensity = 2.6; this.sun.color.set('#fff0d6'); return; }
    const { light, dusk } = this.daylight(t), w = this.weatherAt(t), dim = w === 'clear' ? 1 : w === 'cloudy' ? 0.85 : 0.7;
    this.hemi.intensity = (0.45 + 1.05 * light) * dim; this.sun.intensity = (0.3 + 2.3 * light) * dim;
    this.sun.color.setRGB(1, 0.95 - dusk * 0.25, 0.86 - dusk * 0.4); this.hemi.color.setRGB(0.75 + 0.2 * light, 0.8 + 0.15 * light, 1);
  }
  drawAtmosphere(realT, tx0, tx1, ty0, ty1) {
    const g = this.g, c = this.c, W = this.w, H = this.h, z = this.cam.zoom;
    const { light, dusk } = this.daylight(g.time), w = this.weatherAt(g.time);
    const wet = w === 'rain' || w === 'storm' || w === 'snow';
    if (w !== 'clear') { c.fillStyle = `rgba(60,70,85,${w === 'cloudy' ? 0.08 : w === 'fog' ? 0.05 : 0.14})`; c.fillRect(0, 0, W, H); }
    const night = 1 - light;
    if (night > 0.02) {
      c.fillStyle = `rgba(12,20,48,${night * 0.38})`; c.fillRect(0, 0, W, H);
      // torches and windows
      if (night > 0.25 && z > 0.12) {
        for (const b of g.buildings) {
          if (b.dead || !b.done || b.owner < 0 && b.type !== 'bazaar') continue;
          const t = b.type; if (t === 'farm' || BUILDINGS[t]?.wall) continue;
          if (b.x + b.size < tx0 || b.x > tx1 || b.y + b.size < ty0 || b.y > ty1) continue;
          const [sx, sy] = this.toScreen(b.x + b.size / 2, b.y + b.size / 2, 12);
          const r = (20 + b.size * 16) * z * (0.9 + 0.1 * Math.sin(realT * 0.006 + b.id));
          const gr = c.createRadialGradient(sx, sy, 1, sx, sy, r); gr.addColorStop(0, `rgba(255,170,80,${0.3 * night})`); gr.addColorStop(1, 'rgba(255,140,60,0)');
          c.fillStyle = gr; c.fillRect(sx - r, sy - r, r * 2, r * 2);
        }
      }
    }
    if (dusk > 0.05) { c.fillStyle = `rgba(255,120,50,${dusk * 0.1})`; c.fillRect(0, 0, W, H); }
    if ((w === 'cloudy' || wet) && z > 0.15) {
      for (let k = 0; k < 6; k++) {
        const x = ((k * 397 + realT * 0.012 * (1 + k % 3)) % (W + 600)) - 300, y = (k * 211 + Math.sin(k * 3) * 80) % H;
        const gr = c.createRadialGradient(x, y, 10, x, y, 260); gr.addColorStop(0, 'rgba(20,25,35,0.16)'); gr.addColorStop(1, 'rgba(20,25,35,0)');
        c.fillStyle = gr; c.fillRect(x - 260, y - 260, 520, 520);
      }
    }
    if (w === 'fog') { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(210,215,220,0.38)'); gr.addColorStop(1, 'rgba(210,215,220,0.12)'); c.fillStyle = gr; c.fillRect(0, 0, W, H); }
    if (wet) {
      const n = w === 'storm' ? 260 : 150, snow = w === 'snow';
      c.strokeStyle = 'rgba(200,215,235,0.35)'; c.fillStyle = 'rgba(245,248,255,0.8)'; c.lineWidth = 1;
      c.beginPath();
      for (let k = 0; k < n; k++) {
        const sp = snow ? 0.05 : 0.9, x0 = hash2(k, 1, 5) * (W + 100) - 50, y0 = hash2(k, 2, 5) * H;
        const y = (y0 + realT * sp * (0.7 + hash2(k, 3, 5) * 0.6)) % (H + 20) - 10, x = (x0 + (snow ? Math.sin(realT * 0.001 + k) * 12 : -y * 0.18)) % W;
        if (snow) { c.moveTo(x + 1.6, y); c.arc(x, y, 1.6, 0, Math.PI * 2); } else { c.moveTo(x, y); c.lineTo(x - 3, y + 14); }
      }
      if (snow) c.fill(); else c.stroke();
      if (w === 'storm' && hash2(Math.floor(realT / 90), 9, 3) > 0.985) { c.fillStyle = 'rgba(230,235,255,0.35)'; c.fillRect(0, 0, W, H); }
    }
  }
}
function bar(c, x, y, w, col, f) {
  c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(x - w / 2 - 1, y - 1, w + 2, 4);
  c.fillStyle = col; c.fillRect(x - w / 2, y, w * clamp(f, 0, 1), 2);
}
function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
