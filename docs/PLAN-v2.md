# V2 implementation plan — asset inspection & analysis

Rule for the whole of V2: build on the V1 architecture (single `index.html`, IndexedDB `asset-library-v1`, panel tabs, `modal()` / `h()` helpers, `thumbs`, `extras`, overlays). Nothing in V1 is rewritten; V2 adds code and a few extra fields.

## 0. What V1 already covers (so it is reused, not rebuilt)

| V2 item | Already in V1 | V2 work |
|---|---|---|
| 8 Metadata | name, ext, size, tris, verts, dims, importedAt, thumbnails shown on cards / strip | One "Info" tab: import date, last opened, size, format, dimensions, thumbnails |
| 7 Search | name + extension + collection names | add tags, notes, "format:" style tokens |
| 9 Texture analysis | resolution, size (when known), channels preview | add format, NPOT / large / missing-map warnings |
| 10 Material usage | mesh count per material, highlight | add type, referenced textures, duplicate / unused flags |
| 12 Render presets | Original / Clay / Normals + wireframe | add Studio, Textured, Unlit, Matcap as one-click presets that drive the existing shading override |
| 13 Screenshot | PNG, transparent, 1K/2K/4K, save-location picker | nothing new (verify only) |
| 14 Persistence | library view/sort, display unit | add last asset, camera, render preset, viewer prefs |
| 15 Usage tracking | `importedAt` only | `openCount`, `lastOpenedAt`, library "Recent / Most used / Newly imported" |

## 1. Data model changes (additive, no DB version bump)

Asset record gains optional fields, all defaulted when absent so old records keep working:

- `openCount` (number), `lastOpenedAt` (ms), `notes` (string), `tags` (string[]).

Tags live on the asset (free text, lower-cased for matching, original case kept for display). The set of known tags is derived from assets, so no new store is needed.
Session state (last asset, camera, preset, viewer prefs) goes in `localStorage` key `viewer.session` — small, synchronous, safe to fail.

## 2. UI structure

- Viewer panel tabs become: **View · Scene · Materials · Textures · Report · Info**. Tab bar scrolls horizontally on narrow screens.
  - **Scene**: hierarchy tree + selected-mesh statistics + isolate / show-hide / UV button.
  - **Report**: Model Health score + findings + recommendations.
  - **Info**: metadata, thumbnails, notes, tags.
- Library: sidebar gains **Tags** and **Smart lists** (Recently opened, Most used, Recently imported); search box understands tags and formats.
- UV viewer: a modal window with a 2D canvas (zoom, pan, reset). Comparison: a full-screen overlay launched from the library.

## 3. Build order (each step = one commit, DEVLOG entry, republish)

1. **Mesh hierarchy explorer (1) + isolation (2)** — highest priority.
   - Tree from `currentModel`, skipping overlay helpers (`userData.ov`). Rows: expand/collapse, name, type icon, triangle count, eye (show/hide), isolate.
   - Selecting a node: highlight (reuse the layer-1 highlight overlay), fly camera to its bounding box, show stats (tris, verts, material names, UV yes/no, size).
   - Visibility uses `Object3D.visible`; isolate stores previous visibility and restores it ("Show all" / second click). Visibility is *view* state: it never alters the saved asset, thumbnails or stats; thumbnails and screenshots use current visibility on purpose for screenshots, ignoring it for thumbnails.
2. **Usage tracking (15) + metadata (8)** — fields written in `openAsset`; Info tab; library smart lists.
3. **Notes (5) + tags (6) + advanced search (7)** — notes autosave on blur, tag chips with add/remove, tag filter in sidebar, search tokens across name / collection / tag / format / notes.
4. **Texture analysis (9) + material usage (10)** — extend `buildInspectors` data; warnings: missing maps (e.g. normal map without base colour), > 4096 px "large", non-power-of-two; materials: duplicate (same type + colour + same texture images), unused (no mesh).
5. **Model health (4)** — pure function over inspector data → score out of 100, deductions listed, recommendations.
6. **UV viewer (3)** — draw triangle edges from `geometry.attributes.uv` (+ index) onto a 2D canvas; wrapped 0–1 square, grid, zoom/pan, reset; clear warning when no UVs.
7. **Render presets (12)** — one preset selector: Studio (default lighting), Clay, Wireframe, Textured (base colour only, unlit lighting off), Unlit (MeshBasicMaterial override), Matcap (generated matcap texture). All via `scene.overrideMaterial`, so topology overlays keep working.
8. **Session persistence (14)** — save on change (debounced), restore preset/prefs at start, reopen last asset + camera when the library loads (opt-out toggle).
9. **Asset comparison (11)** — pick two assets; side-by-side hero images + a table with deltas (tris, verts, materials, textures, dimensions) and highlight of the lighter / smaller one.
10. **Final check of screenshot tool (13)** and documentation pass.

## 4. Quality gates for every step

`node --check`, element-id audit, `node tools/startup-check.mjs`, no top-level `let/const` used before declaration by startup code, commit with trailers, DEVLOG entry, push, republish. Performance: tree rendering is lazy per expanded node; analysis runs once per open (not per frame); UV drawing is a single canvas path capped for very dense meshes.

## 5. Known limits

Nothing can be browser-tested from this environment; the user's feedback is the live test. Draco / KTX2 models remain unsupported (V1 limit), so those assets cannot be analysed.
