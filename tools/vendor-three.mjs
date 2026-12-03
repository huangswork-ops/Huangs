import fs from 'fs'; import path from 'path';
// Usage: git clone --depth 1 --branch rNNN --filter=blob:none --sparse https://github.com/mrdoob/three.js /tmp/three && (cd /tmp/three && git sparse-checkout set --no-cone /build/ /examples/jsm/ /LICENSE)
//        node tools/vendor-three.mjs /tmp/three   then regenerate libs/basis/ktx2_worker.js (see vendor/README.md) and bump LIB in sw.js.
const SRC = process.argv[2] || '/tmp/three', OUT = new URL('../vendor/three', import.meta.url).pathname;
const roots = ['build/three.module.js', ...['controls/OrbitControls.js','controls/TransformControls.js','environments/RoomEnvironment.js','exporters/GLTFExporter.js','libs/meshopt_decoder.module.js','libs/meshopt_simplifier.module.js','lights/RectAreaLightUniformsLib.js','lines/LineMaterial.js','lines/LineSegments2.js','lines/LineSegmentsGeometry.js','loaders/3MFLoader.js','loaders/ColladaLoader.js','loaders/FBXLoader.js','loaders/GLTFLoader.js','loaders/MTLLoader.js','loaders/OBJLoader.js','loaders/PLYLoader.js','loaders/STLLoader.js','loaders/DRACOLoader.js','loaders/KTX2Loader.js','utils/BufferGeometryUtils.js','postprocessing/EffectComposer.js','postprocessing/RenderPass.js','postprocessing/SSAOPass.js','postprocessing/OutputPass.js'].map(f => 'examples/jsm/' + f)];
const extra = ['examples/jsm/libs/draco/draco_decoder.wasm','examples/jsm/libs/draco/draco_wasm_wrapper.js','examples/jsm/libs/basis/basis_transcoder.js','examples/jsm/libs/basis/basis_transcoder.wasm', 'LICENSE'];
const seen = new Set(), q = [...roots];
while (q.length) { const f = q.pop(); if (seen.has(f)) continue; seen.add(f);
  const s = fs.readFileSync(path.join(SRC, f), 'utf8');
  for (const m of s.matchAll(/(?:import|export)\s*(?:[^'"]*?\sfrom\s*)?['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g)) {
    const sp = m[1] || m[2]; if (sp === 'three') { q.push('build/three.module.js'); continue; }
    if (sp === 'three/webgpu' || sp === 'three/tsl') { console.log('WARN', f, sp); continue; }
    if (sp.startsWith('.')) q.push(path.normalize(path.join(path.dirname(f), sp)));
    else console.log('BARE', f, sp);
  } }
for (const f of [...seen, ...extra]) { const d = path.join(OUT, f); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(path.join(SRC, f), d); }
console.log([...seen].length + extra.length, 'files');
// Worker copies: module workers can't use the page's import map, so these loaders get their 'three' import pointed at three.core.js.
const WL = new URL('../workers/loaders', import.meta.url).pathname; fs.mkdirSync(WL, { recursive: true });
for (const f of ['loaders/OBJLoader.js', 'loaders/STLLoader.js', 'loaders/PLYLoader.js', 'utils/BufferGeometryUtils.js']) {
  const src = fs.readFileSync(path.join(OUT, 'examples/jsm', f), 'utf8'), out = src.replace(/\} from 'three';/, "} from '../../vendor/three/build/three.core.js';");
  if (out === src) throw new Error('could not rewrite the three import in ' + f);
  fs.writeFileSync(path.join(WL, path.basename(f)), out);
}
console.log('worker loaders written');
