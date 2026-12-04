# Vendored libraries

`three/` holds the parts of **three.js r187** (MIT, see `three/LICENSE`) that Libi uses, copied unchanged from the
`r187` tag of https://github.com/mrdoob/three.js. Serving them from this site (instead of a CDN) means the page's
Content-Security-Policy only allows scripts from this site, and the app works offline after the first visit.

- `three/examples/jsm/libs/draco/` — Draco geometry decoder (WASM) for compressed glTF.
- `three/examples/jsm/libs/basis/` — Basis/KTX2 texture transcoder. `ktx2_worker.js` is generated: it is the same
  worker body KTX2Loader would put in a `blob:` URL, saved as a file so it runs under its own policy (the transcoder
  compiles small functions at runtime, which the page's CSP forbids).

Web workers (`workers/`) can't use the page's import map, so `workers/loaders/` holds copies of the OBJ, STL and PLY loaders and
BufferGeometryUtils with their `three` import pointed at `vendor/three/build/three.core.js`; `tools/vendor-three.mjs` rewrites them (also FBXLoader + NURBSCurve/NURBSUtils for the FBX worker).

To update: run `tools/vendor-three.mjs` on a checkout of the new tag, regenerate `ktx2_worker.js`, bump `LIB` in
`sw.js`, then test (load a Draco glTF, a KTX2 texture, Libi Studio, AO, edges, the light gizmo, the optimizer).
