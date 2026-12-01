# Dev Log — Universal 3D Viewer

Newest entries first. Each entry: what changed, why, and any known issues.

## 2026-12-01 — v0.1 initial release
- Single-file viewer (`index.html`) built on three.js 0.160 (loaded from jsDelivr via import map).
- Formats: GLB/glTF, OBJ+MTL, STL, PLY, FBX, DAE, 3MF. Loaders are lazy-imported.
- Multi-file loading: sibling textures/.bin matched by filename.
- Controls: orbit/pan/zoom, touch gestures, double-tap/click to refit, view presets.
- Display: shading modes (original/clay/normals), wireframe, grid, axes, auto-rotate, brightness, background.
- glTF/FBX/DAE animation playback; model stats panel.
- Responsive UI: side panel on desktop, bottom sheet on mobile.
- Published as a private artifact page.

### Known limitations
- Draco-compressed glTF unsupported (decoder fetch blocked by the page sandbox).
- No screenshot/export (downloads blocked in sandbox).
- Needs internet for the CDN.
- Not yet tested with real models or on physical mobile devices.
