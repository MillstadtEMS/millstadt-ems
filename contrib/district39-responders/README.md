# District 39: Emergency Response — fixed responder identities

## User-requested design
Two fictional, named responders based on approved existing cartoon likenesses, wearing the original class B EMS rig.
- **Ethan**: 6 feet (1.8288 m), cropped/swept brown hair, trimmed beard, blue-green eyes, distinctive wider shoulders and face.
- **Emma**: 5 feet 6 inches (1.6764 m), blonde swept hair with ponytail, green/hazel eyes, softer jaw and distinctive proportions.
- No skin tone, height, or male/female personalization options. Old profiles migrate by sex, and only the selected fixed identity is saved.
- Use the same character geometry in all existing station chore perspectives, including third person, cinematic and first person (head hidden in first person). Preserve generic crew models.

## Source integration
`responders.mjs` is the platform-neutral Three.js game-source module. Import its exported `RESPONDERS`, `normalizeResponder`, `responderSpec`, `drawResponderHead`, `responderChoices` and `responderChoiceCSS` into the existing responder modules. The module exports RESPONDER_PORTRAITS containing offline-ready data URLs for the two characters.
1. Find the responder rig in the editable game by searching for "Class B EMS responder". Resolve a fixed profile **only when** an identity is provided. Use its height in metres, skin, hair, shoulders, waist and hips. Keep the original scale formula and animation skeleton.
2. Pass that identity through the existing geometry builder to the head builder. For fixed profiles call `drawResponderHead({shape, oval, band}, profile, Vector3)`, with the game's existing vector constructor. Preserve the original head-builder path for crew with no selected identity.
3. Find the chooser (search "Your responder", `dp-root`, `district39.actor.v1`). Use `responderChoices({ethan: urlOfEthanPortrait, emma: urlOfEmmaPortrait}, existingCheckIconHTML)` and append `responderChoiceCSS` to its stylesheet. Normalize selected and loaded profiles, default to Emma for an unset profile as before, and subscribe to the existing setup/save behavior. The chooser navigation has one identity row plus the start button. Remove old skin, height and sex selection rows. Maintain the existing start/save action, touch, keyboard, gamepad, focus, and camera/animation code.
4. Build and test the canonical editable source. Run the normal verified release/promotion pipeline for web public/DEV; rebuild the same game assets into iOS, Android and smart TV packages. For independent native renderers (including the separate Godot console prototype), port these two profiles/meshes and their selection rules when the avatar system is present. The prototype archive examined does not yet contain this rig.

## Verification
Run `node test-responders.mjs`. The eight identity and migration checks and a local browser emulation of the reference release passed, including touch selection on tablet and phone layouts, saving the selected identity, custom model geometry and shared chore camera views. Physical devices have not been tested.

Release owner: import the module in the editable game project, regenerate the signed build, and push through street-shift-dev for automatic verified public promotion. This branch intentionally contains reusable source and tests only. It does not change the live game, release signature, worker, or published game bundle.
