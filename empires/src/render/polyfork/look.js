// Shared rendering look for both editions: tone mapping, sun with soft shadows that follow the camera,
// and a terrain material that adds ground detail (grass, soil, sand grain, rock on slopes) in the shader.
// Used by the Dominion renderer (src/render/renderer.js).
import * as THREE from 'three';

export function setupRenderer(renderer) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
}

// Sky light plus a low warm sun that casts shadows. Returns {hemi, sun}.
export function makeLights(scene) {
  const hemi = new THREE.HemisphereLight('#dfe9ff', '#4a5236', 1.25);
  const sun = new THREE.DirectionalLight('#fff0d6', 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sun.shadow.radius = 3;
  scene.add(hemi, sun, sun.target);
  return {hemi, sun};
}

// Keep the shadow box centred on what the camera sees. extent: half-size of the view in world units.
const SUN_DIR = new THREE.Vector3(-0.55, 1, 0.32).normalize();
export function fitShadow(sun, target, extent) {
  const e = Math.min(Math.max(extent, 6), 140), c = sun.shadow.camera;
  // zoomed far out the shadow box cannot cover the view: fade shadows instead of showing a seam
  sun.shadow.intensity = Math.min(1, Math.max(0, (150 - extent) / 40));
  sun.position.copy(target).addScaledVector(SUN_DIR, 200); sun.target.position.copy(target);
  if (c.right !== e) {c.left = -e; c.right = e; c.top = e; c.bottom = -e; c.near = 1; c.far = 420; c.updateProjectionMatrix();}
  sun.target.updateMatrixWorld();
}

const NOISE = /* glsl */`
varying vec3 vWorldPos; varying vec3 vWorldN;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),u.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vnoise(p);p=p*2.03+17.1;a*=.5;}return s;}
`;

// Lambert terrain with procedural detail. map: biome colour texture (soft-blended). fogMap (optional):
// same UVs, red channel darkens unexplored ground. scale: world units per tile.
export function terrainMaterial({map, fogMap = null, scale = 1}) {
  const mat = new THREE.MeshLambertMaterial({map});
  mat.onBeforeCompile = shader => {
    shader.uniforms.fogMap = {value: fogMap}; shader.uniforms.tileScale = {value: scale};
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWorldPos; varying vec3 vWorldN;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWorldPos=(modelMatrix*vec4(transformed,1.)).xyz; vWorldN=normalize(mat3(modelMatrix)*objectNormal);');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D fogMap; uniform float tileScale;\n' + NOISE)
      .replace('#include <map_fragment>', `#include <map_fragment>
  {
    vec2 w = vWorldPos.xz / tileScale;
    vec3 base = diffuseColor.rgb;
    float lum = dot(base, vec3(.299,.587,.114));
    float sandy = smoothstep(.06, .2, base.r - base.b) * smoothstep(.42, .55, lum);
    float wet = smoothstep(.05, .2, base.b - base.r);
    float big = fbm(w * .09), mid = fbm(w * .9), fine = vnoise(w * 7.), blade = vnoise(w * 23.);
    // grass: broad light/dark patches, clumps and blade speckle, a little dry yellow in places
    vec3 grass = base * (.72 + .5 * big + .22 * (mid - .5)) * (.86 + .28 * fine) * (.9 + .2 * blade);
    grass = mix(grass, grass * vec3(1.12, 1.04, .78), smoothstep(.55, .75, mid) * .5);
    // sand: ripples and grain
    float ripple = sin(w.x * 3.1 + w.y * 1.7 + mid * 6.) * .5 + .5;
    vec3 sand = base * (.9 + .1 * big + .06 * ripple) * (.95 + .1 * blade);
    vec3 col = mix(grass, sand, sandy);
    // bare soil patches on grassland
    col = mix(col, base * vec3(.86, .74, .58), smoothstep(.68, .8, fbm(w * .35 + 9.)) * (1. - sandy) * (1. - wet) * .55);
    // rock where the ground is steep
    float slope = 1. - normalize(vWorldN).y;
    vec3 rock = vec3(.47, .45, .41) * (.75 + .35 * mid + .1 * fine);
    col = mix(col, rock, smoothstep(.12, .3, slope + (mid - .5) * .12) * (1. - wet));
    diffuseColor.rgb = mix(col, base * (.92 + .16 * mid), wet);
    ${fogMap ? 'diffuseColor.rgb *= texture2D(fogMap, vMapUv).r;' : ''}
  }`);
  };
  mat.customProgramCacheKey = () => 'terrain-detail' + (fogMap ? '-fog' : '');
  return mat;
}

// Animated-looking water: depth tint and a soft sheen, cheap enough for whole-map planes.
export function waterMaterial(color = '#2f6f9e') {
  const mat = new THREE.MeshLambertMaterial({color, transparent: true, opacity: .78});
  mat.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWorldPos; varying vec3 vWorldN;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWorldPos=(modelMatrix*vec4(transformed,1.)).xyz; vWorldN=vec3(0,1,0);');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\n' + NOISE)
      .replace('#include <map_fragment>', `#include <map_fragment>
  { float n = fbm(vWorldPos.xz * .5), r = vnoise(vWorldPos.xz * 3.); diffuseColor.rgb *= .85 + .3 * n; diffuseColor.rgb += vec3(.07,.09,.1) * smoothstep(.62, .8, r); }`);
  };
  mat.customProgramCacheKey = () => 'water-detail';
  return mat;
}
