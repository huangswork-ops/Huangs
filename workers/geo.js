/* Libi geometry worker: splits a mesh into connected pieces off the main thread, so analysing a big model does not freeze the page.
   Same algorithm as lsComps in index.html (welded-vertex union-find). Input: xyz Float32Array, optional index, bbox. */
self.onmessage = e => {
  const { id, xyz, index, min, size } = e.data;
  try {
    const n = xyz.length / 3, T = ((index ? index.length : n) / 3) | 0, qs = 99999 / Math.max(1e-9, Math.max(size[0], size[1], size[2]));
    const w = new Int32Array(n), map = new Map(); let k = 0;
    for (let i = 0; i < n; i++) { const key = ((Math.round((xyz[i * 3] - min[0]) * qs) * 100003) + Math.round((xyz[i * 3 + 1] - min[1]) * qs)) * 100003 + Math.round((xyz[i * 3 + 2] - min[2]) * qs); let v = map.get(key); if (v === undefined) { v = k++; map.set(key, v); } w[i] = v; }
    const par = new Int32Array(k); for (let i = 0; i < k; i++) par[i] = i;
    const find = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
    const vi = j => index ? index[j] : j;
    for (let t = 0; t < T; t++) { const a = find(w[vi(t * 3)]), b = find(w[vi(t * 3 + 1)]), c = find(w[vi(t * 3 + 2)]); if (a !== b) par[b] = a; const r = find(a); if (c !== r) par[c] = r; }
    const ids = new Map(), comp = new Int32Array(T), cnt = [], box = [];
    for (let t = 0; t < T; t++) {
      const r = find(w[vi(t * 3)]); let c = ids.get(r);
      if (c === undefined) { c = cnt.length; ids.set(r, c); cnt.push(0); box.push(Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity); }
      comp[t] = c; cnt[c]++; const o = c * 6;
      for (let q = 0; q < 3; q++) { const v = vi(t * 3 + q) * 3; for (let d = 0; d < 3; d++) { const x = xyz[v + d]; if (x < box[o + d]) box[o + d] = x; if (x > box[o + 3 + d]) box[o + 3 + d] = x; } }
    }
    const boxes = new Float32Array(box), counts = new Int32Array(cnt);
    self.postMessage({ id, comp, counts, boxes }, [comp.buffer, counts.buffer, boxes.buffer]);
  } catch (err) { self.postMessage({ id, error: String(err && err.message || err) }); }
};
