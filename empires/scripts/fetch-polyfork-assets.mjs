// Downloads every Polyfork model referenced by src/render/assets.js (the Dominion manifest),
// records its licence/credit metadata, and regenerates docs/ASSETS.md.
//   node scripts/fetch-polyfork-assets.mjs           (skip files already on disk)
//   node scripts/fetch-polyfork-assets.mjs --force   (re-download everything)
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dominion = await import(pathToFileURL(path.join(root, 'src/render/assets.js')).href);
const POLYFORK_CDN = 'https://polyfork.dev/cdn';
const outDir = path.join(root, 'models/polyfork');
const force = process.argv.includes('--force');
const API = 'https://polyfork.dev/api/assets/';
await fs.mkdir(outDir, {recursive: true});

const exists = f => fs.access(f).then(() => true, () => false);
async function getJson(url) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(url, {headers: {'User-Agent': 'age-of-ai-asset-fetch'}});
    if (res.ok) return res.json();
    if (res.status !== 429 && res.status < 500) throw new Error(`${url} -> ${res.status}`);
    await new Promise(r => setTimeout(r, 1500 * (attempt + 1)));
  }
  throw new Error(`${url} kept failing`);
}
async function download(url, file) {
  const res = await fetch(url, {headers: {'User-Agent': 'age-of-ai-asset-fetch'}});
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.subarray(0, 4).toString() !== 'glTF') throw new Error(`${url} is not a GLB`);
  await fs.writeFile(file, buf);
  return buf.length;
}

// Where each model is used, so the doc can say why it is in the bundle.
const usage = new Map();
const use = (id, where) => {if (!id) return; if (!usage.has(id)) usage.set(id, new Set()); usage.get(id).add(where);};
const tiers = spec => Array.isArray(spec) ? [[0, spec]] : spec.tiers;
const ageNames = {dominion: ['Tribal', 'Feudal', 'Kingdom', 'Imperial', 'Renaissance']};
function usageOf(m, game, G) {
  const label = 'Dominion', ages = ageNames[game];
  for (const [k, spec] of Object.entries(m.BUILDINGS)) for (const [min, parts] of tiers(spec)) parts.forEach(p => use(p.m, `${label} building: ${k}${Array.isArray(spec) ? '' : ` (${ages[min]}+)`}`));
  (m.DRESSING || []).forEach((parts, t) => parts.forEach(p => use(p.m, `${label} upgrade dressing (tier ${t})`)));
  (m.CONSTRUCTION || []).forEach(p => use(p.m, `${label} construction site`));
  [...(m.RUIN || []), ...(m.RUBBLE || [])].forEach(p => use(p.m, `${label} ruins and rubble`));
  (m.BRIDGE || []).forEach(p => use(p.m, `${label} river bridge`));
  (m.SACRED || []).forEach(p => use(p.m, `${label} sacred site`));
  for (const [k, list] of Object.entries(m.RESOURCES || {})) list.forEach(parts => parts.forEach(p => use(p.m, `${label} resource: ${k}`)));
  for (const [k, list] of Object.entries(m.TREES || {})) list.forEach(parts => parts.forEach(p => use(p.m, `${label} tree`)));
  (m.STUMP || []).forEach(p => use(p.m, `${label} tree stump`));
  for (const [k, list] of Object.entries(m.NODES || {})) list.forEach(parts => parts.forEach(p => use(p.m, `${label} resource: ${k}`)));
  for (const [k, parts] of Object.entries(m.LUX || {})) parts.forEach(p => use(p.m, `${label} luxury good: ${k}`));
  for (const [k, parts] of Object.entries(m.DECOR || {})) parts.forEach(p => use(p.m, `${label} scenery: ${k}`));
  for (const [k, a] of Object.entries(m.ATTACHMENTS || {})) use(a.m, a.carry ? `${label} carried load: ${k}` : `${label} held gear: ${k}`);
  for (const [k, u] of Object.entries(m.UNITS || {})) {
    use(u.m, `${label} unit: ${k}`);
    Object.values(u.variants || {}).forEach(v => use(v, `${label} unit: ${k} (job variant)`));
    (u.armour || []).forEach(([t, v]) => use(v, `${label} unit: ${k} (armour tech ${t}+)`));
    if (u.mount) use(u.mount.m, `${label} unit: ${k} (mount)`);
    (u.static || []).forEach(p => use(p.m, `${label} unit: ${k}`));
  }
}
usageOf(dominion, 'dominion', 'Dominion');

const ids = [...new Set(dominion.allModelIds())].sort();
const catalog = [];
let bytes = 0, fetched = 0;
for (const id of ids) {
  const meta = await getJson(API + id);
  const file = path.join(outDir, `${id}.glb`);
  if (force || !(await exists(file))) {
    const url = meta.download?.glb || `${POLYFORK_CDN}/${id}.glb`;
    await download(url, file);
    fetched++;
    process.stdout.write(`  + ${id}\n`);
  }
  const size = (await fs.stat(file)).size;
  bytes += size;
  catalog.push({
    id, title: meta.title, class: meta.class, kit: meta.kit, triangles: meta.triangles,
    size_m: meta.size_m, clips: (meta.clips || []).map(c => c.name), skeleton: !!meta.has_skeleton,
    page: meta.page, thumbnail: meta.thumbnail, credit: meta.credit || `${meta.title} by Polyfork (${meta.page}), CC BY 4.0`,
    license: 'CC BY 4.0', file: `models/polyfork/${id}.glb`, bytes: size, usedFor: [...(usage.get(id) || [])].sort(),
  });
}
await fs.writeFile(path.join(outDir, 'credits.json'), JSON.stringify({source: 'https://polyfork.dev', license: 'CC BY 4.0', generated: new Date().toISOString().slice(0, 10), assets: catalog}, null, 1) + '\n');

// ---------------------------------------------------------------- docs/ASSETS.md
const groups = [['building', 'Buildings'], ['character', 'People'], ['animal', 'Characters, soldiers and animals (rigged)'], ['vehicle', 'Vehicles and carts'], ['prop', 'Props, nature, resources and gear'], ['terrain', 'Terrain']];
const kb = n => `${Math.round(n / 1024)} KB`;
const esc = s => String(s).replace(/\|/g, '\\|');
let md = `# 3D asset catalogue: Age of AI Dominion

Dominion renders in 3D with [three.js](https://threejs.org). Every building, person, soldier, horse, ship,
siege engine, animal, tree, rock, mine, crop, shield, weapon and tool is a model from
[Polyfork](https://polyfork.dev). The renderer only reads its manifest, and the files listed here are the models it loads.

- **${catalog.length} models**, ${(bytes / 1048576).toFixed(1)} MB of GLB, in \`empires/models/polyfork/\`
- **Manifest:** \`empires/src/render/assets.js\`
- **Licence:** CC BY 4.0 for each mesh file. Credits are below and in \`models/polyfork/credits.json\`.
  The models are used unchanged, apart from being scaled, posed and tinted at runtime. Do not republish the
  models folder as a standalone asset pack.
- **Regenerate:** \`node scripts/fetch-polyfork-assets.mjs\` in \`empires/\` downloads any missing model and rewrites this file
  (\`--force\` downloads everything again).

## Upgrades you can see

- **Age** (Tribal → Renaissance) swaps the main building model and grows a compound around it: fence, palisade,
  stone wall with watchtowers, then a curtain wall with corner towers and a gatehouse.
- **Mail research** (scale, chain, plate) swaps shields; unit-line upgrades change the character and weapon.
- **Tools research** (Double-Bit Axe, Shaft Mining, Iron Smelting, Wheelbarrow) changes villagers' tools and loads.

## Rendering

- \`src/render/polyfork/library.js\` merges each composition into one vertex-coloured geometry with creased normals and
  bakes character poses (and walking draft horses) with gear on the hands; \`src/render/polyfork/look.js\` sets up
  tone mapping, the shadow-casting sun and the detailed terrain and water materials.
- three.js is vendored in \`vendor/three\` (MIT) and loaded through an import map, so Dominion needs no install.
- Gallery: <http://localhost:8080/gallery.html>.

## Models

`;
for (const [cls, label] of groups) {
  const rows = catalog.filter(a => a.class === cls);
  if (!rows.length) continue;
  md += `### ${label} (${rows.length})\n\n| Model | Id | Kit | Tris | Size (m) | Clips | Used for |\n| --- | --- | --- | --- | --- | --- | --- |\n`;
  for (const a of rows) md += `| [${esc(a.title)}](${a.page}) | \`${a.id}\` | ${a.kit || '-'} | ${a.triangles} | ${a.size_m ? `${a.size_m.x}×${a.size_m.y}×${a.size_m.z}` : '-'} | ${a.clips.join(', ') || '-'} | ${a.usedFor.map(esc).join('<br>')} |\n`;
  md += '\n';
}
md += `## Credits\n\n` + catalog.map(a => `- ${a.credit}`).join('\n') + '\n';
await fs.mkdir(path.join(root, 'docs'), {recursive: true});
await fs.writeFile(path.join(root, 'docs/ASSETS.md'), md);
console.log(`${ids.length} models (${fetched} downloaded, ${(bytes / 1048576).toFixed(1)} MB). Wrote docs/ASSETS.md and credits.json.`);
