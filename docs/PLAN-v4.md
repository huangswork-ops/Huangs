# V4 plan — "make it unique" features (2026-12-01)

Built on the existing architecture (single file, IndexedDB, overlay pass, panel groups). No rewrites; each feature is additive and removable.

## Stage 1 (v1.9)
1. **Model health + budgets** — Info tab section. Target Web / Mobile / Desktop, checks (triangles, meshes, materials, textures, max texture size, GPU texture memory, file size, missing resources, UVs) each pass/warn/fail with value vs limit, 0–100 score and a verdict. Pure function of data we already have (asset record + texture inspector). Target remembered in localStorage.
2. **Scale reference + measure** — View panel "Tools" group. Ghost references (person 175 cm, door, car, mug) placed beside the model at real size (uses the asset unit). Measure tool: click two points on the model → distance in cm drawn in the overlay pass with an HTML label; list with delete.
3. **3D pins** — pin tool: click on the model, type a note. Stored on the asset (`pins`, model-local coordinates + face normal), included in backups (sanitised), numbered markers projected each frame, hidden when facing away; list with fly-to / delete.

## Stage 2 (v2.0)
4. **Compare mode** — load a second asset beside the current one at true real-world scale; stats diff table.
5. **Search by colour + similar** — dominant palette from hero thumbnail (stored `palette`), colour filter chip + colour words in search; "Find similar" (format, triangle count, size, palette).

## Stage 3 (v2.1)
6. **Smart collections** — saved filter rules that fill themselves.
7. **Turntable export (WebM) + collection contact sheet (PNG)**.

Each stage: DEVLOG entry, commit, push, publish, browser test (load from GitHub API into a clean page).
