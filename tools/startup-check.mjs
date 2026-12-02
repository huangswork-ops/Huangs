// Startup smoke test: runs the page's module code with stubbed browser/three globals and calls the main
// render functions. Catches crashes like "Cannot access 'x' before initialization" that would stop the
// whole page from starting. Usage: node tools/startup-check.mjs
import fs from 'fs'; import vm from 'vm';
import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const html = fs.readFileSync(path.join(here, '..', 'index.html'), 'utf8');
let code = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
code = code.replace(/^import .*$/gm, '');          // drop static imports (stubbed below)
const mk = (name='stub') => {
  const f = function(){};
  const p = new Proxy(f, {
    get(t,k){ if(k===Symbol.toPrimitive) return ()=>0; if(k==='then') return undefined; if(k===Symbol.iterator) return function*(){}; if(k==='length') return 0; if(k==='toString'||k==='valueOf') return ()=>''; return mk(name+'.'+String(k)); },
    set(){return true}, apply(){ return mk(name+'()'); }, construct(){ return mk('new '+name); }, has(){return true},
  });
  return p;
};
const calls=[];
const doc = mk('document'); // NOTE: stubs hide type errors on browser objects; this only catches startup crashes (TDZ / ReferenceError)
const ctx = vm.createContext({
  document: doc, window: mk('window'), navigator: mk('navigator'), location: mk('location'), console: {log(){},info(){},warn(){},error:(...a)=>console.log('console.error:',...a)},
  THREE: mk('THREE'), OrbitControls: mk('OrbitControls'), RoomEnvironment: mk('RoomEnvironment'),
  addEventListener(){}, matchMedia(){return {matches:false}}, innerWidth:800, innerHeight:600, devicePixelRatio:1, requestAnimationFrame(){}, setTimeout(){return 0}, clearTimeout(){}, ResizeObserver: mk('RO'), localStorage: {getItem(){return null},setItem(){}},
  indexedDB: { open(){ return { }; } }, crypto: { randomUUID: ()=> 'x' }, performance: { now: ()=>0 }, URL: mk('URL'), Blob: class{}, File: class{},
  Map, Set, WeakMap, Promise, Array, Object, JSON, Math, Date, Number, String, Symbol, Error, RegExp, Uint8Array, Uint8ClampedArray, ImageData: class{}, Proxy,
});
// make `import * as THREE` available as a global const-like
const wrapped = code.replace(/^/, '');
try {
  new vm.Script(wrapped, { filename: 'app.js' }).runInContext(ctx);
  console.log('TOP-LEVEL OK (no sync throw)');
} catch (e) { console.log('TOP-LEVEL THROW:', e && e.stack ? e.stack.split('\n').slice(0,6).join('\n') : e); }

const probe = `
const results = [];
const t = (name, fn) => { try { const r = fn(); if (r && r.then) r.catch(e => results.push('ASYNC FAIL ' + name + ': ' + (e && e.message))); } catch (e) { results.push('FAIL ' + name + ': ' + (e && e.message)); } };
lib.assets.push({ id:'a1', name:'Test', ext:'glb', size:1234, tris:5000, verts:3000, meshes:2, materials:2, textures:1, collectionIds:['c1'], importedAt: 1700000000000, unit:'m' });
lib.cols.push({ id:'c1', name:'Props', createdAt: 1 });
thumbURLs.set('a1', { hero:'x', front:'x', side:'x', top:'x' });
t('renderLibrary grid', () => { lib.view='grid'; renderLibrary(); });
t('renderLibrary list', () => { lib.view='list'; renderLibrary(); });
t('filtered', () => { lib.q='glb props'; filtered(); lib.q=''; });
t('renderStatus', () => renderStatus());
t('renderMaterials', () => renderMaterials());
t('renderTextures', () => renderTextures());
t('renderStats', () => renderStats());
t('syncOvStyle', () => syncOvStyle());
t('applyTopology', () => applyTopology());
t('applyShading', () => applyShading());
t('applyWire', () => applyWire());
t('drawScene', () => drawScene());
t('tick', () => tick());
t('showView viewer', () => showView('viewer'));
t('showView lib', () => showView('lib'));
t('frame', () => frame(new THREE.Group()));
t('computeStats', () => computeStats(new THREE.Group()));
t('buildInspectors', () => buildInspectors(new THREE.Group()));
t('clearViewer', () => clearViewer());
t('shotSize', () => shotSize());
t('updateShotDims', () => updateShotDims());
t('setBg', () => setBg('#ffffff'));
t('loadSample', () => loadSample());
t('groupFiles', () => groupFiles([{name:'a.glb',size:1},{name:'t.png',size:1},{name:'b.obj',size:1},{name:'b.mtl',size:1}]));
t('popMenu', () => popMenu(document, [{label:'x', fn(){}}]));
t('assetMenu', () => assetMenu(document, lib.assets[0]));
t('openImage', () => openImage('x','y'));
t('colorPicker', () => colorPicker(document,'#fff',()=>{}));
t('texEntry', () => texEntry({tex:{image:{}},slots:new Set(['Normal']),mats:new Set()}));
t('importFiles(empty)', () => importFiles([]));
t('importFiles(bad)', () => importFiles([{name:'x.txt',size:1}]));
results;`;
try { const r = new vm.Script(probe, {filename:'probe.js'}).runInContext(ctx); console.log(r.length ? r.join('\n') : 'PROBES OK'); }
catch (e) { console.log('PROBE SCRIPT THROW', e.stack.split('\n').slice(0,4).join('\n')); }
