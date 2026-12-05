import fs from 'fs'; import path from 'path';
// Usage: git clone --depth 1 --branch rNNN --filter=blob:none --sparse https://github.com/mrdoob/three.js /tmp/three && (cd /tmp/three && git sparse-checkout set --no-cone /build/ /examples/jsm/ /LICENSE)
//        node tools/vendor-three.mjs /tmp/three   then regenerate libs/basis/ktx2_worker.js (see vendor/README.md) and bump LIB in sw.js.
const SRC = process.argv[2] || '/tmp/three', OUT = new URL('../vendor/three', import.meta.url).pathname;
const roots = ['build/three.module.js', 'build/three.webgpu.js', 'build/three.tsl.js', ...['controls/OrbitControls.js','controls/TransformControls.js','environments/RoomEnvironment.js','exporters/GLTFExporter.js','libs/meshopt_decoder.module.js','libs/meshopt_simplifier.module.js','lights/RectAreaLightUniformsLib.js','lines/LineMaterial.js','lines/LineSegments2.js','lines/LineSegmentsGeometry.js','loaders/3MFLoader.js','loaders/ColladaLoader.js','loaders/FBXLoader.js','loaders/GLTFLoader.js','loaders/MTLLoader.js','loaders/OBJLoader.js','loaders/PLYLoader.js','loaders/STLLoader.js','loaders/DRACOLoader.js','loaders/KTX2Loader.js','utils/BufferGeometryUtils.js','lights/RectAreaLightTexturesLib.js','lines/webgpu/LineSegments2.js','tsl/display/SSAONode.js','postprocessing/EffectComposer.js','postprocessing/RenderPass.js','postprocessing/SSAOPass.js','postprocessing/OutputPass.js'].map(f => 'examples/jsm/' + f)];
const extra = ['examples/jsm/libs/draco/draco_decoder.wasm','examples/jsm/libs/draco/draco_wasm_wrapper.js','examples/jsm/libs/basis/basis_transcoder.js','examples/jsm/libs/basis/basis_transcoder.wasm', 'LICENSE'];
const seen = new Set(), q = [...roots];
while (q.length) { const f = q.pop(); if (seen.has(f)) continue; seen.add(f);
  const s = fs.readFileSync(path.join(SRC, f), 'utf8');
  for (const m of s.matchAll(/(?:import|export)\s*(?:[^'"]*?\sfrom\s*)?['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g)) {
    const sp = m[1] || m[2], bare = { 'three': 'build/three.module.js', 'three/webgpu': 'build/three.webgpu.js', 'three/tsl': 'build/three.tsl.js' };
    if (bare[sp]) { q.push(bare[sp]); continue; }
    if (sp.startsWith('three/addons/')) { q.push('examples/jsm/' + sp.slice(13)); continue; }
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
// FBX worker copies: FBXLoader and its curve helpers, with relative imports pointed at the worker copies / vendored libs
const fx = [['loaders/FBXLoader.js', [["'../libs/fflate.module.js'", "'../../vendor/three/examples/jsm/libs/fflate.module.js'"], ["'../curves/NURBSCurve.js'", "'./NURBSCurve.js'"]]],
  ['curves/NURBSCurve.js', [["'../curves/NURBSUtils.js'", "'./NURBSUtils.js'"]]], ['curves/NURBSUtils.js', []]];
for (const [f, reps] of fx) {
  let src = fs.readFileSync(path.join(OUT, 'examples/jsm', f), 'utf8'); const o0 = src; src = src.replace(/\} from 'three';/, "} from '../../vendor/three/build/three.core.js';");
  for (const [a, b] of reps) { if (!src.includes(a)) throw new Error('missing import ' + a + ' in ' + f); src = src.replace(a, b); }
  if (f === 'loaders/FBXLoader.js') { if (!src.includes('export { FBXLoader };')) throw new Error('FBXLoader export changed'); src = src.replace('export { FBXLoader };', 'export { FBXLoader, BinaryParser, TextParser, isFbxFormatBinary, isFbxFormatASCII, convertArrayBufferToString };   /* Libi: the parsers are also used by Mesh check to read the original polygons */'); }
  if (src === o0) throw new Error('could not rewrite ' + f); fs.writeFileSync(path.join(WL, path.basename(f)), src);
}
console.log('worker loaders written');
