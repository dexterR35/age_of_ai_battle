// Loads Polyfork GLBs and turns them into instancing-ready geometry.
// Every Polyfork model is vertex-coloured with one shared material, so a whole
// composition (a building plus its props, a soldier plus shield) collapses into a
// single BufferGeometry with `position` + `color`, drawn with one shared material.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as cloneSkinned} from 'three/addons/utils/SkeletonUtils.js';
import {mergeGeometries, toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';

const DEG = Math.PI / 180;
const tmpV = new THREE.Vector3(), tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3();

// Strip a mesh geometry to non-indexed position + float RGB colour.
function plain(geometry, matrix, fallbackColor, gray = false) {
  let g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
  const pos = g.getAttribute('position'), col = g.getAttribute('color');
  const position = new Float32Array(pos.count * 3), color = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    tmpV.fromBufferAttribute(pos, i); if (matrix) tmpV.applyMatrix4(matrix);
    position[i * 3] = tmpV.x; position[i * 3 + 1] = tmpV.y; position[i * 3 + 2] = tmpV.z;
    let r = fallbackColor.r, gg = fallbackColor.g, b = fallbackColor.b;
    if (col) {r = col.getX(i); gg = col.getY(i); b = col.getZ(i);}
    if (gray) {const l = Math.min(1, (.3 * r + .59 * gg + .11 * b) * 1.7 + .25); r = gg = b = l;}
    color[i * 3] = r; color[i * 3 + 1] = gg; color[i * 3 + 2] = b;
  }
  g.dispose();
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(position, 3));
  out.setAttribute('color', new THREE.BufferAttribute(color, 3));
  return out;
}
const merge = list => {const g = list.filter(Boolean); if (!g.length) return null; const m = g.length === 1 ? g[0] : mergeGeometries(g, false); if (g.length > 1) g.forEach(x => x.dispose()); return m;};
// Creased normals: curved surfaces (foliage, rocks, bodies, roofs of round huts) shade smoothly,
// while real edges (walls, beams, steps) stay crisp.
const CREASE = 48 * Math.PI / 180;
const finish = g => {if (!g) return null; let out = g; try {out = toCreasedNormals(g, CREASE); if (out !== g) g.dispose();} catch {g.computeVertexNormals();} out.computeBoundingBox(); out.computeBoundingSphere(); return out;};

export class AssetLibrary {
  // ids: every model to preload; url(id) -> GLB url; attachments: hand-held gear table
  constructor({ids = [], url = id => `/models/polyfork/${id}.glb`, attachments = {}} = {}) {
    this.ids = ids; this.url = url; this.attachments = attachments;
    this.loader = new GLTFLoader();
    this.gltf = new Map(); this.pending = new Map(); this.failed = new Set();
    this.raw = new Map(); this.prefabs = new Map(); this.units = new Map(); this.rigs = new Map();
    this.loaded = 0; this.total = 0; this.ready = false;
  }
  preload(onProgress = () => {}) {
    if (this.preloading) return this.preloading;
    const ids = this.ids; this.total = ids.length;
    this.preloading = Promise.all(ids.map(id => this.load(id).catch(e => {this.failed.add(id); console.warn('[assets]', id, e.message);}).finally(() => {this.loaded++; onProgress(this.loaded, this.total);}))).then(() => {this.ready = true;});
    return this.preloading;
  }
  load(id) {
    if (!this.pending.has(id)) this.pending.set(id, this.loader.loadAsync(this.url(id)).then(g => {this.gltf.set(id, g); return g;}));
    return this.pending.get(id);
  }
  isSkinned(id) {let s = false; this.gltf.get(id)?.scene.traverse(o => {if (o.isSkinnedMesh) s = true;}); return s;}

  // A cached rig (cloned skeleton + mixer) per skinned model, reused for every pose bake.
  rig(id) {
    if (this.rigs.has(id)) return this.rigs.get(id);
    const g = this.gltf.get(id); if (!g) return null;
    const root = cloneSkinned(g.scene), mixer = new THREE.AnimationMixer(root);
    const rig = {root, mixer, clips: Object.fromEntries(g.animations.map(c => [c.name, c])), action: null};
    this.rigs.set(id, rig); return rig;
  }
  // Pose a skinned model at a normalised time (0..1) of a clip. Returns {geometry, bones} in model metres.
  pose(id, clipName = 'Idle', t = 0) {
    const rig = this.rig(id); if (!rig) return null;
    const clip = rig.clips[clipName] || rig.clips.Idle || Object.values(rig.clips)[0];
    rig.mixer.stopAllAction();
    if (clip) {const a = rig.mixer.clipAction(clip); a.reset().play(); rig.mixer.setTime((t % 1) * clip.duration);}
    rig.root.updateMatrixWorld(true);
    const parts = [], white = new THREE.Color(1, 1, 1);
    rig.root.traverse(o => {
      if (!o.isMesh) return;
      if (!o.isSkinnedMesh) {parts.push(plain(o.geometry, o.matrixWorld, o.material?.color || white)); return;}
      const src = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
      const g = plain(src, null, o.material?.color || white), pos = g.getAttribute('position'), srcPos = src.getAttribute('position');
      for (let i = 0; i < srcPos.count; i++) {tmpV.fromBufferAttribute(srcPos, i); o.applyBoneTransform(i, tmpV); tmpV.applyMatrix4(o.matrixWorld); pos.setXYZ(i, tmpV.x, tmpV.y, tmpV.z);}
      if (src !== o.geometry) src.dispose();
      parts.push(g);
    });
    const bones = {};
    rig.root.traverse(o => {if (o.isBone) bones[o.name] = o.getWorldPosition(new THREE.Vector3());});
    return {geometry: merge(parts), bones};
  }
  // Static geometry of one model in metres (skinned models are posed at Idle frame 0).
  // `split` separates cloth (non-"pole" meshes) into a greyscale team layer for tinting.
  model(id, split = false) {
    const key = id + (split ? '|team' : '');
    if (this.raw.has(key)) return this.raw.get(key);
    const g = this.gltf.get(id); if (!g) return null;
    let out;
    if (this.isSkinned(id)) out = {base: this.pose(id, 'Idle', 0)?.geometry, team: null};
    else {
      g.scene.updateMatrixWorld(true);
      const base = [], team = [], white = new THREE.Color(1, 1, 1);
      g.scene.traverse(o => {
        if (!o.isMesh) return;
        const name = (o.name + ' ' + (o.parent?.name || '')).toLowerCase(), cloth = split && !name.includes('pole');
        (cloth ? team : base).push(plain(o.geometry, o.matrixWorld, o.material?.color || white, cloth));
      });
      out = {base: merge(base), team: merge(team)};
    }
    for (const k of ['base', 'team']) if (out[k]) out[k].computeBoundingBox();
    this.raw.set(key, out); return out;
  }
  // Scale + place a part (see manifest units) and return transformed geometries.
  static partMatrix(part, box) {
    const size = box.getSize(new THREE.Vector3());
    // sy squashes a part vertically (e.g. a curtain wall cut down to compound height)
    const s = (part.h ? part.h / Math.max(.001, size.y) : part.fit ? part.fit / Math.max(.001, size.x, size.z) : 1) * (part.s || 1);
    return new THREE.Matrix4().compose(new THREE.Vector3(part.x || 0, part.y || 0, part.z || 0), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (part.r || 0) * DEG), new THREE.Vector3(s, s * (part.sy || 1), s));
  }
  // A composition of parts -> {base, team} geometries in tile units. Cached by key.
  prefab(key, parts) {
    if (this.prefabs.has(key)) return this.prefabs.get(key);
    if (!parts.every(p => this.gltf.has(p.m) || this.failed.has(p.m))) return null;
    const base = [], team = [];
    for (const part of parts) {
      if (this.failed.has(part.m)) continue;
      const m = this.model(part.m, !!part.team); if (!m?.base && !m?.team) continue;
      const box = new THREE.Box3(); if (m.base) box.union(m.base.boundingBox); if (m.team) box.union(m.team.boundingBox);
      const mat = AssetLibrary.partMatrix(part, box);
      // animated part (e.g. a draft horse pulling a cart): bake this clip frame, scaled like the idle pose
      const posed = part.clip && this.isSkinned(part.m) ? this.pose(part.m, part.clip, part.t || 0)?.geometry : null;
      if (posed) {base.push(posed.applyMatrix4(mat)); continue;}
      if (m.base) base.push(m.base.clone().applyMatrix4(mat));
      if (m.team) team.push(m.team.clone().applyMatrix4(mat));
    }
    const out = {base: finish(merge(base)), team: finish(merge(team))};
    this.prefabs.set(key, out); return out;
  }
  // A posed, geared (and possibly mounted) character baked into tile-unit geometry.
  // spec: {char, h, mount:{m,h}, gear:[attachment keys], clip, t}
  unit(key, spec) {
    if (this.units.has(key)) return this.units.get(key);
    const ATTACHMENTS = this.attachments;
    const ids = [spec.char, spec.mount?.m, ...(spec.gear || []).map(k => ATTACHMENTS[k]?.m)].filter(Boolean);
    if (!ids.every(id => this.gltf.has(id) || this.failed.has(id))) return null;
    if (this.failed.has(spec.char)) {this.units.set(key, null); return null;}
    const parts = [];
    // rider height is measured on the idle pose so walk frames don't change scale
    const idle = this.model(spec.char).base; const idleH = idle.boundingBox.max.y - idle.boundingBox.min.y;
    const s = spec.h / Math.max(.001, idleH);
    const charClip = spec.mount ? 'Idle' : spec.clip, charT = spec.mount ? 0 : spec.t;
    const posed = this.isSkinned(spec.char) ? this.pose(spec.char, charClip, charT) : {geometry: idle.clone(), bones: {}};
    const bones = Object.fromEntries(Object.entries(posed.bones).map(([k, v]) => [k, v.clone().multiplyScalar(s)]));
    let lift = new THREE.Vector3();
    if (spec.mount && this.gltf.has(spec.mount.m)) {
      const horseIdle = this.model(spec.mount.m).base, hs = spec.mount.h / Math.max(.001, horseIdle.boundingBox.max.y - horseIdle.boundingBox.min.y);
      const horse = this.pose(spec.mount.m, spec.clip, spec.t);
      parts.push(horse.geometry.applyMatrix4(new THREE.Matrix4().makeScale(hs, hs, hs)));
      const saddle = (horse.bones.Spine || horse.bones.Hips || new THREE.Vector3(0, horseIdle.boundingBox.max.y * .7, 0)).clone().multiplyScalar(hs);
      const hips = bones.Hips || new THREE.Vector3(0, spec.h * .5, 0);
      lift = new THREE.Vector3(saddle.x - hips.x, saddle.y - hips.y + spec.h * .06, saddle.z - hips.z);
    }
    parts.push(posed.geometry.applyMatrix4(new THREE.Matrix4().makeScale(s, s, s)).applyMatrix4(new THREE.Matrix4().makeTranslation(lift.x, lift.y, lift.z)));
    for (const [k, v] of Object.entries(bones)) bones[k] = v.add(lift);
    for (const g of spec.gear || []) {
      const a = ATTACHMENTS[g]; if (!a || this.failed.has(a.m)) continue;
      const raw = this.model(a.m); if (!raw?.base) continue;
      const m = {base: a.rx || a.rz ? raw.base.clone().applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((a.rx || 0) * DEG, 0, (a.rz || 0) * DEG))) : raw.base};
      if (m.base !== raw.base) m.base.computeBoundingBox();
      const box = m.base.boundingBox, size = box.getSize(new THREE.Vector3()), center = box.getCenter(new THREE.Vector3());
      const gs = a.h ? a.h / Math.max(.001, size.y) : a.fit / Math.max(.001, size.x, size.z);
      let anchor, rot = new THREE.Quaternion(), grip = new THREE.Vector3(center.x, box.min.y + size.y * .3, center.z);
      if (a.carry) {
        const chest = bones.Spine2 || bones.Spine1 || new THREE.Vector3(0, spec.h * .65, 0);
        anchor = chest.clone().add(new THREE.Vector3(0, -spec.h * .04, spec.h * .22)); grip = center;
      } else {
        const hand = bones[a.hand === 'L' ? 'LeftHand' : 'RightHand'] || new THREE.Vector3(a.hand === 'L' ? spec.h * .2 : -spec.h * .2, spec.h * .5, 0);
        anchor = hand.clone();
        if (/shield/i.test(g)) {grip = center; anchor.add(new THREE.Vector3(0, 0, spec.h * .08));}
        else if (g === 'bow') {grip = center; rot.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);}
        else rot.setFromAxisAngle(new THREE.Vector3(1, 0, 0), 18 * DEG);
      }
      const mat = new THREE.Matrix4().compose(anchor, rot, new THREE.Vector3(gs, gs, gs)).multiply(new THREE.Matrix4().makeTranslation(-grip.x, -grip.y, -grip.z));
      parts.push((m.base === raw.base ? m.base.clone() : m.base).applyMatrix4(mat));
    }
    const geo = finish(merge(parts));
    this.units.set(key, geo); return geo;
  }
}

export const sharedMaterial = new THREE.MeshLambertMaterial({vertexColors: true});
