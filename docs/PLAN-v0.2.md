# Plan — v0.2 Personal 3D Asset Library

## 1. Analysis of the current code (v0.1, `index.html`, ~565 lines, one ES module)

| Component | What it does | Treatment in v0.2 |
|---|---|---|
| Renderer/scene/camera/OrbitControls | Core viewer, render-on-demand loop | **Keep.** Add `alpha:true` (for transparent PNG) and a 2nd render pass for overlays |
| `loadFiles()` | Picks a main file, parses it, calls `show()` | **Split**: parsing becomes `parseModel(files)` (reused by import, thumbnails and open-from-library); `loadFiles` becomes the import entry point |
| `show()` | Adds model, computes stats, frames camera, animations | **Extend** (stats, inspectors, asset context). Framing/animation code untouched |
| Display options (shading, wireframe, grid, axes, rotate, brightness, background) | Panel controls | **Keep.** Wireframe gains a colour (uniform-colour override) |
| Panel (side panel / bottom sheet) | All viewer controls | **Extend** with tabs: View (existing) · Materials · Textures. Topology + Export sections added to View |
| Drag & drop, file input | Opens files directly | **Redirect** to the permanent import workflow |

Only `index.html` (+ `docs/`, `DEVLOG.md`) changes. Single file is kept so the published page and the repo stay identical.

## 2. Architecture additions

- **Storage (IndexedDB `asset-library`)** — stores: `assets` (metadata), `blobs` (original files incl. sidecars), `thumbs` (hero/front/side/top), `collections`. One record per asset in `blobs`/`thumbs`, so delete/import are single atomic transactions. Memory fallback + warning banner if IndexedDB is unavailable.
- **Import** — group dropped files into assets (model + referenced sidecars: .mtl, .bin, textures), parse → stats → thumbnails → store → dispose. Per-file errors do not abort the batch.
- **Thumbnails** — rendered with the main WebGL context into a temporary drawing-buffer size, copied to a 2D canvas, saved as transparent WebP/PNG. Camera framed from the model's bounding sphere. Same `snapshot()` core is reused for screenshot export.
- **Library view** — full-screen view (entry point) with sidebar (All / Uncollected / collections), search, sort, grid/list toggle. Viewer is a second view; `#viewer` hash enables the browser Back button.
- **Overlays** — vertices / edges / material highlight are child objects on **layer 1**, drawn in a second pass with no override material, so they work together with Clay/Normals/Wireframe.
- **Inspectors** — material list built from mesh materials; texture list from material slots, with per-image size from glTF JSON / sidecar blobs.

## 3. Build order (one commit per stage)

1. Persistence + import + library (grid/list) + thumbnails + rename/delete + collections + search
2. Material inspector + texture browser (+ large texture preview)
3. Wireframe colour, vertex mode, edge mode
4. Enhanced statistics with units
5. Screenshot export (PNG, transparent, 1K/2K/4K)

## 4. Known constraints (sandbox)

- The library lives in this browser's IndexedDB for the page's origin. It survives refresh/reopen, but is **not synced across devices** and is lost if browser data is cleared. (Planned follow-up: library export/backup.)
- Downloads go through the platform `downloads` capability (user confirms each save).
- No remote fetching: Draco-compressed glTF remains unsupported.
- Vertex/edge overlays of skinned meshes show the bind pose (not live animation).
