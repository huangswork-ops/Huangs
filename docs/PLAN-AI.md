# Libi AI — roadmap (the "V4" AI incorporation)

## Stage 1 (release 8.0) — built
- **Purpose prompt** when a model is opened: *Storage* (AI off) or *Dive deeper* (AI on). Remembered per model; switchable in the Simulation section.
- **Recognition, offline and on-device** (no server, no API): reads the model name, mesh/group names, hierarchy and bounding-box shapes against a built-in knowledge base (17 object kinds, ~20 part types). Gives a confidence figure. If unsure it asks the person ("What is this model?") and learns the answer for that model. Unrecognised meshes can be named one by one.
- **Mesh tour** ("Explore parts"): steps through recognised parts and the largest unrecognised meshes with a caption.
- **Simulation** section: simple animations — spin (rotors, wheels, fans, gears, clock hands), swing/hinge (doors, hood, trunk, lids, laptop screen, flaps, arms), slide (drawers, pistons). Per-part controls (speed/angle/distance, cycle time, axis, reverse), play/pause all, global speed.
- **Click and hold** on a part in the 3D view: pop-up with what it is, what it does and how it is animated.
- **Regeneration**: type what is wrong in plain words ("spins the wrong way", "too fast", "hinge on the other side", "opens too far"); Libi changes the animation and says what it changed. If it cannot understand, it tries another variation. Animation settings are saved per model.

## Limits (honest)
- Recognition is rule-based, not generative: it depends on useful mesh names and sensible shapes. Meshes named "Mesh_001" with no hierarchy will usually need the person's help.
- Animations move whole meshes. A door that is part of the body mesh cannot open.
- Hinge/pivot placement is a good first guess from the bounding box and may need "Not quite right?".

## Possible later stages
- Optional Claude API key for open-ended recognition and explanations.
- Multi-part presets ("open all doors"), simple state machines, exporting an animated GLB/GIF.
