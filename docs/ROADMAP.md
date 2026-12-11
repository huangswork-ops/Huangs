# Libi roadmap

*Last updated 11 December 2026 · Current release v12.9 · The owner adds to this plan over time*

How to read it: work goes in **phases**, and each phase is split into **parts** ("Phase 1 · Part 2"). A part is one release that can be tested on its own. Nothing is started until the owner says go. The phase order can be changed at any time.

**Ground rule for every phase: Libi works on its own.**
- **No outside services:** no dependence on Claude, paid services or any online AI.
- **Own copies:** any open-source code or trained model is copied into the project once, with its licence, never downloaded from someone else's site at runtime.
- **Optional add-ons:** extra features, such as AI, are add-ons. With them off or missing, the rest of the app works as before.
- **Cloud is optional too (local-first):** the cloud and collaboration features in Phase 7 sit on top of the app. Your library always lives on your device first. Libi keeps working offline, syncs when back online, and everything can be exported.
- **No lock-in:** the cloud backend must be open source and able to run on our own server, so no single company can switch Libi off.

**Libi will be commercial.** So:
- only licences that allow commercial use (no "non-commercial" sources);
- the app moves off GitHub Pages before launch, because GitHub's rules don't allow Pages to be used as a commercial software service;
- check the "Libi" name for trademarks.

---

## Phase 1: Independence and offline ← next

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

## Waiting on the owner
1. **Graphics card model,** needed for Phase 5: Windows Task Manager → Performance → GPU.
2. **OK to install a helper program** on the PC (Phase 5).
3. **Own Maya animations and rigged models,** for Phases 4 and 5. Include hard ones to test against.
4. ~~Personal or commercial use~~: **commercial** (decided 11 Dec 2026).
5. **Windows or Mac, and Maya version,** for Phase 2.
6. **Blender and Unreal versions,** for Phase 6.
7. **Budget for running the cloud,** and rough team sizes you expect, for Phase 7.
8. **Company or sole-proprietor details** when going commercial: payments, terms and privacy policy need a legal owner.
