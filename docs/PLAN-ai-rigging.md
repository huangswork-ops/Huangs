# AI rigging and animation: plan

*Saved 11 December 2026 · Status: planned, not started · Waiting on: the owner's graphics card model*

## Ground rule: Libi works on its own
- **No outside services:** Libi must never need Claude, a paid service or any other online AI to work. Every AI feature is an optional add-on. With it switched off or missing, the rest of the app works exactly as before.
- **Own copies of everything:** any open-source code or trained model we use is copied into the project once, with its licence. Libi never downloads it at runtime from someone else's site, so a project shutting down or a model being deleted can't break Libi.
- **Offline:** once set up, the AI features run on the owner's own PC.

## Phase 1: animation library and retargeting (no AI training)
- Ready-made clips are stored inside Libi, tagged by kind: human, quadruped, bird and so on.
- Libi maps a model's skeleton to one standard skeleton, so it recognises the naming used by Mixamo, Maya HumanIK, Unreal and Unity. Any clip can then play on any matching rig.
- **Clip sources:**
  - the owner's own Maya animations (best and safest);
  - open-licence packs, licence checked one by one; CC0 and CC BY are fine, but "non-commercial" sources only if Libi stays personal.

## Phase 2: simple rules for things that don't walk
- **Vehicles and machines:** wheels spin, rotors turn, doors swing on their hinges.
- **Trees and plants:** wind sway done on the graphics card.
- This runs in the browser, works offline, and needs no training.

## Phase 3: auto-rigging unrigged models (open-source AI)
- **Model:** start with **UniRig** (SIGGRAPH 2025, Tsinghua and Tripo), an open-source model that predicts a skeleton and skin weights for humans, animals and objects. Its newer successor, SkinTokens, is an alternative to evaluate.
- **Licence:** both licences must be checked before use.
- **Hardware:** it needs an NVIDIA graphics card with at least 8 GB of graphics memory, so it can't run in a browser. It would run in a small **helper program on the owner's PC**, which Libi talks to over the local network. A cloud server is the fallback only if the PC can't run it, and it costs money.
- **In Libi:** "Auto-rig" sends the mesh to the helper. Libi shows the skeleton it creates so the owner can adjust bones, then saves it into the model.
- The code and trained model files are kept in our own copy, per the ground rule.

## Phase 4: fine-tune on the owner's rigs
- Teach the rigging model the owner's style using rigs made in Maya. This runs on the PC's graphics card.

## Phase 5 (optional): new motion
- Train a model on the clip library that creates motions it hasn't seen, such as "limp nervously". It needs thousands of clips and graphics-card time.
- This only happens if Phases 1–4 leave real gaps.

## What the owner provides
1. **Graphics card model:** in Windows, Task Manager → Performance → GPU.
2. **OK to install a helper program** on the PC.
3. **Rigged models** the owner made or may use, including hard ones to test against.
4. **Personal or commercial:** this decides which licences are allowed.
