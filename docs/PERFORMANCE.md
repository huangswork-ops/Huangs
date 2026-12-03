# Performance rules (apply to every update)

Goal: run smoothly on weak devices, never remove or break a function, and never change how a model looks from where you view it.

## What exists (v8.9)
- **Device tier** (low / mid / high) from memory, cores, mobile flag and GPU name; antialiasing is off on low-tier devices; pixel ratio is capped (1 / 1.5 / 2); shadow maps are capped on Light.
- **Profiles** (Tools → Performance): Auto, Light, Balanced, Quality. Auto follows the device tier.
- **Smart detail (LOD)**: for models above a triangle threshold, meshes above a per-mesh threshold get simplified copies (vertex clustering that keeps real vertices, so UVs / normals / material groups stay exact). A copy is used only when the mesh is so small on screen that triangles would be ~1.6 px or less. Up close the original is always used. The original geometry is put back after every render, so picking, measuring, export, edits and the AI tools never see a copy. Skinned, instanced and morph-target meshes are never simplified.
- **Adaptive resolution**: if frames take too long while moving, resolution steps down (never below the profile minimum) and snaps back to full sharpness when you stop.
- **Optimized copy (v9.0)**: big models (>300k triangles, 150k on Light) get a tree-aware low-poly copy (~15%, adjustable 10–30%): attribute-aware simplification for solid parts, leaf thinning for foliage. Built after import, cached as `opt:<assetId>`, original screenshot stored as `optshot:<assetId>`. View → Model detail toggles Original / Optimized. "Delete original" replaces the library file with the optimized GLB only after a verification re-import; export uses the original until then.
- Rendering is on demand (only when something changed).

## Checklist for each new feature
1. Does it run per frame? Keep it O(visible) and skip work when nothing changed (`needsRender`).
2. Does it allocate per frame (new Vector3, arrays, DOM)? Reuse objects.
3. Does it touch every mesh / vertex? Do it in time slices (see `lodBuild`) so the UI never freezes.
4. Does it add textures, render targets or shadow maps? Respect `perfParams()` caps; dispose on model change.
5. Does it replace `mesh.geometry`? It must restore it, or LOD entries are dropped (check `e.orig === mesh.geometry`).
6. Test with a heavy model on Light profile and note the result in the DEVLOG entry (line starting "Perf:").

- **Shadows & panel (v9.1)**: shadow maps redraw only on change (`shDirty`; camera-only renders skip them). Shadow filter Soft/Fast/Auto (`SHQ`). Bottom-left performance panel shows live numbers; use it (and the shadow-cost test) to measure before and after any lighting or rendering change. Checklist: any new code that changes the scene without calling `needsRender = shDirty = true` will leave stale shadows.
- **Governor (v9.2)**: moving frames aim for ~50 fps; steps: Fast shadows → resolution to 50% → strongest light only → shadows off (`perfFrame`). Display refresh is measured from idle ticks (`PERF.period`). Any change to render resolution must redraw in the same step (`perfApplyRatio`) or the canvas blinks.
- **Studio animations (v9.4)**: the render loop only calls `lsStep` while an animation is playing; it marks shadows dirty only then, so a paused/idle scene stays at on-change rendering.
- **Helicopter split (v9.8)**: one-off triangle analysis on Analyze only; playback is rigid per-piece rotation (2 pieces), so cost is negligible.
- **Wind bending (v9.7)**: vertex-shader displacement on the model's materials + a matching depth material for shadow casters; only active while a Studio animation plays. Heavy shadow casters (leaf cards) double the depth pass cost while it plays — the governor's shadow ladder applies.
