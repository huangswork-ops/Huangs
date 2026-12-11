# Libi roadmap

*Last updated 11 December 2026 · Current release v12.9 · The owner adds to this plan over time*

How to read it: work goes in **phases**, and each phase is split into **parts** ("Phase 1 · Part 2"). A part is one release that can be tested on its own. Nothing is started until the owner says go. The phase order can be changed at any time.

## How we work (set 11 December 2026)
1. **One part per update.** Each update is one part, such as "Phase 1 · Part 0", never a whole phase at once. Work on the next part starts only when the owner says **"Next update"**.
2. **Speed and compatibility are checked together on every update.**
   - **Speed:** the Phase 1 Part 0 speed check, compared against the previous release and the Galaxy A52 baseline.
   - **Compatibility:**
     - WebGPU and the WebGL fallback;
     - desktop and phone layouts;
     - the GitHub site and the claude.ai artifact copy;
     - Chrome on the owner's PC.
   - Claude's test setup only has Chromium. Safari (iPhone, iPad, Mac) and Firefox can't be tested on Claude's side, so the owner checks those when a part could affect them.
3. **Test run and diagnostics on every update.**
   - Run the automated tests (desktop and phone layouts) and a live run on the owner's PC.
   - Fix any bugs or related issues found before release, and report them.
   - **Every report ends with a short "What you need to do" list** of checks only the owner can do, such as a phone check, a Maya test, Safari or Firefox, or approving an account.
4. **Release routine:**
   1. seal;
   2. tests;
   3. speed check;
   4. DEVLOG entry;
   5. commit and push;
   6. wait for the GitHub build;
   7. live check on the owner's PC;
   8. publish the artifact;
   9. report.

**Ground rule for every phase: Libi works on its own.**
- **No outside services:** no dependence on Claude, paid services or any online AI.
- **Own copies:** any open-source code or trained model is copied into the project once, with its licence, never downloaded from someone else's site at runtime.
- **Optional add-ons:** extra features, such as AI, are add-ons. With them off or missing, the rest of the app works as before.
- **Cloud is optional too (local-first):** the cloud and collaboration features in Phase 7 sit on top of the app. Your library always lives on your device first. Libi keeps working offline, syncs when back online, and everything can be exported.
- **No lock-in:** the cloud backend must be open source and able to run on our own server, so no single company can switch Libi off.

**Ground rule: light on every device.** Every new feature must keep Libi fast on older phones.
- **Baseline phone: Samsung Galaxy A52 (2021, mid-range).** Every check is measured against this weakest target, so anything faster (such as a Galaxy S20) has room to spare. Very low-end budget phones are not a target.
- On the A52, Libi should open a typical game-ready model and orbit it smoothly at Balanced quality.
- **No cost until used:** each new feature lives in its own file, loaded only when opened. The app's startup size (the main page is about 650 KB today) must not grow with every feature.
- **Zero cost when off:** a feature that isn't switched on adds no work to each frame.
- **Heavy work off the main thread:** analysis such as diffing, finding loose pieces or texture checks runs in background workers, so the view never freezes. The heaviest jobs (AI rigging) run on the owner's PC helper or the cloud, never on a phone.
- **Scaled by device:** Libi's Low / Balanced / High graphics levels also decide feature quality. Low-end devices get lighter versions (fewer pieces, smaller previews, lower recording resolution) or a clear "not on this device" note, instead of lag.
- **Measured before release:** each part is tested on the phone layout and the Low level, with frame time and memory checked against the previous release. A part that makes things slower is fixed before it ships.

**Libi will be commercial.** So:
- only licences that allow commercial use (no "non-commercial" sources);
- the app moves off GitHub Pages before launch, because GitHub's rules don't allow Pages to be used as a commercial software service;
- check the "Libi" name for trademarks.

---

## Phase 1: Independence and offline ← next

**Part 0: Speed check on every release (before any new features)**
- A fixed speed test run on the owner's PC with each release:
  - startup size;
  - time to open the sample models;
  - frame rate during a scripted camera orbit, at Low and High;
  - freezes longer than 50 ms;
  - memory after opening and closing models.
- Results are saved with each release. Anything about 10% worse than the previous release blocks it until fixed.
- Every few releases, a quick check on the baseline phone (a Galaxy A52, or a phone of similar speed) by the owner, or by someone with one, because phone graphics can't be measured remotely.

**Part 1: Fully offline**
- Save every loader and worker (about 7 MB) the first time Libi opens. Today a format's loader is only saved the first time that format is opened, so a never-opened format fails offline.
- Show an "Offline ready ✓" mark in Settings.

**Part 2: Remove unused outside permissions**
- The security settings still allow Wikipedia, Wiktionary and Wikidata, left over from a removed feature. Nothing uses them, so remove them.
- Check again that the app makes no outside requests.

**Part 3: Run without the website**
- A one-click "Libi offline" download that opens from a folder on the owner's PC, with no need for GitHub or the internet.

**Part 4: Protect the library**
- A gentle reminder every couple of weeks to save a library backup (`.a3dlib`), because clearing browser data would erase the library.
- Show when the last backup was made.

---

## Phase 2: Maya Live Link
*Save in Maya and the model updates in Libi a second or two later.*

**Part 1: Libi side**
- A "Live link" option in the Viewer: pick the shared folder once, and Libi checks it about once a second.
- When the file changes, Libi reloads the model and keeps the camera, lighting and open panels as they were.
- **Library:** one entry per Maya scene name, overwritten on every save. A new name in Maya (Save As) makes a new entry.
- Mesh check runs after each update, with a badge if it finds problems such as n-gons.
- A status pill: "Live · car_v2 · updated 2s ago" or "Waiting for Maya…".

**Part 2: Maya script and the switch in Libi**
- `libi_live.py` for Maya 2026 and 2027. It uses only standard `maya.cmds` and the built-in FBX exporter.
- **Setup is one drag into Maya's viewport.** It installs itself and loads on every Maya start. A web page can't install anything in Maya, so this one step is unavoidable.
- **The on/off switch is in Libi:** Libi writes `libi-live.json` into the shared folder. On each save, Maya checks it and exports `<scene name>.fbx` only when it's on. When it's off, the script does nothing.
- A "Connect Maya" guide in Libi has the download and a short animation of the drag.

**Part 3: Testing and release**
- Simulated saves in a browser, then a live test on the owner's PC.
- The Maya script is checked for correct syntax only; its first real run is the owner's.
- Limits:
  - folder watching needs Chrome or Edge on a computer, so it works on the GitHub site but probably not inside the claude.ai artifact;
  - updates happen on save, not on every edit.

**Later parts (ideas, not decided)**
- **Part 4:** optional updates while modelling, without saving. Maya would export a few seconds after you stop working, and this would be off by default.
- **Part 5:** version history, keeping the last few saves to compare.
- **Part 6:** the same link for Blender.

---

## Phase 3: Import and UI polish
*Left over from earlier to-do lists.*

**Part 1: Zip / Sketchfab import revamp**
- Unzip inside the browser and pick the best format in the archive (glTF > FBX > OBJ). **Import the best one only.**
- Connect loose textures to the model automatically by name, then show a short summary of what was connected.

**Part 2: Library polish**
- A tidier Manage menu.
- Better empty states.

**Part 3: Keyboard and phone polish**

---

## Phase 4: Animation library (no AI training)

**Part 1: Clip library and retargeting**
- Ready-made clips stored inside Libi, tagged by kind: human, quadruped, bird and so on.
- Map a model's skeleton to one standard skeleton, recognising Mixamo, Maya HumanIK, Unreal and Unity bone names, so any clip plays on any matching rig.
- **Clip sources:**
  - the owner's own Maya animations (best and safest);
  - open-licence packs, licence checked one by one; CC0 and CC BY are fine, "non-commercial" sources are not (Libi will be commercial).

**Part 2: Simple rules for things that don't walk**
- **Vehicles and machines:** wheels spin, rotors turn, doors swing on their hinges.
- **Trees and plants:** wind sway done on the graphics card.
- Runs in the browser and works offline.

**Part 3: Find clips by typing**
- Type "walk, then wave" and a small language model running in the browser (about 20–30 MB, stored in the project) finds and blends the right clips.
- It's offline and uses no outside AI.

---

## Phase 5: AI auto-rigging (open source, on the owner's PC)

**Part 1: Local helper with an open-source rigging model**
- **Model:** start with **UniRig** (SIGGRAPH 2025, Tsinghua and Tripo), which predicts a skeleton and skin weights for humans, animals and objects. Its successor, SkinTokens, is an alternative to evaluate.
- **Licences** must be checked first. Code and trained model files are kept as our own copy.
- **Hardware:** it needs an NVIDIA graphics card with at least 8 GB of graphics memory, so it runs in a small helper program on the owner's PC, not in the browser. A cloud server is the fallback only if the PC can't run it, and it costs money.

**Part 2: Auto-rig in Libi**
- An "Auto-rig" button sends the mesh to the helper.
- Libi shows the skeleton it creates so the owner can adjust bones, then saves it into the model.
- Rigged models then use the Phase 4 clip library.

**Part 3: Fine-tune on the owner's rigs**
- Teach the rigging model the owner's style using rigs made in Maya.

**Part 4 (optional): New motion**
- Train a model on the clip library that creates motions it hasn't seen, such as "limp nervously".
- Only if earlier parts leave real gaps. It needs thousands of clips and graphics-card time.

---

## Phase 6: Send to Maya, Blender and Unreal
*One click in Libi sends the model, with its animations, into another program. It reuses the Phase 2 shared-folder link, so it could move up right after Phase 2.*

**How it works**
- A **Send to ▸ Maya / Blender / Unreal** button. Libi writes the model into a shared "inbox" folder on the owner's PC.
- A small add-on in each program, set up once, imports whatever arrives.
- Everything is local and offline, and the receiving program has to be open.

**Part 1: Send to button + Blender**
- Blender imports glTF/GLB natively, animations included, and Libi already writes GLB.
- A small Blender add-on watches the inbox and imports.

**Part 2: Libi's own FBX writer**
- Needed because Maya can't import glTF without a third-party plugin (mostly paid), and Unreal's glTF animation import is still unreliable. three.js has no FBX writer, so we write our own.
- Built in three steps:
  1. static meshes, materials and textures;
  2. skinned meshes (skeleton and skin weights);
  3. animation clips.

**Part 3: Maya receiving**
- Added to the same `libi_live.py` from Phase 2, so there's still one install. It imports FBX from the inbox.

**Part 4: Unreal**
- An editor Python script (one-time setup: enable Unreal's Python Editor Script plugin) imports the file.
- It **places the model into the open level** in front of the editor camera, and imports the animations as animation sequences.
- Format: GLB for static models, FBX for animated ones.

**Part 5: Round-trip testing**
- Animated human, animal and vehicle models are sent to all three programs and checked: scale, orientation, materials, bones and clip length.

---

## Phase 7: Cloud library and collaboration
*Your models on every device, and teams working on the same models, like Canva for 3D. Local-first: everything still works offline.*

**Part 1: Decide the backend (no code yet)**
- Pick an open-source backend that can run on our own server later. Supabase is the leading candidate: accounts, a database, file storage and live updates in one, and it can be self-hosted.
- Compare storage and bandwidth costs: 3D files are large, and download traffic usually costs more than storage.
- Choose new hosting for the app.

**Part 2: Accounts and your own devices**
- Sign in with email, Google or Apple.
- The library syncs between your devices. Files are uploaded once, and each device keeps a local copy for offline use.
- Each change becomes a new version, so two devices can never overwrite each other's work by accident.
- A storage meter, plus "keep on this device" / "cloud only" per model to save space on phones.

**Part 3: Workspaces, invites and roles**
- A workspace (team) with an owner who invites people by email or link, with an optional expiry.
- **Roles:** Owner, Editor (upload and change), Commenter (annotate only), Viewer.
- **Share links for clients:** view-only, with no account needed. Optional settings: no download, a watermark, a password.

**Part 4: Upgrade the existing pins and notes for teams**
*Libi already has 3D pins with a note and a done tick, stored on the model. This part builds on them; it isn't a new feature.*
- **Saved camera view:** each pin remembers the view it was made from, and clicking it flies everyone there. Pins don't do this yet.
- **Who and when:** each pin shows its author and time once accounts exist.
- **Replies and @mentions:** a pin becomes a short thread, and the existing done tick becomes "Resolve".
- **Draw-over markup:** sketch on the screen, saved with that pin's view.
- **Measurements in pins:** attach a measurement to a pin so others see the same numbers.
- **Sync:** pins sync through the workspace, and Commenters can add pins without being able to edit the model.
- **No data lost:** existing pins carry over unchanged, and older pins without a saved view still work.

**Part 5: Live together**
- See who's online, with their name and colour on the model where they're looking.
- **Follow mode:** one person presents, and everyone's camera follows theirs. Good for reviews.
- **Live Maya updates for the team:** an artist's Maya save (Phase 2) appears for everyone in the workspace.

**Part 6: Versions and approvals**
- A version history per model. Compare two versions side by side or overlaid, building on today's Original vs Optimized switch.
- **Review status:** In review → Changes requested → Approved, with who approved and when.
- An activity feed and notifications (in the app and by email).

**Part 7: Going commercial**
- Plans: Free (small storage, few collaborators), Pro and Team. Payments through a payment provider.
- **Legal:**
  - terms of service and a privacy policy, covering Singapore's PDPA and the EU's GDPR for overseas users;
  - account deletion and data export;
  - a way to report abuse.
- **Security:**
  - private by default;
  - files encrypted in storage;
  - permissions checked on the server, not just in the app.

---

## Phase 8: Viewing tools
*Ways to look at, check and show off models.*

**Part 1: Exploded view, works on combined models too (Medium: finding pieces runs once in a background worker, and small pieces are grouped on Low)**
- **Separate meshes:** parts slide apart from the model's centre with a slider, so hidden and inner parts become visible.
- **Fully combined models:** even when everything is one merged mesh, Libi finds the loose pieces inside it: groups of faces that don't share vertices, such as a wheel, bolt or seat that was combined but never welded. Each piece explodes on its own.
  - This uses the same welded-topology analysis Mesh check already runs in the background.
  - Pieces that really were welded together stay as one, because there's nothing to separate.
  - Tiny bits, such as many small bolts, are grouped so the view stays readable.
- **From the Scene section:** pick any group in the hierarchy to explode only that group, or just its children, while the rest stays put or fades to a ghost like the existing tap-to-focus.
- **Errors on each piece:** Mesh check results (n-gons, holes, flipped faces and so on) are marked on each exploded piece, with a count per piece in the Scene list. Hidden inner meshes can be checked too.
- **Works with the Live link (Phase 2):** after a Maya save, the explode settings and the selected group stay as they were, so you can watch hidden meshes update as you work.
- A "Collapse" button returns everything to its place. Nothing is changed on the model itself.

**Part 2: Section cut**
- A clipping plane that slices through the model to show the inside. It can be moved and rotated, with a coloured cap where it cuts.

**Part 3: Game-artist checks**
- A UV checker pattern, a texel density view, and a polycount heatmap showing where the heavy parts are.
- These pair with Model health and Mesh check.

**Part 4: Turntable export (Medium: on demand only, and phones record at lower resolution)**
- One click records a spinning MP4 or GIF, using the same frame-by-frame method that made the Libi ad.

**Part 5: Better screenshots and backgrounds**
- Transparent and high-resolution screenshots.
- Background choices: gradient, solid colour, or a photo-style environment.

**Part 6: AR on phones (Medium, phones that support AR only)**
- Place the model in your room through the phone camera, for client reviews.

**Part 7: Batch tools in the Library**
- Optimise, convert or check many models at once.

---

## Phase 9: UI refresh
*Making the existing app faster and clearer to use. Separate from Phase 3's leftover polish.*

**Part 1: Lighting**
- Presets as picture tiles showing a preview of each mood, instead of a text list.
- A quick mood strip of 5–6 favourite presets along the bottom of the viewer.
- A simpler Lighting panel: presets and lights first, with Rotate whole rig, Directions and the keyboard hints under "Advanced".

**Part 2: Viewer controls**
- Icon buttons with tooltips for Measure, Add pin, Clear and Screenshot.
- Display modes (Studio, Clay, Wireframe, Normals) as one-tap buttons instead of a dropdown.
- A slimmer stats bar: one small "16K tris" chip that expands on tap.

**Part 3: Consistency and first run**
- One name everywhere: the viewer header still says "Universal 3D Viewer".
- A first-run welcome: a 3-step tour, plus "Try a sample model" in the empty library.

**Part 4: Power-user tools**
- Command search (Ctrl+K): type "wireframe", "golden hour" or "health" to jump to anything.
- Undo and redo for every change, not just materials.

---

## Phase 10: Pro workflow and client features
*Weight on a low-end phone is noted for each part: **Light** means no noticeable cost; **Medium** means it runs in the background or only when opened; **Heavy** means a reduced version on Low, or desktop only.*

**Part 1: Version diff (Medium)**
- Compare two saves: green for added geometry, red for removed, yellow for moved.
- The comparison runs in a background worker, once per pair. On Low it shows changed parts only, not per-vertex colour.

**Part 2: Comments that appear in Maya (Light)**
- A pin made in Libi shows in Maya at the same spot, as a locator with the note, through the Live link script.
- No cost in Libi beyond writing a small file.

**Part 3: Progress time-lapse (Medium, desktop first)**
- The Live link keeps a small snapshot of each save, and Libi turns them into a time-lapse video.
- It only records while the Live link is on, using small images. Making the video is on demand, and phones get a lower resolution.

**Part 4: Engine preflight check (Light)**
- Before sending to Unreal or Unity, check names (SM_, SK_, T_), pivot, scale units, forward axis and texture sizes, with one-click fixes where possible.
- It reuses Model health measurements and runs only when asked.

**Part 5: Texture inspector (Light to Medium)**
- View each map and channel, catch wrong colour settings (such as a normal map set as colour), find duplicates, and see memory per map.
- Textures are previewed at reduced size, and nothing is decoded until the inspector is opened.

**Part 6: Material variants and client configurator (Light)**
- Save colourways and switch them with one tap. Shared as a link, this is a product configurator for clients.
- Switching only swaps material settings; the model isn't reloaded.

**Part 7: Presentation mode (Light)**
- Save camera shots in order and play them with smooth moves, like slides in 3D. Works with Follow mode (Phase 7).

**Part 8: Embed on websites (Light)**
- A code snippet that puts a small, view-only Libi player on a portfolio or shop page.
- The embed loads only the viewer, without the library or editing tools.

**Part 9: Asset licence tags (Light)**
- Record each model's source and licence (own work, CC0, bought, client-owned).
- Libi warns before exporting or sharing something you're not allowed to.

---

## Waiting on the owner
1. **Graphics card model,** needed for Phase 5: Windows Task Manager → Performance → GPU.
2. **OK to install a helper program** on the PC (Phase 5).
3. **Own Maya animations and rigged models,** for Phases 4 and 5. Include hard ones to test against.
4. ~~Personal or commercial use~~: **commercial** (decided 11 Dec 2026).
5. **Windows or Mac, and Maya version,** for Phase 2.
6. **Blender and Unreal versions,** for Phase 6.
7. **Budget for running the cloud,** and rough team sizes you expect, for Phase 7.
8. **Company or sole-proprietor details** when going commercial: payments, terms and privacy policy need a legal owner.
