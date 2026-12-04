/* Libi test gallery: procedurally built reference models with the answer Libi should give for each.
   Every model comes in two versions — with meaningful part names, and with anonymous names (Mesh_0, Mesh_1…) — so the gallery shows how
   much Libi depends on names versus shapes. Loaded on demand (Library → Libi tests); also runnable from the console:
     const g = await import('./tests/libi-gallery.js'); await g.runAll()
   A case passes when the kind is right and every expected part gets an allowed motion (and, for turning parts, an axis within ~25°). */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
const geo = (g, { p = [0, 0, 0], r = [0, 0, 0] } = {}) => { g = g.index ? g : g; g.rotateX(r[0]); g.rotateY(r[1]); g.rotateZ(r[2]); g.translate(...p); return g; };
const merge = gs => mergeGeometries(gs.map(g => (g.index ? g.toNonIndexed() : g)), false);
const part = (id, g, mat) => { const m = new THREE.Mesh(g, mat); m.userData.tid = id; m.name = id; return m; };
const box = (x, y, z, o) => geo(new THREE.BoxGeometry(x, y, z), o);
const cyl = (r, h, o, s = 24) => geo(new THREE.CylinderGeometry(r, r, h, s), o);

/* ---------- builders: each returns { root, expect } ---------- */
const B = {
  helicopter() {
    const g = new THREE.Group();
    g.add(part('Fuselage', merge([geo(new THREE.CapsuleGeometry(0.6, 2.2, 6, 16), { r: [Math.PI / 2, 0, 0], p: [0, 0.9, 0.3] }), box(0.12, 0.08, 2.6, { p: [-0.45, 0.05, 0.3] }), box(0.12, 0.08, 2.6, { p: [0.45, 0.05, 0.3] }), cyl(0.04, 0.5, { p: [-0.45, 0.3, 0.9] }), cyl(0.04, 0.5, { p: [0.45, 0.3, 0.9] }), cyl(0.04, 0.5, { p: [-0.45, 0.3, -0.3] }), cyl(0.04, 0.5, { p: [0.45, 0.3, -0.3] })]), M(0x55663f)));
    g.add(part('Tail boom', merge([cyl(0.14, 3.2, { r: [Math.PI / 2, 0, 0], p: [0, 1.15, -2.4] }), box(0.06, 0.7, 0.4, { p: [0, 1.5, -3.9] })]), M(0x55663f)));
    g.add(part('Main rotor', merge([box(6.4, 0.04, 0.28, { p: [0, 1.85, 0.3] }), box(0.28, 0.04, 6.4, { p: [0, 1.85, 0.3] }), cyl(0.12, 0.35, { p: [0, 1.7, 0.3] })]), M(0x222222)));
    g.add(part('Tail rotor', merge([box(0.03, 1.1, 0.14, { p: [0.18, 1.35, -3.95] }), box(0.03, 0.14, 1.1, { p: [0.18, 1.35, -3.95] }), cyl(0.06, 0.12, { r: [0, 0, Math.PI / 2], p: [0.12, 1.35, -3.95] })]), M(0x222222)));
    return { root: g, expect: { kind: 'heli', parts: [{ id: 'Main rotor', motions: ['spin'], axis: [0, 1, 0], pivot: true }, { id: 'Tail rotor', motions: ['spin'], axis: [1, 0, 0], pivot: true }], still: ['Fuselage', 'Tail boom'] } };
  },
  'helicopter (one mesh)'() {
    const h = B.helicopter(), gs = []; h.root.updateMatrixWorld(true); h.root.children.forEach(c => gs.push(c.geometry.clone().applyMatrix4(c.matrixWorld)));
    const g = new THREE.Group(); g.add(part('Body', merge(gs), M(0x55663f)));
    return { root: g, expect: { kind: 'heli', roles: [{ role: 'main', axis: [0, 1, 0] }, { role: 'tail', axis: [1, 0, 0] }] } };
  },
  car() {
    const g = new THREE.Group(), w = (id, x, z) => g.add(part(id, cyl(0.4, 0.28, { r: [0, 0, Math.PI / 2], p: [x, 0.4, z] }, 28), M(0x111111)));
    g.add(part('Car body', merge([box(1.8, 0.6, 4.2, { p: [0, 0.75, 0] }), box(1.5, 0.5, 2, { p: [0, 1.3, -0.2] })]), M(0xb02020)));
    w('Wheel FL', -0.95, 1.35); w('Wheel FR', 0.95, 1.35); w('Wheel RL', -0.95, -1.35); w('Wheel RR', 0.95, -1.35);
    return { root: g, expect: { kind: 'vehicle', parts: ['Wheel FL', 'Wheel FR', 'Wheel RL', 'Wheel RR'].map(id => ({ id, motions: ['spin'], axis: [1, 0, 0], pivot: true })), still: ['Car body'] } };
  },
  'desk fan'() {
    const g = new THREE.Group();
    g.add(part('Fan base', merge([cyl(0.5, 0.1, { p: [0, 0.05, 0] }), cyl(0.06, 1.2, { p: [0, 0.7, 0] }), geo(new THREE.SphereGeometry(0.22, 20, 14), { p: [0, 1.35, -0.1] })]), M(0xdddddd)));
    const bl = []; for (let i = 0; i < 3; i++) { const b = box(0.32, 0.6, 0.02, { p: [0, 0.38, 0] }); b.rotateZ(i * 2 * Math.PI / 3); b.translate(0, 1.35, 0.18); bl.push(b); } bl.push(cyl(0.08, 0.1, { r: [Math.PI / 2, 0, 0], p: [0, 1.35, 0.15] }));
    g.add(part('Fan blades', merge(bl), M(0x3a7bd5)));
    return { root: g, expect: { kind: 'object', parts: [{ id: 'Fan blades', motions: ['spin'], axis: [0, 0, 1], pivot: true }], still: ['Fan base'] } };
  },
  windmill() {
    const g = new THREE.Group();
    g.add(part('Tower', merge([geo(new THREE.CylinderGeometry(0.5, 1.2, 6, 8), { p: [0, 3, 0] }), box(1, 0.8, 1.4, { p: [0, 6.3, 0] })]), M(0xc8b89a)));
    const s = []; for (let i = 0; i < 4; i++) { const b = box(0.5, 3, 0.04, { p: [0, 1.7, 0] }); b.rotateZ(i * Math.PI / 2); b.translate(0, 6.3, 0.8); s.push(b); } s.push(cyl(0.15, 0.3, { r: [Math.PI / 2, 0, 0], p: [0, 6.3, 0.75] }));
    g.add(part('Sails', merge(s), M(0xf4f0e6)));
    return { root: g, expect: { kind: 'object', parts: [{ id: 'Sails', motions: ['spin'], axis: [0, 0, 1], pivot: true }], still: ['Tower'] } };
  },
  tree() {
    const g = new THREE.Group(); g.add(part('Trunk', geo(new THREE.CylinderGeometry(0.15, 0.25, 2.4, 12), { p: [0, 1.2, 0] }), M(0x6b4a2b)));
    const L = []; let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 400; i++) { const q = new THREE.PlaneGeometry(0.22, 0.14); q.rotateX(rnd() * 6); q.rotateY(rnd() * 6); const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 1.3, y = 2.2 + rnd() * 1.8; q.translate(Math.cos(a) * r, y, Math.sin(a) * r); L.push(q); }
    g.add(part('Leaves', merge(L), M(0x3f8f3a, { side: THREE.DoubleSide, alphaTest: 0.5 })));
    return { root: g, expect: { kind: 'plant', parts: [{ id: 'Leaves', motions: ['sway', 'bend'] }], wholeOk: ['bend'] } };
  },
  door() {
    const g = new THREE.Group();
    g.add(part('Door frame', merge([box(0.12, 2.2, 0.15, { p: [-0.56, 1.1, 0] }), box(0.12, 2.2, 0.15, { p: [0.56, 1.1, 0] }), box(1.24, 0.12, 0.15, { p: [0, 2.26, 0] })]), M(0x8a6a4a)));
    g.add(part('Door', box(0.98, 2.1, 0.05, { p: [0, 1.05, 0] }), M(0xa07850)));
    return { root: g, expect: { kind: 'object', parts: [{ id: 'Door', motions: ['flap'], axis: [0, 1, 0] }], still: ['Door frame'] } };
  },
  'wall clock'() {
    const g = new THREE.Group();
    g.add(part('Clock face', cyl(1, 0.1, { r: [Math.PI / 2, 0, 0], p: [0, 2, 0] }, 48), M(0xf5f5f0)));
    g.add(part('Hour hand', box(0.06, 0.5, 0.02, { p: [0, 2.22, 0.07] }), M(0x111111)));
    g.add(part('Minute hand', box(0.04, 0.8, 0.02, { p: [0, 2.37, 0.09] }), M(0x111111)));
    return { root: g, expect: { kind: 'object', parts: [{ id: 'Hour hand', motions: ['spin'], axis: [0, 0, 1] }, { id: 'Minute hand', motions: ['spin'], axis: [0, 0, 1] }], still: ['Clock face'] } };
  },
  'four-legged animal'() {
    const g = new THREE.Group(), leg = (id, x, z) => g.add(part(id, box(0.18, 0.8, 0.18, { p: [x, 0.4, z] }), M(0x8b5a2b)));
    g.add(part('Body', box(1.8, 0.7, 0.7, { p: [0, 1.15, 0] }), M(0x8b5a2b)));
    leg('Leg FL', 0.7, 0.25); leg('Leg FR', 0.7, -0.25); leg('Leg BL', -0.7, 0.25); leg('Leg BR', -0.7, -0.25);
    g.add(part('Head', box(0.5, 0.45, 0.45, { p: [1.15, 1.55, 0] }), M(0x8b5a2b)));
    g.add(part('Tail', box(0.6, 0.08, 0.08, { r: [0, 0, 0.6], p: [-1.15, 1.35, 0] }), M(0x8b5a2b)));
    return { root: g, expect: { kind: 'animal', parts: ['Leg FL', 'Leg FR', 'Leg BL', 'Leg BR'].map(id => ({ id, motions: ['swing'], axis: [0, 0, 1] })).concat([{ id: 'Head', motions: ['wobble', 'bob', 'swing'] }, { id: 'Tail', motions: ['wobble', 'swing', 'sway'] }]), still: ['Body'] } };
  },
  'ball on pedestal'() {
    const g = new THREE.Group();
    g.add(part('Pedestal', merge([cyl(1.2, 0.3, { p: [0, 0.15, 0] }, 40), cyl(1.0, 0.15, { p: [0, 0.37, 0] }, 40)]), M(0xeeeeee)));
    g.add(part('Ball', geo(new THREE.SphereGeometry(0.45, 32, 20), { p: [0.4, 0.9, 0.3] }), M(0xff9966)));
    return { root: g, expect: { kind: 'object', noRoles: true } };
  },
  bench() {
    const g = new THREE.Group(), lg = (x, z) => box(0.08, 0.42, 0.08, { p: [x, 0.21, z] });
    g.add(part('Bench', merge([box(2, 0.06, 0.45, { p: [0, 0.45, 0] }), lg(-0.9, 0.18), lg(0.9, 0.18), lg(-0.9, -0.18), lg(0.9, -0.18)]), M(0x9a7b55)));
    return { root: g, expect: { kind: 'object', noRoles: true } };
  },
  'knot on pedestal'() {
    const g = new THREE.Group();
    g.add(part('Pedestal', cyl(0.95, 0.2, { p: [0, 0.1, 0] }, 64), M(0xcccccc)));
    g.add(part('Knot', geo(new THREE.TorusKnotGeometry(0.6, 0.2, 256, 40), { p: [0, 1.1, 0] }), M(0x4f8cff)));
    g.add(part('Ball', geo(new THREE.SphereGeometry(0.22, 48, 32), { p: [0.95, 0.31, 0.2] }), M(0xff6b4a)));
    return { root: g, expect: { kind: 'object', notCat: ['laptop', 'chest', 'furniture', 'robot'], noRoles: true } };
  },
  laptop() {
    const g = new THREE.Group(), scr = box(1.4, 0.9, 0.04, { p: [0, 0.45, 0] }); scr.rotateX(-0.3); scr.translate(0, 0.06, -0.5);
    g.add(part('Laptop base', box(1.4, 0.06, 1.0, { p: [0, 0.03, 0] }), M(0x9aa0a6)));
    g.add(part('Screen', scr, M(0x30343a)));
    return { root: g, expect: { kind: 'object', cat: 'laptop', parts: [{ id: 'Screen', motions: ['flap'], axis: [1, 0, 0] }], still: ['Laptop base'] } };
  },
  'treasure chest'() {
    const g = new THREE.Group();
    g.add(part('Chest body', box(1.2, 0.6, 0.7, { p: [0, 0.3, 0] }), M(0x7a4a22)));
    g.add(part('Lid', box(1.22, 0.15, 0.72, { p: [0, 0.68, 0] }), M(0x8a5a2a)));
    return { root: g, expect: { kind: 'object', cat: 'chest', parts: [{ id: 'Lid', motions: ['flap'], axis: [1, 0, 0] }], still: ['Chest body'] } };
  },
  cabinet() {
    const g = new THREE.Group();
    g.add(part('Cabinet body', box(1.2, 1.6, 0.5, { p: [0, 0.8, 0] }), M(0xc8a070)));
    g.add(part('Door left', box(0.58, 0.8, 0.03, { p: [-0.3, 1.15, 0.265] }), M(0xb08850)));
    g.add(part('Door right', box(0.58, 0.8, 0.03, { p: [0.3, 1.15, 0.265] }), M(0xb08850)));
    g.add(part('Drawer top', box(1.16, 0.3, 0.45, { p: [0, 0.55, 0.055] }), M(0xb08850)));
    g.add(part('Drawer bottom', box(1.16, 0.3, 0.45, { p: [0, 0.2, 0.055] }), M(0xb08850)));
    return { root: g, expect: { kind: 'object', cat: 'furniture', parts: [{ id: 'Door left', motions: ['flap'], axis: [0, 1, 0] }, { id: 'Door right', motions: ['flap'], axis: [0, 1, 0] }, { id: 'Drawer top', motions: ['slide'] }, { id: 'Drawer bottom', motions: ['slide'] }], still: ['Cabinet body'] } };
  },
  'security camera'() {
    const g = new THREE.Group();
    g.add(part('Wall mount', merge([box(0.3, 0.4, 0.05, { p: [0, 0, 0] }), box(0.06, 0.06, 0.3, { p: [0, 0, 0.17] })]), M(0xdddddd)));
    g.add(part('Camera head', merge([box(0.25, 0.22, 0.5, { p: [0, 0.05, 0.5] }), cyl(0.08, 0.05, { r: [Math.PI / 2, 0, 0], p: [0, 0.05, 0.77] })]), M(0xf0f0f0)));
    return { root: g, expect: { namedOnly: true, kind: 'object', cat: 'camera', parts: [{ id: 'Camera head', motions: ['swing'], axis: [0, 1, 0] }], still: ['Wall mount'] } };
  },
  'robot arm'() {
    const g = new THREE.Group();
    g.add(part('Robot base', cyl(0.45, 0.2, { p: [0, 0.1, 0] }, 32), M(0x444a55)));
    g.add(part('Turret', cyl(0.22, 0.4, { p: [0, 0.4, 0] }, 24), M(0xe0a020)));
    g.add(part('Upper arm', box(0.16, 0.9, 0.16, { p: [0, 1.05, 0] }), M(0xe0a020)));
    g.add(part('Forearm', box(0.8, 0.13, 0.13, { p: [0.38, 1.5, 0] }), M(0xe0a020)));
    g.add(part('Gripper', box(0.14, 0.22, 0.14, { p: [0.85, 1.42, 0] }), M(0x444a55)));
    return { root: g, expect: { kind: 'object', cat: 'robot', parts: [{ id: 'Turret', motions: ['swing'], axis: [0, 1, 0] }, { id: 'Upper arm', motions: ['swing'] }, { id: 'Forearm', motions: ['swing'] }], still: ['Robot base'] } };
  },
  drone() {
    const g = new THREE.Group(), rot = (id, x, z) => g.add(part(id, merge([box(0.5, 0.02, 0.07, { p: [x, 0.34, z] }), box(0.07, 0.02, 0.5, { p: [x, 0.34, z] }), cyl(0.04, 0.06, { p: [x, 0.33, z] })]), M(0x222222)));
    g.add(part('Drone body', merge([box(0.45, 0.16, 0.45, { p: [0, 0.18, 0] }), box(1.3, 0.05, 0.08, { r: [0, Math.PI / 4, 0], p: [0, 0.27, 0] }), box(1.3, 0.05, 0.08, { r: [0, -Math.PI / 4, 0], p: [0, 0.27, 0] })]), M(0xeeeeee)));
    const d = 0.46; rot('Propeller 1', d, d); rot('Propeller 2', -d, d); rot('Propeller 3', d, -d); rot('Propeller 4', -d, -d);
    return { root: g, expect: { kind: 'object', cat: 'drone', parts: ['Propeller 1', 'Propeller 2', 'Propeller 3', 'Propeller 4'].map(id => ({ id, motions: ['spin'], axis: [0, 1, 0], pivot: true })) } };
  },
  airplane() {
    const g = new THREE.Group();
    g.add(part('Fuselage', merge([geo(new THREE.CapsuleGeometry(0.25, 2.6, 6, 16), { r: [Math.PI / 2, 0, 0], p: [0, 0.6, 0] }), box(3.2, 0.06, 0.6, { p: [0, 0.6, 0.2] }), box(1.2, 0.05, 0.35, { p: [0, 0.7, -1.4] }), box(0.05, 0.45, 0.35, { p: [0, 0.95, -1.4] })]), M(0xd8dde3)));
    g.add(part('Propeller', merge([box(0.08, 0.9, 0.03, { p: [0, 0.6, 1.62] }), box(0.9, 0.08, 0.03, { p: [0, 0.6, 1.62] }), cyl(0.07, 0.1, { r: [Math.PI / 2, 0, 0], p: [0, 0.6, 1.6] })]), M(0x222222)));
    return { root: g, expect: { kind: 'object', cat: 'airplane', parts: [{ id: 'Propeller', motions: ['spin'], axis: [0, 0, 1], pivot: true }], still: ['Fuselage'] } };
  },
  boat() {
    const g = new THREE.Group();
    g.add(part('Hull', merge([box(1, 0.5, 3, { p: [0, 0.35, 0] }), box(0.7, 0.45, 0.9, { p: [0, 0.82, -0.3] })]), M(0xf2f2f2)));
    g.add(part('Propeller', merge([box(0.05, 0.3, 0.02, { p: [0, 0.18, -1.55] }), box(0.3, 0.05, 0.02, { p: [0, 0.18, -1.55] })]), M(0xb08d57)));
    return { root: g, expect: { namedOnly: true, kind: 'object', cat: 'boat', parts: [{ id: 'Propeller', motions: ['spin'], axis: [0, 0, 1], pivot: true }], still: ['Hull'] } };
  },
};

export const CASES = Object.keys(B);
/* build a case; anonymous = strip every name (parts become Mesh_0…, the model "Model") */
export function build(name, anonymous) {
  const { root, expect } = B[name](); let i = 0;
  root.name = anonymous ? 'Model' : name;
  root.traverse(o => { if (o.isMesh && anonymous) o.name = 'Mesh_' + i++; });
  return { root, expect, title: anonymous ? 'Model ' + (CASES.indexOf(name) + 1) : name };
}

const near = (v, a, tol = 0.9) => v && Math.abs(new THREE.Vector3(...a).normalize().dot(v.clone().normalize())) >= tol;
/* run one case through Libi (analyse → plan → apply) and score it */
export async function runCase(name, anonymous, { keep = false } = {}) {
  const V = window.__viewer, { root, expect, title } = build(name, anonymous); V.testShow(root, title);
  const L = V.ls(), LST = L.LST; LST.thing = ''; LST.exact = ''; LST.anim = '';
  const t0 = performance.now(); await L.lsAnalyze(); const ms = Math.round(performance.now() - t0);
  const out = { name, anonymous, kind: LST.kind, ms, checks: [], pass: false };
  if (LST.st !== 'plan') { out.checks.push({ what: 'analysis', ok: false, got: LST.st }); return out; }
  await L.lsApply();
  const piecesOf = id => LST.pieces.map((p, i) => i).filter(i => { const p = LST.pieces[i]; return !p.whole && p.mesh && p.mesh.userData.tid === id; });
  const animOf = i => LST.anims.find(a => a.piece === LST.pieces[i]);
  const partBox = id => { let m = null; root.traverse(o => { if (o.userData.tid === id) m = o; }); return m ? new THREE.Box3().setFromObject(m) : null; };
  const fmt = v => v.toArray().map(x => +x.toFixed(2)).join(',');
  out.checks.push({ what: 'kind', want: expect.kind, got: LST.kind, ok: LST.kind === expect.kind });
  if (expect.notCat) out.checks.push({ what: 'not mistaken', want: 'not ' + expect.notCat.join('/'), got: LST.cat || 'not sure', ok: !expect.notCat.includes(LST.cat) });
  if (expect.cat) out.checks.push({ what: 'what it is', want: expect.cat, got: (LST.cat || 'not sure') + (LST.cat ? ' (' + Math.round(LST.catConf * 100) + '%)' : ''), ok: LST.cat === expect.cat });
  for (const e of expect.parts || []) {
    const ids = piecesOf(e.id), bb = partBox(e.id), diag = bb ? bb.getSize(new THREE.Vector3()).length() : 1, c = bb ? bb.getCenter(new THREE.Vector3()) : null;
    let ok = ids.length > 0, got = [];
    for (const i of ids) { const q = LST.plan[i], a = animOf(i); let good = e.motions.includes(q.motion);
      if (good && e.axis && q.motion !== 'none') good = !!a && near(a.axW, e.axis) && (!e.pivot || !c || a.pivW.distanceTo(c) < 0.2 * diag);   // turning parts: right axis, centre inside the part
      got.push(q.motion + (a && a.axW && q.motion === 'spin' ? ' about ' + fmt(a.axW) + (e.pivot && c ? ' at ' + (a.pivW.distanceTo(c) / diag).toFixed(2) + '×size from centre' : '') : '')); ok = ok && good; }
    if (!ok && expect.wholeOk) { const w = LST.plan.find(x => x.whole); if (w && expect.wholeOk.includes(w.motion)) { ok = true; got = ['whole: ' + w.motion]; } }
    out.checks.push({ what: e.id + (ids.length > 1 ? ' (' + ids.length + ' pieces)' : ''), want: e.motions.join('/') + (e.axis ? ' about ' + e.axis.join(',') : ''), got: got.length ? [...new Set(got)].join('; ') : 'not found', ok });
  }
  for (const id of expect.still || []) { const ids = piecesOf(id), m = ids.map(i => LST.plan[i].motion); out.checks.push({ what: id, want: 'still', got: m.length ? [...new Set(m)].join(',') : 'not found', ok: m.length > 0 && m.every(x => x === 'none') }); }
  for (const r of expect.roles || []) { const p = LST.pieces.find(x => x.role === r.role), a = p && LST.anims.find(x => x.piece === p); out.checks.push({ what: r.role + ' rotor', want: 'spin about ' + r.axis.join(','), got: a ? 'spin about ' + a.axW.toArray().map(v => +v.toFixed(2)).join(',') : 'not found', ok: !!a && near(a.axW, r.axis) }); }
  if (expect.noRoles) { const roles = LST.pieces.filter(p => p.role).map(p => p.role); out.checks.push({ what: 'no invented rotors', want: 'none', got: roles.join(',') || 'none', ok: !roles.length }); }
  out.pass = out.checks.every(c => c.ok); out.score = out.checks.filter(c => c.ok).length + '/' + out.checks.length;
  if (!keep) L.LST && window.__viewer.ls().lsStop && window.__viewer.ls().lsStop();
  return out;
}
export async function runAll(onProgress) {
  const res = [];
  for (const n of CASES) for (const anon of [false, true]) { if (anon && B[n]().expect.namedOnly) continue; const r = await runCase(n, anon); res.push(r); if (onProgress) onProgress(r, res.length, CASES.length * 2 - CASES.filter(n => B[n]().expect.namedOnly).length); await new Promise(z => setTimeout(z, 30)); }
  return res;
}
