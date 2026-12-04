/* Model optimizer core (meshoptimizer edge collapse + leaf thinning). Shared by the page and workers/opt.js: the worker runs it off the
   main thread; the page imports the same file only if module workers are unavailable. Moved out of index.html in v10.4 unchanged,
   except that material checks (alpha / leaf names) arrive precomputed as mats[i].alphaish. */
import { BufferGeometry, BufferAttribute } from '../vendor/three/build/three.core.js';
import * as BU from './loaders/BufferGeometryUtils.js';
import { MeshoptSimplifier } from '../vendor/three/examples/jsm/libs/meshopt_simplifier.module.js';
const pfTick = () => new Promise(r => setTimeout(r, 0));
let ENG;
async function engine() { if (ENG === undefined) { try { await MeshoptSimplifier.ready; ENG = MeshoptSimplifier.supported ? MeshoptSimplifier : null; } catch (e) { console.warn('optimizer engine', e); ENG = null; } } return ENG; }
export async function optBuildCore(src, mats, keep, prog) {
  const M = await engine(); if (!M) return null;
  let geo = src, tmp = null;
  if (!geo.index) { tmp = BU.mergeVertices(geo); tmp.groups = (geo.groups || []).map(g => ({ start: g.start, count: g.count, materialIndex: g.materialIndex })); geo = tmp; await pfTick(); }
  const pa = geo.attributes.position, n = pa.count, P = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { P[i * 3] = pa.getX(i); P[i * 3 + 1] = pa.getY(i); P[i * 3 + 2] = pa.getZ(i); }
  const ia = geo.index.array, idx = ia instanceof Uint32Array ? ia : Uint32Array.from(ia);
  const remap = M.generatePositionRemap(P, 3); await pfTick();
  const groups = geo.groups && geo.groups.length ? geo.groups : [{ start: 0, count: idx.length, materialIndex: 0 }];
  const nm = geo.attributes.normal, uv = geo.attributes.uv; let A = null;
  const outIdx = [], outGroups = []; const stat = { leaf: 0, solid: 0 }; let diag0 = 0;
  for (let gi = 0; gi < groups.length; gi++) {
    const g = groups[gi], t0 = (g.start / 3) | 0, T = Math.min((idx.length / 3) | 0, t0 + ((g.count / 3) | 0)) - t0, mat = mats[g.materialIndex] || mats[0];
    if (prog) prog((gi + 0.05) / groups.length, 'Analysing…');
    let res = null;
    if (T < 120) res = idx.slice(t0 * 3, (t0 + T) * 3);
    else {
      const parent = new Int32Array(n); for (let i = 0; i < n; i++) parent[i] = i;
      const find = a => { while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; } return a; };
      for (let t = t0; t < t0 + T; t++) { const a = find(remap[idx[t * 3]]), b = find(remap[idx[t * 3 + 1]]), c = find(remap[idx[t * 3 + 2]]); if (a !== b) parent[b] = a; const r2 = find(a); const c2 = find(remap[idx[t * 3 + 2]]); if (r2 !== c2) parent[c2] = r2; }
      let comps = 0; const seen = new Uint8Array(n); for (let t = t0; t < t0 + T; t++) { const r = find(remap[idx[t * 3]]); if (!seen[r]) { seen[r] = 1; comps++; } }
      const alphaish = !!mat && !!mat.alphaish;
      // per-component size: only SMALL pieces (leaves) may ever be thinned; trunk, branches and other big structure are always simplified in place, never dropped
      if (!diag0) { let x0 = 1e30, y0 = 1e30, z0 = 1e30, x1 = -1e30, y1 = -1e30, z1 = -1e30; for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; } diag0 = Math.hypot(x1 - x0, y1 - y0, z1 - z0) || 1; }
      const diag = diag0, ct = new Uint32Array(n), bx0 = new Float32Array(n).fill(1e30), by0 = new Float32Array(n).fill(1e30), bz0 = new Float32Array(n).fill(1e30), bx1 = new Float32Array(n).fill(-1e30), by1 = new Float32Array(n).fill(-1e30), bz1 = new Float32Array(n).fill(-1e30);
      for (let t = t0; t < t0 + T; t++) { const r = find(remap[idx[t * 3]]); ct[r]++; for (let k = 0; k < 3; k++) { const v = idx[t * 3 + k] * 3, x = P[v], y = P[v + 1], z = P[v + 2]; if (x < bx0[r]) bx0[r] = x; if (x > bx1[r]) bx1[r] = x; if (y < by0[r]) by0[r] = y; if (y > by1[r]) by1[r] = y; if (z < bz0[r]) bz0[r] = z; if (z > bz1[r]) bz1[r] = z; } }
      const isLeaf = r => ct[r] <= (alphaish ? 200 : 40) && Math.hypot(bx1[r] - bx0[r], by1[r] - by0[r], bz1[r] - bz0[r]) <= 0.06 * diag;
      let lc = 0, lt = 0; for (let t = t0; t < t0 + T; t++) { const r = find(remap[idx[t * 3]]); if (isLeaf(r)) { lt++; if (!seen[r + 0] || seen[r] === 1) { seen[r] = 2; lc++; } } }
      const leafy = (alphaish && lc >= 20 && lt / Math.max(1, lc) <= 200) || (lc >= 300 && lt / Math.max(1, lc) <= 24);
      await pfTick();
      const ensureA = () => { if (!A) { A = new Float32Array(n * 5); for (let i = 0; i < n; i++) { if (nm) { A[i * 5] = nm.getX(i); A[i * 5 + 1] = nm.getY(i); A[i * 5 + 2] = nm.getZ(i); } if (uv) { A[i * 5 + 3] = uv.getX(i); A[i * 5 + 4] = uv.getY(i); } } } };
      const solidSimp = sub0 => {
        if (sub0.length < 36) return sub0; ensureA();
        const target = Math.max(12, Math.floor(sub0.length / 3 * keep)) * 3, sc = M.getScale(P, 3) || 1;
        const out = M.simplifyWithAttributes(sub0, P, 3, A, 5, [0.5, 0.5, 0.5, 1, 1], null, target, 0.006 * sc, ['Sparse', 'ErrorAbsolute', 'LockBorder']);
        return out[0] && out[0].length >= 12 && out[0].length < sub0.length ? out[0] : sub0;
      };
      const leafProc = (sub, Tn, comps2) => {
        ensureA(); const mean = Tn / Math.max(1, comps2);
        if (mean > 3) {   // leaves modelled with many triangles: simplify every leaf (within ~15% of its own size) before dropping any
          let areaAll = 0; for (let t = 0; t < Tn; t++) { const a = sub[t * 3] * 3, b = sub[t * 3 + 1] * 3, c = sub[t * 3 + 2] * 3; const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; areaAll += 0.5 * Math.sqrt(x * x + y * y + z * z); }
          const leafSize = Math.sqrt(areaAll / Math.max(1, comps2));
          try { const out = M.simplifyWithAttributes(sub, P, 3, A, 5, [0.5, 0.5, 0.5, 1, 1], null, Math.max(12, Math.floor(Tn * keep)) * 3, 0.15 * leafSize, ['Sparse', 'ErrorAbsolute']); if (out[0] && out[0].length >= 12 && out[0].length < sub.length) sub = out[0]; } catch (e) { console.warn('leaf simplify', e); }
        }
        const Tl = sub.length / 3, frac = Math.min(1, (Tn * keep) / Math.max(1, Tl)), kept = []; let aTot = 0, aKept = 0;
        const triArea = t => { const a = sub[t * 3] * 3, b = sub[t * 3 + 1] * 3, c = sub[t * 3 + 2] * 3; const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; return 0.5 * Math.sqrt(x * x + y * y + z * z); };
        if (frac >= 0.97) return sub;
        const sel = r => (Math.imul(r + 1, 2654435761) >>> 0) / 4294967296 < frac;
        const cx = new Float32Array(n), cy = new Float32Array(n), cz = new Float32Array(n), cn = new Uint32Array(n);
        for (let t = 0; t < Tl; t++) { const r = find(remap[sub[t * 3]]), ar = triArea(t); aTot += ar; if (!sel(r)) continue; aKept += ar; kept.push(t, r); for (let k = 0; k < 3; k++) { const v = sub[t * 3 + k] * 3; cx[r] += P[v]; cy[r] += P[v + 1]; cz[r] += P[v + 2]; cn[r]++; } }
        if (!kept.length) return sub;
        const s = Math.min(2.2, Math.max(1, Math.sqrt(aTot / Math.max(1e-12, aKept)))), done = new Uint8Array(n), res2 = new Uint32Array(kept.length / 2 * 3);
        for (let q = 0, o = 0; q < kept.length; q += 2, o += 3) { const t = kept[q], r = kept[q + 1], k0 = cn[r] || 1, ox = cx[r] / k0, oy = cy[r] / k0, oz = cz[r] / k0; for (let k = 0; k < 3; k++) { const vi = sub[t * 3 + k]; res2[o + k] = vi; if (!done[vi]) { done[vi] = 1; const v = vi * 3; P[v] = ox + s * (P[v] - ox); P[v + 1] = oy + s * (P[v + 1] - oy); P[v + 2] = oz + s * (P[v + 2] - oz); } } }
        return res2;
      };
      if (prog) prog((gi + 0.4) / groups.length, leafy ? 'Simplifying leaves…' : 'Simplifying…'); await pfTick();
      if (leafy) {
        const L = [], S = []; for (let t = t0; t < t0 + T; t++) { const r = find(remap[idx[t * 3]]); (isLeaf(r) ? L : S).push(idx[t * 3], idx[t * 3 + 1], idx[t * 3 + 2]); }
        const lres = leafProc(Uint32Array.from(L), L.length / 3, lc), sres = S.length ? solidSimp(Uint32Array.from(S)) : new Uint32Array(0);
        res = new Uint32Array(lres.length + sres.length); res.set(sres, 0); res.set(lres, sres.length); stat.leaf += L.length / 3; stat.solid += S.length / 3;
      } else { res = solidSimp(idx.slice(t0 * 3, (t0 + T) * 3)); stat.solid += T; }
    }
    outGroups.push({ start: outIdx.length ? 0 : 0, parts: res, mi: g.materialIndex }); outIdx.push(res);
    if (prog) prog((gi + 1) / groups.length, '');
    await pfTick();
  }
  // compact: keep only vertices that are still used
  const used = new Int32Array(n).fill(-1); let R = 0;
  for (const r of outIdx) for (let i = 0; i < r.length; i++) if (used[r[i]] < 0) used[r[i]] = R++;
  if (!R) return null;
  const out = new BufferGeometry();
  for (const name of Object.keys(geo.attributes)) {
    const at = geo.attributes[name], isz = at.itemSize, Ctor = (at.array && at.array.constructor) || Float32Array, arr = new Ctor(R * isz);
    for (let v = 0; v < n; v++) { const w = used[v]; if (w < 0) continue; if (name === 'position') { arr[w * 3] = P[v * 3]; arr[w * 3 + 1] = P[v * 3 + 1]; arr[w * 3 + 2] = P[v * 3 + 2]; } else { arr[w * isz] = at.getX(v); if (isz > 1) arr[w * isz + 1] = at.getY(v); if (isz > 2) arr[w * isz + 2] = at.getZ(v); if (isz > 3) arr[w * isz + 3] = at.getW(v); } }
    out.setAttribute(name, new BufferAttribute(arr, isz, at.normalized));
  }
  let total = 0; outIdx.forEach(r => { total += r.length; });
  const fin = R > 65535 ? new Uint32Array(total) : new Uint16Array(total); let o = 0;
  const hasGroups = geo.groups && geo.groups.length;
  outIdx.forEach((r, gi) => { const s0 = o; for (let i = 0; i < r.length; i++) fin[o++] = used[r[i]]; if (hasGroups) out.addGroup(s0, r.length, groups[gi].materialIndex); });
  out.setIndex(new BufferAttribute(fin, 1));
  out.computeBoundingBox(); out.computeBoundingSphere(); if (tmp) tmp.dispose();
  out.userData.optStat = stat; return out;
}
