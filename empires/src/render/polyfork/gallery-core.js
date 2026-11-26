// Shared 3D gallery: lays out rows of labelled models (each game passes its own rows).
// Used by gallery.html.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {sharedMaterial} from './library.js';

// rows: () => [{title, spacing, items: [{label, geo: {base, team} | BufferGeometry, tint?}]}]
export async function showGallery({library, rows, title}) {
  const canvas = document.getElementById('view'), labels = document.getElementById('labels'), status = document.getElementById('status');
  document.getElementById('title').textContent = title;
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true}); renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0b1219');
  scene.add(new THREE.HemisphereLight('#e8f0ff', '#53603f', 1.5)); const sun = new THREE.DirectionalLight('#fff3dc', 2.1); sun.position.set(-60, 140, 40); scene.add(sun);
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 3000), controls = new OrbitControls(camera, canvas);
  const team = new THREE.Color('#438ff4');
  await library.preload((a, b) => {status.textContent = `Loading ${a}/${b}…`;});
  status.textContent = `${library.total} models loaded${library.failed.size ? `, ${library.failed.size} failed` : ''}.`;
  const items = [], rowList = rows(); let z = 0, maxX = 0;
  for (const row of rowList) {
    items.push({label: row.title, pos: new THREE.Vector3(-row.spacing, 0, z), title: true, row: row.title});
    row.items.forEach((it, i) => {
      const x = i * row.spacing, pair = it.geo?.isBufferGeometry ? {base: it.geo} : it.geo || {};
      for (const [geo, isTeam] of [[pair.base, false], [pair.team, true]]) {
        if (!geo) continue;
        const mesh = new THREE.InstancedMesh(geo, sharedMaterial, 1); mesh.setMatrixAt(0, new THREE.Matrix4().makeTranslation(x, 0, z));
        const color = isTeam ? team : it.tint; if (color) mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(color.toArray()), 3);
        scene.add(mesh);
      }
      items.push({label: it.label, pos: new THREE.Vector3(x, 0, z + row.spacing * .42), row: row.title});
      maxX = Math.max(maxX, x);
    });
    z += row.spacing * 1.25 + 1.5;
  }
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(maxX + 60, z + 20).rotateX(-Math.PI / 2).translate(maxX / 2, -.01, z / 2 - 4), new THREE.MeshLambertMaterial({color: '#5f8f3e'})));
  // row picker
  const nav = document.getElementById('rows');
  let rz = 0;
  for (const row of rowList) {
    const b = document.createElement('button'), at = rz, w = Math.min(maxX, row.items.length * row.spacing);
    b.textContent = row.title; b.onclick = () => {const d = Math.max(6, row.spacing * 2.2); controls.target.set(Math.min(w / 2, d * 2), 0, at); camera.position.set(Math.min(w / 2, d * 2), d * .9, at + d * 1.4); controls.update();};
    nav.appendChild(b); rz += row.spacing * 1.25 + 1.5;
  }
  camera.position.set(20, 22, z + 10); controls.target.set(20, 0, z / 2 - 2); controls.update();
  const spans = items.map(it => {const s = document.createElement('span'); s.textContent = it.label; if (it.title) s.className = 'row-title'; labels.appendChild(s); return s;});
  const resize = () => {renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();};
  addEventListener('resize', resize); resize();
  const v = new THREE.Vector3();
  renderer.setAnimationLoop(() => {
    controls.update(); renderer.render(scene, camera);
    items.forEach((it, i) => {
      v.copy(it.pos).project(camera); const s = spans[i], d = camera.position.distanceTo(it.pos);
      if (v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1 || (!it.title && d > 60)) {s.style.display = 'none'; return;}
      s.style.display = ''; s.style.left = `${(v.x + 1) / 2 * innerWidth}px`; s.style.top = `${(1 - v.y) / 2 * innerHeight}px`;
    });
  });
  window.__gallery = {scene, camera, controls};
}
export const GALLERY_HTML_STYLE = `html,body{margin:0;height:100%;background:#0b1219;color:#e1e4ce;font:13px system-ui,sans-serif;overflow:hidden}canvas{display:block;width:100%;height:100%}
#hud{position:fixed;left:12px;top:10px;background:#101c24e6;border:1px solid #455b4b;border-radius:6px;padding:8px 12px;max-width:560px}#hud b{color:#d8b65c}
#rows{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}#rows button{background:#1d2c2a;color:#e1e4ce;border:1px solid #455b4b;border-radius:4px;padding:3px 7px;font:11px system-ui;cursor:pointer}
#labels{position:fixed;inset:0;pointer-events:none}#labels span{position:absolute;transform:translate(-50%,0);font-size:10px;background:#101c24cc;padding:1px 5px;border-radius:3px;white-space:nowrap}#labels span.row-title{color:#d8b65c;font-size:12px;font-weight:700}`;
