# Maya Live Link: plan

*Saved 11 December 2026 · Status: Phase 1 planned, not started*

Goal: save in Maya and see the model update in Libi a second or two later, with Libi keeping the latest version in the Library.

## Phase 1: save-to-Libi link (planned)

### One-time setup in Maya
- Libi's "Connect Maya" guide offers `libi_live.py` to download and shows a short animation of the next step.
- The user drags the file into Maya's viewport once. It installs itself and loads every time Maya starts. No shelf button, no manual copying.
- Built for Maya 2026 and 2027. It uses only standard `maya.cmds` and the built-in FBX exporter, so later versions should keep working.
- Why a setup step is needed: a web page can't install or run anything inside Maya. Maya has to accept the link once, from the inside.

### The on/off switch lives in Libi
- Libi's **Live link: On** button writes a small switch file (`libi-live.json`) into the shared folder; **Off** updates it.
- On each Maya save, the script reads the switch. If it's on, the script exports `<scene name>.fbx` into the folder. If it's off, the script does nothing, so Maya is never slowed down.

### Libi side
- The user picks the shared folder once, and Libi remembers it. Chrome may ask to allow access again after a restart.
- Libi checks the folder about once a second. When the FBX changes, it reloads the model and keeps the camera, lighting and open panels as they were.
- **Library:** each Maya scene name has one Library entry, overwritten on every save. A new scene name in Maya (Save As) makes a new entry.
- Mesh check runs automatically after each update, with a badge if it finds problems such as n-gons.
- A status pill shows either "Live · car_v2 · updated 2s ago" or "Waiting for Maya…".

### Limits
- **Browser:** folder watching needs Chrome or Edge on a computer. It works on the GitHub site, but probably not inside the claude.ai artifact.
- **Speed:** updates happen on save, not on every edit. Big scenes take a few seconds to export.
- **Testing:** the Maya script can't be run on Claude's side, so its first real test is the user's.

### Testing and delivery
- The Libi side will be tested with simulated saves in a browser, then live on the owner's PC.
- The Maya script will be checked for correct syntax, and install steps will be written.
- Then deploy to the GitHub site and update the artifact.

## Later phases (ideas, not decided)
- **Phase 2:** optional updates while modelling, without saving. Maya would export a few seconds after you stop working, and this would be off by default.
- **Phase 3:** a version history in Libi, keeping the last few saves to compare.
- **Phase 4:** the same link for Blender.
