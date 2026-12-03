# Full diagnostics routine

Run after every **major** update, or after every **5 updates** since the last run (counter below).

0. Run `node tools/seal.mjs` before every commit (refreshes the CSP script hashes).
1. Static: extract `<script type="module">` and `node --check`; element-id audit (every `$('id')` exists in the HTML); `node tools/startup-check.mjs` (expect TOP-LEVEL OK).
2. Live load from GitHub Pages / raw source in the built-in browser: no console errors, no failed network requests.
3. Layouts: 375x812, 812x375, 768x1024, desktop. Panels open/close, canvas not covered, model centred, no horizontal scroll.
4. Each library asset opens (GLB, FBX, OBJ, STL): model visible, stats correct, textures/materials listed.
5. Feature sweep: camera presets/Fit, render modes, wireframe, topology, measure/pins/notes, materials + dependency viewer, lighting (presets, add/move/duplicate/delete, undo/redo, rig rotate, shortcuts), composition/turntable, smart collections, contact sheet, screenshot, library search/filters, backup/restore.
6. Install/update: manifest + sw.js reachable, service worker registers, `/app/` page loads, update banner logic.
7. Record findings and fixes in DEVLOG; report honestly, including anything untestable here (real touch, real devices).

**Updates since last full diagnostics: 0** (full diagnostics at v10.1: syntax, startup, element-id audit (only runtime-created ids missing), all 10 library assets open with no errors incl. 480k-triangle models, phone layout, transport bar tests, camera-orbit frame timing) (full diagnostics + load test at v9.5: syntax, startup, element ids, 16-light/240k-tri run) (full diagnostics run at v9.4: syntax, startup, element ids (only dynamic ids missing), live Studio + layout tests) (full diagnostics run at v8.9: syntax, startup, element ids, live LOD + mode tests) (full diagnostics run at v8.5: syntax, startup, element ids, live dependency-viewer test) (reset at v4.1; bump by 1 per update, run at 5)
