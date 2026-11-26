// Dominion 3D gallery: every building at every age, all unit lines, ships, siege, nature and goods.
import * as THREE from 'three';
import { AssetLibrary } from './polyfork/library.js';
import { showGallery, GALLERY_HTML_STYLE } from './polyfork/gallery-core.js';
import * as A from './assets.js';
import { BUILDINGS } from '../config.js';

document.head.insertAdjacentHTML('beforeend', `<style>${GALLERY_HTML_STYLE}</style>`);
const library = new AssetLibrary({ ids: A.allModelIds(), url: A.modelUrl, attachments: A.ATTACHMENTS });
const tint = new THREE.Color(1, 1, 1).lerp(new THREE.Color('#d8403a'), 0.38);
const AGES = ['Tribal', 'Feudal', 'Kingdom', 'Imperial', 'Renaissance'];
const look = (type, gear) => {
  const def = A.UNITS[type]; if (def.static) return library.prefab('u:' + type, def.static);
  gear = gear || def.gear || [];
  return library.unit(`${def.m}|${def.mount?.m || ''}|${gear.join('+')}|Idle|0`, { char: def.m, h: def.h, mount: def.mount, gear, clip: 'Idle', t: 0 });
};
const vil = (char, gear) => library.unit(`${char}||${gear.join('+')}|Idle|0`, { char, h: A.UNITS.villager.h, gear, clip: 'Idle', t: 0 });

showGallery({ library, title: 'Dominion · 3D asset gallery', rows: () => {
  const rows = [];
  const tiered = Object.entries(A.BUILDINGS).filter(([, s]) => !Array.isArray(s) && s.tiers.length > 1);
  rows.push({ title: 'Buildings by age', spacing: 7, items: tiered.flatMap(([k, spec]) => spec.tiers.map(([min, parts], i) => ({ label: `${k} · ${AGES[min]}+`, geo: library.prefab(`g:${k}:${i}`, parts) }))) });
  for (const type of ['barracks', 'stable', 'blacksmith', 'lumber_camp', 'market', 'farm'])
    rows.push({ title: `Ages: ${type}`, spacing: (BUILDINGS[type].size || 3) * 1.5 + 1.5, items: [0, 1, 2, 3, 4].map(r => ({ label: `${type} · ${AGES[r]}`, geo: library.prefab(`g:${type}:r${r}`, [...A.tierParts(A.BUILDINGS[type], r), ...A.dressing(r, (BUILDINGS[type].size || 3) * 0.5 - 0.08, type)]) })) });
  rows.push({ title: 'All buildings', spacing: 7, items: Object.entries(A.BUILDINGS).map(([k, spec]) => ({ label: k, geo: library.prefab(`g:${k}:0`, A.tierParts(spec, 0)) }))
    .concat([{ label: 'sacred site', geo: library.prefab('sacred', A.SACRED) }, { label: 'construction', geo: library.prefab('construction', A.CONSTRUCTION) }, { label: 'rubble', geo: library.prefab('rubble', A.RUBBLE) }]) });
  rows.push({ title: 'Army lines and upgrades', spacing: 1.7, items: Object.keys(A.UNITS).filter(t => !A.UNITS[t].static && t !== 'villager').map(t => ({ label: t, geo: look(t), tint }))
    .concat(['scale_mail', 'chain_mail', 'plate_mail'].map(tech => ({ label: `militia + ${tech.replace('_', ' ')}`, geo: look('militia', ['sword', A.MAIL_SHIELDS.find(([t]) => t === tech)[1]]), tint }))) });
  rows.push({ title: 'Villagers: jobs, tools, loads', spacing: 1.3, items: [
    ...Object.entries(A.TOOLS).flatMap(([job, list]) => list.map(([tech, tool]) => ({ label: `${job} · ${tech || 'base'}`, geo: vil(job === 'food' ? A.UNITS.villager.variants.food : job === 'build' ? A.UNITS.villager.variants.build : A.UNITS.villager.m, [tool]), tint }))),
    ...['wood', 'stone', 'gold', 'iron', 'food', 'wheelbarrow'].map(r => ({ label: `carrying ${r}`, geo: vil(A.UNITS.villager.m, [r]), tint })),
  ] });
  rows.push({ title: 'Ships, siege and caravans', spacing: 3, items: Object.keys(A.UNITS).filter(t => A.UNITS[t].static).map(t => ({ label: t, geo: look(t), tint })) });
  rows.push({ title: 'Trees, deposits and luxury goods', spacing: 2.4, items: [
    ...Object.entries(A.TREES).flatMap(([k, list]) => list.map((p, i) => ({ label: `tree ${k}.${i + 1}`, geo: library.prefab(`tree:${k}:${i}`, p) }))),
    ...Object.entries(A.NODES).flatMap(([k, list]) => list.map((p, i) => ({ label: `${k} ${i + 1}`, geo: library.prefab(`node:${k}:${i}`, p) }))),
    ...Object.entries(A.LUX).map(([k, p]) => ({ label: k, geo: library.prefab(`lux:${k}`, p) })),
  ] });
  rows.push({ title: 'Scenery and wildlife', spacing: 1.8, items: Object.entries(A.DECOR).flatMap(([k, list]) => list.map((p, i) => ({ label: `${k} ${i + 1}`, geo: library.prefab(`decor:${k}:${i}`, [p]) }))) });
  return rows;
} });
