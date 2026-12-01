# Dev Log — Universal 3D Viewer

Newest entries first. Each entry: what changed, why, and any known issues.

## 2026-12-01 — v0.2 Personal Asset Library (work in progress, see test notes)
Plan: `docs/PLAN-v0.2.md`. Existing viewer functionality kept; only `index.html` changed.

**Stage 1 — library**
- Permanent import (IndexedDB: metadata, original files + sidecars, thumbnails, collections). Drag/drop, folder drop, multi-file grouping (model + .mtl/.bin/textures).
- Library is the entry point: grid + list, sort, instant search (name / type / collection), collection sidebar.
- Auto thumbnails (hero, front, side, top) framed from the bounding sphere; hover a grid card to scrub the 4 views.
- Rename (library name only) and Delete (confirmation; removes file, metadata, thumbnails).
- `parseModel()` split out of the old `loadFiles()` and shared by import / thumbnails / open.

**Stage 2 — inspectors**
- Panel tabs: View · Materials · Textures. Material highlight is a layer-1 overlay drawn in a second pass, so it works with Clay/Normals/Wireframe.
- Texture browser with slot filters, resolution, file size (glTF JSON / sidecar sizes) and large preview with R/G/B/A channels.

**Stage 3 — topology**
- Wireframe colour (6 presets + custom). Vertex mode (colour, size). Edge mode (colour, thickness via LineSegments2, crease angle). Surface hide, see-through, presets.

**Stage 4 — statistics**
- Triangles, vertices, meshes, materials, textures, file size; Width/Height/Depth in mm/cm/m. "Model units" is saved per asset.

**Stage 5 — screenshot**
- PNG at 1K/2K/4K (long side), optional transparent background and grid/axes, using the current camera. Saved through the platform `downloads` capability.

### Behaviour changes to be aware of
- Wireframe now draws in one chosen colour (was: each material's own colour) so topology is readable.
- The viewer's Open button is now **Import** (everything opened becomes a library asset).

### Known limitations
- Library lives in this browser's IndexedDB: not synced across devices; cleared if site data is cleared. (Planned: library backup/export.)
- Draco-compressed glTF unsupported. KTX2/DDS textures cannot be previewed.
- Vertex/edge overlays on animated skinned meshes show the bind pose.
- Each PNG save asks for confirmation (platform rule).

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
