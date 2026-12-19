# District 39: Emergency Response — approved fixed responders (v2)
This revision replaces the original generic face geometry with the **approved, recognizable likeness atlas** projected directly onto a dense, contoured 3D face mesh. The original generated reference portraits are not the in-game models; the atlas is used for both the selector portraits and the actual character surface.

- Ethan 6′0″ (1.8288 m) and Emma 5′6″ (1.6764 m).
- Exactly two choices. Remove skin tone, height, and sex selection rows.
- Correctly migrate old saved profiles by sex and make their height and appearance fixed. Keep selection on the device.
- Shared Class B EMS uniforms, original rig skeleton, chores, and camera modes. Generic non-player crews are unchanged.

## Integrate into canonical editable game source
The website repository has generated release files, not the editable publisher project. Import `responders.mjs` and `likeness.mjs` into the source before packaging.

1. Import `RESPONDERS`, `normalizeResponder`, `responderChoices`, `responderChoiceCSS` from responders. Import `drawLikenessHead`, `applyLikeness`, `loadFaceAtlas`, `FACE_ATLAS_URL`, `RESPONDER_PORTRAITS` from likeness.
2. Preload `loadFaceAtlas(FACE_ATLAS_URL)` once during boot.
3. Find the actor rig by “Class B EMS responder”. If the profile contains a fixed identity, use its metre height, skin, width/shoulders, waist, hips, hair, and pass its identity as part of the existing rig configuration. Keep the scale calculation and all existing generic rig behavior.
4. In the selected character's head-builder function, call `drawLikenessHead({shape,oval,band}, spec, Vector3)` if identity is present, otherwise retain the original head builder. After the shared rig constructs the `Crew head` mesh, call `applyLikeness(faceMesh, spec.identity, FACE_ATLAS_URL)` for a fixed profile. This paints the actual mesh geometry and uses the existing animation and first-person visibility. Do not use a portrait billboard.
5. In chooser markup, call `responderChoices(RESPONDER_PORTRAITS, checkIconMarkup)`, append `responderChoiceCSS`, and remove all old selector rows. The atlas uses CSS object positioning for the left and right character card. Normalize loaded/saved profiles and default to Emma as before. Change navigation to one identity row, plus the exit and start buttons. Keep existing touch, keyboard, and gamepad behavior. The selected character is preserved across chore modes.
6. Run `node test-responders.mjs` and `node test-likeness.mjs`. Validate that only Ethan/Emma are offered, no old controls, height is fixed, images match the approved reference, both head maps load, and first/third/cinema chore views share the same rig. Reference build 6a4e2ef1 passed the browser emulation with both characters, including tablet and phone selection, saving, and animation perspectives. Physical devices must still be checked.

**Release:** Regenerate the signed web/DEV package using the canonical publisher project and push to street-shift-dev. The verified promotion workflow will publish it to main and Vercel. Reuse the shared game content for platform wrappers. This isolated source branch does not publish the website or change signed metadata; do not replace signed bundles with a reference-only patch. Preserve concurrent road, controller and vehicle edits.
