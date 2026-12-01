# V3 implementation plan — library management, quality of life, personalisation

Rules: no redesign; reuse the existing single-file architecture (IndexedDB `asset-library-v1`, `lib` state, `renderLibrary/renderGrid/filtered`, `modal()/h()`, inspector tabs, `makeThumbs/regenThumbs`). New data = extra fields on existing records or new `localStorage` keys; **no IndexedDB version bump** unless a feature needs a store (none planned).

## 0. Status check of V2 (read before building V3)

V2 delivered: hierarchy explorer + isolation, usage tracking, Info tab, notes (plain), tags, advanced search, multi-select materials, click-off deselect, side panel handle, screenshot (PNG / transparent / 1-2-4K / save-location).
**Not yet built from V2:** Model Health report (4), UV viewer (3), Render presets (12), Session persistence (14), Asset comparison (11), plus the full texture/material analysis (9, 10). V3 items 5–7 cover the analysis part; V3 "Render Presets" in Settings needs V2's presets, so a small preset system is built as part of the Settings step. Health report, UV viewer, session persistence and comparison stay queued unless the user reprioritises.

## 1. Library scale (applies to everything below)

Today the library loads **all** thumbnails (4 per asset) at start-up and renders **all** cards. With thousands of assets that is slow and memory-hungry. Plan:
- Start-up reads only asset metadata (small records). Thumbnails are loaded **on demand** per visible card (one hero image; the other 3 only when the card is hovered / the asset is opened), through one cached loader with an LRU cap.
- Grid renders in chunks (e.g. 80 cards) with an IntersectionObserver sentinel ("infinite scroll"); list view likewise.
- Filtering/sorting runs on plain arrays with precomputed lower-case search strings (`_hay`) so typing stays instant at 5–10 k assets.
- Sidebar counts are computed in one pass.

## 2. Build order (one commit + DEVLOG + republish per step)

| Step | Items | Notes |
|---|---|---|
| A | **12 Backup & restore (high priority)**, **13 Settings core** | Binary container `.a3dlib` (JSON header + file payload; streamed through Blob parts, so large libraries do not need one giant string). Options: include model files & textures or metadata only. Restore: merge (default) or replace. Covers metadata, collections, tags, notes, favorites, settings, thumbnails. |
| B | **Library scale** (lazy thumbs, chunked rendering) | Foundation for the next steps. |
| C | **3 Favorites**, **1 multi-select + drag & drop**, **4 collection covers** | Favorites = flag on asset + virtual "Favorites" collection. Selection: click / Ctrl-click / Shift-range / Select-all, bulk bar (Add to collection, Favorite, Tag, Delete). Drag selected cards onto a sidebar collection. Cover = image picked from a file or from any asset's thumbnail, stored as a small WebP data blob on the collection record. |
| D | **2 Advanced filtering** | Filter drawer: format chips, ranges for triangles / vertices / file size / dimensions (longest side), collection and tag pickers; all AND-combined with search; active-filter chips and "Clear". |
| E | **8 Rich notes workspace** | `contentEditable` editor + toolbar (headings, size, B/I/U, colour, bullets, numbering, link). Sanitised HTML in `notesHtml` (whitelist), plain-text mirror in `notes` for search; autosave. Existing plain notes migrate on first open. |
| F | **5 Missing resources**, **6 texture analysis**, **7 material usage** | Loader records every URL it could not resolve (textures, .mtl, .bin, other references) → warnings list in the Info tab and a badge on the card. Texture rows: resolution, file size, format, oversize (> 4096) and non-power-of-two warnings. Material rows: type, textures, mesh count, duplicate / unused flags. |
| G | **9 Dashboard**, **10 Storage manager**, **11 Batch thumbnails** | Dashboard view from `lib.assets` (totals, format breakdown, largest, most complex, recent). Storage via `navigator.storage.estimate()` plus summed record sizes per store; actions: clear cache, rebuild thumbnails (asset / collection / library with progress and cancel), optimise database (rewrite fragmented records, drop orphan blobs/thumbs/extras). |
| H | **13 Settings page** (full) | Theme (dark / light / auto), default wireframe colours, preferred units, screenshot defaults, render presets (Studio / Clay / Wireframe / Textured / Unlit / Matcap). Persisted in `localStorage` `viewer.settings`, applied on start, included in backups. |

## 3. Quality gates

`node --check`, element-id audit, `node tools/startup-check.mjs`, unit tests in Node for pure logic (backup container round-trip, filter matching, sanitiser), commit with trailers, DEVLOG, push, republish. Nothing can be browser-tested from the build environment, so each step is kept small and reversible.

## 4. Risks

- Browser storage quota: backups with files can be large; restore writes in small batches and reports failures per asset.
- Rich-text HTML must be sanitised on load and on restore (backups are untrusted input).
- Light theme touches many colours; done through CSS variables only in step H.

## 6. Status (end of 2026-12-01)

All steps A–H are built (backup & restore, library scale, favorites / multi-select / drag & drop / covers, filters, rich notes, missing-resource + texture + material analysis, dashboard / storage / batch thumbnails, settings + render presets). V2 carry-over still open: Model Health score report, UV viewer, session persistence, asset comparison. Everything is untested in a real browser; see DEVLOG for per-step notes.
